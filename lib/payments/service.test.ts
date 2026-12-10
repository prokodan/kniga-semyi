// S1а: сервис оплаты на памяти — заказ → платёж демо → уведомление → paid + права; идемпотентность уведомления и
// заказа; переходы статусов; неверная подпись и сумма; возврат снимает права; вторая книга; совместимость с demo_orders.
import { describe, expect, it } from "vitest";
import { defaultPriceBook } from "./catalog";
import { canTransition } from "./port";
import { createDemoProvider } from "./providers/demo";
import { createPayments, legacySkus, PaymentError } from "./service";
import { MemoryPaymentsStore } from "./store";

const SECRET = "test-secret";
const FAM = "11111111-1111-4111-8111-111111111111";
const URLS = { returnUrl: "/r", failUrl: "/f", resultUrl: "/w" };

function setup(flow: "instant" | "redirect" = "instant") {
  const store = new MemoryPaymentsStore();
  const demo = createDemoProvider({ secret: SECRET, flow, payPageUrl: (i) => `/pay?order=${i.orderId}` });
  const p = createPayments({ store, providers: { demo }, defaultProvider: "demo", priceBook: async () => defaultPriceBook() });
  return { store, demo, p };
}

let n = 0;
const key = () => `test-key-${++n}`;

/** Купить и провести демо-уведомление (как ручка /api/checkout). */
async function buy(s: ReturnType<typeof setup>, sku: string, extra: Partial<Parameters<typeof s.p.createOrder>[0]> = {}) {
  const r = await s.p.createOrder({ familyId: FAM, items: [{ sku }], idempotencyKey: key(), ...extra });
  const start = await s.p.createPayment(r.order, URLS);
  if (start.confirmation) await s.p.handleWebhook("demo", start.confirmation.rawBody, start.confirmation.signature);
  return (await s.p.getStatus(r.order.id))!;
}

