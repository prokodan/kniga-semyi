// А3-6: область tale — контрактный тест «память = Kysely (PGlite)» для доступа к сказке и перегенераций (lib/tale/access.ts) и
// запросы «Сказки» на Kysely: extras (jsonb только через json()), лок шага по updated_at с микросекундами в базе, источник
// глав, демо-заказ «Сказки 2.0». Все миграции прогоняются в PGlite (docs/REPOSITORY.md §3).
import { randomUUID } from "node:crypto";
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { json, type Db } from "@/lib/db/sql/core";
import { migratedPglite, pgliteDb } from "@/lib/db/sql/testing/pglite";
import { getTaleAccess, grantTaleAccess, refundTaleRewrite, spendTaleRewrite, TALE_REWRITES } from "@/lib/tale/access";
import { writingTales2 } from "@/lib/tale/fire";
import { SqlTaleDb } from "./sql";
import type { TaleDb } from "./types";

vi.mock("server-only", () => ({}));

// какой адаптер сейчас «в базе»: null — память процесса, иначе Kysely на PGlite
let backend: TaleDb | null = null;
vi.mock("@/lib/db/tale", () => ({ taleDb: () => backend }));

let pg: PGlite;
let db: Db;
beforeAll(async () => {
  pg = await migratedPglite();
  ({ db } = pgliteDb(pg));
}, 60_000);
afterAll(async () => {
  await pg.close();
});

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const newFamily = async (name = "Семья К.") => (await db.insertInto("families").values({ name }).returning("id").executeTakeFirstOrThrow()).id;

function contract(name: string, setup: () => Promise<string>) {
  describe(`доступ к сказке: ${name}`, () => {
    let familyId: string;
    beforeEach(async () => {
      familyId = await setup();
    });

    it("нет строки → null; открыть доступ; повтор не трогает уже открытый доступ и счётчик", async () => {
      expect(await getTaleAccess(familyId, "tale2")).toBeNull();
      const a = await grantTaleAccess(familyId, "tale2", "purchase");
      expect(a).toMatchObject({ family_id: familyId, kind: "tale2", source: "purchase", order_id: null, rewrites_left: TALE_REWRITES });
      expect(await spendTaleRewrite(familyId, "tale2")).toBe(true);
      const again = await grantTaleAccess(familyId, "tale2", "gift");
      expect(again).toMatchObject({ id: a.id, source: "purchase", rewrites_left: TALE_REWRITES - 1 });
      expect(await getTaleAccess(familyId, "little")).toBeNull();
    });

    it("«Написать заново»: списывается столько раз, сколько положено; вернуть — попытка не сгорает, но больше положенного не будет", async () => {
      await grantTaleAccess(familyId, "little", "gift");
      for (let i = 0; i < TALE_REWRITES; i++) expect(await spendTaleRewrite(familyId, "little")).toBe(true);
      expect(await spendTaleRewrite(familyId, "little")).toBe(false);
      await refundTaleRewrite(familyId, "little");
      expect((await getTaleAccess(familyId, "little"))!.rewrites_left).toBe(1);
      await refundTaleRewrite(familyId, "little");
      expect((await getTaleAccess(familyId, "little"))!.rewrites_left).toBe(TALE_REWRITES);
      expect(await spendTaleRewrite(familyId, "tale2")).toBe(false); // доступа нет — нечего списывать
    });

    it("два нажатия разом не дают две перегенерации", async () => {
      await grantTaleAccess(familyId, "tale2", "purchase");
      const got = await Promise.all([spendTaleRewrite(familyId, "tale2"), spendTaleRewrite(familyId, "tale2")]);
      expect(got.filter(Boolean)).toHaveLength(TALE_REWRITES);
    });
  });
}

contract("память", async () => {
  backend = null;
  return randomUUID();
});
contract("Kysely (PGlite)", async () => {
  backend = new SqlTaleDb(db);
  return newFamily();
});

