// А1г (оптимизация № 6 ARCH_PLAN): опрос статуса в браузере — реже, когда ничего не меняется, и не в фоновой вкладке.
// Чистые функции без server-only: их зовут клиентские компоненты (StoryWaiting, ChapterProgress) и тесты.
//
// Расписание — от последнего изменения состояния (updatedAt истории / версия главы), а не от открытия страницы:
//   до 60 с без изменений — базовый шаг (3 с у истории, 5 с у главы: всё, что видит семья за первую минуту, как раньше;
//   пороги экрана ожидания — 20 с «подтолкнуть» и 45 с «Перезапустить» — тоже внутри этой минуты);
//   60–120 с — не реже чем раз в 5 с; дальше — раз в 10 с.
// Любое изменение возвращает базовый шаг.
export const POLL_FAST_UNTIL_MS = 60_000;
export const POLL_MID_UNTIL_MS = 120_000;
export const POLL_MID_MS = 5_000;
export const POLL_SLOW_MS = 10_000;

export function pollDelay(sinceChangeMs: number, baseMs: number): number {
  if (sinceChangeMs < POLL_FAST_UNTIL_MS) return baseMs;
  if (sinceChangeMs < POLL_MID_UNTIL_MS) return Math.max(baseMs, POLL_MID_MS);
  return Math.max(baseMs, POLL_SLOW_MS);
}

/** Сколько запросов уйдёт за totalMs, если состояние не меняется (для замера «до → после» и тестов). */
export function requestsOver(totalMs: number, baseMs: number, scheduled = true): number {
  let t = 0;
  let n = 0;
  for (;;) {
    t += scheduled ? pollDelay(t, baseMs) : baseMs;
    if (t > totalMs) return n;
    n++;
  }
}

/**
 * Вкладка в фоне — запросы не нужны: ждём возвращения и вызываем onVisible сразу (тот же момент, когда человек
 * увидит экран, — задержки в видимой вкладке нет). Возвращает отписку. Вне браузера — no-op.
 */
export function onceVisible(onVisible: () => void): () => void {
  if (typeof document === "undefined") return () => undefined;
  const handler = () => {
    if (!document.hidden) {
      document.removeEventListener("visibilitychange", handler);
      onVisible();
    }
  };
  document.addEventListener("visibilitychange", handler);
  return () => document.removeEventListener("visibilitychange", handler);
}

export const tabHidden = (): boolean => typeof document !== "undefined" && document.hidden;
