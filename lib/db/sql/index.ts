import "server-only";
// А3в: слой запросов на обычном Postgres (Kysely + pg) — ADR 0001 §2.1, docs/REPOSITORY.md. Владелец — Z6.
// Единственное место, где живут драйвер и пул. Области берут Db через sqlFor("<область>") и пишут запросы Kysely
// в lib/db/<область>/sql.ts; сырой SQL (sql`…`) — только в lib/db/sql/**.
//
//   const db = sqlFor("bot");            // Db | null: null → область идёт прежним путём (supabase-js)
//   await withTx(db, async (tx) => { … }); // транзакция вместо rpc
//
// Окружение (секреты — только Vercel Env): DATABASE_URL (пулер Supabase, transaction mode, порт 6543),
// DATABASE_POOL_MAX (по умолчанию 3), DATABASE_CA_CERT (PEM, необязательно). Пояснения — config.ts.
import { Pool } from "pg";
import { flag } from "@/lib/flags";
import { chooseSqlPath, type SqlArea, type SqlChoice } from "./areas";
import { poolConfig, poolerMode, type PoolerMode } from "./config";
import { createDb, type Db } from "./core";
import { pgTypes } from "./parsers";

export { withTx, asRole, json, now, xactLock, requestHeaders, type Db, type Tx, type DbOrTx, type JsonParam, type JsonValue, type TxOptions } from "./core";
export { SQL_AREAS, type SqlArea, type SqlChoice } from "./areas";
export type { DB } from "./schema";

const read = (name: string) => {
  const v = process.env[name];
  return v && v.trim() !== "" ? v.trim() : undefined;
};

/** Задан ли DATABASE_URL. */
export function isSqlConfigured(): boolean {
  return Boolean(read("DATABASE_URL"));
}

/** Режим пулера по адресу (без самого адреса) — для health и логов. */
export function sqlPoolerMode(): PoolerMode | null {
  const url = read("DATABASE_URL");
  return url ? poolerMode(url) : null;
}

const g = globalThis as { __ksSql?: { db: Db; url: string }; __ksSqlAt?: Map<string, Db> };

function makeDb(url: string, poolMax?: string, caCert?: string): Db {
  const cfg = poolConfig({ url, poolMax, caCert });
  const pool = new Pool({ ...cfg, types: pgTypes });
  // Ошибка простаивающего соединения (пулер закрыл сокет) не должна ронять процесс; адрес в лог не попадает.
  pool.on("error", (e) => console.error("[sql] пул:", (e as { code?: string }).code ?? e.name));
  return createDb(pool);
}

/** Kysely на пуле pg — один на экземпляр функции (переживает горячую перезагрузку в dev). null — нет DATABASE_URL. */
export function getSql(): Db | null {
  const url = read("DATABASE_URL");
  if (!url) return null;
  if (g.__ksSql?.url === url) return g.__ksSql.db;
  const db = makeDb(url, read("DATABASE_POOL_MAX"), read("DATABASE_CA_CERT"));
  g.__ksSql = { db, url };
  return db;
}

/**
 * А4-2: Kysely по явному адресу — keystore региона (`KZ1_DATABASE_URL`) или отдельная роль keystore (`KEYSTORE_DATABASE_URL`).
 * Один пул на адрес (маленький: ключи берутся редко, кэш 5 минут). Адрес никуда не пишется.
 */
export function sqlAt(url: string, o: { poolMax?: string; caCert?: string } = {}): Db {
  const map = (g.__ksSqlAt ??= new Map());
  let db = map.get(url);
  if (!db) map.set(url, (db = makeDb(url, o.poolMax ?? "2", o.caCert)));
  return db;
}

const logged = new Set<string>();

/** Путь области: Kysely (флаг repo_sql или область уже в проде, и задан DATABASE_URL) или прежний supabase-js. */
export function sqlPath(area: SqlArea): SqlChoice {
  const choice = chooseSqlPath(area, { configured: isSqlConfigured(), flagOn: flag("repo_sql") });
  const key = `${area}:${choice}`;
  if (!logged.has(key)) {
    logged.add(key);
    // Раз на экземпляр: видно в логах Vercel, каким путём идёт область (без адреса базы).
    console.info(`[sql] область ${area}: ${choice === "sql" ? `Kysely (${sqlPoolerMode()})` : "supabase-js"}`);
  }
  return choice;
}

/** Db для области или null (тогда — прежний путь supabase-js). */
export function sqlFor(area: SqlArea): Db | null {
  return sqlPath(area) === "sql" ? getSql() : null;
}
