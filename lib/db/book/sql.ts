// А3-5: BookRepo на Kysely + pg (docs/REPOSITORY.md §5). Контракт тот же, что у SupabaseBookRepo и MemoryBookRepo — тест
// lib/db/book/book.test.ts (память = Kysely на PGlite). Отличия от supabase-js (§3): время приходит как «…123Z»,
// stories.duration_sec — numeric (строка → Number), нет строки → undefined (→ null), jsonb пишется только через json(),
// а null в jsonb — SQL NULL (как PostgREST), undefined в патче выбрасывается (как JSON.stringify у supabase-js), пустой
// in () не уходит в базу. Колонки перечислены явно (§2 п. 7): открытый families.access_token не читается.
// Где прежний код считал сбой пустым ответом — здесь тоже (описано в types.ts). Логики книги и сборщика здесь нет.
import type { CompletionStory } from "@/lib/book/complete";
import type { SessionPick } from "@/lib/book/complete-input";
import { centerRules } from "@/lib/centers/old-cabinet";
import { centersOn } from "@/lib/centers/on";
import type { Book, BookChapter, BookLang, FamilyEntity, LifeBlock, Story, Storyteller } from "@/lib/types";
import { centerRows, ofCenter } from "../centers/query";
import { json, requestHeaders, withTx, type DbOrTx } from "../sql/core";
import { loadStoryTextsSql } from "../sql/story-texts";
import { SqlRefreshStore } from "./refresh-sql";
import { ENTITY_SOURCE_COLS, STORY_SOURCE_COLS } from "./supabase";
import type {
  AssembleFamily,
  BookFamily,
  BookRepo,
  ChapterKey,
  ChapterManualRow,
  ChapterScoresRow,
  ChapterStateRow,
  DraftPatch,
  FamilyBrief,
  FamilyLangsRow,
  LinkChapterRow,
  ModuleFamilyRow,
  ParentEntity,
  RecentChapterRow,
  RecentStoryRow,
  StoryKeyRow,
  StoryTextRow,
  TouchedStoryRow,
  VoiceChild,
} from "./types";
import { RECENT_MAX } from "./types";

/** Все колонки Story — то же, что select("*"), без чужих колонок. */
export const STORY_COLS = [
  "id",
  "family_id",
  "storyteller_id",
  "session_id",
  "parent_story_id",
  "question_id",
  "block",
  "audio_url",
  "duration_sec",
  "transcript",
  "text_ru",
  "text_ko",
  "title",
  "title_ko",
  "quote",
  "quote_ko",
  "facts",
  "followups",
  "status",
  "error",
  "sort_order",
  "kick_attempts",
  "deferred_followup",
  "step_started_at",
  "addition_pending",
  "question_text",
  "touched",
  "fragments",
  "audio_parts",
  "transcript_live",
  "asr_unsure",
  "created_at",
  "updated_at",
] as const;

/** Все колонки Storyteller. */
export const STORYTELLER_COLS = [
  "id",
  "family_id",
  "name",
  "name_ko",
  "birth_year",
  "death_year",
  "birth_place",
  "photo_url",
  "consent_audio_url",
  "consent_at",
  "spoken_langs",
  "entity_id",
  "gender",
  "created_at",
  "updated_at",
] as const;

/** Все колонки BookChapter. */
export const CHAPTER_COLS = [
  "id",
  "family_id",
  "storyteller_id",
  "block",
  "lang",
  "title",
  "text",
  "story_order",
  "captions",
  "epigraph",
  "source_hash",
  "scores",
  "checks",
  "gaps",
  "status",
  "error",
  "attempts",
  "link",
  "link_hash",
  "review",
  "created_at",
  "updated_at",
] as const;

/** Все колонки Book. */
export const BOOK_COLS = ["id", "family_id", "status", "title", "cover", "pdf_url", "page_count", "error", "built_at", "created_at", "updated_at"] as const;

/** Семья для книги: без access_token и служебных полей. */
const BOOK_FAMILY_COLS = ["id", "name", "book_langs", "labs", "source", "culture_packs"] as const;

