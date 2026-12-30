// П0 (docs/v3/PRINT.md §6): один контракт заказов печати на память и на Kysely (PGlite, все миграции) + то, что держит только база: одна
// транзакция с заказом оплаты, стартовые правила цены, журналы без правки.
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import type { Db } from "@/lib/db/sql/core";
import { migratedPglite, pgliteDb } from "@/lib/db/sql/testing/pglite";
import type { NewPrintOrder, PrintAssignee, PrintMoveInput, PrintOrderStore } from "@/lib/print/orders";
import { newPrintMemory, partnerRow, type PrintMemory } from "../memory";
import { MemoryPrintOrders } from "./memory";
import { SqlPrintOrders } from "./sql";

let pg: PGlite;
let db: Db;
beforeAll(async () => {
  pg = await migratedPglite();
  ({ db } = pgliteDb(pg));
}, 60_000);
afterAll(async () => {
  await pg.close();
});

/** Заказ оплаты для проверки связи: открыт (деньги у нас), вернули. */
interface Kit {
  s: PrintOrderStore;
  partner(name?: string): Promise<string>;
  paidOrder(o?: { closed?: boolean }): Promise<string>;
  stage(orderId: string): Promise<string | null>;
}

const kits: [string, () => Kit][] = [
  [
    "память",
    () => {
      const m: PrintMemory = newPrintMemory();
      const pay = new Map<string, { closed: boolean; stage: string | null }>();
      return {
        s: new MemoryPrintOrders(m, async (id, to) => {
          const o = pay.get(id);
          if (!o || o.closed) return false;
          o.stage = to;
          return true;
        }),
        async partner(name = "Тестовая типография") {
          const row = partnerRow({ name });
          m.print_partners.push(row);
          return row.id;
        },
        async paidOrder(o = {}) {
          const id = crypto.randomUUID();
          pay.set(id, { closed: o.closed ?? false, stage: null });
          return id;
        },
        stage: async (id) => pay.get(id)?.stage ?? null,
      };
    },
  ],
  [
    "Kysely",
    () => ({
      s: new SqlPrintOrders(db),
      partner: async (name = "Тестовая типография") => (await db.insertInto("print_partners").values({ name, status: "active" }).returning("id").executeTakeFirstOrThrow()).id,
      async paidOrder(o = {}) {
        const fam = crypto.randomUUID();
        await db.insertInto("families").values({ id: fam, name: "Тест" }).execute();
        const r = await db
          .insertInto("orders")
          .values({ family_id: fam, status: o.closed ? "refunded" : "paid", amount_kzt: 33_900, price_version: "2026-12-05", provider: "demo", idempotency_key: `k-${crypto.randomUUID()}` })
          .returning("id")
          .executeTakeFirstOrThrow();
        return r.id;
      },
      stage: async (id) => (await db.selectFrom("orders").select("print_stage").where("id", "=", id).executeTakeFirstOrThrow()).print_stage,
    }),
  ],
];

const to = (partnerId: string, o: Partial<PrintAssignee> = {}): PrintAssignee => ({ partnerId, tariffId: null, sum: 15_400, currency: "KZT", leadDays: 5, ...o });
const book = (orderId: string, o: Partial<NewPrintOrder> = {}): NewPrintOrder =>
  ({ source: "family", orderId, familyId: crypto.randomUUID(), country: "KZ", kind: "standard", copies: 1, ...o }) as NewPrintOrder;

