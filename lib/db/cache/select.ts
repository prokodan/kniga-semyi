// А3б: выбор пути для портов, которые зовут модули БЕЗ server-only (lib/ai/store.ts, lib/book/assemble/refresh.ts — их гоняют
// тесты без Next). lib/db/sql (пул pg, флаг) — server-only, поэтому грузится лениво и только при заданном DATABASE_URL:
// без него (тесты, e2e, превью до настройки env) путь прежний, и ни pg, ни server-only в процесс не попадают.
import type { Db } from "../sql/core";

/** Kysely области family (флаг repo_sql или prod: true, и задан DATABASE_URL) или null — тогда supabase-js. */
export async function familySqlOrNull(): Promise<Db | null> {
  if (!process.env.DATABASE_URL?.trim()) return null;
  const { sqlFor } = await import("../sql");
  return sqlFor("family");
}
