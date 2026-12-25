// А6-1 (ADR 0001 §4, решение Данила 3A): переезд семьи между регионами — состояния, шаги и тексты статуса. Чистый модуль.
//
//   planned ─ preflight ─▶ copying (drain → clean_target → keys → rows → files) ─▶ verifying (verify_rows → verify_files → switch)
//      ─▶ switched (mark_old) ─▶ old_readonly (wait_purge … 14 дней) ─▶ purge_key → purge_files → purge_rows ─▶ destroyed
//   откат (до purge_key): rollback = true, chain = rb — те же шаги в обратную сторону (lock → drain → clean_target → keys → rows →
//      files → verify → switch), затем уничтожение копии в регионе-приёмнике ─▶ rolled_back
//   сбой до switch (повторы кончились, сверка не сошлась 3 раза, отказ preflight) ─▶ failed (abort: приёмник очищен, запись открыта)

export const MOVE_STATES = ["planned", "copying", "verifying", "switched", "old_readonly", "destroyed", "rolled_back", "failed"] as const;
export type MoveState = (typeof MOVE_STATES)[number];

/** Активные состояния: одна такая операция на семью (уникальный индекс в миграции). */
export const ACTIVE_STATES: readonly MoveState[] = ["planned", "copying", "verifying", "switched", "old_readonly"];

export const MOVE_STEPS = [
  "preflight",
  "lock",
  "drain",
  "clean_target",
  "keys",
  "rows",
  "files",
  "verify_rows",
  "verify_files",
  "switch",
  "mark_old",
  "wait_purge",
  "purge_key",
  "purge_files",
  "purge_rows",
  "abort",
  "done",
] as const;
export type MoveStep = (typeof MOVE_STEPS)[number];

/** Сколько старая копия живёт только для чтения (решение 3A). */
export const GRACE_MS = 14 * 24 * 3600_000;
/** Новый переезд — не раньше чем через 30 дней после прошлого (ADR 0001 §4). */
export const MOVE_COOLDOWN_MS = 30 * 24 * 3600_000;
/** Сколько ждём, пока конвейер и фоновые задания семьи доработают (ADR: freezing ≤ 15 мин), — потом отказ busy. */
export const DRAIN_MAX_MS = 15 * 60_000;
/** Сверка не сошлась — копия заново (очистка приёмника + копия), не больше стольких раз (ADR: до 3 повторов). */
export const VERIFY_ATTEMPTS = 3;
/** Весь переезд до точки фиксации — не дольше суток (ADR 0001 §4.1). */
export const MOVE_MAX_MS = 24 * 3600_000;
/** Шаги после точки фиксации (старая копия, уничтожение) при сбое — повтор через столько, без перехода в failed. */
export const POST_SWITCH_RETRY_MS = 6 * 3600_000;

/** #1748: ключ в новом регионе не прошёл проверку — старая копия остаётся, проверяем снова через столько. */
export const KEY_RECHECK_MS = 24 * 3600_000;

/** Курсор шага — только числа и пути внутри папки семьи (пути наружу не отдаются). */
export interface MoveCursor {
  /** rows: номер таблицы и смещение внутри неё. */
  table?: number;
  offset?: number;
  /** files / verify_files / purge_files: последний обработанный «бакет/путь». */
  after?: string;
  /** Сколько раз сверка не сошлась (копия заново). */
  verifyFails?: number;
  /** drain: когда начали ждать (мс). */
  drainSince?: number;
}

/** Итог — только числа. */
export interface MoveReport {
  rows?: Record<string, number>;
  files?: number;
  bytes?: number;
  keys?: number;
  /** Уничтожено версий ключа в старом регионе. */
  keysDestroyed?: number;
  purgedRows?: number;
  purgedFiles?: number;
  purgedAccounts?: number;
  verifyFails?: number;
}