const split = (cols: string) => cols.split(",").map((c) => c.trim()) as never[];
const SOURCE_STORY = split(STORY_SOURCE_COLS);
const SOURCE_ENTITY = split(ENTITY_SOURCE_COLS);

/** jsonb-колонки, в которые пишет область: null — SQL NULL (как PostgREST), остальное — json(). */
const JSON_COLS = new Set(["captions", "scores", "checks", "gaps", "review", "cover", "value"]);

/** Значения для insert / update: undefined выпадает (как у supabase-js), jsonb — через json(), null в jsonb — SQL NULL. */
function values(row: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(row)) {
    if (v === undefined) continue;
    out[k] = JSON_COLS.has(k) && v !== null ? json(v) : v;
  }
  return out;
}

/** numeric приходит строкой (§3): длительность — число, как отдавал PostgREST. */
function toStory<T>(row: T): T {
  const r = row as { duration_sec?: string | number | null };
  if (r.duration_sec === undefined) return row;
  return { ...row, duration_sec: r.duration_sec == null ? null : Number(r.duration_sec) } as T;
}

const msg = (e: unknown) => (e instanceof Error ? e.message : "нет данных");

async function step<T>(what: string, run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (e) {
    throw new Error(`${what}: ${msg(e)}`);
  }
}

/** Сбой — значение по умолчанию (где прежний код считал ошибку пустым ответом). */
async function quiet<T>(run: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await run();
  } catch {
    return fallback;
  }
}

export class SqlBookRepo implements BookRepo {
  constructor(private db: DbOrTx) {}

  // ---------- общее ----------

  async storyTexts(storyIds: readonly string[]): Promise<StoryTextRow[]> {
    return loadStoryTextsSql(this.db, storyIds); // А3-9: одно место для всех областей (lib/db/sql/story-texts.ts)
  }

  async storyteller(id: string) {
    const row = await quiet(() => this.db.selectFrom("storytellers").select(STORYTELLER_COLS).where("id", "=", id).executeTakeFirst(), undefined);
    return (row as Storyteller | undefined) ?? null;
  }

  // ---------- глава и страница голоса ----------

  async story(id: string) {
    const row = await step("чтение истории", () => this.db.selectFrom("stories").select(STORY_COLS).where("id", "=", id).executeTakeFirst());
    return row ? (toStory(row) as unknown as Story) : null;
  }

  async familyBrief(id: string) {
    const row = await step("семья истории", () => this.db.selectFrom("families").select(["id", "name", "labs"]).where("id", "=", id).executeTakeFirst());
    return (row as FamilyBrief | undefined) ?? null;
  }

  async voiceChildren(storyId: string) {
    try {
      const rows = await this.db
        .selectFrom("stories")
        .select(["audio_url", "duration_sec", "created_at", "audio_parts"])
        .where("parent_story_id", "=", storyId)
        .where("audio_url", "is not", null)
        .where("status", "<>", "skipped") // «не буду» и «да, Уштобе» на переспрос — не часть рассказа
        .orderBy("created_at", "asc")
        .execute();
      return rows.map(toStory) as unknown as VoiceChild[];
    } catch (e) {
      console.error("[chapter] уточнения для голоса:", msg(e));
      return [];
    }
  }

  async chapterRows(familyId: string) {
    const rows = await step("book_chapters", () => this.db.selectFrom("book_chapters").select(CHAPTER_COLS).where("family_id", "=", familyId).execute());
    return rows as unknown as BookChapter[];
  }

  async bookFamily(id: string) {
    const row = await step("семья", () => this.db.selectFrom("families").select(BOOK_FAMILY_COLS).where("id", "=", id).executeTakeFirst());
    return (row as BookFamily | undefined) ?? null;
  }

  async readyBlockStories(familyId: string, storytellerId: string, block: LifeBlock) {
    const rows = await step("stories", () =>
      this.db
        .selectFrom("stories")
        .select(STORY_COLS)
        .where("family_id", "=", familyId)
        .where("storyteller_id", "=", storytellerId)
        .where("block", "=", block)
        .where("status", "=", "ready")
        .where("parent_story_id", "is", null)
        .orderBy("created_at", "asc")
        .execute(),
    );
    return rows.map(toStory) as unknown as Story[];
  }

