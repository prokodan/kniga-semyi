import "server-only";
// А3-9: строки настроек ИИ (ai_routes, ai_providers без бюджетов) для отпечатка в /api/health (#222) — раньше два `.from` в app/api/health.
// Область ai (lib/db/sql/areas.ts): Kysely — флаг repo_sql или prod: true и DATABASE_URL; иначе прежний supabase-js. Ошибка чтения
// любой из таблиц — null (отпечаток пустой, как раньше). Тест — lib/db/ai/ai.test.ts.
import type { SupabaseClient } from "@supabase/supabase-js";
import type { ProviderRowLike, RouteRowLike } from "@/lib/ai/config-fingerprint";
import type { DbOrTx } from "../sql/core";
import { sqlFor } from "../sql";

export type AiConfigRows = { routes: RouteRowLike[]; providers: ProviderRowLike[] };

/** Прежний путь (supabase-js): те же два запроса, что были в /api/health. */
export async function aiConfigRowsSupabase(db: SupabaseClient): Promise<AiConfigRows | null> {
  const [routes, providers] = await Promise.all([
    db.from("ai_routes").select("step, providers, pinned_provider, timeout_ms, enabled"),
    db.from("ai_providers").select("provider, enabled, paid, cooldown_minutes"),
  ]);
  if (routes.error || providers.error) return null;
  return { routes: (routes.data ?? []) as RouteRowLike[], providers: (providers.data ?? []) as ProviderRowLike[] };
}

/** Kysely: те же колонки. */
export async function aiConfigRowsSql(db: DbOrTx): Promise<AiConfigRows | null> {
  try {
    const [routes, providers] = await Promise.all([
      db.selectFrom("ai_routes").select(["step", "providers", "pinned_provider", "timeout_ms", "enabled"]).execute(),
      db.selectFrom("ai_providers").select(["provider", "enabled", "paid", "cooldown_minutes"]).execute(),
    ]);
    return { routes: routes as RouteRowLike[], providers: providers as ProviderRowLike[] };
  } catch {
    return null;
  }
}

/** Выбор пути области ai. Сбой — null. */
export async function aiConfigRowsFor(db: SupabaseClient): Promise<AiConfigRows | null> {
  try {
    const sql = sqlFor("ai");
    return sql ? await aiConfigRowsSql(sql) : await aiConfigRowsSupabase(db);
  } catch {
    return null;
  }
}
