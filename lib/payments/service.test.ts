// S1а: сервис оплаты на памяти — заказ → платёж демо → уведомление → paid + права; идемпотентность уведомления и
// заказа; переходы статусов; неверная подпись и сумма; возврат снимает права; вторая книга; совместимость с demo_orders.
import { describe, expect, it, vi } from "vitest";
import { defaultPriceBook } from "./catalog";
import { canTransition } from "./port";
import { createDemoProvider } from "./providers/demo";
import { IN_PRINT_REFUND_RU, inPrint, printStatusOf } from "./print";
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

  it("вторая НОВАЯ книга (другой рассказчик) −20 % (11 920 ₸), третья — полная цена", async () => {
    const s = setup();
    expect((await buy(s, "book.digital.short")).amount_kzt).toBe(12_900);
    const second = await buy(s, "book.digital.standard", { items: [{ sku: "book.digital.standard", meta: { storyteller: "st-2" } }] });
    expect(second).toMatchObject({ amount_kzt: 11_920, discount_kzt: 2_980, discount_rule: "second_book" });
    expect(second.items[0]).toMatchObject({ unitKzt: 14_900, totalKzt: 11_920, rule: "second_book" });
    const third = await buy(s, "book.digital.full", { items: [{ sku: "book.digital.full", meta: { storyteller: "st-3" } }] });
    expect(third.amount_kzt).toBe(16_900);
    expect(third.discount_rule).toBeNull();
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

  it("книга того же тарифа куплена по старому пути — нового заказа нет; печать после неё — с зачётом, не вторая книга", async () => {
    const s = setup();
    s.store.legacy.push(legacy("digital", ["plan:digital-2"], 14_900));
    const same = await s.p.createOrder({ familyId: FAM, items: [{ sku: "book.digital.standard" }], idempotencyKey: key() });
    expect(same.created).toBe(false);
    expect(same.legacy).toBeTruthy();
    expect(s.store.orders).toHaveLength(0);
    const print = await buy(s, "book.print.standard");
    expect(print).toMatchObject({ amount_kzt: 25_000, discount_kzt: 14_900, discount_rule: "print_credit" });
  });

  it("старый заказ с допами: зачёт не больше текущей цены тарифа", async () => {
    const s = setup();
    s.store.legacy.push(legacy("digital", ["plan:digital-2", "tale"], 21_800)); // тариф + сказка в одной сумме
    expect((await buy(s, "book.print.standard")).amount_kzt).toBe(25_000);
  });
});

