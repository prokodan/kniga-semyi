import "server-only";
// А3-6: выбор адаптера словаря имён (family_entities, главы stories при замене имени). Kysely — если область entities идёт
// путём SQL (флаг repo_sql или prod: true в lib/db/sql/areas.ts, и задан DATABASE_URL); иначе прежний supabase-js; без базы —
// null (вызывающий берёт память процесса).
import type { EntityRepo } from "@/lib/entities/service";
import { getDbOrNull } from "../index";
import { sqlFor } from "../sql";
import { SqlEntityRepo } from "./sql";
import { SupabaseEntityRepo } from "./supabase";

export function entityRepoDb(): EntityRepo | null {
  const sql = sqlFor("entities");
  if (sql) return new SqlEntityRepo(sql);
  const db = getDbOrNull();
  return db ? new SupabaseEntityRepo(db) : null;
}

export { SqlEntityRepo, SupabaseEntityRepo };
