import "server-only";
// А3-6: выбор адаптера «Сказки» (extras, tale_access, demo_orders «Сказки 2.0», источник глав). Kysely — если область tale идёт
// путём SQL (флаг repo_sql или prod: true в lib/db/sql/areas.ts, и задан DATABASE_URL); иначе прежний supabase-js; без базы —
// null (вызывающий берёт память процесса).
import { getDbOrNull } from "../index";
import { sqlFor } from "../sql";
import { SqlTaleDb } from "./sql";
import { SupabaseTaleDb } from "./supabase";
import type { TaleDb } from "./types";

export function taleDb(): TaleDb | null {
  const sql = sqlFor("tale");
  if (sql) return new SqlTaleDb(sql);
  const db = getDbOrNull();
  return db ? new SupabaseTaleDb(db) : null;
}

export { SqlTaleDb, SupabaseTaleDb };
export type { TaleDb, TaleFamily, TaleOrderRow, TaleSource, TaleStoryteller } from "./types";
