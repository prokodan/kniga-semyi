// S1а: один контрактный тест PaymentsStore на память и на Kysely (PGlite, все миграции) — путь SQL ведёт себя так же.
// Плюс то, что есть только у базы: начальный прайс миграции, цена АКНЦ в org_prices, «оплачено → права» одной транзакцией,
// перенос demo_orders (legacyAll с is_demo).
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { HELD_REFUND, MemoryPaymentsStore, NET_REFUND, type NewOrder, type PaymentsStore } from "@/lib/payments/store";
import type { Db } from "@/lib/db/sql/core";
import { json } from "@/lib/db/sql/core";
import { migratedPglite, pgliteDb } from "@/lib/db/sql/testing/pglite";
import { defaultPriceBook } from "@/lib/payments/catalog";
import { createDemoProvider } from "@/lib/payments/providers/demo";
import { createPayments } from "@/lib/payments/service";
import { SqlPaymentsStore } from "./sql";

vi.mock("server-only", () => ({}));

let pg: PGlite;
let db: Db;

beforeAll(async () => {
  pg = await migratedPglite();
  ({ db } = pgliteDb(pg));
}, 60_000);
afterAll(async () => {
  await pg.close();
});

async function family(isDemo = false): Promise<string> {
  const id = crypto.randomUUID();
  await db.insertInto("families").values({ id, name: "Тест", is_demo: isDemo }).execute();
  return id;
}

const order = (familyId: string, key: string, amount = 14_900): NewOrder => ({
  family_id: familyId,
  mode: "demo",
  items: [{ sku: "book.digital.standard", title: "Цифровая · Стандарт", unitKzt: amount, discountKzt: 0, totalKzt: amount, rule: null }],
  amount_kzt: amount,
  discount_kzt: 0,
  price_version: "2026-12-05",
  discount_rule: null,
  provider: "demo",
  idempotency_key: key,
});

