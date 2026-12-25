// А3-5: область book — доступ к данным книги (docs/REPOSITORY.md §5, §7 № 5): глава и страница голоса, главы сборщика
// (book_chapters), строка books и источник PDF, веха «книга записана», анкета рассказчика, модуль книги центра / киоска,
// правка черновика, сборщик глав (lib/book/assemble/job.ts) и очередь пересборки (chapter_refresh).
// Адаптеры: supabase.ts (прежние запросы, перенесены без изменений), sql.ts (Kysely), memory.ts (контрактный тест).
// Выбор — index.ts. Логика книги, сборщика и PDF — не здесь: только запросы.
import type { CompletionStory } from "@/lib/book/complete";
import type { SessionPick } from "@/lib/book/complete-input";
import type { RefreshKey, RefreshStore } from "@/lib/book/assemble/refresh-core";
import type { LinkRow } from "@/lib/book/level/link-due";
import type { StoryTextRow } from "@/lib/book/texts";
import type { FamilySource } from "@/lib/source-rules";
import type { CenterRow } from "@/lib/centers/books";
import type { Book, BookChapter, BookLang, Family, FamilyEntity, LifeBlock, Story, Storyteller } from "@/lib/types";

export type { StoryTextRow };

/** Раздел главы рассказчика (ключ строк book_chapters и chapter_refresh). */
export type ChapterKey = RefreshKey;

/** Семья для показа главы: имя и метки (флаги семьи). */
export type FamilyBrief = Pick<Family, "id" | "name"> & { labs?: string[] | null };

/** Семья для книги и голосов главы: языки, метки, источник, пакеты. */
export type BookFamily = Pick<Family, "id" | "name"> & {
  book_langs?: string[] | null;
  labs?: string[] | null;
  source?: FamilySource;
  culture_packs?: string[] | null;
};

/** Семья для сборщика: метки, источник, языки и пакеты. */
export type AssembleFamily = { id: string; source: FamilySource; labs?: string[] | null; book_langs?: BookLang[] | null; culture_packs?: string[] | null };

/** Уточнение с записью — часть голоса главы (по времени записи). */
export type VoiceChild = Pick<Story, "audio_url" | "duration_sec" | "created_at"> & { audio_parts?: Story["audio_parts"] };

/** Человек древа — родитель рассказчика (анкета #548). */
export type ParentEntity = { name_ru: string; gender?: string | null; source: string };

/** Семья модуля книги (центр, киоск). */
/** row — строка книги центра (Ц1, centers_v1); поля нет — флаг выключен */
export type ModuleFamilyRow = { id: string; source?: string | null; labs?: string[] | null; row?: CenterRow | null };

/** Поля правки черновика (I6). */
export type DraftPatch = Pick<Story, "title" | "quote" | "text_ru" | "title_ko" | "quote_ko" | "text_ko" | "status" | "error">;

/** Рассказ с разметкой кусков (#677) — для разделов-соседей таймера. */
export type TouchedStoryRow = { id: string; family_id: string; storyteller_id: string; block: LifeBlock | null; parent_story_id: string | null; updated_at: string; touched?: unknown };

/** Глава рассказчика: раздел и оценки (куски, унесённые в другие разделы). */
export type ChapterScoresRow = { family_id: string; storyteller_id: string; block: LifeBlock; scores?: unknown };

/** Глава, изменённая в окне таймера. */
export type RecentChapterRow = Pick<BookChapter, "family_id" | "storyteller_id" | "block" | "lang" | "status" | "updated_at" | "scores">;

/** Готовый рассказ, изменённый в окне таймера. */
export type RecentStoryRow = { family_id: string; storyteller_id: string; block: LifeBlock; updated_at: string };

/** Семья для языков глав (chapterLangs). */
export type FamilyLangsRow = { id: string; source: FamilySource; labs?: string[] | null; book_langs?: BookLang[] | null };

/** Глава для таймера связок (#548). */
export type LinkChapterRow = LinkRow & { family_id: string; storyteller_id: string };

/** Состояние строк главы для страницы раздела (loadFastView). */
export type ChapterStateRow = { lang: string; status: string; updated_at: string; scores?: { origin?: string } | null };

/** Раздел рассказа (у уточнения — основной рассказ). */
export type StoryKeyRow = { family_id: string; storyteller_id: string; block: string | null; parent_story_id: string | null };

/** «Отпечаток» главы раздела для идемпотентности таймера (lib/db/chapter-state.ts). */
export interface ChapterState {
  print: string;
  busy: boolean;
}

/** #1959: ручные правки строки главы (сырые — разбирает readManual). */
export interface ChapterManualRow {
  storyteller_id: string;
  block: string;
  lang: string;
  manual: unknown;
}

/** Таймер глав (П3 № 10): столько готовых рассказов за 48 часов он видит — с запасом впятеро для 600 книг в месяц (≈ 1 000). */
export const RECENT_MAX = 5000;

