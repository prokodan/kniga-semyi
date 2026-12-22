import "server-only";
// А3-6: прежний SupabaseTreeRepo (#235) — перенесён из lib/tree/repo.ts без изменений (только импорты). Путь supabase-js
// живёт, пока область tree не в проде на Kysely (docs/REPOSITORY.md §5 п. 2, §6).
import type { FamilySource } from "@/lib/source-rules";
import type { FamilyEntity, Story } from "@/lib/types";
import type { TreeEdge, TreePerson, TreeSource, TreeStoryteller } from "@/lib/tree/build";
import { treeFlags } from "@/lib/tree/flags";
import { TreeConflictError, type NewPerson, type PersonPatch, type TreeRepo } from "@/lib/tree/store";
import type { getDbOrNull } from "../index";

type Db = NonNullable<ReturnType<typeof getDbOrNull>>;

export class SupabaseTreeRepo implements TreeRepo {
  constructor(private readonly db: Db) {}

  async load(familyId: string): Promise<TreeSource> {
    // Р1г (#1689, флаг tree_order): строки — в постоянном порядке. С выключенным флагом читаем как раньше: порядок строк виден в
    // ряду древа, поэтому сначала семья (её флаги), потом остальное.
    const fam = await this.db.from("families").select("labs, source").eq("id", familyId).maybeSingle();
    if (fam.error) throw new Error(`древо, семья: ${fam.error.message}`);
    const family = fam.data as { labs: string[] | null; source: FamilySource } | null;
    const { ordered } = treeFlags(familyId, family);
    const people = this.db.from("family_entities").select("*").eq("family_id", familyId);
    const tellers = this.db.from("storytellers").select("*").eq("family_id", familyId).order("created_at", { ascending: true });
    const chapters = this.db.from("stories").select("id, storyteller_id, facts, status, question_id, text_ru").eq("family_id", familyId).is("parent_story_id", null).neq("status", "skipped").order("created_at", { ascending: true });
    const links = this.db.from("family_relations").select("from_entity_id, to_entity_id, kind, source").eq("family_id", familyId);
    const [ent, st, ch, rel] = await Promise.all([
      ordered ? people.order("name_ru").order("id") : people,
      ordered ? tellers.order("id") : tellers,
      ordered ? chapters.order("id") : chapters,
      ordered ? links.order("created_at").order("from_entity_id").order("to_entity_id").order("kind") : links,
    ]);
    for (const [name, r] of [["словарь", ent], ["рассказчики", st], ["главы", ch], ["древо", rel]] as const) {
      if (r.error) throw new Error(`древо, ${name}: ${r.error.message}`);
    }
    return {
      familyId,
      ...(family ? { family: { labs: family.labs ?? null, source: family.source } } : {}), // Р1в: флаги древа решает loadTree
      // U3: склейка людей и подписи словом семьи (чат 2C-7: у всех, флага book_assembler нет)
      assembler: true,
      entities: (ent.data ?? []) as TreePerson[],
      storytellers: (st.data ?? []) as TreeStoryteller[],
      // #416: вопрос (ответ про супруга) и текст (обращения «апа» к маме без имени)
      chapters: ((ch.data ?? []) as Pick<Story, "id" | "storyteller_id" | "facts" | "question_id" | "text_ru">[]).map((c) => ({
        id: c.id,
        storyteller_id: c.storyteller_id,
        facts: c.facts ?? [],
        question_id: c.question_id ?? null,
        text_ru: c.text_ru ?? null,
      })),
      relations: (rel.data ?? []) as TreeEdge[],
    };
  }

  async insertPeople(rows: NewPerson[]): Promise<string[]> {
    const ok: string[] = [];
    for (const row of rows) {
      const { error } = await this.db.from("family_entities").insert(row);
      if (!error) ok.push(row.id);
      else if (error.code === "23505") {
        if (rows.length === 1) throw new TreeConflictError();
      } else throw new Error(`древо, человек: ${error.message}`);
    }
    return ok;
  }

  async updatePerson(familyId: string, id: string, patch: PersonPatch): Promise<void> {
    const { error } = await this.db.from("family_entities").update(patch).eq("id", id).eq("family_id", familyId);
    if (error?.code === "23505") throw new TreeConflictError();
    if (error) throw new Error(`древо, правка: ${error.message}`);
  }

  async linkStoryteller(storytellerId: string, entityId: string): Promise<void> {
    const { error } = await this.db.from("storytellers").update({ entity_id: entityId }).eq("id", storytellerId).is("entity_id", null);
    if (error) throw new Error(`древо, рассказчик: ${error.message}`);
  }

  async insertEdges(familyId: string, rows: TreeEdge[]): Promise<void> {
    if (!rows.length) return;
    const { error } = await this.db
      .from("family_relations")
      .upsert(
        rows.map((r) => ({ ...r, family_id: familyId })),
        { onConflict: "family_id,from_entity_id,to_entity_id,kind", ignoreDuplicates: true },
      );
    if (error) throw new Error(`древо, связи: ${error.message}`);
  }

  async updateStorytellerGender(familyId: string, storytellerId: string, gender: FamilyEntity["gender"]): Promise<void> {
    const { error } = await this.db.from("storytellers").update({ gender: gender ?? null }).eq("id", storytellerId).eq("family_id", familyId);
    if (error) console.warn(`[tree] пол рассказчика ${storytellerId}: ${error.message}`); // до migrate колонки нет — не мешаем правке
  }

  async deleteEdgesOf(familyId: string, ids: string[]): Promise<void> {
    if (!ids.length) return;
    const list = `(${ids.join(",")})`;
    const { error } = await this.db.from("family_relations").delete().eq("family_id", familyId).or(`from_entity_id.in.${list},to_entity_id.in.${list}`);
    if (error) throw new Error(`древо, связи: ${error.message}`);
  }
}

/** Прежнее чтение пути фото человека древа (#414) — см. entityPhotoPath в lib/tree/repo.ts. */
export async function supabaseEntityPhotoPath(db: Db, familyId: string, entityId: string): Promise<string | null> {
  const { data, error } = await db.from("family_entities").select("photo_url").eq("family_id", familyId).eq("id", entityId).maybeSingle();
  if (error) return null;
  return ((data as { photo_url?: string | null } | null)?.photo_url ?? null) || null;
}