function contract(name: string, make: () => Promise<{ s: PaymentsStore; fam: () => Promise<string>; drop: (id: string) => Promise<void> }>) {
  describe(`PaymentsStore: ${name}`, () => {
    let s: PaymentsStore;
    let fam: () => Promise<string>;
    let drop: (id: string) => Promise<void>;
    beforeEach(async () => {
      ({ s, fam, drop } = await make());
    });

    it("заказ: тот же ключ идемпотентности — тот же заказ; № растёт; поиск по id, provider_ref и семье", async () => {
      const f = await fam();
      const k = `k-${crypto.randomUUID()}`;
      const a = await s.insertOrder(order(f, k));
      const b = await s.insertOrder(order(f, k, 1));
      expect(a.created).toBe(true);
      expect(b).toMatchObject({ created: false, order: { id: a.order.id, amount_kzt: 14_900 } });
      expect(a.order).toMatchObject({ status: "created", mode: "demo", currency: "KZT", account_id: null, provider_ref: null });
      expect(a.order.items[0]).toMatchObject({ sku: "book.digital.standard", totalKzt: 14_900 });
      const c = await s.insertOrder(order(f, `k-${crypto.randomUUID()}`));
      expect(c.order.number).toBeGreaterThan(a.order.number);
      expect((await s.getOrder(a.order.id))?.id).toBe(a.order.id);
      expect(await s.getOrder(crypto.randomUUID())).toBeNull();
      await s.setStatus(a.order.id, ["created"], { status: "pending", provider_ref: "demo_ref_1" + a.order.id });
      expect((await s.orderByProviderRef("demo", "demo_ref_1" + a.order.id))?.id).toBe(a.order.id);
      expect((await s.ordersOf(f)).map((o) => o.id)).toEqual([c.order.id, a.order.id]);
      expect((await s.recentOrders(1)).length).toBe(1);
    });

    it("статус — сравнение-и-замена: не тот from → null и без изменений", async () => {
      const f = await fam();
      const { order: o } = await s.insertOrder(order(f, `k-${crypto.randomUUID()}`));
      expect(await s.setStatus(o.id, ["pending"], { status: "paid" })).toBeNull();
      expect((await s.setStatus(o.id, ["created"], { status: "pending" }))?.status).toBe("pending");
      expect((await s.getOrder(o.id))?.status).toBe("pending");
    });

    it("оплачено → права (повтор без дублей); возврат → права сняты", async () => {
      const f = await fam();
      const { order: o } = await s.insertOrder(order(f, `k-${crypto.randomUUID()}`));
      const grants = [{ family_id: f, sku: "book.digital.standard", source: "order" as const, order_id: o.id }];
      const paidAt = new Date().toISOString();
      expect((await s.markPaid(o.id, ["created", "pending"], { status: "paid", paid_at: paidAt }, grants))?.status).toBe("paid");
      expect(await s.markPaid(o.id, ["created", "pending"], { status: "paid", paid_at: paidAt }, grants)).toBeNull();
      const ents = await s.entitlementsOf(f);
      expect(ents).toHaveLength(1);
      expect(ents[0]).toMatchObject({ sku: "book.digital.standard", source: "order", order_id: o.id, revoked_at: null });
      expect((await s.markRefunded(o.id, ["paid"], { status: "refunded", refunded_at: new Date().toISOString() }, "test"))?.status).toBe("refunded");
      const after = await s.entitlementsOf(f);
      expect(after[0]!.revoked_at).toBeTruthy();
      expect(after[0]!.revoke_reason).toBe("test");
      expect(await s.revokeOrder(o.id, new Date().toISOString(), "test")).toBe(0);
    });

    it("Т3 сверка: staleOrders — по статусу и возрасту, старые первыми; paidWithoutRights — оплачен, а прав нет", async () => {
      const f = await fam();
      const a = await s.insertOrder(order(f, `k-${crypto.randomUUID()}`));
      const b = await s.insertOrder(order(f, `k-${crypto.randomUUID()}`));
      await s.setStatus(b.order.id, ["created"], { status: "pending", provider_ref: `demo_${b.order.id}` });
      const future = new Date(Date.now() + 3_600_000).toISOString();
      const past = new Date(Date.now() - 3_600_000).toISOString();
      const mine = async (st: ("created" | "pending" | "paid")[], before: string) => (await s.staleOrders(st, before, 1000)).filter((o) => o.family_id === f).map((o) => o.id);
      expect(await mine(["created", "pending"], future)).toEqual([a.order.id, b.order.id]);
      expect(await mine(["pending"], future)).toEqual([b.order.id]);
      expect(await mine(["created", "pending"], past)).toEqual([]); // ещё не «зависли»
      const paidAt = new Date().toISOString();
      await s.markPaid(a.order.id, ["created"], { status: "paid", paid_at: paidAt }, []); // статус записан, права — нет
      const orphan = async () => (await s.paidWithoutRights(past, 1000)).filter((o) => o.family_id === f).map((o) => o.id);
      expect(await orphan()).toEqual([a.order.id]);
      await s.grant([{ family_id: f, sku: "book.digital.standard", source: "order", order_id: a.order.id }]);
      expect(await orphan()).toEqual([]);
      expect(await s.paidWithoutRights(future, 1000)).toEqual([]); // слишком давно — не трогаем
    });

    it("#1896: paidWithoutRights не берёт заказ удалённой семьи — права ей выдать некому; заказ живой семьи рядом остаётся", async () => {
      const [gone, alive] = [await fam(), await fam()];
      const t = new Date().toISOString();
      const past = new Date(Date.now() - 3_600_000).toISOString();
      const a = await s.insertOrder(order(gone, `k-${crypto.randomUUID()}`));
      const b = await s.insertOrder(order(alive, `k-${crypto.randomUUID()}`));
      for (const o of [a, b]) await s.markPaid(o.order.id, ["created"], { status: "paid", paid_at: t }, []);
      await drop(gone);
      const ids = (await s.paidWithoutRights(past, 1000)).map((o) => o.id);
      expect(ids).toContain(b.order.id);
      expect(ids).not.toContain(a.order.id);
      expect((await s.getOrder(a.order.id))?.status).toBe("paid"); // сам заказ остаётся (Р16)
      await expect(s.grant([{ family_id: gone, sku: "book.digital.standard", source: "order", order_id: a.order.id }])).rejects.toThrow();
    });

    it("#2035: семью удалили, пока заказ ждал оплаты: «оплачено» — без прав, с запросом возврата; деньги возвращаются", async () => {
      const f = await fam();
      const [demo, alert] = [createDemoProvider({ secret: "s", flow: "instant", payPageUrl: () => "/pay" }), vi.fn(async () => undefined)];
      const p = createPayments({ store: s, providers: { demo }, defaultProvider: "demo", priceBook: async () => defaultPriceBook(), alert });
      const { order: o } = await p.createOrder({ familyId: f, items: [{ sku: "book.digital.standard" }], idempotencyKey: `k-${crypto.randomUUID()}` });
      const ev = (await p.createPayment(o, { returnUrl: "/r", failUrl: "/f", resultUrl: "/w" })).confirmation!;
      expect(await s.familyExists(f)).toBe(true);
      await drop(f);
      expect(await s.familyExists(f)).toBe(false);
      for (let i = 0; i < 2; i++) expect(await p.handleWebhook("demo", ev.rawBody, ev.signature)).toMatchObject({ ok: true, status: "paid" });
      expect(await s.getOrder(o.id)).toMatchObject({ status: "paid", refund_request_reason: "family_deleted" });
      expect((await s.getOrder(o.id))?.refund_requested_at).toBeTruthy();
      expect(alert).toHaveBeenCalledTimes(1);
      expect(await p.refund(o.id, "family_request")).toMatchObject({ status: "refunded", refunded_kzt: o.amount_kzt });
    });

    it("Т3 метрики: paidBookLines — только позиции книг оплаченных заказов окна, с зачётом, без id семей", async () => {
      const f = await fam();
      const o: NewOrder = {
        ...order(f, `k-${crypto.randomUUID()}`, 24_321),
        items: [
          { sku: "book.print.standard", title: "Печатная · Стандарт", unitKzt: 39_900, discountKzt: 15_579, totalKzt: 24_321, rule: "print_credit", creditKzt: 14_900 },
          { sku: "extra.tale2", title: "Сказка", unitKzt: 0, discountKzt: 0, totalKzt: 0, rule: null },
        ],
      };
      const { order: ord } = await s.insertOrder(o);
      const from = new Date(Date.now() - 60_000).toISOString();
      const to = new Date(Date.now() + 3_600_000).toISOString();
      expect((await s.paidBookLines(from, to, 1000)).filter((l) => l.totalKzt === 24_321)).toEqual([]); // ещё не оплачен
      await s.markPaid(ord.id, ["created"], { status: "paid", paid_at: new Date().toISOString() }, []);
      const lines = (await s.paidBookLines(from, to, 1000)).filter((l) => l.totalKzt === 24_321);
      expect(lines).toEqual([{ sku: "book.print.standard", totalKzt: 24_321, creditKzt: 14_900 }]);
      expect(await s.paidBookLines(new Date(Date.now() + 60_000).toISOString(), to, 1000)).toEqual([]);
    });

    it("#997: связь «книга для ещё одного родственника» → плательщик; группа — плательщик и другие семьи того же плательщика", async () => {
      const [payer, b, c, stranger] = [await fam(), await fam(), await fam(), await fam()];
      expect(await s.payerGroup(b)).toEqual([]); // связи нет
      expect(await s.linkPayer(b, b)).toBe(false); // сама на себя — нет
      expect(await s.linkPayer(b, payer)).toBe(true);
      expect(await s.linkPayer(b, stranger)).toBe(true); // повтор с другим плательщиком первую связь не меняет
      expect(await s.payerGroup(b)).toEqual([payer]);
      await s.linkPayer(c, payer);
      expect((await s.payerGroup(b)).sort()).toEqual([payer, c].sort());
      expect((await s.payerGroup(c)).sort()).toEqual([payer, b].sort());
      expect(await s.payerGroup(payer)).toEqual([]); // у самого плательщика своей связи нет
      // Р2а: книги этого плательщика — без него самого; у книги, за которую платит другая, своих нет
      expect((await s.payerFamilies(payer)).sort()).toEqual([b, c].sort());
      expect(await s.payerFamilies(b)).toEqual([]);
    });

    it("S3d (#1013): один открытый заказ на (семья, товар) — другой ключ возвращает открытый; закрытый не мешает; другая семья — своя", async () => {
      const f = await fam();
      const g = await fam();
      const withKey = (fid: string, k: string) => ({ ...order(fid, k), open_key: "book:main" });
      const a = await s.insertOrder(withKey(f, `k-${crypto.randomUUID()}`));
      expect(a).toMatchObject({ created: true, order: { open_key: "book:main", print_stage: null, refund_requested_at: null } });
      const b = await s.insertOrder(withKey(f, `k-${crypto.randomUUID()}`));
      expect(b).toMatchObject({ created: false, order: { id: a.order.id } });
      expect((await s.openOrder(f, "book:main"))?.id).toBe(a.order.id);
      expect(await s.openOrder(f, "extra.tale2")).toBeNull();
      expect((await s.insertOrder(withKey(g, `k-${crypto.randomUUID()}`))).created).toBe(true);
      // конкурентно: три вставки разом — одна строка
      const h = await fam();
      const many = await Promise.all([1, 2, 3].map(() => s.insertOrder(withKey(h, `k-${crypto.randomUUID()}`))));
      expect(new Set(many.map((r) => r.order.id)).size).toBe(1);
      expect(many.filter((r) => r.created)).toHaveLength(1);
      // закрыли — следующий заказ того же товара новый
      await s.setStatus(a.order.id, ["created", "pending"], { status: "cancelled" });
      expect(await s.openOrder(f, "book:main")).toBeNull();
      expect((await s.insertOrder(withKey(f, `k-${crypto.randomUUID()}`))).created).toBe(true);
    });

    it("S3d (#1015): статус печати — сравнение-и-замена, только у оплаченного; очередь печати; двойная оплата без прав сверкой не трогается", async () => {
      const f = await fam();
      const print: NewOrder = {
        ...order(f, `k-${crypto.randomUUID()}`, 39_900),
        items: [{ sku: "book.print.standard", title: "Печатная · Стандарт", unitKzt: 39_900, discountKzt: 0, totalKzt: 39_900, rule: null }],
      };
      const { order: o } = await s.insertOrder(print);
      const t = new Date().toISOString();
      expect(await s.setPrintStage(o.id, [null], "sent_to_print", t)).toBeNull(); // не оплачен
      await s.markPaid(o.id, ["created"], { status: "paid", paid_at: t }, []);
      const inQueue = async () => (await s.printQueue(1000)).filter((x) => x.family_id === f).map((x) => x.print_stage);
      expect(await inQueue()).toEqual([null]);
      expect(await s.setPrintStage(o.id, ["sent_to_print"], "shipped", t)).toBeNull(); // не по порядку
      expect(await s.setPrintStage(o.id, [null], "sent_to_print", t)).toMatchObject({ print_stage: "sent_to_print" });
      expect((await s.getOrder(o.id))?.print_stage_at).toBeTruthy();
      expect(await s.setPrintStage(o.id, [null], "sent_to_print", t)).toBeNull(); // повтор — уже другая отметка
      expect(await inQueue()).toEqual(["sent_to_print"]);
      expect(await s.setPrintStage(o.id, ["sent_to_print"], "shipped", t)).toMatchObject({ print_stage: "shipped" });
      expect(await inQueue()).toEqual([]);
      // цифра в очередь печати не попадает
      const d = await s.insertOrder(order(f, `k-${crypto.randomUUID()}`));
      await s.markPaid(d.order.id, ["created"], { status: "paid", paid_at: t }, []);
      expect(await inQueue()).toEqual([]);
      // «двойная оплата»: оплачен без прав с заявкой duplicate — сверка не дописывает права
      const past = new Date(Date.now() - 3_600_000).toISOString();
      const dup = await s.insertOrder(order(f, `k-${crypto.randomUUID()}`));
      await s.markPaid(dup.order.id, ["created"], { status: "paid", paid_at: t, refund_requested_at: t, refund_request_reason: "duplicate" }, []);
      const orphans = (await s.paidWithoutRights(past, 1000)).filter((x) => x.family_id === f).map((x) => x.id);
      expect(orphans).toContain(d.order.id);
      expect(orphans).not.toContain(dup.order.id);
      expect((await s.getOrder(dup.order.id))?.refund_request_reason).toBe("duplicate");
    });

    it("Т7а (#1041): markDuplicate — только оплаченный и один раз: заявка duplicate, права сняты", async () => {
      const f = await fam();
      const { order: o } = await s.insertOrder(order(f, `k-${crypto.randomUUID()}`));
      const t = new Date().toISOString();
      expect(await s.markDuplicate(o.id, t)).toBeNull(); // ещё не оплачен
      await s.markPaid(o.id, ["created"], { status: "paid", paid_at: t }, [{ family_id: f, sku: "book.digital.standard", source: "order", order_id: o.id }]);
      const d = await s.markDuplicate(o.id, t);
      expect(d).toMatchObject({ id: o.id, status: "paid", refund_request_reason: "duplicate" });
      expect(d?.refund_requested_at).toBeTruthy();
      expect(await s.markDuplicate(o.id, t)).toBeNull(); // второй обработчик возврат не повторяет
      expect((await s.entitlementsOf(f)).every((e) => e.revoked_at && e.revoke_reason === "duplicate")).toBe(true);
    });

    it("П2 (#1055): возврат за вычетом скидки второй книги закрывает заказ; удержанное возвращается позже и только один раз", async () => {
      const f = await fam();
      const { order: o } = await s.insertOrder(order(f, `k-${crypto.randomUUID()}`));
      const t = new Date().toISOString();
      await s.markPaid(o.id, ["created"], { status: "paid", paid_at: t }, [{ family_id: f, sku: "book.digital.standard", source: "order", order_id: o.id }]);
      const net = await s.openRefund({ order_id: o.id, amount_kzt: 11_920, reason_code: NET_REFUND, requested_by: "operator:adm" });
      const closed = await s.settleRefund(net.refund.id, "net-1", t, "family_request");
      expect(closed).toMatchObject({ status: "refunded", refunded_kzt: 11_920 });
      expect(closed?.refunded_at).toBeTruthy();
      expect((await s.entitlementsOf(f)).every((e) => e.revoked_at)).toBe(true);
      expect(await s.settleRefund(net.refund.id, "net-1", t, "family_request")).toBeNull();
      const back = await s.openRefund({ order_id: o.id, amount_kzt: 2_980, reason_code: HELD_REFUND, requested_by: "system:second-book" });
      expect(await s.settleRefund(back.refund.id, "net-2", t, HELD_REFUND)).toMatchObject({ status: "refunded", refunded_kzt: 14_900, refunded_at: closed?.refunded_at });
      expect(await s.settleRefund(back.refund.id, "net-2", t, HELD_REFUND)).toBeNull();
    });

    it("Т12 (#1126): частичный возврат — строка refunds, refunded_kzt, partially_refunded без снятия прав; остаток → refunded и права сняты", async () => {
      const f = await fam();
      const { order: o } = await s.insertOrder(order(f, `k-${crypto.randomUUID()}`)); // 14 900
      const t = new Date().toISOString();
      await s.markPaid(o.id, ["created"], { status: "paid", paid_at: t }, [{ family_id: f, sku: "book.digital.standard", source: "order", order_id: o.id }]);
      const r1 = await s.openRefund({ order_id: o.id, amount_kzt: 5_000, reason_code: "defect", requested_by: "operator:adm" });
      expect(r1).toMatchObject({ created: true, refund: { status: "requested", amount_kzt: 5_000, provider_refund_id: null, done_at: null } });
      // тот же открытый возврат (сумма и причина) — он же; другая сумма — новая строка
      expect(await s.openRefund({ order_id: o.id, amount_kzt: 5_000, reason_code: "defect", requested_by: "operator:adm" })).toMatchObject({ created: false, refund: { id: r1.refund.id } });
      expect((await s.openRefund({ order_id: o.id, amount_kzt: 100, reason_code: "defect", requested_by: "operator:adm" })).created).toBe(true);
      const partial = await s.settleRefund(r1.refund.id, "pr-1", t, "defect");
      expect(partial).toMatchObject({ status: "partially_refunded", refunded_kzt: 5_000, refunded_at: null });
      expect((await s.entitlementsOf(f)).every((e) => !e.revoked_at)).toBe(true);
      // повтор доведения того же возврата — тот же итог, ничего не удвоилось
      expect(await s.settleRefund(r1.refund.id, "pr-1", t, "defect")).toMatchObject({ status: "partially_refunded", refunded_kzt: 5_000 });
      const done = (await s.refundsOf(o.id)).filter((r) => r.status === "done");
      expect(done).toMatchObject([{ id: r1.refund.id, provider_refund_id: "pr-1", amount_kzt: 5_000, reason_code: "defect" }]);
      expect(done[0]!.done_at).toBeTruthy();
      // провайдер отказал по второй строке — сумма свободна, заказ не меняется
      const open2 = (await s.refundsOf(o.id)).find((r) => r.status === "requested")!;
      await s.failRefund(open2.id, t);
      expect((await s.refundsOf(o.id)).find((r) => r.id === open2.id)?.status).toBe("failed");
      expect((await s.getOrder(o.id))?.refunded_kzt).toBe(5_000);
      // остаток 9 900 → полный возврат: refunded, refunded_at, права сняты
      const rest = await s.openRefund({ order_id: o.id, amount_kzt: 9_900, reason_code: "defect", requested_by: "operator:adm" });
      const full = await s.settleRefund(rest.refund.id, "pr-2", t, "defect");
      expect(full).toMatchObject({ status: "refunded", refunded_kzt: 14_900 });
      expect(full?.refunded_at).toBeTruthy();
      expect((await s.entitlementsOf(f)).every((e) => e.revoked_at && e.revoke_reason === "defect")).toBe(true);
      // возвращённый заказ дальше не пересчитывается
      expect(await s.settleRefund(rest.refund.id, "pr-2", t, "defect")).toBeNull();
    });

    it("Т12 (#1126): частично возвращённый заказ — всё ещё оплачен: печать отмечается, выручка окна — по остатку", async () => {
      const f = await fam();
      const { order: o } = await s.insertOrder({ ...order(f, `k-${crypto.randomUUID()}`, 39_900), items: [{ sku: "book.print.standard", title: "Печатная · Стандарт", unitKzt: 39_900, discountKzt: 0, totalKzt: 39_900, rule: null }] });
      const t = new Date().toISOString();
      await s.markPaid(o.id, ["created"], { status: "paid", paid_at: t }, [{ family_id: f, sku: "book.print.standard", source: "order", order_id: o.id }]);
      const before = (await s.paidTotals("2000-01-01T00:00:00Z", "2100-01-01T00:00:00Z")).demo;
      const r = await s.openRefund({ order_id: o.id, amount_kzt: 9_900, reason_code: "defect", requested_by: "operator:adm" });
      await s.settleRefund(r.refund.id, `pr-${crypto.randomUUID()}`, t, "defect");
      const after = (await s.paidTotals("2000-01-01T00:00:00Z", "2100-01-01T00:00:00Z")).demo;
      expect(after.orders).toBe(before.orders);
      expect(after.kzt).toBe(before.kzt - 9_900);
      expect((await s.setPrintStage(o.id, [null], "sent_to_print", t))?.print_stage).toBe("sent_to_print");
      expect((await s.printQueue(500)).some((x) => x.id === o.id)).toBe(true);
    });

    it("#2052: заказ удалённой семьи и двойная оплата печатью не становятся: в очереди их нет, отметку «в типографии» не поставить", async () => {
      const t = new Date().toISOString();
      const put = async (reason: string | null) => {
        const f = await fam();
        const { order: o } = await s.insertOrder({ ...order(f, `k-${crypto.randomUUID()}`, 39_900), items: [{ sku: "book.print.standard", title: "Печатная · Стандарт", unitKzt: 39_900, discountKzt: 0, totalKzt: 39_900, rule: null }] });
        await s.markPaid(o.id, ["created"], { status: "paid", paid_at: t, ...(reason ? { refund_requested_at: t, refund_request_reason: reason } : {}) }, []);
        if (reason === "family_deleted") await drop(f);
        return o.id;
      };
      const [gone, twice, asked, live] = [await put("family_deleted"), await put("duplicate"), await put("changed_mind"), await put(null)];
      const queue = (await s.printQueue(1000)).map((o) => o.id);
      expect(queue).toContain(live);
      expect(queue).toContain(asked); // семья попросила вернуть — решает оператор, заказ на месте
      expect(queue).not.toContain(gone);
      expect(queue).not.toContain(twice);
      const p = createPayments({ store: s, providers: {}, defaultProvider: "demo", priceBook: async () => defaultPriceBook() });
      for (const id of [gone, twice]) {
        await expect(p.setPrintStage(id, "sent_to_print")).rejects.toMatchObject({ code: "not_print" });
        expect((await s.getOrder(id))?.print_stage ?? null).toBeNull();
      }
      expect((await p.setPrintStage(live, "sent_to_print")).print_stage).toBe("sent_to_print");
    });

    it("уведомление провайдера — один раз (provider, event_id)", async () => {
      const e = { provider: "demo", event_id: `evt-${crypto.randomUUID()}`, order_id: null, kind: "paid" as const, amount_kzt: 100, body_hash: "a".repeat(64) };
      expect(await s.recordEvent(e)).toBe(true);
      expect(await s.recordEvent(e)).toBe(false);
      expect(await s.recordEvent({ ...e, provider: "halyk" })).toBe(true);
    });
  });
}