  async readyStoriesIn(familyId: string, storytellerId: string, ids: readonly string[]) {
    if (!ids.length) return [];
    const rows = await step("stories", () =>
      this.db
        .selectFrom("stories")
        .select(STORY_COLS)
        .where("family_id", "=", familyId)
        .where("storyteller_id", "=", storytellerId)
        .where("status", "=", "ready")
        .where("id", "in", [...ids])
        .execute(),
    );
    return rows.map(toStory) as unknown as Story[];
  }

  async familyCtx(id: string) {
    const row = await step("семья", () => this.db.selectFrom("families").select(["labs", "source"]).where("id", "=", id).executeTakeFirst());
    return row ?? null;
  }

  // ---------- книга и PDF ----------

  async entityGender(familyId: string, entityId: string) {
    const row = await quiet(() => this.db.selectFrom("family_entities").select("gender").where("family_id", "=", familyId).where("id", "=", entityId).executeTakeFirst(), undefined);
    return row?.gender ?? null;
  }

  async firstStoryteller(familyId: string) {
    const row = await step("рассказчик", () =>
      this.db.selectFrom("storytellers").select(STORYTELLER_COLS).where("family_id", "=", familyId).orderBy("created_at", "asc").limit(1).executeTakeFirst(),
    );
    return (row as Storyteller | undefined) ?? null;
  }

  async storytellerIds(familyId: string) {
    const rows = await step("рассказчики", () => this.db.selectFrom("storytellers").select("id").where("family_id", "=", familyId).orderBy("created_at", "asc").execute());
    return rows.map((r) => r.id as string);
  }

  async readyBookStories(familyId: string) {
    const rows = await step("главы", () =>
      this.db.selectFrom("stories").select(STORY_COLS).where("family_id", "=", familyId).where("status", "=", "ready").where("parent_story_id", "is", null).execute(),
    );
    return rows.map(toStory) as unknown as Story[];
  }

  async latestBook(familyId: string) {
    const row = await step("книга", () => this.db.selectFrom("books").select(BOOK_COLS).where("family_id", "=", familyId).orderBy("created_at", "desc").limit(1).executeTakeFirst());
    return (row as Book | undefined) ?? null;
  }

  async saveBook(familyId: string, currentId: string | null, patch: Partial<Book>) {
    const set = values(patch as Record<string, unknown>);
    const row = await step("запись книги", async () => {
      if (!currentId) return this.db.insertInto("books").values(values({ family_id: familyId, ...patch }) as never).returning(BOOK_COLS).executeTakeFirst();
      // пустой патч — как update без полей у PostgREST: строка как есть
      if (!Object.keys(set).length) return this.db.selectFrom("books").select(BOOK_COLS).where("id", "=", currentId).executeTakeFirst();
      return this.db.updateTable("books").set(set as never).where("id", "=", currentId).returning(BOOK_COLS).executeTakeFirst();
    });
    if (!row) throw new Error("запись книги: нет данных");
    return row as Book;
  }

  async bookEntities(familyId: string) {
    return quiet(
      () => this.db.selectFrom("family_entities").select(["kind", "name_ru", "description"]).where("family_id", "=", familyId).execute() as Promise<Pick<FamilyEntity, "kind" | "name_ru" | "description">[]>,
      [],
    );
  }

  // ---------- веха, анкета, модуль книги ----------

  async completionStories(familyId: string) {
    const rows = await step("рассказы", () =>
      this.db.selectFrom("stories").select(["question_id", "status", "parent_story_id", "storyteller_id"]).where("family_id", "=", familyId).execute(),
    );
    return rows as CompletionStory[];
  }

