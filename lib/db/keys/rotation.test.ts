// А4-2 (#1020): keystore под отдельной ролью keystore_app (PGlite = миграции), ротация FAMILY_KEK (перевыпуск обёрток,
// чтение файлов не ломается), ключи региона берутся только из окружения и базы региона.
import { randomBytes } from "node:crypto";
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { migratedPglite, pgliteDb } from "@/lib/db/sql/testing/pglite";
import { EncryptedObjectStore } from "../storage/encrypted";
import { MemoryObjectStore } from "../storage/memory";
import { getBytes } from "../storage/types";
import { EnvKms, FamilyKeys, MemoryKeyStore, rewrapKeys, type KeyStore } from "./index";
import { SqlKeyStore } from "./sql";

const A = "0b7c2a43-5f6e-4d1c-9a8b-7e6f5d4c3b2a";
const B = "9a1b2c3d-4e5f-4061-8a7b-8c9d0e1f2a3b";
const C = "c0ffee00-1111-4222-8333-444455556666";
const kek = () => new Uint8Array(randomBytes(32));
const same = (a: Uint8Array, b: Uint8Array) => Buffer.compare(Buffer.from(a), Buffer.from(b)) === 0;

let pg: PGlite;
beforeAll(async () => {
  pg = await migratedPglite();
}, 120_000);
afterAll(async () => {
  await pg?.close();
});

describe("keystore под ролью keystore_app (миграция 20261211130000)", () => {
  beforeEach(async () => {
    await pg.exec("delete from keystore.family_keys");
  });

  it("роль без входа; права только на keystore.family_keys; service_role / anon — без прав", async () => {
    const role = await pg.query<{ rolcanlogin: boolean }>("select rolcanlogin from pg_roles where rolname = 'keystore_app'");
    expect(role.rows[0]?.rolcanlogin).toBe(false);
    const priv = async (r: string, t: string, p: string) =>
      (await pg.query<{ ok: boolean }>(`select has_table_privilege('${r}', '${t}', '${p}') as ok`)).rows[0]?.ok;
    for (const p of ["select", "insert", "update", "delete"]) expect(await priv("keystore_app", "keystore.family_keys", p), p).toBe(true);
    expect(await priv("keystore_app", "keystore.family_keys", "truncate")).toBe(false);
    expect(await priv("keystore_app", "public.families", "select")).toBe(false);
    expect(await priv("keystore_app", "public.stories", "select")).toBe(false);
    for (const r of ["service_role", "anon", "authenticated"]) {
      const exists = (await pg.query(`select 1 from pg_roles where rolname = '${r}'`)).rows.length > 0;
      if (exists) expect(await priv(r, "keystore.family_keys", "select"), r).toBe(false);
    }
  });

  it("SqlKeyStore работает под ролью (RLS-политика роли), роль снимается после операции", async () => {
    const db = pgliteDb(pg).db;
    const keys = new FamilyKeys(new SqlKeyStore(db), new EnvKms(kek()));
    const w = await keys.forWrite(A);
    keys.clear();
    expect(same(await keys.forRead(A, 1), w.key)).toBe(true);
    // после операций соединение снова под своей ролью (не keystore_app)
    expect((await pg.query<{ u: string }>("select current_user as u")).rows[0]?.u).not.toBe("keystore_app");
    // под ролью keystore_app чужие таблицы не читаются
    await expect(pg.transaction(async (tx) => {
      await tx.query("set local role keystore_app");
      await tx.query("select id from public.families limit 1");
    })).rejects.toThrow(/permission denied/);
  });
});

