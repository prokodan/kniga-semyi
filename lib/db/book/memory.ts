// А3-5: BookRepo в памяти — двойник для контрактного теста (lib/db/book/book.test.ts: память = Kysely на PGlite).
// Таблицы — массивы строк как в базе; правила выборок, порядок и «сбой — пусто» — как у SqlBookRepo / SupabaseBookRepo.
// Триггеры базы, которые видит область, повторены здесь: set_updated_at (book_chapters, books, stories) и зеркало
// stories → story_texts с origin из заголовка правки (#246). Очередь — memoryRefreshStore (правила refresh-core.ts).
import { randomUUID } from "node:crypto";
import { memoryRefreshStore } from "@/lib/book/assemble/refresh-core";
import type { CompletionStory } from "@/lib/book/complete";
import type { SessionPick } from "@/lib/book/complete-input";
import { centerOf, inCenter } from "@/lib/centers/books";
import type { Book, BookChapter, BookLang, FamilyEntity, LifeBlock, Story, Storyteller } from "@/lib/types";
import { ENTITY_SOURCE_COLS, STORY_SOURCE_COLS } from "./supabase";
import type {
  AssembleFamily,
  BookFamily,
  BookRepo,
  ChapterKey,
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

type Row = Record<string, unknown>;

const pick = <T>(r: Row, cols: readonly string[]): T => Object.fromEntries(cols.map((c) => [c, r[c] ?? null])) as T;
const cols = (s: string) => s.split(",").map((c) => c.trim());
const clone = <T>(v: T): T => structuredClone(v);
const byAt = (k: string, dir: 1 | -1 = 1) => (a: Row, b: Row) => dir * String(a[k]).localeCompare(String(b[k]));

const STORY_DEFAULTS: Row = {
  session_id: null,
  parent_story_id: null,
  question_id: null,
  block: null,
  audio_url: null,
  duration_sec: null,
  transcript: null,
  text_ru: null,
  text_ko: null,
  title: null,
  title_ko: null,
  quote: null,
  quote_ko: null,
  facts: [],
  followups: [],
  status: "uploaded",
  error: null,
  sort_order: null,
  kick_attempts: 0,
  deferred_followup: null,
  step_started_at: null,
  addition_pending: false,
  question_text: null,
  touched: null,
  fragments: null,
  audio_parts: null,
  transcript_live: null,
  asr_unsure: null,
};

const CHAPTER_DEFAULTS: Row = {
  lang: "ru",
  title: null,
  text: null,
  story_order: [],
  captions: [],
  epigraph: null,
  scores: {},
  checks: [],
  gaps: [],
  status: "assembling",
  error: null,
  attempts: 0,
  link: null,
  link_hash: null,
  review: null,
};

const BOOK_DEFAULTS: Row = { status: "draft", title: null, cover: {}, pdf_url: null, page_count: null, error: null, built_at: null };

export interface BookTables {
  families: Row[];
  storytellers: Row[];
  stories: Row[];
  story_texts: Row[];
  family_entities: Row[];
  family_relations: Row[];
  sessions: Row[];
  book_chapters: Row[];
  books: Row[];
  app_settings: Row[];
}

export class MemoryBookRepo implements BookRepo {
  readonly t: BookTables = {
    families: [],
    storytellers: [],
    stories: [],
    story_texts: [],
    family_entities: [],
    family_relations: [],
    sessions: [],
    book_chapters: [],
    books: [],
    app_settings: [],
  };
  private queue = memoryRefreshStore();
  /** Часы «базы» для created_at / updated_at (тест задаёт). */
  clock = () => new Date().toISOString();

  /** Строка истории со значениями по умолчанию, как insert в базе (зеркало story_texts — тоже). */
  addStory(s: Partial<Story> & Pick<Story, "id" | "family_id" | "storyteller_id">): void {
    const at = this.clock();
    const row: Row = { ...STORY_DEFAULTS, created_at: at, updated_at: at, ...s };
    this.t.stories.push(row);
    this.mirror(row, null, "ai");
  }

  /** Зеркало stories → story_texts (миграции 20261127180000, 20261128213000): origin — из правки, иначе ai / прежний. */
  private mirror(row: Row, before: Row | null, origin: string | null) {
    const pairs: [string, string, string, string][] = [
      ["ru", "text_ru", "title", "quote"],
      ["ko", "text_ko", "title_ko", "quote_ko"],
    ];
    for (const [lang, text, title, quote] of pairs) {
      if (before && before[text] === row[text] && before[title] === row[title] && before[quote] === row[quote]) continue;
      const i = this.t.story_texts.findIndex((x) => x.story_id === row.id && x.lang === lang);
      if (row[text] == null && row[title] == null && row[quote] == null) {
        if (i >= 0) this.t.story_texts.splice(i, 1);
        continue;
      }
      const next = { story_id: row.id, lang, title: row[title], text: row[text], quote: row[quote] };
      if (i < 0) this.t.story_texts.push({ ...next, origin: origin ?? "ai" });
      else this.t.story_texts[i] = { ...this.t.story_texts[i], ...next, origin: origin ?? this.t.story_texts[i]!.origin };
    }
  }

  // ---------- общее ----------

  async storyTexts(storyIds: readonly string[]): Promise<StoryTextRow[]> {
    if (!storyIds.length) return [];
    // Л4e: + origin, is_original, source_hash — как Kysely после миграции 20261217180000 (умолчания колонок)
    return this.t.story_texts
      .filter((r) => storyIds.includes(r.story_id as string))
      .map((r) => ({ ...pick<StoryTextRow>(r, ["story_id", "lang", "title", "text", "quote"]), origin: (r.origin ?? "ai") as StoryTextRow["origin"], is_original: Boolean(r.is_original), source_hash: (r.source_hash ?? null) as string | null }));
  }

  async storyteller(id: string) {
    const r = this.t.storytellers.find((x) => x.id === id);
    return r ? clone(r as unknown as Storyteller) : null;
  }

  // ---------- глава и страница голоса ----------

  async story(id: string) {
    const r = this.t.stories.find((x) => x.id === id);
    return r ? clone(r as unknown as Story) : null;
  }

  async familyBrief(id: string) {
    const r = this.t.families.find((x) => x.id === id);
    return r ? pick<FamilyBrief>(r, ["id", "name", "labs"]) : null;
  }

  async voiceChildren(storyId: string) {
    return this.t.stories
      .filter((s) => s.parent_story_id === storyId && s.audio_url != null && s.status !== "skipped")
      .sort(byAt("created_at"))
      .map((s) => pick<VoiceChild>(s, ["audio_url", "duration_sec", "created_at", "audio_parts"]));
  }

  async chapterRows(familyId: string) {
    return clone(this.t.book_chapters.filter((r) => r.family_id === familyId)) as unknown as BookChapter[];
  }

  async bookFamily(id: string) {
    const r = this.t.families.find((x) => x.id === id);
    return r ? pick<BookFamily>(r, ["id", "name", "book_langs", "labs", "source", "culture_packs"]) : null;
  }

  async readyBlockStories(familyId: string, storytellerId: string, block: LifeBlock) {
    return clone(
      this.t.stories.filter((s) => s.family_id === familyId && s.storyteller_id === storytellerId && s.block === block && s.status === "ready" && s.parent_story_id == null).sort(byAt("created_at")),
    ) as unknown as Story[];
  }

  async readyStoriesIn(familyId: string, storytellerId: string, ids: readonly string[]) {
    return clone(this.t.stories.filter((s) => s.family_id === familyId && s.storyteller_id === storytellerId && s.status === "ready" && ids.includes(s.id as string))) as unknown as Story[];
  }

  async familyCtx(id: string) {
    const r = this.t.families.find((x) => x.id === id);
    return r ? pick<{ labs?: string[] | null; source?: "family" | "kiosk" }>(r, ["labs", "source"]) : null;
  }

  // ---------- книга и PDF ----------

  async entityGender(familyId: string, entityId: string) {
    return this.t.family_entities.find((e) => e.family_id === familyId && e.id === entityId)?.gender ?? null;
  }

  async firstStoryteller(familyId: string) {
    const r = this.t.storytellers.filter((s) => s.family_id === familyId).sort(byAt("created_at"))[0];
    return r ? clone(r as unknown as Storyteller) : null;
  }

  async storytellerIds(familyId: string) {
    return this.t.storytellers.filter((s) => s.family_id === familyId).sort(byAt("created_at")).map((s) => s.id as string);
  }

  async readyBookStories(familyId: string) {
    return clone(this.t.stories.filter((s) => s.family_id === familyId && s.status === "ready" && s.parent_story_id == null)) as unknown as Story[];
  }

  async latestBook(familyId: string) {
    const r = this.t.books.filter((b) => b.family_id === familyId).sort(byAt("created_at", -1))[0];
    return r ? clone(r as unknown as Book) : null;
  }

  async saveBook(familyId: string, currentId: string | null, patch: Partial<Book>) {
    const set = Object.fromEntries(Object.entries(patch).filter(([, v]) => v !== undefined));
    const at = this.clock();
    if (currentId) {
      const r = this.t.books.find((b) => b.id === currentId);
      if (!r) throw new Error("запись книги: нет данных");
      Object.assign(r, set, Object.keys(set).length ? { updated_at: at } : {});
      return clone(r as unknown as Book);
    }
    const r: Row = { id: randomUUID(), family_id: familyId, ...BOOK_DEFAULTS, created_at: at, updated_at: at, ...set };
    this.t.books.push(r);
    return clone(r as unknown as Book);
  }

  async bookEntities(familyId: string) {
    return this.t.family_entities.filter((e) => e.family_id === familyId).map((e) => pick<Pick<FamilyEntity, "kind" | "name_ru" | "description">>(e, ["kind", "name_ru", "description"]));
  }

  // ---------- веха, анкета, модуль книги ----------

  async completionStories(familyId: string) {
    return this.t.stories.filter((s) => s.family_id === familyId).map((s) => pick<CompletionStory>(s, ["question_id", "status", "parent_story_id", "storyteller_id"]));
  }

  async completionSessions(familyId: string, storytellerId?: string | null) {
    return this.t.sessions
      .filter((s) => s.family_id === familyId && (!storytellerId || s.storyteller_id === storytellerId))
      .sort(byAt("started_at", -1))
      .slice(0, 50)
      .map((s) => clone(pick<SessionPick>(s, ["started_at", "state"])));
  }

  async parentEntities(familyId: string, entityId: string) {
    const ids = this.t.family_relations.filter((r) => r.family_id === familyId && r.kind === "parent" && r.to_entity_id === entityId).map((r) => r.from_entity_id);
    return this.t.family_entities.filter((e) => e.family_id === familyId && ids.includes(e.id)).map((e) => pick<ParentEntity>(e, ["name_ru", "gender", "source"]));
  }

  async storyRuTexts(familyId: string, ids: readonly string[]) {
    return this.t.stories.filter((s) => s.family_id === familyId && ids.includes(s.id as string)).map((s) => pick<{ id: string; text_ru: string | null }>(s, ["id", "text_ru"]));
  }

  async centerFamilies(orgId: string, ids: readonly string[]) {
    return this.t.families
      .filter((f) => ids.includes(f.id as string) && inCenter(orgId, centerOf({ source: f.source as string }, null)))
      .slice(0, 2000)
      .map((f) => ({ ...pick<ModuleFamilyRow>(f, ["id", "source", "labs"]), row: null }));
  }

  async saveDraft(storyId: string, patch: DraftPatch, at: string) {
    const r = this.t.stories.find((s) => s.id === storyId);
    if (!r) return; // update без строк — не ошибка
    const before = { ...r };
    Object.assign(r, Object.fromEntries(Object.entries(patch).filter(([, v]) => v !== undefined)), { updated_at: at });
    this.mirror(r, before, "family");
  }

  // ---------- сборщик глав ----------

  async assembleFamily(id: string) {
    const r = this.t.families.find((x) => x.id === id);
    return r ? pick<AssembleFamily>(r, ["id", "labs", "source", "book_langs", "culture_packs"]) : null;
  }

  async tellerStories(familyId: string, storytellerId: string) {
    return clone(this.t.stories.filter((s) => s.family_id === familyId && s.storyteller_id === storytellerId).map((s) => pick<Story>(s, cols(STORY_SOURCE_COLS))));
  }

  async sourceEntities(familyId: string) {
    return clone(this.t.family_entities.filter((e) => e.family_id === familyId).map((e) => pick<FamilyEntity & { same_as?: string | null }>(e, cols(ENTITY_SOURCE_COLS))));
  }

  async sessionStates(storytellerId: string) {
    return this.t.sessions
      .filter((s) => s.storyteller_id === storytellerId)
      .sort(byAt("started_at", -1))
      .slice(0, 50)
      .map((s) => clone({ state: s.state as { skipped_question_ids?: string[] } | null }));
  }

  private chaptersOf(key: ChapterKey) {
    return this.t.book_chapters.filter((r) => r.family_id === key.familyId && r.storyteller_id === key.storytellerId && r.block === key.block);
  }

  async blockChapters(key: ChapterKey) {
    return clone(this.chaptersOf(key)) as unknown as BookChapter[];
  }

  async upsertChapter(key: ChapterKey, lang: BookLang, patch: Partial<BookChapter>) {
    const set = Object.fromEntries(Object.entries(patch).filter(([, v]) => v !== undefined));
    const at = this.clock();
    const have = this.chaptersOf(key).find((r) => r.lang === lang);
    if (have) {
      Object.assign(have, clone(set), { updated_at: at });
      return;
    }
    if (set.source_hash == null) throw new Error('book_chapters: null value in column "source_hash"');
    this.t.book_chapters.push({ id: randomUUID(), family_id: key.familyId, storyteller_id: key.storytellerId, block: key.block, ...CHAPTER_DEFAULTS, lang, created_at: at, updated_at: at, ...clone(set) });
  }

  async chapterManual(key: ChapterKey) {
    return Object.fromEntries(this.chaptersOf(key).map((r) => [r.lang as string, clone(r.manual ?? [])]));
  }

  async familyManual(familyId: string) {
    return this.t.book_chapters
      .filter((r) => r.family_id === familyId)
      .map((r) => ({ storyteller_id: r.storyteller_id as string, block: r.block as string, lang: r.lang as string, manual: clone(r.manual ?? []) }));
  }

  async saveChapterManual(key: ChapterKey, lang: BookLang, manual: unknown[]) {
    const have = this.chaptersOf(key).find((r) => r.lang === lang);
    if (!have) throw new Error("book_chapters: строки главы нет");
    have.manual = clone(manual);
  }

  async deleteChapters(ids: readonly string[]) {
    this.t.book_chapters = this.t.book_chapters.filter((r) => !ids.includes(r.id as string));
  }

  async storyWithKids(storyId: string) {
    return {
      top: clone(this.t.stories.filter((s) => s.id === storyId)) as unknown as Story[],
      kids: clone(this.t.stories.filter((s) => s.parent_story_id === storyId)) as unknown as Story[],
    };
  }

  async tellerRuChapters(familyId: string, storytellerId: string) {
    return clone(this.t.book_chapters.filter((r) => r.family_id === familyId && r.storyteller_id === storytellerId && r.lang === "ru")) as unknown as BookChapter[];
  }

  async touchedStories(storytellerIds: readonly string[]) {
    return clone(
      this.t.stories
        .filter((s) => storytellerIds.includes(s.storyteller_id as string) && s.touched != null)
        .slice(0, 500)
        .map((s) => pick<TouchedStoryRow>(s, ["id", "family_id", "storyteller_id", "block", "parent_story_id", "updated_at", "touched"])),
    );
  }

  async tellerChapterScores(storytellerIds: readonly string[]) {
    return clone(this.t.book_chapters.filter((r) => storytellerIds.includes(r.storyteller_id as string)).map((r) => pick<ChapterScoresRow>(r, ["family_id", "storyteller_id", "block", "scores"])));
  }

  async recentChapters(since: string) {
    return clone(
      this.t.book_chapters
        .filter((r) => Date.parse(r.updated_at as string) > Date.parse(since))
        .map((r) => pick<RecentChapterRow>(r, ["family_id", "storyteller_id", "block", "lang", "status", "updated_at", "scores"])),
    );
  }

  async recentReadyStories(since: string) {
    return this.t.stories
      .filter((s) => s.status === "ready" && s.parent_story_id == null && s.block != null && Date.parse(s.updated_at as string) > Date.parse(since))
      .sort(byAt("updated_at", -1))
      .slice(0, RECENT_MAX)
      .map((s) => pick<RecentStoryRow>(s, ["family_id", "storyteller_id", "block", "updated_at"]));
  }

  async familiesLangs(ids: readonly string[]) {
    return this.t.families.filter((f) => ids.includes(f.id as string)).map((f) => pick<FamilyLangsRow>(f, ["id", "labs", "source", "book_langs"]));
  }

  async linkChapters(storytellerIds: readonly string[]) {
    return clone(
      this.t.book_chapters
        .filter((r) => storytellerIds.includes(r.storyteller_id as string))
        .map((r) => pick<LinkChapterRow>(r, ["family_id", "storyteller_id", "block", "lang", "status", "source_hash", "link_hash", "link", "review"])),
    );
  }

  // ---------- очередь пересборки ----------

  refreshStore() {
    return this.queue;
  }

  async bumpCounter(key: string, n: number, at: string) {
    const r = this.t.app_settings.find((x) => x.key === key);
    const total = Number((r?.value as { total?: unknown } | undefined)?.total ?? 0) || 0;
    const value = { total: total + n, last_at: at };
    if (r) Object.assign(r, { value, updated_at: at });
    else this.t.app_settings.push({ key, value, updated_at: at });
  }

  async storyKeyRow(id: string) {
    const r = this.t.stories.find((s) => s.id === id);
    return r ? pick<StoryKeyRow>(r, ["family_id", "storyteller_id", "block", "parent_story_id"]) : null;
  }

  async sessionTeller(id: string) {
    const r = this.t.sessions.find((s) => s.id === id);
    return r ? pick<{ family_id: string; storyteller_id: string }>(r, ["family_id", "storyteller_id"]) : null;
  }

  async chapterStates(key: ChapterKey) {
    return clone(this.chaptersOf(key).map((r) => pick<ChapterStateRow>(r, ["lang", "status", "updated_at", "scores"])));
  }

  async chapterState(key: ChapterKey) {
    const rows = this.chaptersOf(key).map((r) => pick<{ lang: string; status: string; updated_at: string }>(r, ["lang", "status", "updated_at"]));
    rows.sort((a, b) => a.lang.localeCompare(b.lang));
    const busy = new Set(["assembling", "checking", "translating"]);
    return { print: rows.map((r) => `${r.lang}:${r.status}:${r.updated_at}`).join("|"), busy: rows.some((r) => busy.has(r.status)) };
  }
}