  async completionSessions(familyId: string, storytellerId?: string | null) {
    let q = this.db.selectFrom("sessions").select(["started_at", "state"]).where("family_id", "=", familyId);
    if (storytellerId) q = q.where("storyteller_id", "=", storytellerId);
    const rows = await step("sessions", () => q.orderBy("started_at", "desc").limit(50).execute());
    return rows as unknown as SessionPick[];
  }

  async parentEntities(familyId: string, entityId: string) {
    return quiet(async () => {
      const rel = await this.db
        .selectFrom("family_relations")
        .select("from_entity_id")
        .where("family_id", "=", familyId)
        .where("kind", "=", "parent")
        .where("to_entity_id", "=", entityId)
        .execute();
      const ids = rel.map((r) => r.from_entity_id);
      if (!ids.length) return [];
      return (await this.db.selectFrom("family_entities").select(["name_ru", "gender", "source"]).where("family_id", "=", familyId).where("id", "in", ids).execute()) as ParentEntity[];
    }, [] as ParentEntity[]);
  }

  async storyRuTexts(familyId: string, ids: readonly string[]) {
    if (!ids.length) return [];
    return step("stories", () => this.db.selectFrom("stories").select(["id", "text_ru"]).where("family_id", "=", familyId).where("id", "in", [...ids]).execute());
  }

  async centerFamilies(orgId: string, ids: readonly string[]) {
    if (!ids.length) return [];
    const on = await centerRules(centersOn(), orgId);
    try {
      const rows = await this.db
        .selectFrom("families")
        .select(["families.id", "families.source", "families.labs"])
        .where("families.id", "in", [...ids])
        .where((eb) => ofCenter(eb, orgId, on))
        .limit(2000)
        .execute();
      const marks = await centerRows(this.db, rows.map((f) => f.id), on);
      return rows.map((f) => ({ ...f, ...(on === true ? { row: marks.get(f.id) ?? null } : {}) })) as ModuleFamilyRow[];
    } catch (e) {
      throw new Error(`книжный модуль: семьи — ${msg(e)}`);
    }
  }

  async saveDraft(storyId: string, patch: DraftPatch, at: string) {
    await step("сохранение правки", () =>
      withTx(this.db, async (tx) => {
        // #246: правка семьи → story_texts.origin = family в той же записи: зеркало (триггер) читает request.headers, как
        // заголовок PostgREST x-text-origin у прежнего пути; set_config(…, true) живёт до конца этой транзакции
        await requestHeaders(tx, { "x-text-origin": "family" });
        await tx
          .updateTable("stories")
          .set(values({ ...patch, updated_at: at }) as never)
          .where("id", "=", storyId)
          .execute();
      }),
    );
  }

  // ---------- сборщик глав ----------

  async assembleFamily(id: string) {
    const row = await quiet(() => this.db.selectFrom("families").select(["id", "labs", "source", "book_langs", "culture_packs"]).where("id", "=", id).executeTakeFirst(), undefined);
    return (row as AssembleFamily | undefined) ?? null;
  }

  async tellerStories(familyId: string, storytellerId: string) {
    const rows = await step("stories", () => this.db.selectFrom("stories").select(SOURCE_STORY).where("family_id", "=", familyId).where("storyteller_id", "=", storytellerId).execute());
    return (rows as unknown[]).map(toStory) as Story[];
  }

  async sourceEntities(familyId: string) {
    const rows = await quiet(() => this.db.selectFrom("family_entities").select(SOURCE_ENTITY).where("family_id", "=", familyId).execute() as Promise<unknown[]>, []);
    return rows as (FamilyEntity & { same_as?: string | null })[];
  }

  async sessionStates(storytellerId: string) {
    const rows = await step("sessions", () => this.db.selectFrom("sessions").select("state").where("storyteller_id", "=", storytellerId).orderBy("started_at", "desc").limit(50).execute());
    return rows as { state: { skipped_question_ids?: string[] } | null }[];
  }

  async blockChapters(key: ChapterKey) {
    const rows = await step("book_chapters", () =>
      this.db
        .selectFrom("book_chapters")
        .select(CHAPTER_COLS)
        .where("family_id", "=", key.familyId)
        .where("storyteller_id", "=", key.storytellerId)
        .where("block", "=", key.block)
        .execute(),
    );
    return rows as unknown as BookChapter[];
  }

