// П3, № 9: одинаковые чтения базы внутри показа одной страницы — одним запросом. Проверяем и пользу (меньше запросов), и
// границы: чужие показы не видят друг друга, запись / транзакция / замок / сырой SQL — дальше всё читается заново.
import { sql } from "kysely";
import { describe, expect, it } from "vitest";
import { createDb, withTx, type Db } from "./core";
import { newReadScope, shareReads, SHARED_READ_MS, type ReadScope } from "./shared-reads";

type Row = Record<string, unknown>;

/** Пул-двойник: считает запросы; ответ — из answer. */
function stand(answer: (text: string, params: readonly unknown[]) => Row[] | Promise<Row[]> = () => [{ id: "f1" }]) {
  const seen: string[] = [];
  const client = {
    release() {},
    async query(text: string, params: readonly unknown[] = []) {
      seen.push(text);
      const rows = await answer(text, params);
      return { command: text.split(" ")[0]!.toUpperCase(), rowCount: rows.length, rows };
    },
  };
  const pool = { connect: async () => client, end: async () => undefined };
  return { seen, make: (scope: () => ReadScope, clock?: () => number): Db => shareReads(createDb(pool as never), scope, clock) };
}
const family = (db: Db, id = "f1") => db.selectFrom("families").select(["id", "labs"]).where("id", "=", id).executeTakeFirst();

describe("shareReads — одинаковые чтения внутри показа страницы", () => {
  it("десять одинаковых чтений, вместе и подряд, — один запрос; другое чтение — свой", async () => {
    const s = stand();
    const scope = newReadScope();
    const db = s.make(() => scope);
    await Promise.all(Array.from({ length: 5 }, () => family(db)));
    for (let i = 0; i < 5; i++) await family(db);
    expect(s.seen).toHaveLength(1);
    await family(db, "f2");
    expect(s.seen).toHaveLength(2);
  });

  it("у каждого показа своя память; вне показа (ручка, действие, задание) — каждый раз запрос", async () => {
    const s = stand();
    const a = newReadScope();
    const b = newReadScope();
    let cur = a;
    const db = s.make(() => cur);
    await family(db);
    cur = b;
    await family(db);
    expect(s.seen).toHaveLength(2);
    const bare = s.make(newReadScope); // так ведёт себя React cache() вне показа
    await family(bare);
    await family(bare);
    expect(s.seen).toHaveLength(4);
  });

  it("две базы (регионы) в одном показе не путаются", async () => {
    const eu = stand(() => [{ id: "eu" }]);
    const kz = stand(() => [{ id: "kz" }]);
    const scope = newReadScope();
    expect((await family(eu.make(() => scope)))?.id).toBe("eu");
    expect((await family(kz.make(() => scope)))?.id).toBe("kz");
  });

  it("каждый получает свою копию: правка строки у одного не видна другому; Date и Buffer остаются собой", async () => {
    const s = stand(() => [{ id: "f1", labs: ["a"], at: new Date(5), enc: Buffer.from("ab") }]);
    const scope = newReadScope();
    const db = s.make(() => scope);
    const one = (await family(db)) as Row;
    (one.labs as string[]).push("b");
    one.id = "порча";
    const two = (await family(db)) as Row;
    expect(two).toEqual({ id: "f1", labs: ["a"], at: new Date(5), enc: Buffer.from("ab") });
    expect(Buffer.isBuffer(two.enc)).toBe(true);
    (two.labs as string[]).push("c");
    expect(((await family(db)) as Row).labs).toEqual(["a"]);
    expect(s.seen).toHaveLength(1);
  });

  it("сбой не запоминается: следующий пробует снова", async () => {
    let n = 0;
    const s = stand(() => {
      if (++n === 1) throw new Error("обрыв");
      return [{ id: "f1" }];
    });
    const scope = newReadScope();
    const db = s.make(() => scope);
    await expect(family(db)).rejects.toThrow("обрыв");
    expect((await family(db))?.id).toBe("f1");
    expect(s.seen).toHaveLength(2);
  });

  it("после записи до конца показа читаем заново", async () => {
    const s = stand();
    const scope = newReadScope();
    const db = s.make(() => scope);
    await family(db);
    await db.updateTable("families").set({ name: "x" }).where("id", "=", "f1").execute();
    await family(db);
    await family(db);
    expect(s.seen.filter((q) => q.startsWith("select"))).toHaveLength(3);
  });

  it("транзакция, сырой SQL и замок строки: не из памяти, и после них — тоже", async () => {
    const steps: ((db: Db) => Promise<unknown>)[] = [
      (db) => withTx(db, (tx) => tx.selectFrom("families").select(["id", "labs"]).where("id", "=", "f1").execute()),
      (db) => sql`select public.product_track()`.execute(db),
      (db) => db.selectFrom("families").select(["id", "labs"]).where("id", "=", "f1").forUpdate().execute(),
    ];
    for (const step of steps) {
      const s = stand();
      const scope = newReadScope();
      const db = s.make(() => scope);
      await family(db);
      const before = s.seen.length;
      await step(db);
      expect(s.seen.length).toBeGreaterThan(before);
      const mid = s.seen.length;
      await family(db);
      await family(db);
      expect(s.seen.length - mid).toBe(2);
    }
  });

  it("долгий показ или ожидание в цикле: через две секунды — снова из базы", async () => {
    const s = stand();
    const scope = newReadScope();
    let t = 1000;
    const db = s.make(
      () => scope,
      () => t,
    );
    await family(db);
    t += SHARED_READ_MS - 1;
    await family(db);
    expect(s.seen).toHaveLength(1);
    t += 1;
    await family(db);
    expect(s.seen).toHaveLength(2);
  });

  it("параметры разных типов не совпадают: 1 и «1», null и «null»", async () => {
    const s = stand();
    const scope = newReadScope();
    const db = s.make(() => scope);
    const q = (v: unknown) => db.selectFrom("families").select("id").where("name", "=", v as string).execute();
    for (const v of [1, "1", null, "null", new Date(1), new Date(2)]) await q(v);
    expect(s.seen).toHaveLength(6);
  });
});
