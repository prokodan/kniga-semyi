// #906 (P1c): public.bot_limits() (миграция 20261207150000) — в PGlite на всех миграциях по порядку, как npm run db:check.
// В PGlite нет настоящей storage.objects — подставляем таблицу с теми же колонками, что нужны функции.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it } from "vitest";

type Limits = { db_bytes: number; storage_bytes: number; buckets: Record<string, number> };
let db: PGlite;

const limits = async () => (await db.query<{ l: Limits }>("select public.bot_limits() as l")).rows[0]!.l;

beforeAll(async () => {
  db = new PGlite();
  await db.exec("create schema storage; create table storage.buckets(id text primary key, name text, public boolean);");
  await db.exec("create role service_role nologin; create role anon nologin; create role authenticated nologin;");
  const dir = path.join(process.cwd(), "supabase", "migrations");
  for (const f of readdirSync(dir).filter((x) => x.endsWith(".sql")).sort()) await db.exec(readFileSync(path.join(dir, f), "utf8"));
});

describe("public.bot_limits()", () => {
  it("без storage.objects: размер базы есть, хранилище 0 — не падает", async () => {
    const l = await limits();
    expect(l.db_bytes).toBeGreaterThan(0);
    expect(l.storage_bytes).toBe(0);
    expect(l.buckets).toEqual({});
  });

  it("считает размер хранилища суммой metadata.size по бакетам; объекты без размера — 0", async () => {
    await db.exec(`create table storage.objects (id uuid default gen_random_uuid(), bucket_id text, name text, metadata jsonb);
      insert into storage.objects (bucket_id, name, metadata) values
        ('audio', 'a/1.webm', '{"size": 1000}'), ('audio', 'a/2.webm', '{"size": 500}'),
        ('books', 'b/1.pdf', '{"size": 2500}'), ('books', 'b/folder', null), ('voice', 'v/1', '{}');`);
    const l = await limits();
    expect(l.storage_bytes).toBe(4000);
    expect(l.buckets).toEqual({ audio: 1500, books: 2500, voice: 0 });
  });

  it("только чтение, в ответе нет имён файлов и путей", async () => {
    const before = (await db.query<{ n: number }>("select count(*)::int as n from storage.objects")).rows[0]!.n;
    const json = JSON.stringify(await limits());
    expect(json).not.toMatch(/\.webm|\.pdf|a\/1/);
    expect((await db.query<{ n: number }>("select count(*)::int as n from storage.objects")).rows[0]!.n).toBe(before);
    const { rows } = await db.query<{ prosecdef: boolean; provolatile: string }>("select prosecdef, provolatile from pg_proc where proname = 'bot_limits'");
    expect(rows[0]).toMatchObject({ prosecdef: true });
  });

  it("execute только у service_role: public, anon и authenticated — нет", async () => {
    const can = async (role: string) => (await db.query<{ ok: boolean }>("select has_function_privilege($1, 'public.bot_limits()', 'execute') as ok", [role])).rows[0]!.ok;
    expect(await can("service_role")).toBe(true);
    expect(await can("anon")).toBe(false);
    expect(await can("authenticated")).toBe(false);
  });
});
