// Л1f (флаг promo_v1): промокод на оплате и «Активировать подарок» — ручки /api/checkout и /api/checkout/gift на памяти.
// Промокод проверяет только сервер; не складывается; «Код не подошёл» одним текстом; 100 % — только аккаунту; заказ на 0 ₸ —
// режим promo без провайдера, права и «оплачено».
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const jar = new Map<string, string>();
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => (jar.has(name) ? { name, value: jar.get(name)! } : undefined),
    set: (name: string, value: string) => void jar.set(name, value),
  }),
  headers: async () => new Headers({ "x-forwarded-for": "10.0.0.7" }),
}));
type FakeSession = { accountId: string; fresh: boolean; service: { emailHmacOf: () => Promise<string>; role: () => Promise<string> } };
const account: { current: FakeSession | null } = { current: null };
/** Вошедший владелец книги (почта подтверждена) */
const owner = (h: string): FakeSession => ({ accountId: crypto.randomUUID(), fresh: true, service: { emailHmacOf: async () => h.repeat(64), role: async () => "owner" } });
vi.mock("@/lib/auth/server", async (orig) => ({ ...(await orig<typeof import("@/lib/auth/server")>()), currentAccount: async () => account.current }));

import { POST as createFamily } from "../families/route";
import { POST as checkout } from "./route";
import { POST as gift } from "./gift/route";
import { memoryPaymentsStore } from "@/lib/db/payments";
import { promoStore } from "@/lib/db/promo";
import { promoService } from "@/lib/payments/promo/server";
import type { MemoryPromoStore } from "@/lib/payments/promo/store";

async function newFamily() {
  const form = new FormData();
  form.set("name", "Книга семьи Тест");
  form.set("region", "KZ");
  form.set("storytellerName", "Бабушка");
  form.set("birthYear", "1941");
  const res = await createFamily(new Request("http://localhost/api/families", { method: "POST", body: form }));
  return (await res.json()) as { token: string };
}

const post = (fn: (r: Request) => Promise<Response>, url: string, token: string, body: unknown) =>
  fn(new Request(`http://localhost${url}`, { method: "POST", headers: { "content-type": "application/json", "x-family-token": token }, body: JSON.stringify(body) }));
const pay = (token: string, body: unknown) => post(checkout, "/api/checkout", token, body);
const giftCall = (token: string, body: unknown) => post(gift, "/api/checkout/gift", token, body);

let seq = 0;
async function campaignCode(i: Partial<Parameters<NonNullable<ReturnType<typeof promoService>>["createCampaign"]>[0]> = {}) {
  const promo = promoService()!;
  const c = await promo.createCampaign({ kind: "campaign", title: "Тест", discountKind: "pct", discountValue: 20, ...i });
  const code = `TEST-${Date.now().toString(36).toUpperCase().slice(-5)}${++seq}`;
  await promo.addCampaignCode(c, code);
  return code;
}

beforeEach(() => {
  jar.clear();
  jar.set("ks_dev", crypto.randomUUID());
  account.current = null;
  (promoStore() as MemoryPromoStore).attempts = [];
});
afterEach(() => vi.unstubAllEnvs());

