import "server-only";
// А3в: выбор адаптера хранилища бота. Kysely — если область bot идёт путём SQL (флаг repo_sql или prod: true в
// lib/db/sql/areas.ts, и задан DATABASE_URL); иначе прежний supabase-js; без базы — null (вызывающий берёт память).
import type { BotStore } from "@/lib/bot/store";
import { getDbOrNull } from "@/lib/db";
import { sqlFor } from "@/lib/db/sql";
import { SqlBotStore } from "./sql";
import { SupabaseBotStore } from "./supabase";

export function botStore(): BotStore | null {
  const sql = sqlFor("bot");
  if (sql) return new SqlBotStore(sql);
  const db = getDbOrNull();
  return db ? new SupabaseBotStore(db) : null;
}

export { SqlBotStore, SupabaseBotStore };
