// Т11: приём ошибок браузера — вспомогательное для app/api/observability/client (чистое, без Next, чтобы проверять тестами).
// Браузер шлёт на свой сайт, а не в Sentry напрямую: DSN остаётся на сервере, Sentry не видит IP и User-Agent посетителей.

/** Самое большое тело отчёта, байт. Настоящий (уже обезличенный) отчёт — 1–3 КБ. */
export const MAX_REPORT_BYTES = 8_000;

/** Запрос пришёл со страницы этого же сайта (заголовок Origin совпадает с хостом). Без Origin — нет. */
export function sameOrigin(h: { get(name: string): string | null }): boolean {
  const origin = h.get("origin");
  const host = h.get("x-forwarded-host") ?? h.get("host");
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

/** Скользящее окно «не больше max за windowMs» на один процесс. Грубая защита квоты Sentry от шторма или спама. */
export function createLimiter(max: number, windowMs: number, now: () => number = Date.now) {
  let stamps: number[] = [];
  return {
    take(): boolean {
      const t = now();
      stamps = stamps.filter((s) => t - s < windowMs);
      if (stamps.length >= max) return false;
      stamps.push(t);
      return true;
    },
  };
}
