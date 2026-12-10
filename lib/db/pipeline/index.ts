import "server-only";
// А3-3: выбор адаптера области pipeline (хранилище конвейера истории: stories, словарь семьи, story_texts, сессии интервью;
// подстраховка kick, подталкивание heal, языки книги). Kysely — если путь SQL (флаг repo_sql или prod: true у области в
// lib/db/sql/areas.ts, и задан DATABASE_URL); иначе прежний supabase-js; без базы — null (вызывающий берёт память).
// Документ — docs/REPOSITORY.md §5–§6.
import type { SupabaseClient } from "@supabase/supabase-js";
import type { PipelineRepo } from "@/lib/pipeline/repo";
import { getDbFor, getDbOrNullFor } from "../index";
import { familyRegion } from "../region-scope";
import { sqlFor, type Db } from "../sql";
import { SqlPipelineOps, SqlPipelineRepo } from "./sql";
import { SupabasePipelineOps, SupabasePipelineRepo } from "./supabase";
import type { PipelineOps, PipelineRepoOptions } from "./types";

export type PipelineBackend = { kind: "sql"; sql: Db } | { kind: "supabase"; db: SupabaseClient };

/** Путь области: Kysely, supabase-js или null (нет базы — память процесса). */
export function pipelineBackend(): PipelineBackend | null {
  const sql = sqlFor("pipeline", familyRegion());
  if (sql) return { kind: "sql", sql };
  const db = getDbOrNullFor(familyRegion());
  return db ? { kind: "supabase", db } : null;
}

/** Хранилище шагов конвейера на базе или null (без базы — MemoryPipelineRepo). */
export function pipelineRepoOrNull(bucket: string, opts: PipelineRepoOptions = {}): PipelineRepo | null {
  const b = pipelineBackend();
  if (!b) return null;
  return b.kind === "sql" ? new SqlPipelineRepo(b.sql, bucket, opts) : new SupabasePipelineRepo(b.db, bucket, opts);
}

/** Запросы kick / heal / языков книги на базе или null (без базы). */
export function pipelineOpsOrNull(): PipelineOps | null {
  const b = pipelineBackend();
  if (!b) return null;
  return b.kind === "sql" ? new SqlPipelineOps(b.sql) : new SupabasePipelineOps(b.db);
}

/** То же, но без базы — исключение, как у getDb() (подстраховка kick без базы не имеет смысла). */
export function pipelineOps(): PipelineOps {
  return pipelineOpsOrNull() ?? new SupabasePipelineOps(getDbFor(familyRegion()));
}

export { SqlPipelineOps, SqlPipelineRepo, SupabasePipelineOps, SupabasePipelineRepo };
export type { PipelineOps, PipelineRepoOptions, KickRow, HealRow, FamilyLangsRow } from "./types";
