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
import { CompiledQuery } from "kysely";
import { Pool } from "pg";
import { flag } from "@/lib/flags";
import { DEFAULT_DATA_REGION, regionEnv } from "@/lib/regions";
import { routedRegion, usableRegion } from "../index";
import { chooseSqlPath, type SqlArea, type SqlChoice } from "./areas";
import { poolConfig, poolerMode, type PoolerMode } from "./config";
import { createDb, type Db } from "./core";
import { pgTypes } from "./parsers";
import { shareReads } from "./shared-reads";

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

interface Opened {
  db: Db;
  /** Нет — Db подставлен тестом */
  pool?: Pool;
}
const g = globalThis as { __ksSql?: Opened & { url: string }; __ksSqlAt?: Map<string, Opened> };

function open(url: string, poolMax?: string, caCert?: string): Opened {
  const cfg = poolConfig({ url, poolMax, caCert });
  const pool = new Pool({ ...cfg, types: pgTypes });
  // Ошибка простаивающего соединения (пулер закрыл сокет) не должна ронять процесс; адрес в лог не попадает.
  pool.on("error", (e) => console.error("[sql] пул:", (e as { code?: string }).code ?? e.name));
  return { db: createDb(pool), pool };
}

const paged = new WeakMap<Pool, Db>();

/**
 * П3 (№ 9): Kysely с общим чтением внутри показа страницы (./shared-reads.ts). Пул соединений — один на процесс, а Kysely —
 * свой у каждой копии этого модуля: у страниц и у ручек API разные копии React, и память показа видит только «своя».
 */
function pageDb(o: Opened): Db {
  if (!o.pool) return o.db;
  let db = paged.get(o.pool);
  if (!db) paged.set(o.pool, (db = shareReads(createDb(o.pool))));
  return db;
}

/** Kysely на пуле pg — один на экземпляр функции (переживает горячую перезагрузку в dev). null — нет DATABASE_URL. */
export function getSql(): Db | null {
  const url = read("DATABASE_URL");
  if (!url) return null;
  if (g.__ksSql?.url !== url) g.__ksSql = { ...open(url, read("DATABASE_POOL_MAX"), read("DATABASE_CA_CERT")), url };
  return pageDb(g.__ksSql);
}

/**
 * А4-2: Kysely по явному адресу — keystore региона (`KZ1_DATABASE_URL`) или отдельная роль keystore (`KEYSTORE_DATABASE_URL`).
 * Один пул на адрес (маленький: ключи берутся редко, кэш 5 минут). Адрес никуда не пишется.
 */
export function sqlAt(url: string, o: { poolMax?: string; caCert?: string } = {}): Db {
  const map = (g.__ksSqlAt ??= new Map());
  let at = map.get(url);
  if (!at) map.set(url, (at = open(url, o.poolMax ?? "2", o.caCert)));
  return pageDb(at);
}

/**
 * С2: Db базы региона для портов, которым передали заглушку вместо supabase-js (lib/db/plain.ts). Области нет: все области
 * семьи — prod: true. eu — база выкладки (`DATABASE_URL`), другой регион — `<ПРЕФИКС>DATABASE_URL`.
 */
export function sqlForRegion(region: string): Db {
  const db = sqlFor("family", region);
  if (!db) throw new Error(`Нет прямого подключения к базе региона ${region} (DATABASE_URL)`);
  return db;
}

/** С2: `query(text, params)` поверх Kysely — интерфейс очереди jobs на прямом Postgres (lib/jobs/sql-store.ts). */
export function rawQuery(db: Db): { query<T = Record<string, unknown>>(text: string, params?: unknown[]): Promise<{ rows: T[] }> } {
  return {
    async query<T>(text: string, params: unknown[] = []) {
      const r = await db.executeQuery<T>(CompiledQuery.raw(text, params));
      return { rows: r.rows };
    },
  };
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

const regionSqlForTests = new Map<string, Db>();

/**
 * Только тесты: Kysely региона (PGlite «eu», «kz1»). Подменяет и адрес базы, и проверку «регион активен и настроен» —
 * kz1 в реестре пока planned. null — убрать подмену.
 */
export function setRegionSqlForTests(region: string, db: Db | null): void {
  if (db) regionSqlForTests.set(region, db);
  else regionSqlForTests.delete(region);
}

/**
 * Db для области или null (тогда — прежний путь supabase-js).
 *
 * А2г-2 (#980): region — регион данных семьи (`families.data_region`, в ручках — familyRegion()). Флаг regions_v1 выключен,
 * региона нет или он eu — ровно прежний выбор по DATABASE_URL. Другой регион: проверка «активен и настроен» (иначе
 * RegionUnavailableError, не запрос в чужую базу), Kysely — на `<ПРЕФИКС>DATABASE_URL` региона по тому же правилу пути
 * области (prod / repo_sql); адреса нет — null, вызывающий идёт supabase-js региона (getDbOrNullFor).
 */
export function sqlFor(area: SqlArea, region?: string | null): Db | null {
  const id = routedRegion(region);
  const test = regionSqlForTests.get(id);
  if (test) return chooseSqlPath(area, { configured: true, flagOn: flag("repo_sql") }) === "sql" ? test : null;
  if (id === DEFAULT_DATA_REGION) return sqlPath(area) === "sql" ? getSql() : null;
  const info = usableRegion(id);
  const url = regionEnv(info, "DATABASE_URL", process.env);
  if (!url || chooseSqlPath(area, { configured: true, flagOn: flag("repo_sql") }) !== "sql") return null;
  return sqlAt(url, { poolMax: regionEnv(info, "DATABASE_POOL_MAX", process.env) ?? "3", caCert: regionEnv(info, "DATABASE_CA_CERT", process.env) });
}
