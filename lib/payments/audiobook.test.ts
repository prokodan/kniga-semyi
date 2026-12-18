// А4 (флаг audiobook_v1, #1518): продажа допа «Аудиокнига» — правила (чистые) и сервис оплаты на памяти:
// покупка основного языка, второй язык, переозвучка только после первичной, «уже есть» без второго заказа, гонка двух оплат.
import { describe, expect, it } from "vitest";
import {
  audiobookBlock,
  audiobookItem,
  audiobookOffers,
  audiobookOpens,
  audiobookRightsOf,
  audiobookRows,
  narrationLangs,
} from "./audiobook";
import { memoryAudiobookSale } from "./audiobook-port";
import { defaultPriceBook, DEFAULT_PRICES, findSku, grantSkuOf, rightsOf } from "./catalog";
import { createDemoProvider } from "./providers/demo";
import { createPayments } from "./service";
import { MemoryPaymentsStore } from "./store";

const FAM = "22222222-2222-4222-8222-222222222222";
const URLS = { returnUrl: "/r", failUrl: "/f", resultUrl: "/w" };
const MIN = 60_000;
let n = 0;
const key = () => `ab-key-${++n}`;

function world(flow: "instant" | "redirect" = "instant") {
  const clock = { t: new Date() };
  const store = new MemoryPaymentsStore();
  const demo = createDemoProvider({ secret: "s", flow, payPageUrl: (i) => `/pay?order=${i.orderId}` });
  const alerts: string[] = [];
  const p = createPayments({
    store,
    providers: { demo },
    defaultProvider: "demo",
    priceBook: async () => defaultPriceBook(),
    now: () => clock.t,
    alert: async (_k, text) => void alerts.push(text),
  });
  const advance = (min = 1) => (clock.t = new Date(clock.t.getTime() + min * MIN));
  const order = (kind: "base" | "lang" | "redo", lang: string) => p.createOrder({ familyId: FAM, items: [audiobookItem(kind, lang)], idempotencyKey: key() });
  const open = async (kind: "base" | "lang" | "redo", lang: string) => {
    const r = await order(kind, lang);
    advance();
    return (await p.createPayment(r.order, URLS)).order;
  };
  const pay = async (o: { id: string; provider_ref: string | null; amount_kzt: number }) => {
    advance();
    const ev = demo.event({ kind: "paid", provider_ref: o.provider_ref!, order_id: o.id, amount_kzt: o.amount_kzt });
    return p.handleWebhook("demo", ev.rawBody, ev.signature);
  };
  const buy = async (kind: "base" | "lang" | "redo", lang: string) => {
    const o = await open(kind, lang);
    if (o.status !== "paid") await pay(o);
    return (await p.getStatus(o.id))!;
  };
  const rights = async () => audiobookRightsOf(await store.entitlementsOf(FAM), await store.ordersOf(FAM), clock.t);
  return { store, p, alerts, advance, order, open, pay, buy, rights };
}

describe("каталог", () => {
  it("три позиции продаются по ценам Данила: 6 900 / 2 900 / 2 900 ₸", () => {
    expect(DEFAULT_PRICES["extra.audiobook"]).toBe(6_900);
    expect(DEFAULT_PRICES["extra.audiobook.lang"]).toBe(2_900);
    expect(DEFAULT_PRICES["extra.audiobook.redo"]).toBe(2_900);
    for (const sku of ["extra.audiobook", "extra.audiobook.lang", "extra.audiobook.redo"]) expect(findSku(sku)).toMatchObject({ kind: "extra", status: "sellable" });
  });

  it("право — по языку строки; переозвучка право «аудиокнига» не даёт", () => {
    expect(grantSkuOf({ sku: "extra.audiobook.lang", meta: { lang: "kk" } })).toBe("extra.audiobook.lang.kk");
    expect(grantSkuOf({ sku: "extra.audiobook.redo", meta: { lang: "ru" } })).toBe("extra.audiobook.redo.ru");
    expect(grantSkuOf({ sku: "extra.audiobook", meta: { lang: "ru" } })).toBe("extra.audiobook");
    expect(rightsOf("extra.audiobook")).toEqual(["audiobook"]);
    expect(rightsOf("extra.audiobook.lang.kk")).toEqual(["audiobook"]);
    expect(rightsOf("extra.audiobook.redo.ru")).toEqual([]);
  });
});