/**
 * Запросы области book. Ошибки — исключение с текстом «<что>: <текст базы>» там, где прежний код бросал; там, где прежний
 * код считал сбой пустым ответом, — тот же пустой ответ (описано у метода). Тексты ошибок без данных семьи.
 */
export interface BookRepo {
  // ---------- общее ----------
  /** story_texts историй. Пусто, нет таблицы (до migrate), ошибка — пусто: читаем старые колонки. */
  storyTexts(storyIds: readonly string[]): Promise<StoryTextRow[]>;
  /** Рассказчик целиком. Нет / ошибка — null. */
  storyteller(id: string): Promise<Storyteller | null>;

  // ---------- глава и страница голоса (lib/book/chapter.ts, chapters-db.ts, app/listen) ----------
  /** История целиком. Ошибка — «чтение истории: …». */
  story(id: string): Promise<Story | null>;
  /** Семья истории: id, имя, метки. Ошибка — «семья истории: …». */
  familyBrief(id: string): Promise<FamilyBrief | null>;
  /** Уточнения с записью, кроме skipped, по времени записи. Ошибка — в лог, пусто. */
  voiceChildren(storyId: string): Promise<VoiceChild[]>;
  /** Все строки book_chapters семьи. Ошибка — исключение (вызывающий пишет в лог и показывает истории). */
  chapterRows(familyId: string): Promise<BookChapter[]>;
  /** Семья для книги: имя, языки, метки, источник, пакеты. Ошибка — «семья: …». */
  bookFamily(id: string): Promise<BookFamily | null>;
  /** Готовые основные рассказы раздела рассказчика, по времени записи. Ошибка — исключение. */
  readyBlockStories(familyId: string, storytellerId: string, block: LifeBlock): Promise<Story[]>;
  /** Готовые рассказы рассказчика из списка (куски в чужой главе). Пустой список — пусто. Ошибка — исключение. */
  readyStoriesIn(familyId: string, storytellerId: string, ids: readonly string[]): Promise<Story[]>;
  /** Метки и источник семьи (флаги страницы голоса). Нет — null; ошибка — исключение. */
  familyCtx(id: string): Promise<{ labs?: string[] | null; source?: FamilySource } | null>;

  // ---------- книга и PDF (lib/book/build.ts) ----------
  /** Пол человека древа (family_entities.gender). Нет / ошибка — null. */
  entityGender(familyId: string, entityId: string): Promise<unknown>;
  /** Первый рассказчик семьи (по created_at). Ошибка — «рассказчик: …». */
  firstStoryteller(familyId: string): Promise<Storyteller | null>;
  /** П2 (#1604): id всех рассказчиков семьи (по created_at) — версия книги общая, главы пересобираются у каждого. Ошибка — «рассказчики: …». */
  storytellerIds(familyId: string): Promise<string[]>;
  /** Готовые основные рассказы семьи (главы книги). Ошибка — «главы: …». */
  readyBookStories(familyId: string): Promise<Story[]>;
  /** Последняя строка books семьи. Ошибка — «книга: …». */
  latestBook(familyId: string): Promise<Book | null>;
  /** Запись книги: currentId — обновить эту строку, иначе вставить новую. Ошибка — «запись книги: …». */
  saveBook(familyId: string, currentId: string | null, patch: Partial<Book>): Promise<Book>;
  /** Словарь семьи для вставки «Слова нашей семьи». Ошибка — пусто. */
  bookEntities(familyId: string): Promise<Pick<FamilyEntity, "kind" | "name_ru" | "description">[]>;

  // ---------- веха, анкета, модуль книги ----------
  /** Рассказы семьи для вехи (все статусы). Ошибка — «рассказы: …». */
  completionStories(familyId: string): Promise<CompletionStory[]>;
  /** До 50 последних сессий (рассказчика или всей семьи): начало и state. Ошибка — исключение (вызывающий — в лог, пусто). */
  completionSessions(familyId: string, storytellerId?: string | null): Promise<SessionPick[]>;
  /** Родители человека древа (связь parent → entityId) — имя, пол, источник. Нет связей / ошибка — пусто. */
  parentEntities(familyId: string, entityId: string): Promise<ParentEntity[]>;
  /** Русский текст рассказов семьи из списка (куски на странице книги). Пустой список — пусто. Ошибка — исключение. */
  storyRuTexts(familyId: string, ids: readonly string[]): Promise<{ id: string; text_ru: string | null }[]>;
  /** Ц1: книги этого центра среди ids (не больше 2000). Чужие и неизвестный центр — мимо. Ошибка — «книжный модуль: семьи — …». */
  centerFamilies(orgId: string, ids: readonly string[]): Promise<ModuleFamilyRow[]>;
  /** Правка черновика семьёй: поля истории и updated_at; story_texts.origin = family в той же записи. Ошибка — «сохранение правки: …». */
  saveDraft(storyId: string, patch: DraftPatch, at: string): Promise<void>;

