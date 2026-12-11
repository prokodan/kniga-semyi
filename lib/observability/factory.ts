// Т11: выбор порта по настройкам — чистая функция (без server-only и process.env), чтобы её проверяли тесты.
import { noopObservability } from "./noop";
import { createSentryObservability, parseDsn, type SentryOptions } from "./sentry";
import type { Observability } from "./types";

/** SENTRY_DSN не задан или не годится — заглушка; иначе адаптер Sentry. */
export function createObservability(o: { dsn?: string } & SentryOptions): Observability {
  const dsn = parseDsn(o.dsn);
  if (!dsn) return noopObservability;
  return createSentryObservability(dsn, { release: o.release, environment: o.environment, fetch: o.fetch, timeoutMs: o.timeoutMs, eventId: o.eventId });
}
