// Т12 (#1126, флаг payments_v2): частичный возврат в сервисе оплаты — сумма ≤ остатка, причина, строка refunds, права
// остаются, остаток до нуля = полный возврат; уведомление банка не снимает права при частичном; зачёт и «вторая книга»
// считаются по остатку; оборванный вызов провайдера доводится тем же ключом, а не вторым возвратом.
import { describe, expect, it } from "vitest";
import { defaultPriceBook } from "./catalog";
import type { PaymentProvider } from "./port";
import { createDemoProvider } from "./providers/demo";
import { createPayments, PaymentError } from "./service";
import { MemoryPaymentsStore } from "./store";

const SECRET = "test-secret";
const FAM = "11111111-1111-4111-8111-111111111111";
const URLS = { returnUrl: "/r", failUrl: "/f", resultUrl: "/w" };

type Wrap = (p: PaymentProvider) => PaymentProvider;

function setup(wrap: Wrap = (p) => p) {
  const store = new MemoryPaymentsStore();
  const demo = createDemoProvider({ secret: SECRET, flow: "instant" });
  const provider = wrap(demo);
  const p = createPayments({ store, providers: { demo: provider }, defaultProvider: "demo", priceBook: async () => defaultPriceBook() });
  return { store, demo, p };
}

let n = 0;
const key = () => `pr-key-${++n}`;

async function buy(s: ReturnType<typeof setup>, sku: string, extra: Partial<Parameters<typeof s.p.createOrder>[0]> = {}) {
  const r = await s.p.createOrder({ familyId: FAM, items: [{ sku }], idempotencyKey: key(), ...extra });
  const start = await s.p.createPayment(r.order, URLS);
  if (start.confirmation) await s.p.handleWebhook("demo", start.confirmation.rawBody, start.confirmation.signature);
  return (await s.p.getStatus(r.order.id))!;
}

