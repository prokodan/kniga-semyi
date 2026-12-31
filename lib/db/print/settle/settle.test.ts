// П7 (#2168): один контракт расчётов на память и на Kysely (PGlite, все миграции). Арифметика и сроки — lib/print/settle/settle.test.ts.
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import type { Db } from "@/lib/db/sql/core";
import { migratedPglite, pgliteDb } from "@/lib/db/sql/testing/pglite";
import type { NewPrintOrder, PrintMoveInput, PrintOrderStore } from "@/lib/print/orders";
import { createSettle } from "@/lib/print/settle";
import type { SettleStore } from "@/lib/print/settle/store";
import { newPrintMemory, partnerRow } from "../memory";
import { MemoryPrintOrders } from "../orders/memory";
import { SqlPrintOrders } from "../orders/sql";
import { MemorySettleStore } from "./memory";
import { SqlSettleStore } from "./sql";

let pg: PGlite;
let db: Db;
beforeAll(async () => {
  pg = await migratedPglite();
  ({ db } = pgliteDb(pg));
}, 60_000);
afterAll(async () => {
  await pg.close();
});

interface Kit {
  orders: PrintOrderStore;
  s: SettleStore;
  /** То же хранилище вне Production: демо-заказы считаются */
  demo: SettleStore;
  partner(currency?: string): Promise<string>;
  pay(): Promise<{ orderId: string; familyId: string }>;
  refund(orderId: string, kzt: number, all: boolean): Promise<void>;
  /** Книгу удалили: строки семьи больше нет */
  drop(familyId: string): Promise<void>;
  /** Семья живёт в другом регионе данных */
  abroad: ((familyId: string) => Promise<void>) | null;
}

const kits: [string, () => Kit][] = [
  [
    "память",
    () => {
      const m = newPrintMemory();
      const gone = new Set<string>();
      const refunds = new Map<string, { status: string; kzt: number }>();
      const hooks = { refunded: async (id: string) => refunds.get(id) ?? null, familyExists: async (id: string) => !gone.has(id) };
      return {
        orders: new MemoryPrintOrders(m, async () => true),
        s: new MemorySettleStore(m, hooks),
        demo: new MemorySettleStore(m, hooks, true),
        async partner(currency = "KZT") {
          const row = partnerRow({ name: "Тестовая типография", currency });
          m.print_partners.push(row);
          return row.id;
        },
        pay: async () => ({ orderId: crypto.randomUUID(), familyId: crypto.randomUUID() }),
        refund: async (id, kzt, all) => void refunds.set(id, { status: all ? "refunded" : "partially_refunded", kzt }),
        drop: async (id) => void gone.add(id),
        abroad: null,
      };
    },
  ],
  [
    "Kysely",
    () => ({
      orders: new SqlPrintOrders(db),
      s: new SqlSettleStore(db),
      demo: new SqlSettleStore(db, true),
      partner: async (currency = "KZT") => (await db.insertInto("print_partners").values({ name: "Тестовая типография", status: "active", currency }).returning("id").executeTakeFirstOrThrow()).id,
      async pay() {
        const familyId = crypto.randomUUID();
        await db.insertInto("families").values({ id: familyId, name: "Тест" }).execute();
        const r = await db
          .insertInto("orders")
          .values({ family_id: familyId, status: "paid", amount_kzt: 33_900, price_version: "2026-12-05", provider: "demo", idempotency_key: `k-${crypto.randomUUID()}` })
          .returning("id")
          .executeTakeFirstOrThrow();
        return { orderId: r.id, familyId };
      },
      refund: async (id, kzt, all) => void (await db.updateTable("orders").set({ status: all ? "refunded" : "partially_refunded", refunded_kzt: kzt }).where("id", "=", id).execute()),
      drop: async (id) => void (await db.deleteFrom("families").where("id", "=", id).execute()),
      abroad: async (id) => void (await db.insertInto("family_index").values({ family_id: id, region: "kz" }).execute()),
    }),
  ],
];

