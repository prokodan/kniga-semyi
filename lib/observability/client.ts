// Т11: ошибки браузера → наш сайт → Sentry. Модуль для браузера: никакого server-only и process.env. Включается компонентом
// app/_ui/ClientErrorReporter (только если на сервере задан SENTRY_DSN), иначе всё здесь — пустые вызовы без сети.
// Обезличиваем ДО отправки (scrub.ts); сервер делает это ещё раз при приёме.
import { buildEvent } from "./scrub";

const ENDPOINT = "/api/observability/client";
/** С одной загрузки страницы — не больше стольких отчётов: цикл ошибок не должен засыпать сервер. */
const MAX_PER_PAGE = 5;
/** Шум без пользы: расширения браузера, межсайтовые скрипты, безвредное. */
const IGNORE = /ResizeObserver loop|^Script error\.?$|Non-Error promise rejection|AbortError|Load failed$/i;

let on = false;
let sent = 0;
const seen = new Set<string>();
let family: string | undefined;

export function enableClientReporting(enabled: boolean): void {
  on = enabled;
}

/** id семьи, если страница его знает (серверная часть отдаёт только uuid; в отчёт уйдут первые 8 знаков). */
export function setClientFamily(familyId: string | null | undefined): void {
  family = familyId ?? undefined;
}

export function reportClientError(error: unknown, where: string): void {
  if (!on || sent >= MAX_PER_PAGE || typeof window === "undefined") return;
  const route = typeof location !== "undefined" ? location.pathname : undefined;
  const ev = buildEvent(error, { where, route, familyId: family, digest: (error as { digest?: string } | null)?.digest });
  if (IGNORE.test(ev.message)) return;
  const key = `${ev.name}|${ev.message}|${ev.frames[0]?.file ?? ""}:${ev.frames[0]?.line ?? ""}`;
  if (seen.has(key)) return;
  seen.add(key);
  sent++;
  void fetch(ENDPOINT, {
    method: "POST",
    keepalive: true,
    credentials: "omit",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(ev),
  }).catch(() => undefined);
}

/** Глобальные ловушки window.onerror и unhandledrejection. Возвращает снятие. */
export function installClientHandlers(): () => void {
  const onError = (e: ErrorEvent) => reportClientError(e.error ?? e.message, "window.onerror");
  const onRejection = (e: PromiseRejectionEvent) => reportClientError(e.reason, "unhandledrejection");
  window.addEventListener("error", onError);
  window.addEventListener("unhandledrejection", onRejection);
  return () => {
    window.removeEventListener("error", onError);
    window.removeEventListener("unhandledrejection", onRejection);
  };
}

/** Только для тестов. */
export function resetClientForTests(): void {
  on = false;
  sent = 0;
  seen.clear();
  family = undefined;
}
