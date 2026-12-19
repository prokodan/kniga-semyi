// В1c (флаг book_editions, решения Данила 18.12): версии книги и апгрейд на сервисе оплаты в памяти.
// Покупка каждой версии; апгрейды short→standard→full и short→full (разница цен каталога); понижения и повторной оплаты нет;
// промокод и код общины на апгрейд — одна лучшая скидка; возврат — по правилам зачёта; гонка двух оплат — одно списание.
import { describe, expect, it } from "vitest";
import { DEFAULT_PRICES, defaultPriceBook, EDITION_SKU, EDITIONS, editionOfSku, findSku, grantSkuOf, parseUpgrade, planOfSku, rightsOf, sellable, upgradeSku, type PriceBook } from "./catalog";
import { bookRelation, editionItemFor, editionOfOwned, upgradeRelation, usesEditions, type OwnedBook } from "./books";
import { quote } from "./pricing";
import { promoCovers, type PromoOffer } from "./promo/rules";
import { createDemoProvider } from "./providers/demo";
import { createPayments, editionOfRights, openKeyOf } from "./service";
import { MemoryPaymentsStore } from "./store";

const SECRET = "test-secret";
const FAM = "22222222-2222-4222-8222-222222222222";
const URLS = { returnUrl: "/r", failUrl: "/f", resultUrl: "/w" };
const MIN = 60_000;

function world(flow: "instant" | "redirect" = "instant", priceBook: () => PriceBook = defaultPriceBook) {
  const clock = { t: new Date("2026-12-18T10:00:00Z") };
  const store = new MemoryPaymentsStore();
  const demo = createDemoProvider({ secret: SECRET, flow, payPageUrl: (i) => `/pay?order=${i.orderId}` });
  const p = createPayments({ store, providers: { demo }, defaultProvider: "demo", priceBook: async () => priceBook(), now: () => clock.t });
  const advance = (min = 1) => (clock.t = new Date(clock.t.getTime() + min * MIN));
  return { store, demo, p, advance };
}

let n = 0;
const key = () => `ed-key-${++n}`;

/** Купить и провести демо-уведомление (как ручка /api/checkout). */
async function buy(s: ReturnType<typeof world>, sku: string, extra: Partial<Parameters<typeof s.p.createOrder>[0]> = {}) {
  const r = await s.p.createOrder({ familyId: FAM, items: [{ sku }], idempotencyKey: key(), ...extra });
  const start = await s.p.createPayment(r.order, URLS);
  if (start.confirmation) await s.p.handleWebhook("demo", start.confirmation.rawBody, start.confirmation.signature);
  s.advance();
  return { ...r, order: (await s.p.getStatus(r.order.id))! };
}

const price = (e: (typeof EDITIONS)[number]) => DEFAULT_PRICES[EDITION_SKU[e]]!;
const offer = (o: Partial<PromoOffer> = {}): PromoOffer => ({ codeId: "abcdef12-0000-4000-8000-000000000000", campaignId: "c", kind: "pct", value: 20, skus: [], allowFreePrint: false, ...o });