describe("Т12 (#1126): частичный возврат", () => {
  it("часть суммы: partially_refunded, refunded_kzt, строка refunds (сумма, причина, кто), права остаются", async () => {
    const s = setup();
    const o = await buy(s, "book.digital.standard"); // 14 900
    const done = await s.p.refund(o.id, "defect", 5_000, "operator:adm-1");
    expect(done).toMatchObject({ status: "partially_refunded", refunded_kzt: 5_000, amount_kzt: 14_900, refunded_at: null });
    expect(await s.p.rightState(FAM, "book")).toBe("active");
    expect(s.store.entitlements.every((e) => !e.revoked_at)).toBe(true);
    expect(s.store.refunds).toHaveLength(1);
    expect(s.store.refunds[0]).toMatchObject({ order_id: o.id, amount_kzt: 5_000, reason_code: "defect", status: "done", requested_by: "operator:adm-1" });
    expect(s.store.refunds[0]!.provider_refund_id).toMatch(/^demo_refund_/);
    expect(s.store.events.filter((e) => e.kind === "refunded")).toMatchObject([{ amount_kzt: 5_000, order_id: o.id }]);
  });

  it("несколько частичных (в том числе на одну сумму) и остаток: последний — refunded, права сняты, refunded_at", async () => {
    const s = setup();
    const o = await buy(s, "book.digital.standard");
    await s.p.refund(o.id, "family_request", 5_000);
    const second = await s.p.refund(o.id, "family_request", 5_000); // та же сумма и причина — НОВЫЙ возврат, не повтор
    expect(second).toMatchObject({ status: "partially_refunded", refunded_kzt: 10_000 });
    expect(s.store.refunds.map((r) => r.provider_refund_id)).toHaveLength(2);
    expect(new Set(s.store.refunds.map((r) => r.provider_refund_id)).size).toBe(2);
    expect(await s.p.rightState(FAM, "book")).toBe("active");
    const last = await s.p.refund(o.id, "family_request"); // без суммы — весь остаток 4 900
    expect(last).toMatchObject({ status: "refunded", refunded_kzt: 14_900 });
    expect(last.refunded_at).toBeTruthy();
    expect(s.store.refunds.map((r) => r.amount_kzt)).toEqual([5_000, 5_000, 4_900]);
    expect(await s.p.rightState(FAM, "book")).toBe("revoked");
    // повтор полного возврата — без ошибок и без нового возврата у провайдера; частичный по возвращённому — отказ
    expect((await s.p.refund(o.id, "family_request")).status).toBe("refunded");
    expect(s.store.refunds).toHaveLength(3);
    await expect(s.p.refund(o.id, "family_request", 100)).rejects.toMatchObject({ code: "not_refundable" });
  });

  it("сумма ровно равна остатку — полный возврат; без суммы и без частичных — как раньше", async () => {
    const s = setup();
    const a = await buy(s, "extra.tale2"); // 6 900
    expect((await s.p.refund(a.id, "test", 6_900)).status).toBe("refunded");
    expect(await s.p.rightState(FAM, "tale2")).toBe("revoked");
    const b = await buy(s, "extra.lang", { items: [{ sku: "extra.lang", meta: { lang: "kk" } }] });
    expect(await s.p.refund(b.id, "test")).toMatchObject({ status: "refunded", refunded_kzt: b.amount_kzt });
  });

  it("сумма: целая, > 0, не больше остатка; минимум провайдера для частичного (но остаток можно любой)", async () => {
    const s = setup((demo) => ({ ...demo, supports: { ...demo.supports, minPartialRefundKzt: 10 } }));
    const o = await buy(s, "book.digital.standard");
    for (const bad of [0, -5, 1.5, Number.NaN]) {
      await expect(s.p.refund(o.id, "test", bad)).rejects.toMatchObject({ code: "bad_amount" });
    }
    await expect(s.p.refund(o.id, "test", 14_901)).rejects.toMatchObject({ code: "bad_amount" });
    await expect(s.p.refund(o.id, "test", 9)).rejects.toMatchObject({ code: "bad_amount", message: expect.stringContaining("10 ₸") });
    expect(s.store.refunds).toHaveLength(0);
    expect((await s.p.getStatus(o.id))!.status).toBe("paid");
    await s.p.refund(o.id, "test", 14_895);
    expect((await s.p.refund(o.id, "test", 5)).status).toBe("refunded"); // остаток 5 ₸ меньше минимума, но это остаток
  });

  it("неоплаченный заказ и чужой id — отказ как у полного", async () => {
    const s = setup();
    const r = await s.p.createOrder({ familyId: FAM, items: [{ sku: "extra.tale2" }], idempotencyKey: key() });
    await expect(s.p.refund(r.order.id, "test", 100)).rejects.toBeInstanceOf(PaymentError);
    await expect(s.p.refund("22222222-2222-4222-8222-222222222222", "test", 100)).rejects.toMatchObject({ code: "unknown_order" });
  });
});