function rotationSuite(name: string, make: () => Promise<KeyStore>) {
  describe(`ротация FAMILY_KEK · ${name}`, () => {
    it("dry run считает; apply перевыпускает под новый KEK; повтор — ничего (идемпотентно); файлы читаются всё время", async () => {
      const store = await make();
      const oldKek = kek();
      const before = new FamilyKeys(store, new EnvKms(oldKek, "env-1"));
      const inner = new MemoryObjectStore();
      const files = new EncryptedObjectStore(inner, { keys: before, mediaSecret: "m".repeat(48), active: true });
      const body = new Uint8Array(randomBytes(150_000));
      await files.put("audio", `${A}/st/story-1.webm`, body, { contentType: "audio/webm" });
      await before.ensure(B);
      await before.ensure(C);

      const newKek = kek();
      const kms = new EnvKms(newKek, "env-2", { "env-1": oldKek }); // переходный период: новый + прежний
      expect(await rewrapKeys(store, kms, { apply: false })).toMatchObject({ total: 3, current: 0, pending: 3, rewrapped: 0, failed: 0 });
      expect(await store.kekCounts()).toEqual({ "env-1": 3 });

      const during = new FamilyKeys(store, kms);
      const reading = new EncryptedObjectStore(inner, { keys: during, mediaSecret: "m".repeat(48), active: true });
      expect(same((await getBytes(reading, "audio", `${A}/st/story-1.webm`))!.bytes, body)).toBe(true);

      const r = await rewrapKeys(store, kms, { apply: true, limit: 2 });
      expect(r).toMatchObject({ total: 3, pending: 3, rewrapped: 3, failed: 0, next: null });
      expect(await store.kekCounts()).toEqual({ "env-2": 3 });
      expect(await rewrapKeys(store, kms, { apply: true })).toMatchObject({ total: 3, current: 3, pending: 0, rewrapped: 0 });

      // после ротации прежний KEK убран из окружения — файлы читаются новым
      const after = new FamilyKeys(store, new EnvKms(newKek, "env-2"));
      const read2 = new EncryptedObjectStore(inner, { keys: after, mediaSecret: "m".repeat(48), active: true });
      expect(same((await getBytes(read2, "audio", `${A}/st/story-1.webm`))!.bytes, body)).toBe(true);
      // старым KEK больше не открыть (утёкший KEK бесполезен для новых обёрток)
      const leaked = new FamilyKeys(store, new EnvKms(oldKek, "env-1"));
      await expect(leaked.forRead(A, 1)).rejects.toThrow();
    });

    it("прежнего KEK нет в окружении — обёртки не открываются, остаются как были (failed), ничего не портится", async () => {
      const store = await make();
      const oldKek = kek();
      await new FamilyKeys(store, new EnvKms(oldKek, "env-1")).ensure(A);
      const r = await rewrapKeys(store, new EnvKms(kek(), "env-2"), { apply: true });
      expect(r).toMatchObject({ pending: 1, rewrapped: 0, failed: 1 });
      expect(await store.kekCounts()).toEqual({ "env-1": 1 });
      const back = new FamilyKeys(store, new EnvKms(oldKek, "env-1"));
      expect((await back.forRead(A, 1)).length).toBe(32);
    });

    it("#1748: KMS вернул не ту обёртку — в keystore остаётся прежняя (failed), ключ открывается прежним KEK; повтор доделывает", async () => {
      const store = await make();
      const oldKek = kek();
      const before = new FamilyKeys(store, new EnvKms(oldKek, "env-1"));
      const was = await before.forWrite(A);
      await before.ensure(B);
      const good = new EnvKms(kek(), "env-2", { "env-1": oldKek });
      // обёртка другого ключа: открывается без ошибки, но внутри не тот DEK; и просто мусор
      for (const spoil of [async (aad: string) => good.wrap(new Uint8Array(randomBytes(32)), aad), async () => new Uint8Array(randomBytes(60))]) {
        const bad = Object.assign(Object.create(good), { wrap: (dek: Uint8Array, aad: string) => (aad.includes(A) ? spoil(aad) : good.wrap(dek, aad)) }) as EnvKms;
        const r = await rewrapKeys(store, bad, { apply: true });
        expect(r.failed).toBe(1);
        expect((await store.current(A))!.kekId).toBe("env-1");
      }
      expect(same(await new FamilyKeys(store, new EnvKms(oldKek, "env-1")).forRead(A, 1), was.key)).toBe(true);
      expect(await rewrapKeys(store, good, { apply: true })).toMatchObject({ rewrapped: 1, failed: 0 });
      expect(same(await new FamilyKeys(store, good).forRead(A, 1), was.key)).toBe(true);
    });

    it("порция по времени — курсор, продолжение доделывает", async () => {
      const store = await make();
      const oldKek = kek();
      const k = new FamilyKeys(store, new EnvKms(oldKek, "env-1"));
      for (const f of [A, B, C]) await k.ensure(f);
      const kms = new EnvKms(kek(), "env-2", { "env-1": oldKek });
      let t = 0;
      const first = await rewrapKeys(store, kms, { apply: true, deadline: 15, now: () => (t += 10) });
      expect(first.rewrapped).toBe(2);
      expect(first.next).not.toBeNull();
      const rest = await rewrapKeys(store, kms, { apply: true, after: first.next });
      expect(rest.rewrapped).toBe(1);
      expect(await store.kekCounts()).toEqual({ "env-2": 3 });
    });
  });
}

