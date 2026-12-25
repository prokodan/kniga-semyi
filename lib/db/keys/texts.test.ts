// #1774: ротация ключа семьи не теряет тексты в базе — вопросы родных и адреса печати читаются после удаления старой версии.
// Настоящая схема (PGlite), настоящее задание keys.dek_rotate; ключи — keystore там же. Тексты выдуманы.
import { execFileSync } from "node:child_process";
import { randomBytes, randomUUID } from "node:crypto";
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/db/storage/files-enc", async (orig) => ({ ...(await orig<object>()), filesEncState: () => ({ active: true, configured: true }) }));

import { kinQuestions, setKinStoreForTests, submitKinQuestion } from "@/lib/db/kin";
import { SqlKinStore } from "@/lib/db/kin/sql";
import { SqlPaymentsStore } from "@/lib/db/payments/sql";
import { setRegionSqlForTests } from "@/lib/db/sql";
import type { Db } from "@/lib/db/sql/core";
import { migratedPglite, pgliteDb } from "@/lib/db/sql/testing/pglite";
import { EncryptedObjectStore } from "@/lib/db/storage/encrypted";
import { MemoryObjectStore } from "@/lib/db/storage/memory";
import { DEK_GRACE_MS, runDekRotate } from "@/lib/jobs/keys";
import { readDelivery, saveDelivery } from "@/lib/payments/delivery-server";
import type { FamilyKeys } from "./index";
import { keystoreFor } from "./server";
import type { SqlKeyStore } from "./sql";
import { familyTextsRekey } from "./texts-server";

let pg: PGlite;
let db: Db;
let keyStore: SqlKeyStore;
let keys: FamilyKeys;
beforeAll(async () => {
  pg = await migratedPglite();
  ({ db } = pgliteDb(pg));
  setRegionSqlForTests("eu", db);
  setKinStoreForTests(new SqlKinStore(db));
  vi.stubEnv("FAMILY_KEK", randomBytes(32).toString("hex"));
  ({ store: keyStore, keys } = keystoreFor("eu")!);
}, 60_000);
afterAll(async () => {
  setRegionSqlForTests("eu", null);
  setKinStoreForTests(null);
  vi.unstubAllEnvs();
  await pg.close();
});

const Q = { text: "Во что вы играли во дворе?", name: "Аня", age: 9 };
const ADDRESS = { name: "Асель Тестова", phone: "+7 700 000 00 01", city: "Алматы", address: "ул. Выдуманная, 1, кв. 2", comment: "" };

async function family() {
  const id = randomUUID();
  await db.insertInto("families").values({ id, name: "Тест #1774" }).execute();
  const line = { sku: "book.print.standard" as const, title: "Печать", unitKzt: 39_900, discountKzt: 0, totalKzt: 39_900, rule: null };
  const { order } = await new SqlPaymentsStore(db).insertOrder({
    family_id: id,
    mode: "demo",
    items: [line],
    amount_kzt: 39_900,
    discount_kzt: 0,
    price_version: "t",
    discount_rule: null,
    provider: "demo",
    idempotency_key: randomUUID(),
  });
  expect((await submitKinQuestion(id, Q, [])).ok).toBe(true);
  expect(await saveDelivery({ id: order.id, family_id: id }, ADDRESS as never)).toBe(true);
  return { id, order: { id: order.id, family_id: id } };
}
const versions = async (id: string) => {
  const q = await db.selectFrom("kin_questions").select(["question_enc", "asker_enc"]).where("family_id", "=", id).executeTakeFirstOrThrow();
  const d = await db.selectFrom("print_deliveries").select("delivery_enc").where("family_id", "=", id).executeTakeFirstOrThrow();
  return [q.question_enc, q.asker_enc, d.delivery_enc].map((v) => Number(v.split(":")[1]));
};
const rotate = (id: string) => {
  const now = Date.now() + DEK_GRACE_MS + 60_000;
  const store = new EncryptedObjectStore(new MemoryObjectStore(), { keys, mediaSecret: "m".repeat(48), active: true });
  return runDekRotate({ store, keyStore, keys, texts: familyTextsRekey("eu", keys) }, { family: id, phase: "final" }, { now: () => now, deadline: now + 60_000 });
};

describe("#1774 тексты в базе при ротации ключа семьи", () => {
  it("ротация дошла до «готово», старая версия удалена — вопрос, имя и адрес читаются", async () => {
    const f = await family();
    const other = await family();
    await keys.rotate(f.id);
    expect(await versions(f.id)).toEqual([1, 1, 1]);
    expect((await rotate(f.id)).note).toMatchObject({ done: 1, dropped: 1 });
    expect((await keyStore.versions(f.id)).map((v) => v.keyVersion)).toEqual([2]);
    expect(await versions(f.id)).toEqual([2, 2, 2]);

    expect(await kinQuestions(f.id)).toMatchObject([{ text: Q.text, by: Q.name }]);
    expect(await readDelivery(f.order)).toMatchObject({ name: ADDRESS.name, address: ADDRESS.address });
    expect(await versions(other.id)).toEqual([1, 1, 1]); // чужая семья не тронута
  });

  it("испорченная строка ротацию не держит, открытая остаётся открытой", async () => {
    const f = await family();
    await db.updateTable("print_deliveries").set({ delivery_enc: `e1:1:${randomBytes(40).toString("base64")}` }).where("family_id", "=", f.id).execute();
    await db.updateTable("kin_questions").set({ asker_enc: "p:Аня" }).where("family_id", "=", f.id).execute();
    await keys.rotate(f.id);
    expect((await rotate(f.id)).note).toMatchObject({ done: 1 });
    expect(await kinQuestions(f.id)).toMatchObject([{ text: Q.text, by: "Аня" }]);
  });

  it("ключи не ответили — задание падает, старая версия жива", async () => {
    const f = await family();
    await keys.rotate(f.id);
    const broken = { forRead: () => Promise.reject(new Error("kms")), forWrite: keys.forWrite.bind(keys) };
    await expect(familyTextsRekey("eu", broken)(f.id, 2)).rejects.toThrow("kms");
    expect(await versions(f.id)).toEqual([1, 1, 1]);
    expect((await keyStore.versions(f.id)).length).toBe(2);
  });

  it("процесс ещё пишет прежней версией — «осталось», старую версию удалять нельзя", async () => {
    const f = await family();
    const stale = { forRead: keys.forRead.bind(keys), forWrite: async (id: string) => ({ version: 1, key: await keys.forRead(id, 1) }) };
    await keys.rotate(f.id);
    expect(await familyTextsRekey("eu", stale)(f.id, 2)).toBe(3);
    expect(await versions(f.id)).toEqual([1, 1, 1]);
  });

  it("новое место, где пишут ключом семьи, должно попасть в ротацию", () => {
    const out = execFileSync("git", ["grep", "-lE", "\\.forWrite\\(", "--", "lib/*.ts", "app/*.ts", ":!*.test.ts"], { encoding: "utf8" });
    expect(out.trim().split("\n").sort()).toEqual([
      "lib/db/keys/index.ts",
      "lib/db/keys/texts.ts", // сама ротация
      "lib/db/kin/index.ts", // → kinRekey
      "lib/db/rod/hint-crypto.ts", // → hintRekey
      "lib/db/storage/encrypted.ts", // файлы → rekeyFamily
      "lib/payments/delivery-server.ts", // → deliveryRekey
    ]);
  });
});
