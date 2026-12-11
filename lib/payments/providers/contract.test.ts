// S2c-0: контракт порта оплаты — ОДИН набор сценариев для каждого адаптера (demo и halyk на моке протокола), через
// сервис lib/payments/service.ts на памяти: заказ → платёж → уведомление → orders/entitlements, повтор уведомления,
// подделка, чужая сумма, отказ → поздняя оплата, сверка без уведомления, возврат снимает права и повторяется безопасно.
// Новый адаптер (freedom …) = ещё одна строка в HARNESSES, сценарии те же.
import { describe, expect, it } from "vitest";
import { defaultPriceBook } from "../catalog";
import type { PaymentProvider } from "../port";
import { createPayments } from "../service";
import { MemoryPaymentsStore, type OrderRow } from "../store";
import { createDemoProvider } from "./demo";
import { createHalykProvider } from "./halyk";
import { createHalykMock } from "./halyk-mock";

const FAM = "22222222-2222-4222-8222-222222222222";
const SITE = "https://kniga.test";
const URLS = { returnUrl: `${SITE}/extras/tok?paid=1`, failUrl: `${SITE}/checkout/tok`, resultUrl: "" };
const MIN = 60_000;

interface Notice {
  rawBody: string;
  signature: string | null;
}

interface Harness {
  provider: PaymentProvider;
  /** Провайдер «прислал бы» уведомление об оплате этого заказа (сумма — как списал банк) */
  paid(order: OrderRow, start: { confirmation: Notice | null }, amountKzt?: number): Notice;
  failed(order: OrderRow): Notice;
  /** Уведомление с чужой подписью */
  forged(order: OrderRow): Notice;
  /** Оплата прошла у провайдера, уведомление потерялось (сверка должна найти) */
  paidSilently(order: OrderRow): void;
  /** redirectUrl обязателен (страница оплаты провайдера) */
  redirects: boolean;
}

const SECRET = "contract-secret";

function demoHarness(): Harness {
  const demo = createDemoProvider({ secret: SECRET, flow: "instant" });
  const ev = (o: OrderRow, kind: "paid" | "failed", amount = o.amount_kzt) =>
    demo.event({ kind, provider_ref: o.provider_ref!, order_id: o.id, amount_kzt: amount });
  return {
    provider: demo,
    redirects: false,
    paid: (o, start, amount) => (amount == null && start.confirmation ? start.confirmation : ev(o, "paid", amount)),
    failed: (o) => ev(o, "failed"),
    forged: (o) => ({ ...ev(o, "paid"), signature: "0".repeat(64) }),
    paidSilently: () => undefined, // demo instant: status() = paid
  };
}

function halykHarness(): Harness {
  const creds = { clientId: "test-client", clientSecret: "test-only-secret", terminal: "test-terminal" };
  const mock = createHalykMock(creds);
  const halyk = createHalykProvider({ env: "test", ...creds, fetch: mock.fetch, siteUrl: SITE });
  return {
    provider: halyk,
    redirects: true,
    paid: (o, _s, amount) => ({ rawBody: mock.pay(o.provider_ref!, amount == null ? {} : { amountKzt: amount }), signature: null }),
    failed: (o) => ({ rawBody: mock.fail(o.provider_ref!), signature: null }),
    forged: (o) => {
      const body = JSON.parse(mock.pay(o.provider_ref!)) as Record<string, unknown>;
      return { rawBody: JSON.stringify({ ...body, secret_hash: "f".repeat(40) }), signature: null };
    },
    paidSilently: (o) => void mock.pay(o.provider_ref!),
  };
}

const HARNESSES: Record<string, () => Harness> = { demo: demoHarness, halyk: halykHarness };

