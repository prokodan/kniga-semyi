import "server-only";
// А3-9: выбор адаптера аналитики продукта (метрики за окно, стоимость книги, событие product_track). Kysely — если область
// analytics идёт путём SQL (флаг repo_sql или prod: true в lib/db/sql/areas.ts, и задан DATABASE_URL); иначе прежний supabase-js
// на переданном клиенте; нет ни того ни другого — null (аналитики нет, как раньше без базы).
import type { SupabaseClient } from "@supabase/supabase-js";
import type { AnalyticsRepo } from "@/lib/analytics/repo";
import { sqlFor } from "../sql";
import { SqlAnalyticsRepo } from "./sql";
import { SupabaseAnalyticsRepo } from "./supabase";

export function analyticsRepo(db: SupabaseClient | null): AnalyticsRepo | null {
  const sql = sqlFor("analytics");
  if (sql) return new SqlAnalyticsRepo(sql);
  return db ? new SupabaseAnalyticsRepo(db) : null;
}

export { SqlAnalyticsRepo, SupabaseAnalyticsRepo };
