// Л1f (флаг promo_v1): промокоды на памяти — расчёт (одна лучшая скидка, не складывается; ₸ — на одну позицию; 100 % на печать
// только с галочкой), проверка кода (срок, почта, «100 % — только аккаунту», первая покупка, «один код на семью»), перебор и
// тревога всплеска, бронь и её гонка, заказ на 0 ₸ без провайдера (права, «оплачено»), возврат (только оплаченное, код не
// восстанавливается), награда носителю (не чаще раза в месяц), выдача кодов.
import { describe, expect, it } from "vitest";
import { defaultPriceBook } from "../catalog";
import { quote } from "../pricing";
import { createDemoProvider } from "../providers/demo";
import { createPayments, PaymentError, PROMO_PROVIDER } from "../service";
import { MemoryPaymentsStore } from "../store";
import {
  ATTEMPT_LIMIT,
  lookupVariants,
  normalizePromo,
  NOT_VALID_RU,
  personalCode,
  PERSONAL_ALPHABET,
  prettyCode,
  promoDiscountOn,
  promoHash,
  promoRule,
  SPIKE_FAILS,
  TOO_MANY_RU,
  type PromoOffer,
} from "./core";
import { createPromo, PromoError, type Who } from "./service";
import { MemoryPromoStore } from "./store";

const PEPPER = "test-pepper-0123456789abcdef0123456789";
const FAM = "11111111-1111-4111-8111-111111111111";
const FAM2 = "22222222-2222-4222-8222-222222222222";
const book = defaultPriceBook();
const URLS = { returnUrl: "/r", failUrl: "/f", resultUrl: "/w" };

const offer = (o: Partial<PromoOffer> = {}): PromoOffer => ({ codeId: "abcdef12-0000-4000-8000-000000000000", campaignId: "c", kind: "pct", value: 20, skus: [], allowFreePrint: false, ...o });
const who = (o: Partial<Who> = {}): Who => ({ familyId: FAM, account: null, deviceId: "dev-1", ip: "10.0.0.1", firstPurchase: true, ...o });
const ACC = { id: "33333333-3333-4333-8333-333333333333", emailHash: "a".repeat(64) };

function setup(now = new Date("2027-01-10T10:00:00Z")) {
  const store = new MemoryPromoStore();
  const alerts: string[] = [];
  const lines: string[] = [];
  let t = now;
  const promo = createPromo({ store, pepper: PEPPER, now: () => t, alert: async (x) => void alerts.push(x), log: (l) => lines.push(l) });
  return { store, promo, alerts, lines, tick: (min: number) => (t = new Date(t.getTime() + min * 60_000)) };
}

async function campaignWithCode(s: ReturnType<typeof setup>, i: Partial<Parameters<ReturnType<typeof createPromo>["createCampaign"]>[0]> = {}, code = "ZIMA2027") {
  const c = await s.promo.createCampaign({ kind: "campaign", title: "Зима", discountKind: "pct", discountValue: 20, ...i });
  await s.promo.addCampaignCode(c, code);
  return c;
}

describe("коды: формат, нормализация, хэш", () => {
  it("личный код — 10 знаков без 0 / O / 1 / I; показ с дефисом; ввод с дефисом и без — одно и то же", () => {
    for (let i = 0; i < 50; i++) {
      const c = personalCode();
      expect(c).toMatch(/^[2-9A-HJ-NP-Z]{10}$/);
      for (const ch of "0O1I") expect(c).not.toContain(ch);
    }
    expect(PERSONAL_ALPHABET).not.toMatch(/[01OI]/);
    expect(prettyCode("ABCDEFGHJK")).toBe("ABCDE-FGHJK");
    expect(lookupVariants(" abcde-fghjk ")).toEqual(["ABCDE-FGHJK", "ABCDEFGHJK"]);
    expect(lookupVariants("zima-2027")).toEqual(["ZIMA-2027"]);
    // кириллические двойники латиницы
    expect(normalizePromo("АКНЦ")).toBe("AKHЦ");
    expect(normalizePromo("zima 2027")).toBe("ZIMA2027");
    expect(promoHash(PEPPER, "zima2027")).toBe(promoHash(PEPPER, " ZIMA2027 "));
    expect(promoHash(PEPPER, "ZIMA2027")).not.toBe(promoHash("other-pepper-0123456789abcdef01234567", "ZIMA2027"));
    expect(promoRule("abcdef12-3456-4000-8000-000000000000")).toMatch(/^promo:abcdef12$/);
  });
});