describe("SqlTaleDb: запросы «Сказки»", () => {
  let tale: SqlTaleDb;
  beforeEach(() => {
    tale = new SqlTaleDb(db);
    backend = tale;
  });

  it("сказка: вставка, чтение последней, обновление; data — jsonb-объект", async () => {
    const familyId = await newFamily();
    expect(await tale.latestExtra(familyId, "tale2")).toBeNull();
    const first = await tale.saveExtra(familyId, null, "tale2", { status: "writing", data: { title: "Первая", job: { next: "plan" } } });
    expect(first).toMatchObject({ family_id: familyId, type: "tale2", status: "writing", data: { title: "Первая", job: { next: "plan" } } });
    await sleep(5);
    const upd = await tale.saveExtra(familyId, first, "tale2", { status: "ready", data: { title: "Первая", pages: ["a", "b"] } });
    expect(upd).toMatchObject({ id: first.id, status: "ready", data: { pages: ["a", "b"] } });
    expect(Date.parse(upd.updated_at)).toBeGreaterThan(Date.parse(first.updated_at)); // триггер extras_updated_at
    expect(await tale.latestExtra(familyId, "tale")).toBeNull(); // другой тип
    const second = await tale.saveExtra(familyId, null, "tale2", { status: "writing", data: {} });
    expect((await tale.latestExtra(familyId, "tale2"))!.id).toBe(second.id);
  });

  it("лок шага (#651): запись проходит у того, кто прочитал актуальную строку; второй получает null; микросекунды в базе не мешают", async () => {
    const familyId = await newFamily();
    // строка с микросекундами в updated_at: pg отдаёт «…123Z», прямое сравнение с такой строкой не совпало бы никогда
    const ins = await db
      .insertInto("extras")
      .values({ family_id: familyId, type: "tale2", status: "writing", data: json({ n: 0 }), updated_at: "2026-12-10T10:00:00.123456+00:00" })
      .returning("id")
      .executeTakeFirstOrThrow();
    const read = (await tale.latestExtra(familyId, "tale2"))!;
    expect(read.id).toBe(ins.id);
    expect(read.updated_at).toBe("2026-12-10T10:00:00.123Z");
    await sleep(5);
    const won = await tale.saveExtraIfSame(read, { status: "writing", data: { n: 1 } });
    expect(won).toMatchObject({ id: ins.id, data: { n: 1 } });
    const lost = await tale.saveExtraIfSame(read, { status: "writing", data: { n: 2 } }); // read устарел: строку уже сменил первый
    expect(lost).toBeNull();
    expect((await tale.latestExtra(familyId, "tale2"))!.data).toEqual({ n: 1 });
    expect(await tale.saveExtraIfSame({ ...read, id: randomUUID() }, { status: "writing", data: {} })).toBeNull();
  });

  it("таймер: «пишется» — счётчик и список старые первыми; последние — новые первыми", async () => {
    const f1 = await newFamily();
    const f2 = await newFamily();
    const before = await tale.countExtras("tale2", "writing");
    const a = await tale.saveExtra(f1, null, "tale2", { status: "writing", data: { f: 1 } });
    await sleep(5);
    const b = await tale.saveExtra(f2, null, "tale2", { status: "writing", data: { f: 2 } });
    await tale.saveExtra(f2, null, "tale", { status: "writing", data: {} }); // «для самых маленьких» — другой тип
    expect(await tale.countExtras("tale2", "writing")).toBe(before + 2);
    expect(await writingTales2()).toBe(before + 2);
    const writing = (await tale.extrasByStatus("tale2", "writing")).map((e) => e.id);
    expect(writing.indexOf(a.id)).toBeLessThan(writing.indexOf(b.id));
    const recent = (await tale.recentExtras("tale2", 100)).map((e) => e.id);
    expect(recent.indexOf(b.id)).toBeLessThan(recent.indexOf(a.id));
    expect(await tale.recentExtras("tale2", 1)).toHaveLength(1);
    await tale.saveExtra(f1, a, "tale2", { status: "ready", data: {} });
    expect(await tale.countExtras("tale2", "writing")).toBe(before + 1);
  });

  it("демо-заказ «Сказки 2.0»: extras — jsonb-массив; оплаченные заказы книги — только digital / print в paid_demo", async () => {
    const familyId = await newFamily();
    const id = await tale.insertTaleOrder({ family_id: familyId, product: "tale2", extras: [], amount_kzt: 4990 });
    const row = await db.selectFrom("demo_orders").select(["product", "extras", "amount_kzt", "status"]).where("id", "=", id).executeTakeFirstOrThrow();
    expect(row).toEqual({ product: "tale2", extras: [], amount_kzt: 4990, status: "created" });
    expect(await tale.paidOrderExtras(familyId)).toEqual([]);
    const book = await db.insertInto("demo_orders").values({ family_id: familyId, product: "digital", amount_kzt: 1, extras: json(["tale", "audio"]), status: "paid_demo" }).returning("id").executeTakeFirstOrThrow();
    expect(book.id).toBeTruthy();
    await db.insertInto("demo_orders").values({ family_id: familyId, product: "tale2", amount_kzt: 1, extras: json(["tale"]), status: "paid_demo" }).execute();
    expect(await tale.paidOrderExtras(familyId)).toEqual([["tale", "audio"]]);
  });

  it("источник глав: семья, первый рассказчик, готовые главы без уточнений; текст — story_texts → колонки; duration_sec — число", async () => {
    const familyId = await newFamily("Семья И.");
    await db.updateTable("families").set({ labs: ["tales_v2"], book_langs: ["ru", "kk"] }).where("id", "=", familyId).execute();
    const first = await db.insertInto("storytellers").values({ family_id: familyId, name: "Первый", gender: "f" }).returning("id").executeTakeFirstOrThrow();
    await db.insertInto("storytellers").values({ family_id: familyId, name: "Второй", created_at: "2099-01-01T00:00:00Z" }).execute();
    const s1 = await db.insertInto("stories").values({ family_id: familyId, storyteller_id: first.id, status: "ready", title: "Глава", text_ru: "Из колонки.", duration_sec: 61.5, facts: json([{ type: "person", value: "Анна" }]) }).returning("id").executeTakeFirstOrThrow();
    await db.insertInto("stories").values({ family_id: familyId, storyteller_id: first.id, status: "ready", text_ru: "Уточнение.", parent_story_id: s1.id }).execute();
    await db.insertInto("stories").values({ family_id: familyId, storyteller_id: first.id, status: "failed", text_ru: "Не готова." }).execute();
    await db.updateTable("story_texts").set({ text: "Из story_texts." }).where("story_id", "=", s1.id).where("lang", "=", "ru").execute();
    const src = await tale.loadSource(familyId);
    expect(src.family).toMatchObject({ id: familyId, name: "Семья И.", labs: ["tales_v2"], book_langs: ["ru", "kk"], source: "family" });
    expect(src.storyteller).toMatchObject({ id: first.id, name: "Первый", gender: "f" });
    expect(src.stories).toHaveLength(1);
    expect(src.stories[0]).toMatchObject({ id: s1.id, title: "Глава", text_ru: "Из story_texts.", duration_sec: 61.5, facts: [{ type: "person", value: "Анна" }] });
    const empty = await tale.loadSource(randomUUID());
    expect(empty).toEqual({ family: null, storyteller: null, stories: [] });
  });

  it("пол человека древа: f / m как есть; нет человека или чужая семья — null", async () => {
    const familyId = await newFamily();
    const e = await db.insertInto("family_entities").values({ family_id: familyId, kind: "person", name_ru: "Лиза", gender: "f" }).returning("id").executeTakeFirstOrThrow();
    expect(await tale.entityGender(familyId, e.id)).toBe("f");
    expect(await tale.entityGender(randomUUID(), e.id)).toBeNull();
    expect(await tale.entityGender(familyId, randomUUID())).toBeNull();
  });
});
