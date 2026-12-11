import "server-only";
// Т11: серверная точка входа порта наблюдаемости. `getObservability().captureError(err, { where, route, familyId })`.
// SENTRY_DSN не задан — заглушка: ничего не считается и не уходит. Подробности и env — docs/OBSERVABILITY.md.
import { env } from "@/lib/env";
import * as hosting from "@/lib/hosting";
import { createObservability } from "./factory";
import type { Observability } from "./types";

let cached: { dsn: string | undefined; obs: Observability } | null = null;

export function getObservability(): Observability {
  const dsn = env.sentryDsn();
  if (!cached || cached.dsn !== dsn) {
    cached = { dsn, obs: createObservability({ dsn, release: hosting.commit(), environment: env.vercelEnv() }) };
  }
  return cached.obs;
}

export type { ErrorContext, Observability, ScrubbedEvent } from "./types";
