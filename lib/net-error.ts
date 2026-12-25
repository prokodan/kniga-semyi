// #1909, #2005: связь пропала или что-то сломалось — разные слова для человека. Текст ошибки браузера («Failed to fetch», «Load failed»)
// на экран не выводим никогда. Модуль для браузера и тестов, без зависимостей.

export type FailKind = "net" | "fail";

/** Так обрыв связи называют Chrome, Safari и Firefox (fetch отклоняется с TypeError); Safari пишет и про потерянное соединение. */
const NET = /failed to fetch|load failed|networkerror|network request failed|network connection was lost|internet connection appears to be offline|fetch failed/i;

const offline = () => typeof navigator !== "undefined" && navigator.onLine === false;

/** Запрос не дошёл: телефон без сети или обрыв. Всё остальное — ошибка на нашей стороне. */
export function failKind(error: unknown): FailKind {
  if (offline()) return "net";
  const e = error as { name?: unknown; message?: unknown } | null | undefined;
  return typeof e?.message === "string" && NET.test(e.message) ? "net" : "fail";
}

export const isNetError = (error: unknown): boolean => failKind(error) === "net";

/** Ошибки самого браузера и нашего кода: их текст — английский и не для человека. */
const FOREIGN = new Set(["TypeError", "SyntaxError", "ReferenceError", "RangeError", "AbortError", "TimeoutError", "NetworkError", "NotAllowedError", "InvalidStateError"]);

/**
 * #1909: что написать человеку, когда отправка своим fetch не удалась. Обрыв связи — net; ответ нашего сервера (throw new Error(data.message)) —
 * как есть, он уже на языке сайта; всё остальное — fallback. late — слова на случай, когда ответа не дождались (answerIn).
 */
export function errorText(error: unknown, net: string, fallback: string, late = fallback): string {
  if (isNetError(error)) return net;
  if (isLate(error)) return late;
  const e = error as { name?: unknown; message?: unknown } | null | undefined;
  return typeof e?.message === "string" && e.message && !FOREIGN.has(String(e.name)) ? e.message : fallback;
}

/** #2007: дольше этого ответа не ждём — человеку нужен выход, а не вечное «Отправляем…». */
const ANSWER_MS = 45_000;
/** Запись рассказа и голоса: сервер сам работает до 60 секунд — раньше него не сдаёмся. Повтор второго рассказа не создаёт (#816). */
export const ANSWER_LONG_MS = 90_000;

/** signal для fetch: сервер молчит — запрос прерывается сам. В старых браузерах предела нет, как раньше. */
export const answerIn = (ms = ANSWER_MS): AbortSignal | undefined => AbortSignal.timeout?.(ms);

/** Не дождались ответа (answerIn). Дошёл ли запрос, неизвестно: он мог и сработать. Safari раньше называл это AbortError. */
export function isLate(error: unknown): boolean {
  const name = (error as { name?: unknown } | null | undefined)?.name;
  return name === "TimeoutError" || name === "AbortError";
}

/** router.refresh() без связи уводит со страницы на пустой экран браузера: перечитываем, только когда сеть есть. */
export function refreshOnline(router: { refresh: () => void }, error?: unknown): void {
  if (offline() || (error !== undefined && isNetError(error))) return;
  router.refresh();
}
