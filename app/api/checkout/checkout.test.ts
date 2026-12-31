// Демо-оплата без Supabase (память процесса). Без флага payments_v2 (FLAGS_ON=none) — старый путь: цены финмодели,
// paid_demo в demo_orders, без дублей. С флагом — S1а: orders → уведомление демо → entitlements, цены экономики 05.12.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
import { POST as createFamily } from "../families/route";
import { POST as checkout } from "./route";
import { getDemoOrderStore, MemoryDemoOrderStore } from "./orders";
import { findPlan, PLANS, planOfOrder } from "@/lib/payments/plans";
import { memoryPaymentsStore } from "@/lib/db/payments";
import { hasRight, paymentsV2 } from "@/lib/payments/server";
import { POST as webhook } from "../payments/webhook/[provider]/route";
import { POST as payDemo } from "./pay/route";
import { createDemoProvider } from "@/lib/payments/providers/demo";

/** #1910: печать продаём только с адресом */
const DELIVERY = { name: "Тестовый Получатель", phone: "+7 700 000 00 00", address: "Алматы, улица Примерная, 1" };

async function newFamily() {
  const form = new FormData();
  form.set("name", "Книга семьи Ким");
  form.set("region", "KZ");
  form.set("storytellerName", "Бабушка Анна");
  form.set("birthYear", "1941");
  const res = await createFamily(new Request("http://localhost/api/families", { method: "POST", body: form }));
  return (await res.json()) as { token: string };
}

function pay(token: string | null, body: unknown) {
  return checkout(
    new Request("http://localhost/api/checkout", {
      method: "POST",
      headers: { "content-type": "application/json", ...(token ? { "x-family-token": token } : {}) },
      body: JSON.stringify(body),
    }),
  );
}

const store = () => getDemoOrderStore() as MemoryDemoOrderStore;

const legacyPath = () => {
  beforeEach(() => vi.stubEnv("FLAGS_ON", "none"));
  afterEach(() => vi.unstubAllEnvs());
};

describe("каталог (старый путь)", () => {
  it("уровни и цены совпадают с финмоделью", () => {
    expect(PLANS.map((p) => [p.id, p.priceKzt])).toEqual([
      ["digital-1", 6_900],
      ["digital-2", 14_900],
      ["digital-3", 24_900],
      ["print-1", 39_900],
      ["print-2", 59_900],
    ]);
  });
});

describe("POST /api/checkout — без флага payments_v2", () => {
  legacyPath();
  it("пишет заказ paid_demo с суммой уровня, повтор не создаёт дубль", async () => {
    const { token } = await newFamily();
    const first = await pay(token, { plan: "digital-3", extras: ["tale"] }); // 24 900 + сказка 6 900
    expect(first.status).toBe(201);
    const a = await first.json();
    expect(a).toMatchObject({ status: "paid_demo", amountKzt: 31_800, demo: true, repeated: false });

    const again = await pay(token, { plan: "digital-3", extras: ["tale", "tale"] });
    expect(again.status).toBe(200);
    expect((await again.json()).orderId).toBe(a.orderId);

    const order = store().orders.find((o) => o.id === a.orderId)!;
    expect(order).toMatchObject({ product: "digital", amount_kzt: 31_800, status: "paid_demo", provider: "demo" });
    expect(planOfOrder(order)?.id).toBe("digital-3");
    expect(store().orders.filter((o) => o.family_id === order.family_id)).toHaveLength(1);
  });

  it("двойной тап (два запроса одновременно) — один заказ", async () => {
    const { token } = await newFamily();
    const [r1, r2] = await Promise.all([pay(token, { plan: "print-2" }), pay(token, { plan: "print-2" })]);
    const [a, b] = [await r1.json(), await r2.json()];
    expect(a.orderId).toBe(b.orderId);
    expect(a.amountKzt).toBe(59_900);
  });

  it("клиент не может подложить уровень или неизвестный доп", async () => {
    const { token } = await newFamily();
    const res = await pay(token, { plan: "digital-1", extras: ["plan:digital-3"] });
    expect((await res.json()).amountKzt).toBe(findPlan("digital-1")!.priceKzt);
    expect((await pay(token, { plan: "digital-1", extras: ["video"] })).status).toBe(400);
    expect((await pay(token, { plan: "gold-9" })).status).toBe(400);
  });

  it("без ссылки семьи — 403", async () => {
    expect((await pay(null, { plan: "digital-1" })).status).toBe(403);
    expect((await pay("0".repeat(64), { plan: "digital-1" })).status).toBe(403);
  });
});