describe("заказ → платёж → уведомление → права", () => {
  it("демо instant: created → pending → paid, право на книгу, событие записано", async () => {
    const s = setup();
    const r = await s.p.createOrder({ familyId: FAM, items: [{ sku: "book.digital.standard" }], idempotencyKey: key() });
    expect(r).toMatchObject({ created: true, order: { status: "created", amount_kzt: 14_900, mode: "demo", provider: "demo", price_version: "2026-12-05" } });
    const start = await s.p.createPayment(r.order, URLS);
    expect(start.order.status).toBe("pending");
    expect(start.order.provider_ref).toMatch(/^demo_/);
    expect(start.redirectUrl).toBeNull();
    expect(await s.p.rightState(FAM, "book")).toBe("none");
    const w = await s.p.handleWebhook("demo", start.confirmation!.rawBody, start.confirmation!.signature);
    expect(w).toEqual({ ok: true, duplicate: false, status: "paid" });
    expect(await s.p.rightState(FAM, "book")).toBe("active");
    expect(await s.p.rightState(FAM, "print")).toBe("none");
    expect(s.store.entitlements).toHaveLength(1);
    expect(s.store.entitlements[0]).toMatchObject({ sku: "book.digital.standard", source: "order", order_id: r.order.id });
    expect(s.store.events).toHaveLength(1);
    expect(s.store.events[0]!.body_hash).toMatch(/^[0-9a-f]{64}$/);
  });

  it("демо redirect: адрес страницы оплаты, права только после уведомления", async () => {
    const s = setup("redirect");
    const r = await s.p.createOrder({ familyId: FAM, items: [{ sku: "extra.tale2" }], idempotencyKey: key() });
    const start = await s.p.createPayment(r.order, URLS);
    expect(start.redirectUrl).toBe(`/pay?order=${r.order.id}`);
    expect(start.confirmation).toBeNull();
    expect(await s.p.rightState(FAM, "tale2")).toBe("none");
    const ev = s.demo.event({ kind: "paid", provider_ref: start.order.provider_ref!, order_id: r.order.id, amount_kzt: 6_900 });
    expect((await s.p.handleWebhook("demo", ev.rawBody, ev.signature)).status).toBe("paid");
    expect(await s.p.rightState(FAM, "tale2")).toBe("active");
  });

  it("уведомление идемпотентно: три раза — одно право, одно событие, повтор помечен", async () => {
    const s = setup("redirect");
    const r = await s.p.createOrder({ familyId: FAM, items: [{ sku: "book.print.standard" }], idempotencyKey: key() });
    const start = await s.p.createPayment(r.order, URLS);
    const ev = s.demo.event({ event_id: "evt-1", kind: "paid", provider_ref: start.order.provider_ref!, order_id: r.order.id, amount_kzt: 39_900 });
    const results = [];
    for (let i = 0; i < 3; i++) results.push(await s.p.handleWebhook("demo", ev.rawBody, ev.signature));
    expect(results.map((x) => [x.ok, x.duplicate, x.status])).toEqual([
      [true, false, "paid"],
      [true, true, "paid"],
      [true, true, "paid"],
    ]);
    expect(s.store.entitlements).toHaveLength(1);
    expect(s.store.events).toHaveLength(1);
    expect(await s.p.rightState(FAM, "print")).toBe("active");
  });

  it("повтор уведомления доводит оборванный шаг: оплачено, но права не записались", async () => {
    const s = setup("redirect");
    const r = await s.p.createOrder({ familyId: FAM, items: [{ sku: "book.digital.full" }], idempotencyKey: key() });
    const start = await s.p.createPayment(r.order, URLS);
    // «упали» между статусом и правами
    await s.store.setStatus(r.order.id, ["pending"], { status: "paid", paid_at: new Date().toISOString() });
    expect(s.store.entitlements).toHaveLength(0);
    const ev = s.demo.event({ kind: "paid", provider_ref: start.order.provider_ref!, order_id: r.order.id, amount_kzt: 16_900 });
    expect((await s.p.handleWebhook("demo", ev.rawBody, ev.signature)).status).toBe("paid");
    expect(s.store.entitlements).toHaveLength(1);
  });

  it("неверная подпись, чужой провайдер, неизвестный заказ, не та сумма — ничего не меняется", async () => {
    const s = setup("redirect");
    const r = await s.p.createOrder({ familyId: FAM, items: [{ sku: "book.digital.short" }], idempotencyKey: key() });
    const start = await s.p.createPayment(r.order, URLS);
    const ev = s.demo.event({ kind: "paid", provider_ref: start.order.provider_ref!, order_id: r.order.id, amount_kzt: 12_900 });
    expect(await s.p.handleWebhook("demo", ev.rawBody, "0".repeat(64))).toEqual({ ok: false, code: "bad_signature" });
    expect(await s.p.handleWebhook("demo", ev.rawBody, null)).toEqual({ ok: false, code: "bad_signature" });
    expect(await s.p.handleWebhook("halyk", ev.rawBody, ev.signature)).toEqual({ ok: false, code: "unknown_provider" });
    const other = s.demo.event({ kind: "paid", provider_ref: "demo_x", order_id: "22222222-2222-4222-8222-222222222222", amount_kzt: 12_900 });
    expect((await s.p.handleWebhook("demo", other.rawBody, other.signature)).code).toBe("unknown_order");
    const cheap = s.demo.event({ kind: "paid", provider_ref: start.order.provider_ref!, order_id: r.order.id, amount_kzt: 1 });
    expect((await s.p.handleWebhook("demo", cheap.rawBody, cheap.signature)).code).toBe("amount_mismatch");
    expect((await s.p.getStatus(r.order.id))!.status).toBe("pending");
    expect(s.store.entitlements).toHaveLength(0);
  });

  it("переходы статусов: failed → (поздняя оплата) paid → refunded; из refunded — никуда", async () => {
    expect(canTransition("created", "pending")).toBe(true);
    expect(canTransition("pending", "paid")).toBe(true);
    expect(canTransition("paid", "refunded")).toBe(true);
    expect(canTransition("failed", "paid")).toBe(true);
    expect(canTransition("paid", "pending")).toBe(false);
    expect(canTransition("refunded", "paid")).toBe(false);
    const s = setup("redirect");
    const r = await s.p.createOrder({ familyId: FAM, items: [{ sku: "book.digital.short" }], idempotencyKey: key() });
    const start = await s.p.createPayment(r.order, URLS);
    const fail = s.demo.event({ kind: "failed", provider_ref: start.order.provider_ref!, order_id: r.order.id, amount_kzt: 12_900 });
    expect((await s.p.handleWebhook("demo", fail.rawBody, fail.signature)).status).toBe("failed");
    expect(await s.p.rightState(FAM, "book")).toBe("none");
    const late = s.demo.event({ kind: "paid", provider_ref: start.order.provider_ref!, order_id: r.order.id, amount_kzt: 12_900 });
    expect((await s.p.handleWebhook("demo", late.rawBody, late.signature)).status).toBe("paid");
    await s.p.refund(r.order.id, "test");
    const again = s.demo.event({ kind: "paid", provider_ref: start.order.provider_ref!, order_id: r.order.id, amount_kzt: 12_900 });
    expect((await s.p.handleWebhook("demo", again.rawBody, again.signature)).status).toBe("refunded");
    expect(await s.p.rightState(FAM, "book")).toBe("revoked");
  });
});

