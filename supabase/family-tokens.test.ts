// А1б: миграция family_tokens (20261209200000) в PGlite на всех миграциях + тест-сторож переноса на фикстуре:
// после шагов hash и null (scripts/family-tokens.plan.ts) открытого токена в базе нет, а каждая старая ссылка находится по хэшу.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it } from "vitest";
import { hashToken, newToken } from "@/lib/db/token-core";
import { planHashes, planNull, type FamilyTokenRow, type HashRow } from "@/scripts/family-tokens.plan";

let db: PGlite;
const PEPPER = "pglite-pepper-0123456789abcdef-0123456";
const uuid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;

beforeAll(async () => {
  db = new PGlite();
  await db.exec("create schema storage; create table storage.buckets(id text primary key, name text, public boolean);");
  await db.exec("create role service_role nologin; create role anon nologin; create role authenticated nologin;");
  const dir = path.join(process.cwd(), "supabase", "migrations");
  for (const f of readdirSync(dir).filter((x) => x.endsWith(".sql")).sort()) await db.exec(readFileSync(path.join(dir, f), "utf8"));
});

const families = async () => (await db.query<FamilyTokenRow>("select id, access_token from families where access_token is not null")).rows;
const hashes = async () => (await db.query<HashRow>("select family_id, token_hash, revoked_at from family_tokens")).rows;

describe("миграция family_tokens", () => {
  it("RLS включён, у service_role есть права, у anon — нет", async () => {
    const { rows } = await db.query<{ rls: boolean }>("select relrowsecurity as rls from pg_class where relname = 'family_tokens'");
    expect(rows[0]?.rls).toBe(true);
    const grants = await db.query<{ ok: boolean; anon: boolean }>(
      "select has_table_privilege('service_role', 'public.family_tokens', 'select,insert,update,delete') as ok, has_table_privilege('anon', 'public.family_tokens', 'select') as anon",
    );
    expect(grants.rows[0]).toEqual({ ok: true, anon: false });
  });

  it("хэш уникален, формат проверяется; удаление семьи удаляет её ссылки; access_token теперь может быть null", async () => {
    await db.query("insert into families (id, name, access_token) values ($1, 'А', null)", [uuid(1)]);
    const h = hashToken(newToken(), PEPPER);
    await db.query("insert into family_tokens (family_id, token_hash) values ($1, $2)", [uuid(1), h]);
    await expect(db.query("insert into family_tokens (family_id, token_hash) values ($1, $2)", [uuid(1), h])).rejects.toThrow();
    await expect(db.query("insert into family_tokens (family_id, token_hash) values ($1, 'not-a-hash')", [uuid(1)])).rejects.toThrow();
    const kind = await db.query<{ kind: string }>("select kind from family_tokens where token_hash = $1", [h]);
    expect(kind.rows[0]?.kind).toBe("family");
    await db.query("delete from families where id = $1", [uuid(1)]);
    expect((await db.query("select 1 from family_tokens where token_hash = $1", [h])).rows).toHaveLength(0);
  });

  it("default access_token остаётся (код до А1б при откате выкладки создаст семью с рабочей ссылкой)", async () => {
    await db.query("insert into families (id, name) values ($1, 'Откат')", [uuid(2)]);
    const { rows } = await db.query<{ access_token: string | null }>("select access_token from families where id = $1", [uuid(2)]);
    expect(rows[0]?.access_token).toMatch(/^[0-9a-f]{64}$/);
    await db.query("delete from families where id = $1", [uuid(2)]);
  });
});

describe("тест-сторож переноса: после hash → null открытого токена в базе нет", () => {
  it("фикстура: 5 семей со старыми токенами (одна уже открывалась по хэшу) → все ссылки по хэшу, access_token = null", async () => {
    const old = new Map<string, string>();
    for (let i = 10; i < 15; i++) {
      const t = i === 14 ? `tok-e2e-${i}` : newToken(); // не hex — тоже переносится (семьи, вставленные тестами)
      old.set(uuid(i), t);
      await db.query("insert into families (id, name, access_token) values ($1, $2, $3)", [uuid(i), `Семья ${i}`, t]);
    }
    await db.query("insert into family_tokens (family_id, token_hash) values ($1, $2)", [uuid(10), hashToken(old.get(uuid(10))!, PEPPER)]);

    // шаг null до шага hash — обнулять нечего, кроме уже перенесённой
    expect(planNull(await families(), await hashes(), PEPPER).ready).toEqual([uuid(10)]);

    // шаг hash
    const hp = planHashes(await families(), await hashes(), PEPPER);
    expect(hp).toMatchObject({ withToken: 5, already: 1, conflicts: [] });
    for (const r of hp.inserts) await db.query("insert into family_tokens (family_id, token_hash, kind) values ($1, $2, $3) on conflict (token_hash) do nothing", [r.family_id, r.token_hash, r.kind]);
    expect(planHashes(await families(), await hashes(), PEPPER).inserts).toHaveLength(0); // повтор ничего не пишет

    // шаг null
    const np = planNull(await families(), await hashes(), PEPPER);
    expect(np.notMigrated).toEqual([]);
    await db.query(`update families set access_token = null where id = any($1::uuid[])`, [np.ready]);

    // сторож: ни открытого токена в families, ни токена внутри family_tokens
    expect((await db.query("select id from families where access_token is not null")).rows).toHaveLength(0);
    const dump = JSON.stringify((await db.query("select * from family_tokens")).rows);
    for (const t of old.values()) expect(dump).not.toContain(t);
    // каждая старая ссылка находится по хэшу (как lib/db/tokens.ts resolve)
    for (const [id, t] of old) {
      const { rows } = await db.query<{ family_id: string }>("select family_id from family_tokens where token_hash = $1 and revoked_at is null", [hashToken(t, PEPPER)]);
      expect(rows[0]?.family_id).toBe(id);
    }
  });

  it("хэш, отозванный или записанный за другой семьёй, — конфликт: не перезаписываем и не обнуляем", async () => {
    const t = newToken();
    await db.query("insert into families (id, name, access_token) values ($1, 'К', $2)", [uuid(20), t]);
    await db.query("insert into family_tokens (family_id, token_hash, revoked_at) values ($1, $2, now())", [uuid(20), hashToken(t, PEPPER)]);
    const fam = (await families()).filter((f) => f.id === uuid(20));
    expect(planHashes(fam, await hashes(), PEPPER)).toMatchObject({ already: 0, conflicts: [uuid(20)], inserts: [] });
    expect(planNull(fam, await hashes(), PEPPER)).toMatchObject({ ready: [], notMigrated: [uuid(20)] });
  });
});
