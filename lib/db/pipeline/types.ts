// А3-3: область pipeline — хранилище конвейера истории (docs/REPOSITORY.md §5, §7 № 3).
// Два интерфейса: PipelineRepo (шаги конвейера: lib/pipeline/repo.ts, он же Memory для тестов) и PipelineOps — запросы, которые
// раньше лежали прямо в lib/pipeline (подстраховка kick, подталкивание heal, языки книги). Адаптеры: supabase.ts (прежний код),
// sql.ts (Kysely), memory.ts (тесты). Выбор — index.ts.
import type { Family, StoryStatus } from "@/lib/types";

/** Флаги языков семьи и древо (lib/flags, lib/source-flag, lib/tree — server-only, поэтому снаружи). Нет — выключено. */
export interface PipelineRepoOptions {
  /** #231: включён ли флаг lang_kk семье. */
  langKk?: (family: Pick<Family, "id" | "labs" | "source">) => boolean;
  /** Л8a (A-01, #1394): включён ли флаг book_any_lang семье — план перевода видит языки книги en / uk. Нет — выключен. */
  bookAny?: (family: Pick<Family, "id" | "labs" | "source">) => boolean;
  /** ТР3 (#1529): включён ли флаг lang_tr семье — третий (докупленный) язык tr в плане перевода. Нет — выключен. */
  langTr?: (family: Pick<Family, "id" | "labs" | "source">) => boolean;
  /** #265: древо семьи после словаря. Нет — не трогаем. */
  tree?: (family: Pick<Family, "id" | "labs">) => Promise<void>;
  /** #300: включён ли флаг spoken_kk семье (расшифровка по языку рассказа). */
  spokenKk?: (family: Pick<Family, "id" | "labs" | "source">) => boolean;
  /** #418: включён ли флаг spoken_mixed семье (смешанная речь). */
  mixed?: (family: Pick<Family, "id" | "labs" | "source">) => boolean;
}

/** История на шаге, которую смотрит подстраховка kick (#171). */
export interface KickRow {
  id: string;
  family_id: string;
  status: StoryStatus;
  kick_attempts: number;
  /** Отметка ожидания (lib/pipeline/wait-mark.ts) или причина failed */
  error: string | null;
}

/** История для подталкивания семьёй (#166). */
export interface HealRow {
  id: string;
  status: StoryStatus;
  updated_at: string;
  step_started_at: string | null;
}

/** Строка семьи для языков книги (#299). */
export interface FamilyLangsRow {
  id: string;
  book_langs: string[] | null;
  labs: string[] | null;
  source: string;
}

export interface PipelineOps {
  /** Стоят на шаге: статус из `statuses`, `updated_at` раньше `before`, старые первыми; без тех, кто ждёт бюджета ИИ (#1925). Ошибка базы — «stories: …». */
  stuckStories(q: { statuses: readonly string[]; before: string; limit: number }): Promise<KickRow[]>;
  /** #1925, #1715: ждут бюджета ИИ или согласия семьи (отметки HOURLY_WAITS в error), не пробовали с `before`, старые первыми. */
  budgetWaiting(q: { statuses: readonly string[]; before: string; limit: number }): Promise<KickRow[]>;
  /** Поздние попытки failed по перегрузке (#98): ошибка начинается с `errorPrefix`, не уточнения, не пробовали с `retriedBefore`, созданы после `createdAfter`. */
  lateFailedStories(q: { errorPrefix: string; retriedBefore: string; createdAfter: string; attemptsBelow: number; limit: number }): Promise<KickRow[]>;
  /** Последний сбой ИИ по истории (не ok / cache_hit) — причина для сообщения семье. */
  lastAiFailure(storyId: string): Promise<{ status: string; error: string | null } | null>;
  /** failed с причиной — только если статус всё ещё `fromStatus` (соседний запуск мог уже сдвинуть историю). */
  failStory(id: string, fromStatus: string, error: string): Promise<void>;
  /** Взять попытку: kick_attempts `from` → `to`, пока там всё ещё `from`. false — соседний запуск успел раньше. */
  claimAttempt(id: string, from: number, to: number): Promise<boolean>;
  /** Вернуть счётчик попыток (история не застряла — ждёт интервью). */
  setAttempts(id: string, tries: number): Promise<void>;
  /** Истории семьи на шаге дольше `before` — подтолкнуть. Ошибка базы — как «пусто»: подталкивание не должно ничего ломать. */
  healCandidates(q: { familyId: string; statuses: readonly string[]; before: string; limit: number }): Promise<HealRow[]>;
  /** Языки книги семьи (#299). Нет семьи / ошибка чтения — null. */
  familyLangs(familyId: string): Promise<FamilyLangsRow | null>;
}