describe("каталог: версии книги и товар апгрейда", () => {
  it("book.short / book.standard / book.full — книги с версией, цены = цифровые тарифы 05.12 (Полная — текущая)", () => {
    expect(EDITIONS.map(price)).toEqual([12_900, 14_900, 16_900]);
    expect(EDITIONS.map((e) => DEFAULT_PRICES[`book.digital.${e}`])).toEqual(EDITIONS.map(price));
    for (const e of EDITIONS) {
      expect(editionOfSku(EDITION_SKU[e])).toBe(e);
      expect(rightsOf(EDITION_SKU[e])).toEqual(["book"]);
      expect(sellable(defaultPriceBook(), EDITION_SKU[e]), e).toBe(true);
    }
    expect(planOfSku("book.short")).toBe("digital-1");
    expect(planOfSku("upgrade.short.full")).toBe("digital-3");
  });

  it("книги без версии (book.digital.*, печать) — версии нет: семьи до флага как сейчас", () => {
    for (const sku of ["book.digital.short", "book.digital.standard", "book.digital.full", "book.print.standard", "book.print.gift"]) expect(editionOfSku(sku), sku).toBeNull();
  });

  it("апгрейд — только вверх: upgrade.short.standard / short.full / standard.full; вниз и на месте — такого товара нет", () => {
    expect(["upgrade.short.standard", "upgrade.short.full", "upgrade.standard.full"].map((s) => parseUpgrade(s) !== null)).toEqual([true, true, true]);
    for (const bad of ["upgrade.full.short", "upgrade.standard.short", "upgrade.full.standard", "upgrade.short.short", "upgrade.x.full"]) {
      expect(parseUpgrade(bad), bad).toBeNull();
      expect(findSku(bad), bad).toBeUndefined();
      expect(sellable(defaultPriceBook(), bad), bad).toBe(false);
    }
    expect(upgradeSku("short", "full")).toBe("upgrade.short.full");
    expect(grantSkuOf({ sku: "upgrade.short.full" })).toBe("book.full");
    expect(rightsOf("upgrade.short.full")).toEqual(["book"]);
    expect(sellable(defaultPriceBook(), "upgrade.standard.full")).toBe(true);
  });

  it("цена апгрейда — разница цен из каталога (не зашита): Полная дороже — доплата растёт", () => {
    const book = defaultPriceBook();
    const q = (b: PriceBook, sku: string) => quote({ items: [{ sku }], book: b, paidBooks: 0 }).amountKzt;
    expect(q(book, "upgrade.short.standard")).toBe(price("standard") - price("short"));
    expect(q(book, "upgrade.short.full")).toBe(price("full") - price("short"));
    expect(q(book, "upgrade.standard.full")).toBe(price("full") - price("standard"));
    const pricier: PriceBook = { ...book, amounts: { ...book.amounts, "book.full": 19_900 } };
    expect(q(pricier, "upgrade.short.full")).toBe(19_900 - price("short"));
    expect(q(pricier, "upgrade.standard.full")).toBe(19_900 - price("standard"));
    // апгрейд не продаётся, если не продаётся одна из версий
    expect(sellable({ ...book, active: { ...book.active, "book.full": false } }, "upgrade.short.full")).toBe(false);
  });

  it("товар книги для тарифа экрана: нет версии — версия, ниже — апгрейд, та же / выше — сама версия (вернёт покупку)", () => {
    const own = (sku: string): OwnedBook[] => [{ sku, paidKzt: 0, book: null }];
    expect(editionItemFor("digital-2", [])).toBe("book.standard");
    expect(editionItemFor("digital-3", own("book.short"))).toBe("upgrade.short.full");
    expect(editionItemFor("digital-3", own("book.standard"))).toBe("upgrade.standard.full");
    expect(editionItemFor("digital-2", own("book.standard"))).toBe("book.standard");
    expect(editionItemFor("digital-1", own("book.full"))).toBe("book.short");
    expect(editionItemFor("print-1", own("book.short"))).toBeNull();
    expect(usesEditions([])).toBe(true);
    expect(usesEditions(own("book.short"))).toBe(true);
    expect(usesEditions(own("book.digital.short"))).toBe(false); // оплачена до флага — без версии
    expect(usesEditions(own("book.print.standard"))).toBe(false);
    expect(editionOfOwned([...own("book.short"), ...own("book.full")])).toBe("full");
  });

  it("Х3 #1537: версия — на книгу (семью): версия другого рассказчика той же семьи — та же книга, не «вторая книга»", () => {
    const grandma: OwnedBook[] = [{ sku: "book.full", paidKzt: 16_900, book: "st-grandma" }];
    // Короткая дедушке в той же семье — уже есть (Полная семьи), второй раз не продаём и «−20 %» не даём
    expect(bookRelation(grandma, "book.short", "st-grandpa")).toEqual({ kind: "owned", sku: "book.full" });
    expect(bookRelation([{ sku: "book.short", paidKzt: 12_900, book: "st-grandma" }], "book.full", "st-grandpa")).toEqual({ kind: "upgrade", from: "book.short" });
    expect(upgradeRelation([{ sku: "book.short", paidKzt: 12_900, book: "st-grandma" }], "upgrade.short.full", "st-grandpa")).toEqual({ kind: "upgrade", from: "book.short" });
    expect(editionOfOwned(grandma)).toBe("full");
    // книги без версии по-прежнему делятся по рассказчику (как до В1)
    expect(bookRelation([{ sku: "book.digital.full", paidKzt: 0, book: "st-grandma" }], "book.digital.short", "st-grandpa")).toEqual({ kind: "new" });
  });

  it("промокод на «Тарифы (цифровая книга)» действует на версии и апгрейд; на печать — нет", () => {
    for (const sku of ["book.short", "book.full", "upgrade.short.standard"]) expect(promoCovers(["book.digital"], sku), sku).toBe(true);
    expect(promoCovers(["book.digital.full"], "upgrade.short.full")).toBe(true);
    expect(promoCovers(["book.digital.full"], "upgrade.short.standard")).toBe(false);
    expect(promoCovers(["book.print"], "book.standard")).toBe(false);
    expect(promoCovers(["extra.lang"], "upgrade.short.full")).toBe(false);
  });
});

