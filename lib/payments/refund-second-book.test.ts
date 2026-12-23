// П2 (#1055, флаг refund_second_book; решение Данила 11.12): первую книгу возвращаем за вычетом скидки второй.
// Главное правило: сколько бы книг ни вернули и в каком порядке, у семьи остаётся уплаченной ровно цена оставшихся книг.
import { describe, expect, it, vi } from "vitest";
import { defaultPriceBook } from "./catalog";
import type { PaymentProvider } from "./port";
import { createDemoProvider } from "./providers/demo";
import { createPayments, type PaymentsDeps } from "./service";
import { HELD_REFUND, MemoryPaymentsStore, NET_REFUND, type OrderRow } from "./store";

const SECRET = "test-secret";
const URLS = { returnUrl: "/r", failUrl: "/f", resultUrl: "/w" };
const FULL = 14_900;
const LESS = 11_920;
const HELD = FULL - LESS;

function setup(over: Partial<PaymentsDeps> = {}, wrap: (p: PaymentProvider) => PaymentProvider = (p) => p) {
  const store = new MemoryPaymentsStore();
  const families = new Set<string>();
  const provider = wrap(createDemoProvider({ secret: SECRET, flow: "instant" }));
  const alert = vi.fn(async () => undefined);
  const p = createPayments({ store, providers: { demo: provider }, defaultProvider: "demo", priceBook: async () => defaultPriceBook(), buyerFamilies: async () => [...families], alert, ...over });
  async function pay(order: OrderRow): Promise<OrderRow> {
    const start = await p.createPayment(order, URLS);
    if (start.confirmation) await p.handleWebhook("demo", start.confirmation.rawBody, start.confirmation.signature);
    return (await store.getOrder(order.id))!;
  }
  /** Новая книга того же покупателя: скидка — если оплачена ровно одна другая */
  async function buy(family: string = crypto.randomUUID()): Promise<OrderRow> {
    const others = await Promise.all([...families].filter((f) => f !== family).map((f) => p.ownedBooksOf(f)));
    families.add(family);
    const { order } = await p.createOrder({ familyId: family, items: [{ sku: "book.digital.standard" }], idempotencyKey: crypto.randomUUID(), payerBooks: others.filter((o) => o.length > 0).length });
    return pay(order);
  }
  /** Сколько денег покупателя осталось у нас */
  const kept = () => store.orders.reduce((s, o) => s + (o.paid_at ? o.amount_kzt - o.refunded_kzt : 0), 0);
  return { store, p, pay, buy, kept, alert };
}

