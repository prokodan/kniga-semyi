import "server-only";
// А3б: выбор адаптера области family (доступ семьи: families, storytellers, stories-сводка, family_tokens, access_log).
// Kysely — если путь SQL (флаг repo_sql или prod: true у области в lib/db/sql/areas.ts, и задан DATABASE_URL); иначе прежний
// supabase-js; без базы — null (вызывающий берёт память). Документ — docs/REPOSITORY.md §5–§6.
import type { SupabaseClient } from "@supabase/supabase-js";
import { getDbOrNullFor } from "../index";
import { familyRegion } from "../region-scope";
import { sqlFor, type Db } from "../sql";
import { tokenConfig, TokenService, tokenService } from "../tokens";
import type { FamilyStore } from "./types";
import { SqlFamilyStore } from "./sql";
import { SupabaseFamilyStore } from "./supabase";
import { SqlTokenRows } from "./tokens-sql";

export type FamilyBackend = { kind: "sql"; sql: Db } | { kind: "supabase"; db: SupabaseClient };

/** Путь области: Kysely, supabase-js или null (нет базы — память процесса). */
export function familyBackend(): FamilyBackend | null {
  const sql = sqlFor("family", familyRegion());
  if (sql) return { kind: "sql", sql };
  const db = getDbOrNullFor(familyRegion());
  return db ? { kind: "supabase", db } : null;
}

/** Хранилище семей на базе или null (без базы). */
export function familyDbStore(): FamilyStore | null {
  const b = familyBackend();
  if (!b) return null;
  return b.kind === "sql" ? new SqlFamilyStore(b.sql) : new SupabaseFamilyStore(b.db);
}

/** Ссылки семей (А1б) на выбранном пути. */
export function familyTokens(b: FamilyBackend): TokenService {
  return b.kind === "sql" ? new TokenService(new SqlTokenRows(b.sql), tokenConfig()) : tokenService(b.db);
}

export { SqlFamilyStore, SupabaseFamilyStore, SqlTokenRows };
