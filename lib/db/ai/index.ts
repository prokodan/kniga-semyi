import "server-only";
// А3-8: выбор адаптера хранилища роутера ИИ (ai_routes, ai_providers, ai_usage, кэш ai_cache). Kysely — если путь SQL
// (флаг repo_sql или prod: true у области в lib/db/sql/areas.ts, и задан DATABASE_URL); иначе прежний supabase-js.
// Вызывает lib/ai/index.ts (getAiStore); скрипты строят SupabaseStore с клиентом staging сами. Документ — docs/REPOSITORY.md §5–§6.
import type { SupabaseClient } from "@supabase/supabase-js";
import type { AiStore } from "@/lib/ai/store";
import { sqlFor } from "../sql";
import { SqlAiStore } from "./sql";
import { SupabaseStore } from "./supabase";

export function aiStoreFor(db: SupabaseClient, env?: "prod" | "staging"): AiStore {
  const sql = sqlFor("ai");
  return sql ? new SqlAiStore(sql, env) : new SupabaseStore(db, env);
}

export { SqlAiStore, SupabaseStore };