describe("покупка каждой версии: право несёт версию", () => {
  for (const e of EDITIONS) {
    it(`«${e}»: заказ ${price(e)} ₸ → право ${EDITION_SKU[e]}, версия семьи — ${e}`, async () => {
      const s = world();
      expect(await s.p.editionOf(FAM)).toBeNull(); // до оплаты версии нет — только «Корни»
      const { order } = await buy(s, EDITION_SKU[e]);
      expect(order).toMatchObject({ status: "paid", amount_kzt: price(e) });
      expect(s.store.entitlements.map((x) => x.sku)).toEqual([EDITION_SKU[e]]);
      expect(await s.p.editionOf(FAM)).toBe(e);
      expect(await s.p.rightState(FAM, "book")).toBe("active");
    });
  }

  it("повторная оплата той же версии невозможна: тот же заказ, без второго списания; «ниже» — тоже уже есть", async () => {
    const s = world();
    const first = await buy(s, "book.standard");
    const again = await s.p.createOrder({ familyId: FAM, items: [{ sku: "book.standard" }], idempotencyKey: key() });
    expect(again).toMatchObject({ created: false, order: { id: first.order.id } });
    const lower = await s.p.createOrder({ familyId: FAM, items: [{ sku: "book.short" }], idempotencyKey: key() });
    expect(lower).toMatchObject({ created: false, order: { id: first.order.id } });
    expect(s.store.orders).toHaveLength(1);
  });

  it("семья без версии (оплачена book.digital.* до флага): версии нет, апгрейд версии не продаётся", async () => {
    const s = world();
    await buy(s, "book.digital.short");
    expect(await s.p.editionOf(FAM)).toBeNull();
    await expect(s.p.createOrder({ familyId: FAM, items: [{ sku: "upgrade.short.standard" }], idempotencyKey: key() })).rejects.toMatchObject({
      code: "not_sellable",
      i18n: { key: "api.pay.upgradeStale" },
    });
  });
});

describe("апгрейд: разница цен, в любой момент, понижения нет", () => {
  it("short → standard → full: 2 000 + 2 000, итого как Полная; права на каждую ступень, версия — full", async () => {
    const s = world();
    await buy(s, "book.short");
    const up1 = await buy(s, "upgrade.short.standard");
    expect(up1.order).toMatchObject({ status: "paid", amount_kzt: 2_000, discount_rule: "upgrade" });
    expect(up1.order.items[0]).toMatchObject({ sku: "upgrade.short.standard", unitKzt: 14_900, creditKzt: 12_900, rule: "upgrade", title: "Цифровая · Стандарт — доплата с «Короткая»" });
    expect(await s.p.editionOf(FAM)).toBe("standard");
    const up2 = await buy(s, "upgrade.standard.full");
    expect(up2.order.amount_kzt).toBe(2_000);
    expect(await s.p.editionOf(FAM)).toBe("full");
    expect(s.store.entitlements.map((e) => e.sku)).toEqual(["book.short", "book.standard", "book.full"]);
    const total = s.store.orders.filter((o) => o.status === "paid").reduce((a, o) => a + o.amount_kzt, 0);
    expect(total).toBe(price("full"));
  });

  it("short → full сразу: 4 000 ₸; на экране тот же расчёт (preview)", async () => {
    const s = world();
    await buy(s, "book.short");
    const pv = await s.p.preview({ familyId: FAM, items: [{ sku: "upgrade.short.full" }] });
    expect(pv.amountKzt).toBe(4_000);
    const up = await buy(s, "upgrade.short.full");
    expect(up.order.amount_kzt).toBe(pv.amountKzt);
    expect(await s.p.editionOf(FAM)).toBe("full");
  });

  it("апгрейд после готовой книги (недели спустя) — та же доплата; до оплаты книги апгрейда нет", async () => {
    const s = world();
    await expect(s.p.createOrder({ familyId: FAM, items: [{ sku: "upgrade.short.full" }], idempotencyKey: key() })).rejects.toMatchObject({ i18n: { key: "api.pay.upgradeNoBook" } });
    await buy(s, "book.standard");
    s.advance(60 * 24 * 30);
    expect((await buy(s, "upgrade.standard.full")).order.amount_kzt).toBe(2_000);
  });

  it("устаревший апгрейд (версия уже сменилась) — отказ «обновите страницу»; апгрейд на ту же / ниже — уже есть", async () => {
    const s = world();
    await buy(s, "book.short");
    await buy(s, "upgrade.short.full");
    await expect(s.p.createOrder({ familyId: FAM, items: [{ sku: "upgrade.short.standard" }], idempotencyKey: key() })).resolves.toMatchObject({ created: false });
    await expect(s.p.createOrder({ familyId: FAM, items: [{ sku: "upgrade.standard.full" }], idempotencyKey: key() })).resolves.toMatchObject({ created: false });
    expect(s.store.orders.filter((o) => o.status === "paid")).toHaveLength(2);
  });

  it("цифра с версией → печать: зачёт всего уплаченного (короткая + доплата), не «вторая книга»", async () => {
    const s = world();
    await buy(s, "book.short");
    await buy(s, "upgrade.short.standard");
    const print = await buy(s, "book.print.standard");
    expect(print.order).toMatchObject({ amount_kzt: 39_900 - 14_900, discount_rule: "print_credit" });
  });
});

