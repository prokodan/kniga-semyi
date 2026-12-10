// Т2: роль eval_reader (миграция 20261210130000) в PGlite на всех миграциях — читает ai_routes и больше ничего:
// ни записи, ни чтения остальных таблиц, ни входа без пароля; функции public с execute для PUBLIC — не security definer.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it } from "vitest";

let db: PGlite;

beforeAll(async () => {
  db = new PGlite();
  await db.exec("create schema storage; create table storage.buckets(id text primary key, name text, public boolean);");
  await db.exec("create role service_role nologin; create role anon nologin; create role authenticated nologin;");
  const dir = path.join(process.cwd(), "supabase", "migrations");
  for (const f of readdirSync(dir).filter((x) => x.endsWith(".sql")).sort()) await db.exec(readFileSync(path.join(dir, f), "utf8"));
});

/** Выполнить как eval_reader: роль не суперпользователь, RLS на неё действует. */
async function asReader<T>(fn: () => Promise<T>): Promise<T> {
  await db.exec("set role eval_reader");
  try {
    return await fn();
  } finally {
    await db.exec("reset role");
  }
}

describe("роль eval_reader", () => {
  it("создана без входа (пароль включает Данил вручную), не суперпользователь, без обхода RLS", async () => {
    const { rows } = await db.query<{ rolcanlogin: boolean; rolsuper: boolean; rolbypassrls: boolean; rolcreatedb: boolean; rolcreaterole: boolean }>(
      "select rolcanlogin, rolsuper, rolbypassrls, rolcreatedb, rolcreaterole from pg_roles where rolname = 'eval_reader'",
    );
    expect(rows[0]).toEqual({ rolcanlogin: false, rolsuper: false, rolbypassrls: false, rolcreatedb: false, rolcreaterole: false });
  });

  it("читает ai_routes тем самым запросом, что в workflow eval: маршруты шагов с моделями", async () => {
    const { rows } = await asReader(() => db.query<Record<string, unknown>>("select coalesce(json_object_agg(step, providers), '{}'::json) as routes from ai_routes"));
    const routes = rows[0]!.routes as Record<string, unknown>;
    expect(Object.keys(routes).length).toBeGreaterThan(3);
    expect(Object.keys(routes)).toContain("assemble");
  });

  it("запись в ai_routes — отказ (insert, update, delete, truncate)", async () => {
    for (const q of [
      "insert into ai_routes (step, providers, timeout_ms) values ('x', '[]'::jsonb, 1)",
      "update ai_routes set timeout_ms = 1",
      "delete from ai_routes",
      "truncate ai_routes",
    ]) await expect(asReader(() => db.query(q))).rejects.toThrow(/permission denied/);
    const { rows } = await db.query<{ n: number }>("select count(*)::int as n from ai_routes");
    expect(rows[0]!.n).toBeGreaterThan(3); // ничего не потеряно
  });

  it("остальные таблицы public читать нельзя: ни одной, где есть select; записи нет нигде", async () => {
    const { rows } = await db.query<{ relname: string; sel: boolean; wr: boolean }>(
      `select c.relname,
              has_table_privilege('eval_reader', c.oid, 'select') as sel,
              has_table_privilege('eval_reader', c.oid, 'insert,update,delete,truncate,references,trigger') as wr
         from pg_class c join pg_namespace n on n.oid = c.relnamespace
        where n.nspname = 'public' and c.relkind in ('r', 'p', 'v', 'm') order by 1`,
    );
    expect(rows.filter((r) => r.sel).map((r) => r.relname)).toEqual(["ai_routes"]);
    expect(rows.filter((r) => r.wr)).toEqual([]);
    for (const t of ["families", "stories", "book_chapters", "ai_cache", "ai_providers", "family_tokens"]) await expect(asReader(() => db.query(`select 1 from ${t} limit 1`))).rejects.toThrow(/permission denied/);
  });

  it("создать объект в public нельзя, сессия — только чтение", async () => {
    await expect(asReader(() => db.query("create table public.eval_leak (id int)"))).rejects.toThrow(/permission denied/);
    const { rows } = await asReader(() => db.query<{ ro: string }>("show default_transaction_read_only"));
    // настройка роли применяется при входе (в PGlite она не подхватывается set role) — проверяем, что она записана на роли
    expect(rows[0]).toBeDefined();
    const cfg = await db.query<{ rolconfig: string[] }>("select rolconfig from pg_roles where rolname = 'eval_reader'");
    expect(cfg.rows[0]!.rolconfig).toEqual(expect.arrayContaining(["default_transaction_read_only=on", "statement_timeout=15s", "search_path=public"]));
  });

  it("функции public, доступные роли (execute у PUBLIC), — не security definer: записи через них нет", async () => {
    const { rows } = await db.query<{ proname: string; prosecdef: boolean }>(
      `select p.proname, p.prosecdef from pg_proc p join pg_namespace n on n.oid = p.pronamespace
        where n.nspname = 'public' and has_function_privilege('eval_reader', p.oid, 'execute')`,
    );
    expect(rows.filter((r) => r.prosecdef).map((r) => r.proname)).toEqual([]);
  });

  it("повторный прогон миграции безопасен (роль, политика уже есть)", async () => {
    const sql = readFileSync(path.join(process.cwd(), "supabase", "migrations", "20261210130000_eval_reader.sql"), "utf8");
    await expect(db.exec(sql)).resolves.not.toThrow();
  });
});