describe("Т3: доплата за повышение цифры, зачёт при печати, вторая книга — только новая", () => {
  it("«Короткая» → «Стандарт» — доплата разницы цен (2 000 ₸), не вторая книга", async () => {
    const s = setup();
    await buy(s, "book.digital.short");
    const up = await buy(s, "book.digital.standard");
    expect(up).toMatchObject({ amount_kzt: 2_000, discount_kzt: 12_900, discount_rule: "upgrade", status: "paid" });
    expect(up.items[0]).toMatchObject({ sku: "book.digital.standard", unitKzt: 14_900, creditKzt: 12_900, totalKzt: 2_000, rule: "upgrade" });
    expect(up.items[0]!.title).toContain("доплата с «Короткая»");
    expect(await s.p.rightState(FAM, "book")).toBe("active");
  });

  it("цепочка повышений: «Короткая» → «Стандарт» → «Полная» — каждый раз разница ступеней (2 000 + 2 000)", async () => {
    const s = setup();
    await buy(s, "book.digital.short");
    await buy(s, "book.digital.standard");
    const full = await buy(s, "book.digital.full");
    expect(full).toMatchObject({ amount_kzt: 2_000, discount_rule: "upgrade" });
    expect(full.items[0]).toMatchObject({ unitKzt: 16_900, creditKzt: 14_900 });
  });

  it("повышение сразу «Короткая» → «Полная» — 4 000 ₸; на экране тот же расчёт (preview)", async () => {
    const s = setup();
    await buy(s, "book.digital.short");
    expect((await s.p.preview({ familyId: FAM, items: [{ sku: "book.digital.full" }] })).amountKzt).toBe(4_000);
    expect((await buy(s, "book.digital.full")).amount_kzt).toBe(4_000);
  });

  it("тариф ниже или равный купленному — «уже есть»: заказа нет, возвращается покупка", async () => {
    const s = setup();
    const full = await buy(s, "book.digital.full");
    for (const sku of ["book.digital.short", "book.digital.standard", "book.digital.full"]) {
      const r = await s.p.createOrder({ familyId: FAM, items: [{ sku }], idempotencyKey: key() });
      expect(r).toMatchObject({ created: false, order: { id: full.id } });
    }
    expect(s.store.orders).toHaveLength(1);
  });

  it("печать после цифры — цена печати минус уплаченное за цифру: «Стандарт» 14 900 → печать 39 900 = 25 000 ₸", async () => {
    const s = setup();
    await buy(s, "book.digital.standard");
    const print = await buy(s, "book.print.standard");
    expect(print).toMatchObject({ amount_kzt: 25_000, discount_kzt: 14_900, discount_rule: "print_credit" });
    expect(print.items[0]).toMatchObject({ unitKzt: 39_900, creditKzt: 14_900, totalKzt: 25_000 });
    expect(await s.p.rightState(FAM, "print")).toBe("active");
  });

  it("печать после цифры, купленной с повышением: зачёт — всё уплаченное (12 900 + 2 000 = 14 900), подарочная 59 900 → 45 000", async () => {
    const s = setup();
    await buy(s, "book.digital.short");
    await buy(s, "book.digital.standard");
    const gift = await buy(s, "book.print.gift");
    expect(gift).toMatchObject({ amount_kzt: 45_000, discount_rule: "print_credit" });
    expect(gift.items[0]!.creditKzt).toBe(14_900);
  });

  it("зачёт — именно уплаченное: цифра по коду общины (12 665) → печать 39 900 − 12 665 = 27 235", async () => {
    const s = setup();
    await buy(s, "book.digital.standard", { community: { ref: "akcc", pct: 15 } });
    expect((await buy(s, "book.print.standard")).amount_kzt).toBe(27_235);
  });

  it("код общины на доплате и печати считается на остаток после зачёта", async () => {
    const s = setup();
    await buy(s, "book.digital.short");
    const up = await s.p.preview({ familyId: FAM, items: [{ sku: "book.digital.standard" }], community: { ref: "akcc", pct: 15 } });
    expect(up.amountKzt).toBe(1_700); // (14 900 − 12 900) × 85 %
    const pr = await s.p.preview({ familyId: FAM, items: [{ sku: "book.print.standard" }], community: { ref: "akcc", pct: 15 } });
    expect(pr.amountKzt).toBe(22_950); // (39 900 − 12 900) × 85 %
  });

  it("печать куплена — любая цифра и вторая печать той же книги «уже есть»; печать включает цифру", async () => {
    const s = setup();
    const print = await buy(s, "book.print.standard");
    expect(print.amount_kzt).toBe(39_900);
    for (const sku of ["book.digital.full", "book.print.gift"]) {
      expect(await s.p.createOrder({ familyId: FAM, items: [{ sku }], idempotencyKey: key() })).toMatchObject({ created: false, order: { id: print.id } });
    }
  });

  it("«вторая книга −20 %» — только новая: другой рассказчик после цифры (11 920), а не печать и не повышение", async () => {
    const s = setup();
    await buy(s, "book.digital.standard");
    expect((await s.p.preview({ familyId: FAM, items: [{ sku: "book.print.standard" }] })).lines[0]!.rule).toBe("print_credit");
    expect((await s.p.preview({ familyId: FAM, items: [{ sku: "book.digital.standard", meta: { storyteller: "st-2" } }] })).amountKzt).toBe(11_920);
    // повышение и печать не добавляют «книг»: после доплаты книга по-прежнему одна, новая — всё ещё вторая
    await buy(s, "book.digital.full");
    await buy(s, "book.print.standard");
    const next = await s.p.preview({ familyId: FAM, items: [{ sku: "book.digital.standard", meta: { storyteller: "st-2" } }] });
    expect(next).toMatchObject({ amountKzt: 11_920, rule: "second_book" });
  });

  it("книга плательщика в другой семье (payerBooks) тоже делает новую книгу «второй»", async () => {
    const s = setup();
    expect((await s.p.preview({ familyId: FAM, items: [{ sku: "book.digital.standard" }], payerBooks: 1 })).amountKzt).toBe(11_920);
    expect((await s.p.preview({ familyId: FAM, items: [{ sku: "book.digital.standard" }], payerBooks: 2 })).amountKzt).toBe(14_900);
  });

  it("корзина с уже купленной книгой и допом — отказ, а не второй заказ книги", async () => {
    const s = setup();
    await buy(s, "book.digital.standard");
    await expect(s.p.createOrder({ familyId: FAM, items: [{ sku: "book.digital.standard" }, { sku: "extra.tale2" }], idempotencyKey: key() })).rejects.toMatchObject({ code: "already_owned" });
  });

  it("возврат печати снимает только право печати: цифра остаётся, повторная печать снова с зачётом", async () => {
    const s = setup();
    await buy(s, "book.digital.standard");
    const print = await buy(s, "book.print.standard");
    await s.p.refund(print.id, "test");
    expect(await s.p.rightState(FAM, "print")).toBe("revoked");
    expect(await s.p.rightState(FAM, "book")).toBe("active");
    expect((await buy(s, "book.print.standard")).amount_kzt).toBe(25_000);
  });
});

