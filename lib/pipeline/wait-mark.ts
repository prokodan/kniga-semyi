// #1914, #1925: почему глава стоит на шаге. Отметка лежит в stories.error, пока статус — шаг конвейера: новой колонки не
// нужно, а следующий запуск шага сам её стирает (движок пишет error: null). Семья отметок не видит — publicError.
// Без server-only: модуль нужен и движку, и подстраховке, и боту, и экрану ожидания главы.

/** Кончился бюджет ИИ: глава ждёт, пробуем раз в час (lib/pipeline/kick.ts), failed не ставим. */
export const BUDGET_WAIT = "ai-budget";
/** #1715: семья книги в Казахстане не согласилась на передачу данных за рубеж: рассказ ждёт её решения, пробуем раз в час. */
export const CONSENT_WAIT = "ai-consent";
/** Ждут не минуты, а решения или денег: не застряли, failed не ставим, пробуем раз в час (lib/pipeline/kick.ts). */
export const HOURLY_WAITS: readonly string[] = [BUDGET_WAIT, CONSENT_WAIT];
/** Хранилище записей не ответило: обычные повторы, как при перегрузке моделей. */
export const STORAGE_WAIT = "storage-retry";

/** Что видит семья, пока ждём бюджета (на других языках — ch.sw.later) */
export const BUDGET_MESSAGE = "Соберём чуть позже, нажимать ничего не нужно";

/** То же, пока ждём согласия (на других языках — ch.sw.consent) */
export const CONSENT_MESSAGE = "Рассказ сохранён. Расшифруем его, когда семья согласится на передачу данных за рубеж";

export const isConsentWait = (error: string | null | undefined): boolean => error === CONSENT_WAIT;
export const isBudgetWait = (error: string | null | undefined): boolean => error === BUDGET_WAIT;

/** Причина для семьи: отметки ожидания — не ошибка, наружу не уходят. */
export const publicError = (error: string | null | undefined): string | null => (!error || HOURLY_WAITS.includes(error) || error === STORAGE_WAIT ? null : error);
