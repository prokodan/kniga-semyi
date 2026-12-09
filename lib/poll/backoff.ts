// Хвост А1г № 6 (чат Т1, флаг poll_backoff): шаг опроса экрана ожидания растёт, пока статус не меняется.
// Клиентский модуль без server-only: его зовут StoryWaiting и ChapterProgress; сам флаг читает сервер страницы.

/** Сколько статус без изменений, чтобы шаг вырос: после минуты — не короче 5 с, после двух — 10 с. */
export const BACKOFF_STEPS: readonly { afterMs: number; stepMs: number }[] = [
  { afterMs: 60_000, stepMs: 5_000 },
  { afterMs: 120_000, stepMs: 10_000 },
];

/**
 * Пауза до следующего опроса. `baseMs` — прежний шаг экрана (3 с у «Глава готовится», 5 с у «Собираем главу»);
 * `unchangedMs` — сколько статус не менялся; выключен флаг — всегда `baseMs`. Шаг никогда не короче `baseMs`.
 */
export function pollDelay(baseMs: number, unchangedMs: number, backoff: boolean): number {
  if (!backoff) return baseMs;
  let step = baseMs;
  for (const s of BACKOFF_STEPS) if (unchangedMs >= s.afterMs) step = Math.max(step, s.stepMs);
  return step;
}
