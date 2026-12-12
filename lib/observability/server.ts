import "server-only";
// Т12 (#1132): серверные ошибки → порт наблюдаемости. Тот же фильтр приватности, что у браузера (scrub.ts): в событие попадают
// только класс ошибки, обезличенный текст (ASCII, без ссылок, почт, токенов, id и кавычек с данными), кадры стека, ярлык места
// `server:<ручка>`, УЗОР пути (:token вместо токена), digest и первые 8 знаков id семьи. Тела запросов, заголовки, cookie, query
// сюда не доходят — для них нет параметров. SENTRY_DSN не задан — заглушка: ничего не уходит и ничего не считается.
//   • onRequestError (instrumentation.ts) — необработанные ошибки страниц, ручек, действий: requestErrorContext();
//   • reportServerError — в catch ручек app/api/**, где ошибку сейчас только пишут в лог (рядом с console.error).
// Защита квоты Sentry: одна и та же ошибка — не чаще раза в минуту, всего не больше 30 отчётов в минуту на процесс.
import { after } from "next/server";
import { getObservability } from "./index";
import { createLimiter } from "./relay";
import { buildEvent } from "./scrub";
import type { ErrorContext } from "./types";

let limiter = createLimiter(30, 60_000);
const seen = new Map<string, number>();
const SAME_ERROR_MS = 60_000;
const LABEL_RE = /^[a-z0-9._-]{1,30}$/;

/** Что Next.js сообщает о запросе в onRequestError. Заголовков и тела здесь нет намеренно: они не принимаются. */
export interface RequestErrorInfo {
  path?: string;
}
export interface RequestErrorContext {
  /** Узор маршрута Next: «/record/[token]/q/[n]» — без значений. */
  routePath?: string;
  /** render | route | action | middleware | proxy */
  routeType?: string;
}

/** Контекст отчёта из onRequestError: ярлык «server:<тип>», маршрут (узор Next, иначе путь запроса — токен станет :token), digest. */
export function requestErrorContext(error: unknown, req: RequestErrorInfo, ctx: RequestErrorContext): ErrorContext {
  const type = typeof ctx.routeType === "string" && /^[a-z]{1,16}$/.test(ctx.routeType) ? ctx.routeType : "unknown";
  const digest = (error as { digest?: unknown } | null)?.digest;
  return {
    where: `server:${type}`,
    route: ctx.routePath || req.path || "/",
    ...(typeof digest === "string" ? { digest } : {}),
  };
}

/** Пропустить ли отчёт: нет повтора этой же ошибки за минуту и укладываемся в лимит процесса. */
function allow(ctx: ErrorContext, error: unknown, now = Date.now()): boolean {
  const ev = buildEvent(error, ctx);
  const key = `${ev.where}|${ev.route ?? ""}|${ev.name}|${ev.message}|${ev.frames[0]?.file ?? ""}:${ev.frames[0]?.line ?? ""}`;
  for (const [k, at] of seen) if (now - at > SAME_ERROR_MS) seen.delete(k);
  if (seen.has(key)) return false;
  if (!limiter.take()) return false;
  seen.set(key, now);
  return true;
}

function send(error: unknown, ctx: ErrorContext): void {
  const obs = getObservability();
  if (!obs.enabled || !allow(ctx, error)) return;
  const done = obs.captureError(error, ctx);
  // после ответа функция на Vercel замирает: after() даёт отправке дойти; вне запроса (тесты, скрипты) — просто не ждём
  try {
    after(done);
  } catch {
    void done;
  }
}

/** onRequestError → отчёт. Никогда не бросает: наблюдаемость не должна ломать ответ. */
export function reportRequestError(error: unknown, req: RequestErrorInfo, ctx: RequestErrorContext): void {
  try {
    send(error, requestErrorContext(error, req, ctx));
  } catch {
    /* ничего не делаем */
  }
}

/**
 * Ошибка в catch ручки: label — короткое имя ручки («payments-webhook»), route — узор её адреса без токена
 * («/api/payments/webhook/:provider»), familyId — если ручка его знает (в отчёт уйдут первые 8 знаков). Никогда не бросает.
 */
export function reportServerError(error: unknown, label: string, o: { route?: string; familyId?: string } = {}): void {
  try {
    const digest = (error as { digest?: unknown } | null)?.digest;
    send(error, {
      where: `server:${LABEL_RE.test(label) ? label : "unknown"}`,
      ...(o.route ? { route: o.route } : {}),
      ...(o.familyId ? { familyId: o.familyId } : {}),
      ...(typeof digest === "string" ? { digest } : {}),
    });
  } catch {
    /* ничего не делаем */
  }
}

/** Только для тестов. */
export function resetServerReportingForTests(): void {
  seen.clear();
  limiter = createLimiter(30, 60_000);
}