/** Статус для кнопки «Перевезти» (А5-1) и экрана семьи. Без имён и путей. */
export interface MoveStatus {
  /** Короткий id переезда (8 знаков). */
  id: string;
  state: MoveState;
  step: MoveStep;
  from: string;
  to: string;
  rollback: boolean;
  /** Код причины (отказ / сбой) или null. */
  reason: string | null;
  /** Понятная причина / что происходит — на «вы». */
  message: string;
  /** Можно ли отменить переезд сейчас (старая копия ещё есть, уничтожение не началось). */
  canRollback: boolean;
  /** А6-2 (#1114 п. 6): не удался откат — нужен ручной разбор (тревога ушла в бот). */
  review: boolean;
  /** Когда старая копия будет уничтожена (ISO) — для «Прежняя копия будет уничтожена …». */
  purgeAfter: string | null;
  createdAt: string;
  /** Время последнего шага (ISO). */
  updatedAt: string;
  finishedAt: string | null;
}

/** Понятные тексты причин отказа и сбоя (код → фраза). Неизвестный код — общий текст. */
export const REASON_TEXT: Record<string, string> = {
  "preflight:flag": "Переезд между регионами пока выключен.",
  "preflight:same_region": "Книга уже хранится в этом регионе.",
  "preflight:target_unknown": "Такого региона нет.",
  "preflight:target_planned": "Регион-приёмник ещё не запущен.",
  "preflight:target_unavailable": "Регион-приёмник сейчас недоступен — попробуем позже.",
  "preflight:no_media_secret": "На сайте не задан MEDIA_URL_SECRET — файлы семьи легли бы в новый регион открытыми, переезд невозможен.",
  "preflight:no_sql": "У региона нет прямого подключения к базе (DATABASE_URL) — переезд невозможен.",
  "preflight:no_family": "Книга не найдена в исходном регионе.",
  "preflight:target_keys": "У региона-приёмника не настроены ключи шифрования.",
  "preflight:linked_family": "Книга связана с книгой другой семьи (скидка «для родственника») — сначала нужно решить, куда переезжает вторая.",
  "preflight:payer_index": "Книга связана с книгой в другом регионе (скидка «для родственника»), а общий список книг плательщика сейчас недоступен — нужна помощь команды.",
  "preflight:account_key": "У одного из регионов не настроен ключ почты аккаунтов — переезд невозможен, книга осталась на месте.",
  account_key: "Почту участника не удалось перешифровать ключом нового региона — переезд отменён, книга осталась на месте.",
  "preflight:too_big": "В книге слишком много записей для переезда одной операцией — нужна помощь команды.",
  "preflight:cooldown": "Книга уже переезжала меньше 30 дней назад.",
  "preflight:center": "Книга сейчас у центра, а центр живёт в своём регионе — по одной такие книги не перевозим. Когда центр передаст книгу семье, её можно перевезти.",
  "preflight:consent": "Семья не приняла второе согласие (данные за рубеж, для ИИ) или отозвала его. Без него книга в этот регион не переезжает.",
  "preflight:actor": "Перевезти книгу может только владелец (со свежим кодом) или служба поддержки.",
  busy: "Книга занята обработкой дольше 15 минут — переезд отменён, запись открыта. Попробуйте позже.",
  timeout: "Переезд не уложился в сутки — отменён, книга осталась на месте.",
  index_conflict: "Указатель книги изменился во время переезда — переезд отменён, книга осталась на месте.",
  "preflight:request_code": "Код причины переезда — латиницей, цифрами и «_» (например, owner_request).",
  "preflight:busy": "Переезд этой книги уже запрошен.",
  "rollback:not_possible": "Отменить переезд сейчас нельзя: он ещё идёт или прежняя копия уже уничтожается.",
  "rollback:key": "Отменить переезд сейчас нельзя: ключ книги в новом регионе не открывается. Ничего не удалено, прежняя копия цела — нужна помощь команды.",
  "rollback:no_answer": "Новый регион сейчас не отвечает, поэтому отменить переезд нельзя. Ничего не изменилось — попробуйте позже.",
  "rollback:center": "Книга переехала вместе с центром — одну её не возвращаем. Вернуть можно весь центр, пока он ещё переезжает.",
  "center:not_found": "Такого центра в этом регионе нет.",
  "center:not_active": "Центр не работает (заявка, уход или закрыт) — переезжает только работающий.",
  "center:old_cabinet": "Центр ещё на прежнем кабинете и киоске — сначала переведите его на новый.",
  "center:open_day": "На планшете центра открыт день — закройте его и начните снова.",
  "center:balance": "Журнал баланса не сходится с остатком — сначала разберите сверку, потом перевозите.",
  "center:consent": "Не у всех книг центра есть второе согласие (данные за рубеж, для ИИ). Сначала соберите его: без согласия книга не поедет, а центр ждал бы её закрытым.",
  "center:target_has_rows": "В новом регионе у этого центра уже есть строки — нужна помощь команды.",
  "center:not_started": "Переезд центра не начат.",
  "center:done": "Центр уже в новом регионе — отменить переезд нельзя.",
  "center:key": "Запись центра не открывается ключом его региона — ничего не перенесено, нужна помощь команды.",
  "center:off": "Кабинет центра выключен (флаг centers_v1).",
  key: "Ключ книги в её регионе не открывается — переезд отменён, прежняя копия цела, нужна помощь команды.",
  key_conflict: "В регионе-приёмнике уже есть другой ключ этой книги — нужна помощь команды.",
};

