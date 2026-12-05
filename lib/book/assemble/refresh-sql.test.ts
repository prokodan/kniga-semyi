// Чат T (флаг chapter_fast): функции очереди chapter_refresh (миграция 20261205160000) — в PGlite, на всех миграциях
// по порядку (как npm run db:check). Те же правила, что у хранилища в памяти (refresh-core.test.ts): окно и потолок,
// один захват из нескольких, отметка во время сборки → одна пересборка, не больше двух разделов семьи разом.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it } from "vitest";
import { REFRESH_CEILING_MS, REFRESH_LEASE_MS, REFRESH_MAX_PER_FAMILY, REFRESH_WINDOW_MS } from "./refresh-core";

const FAM = "00000000-0000-4000-8000-00000000c001";
const FAM2 = "00000000-0000-4000-8000-00000000c002";
const ST = "00000000-0000-4000-8000-00000000c011";
const ST2 = "00000000-0000-4000-8000-00000000c012";
const T0 = Date.parse("2026-12-05T10:00:00Z");
const at = (s: number) => new Date(T0 + s * 1000).toISOString();

let db: PGlite;

beforeAll(async () => {
  db = new PGlite();
  await db.exec("create schema storage; create table storage.buckets(id text primary key, name text, public boolean);");
  await db.exec("create role service_role nologin;");
  const dir = path.join(process.cwd(), "supabase", "migrations");
  for (const f of readdirSync(dir).filter((x) => x.endsWith(".sql")).sort()) await db.exec(readFileSync(path.join(dir, f), "utf8"));
  await db.query("insert into families (id, name) values ($1, 'Т'), ($2, 'Т2')", [FAM, FAM2]);
  await db.query("insert into storytellers (id, family_id, name) values ($1, $2, 'Р'), ($3, $4, 'Р2')", [ST, FAM, ST2, FAM2]);
}, 120_000);

type Row = { due_at: Date; first_marked_at: Date; rerun: boolean; running_until: Date | null; run_id: string | null; reasons: string[] };

const mark = async (block: string, reason: string, windowMs: number, s: number, fam = FAM, st = ST) =>
  (await db.query<Row>("select * from chapter_refresh_mark($1, $2, $3, $4, $5, $6, $7)", [fam, st, block, reason, windowMs, REFRESH_CEILING_MS, at(s)])).rows[0]!;
const claim = async (block: string, run: string, s: number, fam = FAM, st = ST) =>
  (await db.query("select * from chapter_refresh_claim($1, $2, $3, $4, $5, $6, $7)", [fam, st, block, run, REFRESH_LEASE_MS, REFRESH_MAX_PER_FAMILY, at(s)])).rows.length === 1;
const finish = async (block: string, run: string, s: number) => (await db.query<Row>("select * from chapter_refresh_finish($1, $2, $3, $4, $5)", [FAM, ST, block, run, at(s)])).rows[0] ?? null;
const row = async (block: string) => (await db.query<Row>("select * from chapter_refresh where family_id = $1 and storyteller_id = $2 and block = $3", [FAM, ST, block])).rows[0] ?? null;
/** Снять захваты прошлых проверок семьи FAM — квота «два раздела разом» не мешает следующей проверке. */
const release = () => db.query("update chapter_refresh set running_until = null, run_id = null where family_id = $1", [FAM]);
const uuid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;

