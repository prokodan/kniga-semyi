import "server-only";
// А3-6: «Решения» на Kysely + pg (docs/REPOSITORY.md §5). Контракт DecisionsDb тот же, что у supabase.ts — тест
// lib/db/decisions/decisions.test.ts (PGlite). Отличия от supabase-js (§3): ошибки базы — исключение, ловим здесь и
// отдаём так же, как раньше (пусто / false / текст); jsonb (payload, review) — только json(); review = null — SQL NULL,
// а не JSON null; время decided_at — строкой ISO; колонки перечислены явно (§2 п. 7), у главы книги — только те, что читает planReview.
import type { WordStory } from "@/lib/decisions/words";
import type { DecisionKind } from "@/lib/decisions/shared";
import type { FamilyEntity } from "@/lib/types";
import { json, type DbOrTx } from "../sql/core";
import type { DecisionPatch, DecisionsDb, ParentCandidate, ReviewRow, StoredDecision, WordStoryFull } from "./types";

const ENTITY_COLS = ["id", "family_id", "kind", "name_ru", "name_ko", "name_kk", "description", "story_ids", "source", "updated_at", "birth_year", "death_year", "gender", "same_as", "photo_url", "birth_place"] as const;
const CHAPTER_COLS = ["id", "family_id", "storyteller_id", "block", "lang", "status", "text", "checks", "source_hash", "scores", "review"] as const;

const msg = (e: unknown) => (e instanceof Error ? e.message : "ошибка базы");
const code = (e: unknown) => (e as { code?: string } | null)?.code;

export class SqlDecisionsDb implements DecisionsDb {
  constructor(private readonly db: DbOrTx) {}

  async loadDecisions(familyId: string): Promise<StoredDecision[]> {
    try {
      const rows = await this.db.selectFrom("family_decisions").select(["kind", "key", "choice", "payload", "decided_at"]).where("family_id", "=", familyId).execute();
      return rows.map((d) => ({
        kind: d.kind as DecisionKind,
        key: d.key,
        choice: d.choice,
        payload: d.payload && typeof d.payload === "object" && !Array.isArray(d.payload) ? (d.payload as Record<string, unknown>) : {},
        decided_at: d.decided_at,
      }));
    } catch (e) {
      if (code(e) !== "42P01") console.warn(`[decisions] ${familyId.slice(0, 8)}: чтение — ${msg(e)}`); // 42P01 — таблицы нет до migrate
      return [];
    }
  }

  async saveDecision(familyId: string, kind: DecisionKind, key: string, patch: DecisionPatch): Promise<boolean> {
    const now = new Date().toISOString();
    // как upsert supabase-js: on conflict (family_id, kind, key) обновляет переданные колонки; чего нет в patch — не трогаем
    const set = {
      ...("choice" in patch ? { choice: patch.choice ?? null, decided_at: patch.choice ? now : null } : {}),
      ...(patch.payload ? { payload: json(patch.payload) } : {}),
    };
    try {
      await this.db
        .insertInto("family_decisions")
        .values({ family_id: familyId, kind, key, ...set })
        .onConflict((oc) => oc.columns(["family_id", "kind", "key"]).doUpdateSet({ ...set, updated_at: now }))
        .execute();
      return true;
    } catch (e) {
      console.warn(`[decisions] ${familyId.slice(0, 8)}: запись ${kind} — ${msg(e)}`);
      return false;
    }
  }

  async wordStories(familyId: string): Promise<WordStory[]> {
    try {
      const rows = await this.db
        .selectFrom("stories")
        .select(["id", "title", "text_ru", "parent_story_id", "asr_unsure", "created_at"])
        .where("family_id", "=", familyId)
        .where("parent_story_id", "is", null)
        .where("asr_unsure", "is not", null)
        .orderBy("created_at", "asc")
        .execute();
      return rows as unknown as WordStory[];
    } catch (e) {
      if (!/asr_unsure/.test(msg(e))) console.warn(`[words] ${familyId.slice(0, 8)}: чтение — ${msg(e)}`);
      return [];
    }
  }

  async wordStory(familyId: string, storyId: string): Promise<WordStoryFull | null> {
    try {
      const row = await this.db
        .selectFrom("stories")
        .select(["id", "family_id", "title", "quote", "text_ru", "parent_story_id", "asr_unsure"])
        .where("id", "=", storyId)
        .where("family_id", "=", familyId)
        .executeTakeFirst();
      return (row as unknown as WordStoryFull | undefined) ?? null;
    } catch {
      return null;
    }
  }

  async markFamilyEdited(storyId: string): Promise<void> {
    try {
      await this.db.updateTable("story_texts").set({ origin: "family" }).where("story_id", "=", storyId).where("lang", "=", "ru").execute();
    } catch (e) {
      console.warn(`[draft] отметка правки ${storyId.slice(0, 8)}:`, msg(e)); // нет таблицы до migrate — не страшно
    }
  }

  async chapterRow(familyId: string, id: string): Promise<ReviewRow | null> {
    try {
      const row = await this.db.selectFrom("book_chapters").select(CHAPTER_COLS).where("id", "=", id).where("family_id", "=", familyId).executeTakeFirst();
      return (row as unknown as ReviewRow | undefined) ?? null;
    } catch {
      return null;
    }
  }

  async setChapterReview(familyId: string, id: string, review: unknown): Promise<string | null> {
    try {
      // null — настоящий NULL (решение снято), не jsonb 'null'
      await this.db.updateTable("book_chapters").set({ review: review === null || review === undefined ? null : json(review) }).where("id", "=", id).where("family_id", "=", familyId).execute();
      return null;
    } catch (e) {
      return msg(e);
    }
  }

  async setStorytellerProfile(familyId: string, storytellerId: string, patch: { birth_year: number } | { birth_place: string }): Promise<string | null> {
    try {
      await this.db.updateTable("storytellers").set(patch).where("id", "=", storytellerId).where("family_id", "=", familyId).execute();
      return null;
    } catch (e) {
      return msg(e);
    }
  }

  async storytellerEntityId(familyId: string, storytellerId: string): Promise<string | null> {
    try {
      const row = await this.db.selectFrom("storytellers").select("entity_id").where("id", "=", storytellerId).where("family_id", "=", familyId).executeTakeFirst();
      return row?.entity_id ?? null;
    } catch {
      return null;
    }
  }

  async parentIds(familyId: string, childId: string): Promise<string[]> {
    try {
      const rows = await this.db.selectFrom("family_relations").select("from_entity_id").where("family_id", "=", familyId).where("kind", "=", "parent").where("to_entity_id", "=", childId).execute();
      return rows.map((r) => r.from_entity_id);
    } catch {
      return [];
    }
  }

  async entitiesByIds(familyId: string, ids: readonly string[]): Promise<ParentCandidate[]> {
    if (!ids.length) return []; // пустой in () ломает pg
    try {
      return await this.db.selectFrom("family_entities").select(["id", "name_ru", "gender", "source"]).where("family_id", "=", familyId).where("id", "in", [...ids]).execute();
    } catch {
      return [];
    }
  }

  async familyEntities(familyId: string): Promise<FamilyEntity[]> {
    try {
      return (await this.db.selectFrom("family_entities").select(ENTITY_COLS).where("family_id", "=", familyId).execute()) as unknown as FamilyEntity[];
    } catch {
      return [];
    }
  }
}