describe("S3a: возврат книги, уплаченное за которую зачтено позже", () => {
  it("цифра → печать с зачётом: вернуть цифру нельзя, пока печать оплачена; после возврата печати — можно", async () => {
    const s = setup();
    const digital = await buy(s, "book.digital.standard");
    const print = await buy(s, "book.print.standard");
    expect(print.amount_kzt).toBe(25_000);
    await expect(s.p.refund(digital.id, "test")).rejects.toMatchObject({ code: "not_refundable" });
    expect((await s.p.getStatus(digital.id))!.status).toBe("paid");
    expect(s.store.events.filter((e) => e.kind === "refunded")).toHaveLength(0); // провайдера не звали
    await s.p.refund(print.id, "test");
    expect((await s.p.refund(digital.id, "test")).status).toBe("refunded");
    expect(await s.p.rightState(FAM, "book")).toBe("revoked");
  });

  it("повышение тарифа: «Короткую» нельзя вернуть, пока доплата за «Полную» оплачена", async () => {
    const s = setup();
    const short = await buy(s, "book.digital.short");
    const up = await buy(s, "book.digital.full");
    expect(up.amount_kzt).toBe(4_000);
    await expect(s.p.refund(short.id, "test")).rejects.toMatchObject({ code: "not_refundable" });
    await s.p.refund(up.id, "test");
    expect((await s.p.refund(short.id, "test")).status).toBe("refunded");
  });

  it("книга другого рассказчика не мешает возврату: зачёт — только по той же книге", async () => {
    const s = setup();
    const first = await buy(s, "book.digital.standard");
    await buy(s, "book.digital.standard", { items: [{ sku: "book.digital.standard", meta: { storyteller: "st-2" } }] });
    await buy(s, "book.print.standard", { items: [{ sku: "book.print.standard", meta: { storyteller: "st-2" } }] });
    expect((await s.p.refund(first.id, "test")).status).toBe("refunded");
  });
});

describe("Т3: язык книги — заказ extra.lang, право extra.lang.<код>", () => {
  it("заказ языка: 4 900 ₸, право extra.lang.kk (не общий extra.lang), повтор — тот же заказ", async () => {
    const s = setup();
    const o = await buy(s, "extra.lang", { items: [{ sku: "extra.lang", meta: { lang: "kk" } }] });
    expect(o).toMatchObject({ status: "paid", amount_kzt: 4_900 });
    expect(o.items[0]).toMatchObject({ sku: "extra.lang", meta: { lang: "kk" } });
    expect(s.store.entitlements.map((e) => e.sku)).toEqual(["extra.lang.kk"]);
    expect(await s.p.rightState(FAM, "lang")).toBe("active");
    const again = await s.p.createOrder({ familyId: FAM, items: [{ sku: "extra.lang", meta: { lang: "kk" } }], idempotencyKey: key() });
    expect(again).toMatchObject({ created: false, order: { id: o.id } });
    // другой язык — новый заказ
    const ko = await buy(s, "extra.lang", { items: [{ sku: "extra.lang", meta: { lang: "ko" } }] });
    expect(ko.id).not.toBe(o.id);
    expect(s.store.entitlements.map((e) => e.sku).sort()).toEqual(["extra.lang.kk", "extra.lang.ko"]);
  });

  it("язык без кода — отказ; возврат снимает право на язык", async () => {
    const s = setup();
    await expect(s.p.createOrder({ familyId: FAM, items: [{ sku: "extra.lang" }], idempotencyKey: key() })).rejects.toMatchObject({ code: "not_sellable" });
    const o = await buy(s, "extra.lang", { items: [{ sku: "extra.lang", meta: { lang: "kk" } }] });
    await s.p.refund(o.id, "test");
    expect(await s.p.rightState(FAM, "lang")).toBe("revoked");
  });
});