describe("возврат", () => {
  it("снимает права заказа: книга → revoked, стена оплаты снова на месте; повтор возврата — без ошибок", async () => {
    const s = setup();
    const o = await buy(s, "book.digital.standard");
    expect(o.status).toBe("paid");
    const done = await s.p.refund(o.id, "family_request");
    expect(done).toMatchObject({ status: "refunded" });
    expect(done.refunded_at).toBeTruthy();
    expect(await s.p.rightState(FAM, "book")).toBe("revoked");
    expect(s.store.entitlements[0]).toMatchObject({ revoke_reason: "family_request" });
    expect((await s.p.refund(o.id, "family_request")).status).toBe("refunded");
    expect(s.store.events.filter((e) => e.kind === "refunded")).toHaveLength(1);
  });

  it("вернуть можно только оплаченный; уведомление провайдера «refunded» тоже снимает права", async () => {
    const s = setup("redirect");
    const r = await s.p.createOrder({ familyId: FAM, items: [{ sku: "extra.tale2" }], idempotencyKey: key() });
    await expect(s.p.refund(r.order.id, "test")).rejects.toBeInstanceOf(PaymentError);
    const start = await s.p.createPayment(r.order, URLS);
    const paid = s.demo.event({ kind: "paid", provider_ref: start.order.provider_ref!, order_id: r.order.id, amount_kzt: 6_900 });
    await s.p.handleWebhook("demo", paid.rawBody, paid.signature);
    expect(await s.p.rightState(FAM, "tale2")).toBe("active");
    const back = s.demo.event({ kind: "refunded", provider_ref: start.order.provider_ref!, order_id: r.order.id, amount_kzt: 6_900 });
    expect((await s.p.handleWebhook("demo", back.rawBody, back.signature)).status).toBe("refunded");
    expect(await s.p.rightState(FAM, "tale2")).toBe("revoked");
  });

  it("после возврата книгу можно купить снова (новый заказ, полная цена)", async () => {
    const s = setup();
    const o = await buy(s, "book.digital.standard");
    await s.p.refund(o.id, "test");
    const again = await buy(s, "book.digital.standard");
    expect(again.id).not.toBe(o.id);
    expect(again).toMatchObject({ status: "paid", amount_kzt: 14_900 });
    expect(await s.p.rightState(FAM, "book")).toBe("active");
  });
});