describe("POST /api/checkout — промокод (promo_v1)", () => {
  it("предпросмотр: «Промокод −20 % → −2 980 ₸»; заказ со скидкой; повтор семьёй — «Код не подошёл»", async () => {
    const code = await campaignCode();
    const { token } = await newFamily();
    const pv = await (await pay(token, { plan: "digital-2", promo: code.toLowerCase(), preview: true })).json();
    expect(pv.preview).toMatchObject({ amountKzt: 11_920, discountKzt: 2_980, promo: { applied: true, discountKzt: 2_980, label: "−20 %", kept: false } });
    const res = await pay(token, { plan: "digital-2", promo: code, idempotencyKey: crypto.randomUUID() });
    expect(res.status).toBe(201);
    const order = await res.json();
    expect(order).toMatchObject({ status: "paid", amountKzt: 11_920, discountKzt: 2_980, promo: { applied: true } });
    const red = await promoStore()!.redemptionByOrder(order.orderId);
    expect(red).toMatchObject({ status: "consumed", discount_kzt: 2_980 });
    // один код кампании на семью
    const again = await pay(token, { plan: "digital-3", promo: code, preview: true });
    expect(again.status).toBe(400);
    expect((await again.json()).message).toBe("Код не подошёл");
  });

  it("код общины выгоднее — «У вас уже скидка больше — оставили её», бронь не делается", async () => {
    const code = await campaignCode({ discountValue: 10 });
    const { token } = await newFamily();
    const pv = await (await pay(token, { plan: "digital-2", code: "АКНЦ", promo: code, preview: true })).json();
    expect(pv.preview).toMatchObject({ amountKzt: 12_665, promo: { applied: false, kept: true, message: "У вас уже скидка больше — оставили её" } });
    const order = await (await pay(token, { plan: "digital-2", code: "АКНЦ", promo: code, idempotencyKey: crypto.randomUUID() })).json();
    expect(order).toMatchObject({ amountKzt: 12_665, discountKzt: 2_235 });
    expect(await promoStore()!.redemptionByOrder(order.orderId)).toBeNull();
  });

  it("неизвестный код, код не на этот товар — один ответ «Код не подошёл»; перебор — «Слишком много попыток»", async () => {
    const printOnly = await campaignCode({ skus: ["book.print"] });
    const { token } = await newFamily();
    for (const c of ["NOSUCH-1", printOnly]) {
      const r = await pay(token, { plan: "digital-2", promo: c, preview: true });
      expect(r.status).toBe(400);
      expect((await r.json()).message).toBe("Код не подошёл");
    }
    for (let i = 0; i < 4; i++) await pay(token, { plan: "digital-2", promo: `NOSUCH-${i + 2}`, preview: true });
    const blocked = await pay(token, { plan: "digital-2", promo: printOnly, preview: true });
    expect((await blocked.json()).message).toMatch(/Слишком много попыток/);
  });

  it("#1990: бюджета кампании не хватает на эту скидку — «Бюджет акции закончился» сразу при вводе и при оплате", async () => {
    const code = await campaignCode({ budgetKzt: 100 });
    const { token } = await newFamily();
    for (const extra of [{ preview: true }, { idempotencyKey: crypto.randomUUID() }]) {
      const r = await pay(token, { plan: "digital-2", promo: code, ...extra });
      expect(r.status).toBe(400);
      expect((await r.json()).message).toBe("Бюджет акции закончился");
    }
  });

  it("#1990: бюджет держит бронь этой же семьи — код по-прежнему показан со скидкой", async () => {
    const code = await campaignCode({ budgetKzt: 3_000 });
    vi.stubEnv("PAY_DEMO_FLOW", "redirect");
    const { token } = await newFamily();
    const first = await (await pay(token, { plan: "digital-2", promo: code, idempotencyKey: crypto.randomUUID() })).json();
    expect(first).toMatchObject({ status: expect.stringMatching(/created|pending/), amountKzt: 11_920 });
    expect((await (await pay(token, { plan: "digital-2", promo: code, preview: true })).json()).preview).toMatchObject({ amountKzt: 11_920, promo: { applied: true } });
    const other = await pay((await newFamily()).token, { plan: "digital-2", promo: code, preview: true });
    expect((await other.json()).message).toBe("Бюджет акции закончился");
  });

  it("флаг выключен (FLAGS_ON=payments_v2) — промокод не принимается", async () => {
    const code = await campaignCode();
    const { token } = await newFamily();
    vi.stubEnv("FLAGS_ON", "payments_v2");
    const r = await pay(token, { plan: "digital-2", promo: code, preview: true });
    expect(r.status).toBe(400);
  });
});

describe("POST /api/checkout/gift — «Активировать подарок»", () => {
  async function giftCode(sku = "book.digital.standard") {
    const promo = promoService()!;
    const c = await promo.createCampaign({ kind: "gift", title: "Подарок", discountKind: "free", discountValue: 0, giftSku: sku });
    return (await promo.issueCode({ campaign: c })).code;
  }

  it("без входа по почте — «Код не подошёл»; с аккаунтом — заказ на 0 ₸ режима promo, права, «оплачено»", async () => {
    const code = await giftCode();
    const { token } = await newFamily();
    const guest = await giftCall(token, { code, preview: true });
    expect(guest.status).toBe(400);
    expect((await guest.json()).message).toBe("Код не подошёл");

    account.current = owner("c");
    const pv = await (await giftCall(token, { code, preview: true })).json();
    // В1c: в тестах book_editions включён — подарок цифровой книги семье с версиями становится версией книги
    expect(pv.gift).toMatchObject({ sku: "book.standard", title: expect.stringContaining("Стандарт") });
    const res = await giftCall(token, { code });
    expect(res.status).toBe(201);
    const done = await res.json();
    expect(done).toMatchObject({ status: "paid", sku: "book.standard" });
    const order = memoryPaymentsStore().orders.find((o) => o.id === done.orderId)!;
    expect(order).toMatchObject({ amount_kzt: 0, discount_kzt: 14_900, mode: "promo", provider: "promo", status: "paid" });
    expect(memoryPaymentsStore().entitlements.some((e) => e.order_id === order.id && e.sku === "book.standard")).toBe(true);
    expect(await promoStore()!.redemptionByOrder(order.id)).toMatchObject({ status: "consumed" });
    // код одноразовый: другой семье уже не подходит
    account.current = null;
    const other = (await newFamily()).token;
    account.current = owner("c");
    expect((await giftCall(other, { code, preview: true })).status).toBe(400);
  });

  it("обычный код (не подарок) на экране подарка — «Код не подошёл»; подарок на главной оплате — подсказка про экран подарка", async () => {
    const code = await campaignCode();
    const g = await giftCode();
    const { token } = await newFamily();
    account.current = owner("d");
    expect((await giftCall(token, { code, preview: true })).status).toBe(400);
    const pv = await (await pay(token, { plan: "digital-2", promo: g, preview: true })).json();
    expect(pv.preview.promo).toMatchObject({ gift: true, applied: false });
  });
});
