import "server-only";
// А3-6: хранилище древа (#235) на Kysely + pg (docs/REPOSITORY.md §5). Контракт тот же, что у MemoryTreeRepo и
// SupabaseTreeRepo — тест lib/db/tree/tree.test.ts (память = Kysely на PGlite). Отличия от supabase-js (§3): ошибки —
// «древо, <что>: <текст>» (текст базы без данных семьи), нет строки → undefined, пустой patch — не запрос (пустой `set`
// в SQL — ошибка; supabase-js такие поля из тела выбрасывал сам), колонки перечислены явно (§2 п. 7: словарь и рассказчики —
// содержимое семьи; согласие и аудио согласия рассказчика древо не читает вовсе).
import type { FamilyEntity } from "@/lib/types";
import type { TreeChapter, TreeEdge, TreePerson, TreeSource, TreeStoryteller } from "@/lib/tree/build";
import { treeFlags } from "@/lib/tree/flags";
import { TreeConflictError, type NewPerson, type PersonPatch, type TreeRepo } from "@/lib/tree/store";
import type { DbOrTx } from "../sql/core";

const ENTITY_COLS = [
  "id",
  "family_id",
  "kind",
  "name_ru",
  "name_ko",
  "name_kk",
  "description",
  "story_ids",
  "source",
  "updated_at",
  "birth_year",
  "death_year",
  "gender",
  "same_as",
  "photo_url",
  "birth_place",
] as const;

const STORYTELLER_COLS = ["id", "family_id", "name", "name_ko", "birth_year", "death_year", "birth_place", "photo_url", "entity_id", "gender", "created_at", "updated_at"] as const;

const code = (e: unknown) => (e as { code?: string } | null)?.code;
const msg = (e: unknown) => (e instanceof Error ? e.message : "ошибка базы");

export class SqlTreeRepo implements TreeRepo {
  constructor(private readonly db: DbOrTx) {}

  async load(familyId: string): Promise<TreeSource> {
    const q = this.db;
    // Р1г (#1689, флаг tree_order): строки — в постоянном порядке. С выключенным флагом читаем как раньше: порядок строк виден в
    // ряду древа, поэтому сначала семья (её флаги), потом остальное.
    const fam = await q.selectFrom("families").select(["labs", "source"]).where("id", "=", familyId).executeTakeFirst().catch(fail("семья"));
    const { ordered } = treeFlags(familyId, fam);
    const [ent, st, ch, rel] = await Promise.all([
      q
        .selectFrom("family_entities")
        .select(ENTITY_COLS)
        .where("family_id", "=", familyId)
        .$if(ordered, (x) => x.orderBy("name_ru").orderBy("id"))
        .execute()
        .catch(fail("словарь")),
      q
        .selectFrom("storytellers")
        .select(STORYTELLER_COLS)
        .where("family_id", "=", familyId)
        .orderBy("created_at", "asc")
        .$if(ordered, (x) => x.orderBy("id"))
        .execute()
        .catch(fail("рассказчики")),
      q
        .selectFrom("stories")
        .select(["id", "storyteller_id", "facts", "status", "question_id", "text_ru"])
        .where("family_id", "=", familyId)
        .where("parent_story_id", "is", null)
        .where("status", "!=", "skipped")
        .orderBy("created_at", "asc")
        .$if(ordered, (x) => x.orderBy("id"))
        .execute()
        .catch(fail("главы")),
      q
        .selectFrom("family_relations")
        .select(["from_entity_id", "to_entity_id", "kind", "source"])
        .where("family_id", "=", familyId)
        .$if(ordered, (x) => x.orderBy("created_at").orderBy("from_entity_id").orderBy("to_entity_id").orderBy("kind"))
        .execute()
        .catch(fail("древо")),
    ]);
    return {
      familyId,
      ...(fam ? { family: { labs: fam.labs ?? null, source: fam.source } } : {}), // Р1в: флаги древа решает loadTree
      // U3: склейка людей и подписи словом семьи (чат 2C-7: у всех, флага book_assembler нет)
      assembler: true,
      entities: ent as unknown as TreePerson[],
      storytellers: st as unknown as TreeStoryteller[],
      // #416: вопрос (ответ про супруга) и текст (обращения «апа» к маме без имени)
      chapters: ch.map(
        (c): TreeChapter => ({
          id: c.id,
          storyteller_id: c.storyteller_id,
          facts: (c.facts ?? []) as TreeChapter["facts"],
          question_id: c.question_id ?? null,
          text_ru: c.text_ru ?? null,
        }),
      ),
      relations: rel as TreeEdge[],
    };
  }

