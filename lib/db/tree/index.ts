import "server-only";
// А3-6: выбор адаптера древа (family_relations, family_entities, storytellers.entity_id / gender, stories.facts — чтение).
// Kysely — если область tree идёт путём SQL (флаг repo_sql или prod: true в lib/db/sql/areas.ts, и задан DATABASE_URL);
// иначе прежний supabase-js; без базы — null (вызывающий берёт память). Документ — docs/REPOSITORY.md §5–§6.
import type { TreeRepo } from "@/lib/tree/store";
import { getDbOrNullFor } from "../index";
import { familyRegion } from "../region-scope";
import { sqlFor } from "../sql";
import { SqlTreeRepo, sqlEntityPhotoPath } from "./sql";
import { SupabaseTreeRepo, supabaseEntityPhotoPath } from "./supabase";

/** Хранилище древа на базе или null (без базы — память процесса). */
export function treeRepo(): TreeRepo | null {
  const sql = sqlFor("tree", familyRegion());
  if (sql) return new SqlTreeRepo(sql);
  const db = getDbOrNullFor(familyRegion());
  return db ? new SupabaseTreeRepo(db) : null;
}

/** Путь фото человека древа или null; undefined — базы нет (вызывающий читает память). */
export async function entityPhotoFromDb(familyId: string, entityId: string): Promise<string | null | undefined> {
  const sql = sqlFor("tree", familyRegion());
  if (sql) return sqlEntityPhotoPath(sql, familyId, entityId);
  const db = getDbOrNullFor(familyRegion());
  return db ? supabaseEntityPhotoPath(db, familyId, entityId) : undefined;
}

export { SqlTreeRepo, SupabaseTreeRepo };