describe("Т3: сверка зависших заказов (reconcile)", () => {
  const MIN = 60_000;
  function withClock(flow: "instant" | "redirect") {
    const clock = { t: new Date() }; // память пишет created_at по настоящим часам — начинаем с них
    const store = new MemoryPaymentsStore();
    const demo = createDemoProvider({ secret: SECRET, flow, payPageUrl: (i) => `/pay?order=${i.orderId}` });
    const p = createPayments({ store, providers: { demo }, defaultProvider: "demo", priceBook: async () => defaultPriceBook(), now: () => clock.t });
    const advance = (min: number) => (clock.t = new Date(clock.t.getTime() + min * MIN));
    return { store, demo, p, advance };
  }
  async function pendingOrder(s: ReturnType<typeof withClock>, sku = "book.digital.standard") {
    const r = await s.p.createOrder({ familyId: FAM, items: [{ sku }], idempotencyKey: key() });
    const start = await s.p.createPayment(r.order, URLS); // уведомление «потерялось»: confirmation не проводим
    return start.order;
  }

  it("свежий pending не трогаем; через 15 минут демо instant подтверждает платёж → paid + права", async () => {
    const s = withClock("instant");
    const o = await pendingOrder(s);
    s.advance(10);
    expect(await s.p.reconcile()).toMatchObject({ checked: 0, paid: 0 });
    s.advance(6);
    expect(await s.p.reconcile()).toMatchObject({ checked: 1, paid: 1, stillPending: 0 });
    expect((await s.p.getStatus(o.id))?.status).toBe("paid");
    expect(await s.p.rightState(FAM, "book")).toBe("active");
    expect(await s.p.reconcile()).toMatchObject({ checked: 0 }); // повтор ничего не делает
  });

  it("демо redirect: человек не заплатил — failed; поздняя оплата всё равно проходит (failed → paid)", async () => {
    const s = withClock("redirect");
    const o = await pendingOrder(s);
    s.advance(20);
    expect(await s.p.reconcile()).toMatchObject({ checked: 1, failed: 1 });
    expect((await s.p.getStatus(o.id))?.status).toBe("failed");
    const ev = s.demo.event({ kind: "paid", provider_ref: o.provider_ref!, order_id: o.id, amount_kzt: o.amount_kzt });
    expect((await s.p.handleWebhook("demo", ev.rawBody, ev.signature)).status).toBe("paid");
  });

  it("created без платежа дольше суток → expired; раньше — ждёт; порог N настраивается", async () => {
    const s = withClock("instant");
    const r = await s.p.createOrder({ familyId: FAM, items: [{ sku: "extra.tale2" }], idempotencyKey: key() }); // платёж не начат
    s.advance(30);
    expect(await s.p.reconcile()).toMatchObject({ checked: 1, expired: 0, stillPending: 1 });
    expect(await s.p.reconcile({ pendingAfterMin: 45 })).toMatchObject({ checked: 0 });
    s.advance(24 * 60);
    expect(await s.p.reconcile()).toMatchObject({ checked: 1, expired: 1 });
    expect((await s.p.getStatus(r.order.id))?.status).toBe("expired");
  });

  it("оплачен, а прав нет (оборванный шаг) — права дописываются один раз", async () => {
    const s = withClock("instant");
    const r = await s.p.createOrder({ familyId: FAM, items: [{ sku: "book.digital.standard" }], idempotencyKey: key() });
    await s.store.setStatus(r.order.id, ["created"], { status: "paid", paid_at: s.advance(1).toISOString() }); // статус записан, права — нет
    expect(await s.p.rightState(FAM, "book")).toBe("none");
    expect(await s.p.reconcile()).toMatchObject({ regranted: 1 });
    expect(await s.p.rightState(FAM, "book")).toBe("active");
    expect(await s.p.reconcile()).toMatchObject({ regranted: 0 });
    expect(s.store.entitlements).toHaveLength(1);
  });

  /** Оплачен, а прав нет — оборванный шаг у семьи fam. */
  async function orphan(s: ReturnType<typeof withClock>, fam: string) {
    const r = await s.p.createOrder({ familyId: fam, items: [{ sku: "book.digital.standard" }], idempotencyKey: key() });
    await s.store.setStatus(r.order.id, ["created"], { status: "paid", paid_at: s.advance(1).toISOString() });
    return r.order;
  }

  it("#1896: семью удалили сразу после оплаты — её заказ пропущен, живая семья рядом получает права", async () => {
    const s = withClock("instant");
    const gone = crypto.randomUUID();
    const dead = await orphan(s, gone);
    await orphan(s, FAM);
    s.store.goneFamilies.add(gone);
    expect(await s.p.reconcile()).toMatchObject({ regranted: 1, errors: 0, grantErrors: 0 });
    expect(await s.p.rightState(FAM, "book")).toBe("active");
    expect((await s.p.getStatus(dead.id))?.status).toBe("paid");
  });

  it("#1896: права по одному заказу не записались — остальные заказы всё равно чинятся, ошибка посчитана", async () => {
    const s = withClock("instant");
    const bad = await orphan(s, crypto.randomUUID());
    await orphan(s, FAM);
    const grant = s.store.grant.bind(s.store);
    s.store.grant = async (rows) => {
      if (rows.some((r) => r.order_id === bad.id)) throw new Error("internal");
      return grant(rows);
    };
    expect(await s.p.reconcile()).toMatchObject({ regranted: 1, errors: 1, grantErrors: 1 });
    expect(await s.p.rightState(FAM, "book")).toBe("active");
  });

  describe("#2035: семью удалили, пока заказ ждал оплаты", () => {
    function goneWorld(flow: "instant" | "redirect" = "instant") {
      const s = withClock(flow);
      const alert = vi.fn(async () => undefined);
      const onPaid = vi.fn(async () => undefined);
      const p = createPayments({ store: s.store, providers: { demo: s.demo }, defaultProvider: "demo", priceBook: async () => defaultPriceBook(), now: () => new Date(), alert, onPaid });
      return { ...s, p, alert, onPaid };
    }

    it("банк сообщил «оплачено» — заказ оплачен без прав, с запросом возврата, сигнал один раз; чек не шлём", async () => {
      const s = goneWorld();
      const gone = crypto.randomUUID();
      const { order } = await s.p.createOrder({ familyId: gone, items: [{ sku: "book.digital.standard" }], idempotencyKey: key() });
      const ev = (await s.p.createPayment(order, URLS)).confirmation!;
      s.store.goneFamilies.add(gone);
      for (let i = 0; i < 3; i++) expect(await s.p.handleWebhook("demo", ev.rawBody, ev.signature)).toMatchObject({ ok: true, status: "paid" });
      expect(await s.p.getStatus(order.id)).toMatchObject({ status: "paid", refund_request_reason: "family_deleted", refund_requested_at: expect.any(String), refunded_kzt: 0 });
      expect(s.store.entitlements).toHaveLength(0);
      expect(s.onPaid).not.toHaveBeenCalled();
      expect(s.alert).toHaveBeenCalledTimes(1);
      expect(s.alert).toHaveBeenCalledWith("payments_family_deleted", expect.stringContaining(`№ ${order.number}`));
      expect(JSON.stringify(s.alert.mock.calls)).not.toContain(gone); // в бот — без id семьи
    });

    it("уведомление потерялось — то же делает сверка, заказ не уходит в «истёк»", async () => {
      const s = withClock("instant");
      const gone = crypto.randomUUID();
      const r = await s.p.createOrder({ familyId: gone, items: [{ sku: "book.digital.standard" }], idempotencyKey: key() });
      await s.p.createPayment(r.order, URLS);
      s.store.goneFamilies.add(gone);
      s.advance(25 * 60);
      expect(await s.p.reconcile()).toMatchObject({ checked: 1, paid: 1, errors: 0, expired: 0 });
      expect(await s.p.getStatus(r.order.id)).toMatchObject({ status: "paid", refund_request_reason: "family_deleted" });
      expect(await s.p.reconcile()).toMatchObject({ checked: 0, regranted: 0, grantErrors: 0 });
    });

    it("оператор возвращает по № заказа — вся сумма", async () => {
      const s = goneWorld();
      const gone = crypto.randomUUID();
      const { order } = await s.p.createOrder({ familyId: gone, items: [{ sku: "book.digital.standard" }], idempotencyKey: key() });
      const ev = (await s.p.createPayment(order, URLS)).confirmation!;
      s.store.goneFamilies.add(gone);
      await s.p.handleWebhook("demo", ev.rawBody, ev.signature);
      expect(await s.p.refund(order.id, "family_request")).toMatchObject({ status: "refunded", refunded_kzt: order.amount_kzt });
    });

    it("семью удалили после оплаты, банк повторил уведомление — отвечаем «ок», заказ не меняется", async () => {
      const s = goneWorld();
      const gone = crypto.randomUUID();
      const { order } = await s.p.createOrder({ familyId: gone, items: [{ sku: "book.digital.standard" }], idempotencyKey: key() });
      const ev = (await s.p.createPayment(order, URLS)).confirmation!;
      await s.p.handleWebhook("demo", ev.rawBody, ev.signature);
      s.store.goneFamilies.add(gone);
      s.store.entitlements.length = 0; // права ушли вместе с семьёй
      expect(await s.p.handleWebhook("demo", ev.rawBody, ev.signature)).toMatchObject({ ok: true, status: "paid" });
      expect(await s.p.getStatus(order.id)).toMatchObject({ status: "paid", refund_request_reason: null });
      expect(s.alert).not.toHaveBeenCalled();
    });
  });

  it("провайдер не отвечает — ошибка в счётчике, заказ остаётся ждать", async () => {
    const s = withClock("instant");
    const o = await pendingOrder(s);
    s.demo.status = async () => {
      throw new Error("timeout");
    };
    s.advance(20);
    expect(await s.p.reconcile()).toMatchObject({ checked: 1, errors: 1, stillPending: 1 });
    expect((await s.p.getStatus(o.id))?.status).toBe("pending");
  });
});