describe("правила продажи (чистые)", () => {
  const none = audiobookRightsOf([], [], new Date());
  const owned = { main: "ru", mainOrderId: "o1", extra: { kk: "o2" }, redos: [] };

  it("до основной покупки — только основной язык; следующий язык и переозвучка — нельзя", () => {
    expect(audiobookBlock(none, audiobookItem("base", "ru"))).toBeNull();
    expect(audiobookBlock(none, audiobookItem("lang", "kk"))).toEqual({ kind: "first" });
    expect(audiobookBlock(none, audiobookItem("lang", "kk"), true)).toBeNull();
    expect(audiobookBlock(none, audiobookItem("redo", "ru"))).toEqual({ kind: "redo_first" });
    expect(audiobookBlock(none, { sku: "extra.audiobook", meta: { lang: "Русский" } })).toEqual({ kind: "bad_lang" });
  });

  it("после покупки: основной и купленный язык — «уже есть», переозвучка — на языках первичной озвучки", () => {
    expect(audiobookBlock(owned, audiobookItem("base", "ru"))).toEqual({ kind: "owned", orderId: "o1" });
    expect(audiobookBlock(owned, audiobookItem("lang", "kk"))).toEqual({ kind: "owned", orderId: "o2" });
    expect(audiobookBlock(owned, audiobookItem("lang", "ko"))).toBeNull();
    expect(audiobookBlock(owned, audiobookItem("redo", "kk"))).toBeNull();
    expect(audiobookBlock(owned, audiobookItem("redo", "ko"))).toEqual({ kind: "redo_first" });
    expect(narrationLangs(owned)).toEqual(["ru", "kk"]);
  });

  it("записи: основной язык — B и A, следующий — A, переозвучка — A заново", () => {
    expect(audiobookOpens({ ...owned, redos: [{ lang: "ru", orderId: "o3" }] })).toEqual([
      { lang: "ru", track: "B", reason: "primary", orderId: "o1" },
      { lang: "ru", track: "A", reason: "primary", orderId: "o1" },
      { lang: "kk", track: "A", reason: "primary", orderId: "o2" },
      { lang: "ru", track: "A", reason: "redo", orderId: "o3", redoN: 1 },
    ]);
  });

  it("ТР4 (#1524): следующий язык дорожки A — только с диктором (слой голоса реестра); tr — продаётся", () => {
    const prices = { base: 6_900, lang: 2_900, redo: 2_900 };
    const rights = { main: "ru", mainOrderId: "o1", extra: {}, redos: [] };
    const langs = audiobookOffers({ bookLangs: ["ru", "tr", "xx"], rights, narrated: [], prices }).map((o) => `${o.kind}:${o.lang}`);
    expect(langs).toEqual(["base:ru", "lang:tr"]); // xx — языка нет в реестре, диктора нет
  });

  it("предложения: без покупки — одна строка «оформить»; после — языки книги и переозвучка только озвученного", () => {
    const prices = { base: 6_900, lang: 2_900, redo: 2_900 };
    expect(audiobookOffers({ bookLangs: ["kk", "ru"], rights: none, narrated: [], prices })).toEqual([{ kind: "base", lang: "kk", state: "buy", priceKzt: 6_900 }]);
    expect(audiobookOffers({ bookLangs: ["ru", "kk", "en"], rights: owned, narrated: ["ru"], prices })).toEqual([
      { kind: "base", lang: "ru", state: "owned", priceKzt: 6_900 },
      { kind: "lang", lang: "kk", state: "owned", priceKzt: 2_900 },
      { kind: "lang", lang: "en", state: "buy", priceKzt: 2_900 },
      { kind: "redo", lang: "ru", state: "buy", priceKzt: 2_900 },
    ]);
    // книга без версии и с любой версией — одно и то же: версия в правила не входит
    const rows = audiobookRows("tok", audiobookOffers({ bookLangs: ["ru"], rights: none, narrated: [], prices }), (l) => l);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ state: "buy", href: "/checkout/tok/audiobook?add=base&lang=ru", priceKzt: 6_900 });
    expect(rows[0]!.cta).toContain("6");
  });
});