describe("скидки на апгрейд — одна лучшая (Л1f)", () => {
  it("промокод −20 % — на доплату (2 000 → 1 600); «второй книги» на апгрейде нет", async () => {
    const s = world();
    await buy(s, "book.short");
    const pv = await s.p.preview({ familyId: FAM, items: [{ sku: "upgrade.short.standard" }], promo: offer(), payerBooks: 1 });
    expect(pv.lines[0]).toMatchObject({ unitKzt: 14_900, creditKzt: 12_900, discountKzt: 12_900 + 400, totalKzt: 1_600, rule: "upgrade" });
    expect(pv.promo).toEqual({ applied: true, discountKzt: 400, bestKzt: 400 });
  });

  it("код общины −15 % (300) против промокода −10 % (200): берётся община; промокод не применён", async () => {
    const s = world();
    await buy(s, "book.short");
    const pv = await s.p.preview({ familyId: FAM, items: [{ sku: "upgrade.short.standard" }], promo: offer({ value: 10 }), community: { ref: "akcc", pct: 15 } });
    expect(pv.amountKzt).toBe(2_000 - 300);
    expect(pv.promo).toMatchObject({ applied: false, bestKzt: 200 });
  });

  it("промокод 100 % (подарок апгрейда) — заказ на 0 ₸, права на версию «до»", async () => {
    const s = world();
    await buy(s, "book.short");
    const r = await buy(s, "upgrade.short.full", { promo: offer({ kind: "free", value: 0, skus: ["book.digital"] }) });
    expect(r.order).toMatchObject({ amount_kzt: 0, status: "paid", mode: "promo" });
    expect(await s.p.editionOf(FAM)).toBe("full");
  });

  it("новая версия книги — «вторая книга −20 %» как у тарифа: 14 900 → 11 920", async () => {
    const s = world();
    const r = await buy(s, "book.standard", { payerBooks: 1 });
    expect(r.order).toMatchObject({ amount_kzt: 11_920, discount_rule: "second_book" });
  });
});