describe("S3d (#1013): одно списание — один открытый заказ на (семья, товар)", () => {
  const MIN = 60_000;
  function world(flow: "instant" | "redirect" = "redirect") {
    const clock = { t: new Date() };
    const store = new MemoryPaymentsStore();
    const demo = createDemoProvider({ secret: SECRET, flow, payPageUrl: (i) => `/pay?order=${i.orderId}` });
    const paid: number[] = [];
    const alerts: string[] = [];
    const p = createPayments({
      store,
      providers: { demo },
      defaultProvider: "demo",
      priceBook: async () => defaultPriceBook(),
      now: () => clock.t,
      onPaid: async (o) => void paid.push(o.number),
      alert: async (_k, text) => void alerts.push(text),
    });
    const advance = (min = 1) => (clock.t = new Date(clock.t.getTime() + min * MIN));
    /** Открыть платёж (страница провайдера в этой вкладке) */
    const open = async (sku: string, k = key()) => {
      const r = await p.createOrder({ familyId: FAM, items: [{ sku }], idempotencyKey: k });
      advance();
      return (await p.createPayment(r.order, URLS)).order;
    };
    /** Провайдер присылает «оплачено» по заказу */
    const pay = async (o: { id: string; provider_ref: string | null; amount_kzt: number }) => {
      advance();
      const ev = demo.event({ kind: "paid", provider_ref: o.provider_ref!, order_id: o.id, amount_kzt: o.amount_kzt });
      return p.handleWebhook("demo", ev.rawBody, ev.signature);
    };
    return { store, demo, p, paid, alerts, advance, open, pay };
  }

  it("конкурентно: две вкладки с разными ключами одновременно — один заказ", async () => {
    const s = world();
    const [a, b, c] = await Promise.all(
      ["tab-1-key", "tab-2-key", "auto:fam:59"].map((k) => s.p.createOrder({ familyId: FAM, items: [{ sku: "book.digital.standard" }], idempotencyKey: k })),
    );
    expect(new Set([a!.order.id, b!.order.id, c!.order.id]).size).toBe(1);
    expect([a!.created, b!.created, c!.created].filter(Boolean)).toHaveLength(1);
    expect(s.store.orders).toHaveLength(1);
    expect(s.store.orders[0]!.open_key).toBe("book:main");
  });

  it("двойной клик на границе минуты (ключи «семья + минута» разные) — тот же заказ; оплачен — следующий заказ уже новый", async () => {
    const s = world("instant");
    const a = await s.p.createOrder({ familyId: FAM, items: [{ sku: "extra.tale2" }], idempotencyKey: "auto:fam:extra.tale2::100" });
    const b = await s.p.createOrder({ familyId: FAM, items: [{ sku: "extra.tale2" }], idempotencyKey: "auto:fam:extra.tale2::101" });
    expect(b).toMatchObject({ created: false, order: { id: a.order.id } });
    const lang1 = await s.p.createOrder({ familyId: FAM, items: [{ sku: "extra.lang", meta: { lang: "kk" } }], idempotencyKey: key() });
    const lang2 = await s.p.createOrder({ familyId: FAM, items: [{ sku: "extra.lang", meta: { lang: "en" } }], idempotencyKey: key() });
    expect(lang2.order.id).not.toBe(lang1.order.id); // другой язык — другой товар
    expect(lang1.order.open_key).toBe("extra.lang.kk");
  });

  it("брошенный платёж: заказ истёк, куплено заново, поздняя оплата первого — без прав, возврат и тревога; списание одно", async () => {
    const s = world();
    const a = await s.open("book.digital.standard");
    s.advance(25 * 60);
    expect(await s.p.reconcile()).toMatchObject({ expired: 0, failed: 1 }); // демо redirect: не заплатил → failed
    const b = await s.open("book.digital.standard");
    expect(b.id).not.toBe(a.id);
    expect((await s.pay(b)).status).toBe("paid");
    const late = await s.pay(a);
    expect(late).toMatchObject({ ok: true, status: "refunded" });
    const ao = (await s.p.getStatus(a.id))!;
    expect(ao).toMatchObject({ status: "refunded", refund_request_reason: "duplicate" });
    expect(s.store.entitlements.filter((e) => e.order_id === a.id)).toHaveLength(0);
    expect(s.store.entitlements.filter((e) => !e.revoked_at)).toHaveLength(1);
    expect(s.paid).toEqual([b.number]); // order_paid и чек — только за настоящую покупку
    expect(s.alerts).toHaveLength(1);
    expect(s.alerts[0]).toContain(`№ ${a.number}`);
    expect(s.alerts[0]).not.toContain(FAM);
    expect(await s.p.rightState(FAM, "book")).toBe("active");
    // сверка не «дописывает» права двойной оплате
    expect(await s.p.reconcile()).toMatchObject({ regranted: 0 });
  });

  it("две вкладки с разными тарифами: последняя корзина побеждает, прежний открытый заказ закрыт и оплатить его нельзя", async () => {
    const s = world();
    const r1 = await s.p.createOrder({ familyId: FAM, items: [{ sku: "book.digital.standard" }], idempotencyKey: key() });
    const r2 = await s.p.createOrder({ familyId: FAM, items: [{ sku: "book.digital.full" }], idempotencyKey: key() });
    expect(r2.created).toBe(true);
    expect((await s.p.getStatus(r1.order.id))?.status).toBe("cancelled");
    await expect(s.p.createPayment((await s.p.getStatus(r1.order.id))!, URLS)).rejects.toMatchObject({ code: "not_paid" });
    // «Полная» ещё раз (третья вкладка, другой ключ) — тот же открытый заказ второй вкладки
    const r3 = await s.p.createOrder({ familyId: FAM, items: [{ sku: "book.digital.full" }], idempotencyKey: key() });
    expect(r3).toMatchObject({ created: false, order: { id: r2.order.id } });
  });

  it("гонка повышений «Короткая» → «Стандарт» и → «Полная»: оплачены оба — второй возвращён, переплаты нет", async () => {
    const s = world();
    const short = await s.open("book.digital.short");
    await s.pay(short);
    const up1 = await s.open("book.digital.standard"); // вкладка 1 на странице провайдера
    const up2 = await s.open("book.digital.full"); // вкладка 2: другая корзина → up1 закрыт
    expect((await s.p.getStatus(up1.id))?.status).toBe("cancelled");
    expect(up2.amount_kzt).toBe(4_000);
    expect((await s.pay(up2)).status).toBe("paid");
    expect((await s.pay(up1)).status).toBe("refunded"); // вкладка 1 всё же заплатила — деньги вернулись
    expect(s.paid).toEqual([short.number, up2.number]);
    const total = s.store.orders.filter((o) => o.status === "paid").reduce((a, o) => a + o.amount_kzt, 0);
    expect(total).toBe(12_900 + 4_000);
  });

  it("Т7а (#1041): два уведомления «оплачено» по двум заказам одного товара одновременно — одно право, один возврат", async () => {
    const s = world();
    const a = await s.open("book.digital.standard"); // вкладка 1 ушла к провайдеру
    const b = await s.open("book.digital.full"); // вкладка 2: другая корзина → a закрыт, но у провайдера его платёж ещё открыт
    expect((await s.p.getStatus(a.id))?.status).toBe("cancelled");
    const [ra, rb] = await Promise.all([s.pay(a), s.pay(b)]);
    expect([ra.ok, rb.ok]).toEqual([true, true]);
    const rows = await Promise.all([s.p.getStatus(a.id), s.p.getStatus(b.id)]);
    const refunded = rows.filter((o) => o?.status === "refunded");
    expect(refunded).toHaveLength(1);
    expect(refunded[0]).toMatchObject({ refund_request_reason: "duplicate" });
    expect(rows.filter((o) => o?.status === "paid")).toHaveLength(1);
    expect(s.store.entitlements.filter((e) => !e.revoked_at)).toHaveLength(1);
    expect(s.alerts).toHaveLength(1);
    expect(s.alerts[0]).not.toContain(FAM);
    expect(s.paid).toHaveLength(1); // чек и order_paid — только за оставшуюся покупку
    expect(await s.p.rightState(FAM, "book")).toBe("active");
    // повтор обоих уведомлений ничего не меняет и второго возврата нет
    await Promise.all([s.pay(a), s.pay(b)]);
    expect(s.store.orders.filter((o) => o.status === "refunded")).toHaveLength(1);
    expect(s.alerts).toHaveLength(1);
  });

  it("Т7а (#1041): гонка трёх уведомлений — права только у одного заказа", async () => {
    const s = world();
    const o1 = await s.open("book.digital.short");
    const o2 = await s.open("book.digital.standard");
    const o3 = await s.open("book.digital.full");
    await Promise.all([s.pay(o1), s.pay(o2), s.pay(o3)]);
    expect(s.store.orders.filter((o) => o.status === "paid")).toHaveLength(1);
    expect(s.store.orders.filter((o) => o.status === "refunded" && o.refund_request_reason === "duplicate")).toHaveLength(2);
    expect(s.store.entitlements.filter((e) => !e.revoked_at)).toHaveLength(1);
  });

  it("законные покупки не задеты: повтор уведомления старого заказа после доплаты — без возврата; печать с зачётом", async () => {
    const s = world();
    const short = await s.open("book.digital.short");
    const ev = s.demo.event({ event_id: "evt-short", kind: "paid", provider_ref: short.provider_ref!, order_id: short.id, amount_kzt: short.amount_kzt });
    await s.p.handleWebhook("demo", ev.rawBody, ev.signature);
    const up = await s.open("book.digital.standard");
    await s.pay(up);
    const print = await s.open("book.print.standard");
    expect((await s.pay(print)).status).toBe("paid");
    s.advance();
    expect(await s.p.handleWebhook("demo", ev.rawBody, ev.signature)).toMatchObject({ ok: true, duplicate: true, status: "paid" });
    expect(s.store.orders.map((o) => o.status)).toEqual(["paid", "paid", "paid"]);
    expect(s.alerts).toEqual([]);
    expect(s.paid).toEqual([short.number, up.number, print.number]);
  });

  it("order_paid / чек — один раз на заказ, даже при трёх уведомлениях", async () => {
    const s = world();
    const o = await s.open("extra.tale2");
    const ev = s.demo.event({ event_id: "evt-tale", kind: "paid", provider_ref: o.provider_ref!, order_id: o.id, amount_kzt: o.amount_kzt });
    for (let i = 0; i < 3; i++) await s.p.handleWebhook("demo", ev.rawBody, ev.signature);
    expect(s.paid).toEqual([o.number]);
  });
});