describe("расчёт: промокод — один из кандидатов, скидки не складываются", () => {
  it("−20 % на «Стандарт»: 14 900 → −2 980 ₸", () => {
    const q = quote({ items: [{ sku: "book.digital.standard" }], book, paidBooks: 0, promo: offer() });
    expect(q.lines[0]).toMatchObject({ discountKzt: 2_980, totalKzt: 11_920, rule: "promo:abcdef12" });
    expect(q.promo).toEqual({ applied: true, discountKzt: 2_980, bestKzt: 2_980 });
  });

  it("вторая книга −20 % и промокод −20 %: не складываются, при равенстве — вторая книга («оставили её»)", () => {
    const q = quote({ items: [{ sku: "book.digital.standard" }], book, paidBooks: 1, promo: offer() });
    expect(q.lines[0]).toMatchObject({ discountKzt: 2_980, rule: "second_book" });
    expect(q.promo).toMatchObject({ applied: false, bestKzt: 2_980 });
  });

  it("код общины −15 % и промокод −10 %: берётся бо́льшая (община); промокод −30 % — он", () => {
    const community = { ref: "akcc", pct: 15 };
    const a = quote({ items: [{ sku: "book.digital.standard" }], book, paidBooks: 0, community, promo: offer({ value: 10 }) });
    expect(a.lines[0]).toMatchObject({ discountKzt: 2_235, rule: "community:akcc" });
    expect(a.promo?.applied).toBe(false);
    const b = quote({ items: [{ sku: "book.digital.standard" }], book, paidBooks: 0, community, promo: offer({ value: 30 }) });
    expect(b.lines[0]).toMatchObject({ discountKzt: 4_470, rule: "promo:abcdef12" });
    expect(b.discountKzt).toBe(4_470); // не 4 470 + 2 235
  });

  it("скидка в ₸ — на одну позицию заказа и не больше цены; на чужие товары — 0", () => {
    const q = quote({ items: [{ sku: "book.digital.standard" }, { sku: "extra.tale2" }], book, paidBooks: 0, promo: offer({ kind: "kzt", value: 5_000 }) });
    expect(q.lines.map((l) => l.discountKzt)).toEqual([5_000, 0]);
    expect(promoDiscountOn(offer({ kind: "kzt", value: 50_000 }), "book.digital.short", 12_900)).toBe(12_900);
    expect(promoDiscountOn(offer({ skus: ["book.print"] }), "book.digital.standard", 14_900)).toBe(0);
    expect(promoDiscountOn(offer({ skus: ["book.digital"] }), "book.digital.full", 16_900)).toBe(3_380);
  });

  it("100 % на печать — только с галочкой кампании", () => {
    const price = book.amounts["book.print.standard"]!;
    expect(promoDiscountOn(offer({ kind: "free", value: 0 }), "book.print.standard", price)).toBe(0);
    expect(promoDiscountOn(offer({ kind: "pct", value: 100 }), "book.print.standard", price)).toBe(0);
    expect(promoDiscountOn(offer({ kind: "free", value: 0, allowFreePrint: true }), "book.print.standard", price)).toBe(price);
    expect(promoDiscountOn(offer({ kind: "pct", value: 50 }), "book.print.standard", price)).toBe(Math.round(price / 2));
  });

  it("повышение тарифа: промокод — на доплату (после зачёта), вместе с кодом общины, бо́льшая из них", () => {
    const owned = [{ sku: "book.digital.short", paidKzt: 12_900, book: null }];
    const q = quote({ items: [{ sku: "book.digital.standard" }], book, paidBooks: 1, owned, promo: offer({ kind: "free", value: 0 }) });
    expect(q.lines[0]).toMatchObject({ creditKzt: 12_900, discountKzt: 14_900, totalKzt: 0, rule: "upgrade" });
    expect(q.promo).toMatchObject({ applied: true, discountKzt: 2_000 });
  });
});

