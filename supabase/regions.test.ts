// А2г: миграция регионов (20261210120000) в PGlite на всех миграциях — seed, default data_region, проверки формата, права.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it } from "vitest";
import { GATE_REGION_OPTIONS } from "@/lib/family-region";

let db: PGlite;
const uuid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const MIGRATION = "20261210120000_regions.sql";

beforeAll(async () => {
  db = new PGlite();
  await db.exec("create schema storage; create table storage.buckets(id text primary key, name text, public boolean);");
  await db.exec("create role service_role nologin; create role anon nologin; create role authenticated nologin;");
  const dir = path.join(process.cwd(), "supabase", "migrations");
  const files = readdirSync(dir).filter((x) => x.endsWith(".sql")).sort();
  // семья, созданная ДО миграции регионов, должна получить eu
  for (const f of files) {
    if (f === MIGRATION) await db.query("insert into families (id, name) values ($1, 'До регионов')", [uuid(1)]);
    await db.exec(readFileSync(path.join(dir, f), "utf8"));
  }
});

describe("миграция регионов", () => {
  it("seed: все страны /start и ZZ → eu", async () => {
    const { rows } = await db.query<{ country: string; region_id: string }>("select country, region_id from region_defaults order by country");
    expect(rows.map((r) => r.country).sort()).toEqual(GATE_REGION_OPTIONS.map((o) => o.id).sort());
    expect(new Set(rows.map((r) => r.region_id))).toEqual(new Set(["eu"]));
  });

  it("существующая и новая семья — data_region eu; формат проверяется", async () => {
    const old = await db.query<{ data_region: string }>("select data_region from families where id = $1", [uuid(1)]);
    expect(old.rows[0]?.data_region).toBe("eu");
    await db.query("insert into families (id, name) values ($1, 'Новая')", [uuid(2)]);
    const fresh = await db.query<{ data_region: string }>("select data_region from families where id = $1", [uuid(2)]);
    expect(fresh.rows[0]?.data_region).toBe("eu");
    await db.query("insert into families (id, name, data_region) values ($1, 'kz', 'kz1')", [uuid(3)]);
    await expect(db.query("insert into families (id, name, data_region) values ($1, 'x', 'KZ 1')", [uuid(4)])).rejects.toThrow();
    await expect(db.query("insert into families (id, name, data_region) values ($1, 'x', null)", [uuid(5)])).rejects.toThrow();
    await expect(db.query("insert into region_defaults (country, region_id) values ('kz', 'eu')")).rejects.toThrow();
  });

  it("RLS включён, у service_role есть права, у anon — нет", async () => {
    const { rows } = await db.query<{ rls: boolean }>("select relrowsecurity as rls from pg_class where relname = 'region_defaults'");
    expect(rows[0]?.rls).toBe(true);
    const grants = await db.query<{ ok: boolean; anon: boolean }>(
      "select has_table_privilege('service_role', 'public.region_defaults', 'select,insert,update,delete') as ok, has_table_privilege('anon', 'public.region_defaults', 'select') as anon",
    );
    expect(grants.rows[0]).toEqual({ ok: true, anon: false });
  });

  it("С1: country_gate_daily — только день, страна и число; RLS и права как у остальных", async () => {
    const cols = await db.query<{ column_name: string }>("select column_name from information_schema.columns where table_name = 'country_gate_daily' order by 1");
    expect(cols.rows.map((c) => c.column_name)).toEqual(["country", "day", "shown"]);
    const { rows } = await db.query<{ rls: boolean }>("select relrowsecurity as rls from pg_class where relname = 'country_gate_daily'");
    expect(rows[0]?.rls).toBe(true);
    const grants = await db.query<{ ok: boolean; anon: boolean }>(
      "select has_table_privilege('service_role', 'public.country_gate_daily', 'select,insert,update') as ok, has_table_privilege('anon', 'public.country_gate_daily', 'select') as anon",
    );
    expect(grants.rows[0]).toEqual({ ok: true, anon: false });
    await expect(db.query("insert into country_gate_daily (day, country) values ('2026-12-22', 'Россия')")).rejects.toThrow();
  });

  it("повторный прогон миграции ничего не ломает", async () => {
    await db.exec(readFileSync(path.join(process.cwd(), "supabase", "migrations", MIGRATION), "utf8"));
    const { rows } = await db.query<{ n: number }>("select count(*)::int as n from region_defaults");
    expect(rows[0]?.n).toBe(GATE_REGION_OPTIONS.length);
  });
});
