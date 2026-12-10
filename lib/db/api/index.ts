import "server-only";
// А3б: выбор адаптеров области api (ручки семьи app/api/*: киоск, центр, архивы, checkout, языки книги, followup, служебные).
// Kysely — если путь SQL (флаг repo_sql или prod: true у области в lib/db/sql/areas.ts, и задан DATABASE_URL); иначе прежний
// supabase-js; без базы — null (вызывающий берёт память). Документ — docs/REPOSITORY.md §5–§6.
import type { SupabaseClient } from "@supabase/supabase-js";
import { getDbOrNullFor } from "../index";
import { familyRegion } from "../region-scope";
import type { FamilyStore } from "../family/types";
import { sqlFor, type Db } from "../sql";
import { SqlArchiveSource } from "./archive/sql";
import { SupabaseArchiveSource } from "./archive/supabase";
import type { ArchiveSource } from "./archive/core";
import { SqlCenterSource } from "./center/sql";
import { SupabaseCenterSource } from "./center/supabase";
import type { CenterSource } from "./center/core";
import { SqlDemoOrderStore } from "./checkout/sql";
import { SupabaseDemoOrderStore } from "./checkout/supabase";
import type { DemoOrderStore } from "./checkout/core";
import { SqlKioskStore } from "./kiosk/sql";
import { SupabaseKioskStore } from "./kiosk/supabase";
import type { KioskStore } from "./kiosk/core";
import { SqlLangsRepo } from "./langs/sql";
import { SupabaseLangsRepo } from "./langs/supabase";
import type { LangsRepo } from "./langs/core";
import { SqlRoutesRepo } from "./routes/sql";
import { SupabaseRoutesRepo } from "./routes/supabase";
import type { RoutesRepo } from "./routes/core";

export type ApiBackend = { kind: "sql"; sql: Db } | { kind: "supabase"; db: SupabaseClient };

/** Путь области: Kysely, supabase-js или null (нет базы — память процесса). */
export function apiBackend(): ApiBackend | null {
  const sql = sqlFor("api", familyRegion());
  if (sql) return { kind: "sql", sql };
  const db = getDbOrNullFor(familyRegion());
  return db ? { kind: "supabase", db } : null;
}

/** База для ручек настроена (любым путём). */
export const apiConfigured = (): boolean => apiBackend() !== null;

export function kioskDbStore(families: FamilyStore): KioskStore | null {
  const b = apiBackend();
  if (!b) return null;
  return b.kind === "sql" ? new SqlKioskStore(b.sql, families) : new SupabaseKioskStore(b.db, families);
}

export function centerDbSource(): CenterSource | null {
  const b = apiBackend();
  if (!b) return null;
  return b.kind === "sql" ? new SqlCenterSource(b.sql) : new SupabaseCenterSource(b.db);
}

export function archiveDbSource(): ArchiveSource | null {
  const b = apiBackend();
  if (!b) return null;
  return b.kind === "sql" ? new SqlArchiveSource(b.sql) : new SupabaseArchiveSource(b.db);
}

export function demoOrderDbStore(): DemoOrderStore | null {
  const b = apiBackend();
  if (!b) return null;
  return b.kind === "sql" ? new SqlDemoOrderStore(b.sql) : new SupabaseDemoOrderStore(b.db);
}

export function langsDbRepo(): LangsRepo | null {
  const b = apiBackend();
  if (!b) return null;
  return b.kind === "sql" ? new SqlLangsRepo(b.sql) : new SupabaseLangsRepo(b.db);
}

export function routesDbRepo(): RoutesRepo | null {
  const b = apiBackend();
  if (!b) return null;
  return b.kind === "sql" ? new SqlRoutesRepo(b.sql) : new SupabaseRoutesRepo(b.db);
}

export { SqlArchiveSource, SqlCenterSource, SqlDemoOrderStore, SqlKioskStore, SqlLangsRepo, SqlRoutesRepo };
export { SupabaseArchiveSource, SupabaseCenterSource, SupabaseDemoOrderStore, SupabaseKioskStore, SupabaseLangsRepo, SupabaseRoutesRepo };