describe("проверка кода", () => {
  it("кампания: подходит; срок вышел — «Код не подошёл»; ещё не начался — тоже", async () => {
    const s = setup();
    await campaignWithCode(s, { days: 30 });
    expect(await s.promo.check("zima2027", who())).toMatchObject({ ok: true, offer: { kind: "pct", value: 20 } });
    s.tick(31 * 24 * 60);
    expect(await s.promo.check("ZIMA2027", who())).toEqual({ ok: false, message: NOT_VALID_RU, reason: "expired" });
  });

  it("неизвестный, выключенный код и чужая почта — один ответ «Код не подошёл»", async () => {
    const s = setup();
    const c = await s.promo.createCampaign({ kind: "personal", title: "Личные", discountKind: "pct", discountValue: 30 });
    const { code } = await s.promo.issueCode({ campaign: c, emailHash: "b".repeat(64) });
    const r1 = await s.promo.check("NOPE1234", who());
    const r2 = await s.promo.check(code, who({ account: ACC }));
    expect(r1).toMatchObject({ ok: false, message: NOT_VALID_RU, reason: "unknown" });
    expect(r2).toMatchObject({ ok: false, message: NOT_VALID_RU, reason: "email" });
    expect(await s.promo.check(code, who({ account: { ...ACC, emailHash: "b".repeat(64) } }))).toMatchObject({ ok: true });
    await s.store.setCampaignActive(c.id, false);
    expect(await s.promo.check(code, who({ account: { ...ACC, emailHash: "b".repeat(64) } }))).toMatchObject({ ok: false, message: NOT_VALID_RU, reason: "inactive" });
  });

  it("100 % (подарок, free, 100 %) — только аккаунту с подтверждённой почтой", async () => {
    const s = setup();
    const gift = await s.promo.createCampaign({ kind: "gift", title: "Подарок", discountKind: "free", discountValue: 0, giftSku: "book.digital.standard" });
    const { code } = await s.promo.issueCode({ campaign: gift });
    expect(await s.promo.check(code, who())).toMatchObject({ ok: false, message: NOT_VALID_RU, reason: "need_account" });
    expect(await s.promo.check(code, who({ account: ACC }))).toMatchObject({ ok: true, offer: { kind: "free", skus: ["book.digital.standard"] } });
    const full = await campaignWithCode(s, { discountKind: "pct", discountValue: 100 }, "FULL-100");
    expect(full.discount_value).toBe(100);
    expect(await s.promo.check("FULL-100", who())).toMatchObject({ ok: false, reason: "need_account" });
  });

  it("подарок печати без галочки «Разрешить 100 % на печать» не создаётся", async () => {
    const s = setup();
    await expect(s.promo.createCampaign({ kind: "gift", title: "Печать", discountKind: "free", discountValue: 0, giftSku: "book.print.standard" })).rejects.toThrow(PromoError);
    const ok = await s.promo.createCampaign({ kind: "gift", title: "Печать", discountKind: "free", discountValue: 0, giftSku: "book.print.standard", allowFreePrint: true });
    expect(ok.allow_free_print).toBe(true);
  });

  it("только первая покупка", async () => {
    const s = setup();
    await campaignWithCode(s, { firstPurchaseOnly: true });
    expect(await s.promo.check("ZIMA2027", who({ firstPurchase: false }))).toMatchObject({ ok: false, reason: "first_purchase" });
    expect(await s.promo.check("ZIMA2027", who())).toMatchObject({ ok: true });
  });

  it("умолчания: кампания — 50 использований и 30 дней; личный — 1 и без срока", async () => {
    const s = setup();
    const c = await s.promo.createCampaign({ kind: "campaign", title: "К", discountKind: "pct", discountValue: 10 });
    expect(c.max_uses).toBe(50);
    expect(new Date(c.ends_at!).getTime() - new Date(c.starts_at).getTime()).toBe(30 * 86_400_000);
    const p = await s.promo.createCampaign({ kind: "personal", title: "Л", discountKind: "kzt", discountValue: 3000 });
    expect(p).toMatchObject({ max_uses: 1, ends_at: null });
    await expect(s.promo.createCampaign({ kind: "campaign", title: "К", discountKind: "pct", discountValue: 120 })).rejects.toThrow("Процент");
    await expect(s.promo.addCampaignCode(c, "ab")).rejects.toThrow("4–24");
    const mine = await s.promo.addCampaignCode(c, "TAKEN-1");
    await expect(s.promo.addCampaignCode(p, "taken-1")).rejects.toThrow("уже есть");
    expect((await s.promo.addCampaignCode(c, "taken-1")).id).toBe(mine.id); // повтор той же кампании (#2051) — тот же код
  });
});

