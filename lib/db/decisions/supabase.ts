import "server-only";
// А3-6: прежние запросы «Решений» на supabase-js — перенесены из lib/decisions/{store,words-db,index,recipes}.ts без изменений
// (только обёрнуты в методы порта DecisionsDb). Живут, пока область decisions не в проде на Kysely (docs/REPOSITORY.md §6).
import type { WordStory } from "@/lib/decisions/words";
import type { DecisionKind } from "@/lib/decisions/shared";
import { markFamilyEditedIn } from "@/lib/interview/edited";
import type { FamilyEntity } from "@/lib/types";
import type { getDbOrNull } from "../index";
import type { DecisionPatch, DecisionsDb, ParentCandidate, ReviewRow, StoredDecision, WordStoryFull } from "./types";

type Db = NonNullable<ReturnType<typeof getDbOrNull>>;

/** Таблицы ещё нет (до migrate) — PostgREST: 42P01 / PGRST205. */
const missingTable = (e: { code?: string; message?: string } | null) => Boolean(e && (e.code === "42P01" || e.code === "PGRST205" || /family_decisions/.test(e.message ?? "")));

export class SupabaseDecisionsDb implements DecisionsDb {
  constructor(private readonly db: Db) {}

  async loadDecisions(familyId: string): Promise<StoredDecision[]> {
    const { data, error } = await this.db.from("family_decisions").select("kind, key, choice, payload, decided_at").eq("family_id", familyId);
    if (error) {
      if (!missingTable(error)) console.warn(`[decisions] ${familyId.slice(0, 8)}: чтение — ${error.message}`);
      return [];
    }
    return ((data ?? []) as StoredDecision[]).map((d) => ({ ...d, payload: d.payload && typeof d.payload === "object" ? d.payload : {} }));
  }

  async saveDecision(familyId: string, kind: DecisionKind, key: string, patch: DecisionPatch): Promise<boolean> {
    const now = new Date().toISOString();
    const values = {
      family_id: familyId,
      kind,
      key,
      ...("choice" in patch ? { choice: patch.choice ?? null, decided_at: patch.choice ? now : null } : {}),
      ...(patch.payload ? { payload: patch.payload } : {}),
    };
    const { error } = await this.db.from("family_decisions").upsert(values, { onConflict: "family_id,kind,key" });
    if (error) {
      console.warn(`[decisions] ${familyId.slice(0, 8)}: запись ${kind} — ${error.message}`);
      return false;
    }
    return true;
  }

  async wordStories(familyId: string): Promise<WordStory[]> {
    const { data, error } = await this.db
      .from("stories")
      .select("id, title, text_ru, parent_story_id, asr_unsure, created_at")
      .eq("family_id", familyId)
      .is("parent_story_id", null)
      .not("asr_unsure", "is", null)
      .order("created_at", { ascending: true });
    if (error) {
      if (!/asr_unsure/.test(error.message)) console.warn(`[words] ${familyId.slice(0, 8)}: чтение — ${error.message}`);
      return [];
    }
    return (data ?? []) as WordStory[];
  }

  async wordStory(familyId: string, storyId: string): Promise<WordStoryFull | null> {
    const found = await this.db.from("stories").select("id, family_id, title, quote, text_ru, parent_story_id, asr_unsure").eq("id", storyId).eq("family_id", familyId).maybeSingle();
    if (found.error || !found.data) return null;
    return found.data as unknown as WordStoryFull;
  }

  async markFamilyEdited(storyId: string): Promise<void> {
    await markFamilyEditedIn(this.db, storyId);
  }

  async chapterRow(familyId: string, id: string): Promise<ReviewRow | null> {
    const found = await this.db.from("book_chapters").select("*").eq("id", id).eq("family_id", familyId).maybeSingle();
    if (found.error || !found.data) return null;
    return found.data as ReviewRow;
  }

  async setChapterReview(familyId: string, id: string, review: unknown): Promise<string | null> {
    const upd = await this.db.from("book_chapters").update({ review }).eq("id", id).eq("family_id", familyId);
    return upd.error ? upd.error.message : null;
  }

  async setStorytellerProfile(familyId: string, storytellerId: string, patch: { birth_year: number } | { birth_place: string }): Promise<string | null> {
    const upd = await this.db.from("storytellers").update(patch).eq("id", storytellerId).eq("family_id", familyId);
    return upd.error ? upd.error.message : null;
  }

  async storytellerEntityId(familyId: string, storytellerId: string): Promise<string | null> {
    const st = await this.db.from("storytellers").select("entity_id").eq("id", storytellerId).eq("family_id", familyId).maybeSingle();
    const me = (st.data as { entity_id?: string | null } | null)?.entity_id;
    return st.error || !me ? null : me;
  }

  async parentIds(familyId: string, childId: string): Promise<string[]> {
    const rel = await this.db.from("family_relations").select("from_entity_id").eq("family_id", familyId).eq("kind", "parent").eq("to_entity_id", childId);
    const ids = ((rel.data ?? []) as { from_entity_id: string }[]).map((r) => r.from_entity_id);
    return rel.error ? [] : ids;
  }

  async entitiesByIds(familyId: string, ids: readonly string[]): Promise<ParentCandidate[]> {
    const ent = await this.db.from("family_entities").select("id, name_ru, gender, source").eq("family_id", familyId).in("id", [...ids]);
    return (ent.data ?? []) as ParentCandidate[];
  }

  async familyEntities(familyId: string): Promise<FamilyEntity[]> {
    const { data, error } = await this.db.from("family_entities").select("*").eq("family_id", familyId);
    return error ? [] : ((data ?? []) as FamilyEntity[]);
  }
}