describe("возврат апгрейда — по правилам зачёта", () => {
  it("короткую нельзя вернуть, пока доплата оплачена; вернули доплату — версия снова short, апгрейд можно купить заново", async () => {
    const s = world();
    const short = await buy(s, "book.short");
    const up = await buy(s, "upgrade.short.full");
    await expect(s.p.refund(short.order.id, "request")).rejects.toMatchObject({ code: "not_refundable", i18n: { key: "api.pay.refundBlocked", vars: { number: up.order.number } } });
    await s.p.refund(up.order.id, "request");
    expect(await s.p.editionOf(FAM)).toBe("short");
    expect(editionOfRights(s.store.entitlements, new Date("2027-01-01"))).toBe("short");
    await s.p.refund(short.order.id, "request");
    expect(await s.p.editionOf(FAM)).toBeNull();
    expect(await s.p.rightState(FAM, "book")).toBe("revoked");
  });

  it("П2 (#1604): полный возврат доплаты — onRefunded (версия сменилась, главы всех рассказчиков на пересборку); частичный — нет", async () => {
    const store = new MemoryPaymentsStore();
    const demo = createDemoProvider({ secret: SECRET, flow: "instant" });
    const seen: string[] = [];
    const p = createPayments({ store, providers: { demo }, defaultProvider: "demo", priceBook: async () => defaultPriceBook(), onRefunded: async (o) => void seen.push(o.id) });
    const s = { store, demo, p, advance: () => undefined } as unknown as ReturnType<typeof world>;
    await buy(s, "book.short");
    const up = await buy(s, "upgrade.short.standard");
    await p.refund(up.order.id, "goodwill", 500);
    expect(seen).toEqual([]);
    await p.refund(up.order.id, "request");
    expect(seen).toEqual([up.order.id]);
    expect(await p.editionOf(FAM)).toBe("short");
  });

  it("частичный возврат доплаты: версия остаётся, зачёт при печати — по остатку", async () => {
    const s = world();
    await buy(s, "book.short");
    const up = await buy(s, "upgrade.short.standard");
    await s.p.refund(up.order.id, "goodwill", 500);
    expect(await s.p.editionOf(FAM)).toBe("standard");
    const owned = await s.p.ownedBooksOf(FAM);
    expect(owned.map((b) => [b.sku, b.paidKzt])).toEqual([
      ["book.short", 12_900],
      ["book.standard", 1_500],
    ]);
  });
});

describe("гонка двух оплат — одно списание", () => {
  it("книга и апгрейд — один товар: один открытый заказ на «book:main»", () => {
    expect(openKeyOf([{ sku: "upgrade.short.full" }])).toBe("book:main");
    expect(openKeyOf([{ sku: "book.short" }])).toBe("book:main");
  });

  it("две вкладки: upgrade.short.standard и upgrade.short.full; оплачены обе — вторая возвращена, переплаты нет", async () => {
    const s = world("redirect");
    const short = await s.p.createOrder({ familyId: FAM, items: [{ sku: "book.short" }], idempotencyKey: key() });
    const st = await s.p.createPayment(short.order, URLS);
    const pay = async (o: { id: string; provider_ref: string | null; amount_kzt: number }) => {
      s.advance();
      const ev = s.demo.event({ kind: "paid", provider_ref: o.provider_ref!, order_id: o.id, amount_kzt: o.amount_kzt });
      return s.p.handleWebhook("demo", ev.rawBody, ev.signature);
    };
    await pay(st.order);
    s.advance();
    const open = async (sku: string) => {
      const r = await s.p.createOrder({ familyId: FAM, items: [{ sku }], idempotencyKey: key() });
      s.advance();
      return (await s.p.createPayment(r.order, URLS)).order;
    };
    const up1 = await open("upgrade.short.standard");
    const up2 = await open("upgrade.short.full"); // другая корзина → up1 закрыт
    expect((await s.p.getStatus(up1.id))?.status).toBe("cancelled");
    expect((await pay(up2)).status).toBe("paid");
    expect((await pay(up1)).status).toBe("refunded"); // вкладка 1 всё же заплатила — деньги вернулись
    const total = s.store.orders.filter((o) => o.status === "paid").reduce((a, o) => a + o.amount_kzt, 0);
    expect(total).toBe(price("full"));
    expect(await s.p.editionOf(FAM)).toBe("full");
  });

  it("одновременно два уведомления по двум заказам версии — одно право, один возврат", async () => {
    const s = world("redirect");
    const open = async (sku: string) => {
      const r = await s.p.createOrder({ familyId: FAM, items: [{ sku }], idempotencyKey: key() });
      s.advance();
      return (await s.p.createPayment(r.order, URLS)).order;
    };
    const a = await open("book.standard");
    const b = await open("book.full");
    s.advance();
    const ev = (o: typeof a) => s.demo.event({ kind: "paid", provider_ref: o.provider_ref!, order_id: o.id, amount_kzt: o.amount_kzt });
    const [ea, eb] = [ev(a), ev(b)];
    await Promise.all([s.p.handleWebhook("demo", ea.rawBody, ea.signature), s.p.handleWebhook("demo", eb.rawBody, eb.signature)]);
    const rows = await Promise.all([s.p.getStatus(a.id), s.p.getStatus(b.id)]);
    expect(rows.filter((o) => o?.status === "refunded")).toHaveLength(1);
    expect(s.store.entitlements.filter((e) => !e.revoked_at)).toHaveLength(1);
  });
});
