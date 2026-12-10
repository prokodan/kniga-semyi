// А3-7: порты доступа к данным админки (app/admin/**, app/api/admin/**) — области `admin` (docs/REPOSITORY.md §5, §7 № 7).
// Интерфейсы без Kysely и supabase-js: прежние запросы — supabase*.ts (перенесены без изменений), новые — sql*.ts (Kysely).
// Логика админки (сборка строк, имена по приватности, лимит PIN, разбор маршрутов ИИ) осталась в app/admin — здесь только данные.
// Любой метод при сбое базы бросает Error("<таблица>: <текст>") — текст без данных семьи; вызывающий решает, что показать.
import type { QualityProposal } from "@/lib/quality/findings";
import type { BookChapter, BookLang, BookStatus, DemoOrder, Family, LifeBlock, Story } from "@/lib/types";
import type { SpineState } from "@/lib/interview/spine";

// ---------------- общее: ссылки на семьи и рассказчиков ----------------

/** Семья для подписи в списках: имя читают, но наружу оно выходит только у демо и раскрытых (lib/privacy/label). */
export interface FamilyRef {
  id: string;
  name: string;
  book_langs?: BookLang[] | null;
  is_demo?: boolean | null;
}

export interface AdminLookupDb {
  /** Семьи по id (пустой список — пустой ответ без запроса). Порядок не гарантирован. */
  familyRefs(ids: readonly string[]): Promise<FamilyRef[]>;
  /** Имена рассказчиков по id. */
  tellerNames(ids: readonly string[]): Promise<{ id: string; name: string }[]>;
}

// ---------------- /admin/families ----------------

/** Колонки семьи для списка. Открытый access_token порт не отдаёт (на пути Kysely колонки не читаются вовсе). */
export type AdminFamilyRow = Pick<Family, "id" | "name" | "source" | "is_demo" | "created_at" | "labs">;
export type AdminStoryRow = Pick<Story, "id" | "family_id" | "status" | "parent_story_id"> & { question_id?: string | null; block?: LifeBlock | null };
export type AdminBookRow = { family_id: string; status: BookStatus; page_count: number | null; created_at: string };
export type AdminOrderRow = Pick<DemoOrder, "family_id" | "product" | "amount_kzt" | "extras" | "status" | "created_at">;
/** cost_usd — число (numeric из базы приведён Number()). */
export type AdminUsageRow = { story_id: string | null; family_id?: string | null; cost_usd: number | null };
export type AdminSpineRow = { family_id: string; started_at: string; spine: SpineState };

export interface AdminFamiliesDb {
  /** Все семьи, по created_at (страницами по 1000, не больше 50 страниц). */
  families(): Promise<AdminFamilyRow[]>;
  stories(): Promise<AdminStoryRow[]>;
  books(): Promise<AdminBookRow[]>;
  orders(): Promise<AdminOrderRow[]>;
  /** Расход ИИ на семью (#204): строки с family_id или story_id и cost_usd > 0; до миграции family_id — по story_id. */
  usage(): Promise<AdminUsageRow[]>;
  /** #446: костяк последних сессий (state.spine). Ошибка — исключение: вызывающий решает, что показать (load.ts — пусто). */
  spines(): Promise<AdminSpineRow[]>;
  /** families.labs: undefined — семьи нет; null — колонка пуста. */
  labs(familyId: string): Promise<string[] | null | undefined>;
  /** Перезаписать labs одной операцией; false — семьи нет. */
  setLabs(familyId: string, labs: string[]): Promise<boolean>;
}

// ---------------- /admin/chapters, /admin/tales ----------------

export type AdminReadyStory = { family_id: string; storyteller_id: string; block: LifeBlock | null; updated_at: string };

export interface AdminChaptersDb extends AdminLookupDb {
  /** Последние главы всех семей (updated_at по убыванию). */
  recentChapters(limit: number): Promise<BookChapter[]>;
  chapter(id: string): Promise<BookChapter | null>;
  /** Решение человека по главе: NULL (нет решения) — настоящий SQL NULL, не JSON null. */
  setReview(id: string, review: BookChapter["review"] | null): Promise<void>;
  /** Готовые основные истории с разделом, новые сверху (updated_at). */
  readyStories(limit: number): Promise<AdminReadyStory[]>;
  /** То же у одной семьи (без updated_at). */
  readyStoriesOf(familyId: string): Promise<{ family_id: string; storyteller_id: string; block: LifeBlock | null }[]>;
  /** Строки book_chapters со статусом ready у семей (по строке на главу — считает вызывающий). */
  readyChapterFamilies(familyIds: readonly string[]): Promise<{ family_id: string }[]>;
  chaptersOf(familyId: string): Promise<{ id: string; lang: BookLang }[]>;
  deleteChapters(ids: readonly string[]): Promise<void>;
  /** source_hash = "": шаг сборки соберёт главу снова. */
  rehashChapters(ids: readonly string[]): Promise<void>;
}

// ---------------- /admin/ai ----------------

export type AdminUsageLite = { step: string; provider: string; model: string; status: string; cost_usd: number; created_at: string; env?: string | null };
export type AdminUsageError = AdminUsageLite & { error: string | null };
export type AdminBookCostUsage = { story_id: string | null; family_id?: string | null; status: string; cost_usd: number | null; env?: string | null };

export type RouteRowPatch = { providers?: unknown[]; pinned_provider?: string | null; enabled?: boolean };
export type ProviderRowPatch = {
  enabled?: boolean;
  paid?: boolean;
  daily_budget_usd?: number | null;
  monthly_budget_usd?: number | null;
  cooldown_minutes?: number;
};