describe.each(kits)("заказы печати: %s", (_, make) => {
  let k: Kit;
  let s: PrintOrderStore;
  beforeEach(() => {
    k = make();
    s = k.s;
  });
  let n = 0;
  const go = (id: string, move: PrintMoveInput["move"], o: Partial<PrintMoveInput> = {}) => s.move({ id, move, side: "us", key: `k${++n}`, ...o });

  it("один заказ оплаты — один заказ печати; без партнёра ждёт у нас, с партнёром сразу «Новый»", async () => {
    const paid = await k.paidOrder();
    const a = await s.create(book(paid));
    const b = await s.create(book(paid, { copies: 5 }));
    expect(a).toMatchObject({ created: true, order: { status: "paid", partner_id: null, copies: 1 } });
    expect(b).toMatchObject({ created: false, order: { id: a.order.id, copies: 1 } });
    expect((await s.byOrder(paid))?.id).toBe(a.order.id);

    const p = await k.partner();
    const c = await s.create(book(await k.paidOrder(), { assign: to(p) }));
    expect(c.order).toMatchObject({ status: "new", partner_id: p, partner_sum: 15_400 });
    expect((await s.events(c.order.id)).map((e) => [e.action, e.to])).toEqual([["create", "paid"], ["assign", "new"]]);
  });

  it("весь путь до «Доставлен»: сроки, трек и отметка заказа оплаты", async () => {
    const p = await k.partner();
    const paid = await k.paidOrder();
    const { order } = await s.create(book(paid, { assign: to(p) }));
    const mine = { side: "partner" as const, partnerId: p };
    const now = new Date("2027-02-05T10:00:00.000Z");
    const acc = await go(order.id, "accept", { ...mine, now });
    expect(acc).toMatchObject({ ok: true, order: { status: "accepted", due_at: "2027-02-12T18:59:59.000Z", accepted_at: now.toISOString() } });
    expect((await go(order.id, "file_ok", mine)).ok).toBe(true);
    expect(await k.stage(paid)).toBeNull();
    expect((await go(order.id, "start_print", mine)).ok).toBe(true);
    expect(await k.stage(paid)).toBe("sent_to_print");
    expect(await go(order.id, "cancel", { reason: "передумали" })).toEqual({ ok: false, code: "not_allowed" });
    expect((await go(order.id, "ready", mine)).ok).toBe(true);
    expect(await go(order.id, "send", mine)).toEqual({ ok: false, code: "need_tracking" });
    expect(await go(order.id, "send", { ...mine, tracking: " KZ123 " })).toMatchObject({ ok: true, order: { status: "sent", tracking: "KZ123" } });
    expect(await k.stage(paid)).toBe("shipped");
    expect(await go(order.id, "deliver", { side: "system" })).toMatchObject({ ok: true, order: { status: "delivered", rev: 6 } });
  });

  it("два нажатия сразу — одно действие: и с одним ключом, и с разными", async () => {
    const p = await k.partner();
    const { order } = await s.create(book(await k.paidOrder(), { assign: to(p) }));
    const same = { id: order.id, move: "accept" as const, side: "partner" as const, partnerId: p, key: "нажатие", rev: 0 };
    const [a, b] = await Promise.all([s.move(same), s.move(same)]);
    expect([a.ok, b.ok]).toEqual([true, true]);
    expect([a, b].filter((r) => r.ok && r.repeated)).toHaveLength(1);
    await go(order.id, "file_ok");
    const two = await Promise.all([go(order.id, "start_print"), go(order.id, "start_print")]);
    expect(two.filter((r) => r.ok)).toHaveLength(1);
    expect(two.find((r) => !r.ok)).toEqual({ ok: false, code: "not_allowed" });
    expect((await s.events(order.id)).map((e) => e.action)).toEqual(["create", "assign", "accept", "file_ok", "start_print"]);
  });

  it("смотрели старую версию — stale; причина обязательна там, где её спросят", async () => {
    const p = await k.partner();
    const { order } = await s.create(book(await k.paidOrder(), { assign: to(p) }));
    await go(order.id, "accept");
    expect(await go(order.id, "file_ok", { rev: 0 })).toEqual({ ok: false, code: "stale" });
    expect(await go(order.id, "file_problem", { reason: "  " })).toEqual({ ok: false, code: "need_reason" });
    expect(await go(order.id, "file_problem", { reason: "Поля меньше 3 мм" })).toMatchObject({ ok: true, order: { status: "file_problem" } });
    expect((await s.events(order.id)).at(-1)).toMatchObject({ reason: "Поля меньше 3 мм", from: "accepted", side: "us" });
  });

  it("чужой заказ не существует: ни прочитать, ни подвинуть, ни найти по номеру", async () => {
    const [a, b] = [await k.partner(), await k.partner("Вторая тестовая типография")];
    const { order } = await s.create(book(await k.paidOrder(), { assign: to(a) }));
    expect(await s.get(order.id, b)).toBeNull();
    expect(await go(order.id, "accept", { side: "partner", partnerId: b })).toEqual({ ok: false, code: "not_found" });
    expect(await go(order.id, "accept", { side: "partner" })).toEqual({ ok: false, code: "not_found" });
    expect(await s.list({ partnerId: b, number: order.number })).toEqual([]);
    expect(await s.count({ partnerId: a, statuses: ["new"] })).toBe(1);
  });

  it("передали другому до печати: прежний заказа больше не видит, срок и сумма — нового", async () => {
    const [a, b] = [await k.partner(), await k.partner("Вторая тестовая типография")];
    const { order } = await s.create(book(await k.paidOrder(), { assign: to(a) }));
    await go(order.id, "accept");
    expect(await go(order.id, "handover", { reason: "не успевают" })).toEqual({ ok: false, code: "need_partner" });
    expect(await go(order.id, "handover", { reason: "не успевают", assign: to(b, { sum: 16_000 }) })).toMatchObject({ ok: true, order: { status: "new", partner_id: b, partner_sum: 16_000, due_at: null, accepted_at: null } });
    expect(await s.get(order.id, a)).toBeNull();
  });

  it("деньги вернули — в печать нельзя, и ничего не записано", async () => {
    const paid = await k.paidOrder({ closed: true });
    const { order } = await s.create(book(paid));
    await go(order.id, "take");
    await go(order.id, "file_ok");
    expect(await go(order.id, "start_print")).toEqual({ ok: false, code: "order_closed" });
    expect(await s.get(order.id)).toMatchObject({ status: "file_ok", rev: 2 });
    expect(await s.events(order.id)).toHaveLength(3);
    expect(await go(order.id, "cancel", { reason: "вернули деньги" })).toMatchObject({ ok: true, order: { status: "cancelled" } });
  });

  it("брак: та же строка печатается заново, трек сброшен, отметка оплаты не откатывается", async () => {
    const paid = await k.paidOrder();
    const { order } = await s.create(book(paid));
    for (const m of ["take", "file_ok", "start_print", "ready"] as const) await go(order.id, m);
    await go(order.id, "send", { tracking: "KZ1" });
    await go(order.id, "defect", { reason: "перепутаны страницы" });
    expect(await go(order.id, "reprint")).toMatchObject({ ok: true, order: { status: "printing", reprints: 1, tracking: null, sent_at: null } });
    expect(await k.stage(paid)).toBe("shipped");
  });

  it("очередь: сначала ближайший срок, без срока — в конце; наши деньги лежат отдельно", async () => {
    const p = await k.partner();
    const money = { quoteId: null, tariffId: null, ruleId: null, priceKzt: 33_900, discountKzt: 0, creditKzt: 0, paidKzt: 33_900, costKzt: 17_150, profitKzt: 14_885, snapshot: { v: 1 } };
    const make1 = async () => (await s.create(book(await k.paidOrder(), { assign: to(p), money }))).order;
    const [a, b, c] = [await make1(), await make1(), await make1()];
    await go(c.id, "accept", { now: new Date("2027-02-01T10:00:00Z") });
    await go(b.id, "accept", { now: new Date("2027-02-08T10:00:00Z") });
    expect((await s.list({ partnerId: p })).map((o) => o.id)).toEqual([c.id, b.id, a.id]);
    expect((await s.list({ partnerId: p, dueBefore: "2027-02-10T00:00:00Z" })).map((o) => o.id)).toEqual([c.id]);
    expect(await s.money(a.id)).toEqual(money);
    expect(Object.keys((await s.get(a.id))!).filter((x) => /kzt|profit|cost|price/.test(x))).toEqual([]);
  });
});

describe("только база", () => {
  it("стартовые правила цены в памяти — те же, что в миграции", async () => {
    const pick = (r: Record<string, unknown>) => Object.fromEntries(Object.entries(r).filter(([key]) => !["id", "created_at", "valid_from", "author", "note"].includes(key)));
    const sort = (x: Record<string, unknown>[]) => x.map(pick).sort((a, b) => `${a.scope}${a.kind}`.localeCompare(`${b.scope}${b.kind}`));
    const rows = await db.selectFrom("print_price_rules").selectAll().execute();
    expect(sort(rows)).toEqual(sort(newPrintMemory().print_price_rules));
  });

  it("история и правила цены только дописываются", async () => {
    await pg.exec("set role service_role");
    try {
      for (const t of ["print_order_events", "print_price_rules", "print_access", "print_log"]) {
        await expect(pg.exec(`delete from public.${t}`), t).rejects.toThrow(/permission denied/);
      }
    } finally {
      await pg.exec("reset role");
    }
  });
});
