import "server-only";
// А3-6: хранилище словаря имён (#104, #245) на Kysely + pg (docs/REPOSITORY.md §5). Контракт EntityRepo тот же, что у
// MemoryEntityRepo и SupabaseEntityRepo — тест lib/db/entities/entities.test.ts (память = Kysely на PGlite). Отличия от
// supabase-js (§3): 23505 (уникальность family_id + lower(name_ru)) → EntityError("conflict"), как раньше; запись, которой нет,
// — EntityError("not_found") (supabase-js отдавал общую ошибку «нет данных», память — not_found); facts — только json();
// пустой patch не идёт в SQL (пустой `set` — ошибка); тексты глав — story_texts → колонки без чужих помощников на supabase-js
// (loadStoryTexts берёт клиент supabase-js); колонки перечислены явно (§2 п. 7).
import { withStoryTexts, type StoryTextRow } from "@/lib/book/texts";
import { EntityError, type ChapterPatch, type ChapterText, type EntityRepo, type EntityRow, type NewEntity } from "@/lib/entities/service";
import { json, type DbOrTx } from "../sql/core";

const ENTITY_COLS = ["id", "family_id", "kind", "name_ru", "name_ko", "name_kk", "description", "story_ids", "source", "updated_at", "birth_year", "death_year", "gender", "same_as", "photo_url", "birth_place"] as const;
const CHAPTER_COLS = ["id", "status", "title", "quote", "text_ru", "title_ko", "quote_ko", "text_ko", "facts", "created_at"] as const; // #441: + facts

const msg = (e: unknown) => (e instanceof Error ? e.message : "ошибка базы");

function conflict(e: unknown): Error {
  // 23505 — уникальность (family_id, lower(name_ru))
  return (e as { code?: string } | null)?.code === "23505" ? new EntityError("conflict", "Такое имя уже есть в словаре — объедините записи") : new Error(`словарь: ${msg(e)}`);
}

const defined = <T extends object>(o: T): Partial<T> => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)) as Partial<T>;

/** story_texts для историй. Нет таблицы (до migrate) / ошибка — пусто: читаем старые колонки, как loadStoryTexts. */
async function storyTextRows(db: DbOrTx, ids: readonly string[]): Promise<StoryTextRow[]> {
  if (ids.length === 0) return []; // пустой in () ломает pg
  try {
    return (await db.selectFrom("story_texts").select(["story_id", "lang", "title", "text", "quote"]).where("story_id", "in", [...ids]).execute()) as StoryTextRow[];
  } catch {
    return [];
  }
}

export class SqlEntityRepo implements EntityRepo {
  constructor(private readonly db: DbOrTx) {}

  async list(familyId: string): Promise<EntityRow[]> {
    try {
      return (await this.db.selectFrom("family_entities").select(ENTITY_COLS).where("family_id", "=", familyId).execute()) as unknown as EntityRow[];
    } catch (e) {
      throw conflict(e);
    }
  }

  async insert(row: NewEntity): Promise<EntityRow> {
    try {
      return (await this.db.insertInto("family_entities").values(defined(row) as never).returning(ENTITY_COLS).executeTakeFirstOrThrow()) as unknown as EntityRow;
    } catch (e) {
      throw conflict(e);
    }
  }

  async update(id: string, patch: Partial<NewEntity>): Promise<EntityRow> {
    const set = defined(patch);
    try {
      const row =
        Object.keys(set).length === 0
          ? await this.db.selectFrom("family_entities").select(ENTITY_COLS).where("id", "=", id).executeTakeFirst()
          : await this.db.updateTable("family_entities").set(set as never).where("id", "=", id).returning(ENTITY_COLS).executeTakeFirst();
      if (!row) throw new EntityError("not_found", "Такой записи в словаре нет");
      return row as unknown as EntityRow;
    } catch (e) {
      if (e instanceof EntityError) throw e;
      throw conflict(e);
    }
  }

  async remove(id: string): Promise<void> {
    try {
      await this.db.deleteFrom("family_entities").where("id", "=", id).execute();
    } catch (e) {
      throw conflict(e);
    }
  }

  async chapters(familyId: string): Promise<ChapterText[]> {
    let rows;
    try {
      rows = await this.db
        .selectFrom("stories")
        .select(CHAPTER_COLS)
        .where("family_id", "=", familyId)
        .where("parent_story_id", "is", null)
        .where("status", "!=", "skipped")
        .orderBy("created_at", "asc")
        .execute();
    } catch (e) {
      throw new Error(`главы: ${msg(e)}`);
    }
    const chapters = rows as unknown as ChapterText[];
    const texts = await storyTextRows(
      this.db,
      chapters.map((c) => c.id),
    );
    return chapters.map((c) => withStoryTexts(c, texts));
  }

  async saveChapter(id: string, patch: ChapterPatch): Promise<void> {
    const { facts, ...rest } = patch;
    // facts — jsonb: только json(); error: null — настоящий NULL (сброс ошибки главы)
    const set = { ...defined(rest), ...(facts === undefined ? {} : { facts: json(facts) }), updated_at: new Date().toISOString() };
    try {
      await this.db.updateTable("stories").set(set as never).where("id", "=", id).execute();
    } catch (e) {
      throw new Error(`глава: ${msg(e)}`);
    }
  }
}
