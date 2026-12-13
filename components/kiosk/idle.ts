// Д4a (флаг design_v3): когда киоск показывает заставку простоя (components/kiosk/KioskIdleV3.tsx). Чистые функции — тест рядом.

/** Сколько без касаний до заставки. */
export const IDLE_MS = 3 * 60_000;

/**
 * Экраны, где заставка уместна: вход, очередь дня, архив. Во время записи (/kiosk/session), на карточке старейшины
 * (/kiosk/new) и в показах (/kiosk/archive/show, /show2) её нет: там человек занят, а показ сам листает книги.
 */
export function idleAllowed(path: string): boolean {
  return path === "/kiosk" || path === "/kiosk/queue" || path === "/kiosk/archive";
}

/** ?idle=<секунды> — короче для проверки (e2e): 1…3600; иначе IDLE_MS. */
export function idleMs(search: string): number {
  const v = Number(new URLSearchParams(search).get("idle"));
  return Number.isFinite(v) && v >= 1 ? Math.min(3600, v) * 1000 : IDLE_MS;
}
