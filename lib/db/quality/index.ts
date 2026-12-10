import "server-only";
// А3-8: выбор адаптеров области quality (банк проверок и разбор отзывов: quality_personas / texts / runs / items,
// quality_findings / digests / digest_items / proposals; читает review_* и ai_usage). Kysely — если путь SQL (флаг repo_sql
// или prod: true у области в lib/db/sql/areas.ts, и задан DATABASE_URL); иначе прежний supabase-js; без базы — null
// (вызывающий берёт память). Документ — docs/REPOSITORY.md §5–§6. Скрипты (quality-run, quality-propose) строят
// Supabase*Repo с клиентом staging сами — они не идут через выбор.
import type { DigestRepo } from "@/lib/quality/digest-repo";
import type { QualityRepo } from "@/lib/quality/repo";
import { getDbOrNull } from "../index";
import { sqlFor } from "../sql";
import { SqlQualityRepo } from "./bank-sql";
import { SupabaseQualityRepo } from "./bank-supabase";
import { SqlDigestRepo } from "./digest-sql";
import { SupabaseDigestRepo } from "./digest-supabase";

/** Банк проверок на базе или null (без базы — MemoryQualityRepo). */
export function qualityRepoOrNull(): QualityRepo | null {
  const sql = sqlFor("quality");
  if (sql) return new SqlQualityRepo(sql);
  const db = getDbOrNull();
  return db ? new SupabaseQualityRepo(db) : null;
}

/** Разбор отзывов на базе или null (без базы — MemoryDigestRepo). */
export function digestRepoOrNull(): DigestRepo | null {
  const sql = sqlFor("quality");
  if (sql) return new SqlDigestRepo(sql);
  const db = getDbOrNull();
  return db ? new SupabaseDigestRepo(db) : null;
}

export { SqlDigestRepo, SqlQualityRepo, SupabaseDigestRepo, SupabaseQualityRepo };
