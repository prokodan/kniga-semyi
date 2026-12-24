// Р3а: контрактный тест порта скрепок — память = Kysely (PGlite, все миграции), плюс ограничения таблицы person_links.
import { randomUUID } from "node:crypto";
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import type { Db } from "@/lib/db/sql/core";
import { migratedPglite, pgliteDb } from "@/lib/db/sql/testing/pglite";
import { SqlLinkStore } from "./sql";
import { MemoryLinkStore, pairOf, type BookPerson, type LinkStore } from "./store";

vi.mock("server-only", () => ({}));

let pg: PGlite;
let db: Db;
beforeAll(async () => {
  pg = await migratedPglite();
  ({ db } = pgliteDb(pg));
}, 60_000);
afterAll(async () => {
  await pg.close();
});

/** Книга с одним человеком в базе */
async function sqlPerson(familyId?: string): Promise<BookPerson> {
  const family = familyId ?? (await db.insertInto("families").values({ name: "Семья Т." }).returning("id").executeTakeFirstOrThrow()).id;
  const p = await db.insertInto("family_entities").values({ family_id: family, kind: "person", name_ru: `Человек ${randomUUID()}` }).returning("id").executeTakeFirstOrThrow();
  return { familyId: family, personId: p.id };
}
const memPerson = async (familyId = randomUUID() as string): Promise<BookPerson> => ({ familyId, personId: randomUUID() });
const brief = (rows: Awaited<ReturnType<LinkStore["among"]>>) => rows.map((r) => [r.person_a, r.person_b, r.origin, r.state]);

describe.each([
  ["память", () => new MemoryLinkStore() as LinkStore, memPerson],
  ["Kysely (PGlite)", () => new SqlLinkStore(db) as LinkStore, sqlPerson],
])("LinkStore: %s", (_name, make, person) => {
  it("автосвязь пишется один раз, порядок пары не важен; читаются только скрепки, где обе книги свои", async () => {
    const s = make();
    const [a, b, c] = [await person(), await person(), await person()];
    expect(await s.addAuto(a, b, null)).toBe(true);
    expect(await s.addAuto(b, a, null)).toBe(false);
    expect(await s.addAuto(b, c, null)).toBe(true);
    const ab = pairOf(a, b)!;
    expect(brief(await s.among([a.familyId, b.familyId]))).toEqual([[ab.person_a, ab.person_b, "auto", "active"]]);
    expect(await s.among([a.familyId])).toEqual([]);
    expect(await s.among([])).toEqual([]);
    expect(await s.among([a.familyId, b.familyId, c.familyId])).toHaveLength(2);
  });

  it("отказ автоматика не оживляет, владелец — может", async () => {
    const s = make();
    const [a, b] = [await person(), await person()];
    const families = [a.familyId, b.familyId];
    await s.decide(b, a, "rejected", null); // «Нет, разные» — скрепки ещё не было
    expect(await s.addAuto(a, b, null)).toBe(false);
    expect((await s.among(families)).map((r) => r.state)).toEqual(["rejected"]);
    await s.decide(a, b, "active", null);
    await s.decide(a, b, "active", null);
    expect((await s.among(families)).map((r) => [r.origin, r.state])).toEqual([["manual", "active"]]);
    await s.decide(a, b, "rejected", null); // «Разъединить»
    expect(await s.addAuto(b, a, null)).toBe(false);
    expect((await s.among(families)).map((r) => r.state)).toEqual(["rejected"]);
  });

  it("люди одной книги и человек сам с собой — не скрепка", async () => {
    const s = make();
    const a = await person();
    const b = await person(a.familyId);
    expect(await s.addAuto(a, b, null)).toBe(false);
    await s.decide(a, b, "active", null);
    await s.decide(a, a, "active", null);
    expect(await s.among([a.familyId])).toEqual([]);
  });

  it("Р3б: «показывать рассказчику древо семьи» — выключено, пока владелец не включил; у каждой книги своё", async () => {
    const s = make();
    const [a, b] = [await person(), await person()];
    const owner = randomUUID();
    expect(await s.narratorTreeBy(a.familyId)).toBeNull();
    expect(await s.setNarratorTree(a.familyId, owner)).toBe(true);
    expect(await s.narratorTreeBy(a.familyId)).toBe(owner);
    expect(await s.narratorTreeBy(b.familyId)).toBeNull();
    expect(await s.setNarratorTree(a.familyId, null)).toBe(true);
    expect(await s.narratorTreeBy(a.familyId)).toBeNull();
  });
});

describe("person_links: таблица", () => {
  it("чужой слой, неверный порядок пары и одна книга с двух сторон не записываются", async () => {
    const [a, b] = [await sqlPerson(), await sqlPerson()];
    const p = pairOf(a, b)!;
    const put = (v: Partial<typeof p> & { scope?: string; state?: string; origin?: string }) => db.insertInto("person_links").values({ ...p, origin: "auto", ...v }).execute();
    await expect(put({ scope: "other" })).rejects.toThrow();
    await expect(put({ state: "paused" })).rejects.toThrow();
    await expect(put({ origin: "ai" })).rejects.toThrow();
    await expect(put({ family_a: p.family_b, person_a: p.person_b, family_b: p.family_a, person_b: p.person_a })).rejects.toThrow();
    await expect(put({ family_b: p.family_a })).rejects.toThrow();
    await put({});
  });

  it("удалили книгу или человека — скрепка уходит; удалили аккаунт — скрепка остаётся без автора", async () => {
    const s = new SqlLinkStore(db);
    const [a, b, c] = [await sqlPerson(), await sqlPerson(), await sqlPerson()];
    const all = [a, b, c].map((x) => x.familyId);
    const me = await db.insertInto("accounts").values({ email_hmac: "c".repeat(64), email_enc: "v1.1.x.y" }).returning("id").executeTakeFirstOrThrow();
    await s.addAuto(a, b, me.id);
    await s.addAuto(b, c, me.id);
    await s.addAuto(a, c, me.id);
    await db.deleteFrom("accounts").where("id", "=", me.id).execute();
    expect(await s.among(all)).toHaveLength(3);
    await db.deleteFrom("family_entities").where("id", "=", a.personId).execute();
    expect(await s.among(all)).toHaveLength(1);
    await db.deleteFrom("families").where("id", "=", c.familyId).execute();
    expect(await s.among(all)).toEqual([]);
  });

  it("Р3б: у существующих книг переключатель выключен; книги нет — false", async () => {
    const s = new SqlLinkStore(db);
    const { rows } = await pg.query<{ n: number }>("select count(*)::int as n from public.families where narrator_tree_by is not null");
    expect(rows[0]!.n).toBe(0);
    expect(await s.setNarratorTree(randomUUID(), randomUUID())).toBe(false);
  });

  it("права: только сервер — RLS включён, политик нет", async () => {
    const r = await pg.query<{ rls: boolean; policies: number }>(
      "select relrowsecurity as rls, (select count(*)::int from pg_policies where tablename = 'person_links') as policies from pg_class where oid = 'public.person_links'::regclass",
    );
    expect(r.rows[0]).toEqual({ rls: true, policies: 0 });
  });
});