  // ---------- сборщик глав (lib/book/assemble/job.ts) ----------
  /** Семья для сборки. Нет / ошибка — null. */
  assembleFamily(id: string): Promise<AssembleFamily | null>;
  /** Все рассказы рассказчика (колонки сборки, STORY_SOURCE_COLS). Ошибка — «stories: …». */
  tellerStories(familyId: string, storytellerId: string): Promise<Story[]>;
  /** Словарь семьи для сборки (ENTITY_SOURCE_COLS). Ошибка — пусто. */
  sourceEntities(familyId: string): Promise<(FamilyEntity & { same_as?: string | null })[]>;
  /** state 50 последних сессий рассказчика. Ошибка — исключение (вызывающий считает «пропусков нет»). */
  sessionStates(storytellerId: string): Promise<{ state: { skipped_question_ids?: string[] } | null }[]>;
  /** Строки главы раздела (все языки). Ошибка — «book_chapters: …». */
  blockChapters(key: ChapterKey): Promise<BookChapter[]>;
  /** upsert строки главы по (семья, рассказчик, раздел, язык) — переданные поля. Ошибка — «book_chapters: …». */
  upsertChapter(key: ChapterKey, lang: BookLang, patch: Partial<BookChapter>): Promise<void>;
  /** Удалить строки глав. Ошибка не мешает шагу (как раньше). */
  deleteChapters(ids: readonly string[]): Promise<void>;
  /**
   * Л2b-1: ручные правки семьи по языкам строк главы раздела (book_chapters.manual, сырые значения — разбирает
   * lib/book/assemble/manual.ts readManual). Ошибка (колонки ещё нет — миграция не применена) — пусто.
   */
  chapterManual(key: ChapterKey): Promise<Partial<Record<string, unknown>>>;
  /** #1959: ручные правки всех глав семьи одним чтением (PDF, пометка «главы обновились»). Ошибка / нет колонки — пусто. */
  familyManual(familyId: string): Promise<ChapterManualRow[]>;
  /** Л2b-1: записать ручные правки строки главы на языке lang (только колонку manual). Строки нет — ошибка «book_chapters: …». */
  saveChapterManual(key: ChapterKey, lang: BookLang, manual: unknown[]): Promise<void>;
  /** Рассказ (0 или 1 строка) и его уточнения — целиком. Ошибка — пусто. */
  storyWithKids(storyId: string): Promise<{ top: Story[]; kids: Story[] }>;
  /** Русские строки глав рассказчика. Ошибка — «book_chapters: …». */
  tellerRuChapters(familyId: string, storytellerId: string): Promise<BookChapter[]>;
  /** Рассказы рассказчиков с разметкой кусков (touched не null), до 500. Ошибка — исключение. */
  touchedStories(storytellerIds: readonly string[]): Promise<TouchedStoryRow[]>;
  /** Главы рассказчиков: раздел и оценки. Ошибка — пусто. */
  tellerChapterScores(storytellerIds: readonly string[]): Promise<ChapterScoresRow[]>;
  /** Главы, изменённые позже since, новые первыми. Ошибка — «book_chapters: …». */
  recentChapters(since: string): Promise<RecentChapterRow[]>;
  /** Готовые основные рассказы с разделом, изменённые позже since, новые первыми, до RECENT_MAX. Ошибка — «stories: …». */
  recentReadyStories(since: string): Promise<RecentStoryRow[]>;
  /** Языки семей. Ошибка — пусто. */
  familiesLangs(ids: readonly string[]): Promise<FamilyLangsRow[]>;
  /** Главы рассказчиков для таймера связок. Ошибка — «book_chapters (связки): …». */
  linkChapters(storytellerIds: readonly string[]): Promise<LinkChapterRow[]>;

  // ---------- очередь пересборки (lib/book/assemble/refresh.ts, refresh-jobs.ts) ----------
  /** Хранилище chapter_refresh (правила — refresh-core.ts). */
  refreshStore(): RefreshStore;
  /** Прибавить n к счётчику app_settings[key] = {total, last_at}. Ошибка записи — исключение. */
  bumpCounter(key: string, n: number, at: string): Promise<void>;
  /** Раздел рассказа. Нет / ошибка — null. */
  storyKeyRow(id: string): Promise<StoryKeyRow | null>;
  /** Семья и рассказчик сессии. Нет / ошибка — null. */
  sessionTeller(id: string): Promise<{ family_id: string; storyteller_id: string } | null>;
  /** Строки главы для состояния сборки на странице раздела. Ошибка — пусто. */
  chapterStates(key: ChapterKey): Promise<ChapterStateRow[]>;
  /** «Отпечаток» главы (язык:статус:время). Ошибка — «book_chapters: …». */
  chapterState(key: ChapterKey): Promise<ChapterState>;
}