export function reasonText(code: string | null): string {
  if (!code) return "";
  if (REASON_TEXT[code]) return REASON_TEXT[code]!;
  if (code.startsWith("verify:")) return "Копия не сошлась с оригиналом три раза — переезд отменён, книга осталась на месте.";
  if (code.startsWith("conflict:")) return "В регионе-приёмнике уже есть такие записи (номер заказа или аккаунт) — нужна помощь команды.";
  if (code.startsWith("rollback:")) return "Отменить переезд не получилось — книга осталась в новом регионе и работает. Команда разберёт вручную.";
  return "Переезд не получился — книга осталась на месте, ничего не потеряно.";
}

/** Что видит семья / сотрудник по состоянию. */
export function stateText(state: MoveState, o: { rollback: boolean; reason: string | null; purgeAfter: string | null }): string {
  if (o.rollback && (state === "copying" || state === "verifying")) return "Возвращаем книгу в прежний регион. Это займёт 5–15 минут, запись откроется сама.";
  switch (state) {
    case "planned":
      return "Переезд запрошен — скоро начнём.";
    case "copying":
      return "Книга переезжает. Это займёт 5–15 минут: запись откроется сама, ничего не потеряется.";
    case "verifying":
      return "Сверяем копию с оригиналом — ещё пара минут.";
    case "switched":
      return "Готово: книга уже в новом регионе.";
    case "old_readonly":
      return o.purgeAfter
        ? `Готово: книга в новом регионе. Прежняя копия только для чтения и будет уничтожена ${o.purgeAfter.slice(0, 10)}.`
        : "Готово: книга в новом регионе. Прежняя копия только для чтения.";
    case "destroyed":
      return "Переезд завершён: прежняя копия и её ключ уничтожены.";
    case "rolled_back":
      return "Переезд отменён: книга снова в прежнем регионе.";
    case "failed":
      return reasonText(o.reason);
  }
}

/** Текст экрана «Книга переезжает» (запись закрыта). */
export const MOVING_TEXT = "Книга переезжает — это займёт 5–15 минут. Запись откроется сама, ничего не потеряется.";

export const short = (id: string): string => id.slice(0, 8);

/** Код причины запроса (без текста и имён): owner_request, support, … */
export const REQUEST_CODE_RE = /^[a-z0-9_]{1,40}$/;
