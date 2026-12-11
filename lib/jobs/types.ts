// А2б (флаг jobs_v2): контракты фоновых заданий — реестр, очередь, тик. Без server-only: тесты гоняют модуль без Next,
// а хранилище передаётся параметром (lib/db/jobs.ts — PostgREST сейчас, ./sql-store.ts — прямой Postgres потом).
// ADR 0001 §2.3: Scheduler.register + Queue.enqueue / work — здесь одной структурой JobDef (расписание и обработчик).

/** Задание из таблицы jobs (миграция 20261210010000). Время — миллисекунды. */
export interface Job {
  id: string;
  kind: string;
  key: string;
  payload: Record<string, unknown>;
  status: "queued" | "running" | "done" | "dead";
  availableAt: number;
  /** Сколько раз захвачено (с этим захватом) */
  attempts: number;
  maxAttempts: number;
  /** Токен захвата: завершить / повторить может только тот, кто захватил (аренда не истекла и никто не перехватил) */
  lockedBy: string | null;
  createdAt: number;
}

/** Что поставить в очередь. key — идемпотентность (без key — каждое событие отдельно). */
export interface EnqueueSpec {
  kind: string;
  payload?: Record<string, unknown>;
  key?: string;
  /** Не раньше этого времени (мс). По умолчанию — сразу. */
  runAt?: number;
  maxAttempts?: number;
}

/** Строка для вставки — уже с key, временем и числом попыток. */
export interface EnqueueRow {
  kind: string;
  key: string;
  payload: Record<string, unknown>;
  availableAt: number;
  maxAttempts: number;
}

export interface JobCtx {
  /** Адрес сайта для старых ручек, которые задание ещё зовёт по HTTP (/process конвейера) */
  origin: string;
  /** Обработчик укладывается до этого момента (мс): потом функцию убьют */
  deadline: number;
  attempt: number;
  now(): number;
  /** Поставить задание (то же, что enqueueJob, но через хранилище тика) */
  enqueue(spec: EnqueueSpec): Promise<"queued" | "duplicate">;
}

/**
 * Итог обработчика. Ничего — успех. then — что поставить в очередь ПОСЛЕ того, как это задание отмечено готовым и его
 * key освобождён (продолжение цепочки с тем же key, например следующий шаг главы). retryIn — не ошибка, а «рано»:
 * вернуть в очередь через столько мс без счёта попытки (обработчик понял, что работа ещё не созрела).
 */
export interface JobResult {
  /** Короткая сводка для result (только числа и коды) */
  note?: Record<string, unknown>;
  then?: EnqueueSpec[];
  retryIn?: number;
}

export interface JobDef {
  name: string;
  /** Одной фразой: что делает (docs/JOBS.md, /status) */
  description: string;
  /** Расписание (cron из 5 полей, UTC). Без него — задание только по событию (enqueue). */
  schedule?: string;
  /** Пропущенную минуту расписания догоняем, если тик пришёл не позже стольких мс после неё (по умолчанию 15 мин). */
  catchUpMs?: number;
  /** Сколько обработчику нужно времени. Тик не берёт задание, если до конца его функции осталось меньше. */
  timeoutMs: number;
  maxAttempts?: number;
  /** Пауза перед повтором после ошибки: попытка 1 → base, дальше ×2, не больше cap (мс) */
  backoff?: { baseMs: number; capMs: number };
  /**
   * key не освобождается и после выполнения: второе задание с тем же key не встанет, пока строка не удалена очисткой
   * (keepDoneMs). Для идемпотентности «по отпечатку» (таймер глав: одно и то же изменение — один раз).
   */
  keepKey?: boolean;
  /** Сколько хранить выполненные строки (по умолчанию 3 сут); упавшие (dead) — 14 сут */
  keepDoneMs?: number;
  /** Задание выключено в этом окружении (флаг, нет ключа) — тик его не ставит и не берёт */
  enabled?(): boolean;
  run(payload: Record<string, unknown>, ctx: JobCtx): Promise<JobResult | void>;
}

/** Т12 (#1128): сводка по одному виду задания — для /api/health и тревоги бота (только числа). */
export interface KindStats {
  /** В очереди или идут (queued + running) */
  pending: number;
  /** Самое старое из них — сколько минут назад поставлено в очередь (created_at); null — нет */
  oldestPendingMin: number | null;
  /** Упавшие насовсем (dead) за последние сутки */
  deadDay: number;
}

export interface JobStats {
  /** Ждут своей очереди (available_at уже наступил) */
  ready: number;
  /** Отложены (повтор с паузой, окно тишины) */
  delayed: number;
  running: number;
  /** Самое старое готовое к работе — сколько минут ждёт */
  oldestReadyMin: number | null;
  /** Упавшие насовсем (dead) за последние сутки */
  deadDay: number;
  /** Выполнено за последние сутки */
  doneDay: number;
  /** Когда последний раз что-то выполнилось (мс) — пульс тика */
  lastFinishedAt: number | null;
  /** Упавшие насовсем за сутки по видам: { "chapter.refresh": 2 } */
  deadKinds: Record<string, number>;
}

/** Хранилище очереди. Все переходы — с проверкой токена захвата: чужое не трогаем. */
export interface JobStore {
  /** queued — встало; duplicate — такое key уже есть (в очереди, идёт или — у заданий расписания — уже было) */
  enqueue(row: EnqueueRow, now: number): Promise<"queued" | "duplicate">;
  /** Захватить до limit готовых заданий этих видов: статус running, аренда leaseMs(kind), attempts + 1, новый токен. */
  claim(o: { now: number; kinds: readonly string[]; limit: number; leaseMs: (kind: string) => number }): Promise<Job[]>;
  /** Готово. freeKey — освободить key (задание события). false — захват потерян (аренда истекла, взял другой). */
  complete(job: Job, o: { now: number; result?: Record<string, unknown>; freeKey: boolean }): Promise<boolean>;
  /** Вернуть в очередь к времени at. count — засчитать ли попытку (ошибка — да, «рано» — нет). */
  retry(job: Job, o: { now: number; at: number; error?: string; count: boolean }): Promise<boolean>;
  /** Упало насовсем. */
  dead(job: Job, o: { now: number; error: string; freeKey: boolean }): Promise<boolean>;
  /** Ближайшее время, когда станет готово задание из очереди этих видов (null — нет таких). */
  nextAt(kinds: readonly string[], now: number): Promise<number | null>;
  stats(now: number): Promise<JobStats>;
  /** Т12 (#1128): числа по одному виду задания (не грузит полную сводку stats). */
  kindStats(kind: string, now: number): Promise<KindStats>;
  /** Удалить выполненные раньше doneBefore[kind] (или doneBefore.default) и упавшие раньше deadBefore; не больше limit. */
  cleanup(o: { doneBefore: Record<string, number>; deadBefore: number; limit: number }): Promise<number>;
}