describe("S3d (#1015): статус печати — черновик → оплачено → в типографии → отправлено", () => {
  it("отметки по порядку; после типографии возврат печати запрещён (кроме брака); цифра — не печать", async () => {
    const s = setup("redirect");
    const r = await s.p.createOrder({ familyId: FAM, items: [{ sku: "book.print.standard" }], idempotencyKey: key() });
    expect(printStatusOf(r.order)).toBe("draft");
    await expect(s.p.setPrintStage(r.order.id, "sent_to_print")).rejects.toMatchObject({ code: "not_paid" });
    const start = await s.p.createPayment(r.order, URLS);
    const ev = s.demo.event({ kind: "paid", provider_ref: start.order.provider_ref!, order_id: r.order.id, amount_kzt: 39_900 });
    await s.p.handleWebhook("demo", ev.rawBody, ev.signature);
    expect(printStatusOf((await s.p.getStatus(r.order.id))!)).toBe("paid");
    await expect(s.p.setPrintStage(r.order.id, "shipped")).rejects.toMatchObject({ code: "bad_stage" });
    const sent = await s.p.setPrintStage(r.order.id, "sent_to_print");
    expect(sent).toMatchObject({ print_stage: "sent_to_print" });
    expect(sent.print_stage_at).toBeTruthy();
    expect(printStatusOf(sent)).toBe("sent_to_print");
    expect(inPrint(sent)).toBe(true);
    expect((await s.p.setPrintStage(r.order.id, "sent_to_print")).print_stage).toBe("sent_to_print"); // повтор — без ошибки
    await expect(s.p.refund(r.order.id, "family_request")).rejects.toMatchObject({ code: "not_refundable", message: IN_PRINT_REFUND_RU });
    expect(await s.p.rightState(FAM, "print")).toBe("active");
    const shipped = await s.p.setPrintStage(r.order.id, "shipped");
    expect(printStatusOf(shipped)).toBe("shipped");
    await expect(s.p.refund(r.order.id, "test")).rejects.toMatchObject({ code: "not_refundable" });
    expect((await s.p.refund(r.order.id, "defect")).status).toBe("refunded"); // брак печати — возврат оператором
    expect(printStatusOf((await s.p.getStatus(r.order.id))!)).toBeNull();

    const digital = await buy(s, "book.digital.standard", { items: [{ sku: "book.digital.standard", meta: { storyteller: "other" } }] });
    await expect(s.p.setPrintStage(digital.id, "sent_to_print")).rejects.toMatchObject({ code: "not_print" });
    expect(printStatusOf(digital)).toBeNull();
  });
});
