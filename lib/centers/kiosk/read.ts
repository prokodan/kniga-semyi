// Ц4 (docs/v3/CENTERS.md §12.3 «Чтение»): 15 минут без касаний — книга возвращается на полку, за минуту до этого спрашиваем. Чистый модуль.
export const READ_IDLE_MS = 15 * 60_000;
export const READ_ASK_MS = 60_000;

/** silent — сколько не касались; idle — после скольких миллисекунд закрыть (короче — только в проверке). */
export function readStep(silent: number, idle: number = READ_IDLE_MS): "read" | "ask" | "shelf" {
  if (silent >= idle) return "shelf";
  return silent >= idle - Math.min(READ_ASK_MS, idle / 2) ? "ask" : "read";
}

/** ?rest=<секунды> — короче для проверки (e2e): 2…900. */
export function readIdle(v: string | undefined): number {
  const n = Number(v);
  return Number.isFinite(n) && n >= 2 ? Math.min(READ_IDLE_MS, n * 1000) : READ_IDLE_MS;
}
