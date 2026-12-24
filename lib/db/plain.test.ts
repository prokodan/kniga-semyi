// С2: сайт без Supabase — обычный Postgres и S3. Заглушка supabase-js не молчит, порты получают Kysely; вопросы родных — PGlite.
import type { PGlite } from "@electric-sql/pglite";
import type { SupabaseClient } from "@supabase/supabase-js";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { isDatabaseConfigured, isPlainPostgres } from "@/lib/env";
import { isPlainRegion, missingRegionEnv, regionInfo } from "@/lib/regions/registry";
import { KinTableMissing } from "./kin/store";
import { SqlKinStore } from "./kin/sql";
import { PLAIN_ERROR, plainClient, plainRegion, plainSql } from "./plain";
import type { Db } from "./sql/core";
import { migratedPglite, pgliteDb } from "./sql/testing/pglite";

const kz1 = regionInfo("kz1")!;
const H = "a".repeat(64);

describe("когда сайт считается «без Supabase»", () => {
  afterEach(() => vi.unstubAllEnvs());
  const env = (e: Record<string, string>) => {
    for (const k of ["NEXT_PUBLIC_SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY", "DATABASE_URL", "STORAGE_DRIVER"]) vi.stubEnv(k, e[k] ?? "");
  };
  const pg = { DATABASE_URL: "postgres://u:p@127.0.0.1/x", STORAGE_DRIVER: "s3" };
  const sb = { NEXT_PUBLIC_SUPABASE_URL: "https://x.supabase.co", SUPABASE_SERVICE_ROLE_KEY: "k" };

  it("только DATABASE_URL + S3 и без Supabase; без S3 или с Supabase — прежний режим", () => {
    env(pg);
    expect([isPlainPostgres(), isDatabaseConfigured()]).toEqual([true, true]);
    env({ DATABASE_URL: pg.DATABASE_URL });
    expect([isPlainPostgres(), isDatabaseConfigured()]).toEqual([false, false]);
    env({ ...pg, ...sb });
    expect([isPlainPostgres(), isDatabaseConfigured()]).toEqual([false, true]);
  });

  it("регион: те же условия по переменным с приставкой; чужие (eu) не считаются", () => {
    const own = { KZ1_DATABASE_URL: pg.DATABASE_URL, KZ1_STORAGE_DRIVER: "s3" };
    expect(isPlainRegion(kz1, own)).toBe(true);
    expect(missingRegionEnv(kz1, own)).toEqual([]);
    expect(isPlainRegion(kz1, pg)).toBe(false);
    expect(isPlainRegion(kz1, { KZ1_DATABASE_URL: pg.DATABASE_URL })).toBe(false);
    expect(isPlainRegion(kz1, { ...own, KZ1_SUPABASE_URL: "https://x", KZ1_SUPABASE_SERVICE_ROLE_KEY: "k" })).toBe(false);
  });
});

describe("заглушка клиента", () => {
  it("вызов supabase-js — понятная ошибка с регионом; await и JSON её не роняют", async () => {
    const c = plainClient("kz1", async () => null as unknown as Db);
    expect(() => c.from("families")).toThrow(`${PLAIN_ERROR} (регион kz1, вызов .from)`);
    expect(() => c.storage).toThrow(PLAIN_ERROR);
    expect(await Promise.resolve(c)).toBe(c);
    expect(plainRegion(c)).toBe("kz1");
  });

  it("порт с клиентом-параметром: заглушка — Kysely её региона, настоящий клиент — null (прежний путь)", async () => {
    const db = {} as Db;
    expect(await plainSql(plainClient("kz1", async () => db))).toBe(db);
    const real = { from: () => null } as unknown as SupabaseClient;
    expect([plainRegion(real), await plainSql(real), plainRegion(null)]).toEqual([null, null, null]);
  });
});

describe("вопросы родных на Kysely (SqlKinStore)", () => {
  let pg: PGlite;
  let db: Db;
  let family = "";
  let teller = "";
  beforeAll(async () => {
    pg = await migratedPglite();
    ({ db } = pgliteDb(pg));
    family = (await db.insertInto("families").values({ name: "Т" }).returning("id").executeTakeFirstOrThrow()).id;
    teller = (await db.insertInto("storytellers").values({ family_id: family, name: "Рассказчик-тест" }).returning("id").executeTakeFirstOrThrow()).id;
  }, 120_000);
  afterAll(() => pg.close());

  it("ссылка: найти по хэшу, отозвать один раз", async () => {
    const s = new SqlKinStore(db);
    await s.insertLink({ id: "11111111-1111-4111-8111-111111111111", family_id: family, token_hash: H, scope: "ask" });
    expect(await s.linkByHash(H)).toMatchObject({ family_id: family, scope: "ask", revoked_at: null });
    expect(await s.linkByHash("0".repeat(64))).toBeNull();
    expect(await s.activeLinks(family, "ask")).toHaveLength(1);
    const at = new Date().toISOString();
    expect(await s.revokeLinks(family, "ask", at)).toBe(1);
    expect(await s.revokeLinks(family, "ask", at)).toBe(0);
    expect(await s.activeLinks(family, "ask")).toEqual([]);
  });

  it("вопрос: статус и отметка — только своей семье; снятый получает время, возвращённый — теряет", async () => {
    const s = new SqlKinStore(db);
    const id = "22222222-2222-4222-8222-222222222222";
    await s.insertQuestion({ id, family_id: family, storyteller_id: teller, question_enc: "q", asker_enc: "a", asker_age: null, lang: "ru", verdict: "ok" });
    const at = "2026-12-22T00:00:00.000Z";
    expect(await s.setStatus("33333333-3333-4333-8333-333333333333", id, "removed", at)).toBe(false);
    expect(await s.setStatus(family, id, "removed", at)).toBe(true);
    expect((await s.questions(family))[0]).toMatchObject({ id, status: "removed" });
    expect((await s.questions(family))[0]!.removed_at).not.toBeNull();
    expect(await s.setStatus(family, id, "active", at)).toBe(true);
    expect((await s.questions(family))[0]!.removed_at).toBeNull();
  });

  it("таблицы нет — KinTableMissing, а не текст базы", async () => {
    await pg.query("alter table public.kin_links rename to kin_links_off");
    await expect(new SqlKinStore(db).linkByHash("h")).rejects.toBeInstanceOf(KinTableMissing);
    await pg.query("alter table public.kin_links_off rename to kin_links");
  });
});
