// 2А (#1910): print_deliveries на настоящей схеме (PGlite, все миграции): замена, стирание, срок, каскад при удалении семьи.
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
import type { Db } from "@/lib/db/sql/core";
import { migratedPglite, pgliteDb } from "@/lib/db/sql/testing/pglite";
import type { PrintMove } from "@/lib/print/flow";
import { SqlPrintOrders } from "../print/orders/sql";
import { SqlDeliveryStore } from "./deliveries";
import { SqlPaymentsStore } from "./sql";

let pg: PGlite;
let db: Db;
let s: SqlDeliveryStore;
beforeAll(async () => {
  pg = await migratedPglite();
  ({ db } = pgliteDb(pg));
  s = new SqlDeliveryStore(db);
}, 60_000);
afterAll(async () => {
  await pg.close();
});

const DAY = 86_400_000;
const ago = (d: number) => new Date(Date.now() - d * DAY).toISOString();
const STALE = { closedBefore: ago(1), shippedBefore: ago(30), partlyBefore: ago(60) };

async function printOrder(set: Record<string, unknown> = {}) {
  const family_id = crypto.randomUUID();
  await db.insertInto("families").values({ id: family_id, name: "Тест 2А" }).execute();
  const { order } = await new SqlPaymentsStore(db).insertOrder({
    family_id,
    mode: "demo",
    items: [{ sku: "book.print.standard", title: "Печать", unitKzt: 39_900, discountKzt: 0, totalKzt: 39_900, rule: null }],
    amount_kzt: 39_900,
    discount_kzt: 0,
    price_version: "t",
    discount_rule: null,
    provider: "demo",
    idempotency_key: crypto.randomUUID(),
  });
  if (Object.keys(set).length) await db.updateTable("orders").set(set).where("id", "=", order.id).execute();
  return { order_id: order.id, family_id };
}

describe("print_deliveries", () => {
  it("записать, заменить, прочитать, стереть", async () => {
    const o = await printOrder();
    await s.put({ ...o, delivery_enc: "e1:1:a" });
    await s.put({ ...o, delivery_enc: "e1:1:b" });
    expect(await s.get(o.order_id)).toEqual({ ...o, delivery_enc: "e1:1:b" });
    expect((await s.list(10)).map((r) => r.order_id)).toContain(o.order_id);
    expect(await s.erase(o.order_id)).toBe(true);
    expect(await s.erase(o.order_id)).toBe(false);
    expect(await s.get(o.order_id)).toBeNull();
  });

  it("срок: закрытые больше суток и отправленные больше 30 дней, частично возвращённые без движения 60 дней — стёрты, остальные живы", async () => {
    const cases: [Record<string, unknown>, boolean][] = [
      [{ status: "paid" }, true],
      [{ status: "expired", updated_at: ago(2) }, false],
      [{ status: "refunded", updated_at: ago(2) }, false],
      [{ status: "expired", updated_at: ago(0.5) }, true],
      [{ status: "paid", print_stage: "sent_to_print", print_stage_at: ago(90) }, true],
      [{ status: "paid", print_stage: "shipped", print_stage_at: ago(31) }, false],
      [{ status: "paid", print_stage: "shipped", print_stage_at: ago(29) }, true],
      // #2052: часть денег вернули, а книгу так и не отправили
      [{ status: "partially_refunded", updated_at: ago(61) }, false],
      [{ status: "partially_refunded", updated_at: ago(59) }, true],
      [{ status: "partially_refunded", print_stage: "sent_to_print", print_stage_at: ago(90), updated_at: ago(61) }, false],
      [{ status: "partially_refunded", print_stage: "shipped", print_stage_at: ago(5), updated_at: ago(61) }, true],
      [{ status: "paid", updated_at: ago(200) }, true],
    ];
    const rows = await Promise.all(cases.map(async ([set]) => printOrder(set)));
    for (const r of rows) await s.put({ ...r, delivery_enc: "e1:1:x" });
    expect(await s.eraseStale(STALE)).toBe(cases.filter(([, live]) => !live).length);
    expect(await Promise.all(rows.map(async (r) => (await s.get(r.order_id)) !== null))).toEqual(cases.map(([, live]) => live));
  });

  it("П6: заказ общей очереди — 30 дней от последней отправки; перепечатке адрес ещё нужен", async () => {
    const orders = new SqlPrintOrders(db);
    const SEND = ["take", "file_ok", "start_print", "ready", "send"] as const;
    const cases: [string, [PrintMove, number][], boolean][] = [
      ["в печати давно", SEND.slice(0, 3).map((m) => [m, 90]), true],
      ["отправлен 29 дней назад", SEND.map((m) => [m, 29]), true],
      ["отправлен 31 день назад", SEND.map((m) => [m, 31]), false],
      ["доставлен, отправлен 31 день назад", [...SEND.map((m): [PrintMove, number] => [m, 31]), ["deliver", 25]], false],
      ["брак: перепечатывают, первая отправка давно", [...SEND.map((m): [PrintMove, number] => [m, 40]), ["defect", 12], ["reprint", 10]], true],
      ["перепечатали и отправили 5 дней назад", [...SEND.map((m): [PrintMove, number] => [m, 60]), ["defect", 40], ["reprint", 39], ["ready", 6], ["send", 5]], true],
      ["перепечатали и отправили 31 день назад", [...SEND.map((m): [PrintMove, number] => [m, 60]), ["defect", 40], ["reprint", 39], ["ready", 32], ["send", 31]], false],
    ];
    for (const [name, moves, live] of cases) {
      const o = await printOrder({ status: "paid" });
      await s.put({ ...o, delivery_enc: "e1:1:x" });
      const { order } = await orders.create({ source: "family", orderId: o.order_id, familyId: o.family_id, country: "KZ", kind: "standard", copies: 1 });
      for (const [i, [move, days]] of moves.entries()) {
        const r = await orders.move({ id: order.id, move, side: "us", key: `k${i}`, now: new Date(ago(days)), reason: "проверка", tracking: "T-1" });
        expect(r.ok, `${name}: ${move}`).toBe(true);
      }
      await s.eraseStale(STALE);
      expect((await s.get(o.order_id)) !== null, name).toBe(live);
    }
  });

  it("семью удалили — адреса нет, а заказ (без личных данных) остался", async () => {
    const o = await printOrder({ status: "paid" });
    await s.put({ ...o, delivery_enc: "e1:1:x" });
    await db.deleteFrom("families").where("id", "=", o.family_id).execute();
    expect(await s.get(o.order_id)).toBeNull();
    expect(await db.selectFrom("orders").select("id").where("id", "=", o.order_id).executeTakeFirst()).toBeTruthy();
  });

  it("роль сайта без прав: RLS включён, политик нет", async () => {
    const { rows } = await pg.query<{ rls: boolean; policies: number }>(
      "select c.relrowsecurity as rls, (select count(*)::int from pg_policy p where p.polrelid = c.oid) as policies from pg_class c where c.relname = 'print_deliveries'",
    );
    expect(rows[0]).toEqual({ rls: true, policies: 0 });
  });
});
