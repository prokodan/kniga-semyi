// А4 (флаг audiobook_v1 + payments_v2, #1518): покупка аудиокниги на сервере без базы (память процесса) — тот же путь,
// что у ручки POST /api/families/:token/audiobook/buy: заказ → демо-оплата → права → записи через порт-заглушку А1.
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
import { memoryPaymentsStore } from "@/lib/db/payments";
import { makeT } from "@/lib/i18n/translate";
import { audiobookOn, audiobookShop, buyAudiobook, previewAudiobook, setAudiobookSalePort, syncAudiobooks } from "./audiobook-server";
import { memoryAudiobookSale } from "./audiobook-port";
import * as a1 from "@/lib/audiobook";
import { audiobookStore } from "@/lib/db/audiobook";
import { createPromo, type Who } from "./promo/service";
import { MemoryPromoStore } from "./promo/store";
import type { PromoCtx } from "./promo/checkout";

const FLAGS = "payments_v2,audiobook_v1,lang_kk,book_any_lang";
let mem = memoryAudiobookSale();
beforeEach(() => {
  vi.stubEnv("FLAGS_ON", FLAGS);
  mem = memoryAudiobookSale();
  setAudiobookSalePort(mem);
});

const origin = "http://localhost";
const family = (book_langs: string[] = ["ru", "kk"]) => ({ id: crypto.randomUUID(), source: "family" as const, labs: [] as string[], book_langs });
const port = () => mem;
const rowsOf = (familyId: string) => port().rows.filter((r) => r.familyId === familyId).map((r) => [r.lang, r.track, r.reason, r.status]);

describe("buyAudiobook", () => {
  it("основной язык: 6 900 ₸, право, записи: A «ждёт подтверждения», B «в очереди»; повтор — тот же заказ", async () => {
    const f = family();
    const r = await buyAudiobook({ family: f, token: "tok", kind: "base", lang: "ru", origin });
    expect(r).toMatchObject({ amountKzt: 6_900, demo: true, repeated: false });
    expect((await memoryPaymentsStore().entitlementsOf(f.id)).map((e) => e.sku)).toEqual(["extra.audiobook"]);
    expect(rowsOf(f.id)).toEqual([
      ["ru", "B", "primary", "queued"],
      ["ru", "A", "primary", "awaiting_confirmation"],
    ]);
    const again = await buyAudiobook({ family: f, token: "tok", kind: "base", lang: "ru", origin });
    expect(again).toMatchObject({ orderId: r.orderId, repeated: true });
    expect(rowsOf(f.id)).toHaveLength(2); // записи не задвоились
  });

  it("основной язык — только первый язык книги; язык не из книги — нельзя", async () => {
    const f = family(["kk", "ru"]);
    await expect(buyAudiobook({ family: f, token: "tok", kind: "base", lang: "ru", origin })).rejects.toThrow(/нет в вашей книге/);
    await buyAudiobook({ family: f, token: "tok", kind: "base", lang: "kk", origin });
    await expect(buyAudiobook({ family: f, token: "tok", kind: "lang", lang: "ko", origin })).rejects.toThrow(/нет в вашей книге/);
  });

  it("второй язык: +2 900 ₸, запись A «ждёт подтверждения»; в «Тариф и покупки» — «есть»", async () => {
    const f = family(["ru", "kk", "en"]);
    await buyAudiobook({ family: f, token: "tok", kind: "base", lang: "ru", origin });
    const kk = await buyAudiobook({ family: f, token: "tok", kind: "lang", lang: "kk", origin });
    expect(kk).toMatchObject({ amountKzt: 2_900, repeated: false });
    expect(rowsOf(f.id)).toContainEqual(["kk", "A", "primary", "awaiting_confirmation"]);
    const shop = await audiobookShop(f);
    expect(shop.offers.map((o) => [o.kind, o.lang, o.state])).toEqual([
      ["base", "ru", "owned"],
      ["lang", "kk", "owned"],
      ["lang", "en", "buy"],
    ]);
    expect(shop.langs).toEqual(["ru", "kk"]);
  });

  it("переозвучка без первичной покупки — нельзя; до готовой озвучки — нельзя; после — 2 900 ₸ и новая запись A", async () => {
    const f = family();
    await expect(buyAudiobook({ family: f, token: "tok", kind: "redo", lang: "ru", origin })).rejects.toThrow(/после первой озвучки/);
    await buyAudiobook({ family: f, token: "tok", kind: "base", lang: "ru", origin });
    await expect(buyAudiobook({ family: f, token: "tok", kind: "redo", lang: "ru", origin })).rejects.toThrow(/закончит первую озвучку/);
    expect((await audiobookShop(f)).offers.some((o) => o.kind === "redo")).toBe(false);
    port().markReady(f.id, "ru");
    expect((await audiobookShop(f)).offers.filter((o) => o.kind === "redo").map((o) => o.lang)).toEqual(["ru"]);
    const redo = await buyAudiobook({ family: f, token: "tok", kind: "redo", lang: "ru", origin });
    expect(redo).toMatchObject({ amountKzt: 2_900, repeated: false });
    expect(rowsOf(f.id)).toContainEqual(["ru", "A", "redo", "awaiting_confirmation"]);
    // пока переозвучка не готова — вторую не продаём
    await expect(buyAudiobook({ family: f, token: "tok", kind: "redo", lang: "ru", origin })).rejects.toThrow(/закончит первую озвучку/);
  });

  it("книга без версии и с версией — доп продаётся одинаково; без флага audiobook_v1 — нельзя", async () => {
    const f = family(["ru"]);
    expect(audiobookOn(f)).toBe(true);
    vi.stubEnv("FLAGS_ON", "payments_v2");
    expect(audiobookOn(f)).toBe(false);
    await expect(buyAudiobook({ family: f, token: "tok", kind: "base", lang: "ru", origin })).rejects.toThrow(/пока недоступна/);
    vi.stubEnv("FLAGS_ON", FLAGS);
    expect((await audiobookShop(f)).offers).toEqual([{ kind: "base", lang: "ru", state: "buy", priceKzt: 6_900 }]);
  });
});