describe("сервис оплаты: покупка", () => {
  it("основной язык: заказ 6 900 ₸, право extra.audiobook, повтор — тот же заказ без второго платежа", async () => {
    const s = world();
    const o = await s.buy("base", "ru");
    expect(o).toMatchObject({ status: "paid", amount_kzt: 6_900 });
    expect(o.items[0]).toMatchObject({ sku: "extra.audiobook", meta: { lang: "ru" } });
    expect((await s.store.entitlementsOf(FAM)).map((e) => e.sku)).toEqual(["extra.audiobook"]);
    expect(await s.rights()).toMatchObject({ main: "ru", mainOrderId: o.id });
    const again = await s.order("base", "ru");
    expect(again).toMatchObject({ created: false, order: { id: o.id } });
    expect(s.store.orders).toHaveLength(1);
  });

  it("второй язык: +2 900 ₸, право extra.audiobook.lang.kk; до основного — нельзя", async () => {
    const s = world();
    await expect(s.order("lang", "kk")).rejects.toMatchObject({ code: "not_sellable" });
    const base = await s.buy("base", "ru");
    const kk = await s.buy("lang", "kk");
    expect(kk).toMatchObject({ status: "paid", amount_kzt: 2_900 });
    expect(await s.rights()).toMatchObject({ main: "ru", extra: { kk: kk.id } });
    // основной язык — «уже есть»: прежний заказ, без второго платежа
    expect(await s.order("lang", "ru")).toMatchObject({ created: false, order: { id: base.id } });
    expect((await s.order("lang", "kk")).order.id).toBe(kk.id);
  });

  it("переозвучка без первичной — нельзя; после — 2 900 ₸, вторая переозвучка — новый заказ", async () => {
    const s = world();
    await expect(s.order("redo", "ru")).rejects.toMatchObject({ code: "not_sellable" });
    await s.buy("base", "ru");
    await expect(s.order("redo", "kk")).rejects.toMatchObject({ code: "not_sellable" }); // на kk первичной нет
    const r1 = await s.buy("redo", "ru");
    expect(r1).toMatchObject({ status: "paid", amount_kzt: 2_900 });
    s.advance();
    const r2 = await s.buy("redo", "ru");
    expect(r2.id).not.toBe(r1.id);
    expect(r2.status).toBe("paid");
    expect((await s.rights()).redos.map((x) => x.orderId)).toEqual([r1.id, r2.id]);
  });
});

describe("сервис оплаты: гонка двух оплат", () => {
  it("брошенный платёж и новый заказ оплачены разом — одно право, второй возвращён как дубль", async () => {
    const s = world("redirect");
    const a = await s.open("base", "ru");
    s.advance(25);
    expect(await s.p.reconcile()).toMatchObject({ failed: 1 }); // демо redirect: не заплатил → заказ закрыт
    const b = await s.open("base", "ru");
    expect(b.id).not.toBe(a.id);
    const [ra, rb] = await Promise.all([s.pay(a), s.pay(b)]);
    expect([ra.ok, rb.ok]).toEqual([true, true]);
    const rows = await s.store.ordersOf(FAM);
    expect(rows.filter((o) => o.status === "paid")).toHaveLength(1);
    expect(rows.filter((o) => o.status === "refunded" && o.refund_request_reason === "duplicate")).toHaveLength(1);
    expect((await s.store.entitlementsOf(FAM)).filter((e) => !e.revoked_at && e.sku === "extra.audiobook")).toHaveLength(1);
    expect(s.alerts).toHaveLength(1);
    expect(s.alerts[0]).not.toContain(FAM);
  });

  it("второй язык: два заказа одного языка разом — одно право", async () => {
    const s = world("redirect");
    await s.pay(await s.open("base", "ru"));
    const a = await s.open("lang", "kk");
    s.advance(25);
    await s.p.reconcile();
    const b = await s.open("lang", "kk");
    await Promise.all([s.pay(a), s.pay(b)]);
    expect((await s.store.entitlementsOf(FAM)).filter((e) => !e.revoked_at && e.sku === "extra.audiobook.lang.kk")).toHaveLength(1);
  });
});

describe("порт-заглушка А1", () => {
  it("A — «ждёт подтверждения», B — «в очереди»; идемпотентно; переозвучка — только после готовой первичной", async () => {
    const port = memoryAudiobookSale();
    const base = { familyId: FAM, orderId: "o1", edition: null, reason: "primary" as const };
    await port.open({ ...base, lang: "ru", track: "B" });
    await port.open({ ...base, lang: "ru", track: "A" });
    await port.open({ ...base, lang: "ru", track: "A" });
    expect(port.rows.map((r) => [r.track, r.status])).toEqual([
      ["B", "queued"],
      ["A", "awaiting_confirmation"],
    ]);
    expect(await port.narrated(FAM)).toEqual([]);
    port.markReady(FAM, "ru");
    expect(await port.narrated(FAM)).toEqual(["ru"]);
    await port.open({ ...base, orderId: "o2", lang: "ru", track: "A", reason: "redo" });
    expect(await port.narrated(FAM)).toEqual([]); // пока переозвучка не готова — вторую не продаём
  });
});
