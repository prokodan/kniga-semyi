// А1в: ai_cache.family_id / expires_at и функции очистки (миграция 20261209100000) — в PGlite на всех миграциях.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it } from "vitest";

let db: PGlite;
const FAM = "11111111-1111-1111-1111-111111111111";
const NOW = "2026-12-09T12:00:00Z";

const insertFamily = (id: string) => db.query("insert into families (id, name, access_token) values ($1, $2, $3)", [id, "Тест", `tok-${id}`]);
const put = (hash: string, family: string | null, expires: string | null, output: object = { ok: 1 }) =>
  db.query("insert into ai_cache (input_hash, step, provider, model, output, family_id, expires_at) values ($1, 'edit', 'gemini', 'm', $2, $3, $4)", [hash, JSON.stringify(output), family, expires]);
const hashes = async () => (await db.query<{ input_hash: string }>("select input_hash from ai_cache order by input_hash")).rows.map((r) => r.input_hash);

beforeAll(async () => {
  db = new PGlite();
  await db.exec("create schema storage; create table storage.buckets(id text primary key, name text, public boolean);");
  await db.exec("create role service_role nologin; create role anon nologin; create role authenticated nologin;");
  const dir = path.join(process.cwd(), "supabase", "migrations");
  for (const f of readdirSync(dir).filter((x) => x.endsWith(".sql")).sort()) await db.exec(readFileSync(path.join(dir, f), "utf8"));
  await insertFamily(FAM);
});

describe("ai_cache: семья и срок", () => {
  it("колонки nullable: старые записи и общие ответы без семьи остаются бессрочными", async () => {
    await db.exec("insert into ai_cache (input_hash, step, provider, model, output) values ('old', 'edit', 'gemini', 'm', '{}')");
    const { rows } = await db.query<{ family_id: string | null; expires_at: string | null }>("select family_id, expires_at from ai_cache where input_hash = 'old'");
    expect(rows[0]).toEqual({ family_id: null, expires_at: null });
  });

  it("удаление семьи удаляет её кэш каскадом; чужие и общие записи остаются", async () => {
    await put("fam-a", FAM, "2027-01-08T00:00:00Z");
    const other = "22222222-2222-2222-2222-222222222222";
    await insertFamily(other);
    await put("other-a", other, "2027-01-08T00:00:00Z");
    await db.query("delete from families where id = $1", [FAM]);
    expect(await hashes()).toEqual(["old", "other-a"]);
    await db.query("delete from families where id = $1", [other]);
    expect(await hashes()).toEqual(["old"]);
  });
});

describe("ai_cache_expired / ai_cache_drop", () => {
  it("expired отдаёт только истёкшие со сроком, по порядку срока, не больше batch; ссылки на файлы — без текстов", async () => {
    await db.exec("delete from ai_cache");
    await put("e1", null, "2026-12-01T00:00:00Z", { _file: { bucket: "illustrations", path: "f/cache/e1.png", mimeType: "image/png" }, mimeType: "image/png" });
    await put("e2", null, "2026-12-05T00:00:00Z", { text: "секрет семьи" });
    await put("fresh", null, "2027-01-01T00:00:00Z");
    await put("forever", null, null);
    const { rows } = await db.query<{ input_hash: string; bucket: string | null; path: string | null }>("select * from public.ai_cache_expired(10, $1)", [NOW]);
    expect(rows).toEqual([
      { input_hash: "e1", bucket: "illustrations", path: "f/cache/e1.png" },
      { input_hash: "e2", bucket: null, path: null },
    ]);
    expect(JSON.stringify(rows)).not.toContain("секрет");
    const one = await db.query("select * from public.ai_cache_expired(1, $1)", [NOW]);
    expect(one.rows).toHaveLength(1);
  });

  it("drop удаляет только ещё истёкшие из списка: свежую и бессрочную строку не трогает", async () => {
    const r = await db.query<{ n: number }>("select public.ai_cache_drop(array['e1','e2','fresh','forever'], $1) as n", [NOW]);
    expect(r.rows[0]!.n).toBe(2);
    expect(await hashes()).toEqual(["forever", "fresh"]);
  });

  it("execute только у service_role", async () => {
    const can = async (role: string, fn: string) => (await db.query<{ ok: boolean }>("select has_function_privilege($1, $2, 'execute') as ok", [role, fn])).rows[0]!.ok;
    for (const fn of ["public.ai_cache_expired(integer, timestamptz)", "public.ai_cache_drop(text[], timestamptz)"]) {
      expect(await can("service_role", fn)).toBe(true);
      expect(await can("anon", fn)).toBe(false);
      expect(await can("authenticated", fn)).toBe(false);
    }
  });
});
