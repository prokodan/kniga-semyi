// П2 (волна П, 19.12): промокоды перед включением — #1599 (promo_v1 только в labs: после оплаты активация «оплачено») и
// #1605 (скидка суммой не меньше цены позиции обнуляет её — то же правило, что у 100 %: только аккаунту).
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
import { makeT } from "@/lib/i18n/translate";
import { defaultPriceBook } from "../catalog";
import { quote } from "../pricing";
import type { Quote } from "../pricing";
import { promoView, type PromoCtx } from "./checkout";
import { createPromo, type Who } from "./service";
import { MemoryPromoStore } from "./store";
import { consumePromoFor, promoOn, promoService } from "./server";

const book = defaultPriceBook();
const ACC = { id: "33333333-3333-4333-8333-333333333333", emailHash: "a".repeat(64) };
const whoOf = (familyId: string, account: Who["account"] = null): Who => ({ familyId, account, deviceId: "dev-p2", ip: "10.9.9.9", firstPurchase: true });

describe("#1599: promo_v1 только в labs семьи — после оплаты активация «оплачено»", () => {
  beforeEach(() => {
    vi.stubEnv("FLAGS_ON", "payments_v2");
  });

  it("код принят на оплате (флаг из labs) → бронь у заказа → consumePromoFor ставит «оплачено» без promo_v1 в FLAGS_ON", async () => {
    const familyId = crypto.randomUUID();
    expect(promoOn({ familyId, labs: [] })).toBe(false);
    expect(promoOn({ familyId, labs: ["promo_v1"] })).toBe(true);
    const promo = promoService()!;
    const c = await promo.createCampaign({ kind: "personal", title: "Лабс", discountKind: "pct", discountValue: 20, maxUses: 1 });
    const { code } = await promo.issueCode({ campaign: c });
    const r = await promo.check(code, whoOf(familyId));
    if (!r.ok) throw new Error(r.reason);
    const res = await promo.reserve({ codeId: r.code.id, campaignId: r.campaign.id }, whoOf(familyId), 2_980);
    if (!res.ok) throw new Error(res.reason);
    const orderId = crypto.randomUUID();
    await promo.attach(res.redemption.id, orderId);

    await consumePromoFor(orderId);

    // одноразовый код израсходован: другой семье не подходит (раньше бронь гасла через 30 минут и код оживал)
    expect(await promo.check(code, whoOf(crypto.randomUUID()))).toMatchObject({ ok: false, reason: "used_up" });
  });

  it("заказ без промокода — consumePromoFor ничего не делает и не падает", async () => {
    await expect(consumePromoFor(crypto.randomUUID())).resolves.toBeUndefined();
  });
});

describe("#1605: скидка суммой ≥ цены позиции — только аккаунту, как 100 %", () => {
  async function ctx(value: number, skus: string[], account: Who["account"]): Promise<PromoCtx> {
    const store = new MemoryPromoStore();
    const promo = createPromo({ store, pepper: "test-pepper-0123456789abcdef0123456789" });
    const familyId = crypto.randomUUID();
    const c = await promo.createCampaign({ kind: "campaign", title: "Сумма", discountKind: "kzt", discountValue: value, skus });
    await promo.addCampaignCode(c, "MINUS5000");
    const who = whoOf(familyId, account);
    const r = await promo.check("MINUS5000", who);
    if (!r.ok) throw new Error(r.reason);
    return { promo, who, campaign: r.campaign, codeId: r.code.id, offer: r.offer, shown: "MINUS5000", t: makeT("ru") };
  }
  const q = (c: PromoCtx, items: { sku: string; meta?: Record<string, string> }[]): Quote => quote({ items, book, paidBooks: 0, promo: c.offer });

  it("−5 000 ₸ на язык книги (4 900 ₸): гостю — «Код не подошёл», аккаунту — 0 ₸", async () => {
    const guest = await ctx(5_000, ["extra.lang"], null);
    const qg = q(guest, [{ sku: "extra.lang", meta: { lang: "kk" } }]);
    expect(qg).toMatchObject({ amountKzt: 0, promo: { applied: true, zeroesLine: true } });
    expect(() => promoView(guest, qg)).toThrow("Код не подошёл");
    const acc = await ctx(5_000, ["extra.lang"], ACC);
    expect(promoView(acc, q(acc, [{ sku: "extra.lang", meta: { lang: "kk" } }]))).toMatchObject({ applied: true, discountKzt: 4_900 });
  });

  it("корзина книга + язык: позиция языка обнулена суммой — гостю тоже нельзя, хотя заказ не 0 ₸", async () => {
    const guest = await ctx(5_000, ["extra.lang"], null);
    const qq = q(guest, [{ sku: "book.digital.standard" }, { sku: "extra.lang", meta: { lang: "kk" } }]);
    expect(qq.amountKzt).toBeGreaterThan(0);
    expect(qq.promo?.zeroesLine).toBe(true);
    expect(() => promoView(guest, qq)).toThrow("Код не подошёл");
  });

  it("сумма меньше цены позиции — гостю можно (позиция не обнулена)", async () => {
    const guest = await ctx(1_000, ["extra.lang"], null);
    const qq = q(guest, [{ sku: "extra.lang", meta: { lang: "kk" } }]);
    expect(qq).toMatchObject({ amountKzt: 3_900, promo: { applied: true } });
    expect(qq.promo?.zeroesLine).toBeUndefined();
    expect(promoView(guest, qq)).toMatchObject({ applied: true, discountKzt: 1_000 });
  });
});