describe("повторы и скидки", () => {
  it("тот же ключ идемпотентности — тот же заказ; книга того же тарифа второй раз не продаётся", async () => {
    const s = setup();
    const k = key();
    const a = await s.p.createOrder({ familyId: FAM, items: [{ sku: "book.digital.full" }], idempotencyKey: k });
    const b = await s.p.createOrder({ familyId: FAM, items: [{ sku: "book.digital.full" }], idempotencyKey: k });
    expect(b).toMatchObject({ created: false, order: { id: a.order.id } });
    const start = await s.p.createPayment(a.order, URLS);
    await s.p.handleWebhook("demo", start.confirmation!.rawBody, start.confirmation!.signature);
    const c = await s.p.createOrder({ familyId: FAM, items: [{ sku: "book.digital.full" }], idempotencyKey: key() });
    expect(c).toMatchObject({ created: false, order: { id: a.order.id, status: "paid" } });
    expect(s.store.orders).toHaveLength(1);
  });

  it("вторая книга семьи −20 % (11 920 ₸), третья — полная цена", async () => {
    const s = setup();
    expect((await buy(s, "book.digital.short")).amount_kzt).toBe(12_900);
    const second = await buy(s, "book.digital.standard");
    expect(second).toMatchObject({ amount_kzt: 11_920, discount_kzt: 2_980, discount_rule: "second_book" });
    expect(second.items[0]).toMatchObject({ unitKzt: 14_900, totalKzt: 11_920, rule: "second_book" });
    expect((await buy(s, "book.digital.full")).amount_kzt).toBe(16_900);
  });

  it("код общины −15 %; «скоро» и неизвестное не продаются", async () => {
    const s = setup();
    expect(await buy(s, "book.digital.standard", { community: { ref: "akcc", pct: 15 } })).toMatchObject({ amount_kzt: 12_665, discount_rule: "community:akcc" });
    await expect(s.p.createOrder({ familyId: FAM, items: [{ sku: "extra.video" }], idempotencyKey: key() })).rejects.toMatchObject({ code: "not_sellable" });
    await expect(s.p.createOrder({ familyId: FAM, items: [{ sku: "sub.family_plus.year" }], idempotencyKey: key() })).rejects.toMatchObject({ code: "not_sellable" });
    await expect(s.p.createOrder({ familyId: FAM, items: [{ sku: "gold.9" }], idempotencyKey: key() })).rejects.toMatchObject({ code: "unknown_sku" });
    await expect(s.p.createOrder({ familyId: FAM, items: [], idempotencyKey: key() })).rejects.toMatchObject({ code: "empty" });
  });

  it("сказка: уже куплена — тот же заказ, без второго", async () => {
    const s = setup();
    const a = await buy(s, "extra.tale2");
    const b = await s.p.createOrder({ familyId: FAM, items: [{ sku: "extra.tale2" }], idempotencyKey: key() });
    expect(b).toMatchObject({ created: false, order: { id: a.id } });
  });
});

describe("совместимость со старым путём (demo_orders)", () => {
  const legacy = (product: string, extras: string[], amount: number) => ({ id: crypto.randomUUID(), family_id: FAM, product, extras, amount_kzt: amount, paid_at: null, created_at: "2026-12-01T00:00:00.000Z" });

  it("тариф и допы старого заказа → SKU", () => {
    expect(legacySkus({ product: "digital", extras: [] })).toEqual(["book.digital.short"]);
    expect(legacySkus({ product: "digital", extras: ["plan:digital-2", "tale"] })).toEqual(["book.digital.standard", "extra.tale"]);
    expect(legacySkus({ product: "print", extras: ["plan:print-2"] })).toEqual(["book.print.gift"]);
    expect(legacySkus({ product: "tale2", extras: ["tale2"] })).toEqual(["extra.tale2"]);
    expect(legacySkus({ product: "lang", extras: ["lang:kk"] })).toEqual(["extra.lang.kk"]);
  });

  it("книга того же тарифа куплена по старому пути — нового заказа нет; другой тариф — это вторая книга", async () => {
    const s = setup();
    s.store.legacy.push(legacy("digital", ["plan:digital-2"], 14_900));
    const same = await s.p.createOrder({ familyId: FAM, items: [{ sku: "book.digital.standard" }], idempotencyKey: key() });
    expect(same.created).toBe(false);
    expect(same.legacy).toBeTruthy();
    expect(s.store.orders).toHaveLength(0);
    expect((await buy(s, "book.print.standard")).amount_kzt).toBe(31_920);
  });
});