contract("память", async () => {
  const s = new MemoryPaymentsStore();
  return { s, fam: async () => crypto.randomUUID(), drop: async (id) => void s.goneFamilies.add(id) };
});
contract("Kysely (PGlite)", async () => ({
  s: new SqlPaymentsStore(db),
  fam: () => family(),
  drop: async (id) => void (await db.deleteFrom("families").where("id", "=", id).execute()),
}));

describe("только база", () => {
  it("#997: family_payers — права service_role и RLS; удаление семьи удаляет связь", async () => {
    const { rows } = await pg.query<{ ok: boolean; rls: boolean }>(
      "select has_table_privilege('service_role', 'public.family_payers', 'select,insert,update,delete') as ok, relrowsecurity as rls from pg_class where relname = 'family_payers'",
    );
    expect(rows[0]).toEqual({ ok: true, rls: true });
    const s = new SqlPaymentsStore(db);
    const [payer, kid] = [await family(), await family()];
    await s.linkPayer(kid, payer);
    await db.deleteFrom("families").where("id", "=", payer).execute();
    expect(await s.payerGroup(kid)).toEqual([]);
  });

  it("начальный прайс миграции: цены экономики 05.12, «скоро» — active = false; цена АКНЦ — в org_prices", async () => {
    const s = new SqlPaymentsStore(db);
    const rows = await s.prices(new Date().toISOString());
    const by = Object.fromEntries(rows.map((r) => [r.sku, r]));
    expect([by["book.digital.short"]?.amount_kzt, by["book.digital.standard"]?.amount_kzt, by["book.digital.full"]?.amount_kzt]).toEqual([12_900, 14_900, 16_900]);
    expect(by["extra.video"]?.active).toBe(false);
    expect(by["sub.family_plus.year"]).toMatchObject({ amount_kzt: 9_900, active: false });
    expect(await s.prices("2026-01-01T00:00:00.000Z")).toEqual([]);
    expect(await s.orgPrices("akcc", new Date().toISOString())).toEqual({ "book.print.standard": 27_900 });
    expect(await s.orgPrices("other", new Date().toISOString())).toEqual({});
  });

  it("новая строка цены с более поздней даты перекрывает старую (история цен)", async () => {
    await db.insertInto("prices").values({ sku: "extra.tale2", kind: "extra", amount_kzt: 7_900, version: "2027-01", valid_from: "2027-01-01T00:00:00Z" }).execute();
    const s = new SqlPaymentsStore(db);
    const at = (iso: string) => s.prices(iso).then((r) => r.find((x) => x.sku === "extra.tale2")?.amount_kzt);
    expect(await at("2026-12-20T00:00:00.000Z")).toBe(6_900);
    expect(await at("2027-02-01T00:00:00.000Z")).toBe(7_900);
    await db.deleteFrom("prices").where("version", "=", "2027-01").execute();
  });

  it("Т7а (#1041): два уведомления по двум заказам одного товара одновременно — замок «семья + товар»: одно право, один возврат", async () => {
    const s = new SqlPaymentsStore(db);
    const lockSpy = vi.spyOn(s, "serialize");
    const f = await family();
    const demo = createDemoProvider({ secret: "t7a", flow: "redirect", payPageUrl: (i) => `/pay?order=${i.orderId}` });
    const alerts: string[] = [];
    let clock = Date.now();
    const p = createPayments({
      store: s,
      providers: { demo },
      defaultProvider: "demo",
      priceBook: async () => defaultPriceBook(),
      now: () => new Date((clock += 1_000)),
      alert: async (_k, text) => void alerts.push(text),
    });
    const urls = { returnUrl: "/r", failUrl: "/f", resultUrl: "/w" };
    const a = (await p.createPayment((await p.createOrder({ familyId: f, items: [{ sku: "book.digital.standard" }], idempotencyKey: `k-${crypto.randomUUID()}` })).order, urls)).order;
    const b = (await p.createPayment((await p.createOrder({ familyId: f, items: [{ sku: "book.digital.full" }], idempotencyKey: `k-${crypto.randomUUID()}` })).order, urls)).order;
    expect((await s.getOrder(a.id))?.status).toBe("cancelled");
    const ev = (o: typeof a) => demo.event({ kind: "paid", provider_ref: o.provider_ref!, order_id: o.id, amount_kzt: o.amount_kzt });
    const [ea, eb] = [ev(a), ev(b)];
    await Promise.all([p.handleWebhook("demo", ea.rawBody, ea.signature), p.handleWebhook("demo", eb.rawBody, eb.signature)]);
    expect(lockSpy).toHaveBeenCalledTimes(2);
    expect(lockSpy.mock.calls[0]![0]).toBe(`pay:${f}:book:main`);
    const rows = await s.ordersOf(f);
    expect(rows.filter((o) => o.status === "paid")).toHaveLength(1);
    expect(rows.filter((o) => o.status === "refunded" && o.refund_request_reason === "duplicate")).toHaveLength(1);
    expect((await s.entitlementsOf(f)).filter((e) => !e.revoked_at)).toHaveLength(1);
    expect(alerts).toHaveLength(1);
  });

  it("Т12 (#1126): refunds — grant service_role и RLS; возвращено не больше суммы заказа; provider_refund_id уникален в пределах заказа", async () => {
    const s = new SqlPaymentsStore(db);
    const f = await family();
    const { order: o } = await s.insertOrder(order(f, `k-${crypto.randomUUID()}`, 1_000));
    const meta = await pg.query<{ relrowsecurity: boolean }>("select relrowsecurity from pg_class where relname = 'refunds' and relnamespace = 'public'::regnamespace");
    expect(meta.rows[0]?.relrowsecurity).toBe(true);
    const grant = await pg.query<{ ok: boolean }>("select has_table_privilege('service_role', 'public.refunds', 'insert') as ok");
    expect(grant.rows[0]?.ok).toBe(true);
    await expect(db.updateTable("orders").set({ refunded_kzt: 1_001 }).where("id", "=", o.id).execute()).rejects.toThrow();
    const a = await s.openRefund({ order_id: o.id, amount_kzt: 100, reason_code: "defect", requested_by: "operator:adm" });
    const b = await s.openRefund({ order_id: o.id, amount_kzt: 200, reason_code: "defect", requested_by: "operator:adm" });
    await db.updateTable("refunds").set({ provider_refund_id: "same" }).where("id", "=", a.refund.id).execute();
    await expect(db.updateTable("refunds").set({ provider_refund_id: "same" }).where("id", "=", b.refund.id).execute()).rejects.toThrow();
  });

  it("markPaid — одна транзакция: права не записались (нет семьи) → статус откатился", async () => {
    const s = new SqlPaymentsStore(db);
    const f = await family();
    const { order: o } = await s.insertOrder(order(f, `k-${crypto.randomUUID()}`));
    const ghost = crypto.randomUUID(); // семьи нет — внешний ключ entitlements упадёт
    await expect(s.markPaid(o.id, ["created"], { status: "paid" }, [{ family_id: ghost, sku: "book.digital.standard", source: "order", order_id: o.id }])).rejects.toThrow(/entitlements/);
    expect((await s.getOrder(o.id))?.status).toBe("created");
  });

  it("старые демо-заказы: только paid_demo, с is_demo семьи; удалённой семьи нет", async () => {
    const s = new SqlPaymentsStore(db);
    const demo = await family(true);
    const real = await family(false);
    await db
      .insertInto("demo_orders")
      .values([
        { family_id: demo, product: "digital", amount_kzt: 14_900, extras: json(["plan:digital-2"]), status: "paid_demo" },
        { family_id: real, product: "tale2", amount_kzt: 6_900, extras: json(["tale2"]), status: "paid_demo" },
        { family_id: real, product: "print", amount_kzt: 39_900, extras: json([]), status: "created" },
      ])
      .execute();
    const all = (await s.legacyAll()).filter((r) => r.family_id === demo || r.family_id === real);
    expect(all.map((r) => [r.family_id === demo ? "demo" : "real", r.product, r.extras, r.amount_kzt, r.is_demo])).toEqual([
      ["demo", "digital", ["plan:digital-2"], 14_900, true],
      ["real", "tale2", ["tale2"], 6_900, false],
    ]);
    expect((await s.legacyOrders(real)).map((r) => r.product)).toEqual(["tale2"]);
  });
});