describe("П2 (#1055): возврат первой книги за вычетом скидки второй", () => {
  it("куплены А 14 900 и Б 11 920: А возвращаем 11 920, права сняты; потом Б — и удержанное возвращается само", async () => {
    const s = setup();
    const a = await s.buy();
    const b = await s.buy();
    expect([a.amount_kzt, b.amount_kzt]).toEqual([FULL, LESS]);
    expect(await s.p.refundPlan(a)).toEqual({ returnKzt: LESS, withheldKzt: HELD, second: b.number });
    expect(await s.p.refund(a.id, "family_request", undefined, "operator:adm")).toMatchObject({ status: "refunded", refunded_kzt: LESS });
    expect(await s.p.rightState(a.family_id, "book")).toBe("revoked");
    expect(await s.p.rightState(b.family_id, "book")).toBe("active");
    expect(s.store.refunds).toMatchObject([{ amount_kzt: LESS, reason_code: NET_REFUND, status: "done", requested_by: "operator:adm" }]);
    expect(s.store.entitlements.find((e) => e.order_id === a.id)?.revoke_reason).toBe("family_request");
    expect(s.kept()).toBe(FULL); // осталась одна книга — уплачена её полная цена
    // повтор ничего не добавляет
    await s.p.refund(a.id, "family_request");
    expect(s.store.refunds).toHaveLength(1);

    expect(await s.p.refund(b.id, "family_request")).toMatchObject({ status: "refunded", refunded_kzt: LESS });
    expect(await s.p.getStatus(a.id)).toMatchObject({ status: "refunded", refunded_kzt: FULL });
    expect(s.store.refunds.at(-1)).toMatchObject({ order_id: a.id, amount_kzt: HELD, reason_code: HELD_REFUND, status: "done" });
    expect(s.kept()).toBe(0);
    expect(s.alert).not.toHaveBeenCalled();
  });

  it("сначала вернули вторую — её 11 920 целиком, потом первую — 14 900 целиком", async () => {
    const s = setup();
    const a = await s.buy();
    const b = await s.buy();
    expect((await s.p.refund(b.id, "family_request")).refunded_kzt).toBe(LESS);
    expect((await s.p.refund(a.id, "family_request")).refunded_kzt).toBe(FULL);
    expect(s.kept()).toBe(0);
  });

  it("удержали один раз: после возврата первой новая вторая — со скидкой, и её возврат, и возврат прежней — без нового вычета", async () => {
    for (const last of ["b", "c"] as const) {
      const s = setup();
      const a = await s.buy();
      const b = await s.buy();
      await s.p.refund(a.id, "family_request");
      const c = await s.buy();
      expect(c.amount_kzt).toBe(LESS);
      expect(s.kept()).toBe(FULL + LESS);
      const o = last === "b" ? b : c;
      expect((await s.p.refund(o.id, "family_request")).refunded_kzt).toBe(LESS);
      expect(s.kept()).toBe(FULL);
      await s.p.refund((last === "b" ? c : b).id, "family_request");
      expect(s.kept()).toBe(0);
    }
  });

  it("осталось две книги и больше — не вычитаем: одна из них законно вторая", async () => {
    const s = setup();
    const a = await s.buy();
    await s.buy();
    const c = await s.buy();
    expect(c.amount_kzt).toBe(FULL);
    expect((await s.p.refund(a.id, "family_request")).refunded_kzt).toBe(FULL);
    // осталась одна, купленная со скидкой, — теперь вычитаем
    expect((await s.p.refund(c.id, "family_request")).refunded_kzt).toBe(LESS);
    expect(s.kept()).toBe(FULL);
  });

  it("брак, двойная оплата, проверка и часть суммы — без вычета; остаток после частичного — с вычетом", async () => {
    for (const reason of ["defect", "duplicate", "test"]) {
      const s = setup();
      const a = await s.buy();
      await s.buy();
      expect((await s.p.refund(a.id, reason)).refunded_kzt).toBe(FULL);
    }
    const s = setup();
    const a = await s.buy();
    await s.buy();
    expect(await s.p.refund(a.id, "family_request", 5_000)).toMatchObject({ status: "partially_refunded", refunded_kzt: 5_000 });
    expect(await s.p.refund(a.id, "family_request")).toMatchObject({ status: "refunded", refunded_kzt: LESS });
  });

  it("не книга и одна книга — полный возврат", async () => {
    const s = setup();
    const a = await s.buy();
    const { order: tale } = await s.p.createOrder({ familyId: a.family_id, items: [{ sku: "extra.tale2" }], idempotencyKey: crypto.randomUUID() });
    await s.pay(tale);
    await s.buy();
    expect((await s.p.refund(tale.id, "family_request")).refunded_kzt).toBe(tale.amount_kzt);
    const one = setup();
    const x = await one.buy();
    expect((await one.p.refund(x.id, "family_request")).refunded_kzt).toBe(FULL);
  });

  it("флаг выключен (нет buyerFamilies) — первая возвращается полностью, как раньше", async () => {
    const s = setup({ buyerFamilies: undefined });
    const a = await s.buy();
    await s.buy();
    expect(await s.p.refundPlan(a)).toEqual({ returnKzt: FULL, withheldKzt: 0, second: null });
    expect(await s.p.refund(a.id, "family_request")).toMatchObject({ status: "refunded", refunded_kzt: FULL });
    expect(s.store.refunds).toMatchObject([{ amount_kzt: FULL, reason_code: "family_request" }]);
  });

  it("книги покупателя не прочитались — деньги не трогаем: отказ, повтор проходит; брак возвращаем и без счёта", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    let broken = false;
    const ids: string[] = [];
    const s = setup({
      buyerFamilies: async () => {
        if (broken) throw new Error("нет базы");
        return ids;
      },
    });
    const a = await s.buy();
    const b = await s.buy();
    ids.push(a.family_id, b.family_id);
    broken = true;
    await expect(s.p.refund(a.id, "family_request")).rejects.toMatchObject({ code: "not_refundable" });
    expect(s.store.refunds).toHaveLength(0);
    broken = false;
    expect((await s.p.refund(a.id, "family_request")).refunded_kzt).toBe(LESS);
  });

  it("удержанное не вернулось у провайдера — возврат второй не сломан, оператору тревога", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const s = setup({}, (demo) => ({
      ...demo,
      refund: async (i) => {
        if (i.reason === HELD_REFUND) throw new Error("timeout");
        return demo.refund(i);
      },
    }));
    const a = await s.buy();
    const b = await s.buy();
    await s.p.refund(a.id, "family_request");
    expect(await s.p.refund(b.id, "family_request")).toMatchObject({ status: "refunded" });
    expect(s.alert).toHaveBeenCalledWith("payments_held_refund", expect.stringContaining(`№ ${a.number}`));
    expect(await s.p.getStatus(a.id)).toMatchObject({ refunded_kzt: LESS });
  });

  it("банк подтверждает позже: и вычтенный возврат, и удержанное закрываются уведомлением; чужая сумма по закрытому заказу — мимо", async () => {
    let id = 0;
    let event: { eventId: string; amountKzt: number | null; ref: string } | null = null;
    const s = setup({}, (demo) => ({
      ...demo,
      refund: async () => ({ providerRefundId: `r-${++id}`, status: "requested" as const }),
      parseWebhook: async (i) => (!event ? demo.parseWebhook(i) : { kind: "refunded" as const, eventId: event!.eventId, providerRef: event!.ref, amountKzt: event!.amountKzt }) as never,
    }));
    const a = await s.buy();
    const b = await s.buy();
    const notice = async (o: OrderRow, eventId: string, amountKzt: number | null) => {
      event = { eventId, amountKzt, ref: o.provider_ref! };
      await s.p.handleWebhook("demo", eventId, null);
    };
    expect((await s.p.refund(a.id, "family_request")).status).toBe("paid");
    await notice(a, "n-1", LESS);
    expect(await s.p.getStatus(a.id)).toMatchObject({ status: "refunded", refunded_kzt: LESS });
    await notice(a, "n-1-late", LESS); // запоздалый повтор того же возврата
    await notice(a, "n-1-none", null);
    expect(await s.p.getStatus(a.id)).toMatchObject({ refunded_kzt: LESS });
    await s.p.refund(b.id, "family_request");
    await notice(b, "n-2", LESS);
    expect(await s.p.getStatus(a.id)).toMatchObject({ refunded_kzt: LESS }); // запрошено, ждём банк
    await notice(a, "n-3", HELD);
    expect(await s.p.getStatus(a.id)).toMatchObject({ refunded_kzt: FULL });
    expect(s.store.refunds.filter((r) => r.order_id === a.id)).toHaveLength(2);
  });
});
