import "server-only";
// А3в: выбор адаптера хранилища бота. Kysely — если область bot идёт путём SQL (флаг repo_sql или prod: true в
// lib/db/sql/areas.ts, и задан DATABASE_URL); иначе прежний supabase-js; без базы — null (вызывающий берёт память).
import type { BotStore } from "@/lib/bot/store";
import { getDbOrNull } from "@/lib/db";
import { sqlFor } from "@/lib/db/sql";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { OpsData } from "@/lib/bot/ops-data";
import { SqlOpsData } from "./ops-sql";
import { SupabaseOpsData } from "./ops-supabase";
import { SqlBotStore } from "./sql";
import { SupabaseBotStore } from "./supabase";

export function botStore(): BotStore | null {
  const sql = sqlFor("bot");
  if (sql) return new SqlBotStore(sql);
  const db = getDbOrNull();
  return db ? new SupabaseBotStore(db) : null;
}

/**
 * А3-8: данные бота для /status, сводки и тревог (ops). Область botops: Kysely — флаг repo_sql или prod: true и DATABASE_URL;
 * иначе прежний supabase-js. db — клиент основной базы (нет базы — null: ops без данных, как раньше).
 */
export function botOpsData(db: SupabaseClient | null): OpsData | null {
  const sql = sqlFor("botops");
  if (sql) return new SqlOpsData(sql);
  return db ? new SupabaseOpsData(db) : null;
}

export { SqlBotStore, SupabaseBotStore, SqlOpsData, SupabaseOpsData };