export interface AdminAiDb {
  /** Строки как в таблице (разбор — mergeRoutes / parseRouteRow в app/admin/ai/_lib/routes.ts). */
  routeRows(): Promise<Record<string, unknown>[]>;
  routeRow(step: string): Promise<Record<string, unknown> | null>;
  providerRows(): Promise<Record<string, unknown>[]>;
  /** Есть ли колонка ai_usage.<имя> (до migrate её нет): проба `select <колонка> limit 1`. */
  hasUsageColumn(column: "env" | "family_id"): Promise<boolean>;
  usageSince(since: Date, withEnv: boolean): Promise<AdminUsageLite[]>;
  recentErrors(limit: number): Promise<AdminUsageError[]>;
  bookCostStories(): Promise<{ id: string; family_id: string; status: string; parent_story_id: string | null }[]>;
  bookCostFamilies(): Promise<{ id: string; is_demo: boolean | null }[]>;
  /** Расход со ссылкой на историю / семью, без cache_hit; optional — какие из колонок family_id / env есть. */
  bookCostUsage(optional: readonly ("family_id" | "env")[]): Promise<AdminBookCostUsage[]>;
  updateRoute(step: string, patch: RouteRowPatch): Promise<void>;
  insertRoute(row: { step: string; providers: unknown[]; pinned_provider: string | null; timeout_ms: number; enabled: boolean }): Promise<void>;
  providerExists(provider: string): Promise<boolean>;
  updateProvider(provider: string, patch: ProviderRowPatch): Promise<void>;
  insertProvider(row: ProviderRowPatch & { provider: string }): Promise<void>;
}

// ---------------- лимит PIN ----------------

export interface PinAttemptsDb {
  /** Времена неудач (мс, новые сверху) с момента since — не больше limit. */
  failTimes(scope: string, ipHash: string, since: Date, limit: number): Promise<number[]>;
  addFail(scope: string, ipHash: string, at: Date): Promise<void>;
  /** Уборка старых строк. */
  purgeBefore(before: Date): Promise<void>;
  clear(scope: string, ipHash: string): Promise<void>;
}

// ---------------- /admin/voice ----------------

export interface AdminVoiceDb extends AdminLookupDb {
  /** family_id строк словаря (по строке на слово) — число слов считает вызывающий. */
  entityFamilyIds(limit: number): Promise<string[]>;
  /** Расход озвучки: шаги tts / pronounce, статус ok, с момента since. */
  usage(since: string, limit: number): Promise<{ step: string; cost_usd: number | null; family_id: string | null }[]>;
  /** Длительности готовых дублей библиотеки, мс. */
  libraryClipMs(limit: number): Promise<(number | null)[]>;
}

// ---------------- /admin (демо) ----------------

export interface AdminDemoState {
  familyExists: boolean;
  stories: { status: string; audio_url: string | null }[];
  book: { status: string; page_count: number | null } | null;
  kioskStoryExists: boolean;
}

export interface AdminDemoDb {
  setConsentAudio(storytellerId: string, path: string): Promise<void>;
  setStoryAudio(storyId: string, path: string): Promise<void>;
  demoState(familyId: string, kioskStoryId: string): Promise<AdminDemoState>;
}

// ---------------- /admin/quality ----------------

/** Строка банка проверок (quality_items) для материала «Проверок». */
export type AdminQualityItem = {
  id: string;
  run_id: string | null;
  position: number;
  title: string | null;
  src_text: string;
  out_text: string;
  lang_from: string;
  lang_to: string;
  focus_terms: unknown;
};
export type AdminQualityRun = { id: string; kind: string; ref_id: string; commit_sha?: string };
export type AdminQualityText = { id: string; event?: string; nuance_tags?: string[]; persona_id?: string };
export type AdminQualityPersona = { id: string; name: string; bio?: string };

export interface FindingBrief {
  id: string;
  pair: string;
  component: string;
  severity: string;
  summary: string;
  count: number;
  feedback_ids: string[];
  /** #465: «было → стало» в карточке PR */
  fix?: { wrong?: string; right?: string } | null;
}

export type ProposalStatePatch = Partial<Pick<QualityProposal, "status" | "reject_reason" | "error">>;

export interface AdminQualityDb {
  /** Открытые (new) находки пары: что исправлять (fix) и о чём (summary). */
  pairFindings(pair: string, limit: number): Promise<{ fix?: { wrong?: string; right?: string } | null; summary?: string }[]>;
  /** Свежие строки банка пары языков, шаг translate, новые сверху. */
  materialItems(from: string, to: string, limit: number): Promise<AdminQualityItem[]>;
  runsByIds(ids: readonly string[]): Promise<AdminQualityRun[]>;
  textsByIds(ids: readonly string[]): Promise<AdminQualityText[]>;
  personasByIds(ids: readonly string[]): Promise<AdminQualityPersona[]>;
  /** id текста банка (quality_texts) по строке quality_items — через прогон kind = text. */
  textIdOfItem(itemRef: string): Promise<string | null>;
  proposals(opts: { pair?: string; statuses?: readonly string[]; limit: number }): Promise<QualityProposal[]>;
  proposal(id: string): Promise<QualityProposal | null>;
  patchProposal(id: string, patch: ProposalStatePatch): Promise<void>;
  findingBriefs(ids: readonly string[]): Promise<FindingBrief[]>;
  /** Находки предложения → patch (скрыть / вернуть в новые); трогаем только ещё привязанные к этому предложению. Сколько изменено. */
  releaseFindings(ids: readonly string[], proposalId: string, patch: { status: string; proposal_id?: null }): Promise<number>;
}