  async upsertChapter(key: ChapterKey, lang: BookLang, patch: Partial<BookChapter>) {
    // как upsert PostgREST: вставка переданных колонок, при конфликте ключа — обновление тех же колонок (триггер двигает updated_at)
    const row = values({ family_id: key.familyId, storyteller_id: key.storytellerId, block: key.block, lang, ...patch });
    await step("book_chapters", () =>
      this.db
        .insertInto("book_chapters")
        .values(row as never)
        .onConflict((oc) => oc.columns(["family_id", "storyteller_id", "block", "lang"]).doUpdateSet(row as never))
        .execute(),
    );
  }

  async chapterManual(key: ChapterKey) {
    // колонки ещё нет (миграция 20261216210000 не применена) — пусто, глава как у сборщика
    const rows = await quiet(
      () =>
        this.db
          .selectFrom("book_chapters")
          .select(["lang", "manual"])
          .where("family_id", "=", key.familyId)
          .where("storyteller_id", "=", key.storytellerId)
          .where("block", "=", key.block)
          .execute(),
      [] as { lang: string; manual: unknown }[],
    );
    return Object.fromEntries(rows.map((r) => [r.lang, r.manual ?? []]));
  }

  async familyManual(familyId: string) {
    const rows = await quiet(
      () => this.db.selectFrom("book_chapters").select(["storyteller_id", "block", "lang", "manual"]).where("family_id", "=", familyId).execute() as Promise<ChapterManualRow[]>,
      [] as ChapterManualRow[],
    );
    return rows.map((r) => ({ ...r, manual: r.manual ?? [] }));
  }

  async saveChapterManual(key: ChapterKey, lang: BookLang, manual: unknown[]) {
    const res = await step("book_chapters", () =>
      this.db
        .updateTable("book_chapters")
        .set({ manual: json(manual) })
        .where("family_id", "=", key.familyId)
        .where("storyteller_id", "=", key.storytellerId)
        .where("block", "=", key.block)
        .where("lang", "=", lang)
        .executeTakeFirst(),
    );
    if (!Number(res.numUpdatedRows)) throw new Error("book_chapters: строки главы нет");
  }

  async deleteChapters(ids: readonly string[]) {
    if (!ids.length) return;
    await quiet(() => this.db.deleteFrom("book_chapters").where("id", "in", [...ids]).execute(), null);
  }

  async storyWithKids(storyId: string) {
    const top = await quiet(() => this.db.selectFrom("stories").select(STORY_COLS).where("id", "=", storyId).execute(), []);
    const kids = await quiet(() => this.db.selectFrom("stories").select(STORY_COLS).where("parent_story_id", "=", storyId).execute(), []);
    return { top: top.map(toStory) as unknown as Story[], kids: kids.map(toStory) as unknown as Story[] };
  }

  async tellerRuChapters(familyId: string, storytellerId: string) {
    const rows = await step("book_chapters", () =>
      this.db.selectFrom("book_chapters").select(CHAPTER_COLS).where("family_id", "=", familyId).where("storyteller_id", "=", storytellerId).where("lang", "=", "ru").execute(),
    );
    return rows as unknown as BookChapter[];
  }

  async touchedStories(storytellerIds: readonly string[]) {
    if (!storytellerIds.length) return [];
    const rows = await step("stories", () =>
      this.db
        .selectFrom("stories")
        .select(["id", "family_id", "storyteller_id", "block", "parent_story_id", "updated_at", "touched"])
        .where("storyteller_id", "in", [...storytellerIds])
        .where("touched", "is not", null)
        .limit(500)
        .execute(),
    );
    return rows as TouchedStoryRow[];
  }

  async tellerChapterScores(storytellerIds: readonly string[]) {
    if (!storytellerIds.length) return [];
    const rows = await quiet(
      () => this.db.selectFrom("book_chapters").select(["family_id", "storyteller_id", "block", "scores"]).where("storyteller_id", "in", [...storytellerIds]).execute(),
      [],
    );
    return rows as ChapterScoresRow[];
  }

