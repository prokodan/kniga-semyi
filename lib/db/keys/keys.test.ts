// А4-1: ключи семей — KEK оборачивает DEK, keystore на Kysely (PGlite = миграции), кэш 5 минут с обнулением, уничтожение.
import { randomBytes } from "node:crypto";
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { migratedPglite, pgliteDb } from "@/lib/db/sql/testing/pglite";
import { dekAad, EnvKms, FamilyKeyError, FamilyKeys, MemoryKeyStore, type KeyStore } from "./index";
import { SqlKeyStore } from "./sql";

const A = "0b7c2a43-5f6e-4d1c-9a8b-7e6f5d4c3b2a";
const B = "9a1b2c3d-4e5f-4061-8a7b-8c9d0e1f2a3b";
const kek = () => new Uint8Array(randomBytes(32));

describe("EnvKms", () => {
  it("обёртка открывается своим KEK и своей семьёй; чужой AAD / KEK — ошибка", async () => {
    const kms = new EnvKms(kek(), "k1");
    const dek = new Uint8Array(randomBytes(32));
    const w = await kms.wrap(dek, dekAad(A, 1));
    expect(w.length).toBe(60);
    expect(Buffer.from(w).includes(Buffer.from(dek))).toBe(false);
    expect(Buffer.compare(Buffer.from(await kms.unwrap(w, "k1", dekAad(A, 1))), Buffer.from(dek))).toBe(0);
    await expect(kms.unwrap(w, "k1", dekAad(B, 1))).rejects.toThrow();
    await expect(kms.unwrap(w, "k1", dekAad(A, 2))).rejects.toThrow();
    await expect(new EnvKms(kek(), "k1").unwrap(w, "k1", dekAad(A, 1))).rejects.toThrow();
    await expect(kms.unwrap(w, "k0", dekAad(A, 1))).rejects.toThrow(/нет KEK/);
  });

  it("ротация KEK: новый KEK + прежний под своим id — старые обёртки открываются", async () => {
    const old = kek();
    const w = await new EnvKms(old, "k1").wrap(new Uint8Array(32).fill(7), dekAad(A, 1));
    const kms = new EnvKms(kek(), "k2", { k1: old });
    expect((await kms.unwrap(w, "k1", dekAad(A, 1)))[0]).toBe(7);
    expect(kms.kekId).toBe("k2");
  });
});

function familyKeysSuite(name: string, make: () => Promise<KeyStore>) {
  describe(`FamilyKeys · ${name}`, () => {
    it("первая запись создаёт ключ v1; дальше тот же; у семей ключи разные; в keystore только обёртка", async () => {
      const store = await make();
      const keys = new FamilyKeys(store, new EnvKms(kek()));
      const a1 = await keys.forWrite(A);
      const a2 = await keys.forWrite(A.toUpperCase());
      const b1 = await keys.forWrite(B);
      expect(a1.version).toBe(1);
      expect(Buffer.compare(Buffer.from(a1.key), Buffer.from(a2.key))).toBe(0);
      expect(Buffer.compare(Buffer.from(a1.key), Buffer.from(b1.key))).not.toBe(0);
      expect(Buffer.compare(Buffer.from(await keys.forRead(A, 1)), Buffer.from(a1.key))).toBe(0);
      const row = await store.current(A);
      expect(row?.wrappedDek.length).toBe(60);
      expect(Buffer.from(row!.wrappedDek).includes(Buffer.from(a1.key))).toBe(false);
    });

    it("второй процесс (свой кэш) читает тот же ключ; гонка создания — выигрывает первый", async () => {
      const store = await make();
      const kms = new EnvKms(kek());
      const [x, y] = await Promise.all([new FamilyKeys(store, kms).forWrite(A), new FamilyKeys(store, kms).forWrite(A)]);
      expect(Buffer.compare(Buffer.from(x.key), Buffer.from(y.key))).toBe(0);
    });

    it("уничтожение: ключа нет ни в keystore, ни в кэше — чтение «missing»; запись создаёт новый ключ", async () => {
      const store = await make();
      const keys = new FamilyKeys(store, new EnvKms(kek()));
      const old = await keys.forWrite(A);
      await keys.forWrite(B);
      expect(await keys.destroy(A)).toBe(1);
      await expect(keys.forRead(A, 1)).rejects.toBeInstanceOf(FamilyKeyError);
      await expect(keys.forRead(A, 1)).rejects.toMatchObject({ code: "missing" });
      expect(await store.current(B)).not.toBeNull(); // чужая семья не задета
      const fresh = await keys.forWrite(A);
      expect(Buffer.compare(Buffer.from(fresh.key), Buffer.from(old.key))).not.toBe(0);
    });
  });
}

familyKeysSuite("память", async () => new MemoryKeyStore());

let pg: PGlite;
beforeAll(async () => {
  pg = await migratedPglite();
}, 60_000);
afterAll(async () => {
  await pg?.close();
});
familyKeysSuite("Kysely на PGlite (keystore.family_keys)", async () => {
  await pg.exec("delete from keystore.family_keys");
  return new SqlKeyStore(pgliteDb(pg).db);
});

describe("кэш ключа", () => {
  it("5 минут из кэша, потом — снова из keystore; истёкший ключ обнулён, у вызывающего — своя копия", async () => {
    let t = 0;
    const store = new MemoryKeyStore();
    let reads = 0;
    const counting: KeyStore = { ...store, current: (f) => store.current(f), insert: (r) => store.insert(r), destroy: (f) => store.destroy(f), version: (f, v) => (reads++, store.version(f, v)), kekCounts: () => store.kekCounts(), notWrappedBy: (k, a, l) => store.notWrappedBy(k, a, l), rewrap: (r, k) => store.rewrap(r, k), versions: (f) => store.versions(f), deleteBelow: (f, v) => store.deleteBelow(f, v), rotating: (a, l) => store.rotating(a, l) };
    const keys = new FamilyKeys(counting, new EnvKms(kek()), { now: () => t, cacheMs: 300_000 });
    const w = await keys.forWrite(A);
    const held = await keys.forRead(A, 1);
    expect(reads).toBe(0); // из кэша
    t = 300_001;
    const again = await keys.forRead(A, 1);
    expect(reads).toBe(1);
    expect(Buffer.compare(Buffer.from(again), Buffer.from(w.key))).toBe(0);
    expect(held.some((b) => b !== 0)).toBe(true); // копия вызывающего не обнулена из-под потока
  });

  it("служба keystore на PGlite: таблица в схеме keystore, у service_role прав нет", async () => {
    const r = await pg.query<{ ok: boolean }>("select has_table_privilege('service_role', 'keystore.family_keys', 'select') as ok");
    expect(r.rows[0]?.ok).toBe(false);
    const rls = await pg.query<{ on: boolean }>("select relrowsecurity as on from pg_class where oid = 'keystore.family_keys'::regclass");
    expect(rls.rows[0]?.on).toBe(true);
  });
});