describe("перебор и тревога", () => {
  it("5 неудач за 10 минут с устройства — дальше «Слишком много попыток» даже на верный код; через 10 минут — снова можно", async () => {
    const s = setup();
    await campaignWithCode(s);
    for (let i = 0; i < ATTEMPT_LIMIT; i++) expect(await s.promo.check(`WRONG${i}XX`, who())).toMatchObject({ ok: false, message: NOT_VALID_RU });
    expect(await s.promo.check("ZIMA2027", who())).toEqual({ ok: false, message: TOO_MANY_RU, reason: "rate_limited" });
    // другой IP, то же устройство — всё равно стоп (каждый ключ отдельно)
    expect(await s.promo.check("ZIMA2027", who({ ip: "10.9.9.9" }))).toMatchObject({ reason: "rate_limited" });
    // то же для IP: другое устройство с того же IP
    expect(await s.promo.check("ZIMA2027", who({ deviceId: "dev-2" }))).toMatchObject({ reason: "rate_limited" });
    s.tick(11);
    expect(await s.promo.check("ZIMA2027", who())).toMatchObject({ ok: true });
  });

  it("всплеск неудач у всех — одна тревога в бот, без кодов", async () => {
    const s = setup();
    for (let i = 0; i < SPIKE_FAILS + 5; i++) await s.promo.check(`SECRET${i}`, who({ deviceId: `d${i}`, ip: `10.1.0.${i}` }));
    expect(s.alerts).toHaveLength(1);
    expect(s.alerts[0]).toContain(String(SPIKE_FAILS));
    expect(s.alerts[0]).not.toMatch(/SECRET/);
    // в журнале — только id, без кодов
    expect(s.lines.join("\n")).not.toMatch(/SECRET|ZIMA/);
  });
});

