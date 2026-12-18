// #983 (флаг payments_v2): покупка языка книги через заказ extra.lang → платёж демо → право extra.lang.<код>.
// Сервер без базы (память процесса): тот же путь, что у ручки POST /api/families/:token/langs/add.
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
import { memoryPaymentsStore } from "@/lib/db/payments";
import { buyLang, hasRight, langPriceKzt, pendingAfterMin, previewLang, rightState } from "./server";
import { makeT } from "@/lib/i18n/translate";
import { createPromo, type Who } from "./promo/service";
import { MemoryPromoStore } from "./promo/store";
import type { PromoCtx } from "./promo/checkout";

beforeEach(() => {
  vi.stubEnv("FLAGS_ON", "payments_v2");
});

const origin = "http://localhost";
const fam = () => crypto.randomUUID();

describe("buyLang (#983)", () => {
  it("заказ extra.lang 4 900 ₸ → право extra.lang.kk; общего extra.lang в правах нет", async () => {
    const familyId = fam();
    const r = await buyLang({ familyId, token: "tok", lang: "kk", origin });
    expect(r).toMatchObject({ amountKzt: 4_900, demo: true, repeated: false });
    const store = memoryPaymentsStore();
    expect((await store.entitlementsOf(familyId)).map((e) => [e.sku, e.source])).toEqual([["extra.lang.kk", "order"]]);
    expect((await store.getOrder(r.orderId))?.items[0]).toMatchObject({ sku: "extra.lang", meta: { lang: "kk" }, totalKzt: 4_900 });
    expect(await rightState(familyId, "lang")).toBe("active");
    expect(await hasRight(familyId, "lang", async () => false)).toBe(true);
  });

  it("повтор — тот же заказ (без второго платежа); другой язык — новый заказ", async () => {
    const familyId = fam();
    const a = await buyLang({ familyId, token: "tok", lang: "kk", origin });
    const b = await buyLang({ familyId, token: "tok", lang: "kk", origin });
    expect(b).toMatchObject({ orderId: a.orderId, repeated: true });
    const ko = await buyLang({ familyId, token: "tok", lang: "ko", origin });
    expect(ko.orderId).not.toBe(a.orderId);
    expect((await memoryPaymentsStore().ordersOf(familyId)).length).toBe(2);
  });

  it("Л2b-1: право extra.lang.<код> — для любого языка реестра (en, uk); незнакомый код не продаём", async () => {
    const familyId = fam();
    const r = await buyLang({ familyId, token: "tok", lang: "en", origin });
    expect(r).toMatchObject({ amountKzt: 4_900, demo: true });
    await buyLang({ familyId, token: "tok", lang: "uk", origin });
    expect((await memoryPaymentsStore().entitlementsOf(familyId)).map((e) => e.sku).sort()).toEqual(["extra.lang.en", "extra.lang.uk"]);
    await expect(buyLang({ familyId, token: "tok", lang: "xx", origin })).rejects.toThrow(/языка книги нет/);
  });

  it("цена языка — из прайса (4 900 ₸), без флага — константа старого пути", async () => {
    expect(await langPriceKzt()).toBe(4_900);
    vi.stubEnv("FLAGS_ON", "none");
    expect(await langPriceKzt()).toBe(4_900);
  });
});

describe("Л8e (A-04, #1397): промокод на язык книги — тем же портом, что оплата книги", () => {
  async function ctxFor(familyId: string, skus: string[], lang: "ru" | "en" = "ru"): Promise<{ ctx: PromoCtx; store: MemoryPromoStore }> {
    const store = new MemoryPromoStore();
    const promo = createPromo({ store, pepper: "test-pepper-0123456789abcdef0123456789" });
    const c = await promo.createCampaign({ kind: "campaign", title: "Носителю", discountKind: "pct", discountValue: 50, skus });
    await promo.addCampaignCode(c, "LANG2027");
    const who: Who = { familyId, account: null, deviceId: "dev-1", ip: "10.0.0.1", firstPurchase: false };
    const r = await promo.check("LANG2027", who);
    if (!r.ok) throw new Error(r.message);
    return { ctx: { promo, who, campaign: r.campaign, codeId: r.code.id, offer: r.offer, shown: "LANG2027", t: makeT(lang) }, store };
  }

  it("−50 % на extra.lang: расчёт 2 450 ₸ и заказ на 2 450 ₸ с бронью кода, привязанной к заказу, право extra.lang.kk", async () => {
    const familyId = fam();
    const { ctx, store } = await ctxFor(familyId, ["extra.lang"]);
    const q = await previewLang({ familyId, lang: "kk", promo: ctx });
    expect(q).toMatchObject({ amountKzt: 2_450, discountKzt: 2_450, promo: { applied: true, discountKzt: 2_450, kept: false } });
    const r = await buyLang({ familyId, token: "tok", lang: "kk", origin, promo: ctx });
    expect(r).toMatchObject({ amountKzt: 2_450, repeated: false, promo: { applied: true } });
    // бронь привязана к заказу; «оплачено» ставит onPaid → consumePromoFor (порт сервера, здесь — память теста)
    expect(store.redemptions.map((x) => [x.status, x.order_id])).toEqual([["reserved", r.orderId]]);
    expect((await memoryPaymentsStore().entitlementsOf(familyId)).map((e) => e.sku)).toEqual(["extra.lang.kk"]);
  });

  it("код только на книги — к языку не подходит: «Код не подошёл» (на языке запроса), заказа нет", async () => {
    const familyId = fam();
    const ru = await ctxFor(familyId, ["book.digital"]);
    await expect(buyLang({ familyId, token: "tok", lang: "kk", origin, promo: ru.ctx })).rejects.toThrow("Код не подошёл");
    const en = await ctxFor(familyId, ["book.digital"], "en");
    await expect(previewLang({ familyId, lang: "kk", promo: en.ctx })).rejects.toThrow("That code didn't work");
    expect(await memoryPaymentsStore().ordersOf(familyId)).toEqual([]);
  });
});

describe("pendingAfterMin", () => {
  it("PAY_PENDING_MIN: по умолчанию 15, мусор и < 1 — 15", () => {
    expect(pendingAfterMin(undefined)).toBe(15);
    expect(pendingAfterMin("30")).toBe(30);
    expect(pendingAfterMin("0")).toBe(15);
    expect(pendingAfterMin("abc")).toBe(15);
    expect(pendingAfterMin(" 7.9 ")).toBe(7);
  });
});