describe("промокод: одна лучшая скидка; 100 % на переозвучку — механика поддержки", () => {
  async function ctxFor(familyId: string, discount: { kind: "pct" | "free"; value: number }, skus: string[], account = true): Promise<{ ctx: PromoCtx; store: MemoryPromoStore }> {
    const store = new MemoryPromoStore();
    const promo = createPromo({ store, pepper: "test-pepper-0123456789abcdef0123456789" });
    const c = await promo.createCampaign({ kind: "campaign", title: "Поддержка", discountKind: discount.kind, discountValue: discount.value, skus });
    await promo.addCampaignCode(c, "REDO2027");
    const who: Who = { familyId, account: account ? { id: "acc-1", emailHash: "h" } : null, deviceId: "dev-1", ip: "10.0.0.1", firstPurchase: false };
    const r = await promo.check("REDO2027", who);
    if (!r.ok) throw new Error(r.message);
    return { ctx: { promo, who, campaign: r.campaign, codeId: r.code.id, offer: r.offer, shown: "REDO2027", t: makeT("ru") }, store };
  }

  it("−50 % на аудиокнигу: 3 450 ₸, бронь кода привязана к заказу", async () => {
    const f = family();
    const { ctx, store } = await ctxFor(f.id, { kind: "pct", value: 50 }, ["extra.audiobook"]);
    expect(await previewAudiobook({ family: f, kind: "base", lang: "ru", promo: ctx })).toMatchObject({ amountKzt: 3_450, discountKzt: 3_450 });
    const r = await buyAudiobook({ family: f, token: "tok", kind: "base", lang: "ru", origin, promo: ctx });
    expect(r).toMatchObject({ amountKzt: 3_450, promo: { applied: true } });
    expect(store.redemptions.map((x) => [x.status, x.order_id])).toEqual([["reserved", r.orderId]]);
  });

  it("100 % на переозвучку (наша ошибка): заказ 0 ₸ без провайдера, новая запись A; на основную покупку код не действует", async () => {
    const f = family();
    await buyAudiobook({ family: f, token: "tok", kind: "base", lang: "ru", origin });
    port().markReady(f.id, "ru");
    const { ctx } = await ctxFor(f.id, { kind: "free", value: 0 }, ["extra.audiobook.redo"]);
    const r = await buyAudiobook({ family: f, token: "tok", kind: "redo", lang: "ru", origin, promo: ctx });
    expect(r).toMatchObject({ amountKzt: 0, repeated: false, promo: { applied: true } });
    expect((await memoryPaymentsStore().getOrder(r.orderId))?.mode).toBe("promo");
    expect(rowsOf(f.id)).toContainEqual(["ru", "A", "redo", "awaiting_confirmation"]);
    const other = family();
    const { ctx: c2 } = await ctxFor(other.id, { kind: "free", value: 0 }, ["extra.audiobook.redo"]);
    await expect(buyAudiobook({ family: other, token: "tok", kind: "base", lang: "ru", origin, promo: c2 })).rejects.toThrow("Код не подошёл");
    expect(await memoryPaymentsStore().ordersOf(other.id)).toEqual([]);
  });

  it("100 % без подтверждённой почты — «Код не подошёл», заказа нет", async () => {
    const f = family();
    await buyAudiobook({ family: f, token: "tok", kind: "base", lang: "ru", origin });
    port().markReady(f.id, "ru");
    const before = (await memoryPaymentsStore().ordersOf(f.id)).length;
    const { ctx } = await ctxFor(f.id, { kind: "free", value: 0 }, ["extra.audiobook.redo"], false).catch(() => ({ ctx: null }));
    if (ctx) await expect(buyAudiobook({ family: f, token: "tok", kind: "redo", lang: "ru", origin, promo: ctx })).rejects.toThrow("Код не подошёл");
    expect((await memoryPaymentsStore().ordersOf(f.id)).length).toBe(before);
  });
});

