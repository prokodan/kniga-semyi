// А3-8: вызов SQL-функций базы, которые раньше шли через supabase-js rpc: функция без аргументов, ответ — jsonb.
// Список закрытый: имя функции подставляется как идентификатор, поэтому только из этого перечня (сырой SQL — только в lib/db/sql/**).
// Функции читают системные таблицы (pg_database_size, storage.objects, cron.*) — отдельно от схемы public.
// Без server-only: тесты в PGlite собирают тот же Kysely.
import { sql } from "kysely";
import type { DbOrTx } from "./core";

export const JSON_FUNCTIONS = ["bot_digest_stats", "bot_limits", "cron_kick_status"] as const;
export type JsonFunction = (typeof JSON_FUNCTIONS)[number];

/** `select public.<fn>()` → значение jsonb (объект) или null. Нет функции — ошибка базы с кодом 42883, как у rpc PGRST202. */
export async function callJsonFunction(db: DbOrTx, fn: JsonFunction): Promise<unknown> {
  if (!(JSON_FUNCTIONS as readonly string[]).includes(fn)) throw new Error(`функция ${String(fn)} не разрешена`);
  const r = await sql<{ v: unknown }>`select ${sql.ref(`public.${fn}`)}() as v`.execute(db);
  return r.rows[0]?.v ?? null;
}
