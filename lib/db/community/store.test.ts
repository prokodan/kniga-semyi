// Л3 (#1185): контракт хранилища приглашений центра и обратной связи — память и Kysely (PGlite с миграциями).
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { MemoryCommunityStore, type CommunityStore } from "@/lib/community/store";
import type { Db } from "@/lib/db/sql/core";
import { migratedPglite, pgliteDb } from "@/lib/db/sql/testing/pglite";
import { SqlCommunityStore } from "./sql";

let pg: PGlite;
let db: Db;

beforeAll(async () => {
  pg = await migratedPglite();
  ({ db } = pgliteDb(pg));
}, 60_000);
afterAll(async () => {
  await pg.close();
});

async function family(): Promise<string> {
  const id = crypto.randomUUID();
  await db.insertInto("families").values({ id, name: "Тест" }).execute();
  return id;
}

const stores: [string, () => CommunityStore][] = [
  ["память", () => new MemoryCommunityStore()],
  ["Kysely", () => new SqlCommunityStore(db)],
];

describe.each(stores)("Л3: хранилище community — %s", (_name, make) => {
  it("книга по ссылке центра: связь одна, повтор без ошибки, счётчик по центру", async () => {
    const s = make();
    const a = await family();
    const b = await family();
    const before = await s.orgBooks("akcc", new Date(Date.now() - 86_400_000));
    await s.linkOrg(a, "akcc");
    await s.linkOrg(a, "akcc");
    await s.linkOrg(b, "akcc");
    expect(await s.orgOf(a)).toBe("akcc");
    expect(await s.orgOf(crypto.randomUUID())).toBeNull();
    const after = await s.orgBooks("akcc", new Date(Date.now() - 86_400_000));
    expect(after.total - before.total).toBe(2);
    expect(after.today - before.today).toBe(2);
    expect((await s.orgBooks("akcc", new Date(Date.now() + 60_000))).today).toBe(0);
    expect((await s.orgBooks("other", new Date(0))).total).toBe(0);
  });

  it("feedback: строка с 8 знаками id, новые сверху", async () => {
    const s = make();
    const first = await s.addFeedback({ familyShort: "a1b2c3d4", page: "book", kind: "open", message: "", device: "iPhone · iOS 17 · Safari 17" });
    await new Promise((r) => setTimeout(r, 5));
    const second = await s.addFeedback({ familyShort: null, page: "record", kind: "other", message: "не нажимается", device: "Android 14 · Chrome 120" });
    expect(first.id).toMatch(/^[0-9a-f-]{36}$/);
    const list = await s.listFeedback(10);
    expect(list[0]!.id).toBe(second.id);
    expect(list.map((r) => r.id)).toContain(first.id);
    expect(list.find((r) => r.id === first.id)).toMatchObject({ family_short: "a1b2c3d4", page: "book", kind: "open", message: "" });
  });
});

describe("Л3: миграция org_families / feedback", () => {
  it("права service_role и RLS у обеих таблиц; удаление семьи удаляет связь с центром", async () => {
    for (const t of ["org_families", "feedback"]) {
      const r = await pg.query<{ ok: boolean; rls: boolean }>(
        `select has_table_privilege('service_role', 'public.${t}', 'select,insert,update,delete') as ok, relrowsecurity as rls from pg_class where relname = '${t}'`,
      );
      expect(r.rows[0], t).toEqual({ ok: true, rls: true });
    }
    const id = await family();
    await new SqlCommunityStore(db).linkOrg(id, "akcc");
    await db.deleteFrom("families").where("id", "=", id).execute();
    expect(await new SqlCommunityStore(db).orgOf(id)).toBeNull();
  });

  it("feedback: чужая страница, вид и не-короткий id не принимаются базой", async () => {
    const s = new SqlCommunityStore(db);
    await expect(s.addFeedback({ familyShort: "a1b2c3d4-0000", page: "book", kind: "open", message: "", device: "" })).rejects.toThrow();
    // @ts-expect-error — неизвестная страница
    await expect(s.addFeedback({ familyShort: null, page: "admin", kind: "open", message: "", device: "" })).rejects.toThrow();
  });
});
