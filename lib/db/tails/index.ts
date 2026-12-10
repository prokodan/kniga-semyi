import "server-only";
// А3-9: выбор адаптеров «хвостов» lib/* (согласия, правки написания, приветствие, сцена). Kysely — если область tails идёт путём SQL
// (флаг repo_sql или prod: true в lib/db/sql/areas.ts, и задан DATABASE_URL); иначе прежний supabase-js; без базы — null
// (вызывающий берёт память процесса или пропускает шаг, как раньше).
import type { ConsentStore } from "@/lib/consent/store";
import { getDbOrNullFor } from "../index";
import { familyRegion } from "../region-scope";
import { sqlFor } from "../sql";
import { SqlConsentStore, SqlSpellingDb, SqlStageDb, SqlWelcomeDb } from "./sql";
import { SupabaseConsentStore, SupabaseSpellingDb, SupabaseStageDb, SupabaseWelcomeDb } from "./supabase";
import type { SpellingDb, StageDb, WelcomeDb } from "./types";

export function consentStoreDb(): ConsentStore | null {
  const sql = sqlFor("tails", familyRegion());
  if (sql) return new SqlConsentStore(sql);
  const db = getDbOrNullFor(familyRegion());
  return db ? new SupabaseConsentStore(db) : null;
}

export function spellingDb(): SpellingDb | null {
  const sql = sqlFor("tails", familyRegion());
  if (sql) return new SqlSpellingDb(sql);
  const db = getDbOrNullFor(familyRegion());
  return db ? new SupabaseSpellingDb(db) : null;
}

export function welcomeDb(): WelcomeDb | null {
  const sql = sqlFor("tails", familyRegion());
  if (sql) return new SqlWelcomeDb(sql);
  const db = getDbOrNullFor(familyRegion());
  return db ? new SupabaseWelcomeDb(db) : null;
}

export function stageDb(): StageDb | null {
  const sql = sqlFor("tails", familyRegion());
  if (sql) return new SqlStageDb(sql);
  const db = getDbOrNullFor(familyRegion());
  return db ? new SupabaseStageDb(db) : null;
}

export { DbError } from "./types";
export type { SpellingDb, SpellingValues, StageDb, StageRow, WelcomeDb } from "./types";
export { SqlConsentStore, SqlSpellingDb, SqlStageDb, SqlWelcomeDb, SupabaseConsentStore, SupabaseSpellingDb, SupabaseStageDb, SupabaseWelcomeDb };