const AT = new Date("2027-01-12T06:00:00Z");
const LATER = new Date("2027-02-03T06:00:00Z");
const PATH = ["accept", "file_ok", "start_print", "ready", "send"] as const;

describe.each(kits)("расчёты печати: %s", (_name, make) => {
  let k: Kit;
  let n = 0;
  beforeEach(() => {
    k = make();
  });
  const move = async (id: string, m: PrintMoveInput["move"], o: Partial<PrintMoveInput> = {}) => {
    const r = await k.orders.move({ id, move: m, side: "us", key: `t-${++n}`, now: AT, reason: "Проверка", tracking: "KZ000111", ...o });
    if (!r.ok) throw new Error(`${m}: ${r.code}`);
    return r.order;
  };
  /** Заказ семьи, отданный партнёру; upTo — до какого шага его довели. */
  const order = async (partnerId: string | null, upTo: (typeof PATH)[number] | null = null, o: Partial<NewPrintOrder> & { sum?: number | null; currency?: string } = {}) => {
    const { orderId, familyId } = await k.pay();
    const { sum = 15_400, currency = "KZT", ...rest } = o;
    const { order: row } = await k.orders.create({
      source: "family",
      orderId,
      familyId,
      country: "KZ",
      kind: "standard",
      copies: 1,
      assign: partnerId ? { partnerId, tariffId: null, sum, currency, leadDays: 5 } : null,
      money: { quoteId: null, tariffId: null, ruleId: null, priceKzt: 33_900, discountKzt: 0, creditKzt: 0, paidKzt: 33_900, costKzt: 17_150, profitKzt: 14_886, snapshot: {} },
      ...rest,
    } as NewPrintOrder);
    if (upTo) for (const m of PATH.slice(0, PATH.indexOf(upTo) + 1)) await move(row.id, m);
    return { id: row.id, number: row.number, orderId, familyId };
  };
  const ask = (printOrderId: string, partnerId: string, amount = 2_000) => k.s.ask({ printOrderId, partnerId, amount, reason: "Плотная бумага", by: "partner:x", now: AT });
  const mine = async (partnerId: string) => createSettle(k.s, () => LATER).months(partnerId);

  it("в месяц идут только отправленные: свой партнёр видит свои заказы, чужие — нет", async () => {
    const [a, b] = [await k.partner(), await k.partner()];
    await order(a, "send", { copies: 2, sum: 30_800 });
    await order(a, "ready");
    await order(b, "send");
    const cancelled = await order(a);
    await move(cancelled.id, "cancel");
    expect(await mine(a)).toMatchObject([{ partnerId: a, month: "2027-01", currency: "KZT", orders: 1, copies: 2, sum: 30_800, surcharges: 0, status: "closed" }]);
    expect((await k.s.lines(a)).every((l) => l.partnerId === a)).toBe(true);
  });

  it("брак после отправки: перепечатка и вторая отправка второй раз не платятся и месяц не меняют", async () => {
    const p = await k.partner();
    const o = await order(p, "send");
    await move(o.id, "defect", { now: LATER });
    await move(o.id, "reprint", { now: LATER });
    await move(o.id, "ready", { now: LATER });
    await move(o.id, "send", { now: LATER });
    expect(await mine(p)).toMatchObject([{ month: "2027-01", orders: 1, sum: 15_400, defects: 0 }]);
  });

  it("возврат семье не отнимает деньги у типографии: книгу она напечатала", async () => {
    const p = await k.partner();
    const o = await order(p, "send");
    await k.refund(o.orderId, 33_900, true);
    expect(await mine(p)).toMatchObject([{ sum: 15_400 }]);
    expect((await k.s.sales()).find((s) => s.id === o.id)).toMatchObject({ refundKzt: 33_900, money: { priceKzt: 33_900, costKzt: 17_150, profitKzt: 14_886 } });
  });

  it("демо-заказы и отменённые заказы в деньгах не участвуют; вне Production демо считаем", async () => {
    const p = await k.partner();
    const demo = await order(p, "send", { demo: true });
    const cancelled = await order(p);
    await move(cancelled.id, "cancel");
    expect(await mine(p)).toEqual([]);
    expect((await k.s.sales()).filter((s) => s.id === demo.id || s.id === cancelled.id)).toEqual([]);
    expect((await k.demo.lines(p)).map((l) => l.id)).toEqual([demo.id]);
    expect((await k.demo.sales()).filter((s) => s.id === demo.id || s.id === cancelled.id).map((s) => s.id)).toEqual([demo.id]);
  });

  it("«оплачено» — один раз, итог замораживается; текущий месяц не закрыть", async () => {
    const p = await k.partner();
    await order(p, "send");
    const pay = (now: Date, month = "2027-01") => k.s.pay({ partnerId: p, month, currency: "KZT", by: "staff:x", now });
    expect(await pay(new Date("2027-01-31T18:00:00Z"))).toBe(false);
    expect(await pay(LATER, "2026-12")).toBe(false);
    expect(await pay(LATER)).toBe(true);
    expect(await pay(LATER)).toBe(false);
    expect(await mine(p)).toMatchObject([{ month: "2027-01", orders: 1, sum: 15_400, status: "paid" }]);
  });

  it("доплата: только свой заказ, только до печати, одна открытая просьба", async () => {
    const [a, b] = [await k.partner(), await k.partner()];
    const o = await order(a, "file_ok");
    expect(await ask(o.id, b)).toBe("not_allowed");
    expect(await ask(o.id, a, 0)).toBe("not_allowed");
    expect(await ask(o.id, a)).toBe("ok");
    expect(await ask(o.id, a)).toBe("not_allowed");
    expect(await k.s.surcharges({ partnerId: b })).toEqual([]);
    expect(await k.s.surcharges({ partnerId: a, printOrderId: o.id })).toMatchObject([{ number: o.number, amount: 2_000, currency: "KZT", status: "asked", amountKzt: 2_000 }]);
    const printing = await order(a, "start_print");
    expect(await ask(printing.id, a)).toBe("not_allowed");
  });

  it("решаем мы: приняли — в месяце отдельной строкой, цена семьи та же; второй раз не решить", async () => {
    const p = await k.partner();
    const o = await order(p, "file_ok");
    await ask(o.id, p);
    const [s] = await k.s.surcharges({ partnerId: p });
    const decide = (accept: boolean, id = s!.id) => k.s.decide({ id, accept, by: "staff:x", now: AT });
    expect(await decide(true)).toMatchObject({ printOrderId: o.id, number: o.number, partnerId: p, status: "accepted" });
    expect(await decide(false)).toBeNull();
    expect(await decide(true, "не-uuid")).toBeNull();
    for (const m of ["start_print", "ready", "send"] as const) await move(o.id, m);
    expect(await mine(p)).toMatchObject([{ sum: 15_400, surcharges: 2_000 }]);
    expect((await k.s.sales()).find((x) => x.id === o.id)?.money).toMatchObject({ priceKzt: 33_900 });
    expect((await k.s.decided(new Date(AT.getTime() - 1000))).find((x) => x.id === s!.id)).toMatchObject({ number: o.number, status: "accepted" });
  });

  it("наши деньги: принятая доплата уменьшает прибыль; партнёру пересчёт в тенге не отдаём", async () => {
    const p = await k.partner();
    const o = await order(p, "file_ok");
    await ask(o.id, p);
    const settle = createSettle(k.s, () => LATER);
    const [s] = await settle.surcharges({ partnerId: p });
    expect(s).toMatchObject({ number: o.number, amount: 2_000 });
    expect(s!.amountKzt).toBeUndefined();
    const profit = async () => (await settle.money()).find((l) => l.id === o.id)?.profitKzt;
    expect(await profit()).toBe(14_886);
    expect(await settle.decide({ id: s!.id, accept: true, by: "staff:x" })).toBe("ok");
    expect(await profit()).toBe(12_886);
    expect((await settle.names()).get(p)).toBe("Тестовая типография");
  });

  it("просьбу без ответа — сначала решить, потом «оплачено»", async () => {
    const p = await k.partner();
    const o = await order(p, "file_ok");
    await ask(o.id, p);
    for (const m of ["start_print", "ready", "send"] as const) await move(o.id, m);
    const pay = () => k.s.pay({ partnerId: p, month: "2027-01", currency: "KZT", by: "staff:x", now: LATER });
    expect(await pay()).toBe(false);
    const [s] = await k.s.surcharges({ partnerId: p });
    await k.s.decide({ id: s!.id, accept: false, by: "staff:x", now: LATER });
    expect(await pay()).toBe(true);
    expect(await mine(p)).toMatchObject([{ sum: 15_400, surcharges: 0, status: "paid" }]);
  });

  it("заказ передали другому: прежнюю просьбу не принять, она снимается", async () => {
    const [a, b] = [await k.partner(), await k.partner()];
    const o = await order(a, "accept");
    await ask(o.id, a);
    await move(o.id, "handover", { assign: { partnerId: b, tariffId: null, sum: 16_000, currency: "KZT", leadDays: 5 } });
    const [s] = await k.s.surcharges({ partnerId: a });
    expect(await k.s.decide({ id: s!.id, accept: true, by: "staff:x", now: AT })).toBeNull();
    expect(await k.s.withdrawStale(AT)).toBe(1);
    expect(await k.s.surcharges({ partnerId: a })).toMatchObject([{ status: "withdrawn" }]);
    expect(await ask(o.id, b)).toBe("ok");
    expect(await k.s.surcharges({ partnerId: b })).toHaveLength(1);
  });

  it("предупреждение запоминается один раз; не ушло — можно повторить", async () => {
    const o = await order(await k.partner());
    const w = { orderId: o.id, kind: "late" as const, dueAt: "2027-01-20T18:59:59.000Z" };
    expect(await k.s.warn({ ...w, now: AT })).toBe(true);
    expect(await k.s.warn({ ...w, now: LATER })).toBe(false);
    expect(await k.s.warn({ ...w, kind: "no_tracking", now: AT })).toBe(true);
    await k.s.unwarn(w);
    expect(await k.s.warn({ ...w, now: LATER })).toBe(true);
  });

  it("сроки: заказ партнёра в списке, пока не отправлен", async () => {
    const p = await k.partner();
    const [fresh, sent] = [await order(p), await order(p, "send")];
    const list = await k.s.due();
    expect(list.find((d) => d.id === fresh.id)).toMatchObject({ number: fresh.number, partnerId: p, status: "new" });
    expect(list.some((d) => d.id === sent.id)).toBe(false);
  });

  it("история для писем: оплата, печать, отправка — с семьёй; старое не поднимается", async () => {
    const p = await k.partner();
    const o = await order(p, "send");
    const own = (await k.s.events(new Date(0))).filter((e) => e.orderId === o.id);
    expect(own.map((e) => e.action)).toEqual(["create", "assign", "start_print", "send"]);
    expect(own.find((e) => e.action === "send")).toMatchObject({ source: "family", familyId: o.familyId, partnerId: p, number: o.number });
    expect((await k.s.events(new Date("2100-01-01T00:00:00Z"))).length).toBe(0);
  });

  it("книгу удалили: заказ до печати — в списке на отмену, напечатанный и живой — нет", async () => {
    const p = await k.partner();
    const [gone, printing, alive] = [await order(p, "file_ok"), await order(p, "start_print"), await order(p)];
    await k.drop(gone.familyId);
    await k.drop(printing.familyId);
    const ids = (await k.s.orphans()).map((x) => x.id);
    expect(ids).toContain(gone.id);
    expect(ids).not.toContain(printing.id);
    expect(ids).not.toContain(alive.id);
    if (!k.abroad) return;
    const far = await order(p);
    await k.drop(far.familyId);
    await k.abroad(far.familyId);
    expect((await k.s.orphans()).map((x) => x.id)).not.toContain(far.id);
  });
});