describe("#1523: настоящий порт А1 (lib/audiobook, хранилище в памяти)", () => {
  beforeEach(() => setAudiobookSalePort(null));
  const view = async (familyId: string) => (await a1.status(familyId)).map((v) => [v.lang, v.track, v.status]).sort();
  const markReady = async (familyId: string, lang: string) => {
    const row = (await a1.status(familyId)).find((v) => v.track === "A" && v.lang === lang)!;
    await audiobookStore()!.update(familyId, row.id, { status: "ready" }, [row.status]);
  };
  const redoCount = async (familyId: string, lang: string) => {
    const row = (await a1.status(familyId)).find((v) => v.track === "A" && v.lang === lang)!;
    return (await audiobookStore()!.get(familyId, row.id))!.redo_count;
  };

  it("покупка → строки audiobooks: A «ждёт подтверждения», B «в очереди»; повтор и досоздание — без вторых строк", async () => {
    const f = family(["ru", "kk"]);
    await buyAudiobook({ family: f, token: "tok", kind: "base", lang: "ru", origin });
    expect(await view(f.id)).toEqual([
      ["ru", "A", "awaiting_confirm"],
      ["ru", "B", "queued"],
    ]);
    await buyAudiobook({ family: f, token: "tok", kind: "lang", lang: "kk", origin });
    await syncAudiobooks(f.id);
    expect(await view(f.id)).toEqual([
      ["kk", "A", "awaiting_confirm"],
      ["ru", "A", "awaiting_confirm"],
      ["ru", "B", "queued"],
    ]);
  });

  it("переозвучка: до готовой A — нельзя; после — строка A снова «ждёт подтверждения», повторная синхронизация её не повторяет", async () => {
    const f = family(["ru"]);
    await buyAudiobook({ family: f, token: "tok", kind: "base", lang: "ru", origin });
    await expect(buyAudiobook({ family: f, token: "tok", kind: "redo", lang: "ru", origin })).rejects.toThrow(/закончит первую озвучку/);
    await markReady(f.id, "ru");
    expect((await audiobookShop(f)).offers.filter((o) => o.kind === "redo").map((o) => o.lang)).toEqual(["ru"]);
    await buyAudiobook({ family: f, token: "tok", kind: "redo", lang: "ru", origin });
    expect(await view(f.id)).toContainEqual(["ru", "A", "awaiting_confirm"]);
    expect(await redoCount(f.id, "ru")).toBe(1);
    await markReady(f.id, "ru");
    await syncAudiobooks(f.id); // та же оплаченная переозвучка — не вторая
    expect(await view(f.id)).toContainEqual(["ru", "A", "ready"]);
    expect(await redoCount(f.id, "ru")).toBe(1);
    // вторая оплаченная переозвучка (позже, не повтор той же минуты) — снова «ждёт подтверждения»
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(Date.now() + 5 * 60_000);
    await buyAudiobook({ family: f, token: "tok", kind: "redo", lang: "ru", origin });
    vi.useRealTimers();
    expect(await redoCount(f.id, "ru")).toBe(2);
    expect(await view(f.id)).toContainEqual(["ru", "A", "awaiting_confirm"]);
  });
});