describe("Т12 (#1126): повтор и сбой провайдера", () => {
  it("провайдер упал: возврат остаётся requested (сумма занята), повтор — тот же ключ, один возврат", async () => {
    const calls: { key?: string; amount: number }[] = [];
    let fail = true;
    const s = setup((demo) => ({
      ...demo,
      async refund(i) {
        calls.push({ key: i.idempotencyKey, amount: i.amountKzt });
        if (fail) throw new Error("timeout");
        return demo.refund(i);
      },
    }));
    const o = await buy(s, "book.digital.standard");
    await expect(s.p.refund(o.id, "family_request", 4_000)).rejects.toThrow("timeout");
    expect(s.store.refunds).toMatchObject([{ status: "requested", amount_kzt: 4_000 }]);
    expect((await s.p.getStatus(o.id))!).toMatchObject({ status: "paid", refunded_kzt: 0 });
    // другая сумма, пока первая не доведена, не должна «обогнать» её сверх остатка
    await expect(s.p.refund(o.id, "family_request", 11_000)).rejects.toMatchObject({ code: "bad_amount" });
    fail = false;
    const done = await s.p.refund(o.id, "family_request", 4_000);
    expect(done).toMatchObject({ status: "partially_refunded", refunded_kzt: 4_000 });
    expect(s.store.refunds).toHaveLength(1); // не второй возврат, а тот же
    expect(calls).toHaveLength(2);
    expect(calls[0]!.key).toBeTruthy();
    expect(calls[1]!.key).toBe(calls[0]!.key);
  });

  it("зависший requested старше 30 минут сумму больше не держит", async () => {
    const s = setup((demo) => ({
      ...demo,
      async refund() {
        throw new Error("down");
      },
    }));
    const o = await buy(s, "book.digital.standard");
    await expect(s.p.refund(o.id, "test", 10_000)).rejects.toThrow("down");
    s.store.refunds[0]!.created_at = new Date(Date.now() - 31 * 60_000).toISOString();
    await expect(s.p.refund(o.id, "test", 14_000)).rejects.toThrow("down"); // дошли до провайдера: сумма не занята
  });

  it("асинхронный провайдер (status requested): заказ не меняется до уведомления; уведомление закрывает ТОТ ЖЕ возврат", async () => {
    const s = setup((demo) => ({
      ...demo,
      async refund(i) {
        return { providerRefundId: `async_${i.idempotencyKey}`, status: "requested" };
      },
    }));
    const o = await buy(s, "book.digital.standard");
    const after = await s.p.refund(o.id, "defect", 3_000);
    expect(after).toMatchObject({ status: "paid", refunded_kzt: 0 });
    expect(s.store.refunds).toMatchObject([{ status: "requested", amount_kzt: 3_000 }]);
    const ev = s.demo.event({ event_id: "bank-1", kind: "refunded", provider_ref: o.provider_ref!, order_id: o.id, amount_kzt: 3_000 });
    expect(await s.p.handleWebhook("demo", ev.rawBody, ev.signature)).toEqual({ ok: true, duplicate: false, status: "partially_refunded" });
    expect(s.store.refunds).toHaveLength(1);
    expect(s.store.refunds[0]).toMatchObject({ status: "done", provider_refund_id: "bank-1", reason_code: "defect" });
    expect((await s.p.getStatus(o.id))!.refunded_kzt).toBe(3_000);
  });
});

describe("Т12 (#1126): уведомление банка о возврате", () => {
  it("частичное не снимает права и не считается дважды при повторе; полное (≥ остатка) — снимает", async () => {
    const s = setup();
    const o = await buy(s, "book.digital.standard");
    const part = s.demo.event({ event_id: "bank-p1", kind: "refunded", provider_ref: o.provider_ref!, order_id: o.id, amount_kzt: 2_000 });
    for (let i = 0; i < 3; i++) expect((await s.p.handleWebhook("demo", part.rawBody, part.signature)).status).toBe("partially_refunded");
    expect(await s.p.rightState(FAM, "book")).toBe("active");
    expect((await s.p.getStatus(o.id))!).toMatchObject({ status: "partially_refunded", refunded_kzt: 2_000 });
    expect(s.store.refunds).toMatchObject([{ amount_kzt: 2_000, reason_code: "provider", requested_by: "provider:demo" }]);
    // остаток 12 900 — сообщение на 14 900 (весь платёж) тоже закрывает заказ целиком
    const full = s.demo.event({ event_id: "bank-p2", kind: "refunded", provider_ref: o.provider_ref!, order_id: o.id, amount_kzt: 14_900 });
    expect((await s.p.handleWebhook("demo", full.rawBody, full.signature)).status).toBe("refunded");
    expect(await s.p.rightState(FAM, "book")).toBe("revoked");
    expect((await s.p.getStatus(o.id))!.refunded_kzt).toBe(14_900);
    // поздняя «оплата» по уже возвращённому заказу ничего не открывает
    const late = s.demo.event({ event_id: "bank-late", kind: "paid", provider_ref: o.provider_ref!, order_id: o.id, amount_kzt: 14_900 });
    expect((await s.p.handleWebhook("demo", late.rawBody, late.signature)).status).toBe("refunded");
  });

  it("повтор «оплачено» по частично возвращённому заказу — не «двойная оплата» и не меняет статус", async () => {
    const s = setup();
    const o = await buy(s, "book.digital.standard");
    await s.p.refund(o.id, "test", 1_000);
    const again = s.demo.event({ event_id: "paid-again", kind: "paid", provider_ref: o.provider_ref!, order_id: o.id, amount_kzt: 14_900 });
    expect((await s.p.handleWebhook("demo", again.rawBody, again.signature)).status).toBe("partially_refunded");
    expect(await s.p.rightState(FAM, "book")).toBe("active");
  });
});