  async recentChapters(since: string) {
    const rows = await step("book_chapters", () =>
      this.db.selectFrom("book_chapters").select(["family_id", "storyteller_id", "block", "lang", "status", "updated_at", "scores"]).where("updated_at", ">", since).execute(),
    );
    return rows as unknown as RecentChapterRow[];
  }

  async recentReadyStories(since: string) {
    const rows = await step("stories", () =>
      this.db
        .selectFrom("stories")
        .select(["family_id", "storyteller_id", "block", "updated_at"])
        .where("status", "=", "ready")
        .where("parent_story_id", "is", null)
        .where("block", "is not", null)
        .where("updated_at", ">", since)
        .orderBy("updated_at", "desc")
        .limit(RECENT_MAX)
        .execute(),
    );
    return rows as RecentStoryRow[];
  }

  async familiesLangs(ids: readonly string[]) {
    if (!ids.length) return [];
    const rows = await quiet(() => this.db.selectFrom("families").select(["id", "labs", "source", "book_langs"]).where("id", "in", [...ids]).execute(), []);
    return rows as FamilyLangsRow[];
  }

  async linkChapters(storytellerIds: readonly string[]) {
    if (!storytellerIds.length) return [];
    const rows = await step("book_chapters (связки)", () =>
      this.db
        .selectFrom("book_chapters")
        .select(["family_id", "storyteller_id", "block", "lang", "status", "source_hash", "link_hash", "link", "review"])
        .where("storyteller_id", "in", [...storytellerIds])
        .execute(),
    );
    return rows as unknown as LinkChapterRow[];
  }

  // ---------- очередь пересборки ----------

  refreshStore() {
    return new SqlRefreshStore(this.db);
  }

  async bumpCounter(key: string, n: number, at: string) {
    const have = await quiet(() => this.db.selectFrom("app_settings").select("value").where("key", "=", key).executeTakeFirst(), undefined);
    const total = Number((have?.value as { total?: unknown } | null | undefined)?.total ?? 0) || 0;
    const row = values({ key, value: { total: total + n, last_at: at }, updated_at: at });
    await step("app_settings", () =>
      this.db
        .insertInto("app_settings")
        .values(row as never)
        .onConflict((oc) => oc.column("key").doUpdateSet(row as never))
        .execute(),
    );
  }

  async storyKeyRow(id: string) {
    const row = await quiet(() => this.db.selectFrom("stories").select(["family_id", "storyteller_id", "block", "parent_story_id"]).where("id", "=", id).executeTakeFirst(), undefined);
    return (row as StoryKeyRow | undefined) ?? null;
  }

  async sessionTeller(id: string) {
    const row = await quiet(() => this.db.selectFrom("sessions").select(["family_id", "storyteller_id"]).where("id", "=", id).executeTakeFirst(), undefined);
    return row ?? null;
  }

  async chapterStates(key: ChapterKey) {
    const rows = await quiet(
      () =>
        this.db
          .selectFrom("book_chapters")
          .select(["lang", "status", "updated_at", "scores"])
          .where("family_id", "=", key.familyId)
          .where("storyteller_id", "=", key.storytellerId)
          .where("block", "=", key.block)
          .execute(),
      [],
    );
    return rows as ChapterStateRow[];
  }

  async chapterState(key: ChapterKey) {
    const rows = await step("book_chapters", () =>
      this.db
        .selectFrom("book_chapters")
        .select(["lang", "status", "updated_at"])
        .where("family_id", "=", key.familyId)
        .where("storyteller_id", "=", key.storytellerId)
        .where("block", "=", key.block)
        .execute(),
    );
    rows.sort((a, b) => a.lang.localeCompare(b.lang));
    const busy = new Set(["assembling", "checking", "translating"]);
    return { print: rows.map((r) => `${r.lang}:${r.status}:${r.updated_at}`).join("|"), busy: rows.some((r) => busy.has(r.status)) };
  }
}