describe("Т3: воронка «оплачено» для бота — семьи (не демо) окна с оплаченной книгой", () => {
  const W = { from: "2020-03-01T00:00:00.000Z", to: "2020-04-01T00:00:00.000Z" };
  const inW = "2020-03-10T00:00:00.000Z";
  const grant = (f: string, sku: string, source: "order" | "migration" | "gift" | "demo" | "org") => ({ family_id: f, sku, source, order_id: null as string | null });

  it("Kysely: считаются семьи окна с book.* из заказа или переноса; подарок, демо-семья, возврат и чужое окно — нет", async () => {
    const s = new SqlPaymentsStore(db);
    const mk = async (created: string, isDemo = false) => {
      const id = crypto.randomUUID();
      await db.insertInto("families").values({ id, name: "Тест", is_demo: isDemo, created_at: created }).execute();
      return id;
    };
    const paid = await mk(inW);
    const migrated = await mk(inW);
    const gifted = await mk(inW);
    const demoFam = await mk(inW, true);
    const outside = await mk("2020-05-01T00:00:00.000Z");
    const refunded = await mk(inW);
    await s.grant([grant(paid, "book.print.standard", "order"), grant(migrated, "book.digital.standard", "migration"), grant(gifted, "book.digital.full", "gift")]);
    await s.grant([grant(demoFam, "book.digital.standard", "order"), grant(outside, "book.digital.standard", "order"), grant(refunded, "book.digital.standard", "order")]);
    await s.grant([grant(paid, "book.digital.short", "order")]);
    await db.updateTable("entitlements").set({ revoked_at: new Date().toISOString() }).where("family_id", "=", refunded).execute();
    expect(await s.paidBookFamilies(W.from, W.to)).toBe(2);
    expect(await s.paidBookFamilies("2020-05-01T00:00:00.000Z", "2020-06-01T00:00:00.000Z")).toBe(1);
  });

  it("S3d (#1000): живые и демо раздельно — режим заказа; перенос demo_orders — демо; суммы оплат по режиму", async () => {
    const s = new SqlPaymentsStore(db);
    const mk = async () => {
      const id = crypto.randomUUID();
      await db.insertInto("families").values({ id, name: "Тест", is_demo: false, created_at: "2020-07-10T00:00:00.000Z" }).execute();
      return id;
    };
    const [live, demo, migrated] = [await mk(), await mk(), await mk()];
    const paidAt = "2020-07-11T00:00:00.000Z";
    const lo = await s.insertOrder({ ...order(live, `k-${crypto.randomUUID()}`), mode: "live" });
    const dO = await s.insertOrder({ ...order(demo, `k-${crypto.randomUUID()}`, 12_900), mode: "demo" });
    await s.markPaid(lo.order.id, ["created"], { status: "paid", paid_at: paidAt }, [{ family_id: live, sku: "book.digital.standard", source: "order", order_id: lo.order.id }]);
    await s.markPaid(dO.order.id, ["created"], { status: "paid", paid_at: paidAt }, [{ family_id: demo, sku: "book.digital.standard", source: "order", order_id: dO.order.id }]);
    await s.grant([grant(migrated, "book.digital.standard", "migration")]);
    const W2 = { from: "2020-07-01T00:00:00.000Z", to: "2020-08-01T00:00:00.000Z" };
    expect(await s.paidBookFamilies(W2.from, W2.to)).toBe(3);
    expect(await s.paidBookFamilies(W2.from, W2.to, "live")).toBe(1);
    expect(await s.paidBookFamilies(W2.from, W2.to, "demo")).toBe(2);
    expect(await s.paidTotals(W2.from, W2.to)).toEqual({ live: { orders: 1, kzt: 14_900 }, demo: { orders: 1, kzt: 12_900 } });
    expect((await s.paidBookLines(W2.from, W2.to, 100, "live")).map((l) => l.totalKzt)).toEqual([14_900]);
    expect((await s.paidBookLines(W2.from, W2.to, 100)).map((l) => l.totalKzt).sort()).toEqual([12_900, 14_900]);

    const m = new MemoryPaymentsStore();
    m.families.push({ id: live, created_at: "2020-07-10T00:00:00.000Z", is_demo: false }, { id: demo, created_at: "2020-07-10T00:00:00.000Z", is_demo: false }, { id: migrated, created_at: "2020-07-10T00:00:00.000Z", is_demo: false });
    const ml = await m.insertOrder({ ...order(live, "k-live-1"), mode: "live" });
    const md = await m.insertOrder({ ...order(demo, "k-demo-1", 12_900), mode: "demo" });
    await m.markPaid(ml.order.id, ["created"], { status: "paid", paid_at: paidAt }, [{ family_id: live, sku: "book.digital.standard", source: "order", order_id: ml.order.id }]);
    await m.markPaid(md.order.id, ["created"], { status: "paid", paid_at: paidAt }, [{ family_id: demo, sku: "book.digital.standard", source: "order", order_id: md.order.id }]);
    await m.grant([grant(migrated, "book.digital.standard", "migration")]);
    expect([await m.paidBookFamilies(W2.from, W2.to, "live"), await m.paidBookFamilies(W2.from, W2.to, "demo")]).toEqual([1, 2]);
    expect(await m.paidTotals(W2.from, W2.to)).toEqual({ live: { orders: 1, kzt: 14_900 }, demo: { orders: 1, kzt: 12_900 } });
  });

  it("память: та же логика по заданным семьям", async () => {
    const s = new MemoryPaymentsStore();
    s.families.push({ id: "a", created_at: inW, is_demo: false }, { id: "b", created_at: inW, is_demo: true }, { id: "c", created_at: "2020-05-01T00:00:00.000Z", is_demo: false });
    await s.grant([grant("a", "book.digital.standard", "order"), grant("b", "book.digital.standard", "order"), grant("c", "book.digital.standard", "order")]);
    expect(await s.paidBookFamilies(W.from, W.to)).toBe(1);
  });
});
