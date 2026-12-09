// А3в: Kysely поверх PGlite — тот же PostgresDialect (компилятор, транзакции), что в проде, только вместо pg.Pool —
// одно соединение PGlite с очередью: следующий «клиент» выдаётся после release(), поэтому транзакции не перемешиваются.
// Значения разбираются теми же парсерами, что в pg (parsers.ts). Только для тестов и генерации типов.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import type { PostgresPool, PostgresPoolClient, PostgresQueryResult } from "kysely";
import { createDb, type Db } from "../core";
import { SQL_PARSERS } from "../parsers";

const COMMANDS = ["INSERT", "UPDATE", "DELETE", "MERGE", "SELECT", "COMMIT", "ROLLBACK"] as const;
type Command = PostgresQueryResult<unknown>["command"];

function commandOf(sqlText: string): Command {
  const w = sqlText.trimStart().split(/\s/, 1)[0]?.toUpperCase();
  if (w === "WITH") {
    const m = /\b(insert|update|delete|merge)\b/i.exec(sqlText.replace(/\([^()]*\)/g, " "));
    return (m?.[1] ? m[1].toUpperCase() : "SELECT") as Command;
  }
  if (w === "END") return "COMMIT";
  return ((COMMANDS as readonly string[]).includes(w ?? "") ? w : "SELECT") as Command;
}

/** Пул из одного соединения PGlite. Счётчики — для тестов (сколько раз брали соединение). */
export class PglitePool implements PostgresPool {
  options = {};
  acquired = 0;
  private queue: Promise<void> = Promise.resolve();
  constructor(readonly pg: PGlite) {}

  async connect(): Promise<PostgresPoolClient> {
    let release!: () => void;
    const prev = this.queue;
    this.queue = new Promise<void>((r) => (release = r));
    await prev;
    this.acquired++;
    const pg = this.pg;
    let released = false;
    return {
      processID: 1,
      async query<R>(sqlText: string, parameters: ReadonlyArray<unknown>): Promise<PostgresQueryResult<R>> {
        const r = await pg.query<R>(sqlText, [...parameters], { parsers: SQL_PARSERS });
        return { command: commandOf(sqlText), rowCount: r.affectedRows ?? r.rows.length, rows: r.rows };
      },
      release() {
        if (released) return;
        released = true;
        release();
      },
    } as PostgresPoolClient;
  }

  async end(): Promise<void> {}
}

/** Kysely над PGlite. */
export function pgliteDb(pg: PGlite): { db: Db; pool: PglitePool } {
  const pool = new PglitePool(pg);
  return { db: createDb(pool), pool };
}

/** PGlite со всеми миграциями supabase/migrations (как npm run db:check) и ролями Supabase. */
export async function migratedPglite(): Promise<PGlite> {
  const pg = new PGlite();
  await pg.exec("create schema storage; create table storage.buckets(id text primary key, name text, public boolean);");
  await pg.exec("create role service_role nologin; create role anon nologin; create role authenticated nologin;");
  const dir = path.join(process.cwd(), "supabase", "migrations");
  for (const f of readdirSync(dir).filter((x) => x.endsWith(".sql")).sort()) {
    await pg.exec(readFileSync(path.join(dir, f), "utf8"));
  }
  return pg;
}
