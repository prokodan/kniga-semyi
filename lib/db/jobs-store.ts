import "server-only";
// С2: выбор хранилища очереди jobs. Supabase (eu) — прежний restJobStore (PostgREST); обычный Postgres без Supabase —
// sqlJobStore (захват `for update skip locked`, lib/jobs/sql-store.ts). Правила у обоих одни: lib/jobs/jobs-sql.test.ts.
import type { SupabaseClient } from "@supabase/supabase-js";
import { sqlJobStore } from "@/lib/jobs/sql-store";
import type { JobStore } from "@/lib/jobs/types";
import { restJobStore } from "./jobs";
import { plainRegion } from "./plain";
import { rawQuery, sqlForRegion } from "./sql";

export function jobStoreOf(db: SupabaseClient): JobStore {
  const region = plainRegion(db);
  return region ? sqlJobStore(rawQuery(sqlForRegion(region))) : restJobStore(db);
}