  async insertPeople(rows: NewPerson[]): Promise<string[]> {
    const ok: string[] = [];
    for (const row of rows) {
      try {
        await this.db.insertInto("family_entities").values(row).execute();
        ok.push(row.id);
      } catch (e) {
        if (code(e) === "23505") {
          if (rows.length === 1) throw new TreeConflictError();
        } else throw new Error(`древо, человек: ${msg(e)}`);
      }
    }
    return ok;
  }

  async updatePerson(familyId: string, id: string, patch: PersonPatch): Promise<void> {
    const set = defined(patch);
    if (Object.keys(set).length === 0) return;
    try {
      await this.db.updateTable("family_entities").set(set).where("id", "=", id).where("family_id", "=", familyId).execute();
    } catch (e) {
      if (code(e) === "23505") throw new TreeConflictError();
      throw new Error(`древо, правка: ${msg(e)}`);
    }
  }

  async linkStoryteller(storytellerId: string, entityId: string): Promise<void> {
    try {
      await this.db.updateTable("storytellers").set({ entity_id: entityId }).where("id", "=", storytellerId).where("entity_id", "is", null).execute();
    } catch (e) {
      throw new Error(`древо, рассказчик: ${msg(e)}`);
    }
  }

  async insertEdges(familyId: string, rows: TreeEdge[]): Promise<void> {
    if (!rows.length) return;
    try {
      await this.db
        .insertInto("family_relations")
        .values(rows.map((r) => ({ from_entity_id: r.from_entity_id, to_entity_id: r.to_entity_id, kind: r.kind, source: r.source, family_id: familyId })))
        .onConflict((oc) => oc.columns(["family_id", "from_entity_id", "to_entity_id", "kind"]).doNothing())
        .execute();
    } catch (e) {
      throw new Error(`древо, связи: ${msg(e)}`);
    }
  }

  async updateStorytellerGender(familyId: string, storytellerId: string, gender: FamilyEntity["gender"]): Promise<void> {
    try {
      await this.db.updateTable("storytellers").set({ gender: gender ?? null }).where("id", "=", storytellerId).where("family_id", "=", familyId).execute();
    } catch (e) {
      console.warn(`[tree] пол рассказчика ${storytellerId}: ${msg(e)}`); // до migrate колонки нет — не мешаем правке
    }
  }

  async deleteEdgesOf(familyId: string, ids: string[]): Promise<void> {
    if (!ids.length) return; // пустой in () ломает pg
    try {
      await this.db
        .deleteFrom("family_relations")
        .where("family_id", "=", familyId)
        .where((eb) => eb.or([eb("from_entity_id", "in", ids), eb("to_entity_id", "in", ids)]))
        .execute();
    } catch (e) {
      throw new Error(`древо, связи: ${msg(e)}`);
    }
  }
}

/** Путь фото человека древа (#414): нет строки / фото / сбой — null. */
export async function sqlEntityPhotoPath(db: DbOrTx, familyId: string, entityId: string): Promise<string | null> {
  try {
    const row = await db.selectFrom("family_entities").select("photo_url").where("family_id", "=", familyId).where("id", "=", entityId).executeTakeFirst();
    return row?.photo_url || null;
  } catch {
    return null;
  }
}

function fail(what: string) {
  return (e: unknown): never => {
    throw new Error(`древо, ${what}: ${msg(e)}`);
  };
}

/** supabase-js выбрасывал undefined из тела запроса; Kysely `set` — тоже, но пустой набор надо отсеять до запроса. */
function defined<T extends object>(o: T): Partial<T> {
  return Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)) as Partial<T>;
}
