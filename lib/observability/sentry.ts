// Т11: адаптер Sentry без SDK. Событие уходит одним POST на /api/<project>/envelope/ (документированный протокол Sentry,
// docs.sentry.io/sdk/foundations/transport/envelopes) — зависимостей нет, и главное: SDK по умолчанию сам собирает URL страницы
// (в нём токен семьи), хлебные крошки, заголовки и IP. Здесь в конверт попадает только ScrubbedEvent, больше брать неоткуда.
// Чего нет против SDK: карт исходников (стек в проде — по минифицированным файлам), хлебных крошек, release health.
// Если понадобится — отдельное решение: подключить @sentry/nextjs за этим же портом, оставив scrub в beforeSend.
import type { ErrorContext, Observability, ScrubbedEvent } from "./types";
import { buildEvent } from "./scrub";

export interface Dsn {
  /** https://<host>[/prefix]/api/<project>/envelope/ */
  endpoint: string;
  /** Публичная часть DSN (sentry_key). */
  key: string;
}

/** `https://<key>@<host>/<project>` → адрес приёма и ключ. Не https, нет ключа или проекта — null (адаптер не включается). */
export function parseDsn(raw: string | undefined): Dsn | null {
  if (!raw) return null;
  try {
    const u = new URL(raw.trim());
    if (u.protocol !== "https:" || !u.username) return null;
    const parts = u.pathname.split("/").filter(Boolean);
    const project = parts.pop();
    if (!project || !/^\d+$/.test(project)) return null;
    const prefix = parts.length ? `/${parts.join("/")}` : "";
    return { endpoint: `${u.protocol}//${u.host}${prefix}/api/${project}/envelope/`, key: decodeURIComponent(u.username) };
  } catch {
    return null;
  }
}

export interface SentryOptions {
  release?: string;
  environment?: string;
  /** Подмена для тестов. */
  fetch?: typeof fetch;
  timeoutMs?: number;
  /** Подмена для тестов. */
  eventId?: () => string;
}

/** Событие Sentry из обезличенного события. Полей user / request / breadcrumbs / extra / contexts нет намеренно. */
export function toSentryEvent(ev: ScrubbedEvent, o: Pick<SentryOptions, "release" | "environment">, eventId: string) {
  const tags: Record<string, string> = { where: ev.where };
  if (ev.route) tags.route = ev.route;
  if (ev.family) tags.family = ev.family;
  if (ev.digest) tags.digest = ev.digest;
  return {
    event_id: eventId,
    timestamp: ev.at,
    platform: "javascript",
    level: "error",
    logger: ev.where,
    ...(o.release ? { release: o.release } : {}),
    ...(o.environment ? { environment: o.environment } : {}),
    sdk: { name: "kniga.observability", version: "1" },
    exception: {
      values: [
        {
          type: ev.name,
          value: ev.message,
          // Sentry ждёт старые кадры первыми, в браузере новые первыми
          stacktrace: {
            frames: [...ev.frames].reverse().map((f) => ({
              ...(f.file ? { filename: f.file } : {}),
              ...(f.fn ? { function: f.fn } : {}),
              ...(f.line !== undefined ? { lineno: f.line } : {}),
              ...(f.col !== undefined ? { colno: f.col } : {}),
              in_app: true,
            })),
          },
        },
      ],
    },
    tags,
  };
}

/** Тело конверта: заголовок, заголовок элемента, событие — три JSON-строки. */
export function toEnvelope(ev: ScrubbedEvent, o: SentryOptions, eventId: string, sentAt: string): string {
  const event = JSON.stringify(toSentryEvent(ev, o, eventId));
  return [JSON.stringify({ event_id: eventId, sent_at: sentAt }), JSON.stringify({ type: "event" }), event].join("\n") + "\n";
}

export function createSentryObservability(dsn: Dsn, o: SentryOptions = {}): Observability {
  const doFetch = o.fetch ?? fetch;
  const newId = o.eventId ?? (() => crypto.randomUUID().replace(/-/g, ""));
  const captureEvent = async (ev: ScrubbedEvent): Promise<void> => {
    try {
      const res = await doFetch(dsn.endpoint, {
        method: "POST",
        headers: {
          "content-type": "application/x-sentry-envelope",
          "x-sentry-auth": `Sentry sentry_version=7, sentry_client=kniga.observability/1, sentry_key=${dsn.key}`,
        },
        body: toEnvelope(ev, o, newId(), new Date().toISOString()),
        signal: AbortSignal.timeout(o.timeoutMs ?? 3000),
      });
      if (!res.ok) console.error(`[observability] sentry ответил ${res.status}`);
    } catch (e) {
      // в лог — только класс сбоя: сообщение fetch может содержать адрес приёма вместе с ключом
      console.error(`[observability] не отправилось: ${e instanceof Error ? e.name : "error"}`);
    }
  };
  return {
    enabled: true,
    captureEvent,
    captureError: (error: unknown, ctx?: ErrorContext) => captureEvent(buildEvent(error, ctx)),
  };
}
