import "server-only";
// А3-4: выбор адаптера области interview (sessions, stories интервью, карточка рассказчика, словарь для подсказок, оплата книги).
// Kysely — если путь SQL (флаг repo_sql или prod: true у области в lib/db/sql/areas.ts, и задан DATABASE_URL); иначе прежний
// supabase-js; без базы — null (вызывающий берёт память). Документ — docs/REPOSITORY.md §5–§6.
import type { InterviewRepo } from "@/lib/interview/repo";
import { getDbOrNullFor } from "../index";
import { familyRegion } from "../region-scope";
import { sqlFor } from "../sql";
import { SqlInterviewRepo } from "./sql";
import { SupabaseInterviewRepo } from "./supabase";

/** Хранилище интервью на базе или null (без базы — память процесса). */
export function interviewRepo(): InterviewRepo | null {
  const sql = sqlFor("interview", familyRegion());
  if (sql) return new SqlInterviewRepo(sql);
  const db = getDbOrNullFor(familyRegion());
  return db ? new SupabaseInterviewRepo(db) : null;
}

export { SqlInterviewRepo, SupabaseInterviewRepo };