for (const [name, make] of Object.entries(HARNESSES)) {
  describe(`контракт порта оплаты: ${name}`, () => {
    let n = 0;
    function setup() {
      const h = make();
      const store = new MemoryPaymentsStore();
      const clock = { t: new Date("2026-12-11T10:00:00Z") };
      const p = createPayments({
        store,
        providers: { [h.provider.name]: h.provider },
        defaultProvider: h.provider.name,
        priceBook: async () => defaultPriceBook(),
        now: () => clock.t,
      });
      const urls = { ...URLS, resultUrl: `${SITE}/api/payments/webhook/${h.provider.name}` };
      const advance = (min: number) => (clock.t = new Date(clock.t.getTime() + min * MIN));
      const start = async (sku = "book.digital.standard") => {
        const r = await p.createOrder({ familyId: FAM, items: [{ sku }], idempotencyKey: `${name}-${++n}` });
        const s = await p.createPayment(r.order, urls);
        return { order: s.order, start: s };
      };
      const deliver = (nt: Notice) => p.handleWebhook(h.provider.name, nt.rawBody, nt.signature);
      return { h, store, p, start, deliver, advance };
    }

    it("платёж: pending, ссылка провайдера; прав нет до уведомления", async () => {
      const s = setup();
      const { order, start } = await s.start();
      expect(order).toMatchObject({ status: "pending", provider: name });
      expect(order.provider_ref).toBeTruthy();
      if (s.h.redirects) expect(start.redirectUrl).toMatch(/^https:\/\//);
      else expect(start.redirectUrl ?? start.confirmation).toBeTruthy();
      expect(await s.p.rightState(FAM, "book")).toBe("none");
    });

    it("уведомление «оплачено» → paid + право; три повтора — одно право, одно событие", async () => {
      const s = setup();
      const { order, start } = await s.start();
      const nt = s.h.paid(order, start);
      expect(await s.deliver(nt)).toEqual({ ok: true, duplicate: false, status: "paid" });
      expect(await s.deliver(nt)).toEqual({ ok: true, duplicate: true, status: "paid" });
      expect(await s.deliver(nt)).toEqual({ ok: true, duplicate: true, status: "paid" });
      expect(await s.p.rightState(FAM, "book")).toBe("active");
      expect(s.store.entitlements).toHaveLength(1);
      expect(s.store.entitlements[0]).toMatchObject({ order_id: order.id, source: "order" });
      expect(s.store.events.filter((e) => e.kind === "paid")).toHaveLength(1);
    });

    it("подделка подписи → отказ, прав нет", async () => {
      const s = setup();
      const { order } = await s.start();
      expect(await s.deliver(s.h.forged(order))).toMatchObject({ ok: false, code: "bad_signature" });
      expect(await s.p.rightState(FAM, "book")).toBe("none");
      expect((await s.p.getStatus(order.id))?.status).toBe("pending");
    });

    it("провайдер списал другую сумму → amount_mismatch, прав нет", async () => {
      const s = setup();
      const { order, start } = await s.start();
      expect(await s.deliver(s.h.paid(order, start, order.amount_kzt - 100))).toMatchObject({ ok: false, code: "amount_mismatch" });
      expect(await s.p.rightState(FAM, "book")).toBe("none");
    });

    it("отказ → failed; оплата позже (вторая попытка) → paid + право", async () => {
      const s = setup();
      const { order, start } = await s.start();
      expect(await s.deliver(s.h.failed(order))).toMatchObject({ ok: true, status: "failed" });
      expect(await s.p.rightState(FAM, "book")).toBe("none");
      expect(await s.deliver(s.h.paid(order, start))).toMatchObject({ ok: true, status: "paid" });
      expect(await s.p.rightState(FAM, "book")).toBe("active");
    });

    it("уведомление потерялось → сверка через 15 мин находит оплату у провайдера → paid + право", async () => {
      const s = setup();
      const { order } = await s.start();
      s.h.paidSilently(order);
      s.advance(16);
      expect(await s.p.reconcile()).toMatchObject({ checked: 1, paid: 1 });
      expect((await s.p.getStatus(order.id))?.status).toBe("paid");
      expect(await s.p.rightState(FAM, "book")).toBe("active");
    });

    it("возврат: refunded, право снято; повтор возврата — без ошибки", async () => {
      const s = setup();
      const { order, start } = await s.start();
      await s.deliver(s.h.paid(order, start));
      const back = await s.p.refund(order.id, "family_request");
      expect(back.status).toBe("refunded");
      expect(await s.p.rightState(FAM, "book")).toBe("revoked");
      expect((await s.p.refund(order.id, "family_request")).status).toBe("refunded");
      expect(s.store.events.filter((e) => e.kind === "refunded")).toHaveLength(1);
    });

    it("Т12 (#1126): частичный возврат — partially_refunded, право остаётся; повтор оборванного вызова — один возврат; остаток — refunded", async () => {
      const s = setup();
      const { order, start } = await s.start();
      await s.deliver(s.h.paid(order, start));
      const part = await s.p.refund(order.id, "defect", 4_900, "operator:test");
      expect(part).toMatchObject({ status: "partially_refunded", refunded_kzt: 4_900 });
      expect(await s.p.rightState(FAM, "book")).toBe("active");
      expect((await s.h.provider.status(order.provider_ref!)) === "refunded").toBe(false); // у банка платёж не закрыт целиком
      // та же сумма ещё раз — новый возврат (другой ключ), не повтор: у банка уже 2 × 4 900
      expect((await s.p.refund(order.id, "defect", 4_900)).refunded_kzt).toBe(9_800);
      const rest = await s.p.refund(order.id, "defect");
      expect(rest).toMatchObject({ status: "refunded", refunded_kzt: order.amount_kzt });
      expect(await s.p.rightState(FAM, "book")).toBe("revoked");
      expect(s.store.refunds.map((r) => r.amount_kzt)).toEqual([4_900, 4_900, order.amount_kzt - 9_800]);
      expect(new Set(s.store.refunds.map((r) => r.provider_refund_id)).size).toBe(3);
    });

    it("режим заказа — от провайдера: демо и тестовый стенд → mode=demo (в выручку не попадают)", async () => {
      const s = setup();
      const { order } = await s.start();
      expect(order.mode).toBe("demo");
      expect(s.h.provider.mode).toBe("demo");
    });
  });
}
