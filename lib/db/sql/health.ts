import "server-only";
// #962: /api/health — каким путём идёт слой запросов (без адреса базы и без секретов): задан ли DATABASE_URL, режим
// пулера, путь каждой области (sql | supabase), а при ?deep=1 — `select 1` через getSql() и время ответа.
import { sql } from "kysely";
import { SQL_AREAS, type SqlArea, type SqlChoice } from "./areas";
import type { PoolerMode } from "./config";
import { getSql, isSqlConfigured, sqlPath, sqlPoolerMode } from "./index";

export type SqlHealth = {
  configured: boolean;
  /** transaction | session | direct | unknown; null — DATABASE_URL не задан */
  mode: PoolerMode | null;
  areas: Record<SqlArea, SqlChoice>;
  /** только при ?deep=1 и заданном DATABASE_URL: время `select 1`, мс; null — не проверяли / не ответило */
  ping_ms: number | null;
  /** только при сбое deep-проверки: код ошибки pg или имя ошибки (без текста и адреса) */
  ping_error?: string;
};

export async function sqlHealth(opts: { deep?: boolean } = {}): Promise<SqlHealth> {
  const areas = Object.fromEntries((Object.keys(SQL_AREAS) as SqlArea[]).map((a) => [a, sqlPath(a)])) as Record<SqlArea, SqlChoice>;
  const out: SqlHealth = { configured: isSqlConfigured(), mode: sqlPoolerMode(), areas, ping_ms: null };
  if (!opts.deep || !out.configured) return out;
  const started = Date.now();
  try {
    const db = getSql();
    if (!db) return out;
    await sql`select 1`.execute(db);
    out.ping_ms = Date.now() - started;
  } catch (e) {
    out.ping_error = (e as { code?: string }).code ?? (e instanceof Error ? e.name : "error");
  }
  return out;
}