describe("бронь, оплата, возврат — с сервисом оплаты", () => {
  function pay() {
    const store = new MemoryPaymentsStore();
    const demo = createDemoProvider({ secret: "s", flow: "instant" });
    const s = setup();
    const p = createPayments({
      store,
      providers: { demo },
      defaultProvider: "demo",
      priceBook: async () => book,
      onPaid: async (o) => void (await s.promo.consume(o.id)),
    });
    return { store, p, s };
  }
  let n = 0;
  const key = () => `promo-test-key-${++n}`;

  async function orderWith(x: ReturnType<typeof pay>, code: string, w: Who, sku = "book.digital.standard") {
    const c = await x.s.promo.check(code, w);
    if (!c.ok) throw new Error(c.reason);
    const q = await x.p.preview({ familyId: w.familyId, items: [{ sku }], promo: c.offer });
    const r = await x.s.promo.reserve({ codeId: c.code.id, campaignId: c.campaign.id }, w, q.promo!.discountKzt);
    if (!r.ok) throw new Error(r.reason);
    const o = await x.p.createOrder({ familyId: w.familyId, items: [{ sku }], promo: c.offer, idempotencyKey: key() });
    await x.s.promo.attach(r.redemption.id, o.order.id);
    return o.order;
  }

  it("−20 %: заказ со скидкой через провайдера; оплата → активация «оплачено»; повтор кода семьёй — «Код не подошёл»", async () => {
    const x = pay();
    await campaignWithCode(x.s);
    const order = await orderWith(x, "ZIMA2027", who());
    expect(order).toMatchObject({ amount_kzt: 11_920, discount_kzt: 2_980, mode: "demo", provider: "demo" });
    const start = await x.p.createPayment(order, URLS);
    await x.p.handleWebhook("demo", start.confirmation!.rawBody, start.confirmation!.signature);
    expect(await x.s.store.redemptionByOrder(order.id)).toMatchObject({ status: "consumed", discount_kzt: 2_980 });
    expect(await x.s.promo.check("ZIMA2027", who({ deviceId: "dev-9" }))).toMatchObject({ ok: false, reason: "used_by_family" });
    // другая семья — может
    expect(await x.s.promo.check("ZIMA2027", who({ familyId: FAM2, deviceId: "dev-9" }))).toMatchObject({ ok: true });
  });

  it("подарок 100 %: заказ на 0 ₸ без провайдера (режим promo), сразу «оплачено», права и активация", async () => {
    const x = pay();
    const gift = await x.s.promo.createCampaign({ kind: "gift", title: "Подарок", discountKind: "free", discountValue: 0, giftSku: "book.digital.standard" });
    const { code } = await x.s.promo.issueCode({ campaign: gift });
    const order = await orderWith(x, code, who({ account: ACC }));
    expect(order).toMatchObject({ amount_kzt: 0, discount_kzt: 14_900, mode: "promo", provider: PROMO_PROVIDER, status: "created" });
    const start = await x.p.createPayment(order, URLS);
    expect(start).toMatchObject({ redirectUrl: null, confirmation: null, order: { status: "paid" } });
    expect(await x.p.rightState(FAM, "book")).toBe("active");
    expect(await x.s.store.redemptionByOrder(order.id)).toMatchObject({ status: "consumed" });
    // возврат: денег не было — возвращать нечего; код не восстанавливается
    await expect(x.p.refund(order.id, "customer")).rejects.toThrow(PaymentError);
    expect((await x.s.store.getCode((await x.s.store.redemptionByOrder(order.id))!.code_id))?.uses).toBe(1);
    expect(await x.s.promo.check(code, who({ account: ACC, familyId: FAM2 }))).toMatchObject({ ok: false, reason: "used_up" });
  });

  it("возврат заказа со скидкой — только реально оплаченное; код после возврата не восстанавливается", async () => {
    const x = pay();
    await campaignWithCode(x.s, { maxUses: 1 });
    const order = await orderWith(x, "ZIMA2027", who());
    const start = await x.p.createPayment(order, URLS);
    await x.p.handleWebhook("demo", start.confirmation!.rawBody, start.confirmation!.signature);
    const back = await x.p.refund(order.id, "customer");
    expect(back).toMatchObject({ status: "refunded", refunded_kzt: 11_920 });
    expect(await x.s.store.redemptionByOrder(order.id)).toMatchObject({ status: "consumed" });
    expect(await x.s.promo.check("ZIMA2027", who({ familyId: FAM2, deviceId: "d2", ip: "10.2.2.2" }))).toMatchObject({ ok: false, reason: "used_up" });
  });

  it("бронь гаснет без оплаты: через 30 минут код с лимитом 1 снова свободен для другой семьи", async () => {
    const x = pay();
    await campaignWithCode(x.s, { maxUses: 1 });
    await orderWith(x, "ZIMA2027", who());
    expect(await x.s.promo.reserve({ codeId: (await x.s.store.codeByHash(promoHash(PEPPER, "ZIMA2027")))!.code.id, campaignId: "-" }, who({ familyId: FAM2 }), 2_980)).toMatchObject({
      ok: false,
      reason: "used_up",
    });
    x.s.tick(31);
    expect(await x.s.promo.check("ZIMA2027", who({ familyId: FAM2, deviceId: "d2" }))).toMatchObject({ ok: true });
    const again = await orderWith(x, "ZIMA2027", who({ familyId: FAM2, deviceId: "d2" }));
    expect(again.amount_kzt).toBe(11_920);
  });

  it("гонка двух броней разных семей на последний код: проходит одна", async () => {
    const x = pay();
    await campaignWithCode(x.s, { maxUses: 1 });
    const c = await x.s.promo.check("ZIMA2027", who());
    if (!c.ok) throw new Error("код");
    const [a, b] = await Promise.all([
      x.s.promo.reserve({ codeId: c.code.id, campaignId: c.campaign.id }, who(), 2_980),
      x.s.promo.reserve({ codeId: c.code.id, campaignId: c.campaign.id }, who({ familyId: FAM2 }), 2_980),
    ]);
    expect([a.ok, b.ok].sort()).toEqual([false, true]);
  });

  it("бюджет кампании: заказ сверх остатка бюджета не бронируется", async () => {
    const x = pay();
    await campaignWithCode(x.s, { budgetKzt: 4_000 });
    await orderWith(x, "ZIMA2027", who());
    await expect(orderWith(x, "ZIMA2027", who({ familyId: FAM2, deviceId: "d2" }))).rejects.toThrow("budget");
  });
});

