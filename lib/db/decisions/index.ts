import "server-only";
// А3-6: выбор адаптера «Решений» (family_decisions, карточки «Проверьте слово», показ главы, анкета, родители на древе).
// Kysely — если область decisions идёт путём SQL (флаг repo_sql или prod: true в lib/db/sql/areas.ts, и задан DATABASE_URL);
// иначе прежний supabase-js; без базы — null (вызывающий берёт память или отвечает «не получилось»).
import { getDbOrNull } from "../index";
import { sqlFor } from "../sql";
import { SqlDecisionsDb } from "./sql";
import { SupabaseDecisionsDb } from "./supabase";
import type { DecisionsDb } from "./types";

export function decisionsDb(): DecisionsDb | null {
  const sql = sqlFor("decisions");
  if (sql) return new SqlDecisionsDb(sql);
  const db = getDbOrNull();
  return db ? new SupabaseDecisionsDb(db) : null;
}

export { SqlDecisionsDb, SupabaseDecisionsDb };
export type { DecisionsDb, DecisionPatch, ParentCandidate, ReviewRow, StoredDecision, WordStoryFull } from "./types";