describe("Т12 (#1126): зачёт и «вторая книга» с учётом частичного возврата", () => {
  it("печать после цифры: зачёт — по остатку цифры; вернуть цифру нельзя, пока печать оплачена (в том числе частично возвращена)", async () => {
    const s = setup();
    const digital = await buy(s, "book.digital.standard"); // 14 900
    await s.p.refund(digital.id, "defect", 4_900);
    expect(await s.p.ownedBooksOf(FAM)).toMatchObject([{ sku: "book.digital.standard", paidKzt: 10_000 }]);
    const print = await buy(s, "book.print.standard"); // 39 900 − зачёт 10 000
    expect(print.amount_kzt).toBe(29_900);
    // цифра зачтена в печати: ни полный, ни частичный возврат цифры, пока печать оплачена
    await expect(s.p.refund(digital.id, "test", 100)).rejects.toMatchObject({ code: "not_refundable" });
    await s.p.refund(print.id, "defect", 1_000);
    await expect(s.p.refund(digital.id, "test")).rejects.toMatchObject({ code: "not_refundable" });
    await s.p.refund(print.id, "test"); // остаток печати — полный возврат
    expect((await s.p.refund(digital.id, "test")).status).toBe("refunded");
  });

  it("вторая книга: частично возвращённая книга остаётся действующей — другой рассказчик по −20 %", async () => {
    const s = setup();
    const first = await buy(s, "book.digital.standard");
    await s.p.refund(first.id, "defect", 2_000);
    const second = await buy(s, "book.digital.standard", { items: [{ sku: "book.digital.standard", meta: { storyteller: "st-2" } }] });
    expect(second.amount_kzt).toBe(11_920); // 14 900 − 20 %
    expect(second.discount_rule).toBe("second_book");
    // а полностью возвращённая книга перестаёт считаться: при двух вернувшихся книгах «второй» уже нет
    await s.p.refund(second.id, "test");
    await s.p.refund(first.id, "test");
    const again = await buy(s, "book.digital.standard", { items: [{ sku: "book.digital.standard", meta: { storyteller: "st-3" } }] });
    expect(again.amount_kzt).toBe(14_900);
    expect(again.discount_rule).toBeNull();
  });
});

describe("Т12 (#1126): печать и правило Р13", () => {
  it("частично возвращённую печать можно отметить «в типографии»; после — частичный возврат только по браку", async () => {
    const s = setup();
    const o = await buy(s, "book.print.standard");
    await s.p.refund(o.id, "family_request", 1_000);
    expect((await s.p.setPrintStage(o.id, "sent_to_print")).print_stage).toBe("sent_to_print");
    await expect(s.p.refund(o.id, "family_request", 500)).rejects.toMatchObject({ code: "not_refundable" });
    expect(await s.p.refund(o.id, "defect", 500)).toMatchObject({ status: "partially_refunded", refunded_kzt: 1_500 });
  });
});