describe("chapter_refresh: SQL-функции очереди", () => {
  it("таблица: service_role и RLS", async () => {
    const { rows } = await db.query<{ ok: boolean; rls: boolean }>(
      "select has_table_privilege('service_role', 'public.chapter_refresh', 'select,insert,update,delete') as ok, relrowsecurity as rls from pg_class where relname = 'chapter_refresh'",
    );
    expect(rows[0]).toEqual({ ok: true, rls: true });
  });

  it("5 отметок за 60 с → 1 захват; потолок 90 с", async () => {
    let won = 0;
    for (const s of [0, 15, 30, 45, 60]) {
      const r = await mark("roots", "decision", REFRESH_WINDOW_MS, s);
      expect(r.due_at.getTime()).toBe(Math.min(Date.parse(at(s)) + REFRESH_WINDOW_MS, T0 + REFRESH_CEILING_MS));
      if (await claim("roots", uuid(s + 1), s)) won += 1;
      if (await claim("roots", uuid(s + 2), s + 5)) won += 1;
    }
    for (let s = 60; s <= 120; s += 5) if (await claim("roots", uuid(1000 + s), s)) won += 1;
    expect(won).toBe(1);
    expect((await row("roots"))!.running_until!.getTime()).toBe(T0 + 80_000 + REFRESH_LEASE_MS);

    // потолок: отметки каждые 10 с — захват не позже 90 с от первой
    let when = -1;
    for (let s = 0; s <= 200 && when < 0; s += 10) {
      if (await claim("youth", uuid(2000 + s), s)) when = s;
      else await mark("youth", "edit", REFRESH_WINDOW_MS, s);
    }
    expect(when).toBe(90);
  });

  it("два захвата одного созревшего раздела → один", async () => {
    await release();
    await mark("work", "closed", 0, 0);
    const got = await Promise.all([claim("work", uuid(3001), 1), claim("work", uuid(3002), 1)]);
    expect(got.filter(Boolean)).toHaveLength(1);
  });

  it("отметка во время сборки → rerun; конец сборки — строка остаётся ровно на одну пересборку", async () => {
    await release();
    await mark("love", "closed", 0, 0);
    expect(await claim("love", uuid(4001), 0)).toBe(true);
    const r1 = await mark("love", "decision", REFRESH_WINDOW_MS, 10);
    expect([r1.rerun, r1.first_marked_at.toISOString(), r1.due_at.toISOString()]).toEqual([true, at(10), at(30)]);
    await mark("love", "decision", REFRESH_WINDOW_MS, 12);
    expect(await claim("love", uuid(4002), 20)).toBe(false); // идёт сборка
    const left = await finish("love", uuid(4001), 25);
    expect(left).toMatchObject({ rerun: false, running_until: null, run_id: null });
    expect(left!.due_at.toISOString()).toBe(at(32));
    expect((await row("love"))!.reasons).toEqual(["closed", "decision"]);
    expect(await claim("love", uuid(4003), 31)).toBe(false);
    expect(await claim("love", uuid(4003), 32)).toBe(true);
    expect(await finish("love", uuid(4003), 40)).toBeNull(); // новых отметок не было — строки нет
    expect(await row("love")).toBeNull();
    // чужой run_id ничего не трогает
    await mark("love", "closed", 0, 50);
    expect(await claim("love", uuid(4004), 50)).toBe(true);
    expect(await finish("love", uuid(9999), 51)).toBeNull();
    expect(await row("love")).not.toBeNull();
  });

  it("на семью — не больше двух сборок разом; другая семья — своя квота", async () => {
    for (const b of ["childhood", "hardship", "family"]) await mark(b, "closed", 0, 100);
    await mark("roots", "closed", 0, 100, FAM2, ST2);
    await release();
    expect(await claim("childhood", uuid(5001), 101)).toBe(true);
    expect(await claim("hardship", uuid(5002), 101)).toBe(true);
    expect(await claim("family", uuid(5003), 101)).toBe(false);
    expect(await claim("roots", uuid(5004), 101, FAM2, ST2)).toBe(true);
    expect(await finish("childhood", uuid(5001), 120)).toBeNull();
    expect(await claim("family", uuid(5003), 121)).toBe(true);
  });

  it("семью удалили — строки очереди уходят с ней", async () => {
    await mark("roots", "closed", 0, 0, FAM2, ST2);
    await db.query("delete from families where id = $1", [FAM2]);
    const { rows } = await db.query("select 1 from chapter_refresh where family_id = $1", [FAM2]);
    expect(rows).toHaveLength(0);
  });
});