rotationSuite("память", async () => new MemoryKeyStore());
rotationSuite("Kysely (PGlite, роль keystore_app)", async () => {
  await pg.exec("delete from keystore.family_keys");
  return new SqlKeyStore(pgliteDb(pg).db);
});

describe("регион: ключи семьи — только из окружения и базы её региона", () => {
  const EU = { FAMILY_KEK: "a".repeat(64), DATABASE_URL: "postgres://u:p@eu.example:6543/postgres" };
  const KZ = { KZ1_FAMILY_KEK: "b".repeat(64), KZ1_DATABASE_URL: "postgres://u:p@kz.example:6543/postgres" };

  it("kz1 без своих переменных — ключей нет (не берёт keystore и KEK eu); со своими — отдельный сервис; неизвестный регион — ошибка", async () => {
    const { familyKeysFor, keyEnvNames, keystoreFor } = await import("./server");
    expect(keyEnvNames("kz1")).toMatchObject({ kek: "KZ1_FAMILY_KEK", db: "KZ1_DATABASE_URL", prev: "KZ1_FAMILY_KEK_PREV" });
    expect(keyEnvNames("eu")).toMatchObject({ kek: "FAMILY_KEK", db: "DATABASE_URL" });
    expect(familyKeysFor("kz1", EU)).toBeNull();
    const eu = familyKeysFor("eu", EU);
    const kz = familyKeysFor("kz1", { ...EU, ...KZ });
    expect(eu).not.toBeNull();
    expect(kz).not.toBeNull();
    expect(kz).not.toBe(eu);
    // KEK региона — свой: id и ключ из KZ1_*
    expect(keystoreFor("kz1", { ...EU, ...KZ, KZ1_FAMILY_KEK_ID: "kz-1" })?.kms.kekId).toBe("kz-1");
    expect(keystoreFor("eu", { ...EU, ...KZ, KZ1_FAMILY_KEK_ID: "kz-1" })?.kms.kekId).toBe("env-1");
    expect(() => familyKeysFor("mars", EU)).toThrow(/неизвестный регион/);
  });
});

describe("ключ при создании семьи", () => {
  it("шифрование файлов не включено — ничего не делаем; создание семьи не падает", async () => {
    const { ensureFamilyKeyOnCreate } = await import("./server");
    expect(await ensureFamilyKeyOnCreate(A, null)).toBe("off");
    expect(await ensureFamilyKeyOnCreate(A, "kz1")).toBe("off"); // без regions_v1 — eu, а там не настроено
  });

  it("FamilyKeys.ensure создаёт ключ v1 один раз (повтор — тот же)", async () => {
    const store = new MemoryKeyStore();
    const keys = new FamilyKeys(store, new EnvKms(kek()));
    expect(await keys.ensure(A)).toBe(1);
    const w = await store.current(A);
    expect(await keys.ensure(A)).toBe(1);
    expect(same((await store.current(A))!.wrappedDek, w!.wrappedDek)).toBe(true);
  });
});

describe("#1748: новый ключ, обёртка которого не открывается, в keystore не попадает", () => {
  it("создание и ротация ключа с испорченной обёрткой — ошибка, строки нет, прежний ключ действует", async () => {
    const good = new EnvKms(kek());
    let broken = true;
    const kms = Object.assign(Object.create(good), {
      wrap: async (dek: Uint8Array, aad: string) => (broken ? good.wrap(new Uint8Array(randomBytes(32)), aad) : good.wrap(dek, aad)),
    }) as EnvKms;
    const store = new MemoryKeyStore();
    await expect(new FamilyKeys(store, kms).ensure(A)).rejects.toThrow();
    expect(await store.current(A)).toBeNull();
    broken = false;
    expect(await new FamilyKeys(store, kms).ensure(A)).toBe(1);
    broken = true;
    await expect(new FamilyKeys(store, kms).rotate(A)).rejects.toThrow();
    expect((await store.current(A))!.keyVersion).toBe(1);
  });
});
