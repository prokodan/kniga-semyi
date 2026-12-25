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