// S1а: флаг payments_v2 включён окружением (в тестах FLAGS_ON не задан → все флаги, кроме Production).
describe("POST /api/checkout — флаг payments_v2", () => {
  const mem = () => memoryPaymentsStore();
  // Печать без макета продаём только без print_partners_v1; печать по расчёту — lib/payments/print-pay.test.ts
  const OLD_PRINT = "payments_v2,book_editions";
  afterEach(() => vi.unstubAllEnvs());
  const familyOf = async (token: string) => (await (await pay(token, { plan: "digital-2", preview: true })).json()) as { preview: { amountKzt: number } };

  it("флаг включён вне Production", () => {
    expect(paymentsV2()).toBe(true);
  });

  it("заказ в orders → уведомление демо → paid и право «книга»; повтор с тем же ключом — тот же заказ", async () => {
    const { token } = await newFamily();
    const key = crypto.randomUUID();
    const res = await pay(token, { plan: "digital-2", idempotencyKey: key });
    expect(res.status).toBe(201);
    const a = await res.json();
    expect(a).toMatchObject({ status: "paid", amountKzt: 14_900, discountKzt: 0, demo: true, repeated: false, redirectUrl: null, plan: "digital-2" });
    const order = mem().orders.find((o) => o.id === a.orderId)!;
    expect(order).toMatchObject({ status: "paid", provider: "demo", mode: "demo", price_version: "2026-12-05" });
    // В1c: в тестах включены все флаги, в том числе book_editions — право несёт версию книги (без флага — book.digital.standard, тест ниже)
    expect(mem().entitlements.filter((e) => e.order_id === order.id).map((e) => e.sku)).toEqual(["book.standard"]);
    expect(mem().events.filter((e) => e.order_id === order.id)).toHaveLength(1);
    expect(await hasRight(order.family_id, "book", async () => false)).toBe(true);
    // в demo_orders новый путь не пишет
    expect(store().orders.filter((o) => o.family_id === order.family_id)).toHaveLength(0);

    const again = await pay(token, { plan: "digital-2", idempotencyKey: key });
    expect(again.status).toBe(200);
    expect((await again.json()).orderId).toBe(a.orderId);
    // та же книга с новым ключом (новое открытие страницы) — не второй заказ
    const third = await pay(token, { plan: "digital-2", idempotencyKey: crypto.randomUUID() });
    expect(await third.json()).toMatchObject({ orderId: a.orderId, repeated: true });
  });

  it("В1c: без флага book_editions — тариф как сейчас (book.digital.*), байт в байт", async () => {
    vi.stubEnv("FLAGS_ON", "payments_v2");
    try {
      const { token } = await newFamily();
      const a = await (await pay(token, { plan: "digital-1", idempotencyKey: crypto.randomUUID() })).json();
      expect(a).toMatchObject({ status: "paid", amountKzt: 12_900 });
      expect(mem().entitlements.filter((e) => e.order_id === a.orderId).map((e) => e.sku)).toEqual(["book.digital.short"]);
      const up = await (await pay(token, { plan: "digital-2", idempotencyKey: crypto.randomUUID() })).json();
      expect(up).toMatchObject({ status: "paid", amountKzt: 2_000 });
      expect(mem().orders.find((o) => o.id === up.orderId)!.items[0]!.sku).toBe("book.digital.standard");
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it("В1c: с флагом book_editions — версия книги, тариф полнее — апгрейд upgrade.<сейчас>.<до> (разница цен)", async () => {
    const { token } = await newFamily();
    const a = await (await pay(token, { plan: "digital-1", idempotencyKey: crypto.randomUUID() })).json();
    expect(mem().entitlements.filter((e) => e.order_id === a.orderId).map((e) => e.sku)).toEqual(["book.short"]);
    const pv = await (await pay(token, { plan: "digital-3", preview: true })).json();
    expect(pv.preview).toMatchObject({ amountKzt: 4_000, lines: [{ sku: "upgrade.short.full", rule: "upgrade", creditKzt: 12_900 }] });
    const up = await (await pay(token, { plan: "digital-3", idempotencyKey: crypto.randomUUID() })).json();
    expect(up).toMatchObject({ status: "paid", amountKzt: 4_000, plan: "digital-3" });
    expect(mem().entitlements.filter((e) => e.order_id === up.orderId).map((e) => e.sku)).toEqual(["book.full"]);
    // понижения и повторной оплаты нет: тариф ниже — уже есть, тот же заказ
    const down = await (await pay(token, { plan: "digital-2", idempotencyKey: crypto.randomUUID() })).json();
    expect(down).toMatchObject({ repeated: true, orderId: up.orderId });
  });

  it("двойной тап без ключа — один заказ", async () => {
    vi.stubEnv("FLAGS_ON", OLD_PRINT);
    const { token } = await newFamily();
    const [r1, r2] = await Promise.all([pay(token, { plan: "print-2", delivery: DELIVERY }), pay(token, { plan: "print-2", delivery: DELIVERY })]);
    const [a, b] = [await r1.json(), await r2.json()];
    expect(a.orderId).toBe(b.orderId);
    expect(a.amountKzt).toBe(59_900);
  });

  it("повышение тарифа — доплата разницы, печать после цифры — зачёт (не вторая книга); код общины −15 %, чужой код — 400", async () => {
    vi.stubEnv("FLAGS_ON", OLD_PRINT);
    const { token } = await newFamily();
    expect((await familyOf(token)).preview.amountKzt).toBe(14_900);
    await pay(token, { plan: "digital-1", idempotencyKey: crypto.randomUUID() }); // «Короткая» 12 900
    const up = (await familyOf(token)).preview; // «Стандарт» после «Короткой» — доплата
    expect(up).toMatchObject({ amountKzt: 2_000, discountKzt: 12_900 });
    const second = await (await pay(token, { plan: "digital-2", idempotencyKey: crypto.randomUUID() })).json();
    expect(second).toMatchObject({ amountKzt: 2_000, discountKzt: 12_900, status: "paid" });
    const print = await (await pay(token, { plan: "print-1", delivery: DELIVERY, idempotencyKey: crypto.randomUUID() })).json();
    expect(print).toMatchObject({ amountKzt: 25_000, discountKzt: 14_900, status: "paid" });

    const other = (await newFamily()).token;
    const pv = await (await pay(other, { plan: "digital-2", code: " акнц ", preview: true })).json();
    expect(pv.preview).toMatchObject({ amountKzt: 12_665, community: "akcc" });
    expect((await pay(other, { plan: "digital-2", code: "неверный", preview: true })).status).toBe(400);
    const withCode = await (await pay(other, { plan: "digital-2", code: "АКНЦ", idempotencyKey: crypto.randomUUID() })).json();
    expect(withCode).toMatchObject({ amountKzt: 12_665, discountKzt: 2_235 });
  });

  it("клиент не подложит тариф, «скоро» или неизвестный доп; без ссылки — 403", async () => {
    const { token } = await newFamily();
    expect((await pay(token, { plan: "gold-9" })).status).toBe(400);
    expect((await pay(token, { plan: "digital-1", extras: ["extra.video"] })).status).toBe(400);
    expect((await pay(token, { plan: "digital-1", extras: ["video"] })).status).toBe(400);
    expect((await pay(token, { plan: "digital-1", extras: ["plan:digital-3"] })).status).toBe(201);
    expect((await pay(null, { plan: "digital-1" })).status).toBe(403);
  });

  it("режим redirect: страница оплаты демо → «Оплатить (демо)» проводит уведомление; чужой заказ — 404", async () => {
    vi.stubEnv("FLAGS_ON", OLD_PRINT);
    vi.stubEnv("PAY_DEMO_FLOW", "redirect");
    try {
      const { token } = await newFamily();
      const a = await (await pay(token, { plan: "print-1", delivery: DELIVERY, idempotencyKey: crypto.randomUUID() })).json();
      expect(a.status).toBe("pending");
      expect(a.redirectUrl).toBe(`/checkout/${encodeURIComponent(token)}/pay?order=${a.orderId}`);
      const famId = mem().orders.find((o) => o.id === a.orderId)!.family_id;
      expect(await hasRight(famId, "book", async () => false)).toBe(false);

      const stranger = (await newFamily()).token;
      const call = (t: string, body: unknown) =>
        payDemo(new Request("http://localhost/api/checkout/pay", { method: "POST", headers: { "content-type": "application/json", "x-family-token": t }, body: JSON.stringify(body) }));
      expect((await call(stranger, { orderId: a.orderId, action: "pay" })).status).toBe(404);
      const r = await call(token, { orderId: a.orderId, action: "pay" });
      expect(await r.json()).toMatchObject({ status: "paid" });
      expect(await hasRight(famId, "print", async () => false)).toBe(true);
    } finally {
      vi.unstubAllEnvs();
    }
  });
});

describe("POST /api/payments/webhook/demo", () => {
  const call = (body: string, sig: string | null, provider = "demo") =>
    webhook(new Request(`http://localhost/api/payments/webhook/${provider}`, { method: "POST", headers: sig ? { "x-demo-signature": sig } : {}, body }), {
      params: Promise.resolve({ provider }),
    });

  it("подпись верна — 200 и права; повтор — 200 duplicate; подпись неверна — 400; чужой провайдер — 404", async () => {
    vi.stubEnv("PAY_DEMO_FLOW", "redirect");
    try {
      const { token } = await newFamily();
      const a = await (await pay(token, { plan: "digital-3", idempotencyKey: crypto.randomUUID() })).json();
      const order = memoryPaymentsStore().orders.find((o) => o.id === a.orderId)!;
      const demo = createDemoProvider({ secret: process.env.CRON_SECRET?.trim() || "kniga-demo-pay-local", flow: "instant" });
      const ev = demo.event({ event_id: `evt-${order.id}`, kind: "paid", provider_ref: order.provider_ref!, order_id: order.id, amount_kzt: 16_900 });
      expect((await call(ev.rawBody, "f".repeat(64))).status).toBe(400);
      expect((await call(ev.rawBody, null)).status).toBe(400);
      expect((await call(ev.rawBody, ev.signature, "halyk")).status).toBe(404);
      const ok1 = await call(ev.rawBody, ev.signature);
      expect(ok1.status).toBe(200);
      expect(await ok1.json()).toEqual({ ok: true, status: "paid", duplicate: false });
      const ok2 = await call(ev.rawBody, ev.signature);
      expect(await ok2.json()).toEqual({ ok: true, status: "paid", duplicate: true });
      expect(memoryPaymentsStore().entitlements.filter((e) => e.order_id === order.id)).toHaveLength(1);
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it("без флага — 404", async () => {
    vi.stubEnv("FLAGS_ON", "none");
    try {
      expect((await call("{}", "x")).status).toBe(404);
    } finally {
      vi.unstubAllEnvs();
    }
  });
});