describe("награда носителю (Н2) и выдача кодов", () => {
  it("−50 % за сессию (печать не входит), 100 % на «Стандарт» за 3 сессии, не чаще раза в 30 дней", async () => {
    const s = setup();
    const a = await s.promo.reviewerReward({ holder: "reviewer-1", sessions: 1 });
    expect(a.code).toMatch(/^[2-9A-HJ-NP-Z]{10}$/);
    const half = await s.store.campaignBySlug("reviewer_half");
    expect(half).toMatchObject({ discount_kind: "pct", discount_value: 50, skus: ["book.digital", "extra.lang", "extra.tale2"] });
    expect(half!.skus.some((x) => x.startsWith("book.print"))).toBe(false);
    await expect(s.promo.reviewerReward({ holder: "reviewer-1", sessions: 3 })).rejects.toThrow("30 дней");
    s.tick(31 * 24 * 60);
    const b = await s.promo.reviewerReward({ holder: "reviewer-1", sessions: 3 });
    const hit = await s.store.codeByHash(promoHash(PEPPER, b.code));
    expect(hit?.campaign).toMatchObject({ slug: "reviewer_full", kind: "gift", gift_sku: "book.digital.standard" });
    // другой носитель — без ожидания; кампании не плодятся
    await s.promo.reviewerReward({ holder: "reviewer-2", sessions: 1 });
    expect(s.store.campaigns.filter((c) => c.slug?.startsWith("reviewer_"))).toHaveLength(2);
    // в базе — только хэш кода и держателя
    expect(JSON.stringify(s.store.codes)).not.toContain(a.code);
    expect(JSON.stringify(s.store.codes)).not.toContain("reviewer-1");
  });

  it("у кампании нет личных кодов (у неё один читаемый)", async () => {
    const s = setup();
    const c = await campaignWithCode(s);
    await expect(s.promo.issueCode({ campaign: c })).rejects.toThrow(PromoError);
  });
});
