// П1 (#2161, флаг print_partners_v1; docs/v3/PRINT.md §3, §6): печать в оплате по живой цене. Путь — как у людей: POST /api/families,
// /api/checkout и /api/checkout/pay. Главное: сумму считает сервер; что показали, то и списали; прибыль и себестоимость не видны; оплаченный
// заказ не пересчитывается; сначала «Отменён» у печати, потом деньги. Денег нет, провайдер — демо.
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const jar = vi.hoisted(() => new Map<string, string>());
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => (jar.has(name) ? { name, value: jar.get(name)! } : undefined),
    set: (name: string, value: string) => void jar.set(name, value),
  }),
  headers: async () => new Headers({ "x-forwarded-for": "10.0.0.11" }),
}));
// макет собирает П5: здесь нужны только его состояние и страницы
const stale = vi.hoisted(() => new Set<string>());
const files = vi.hoisted(() => ({ view: (_id: string): unknown => null, last: (_f: string, _k: string): unknown => null }));
vi.mock("@/lib/print/file", async (real) => ({ ...(await real<object>()), printFiles: () => ({ byId: async (id: string) => files.view(id), current: async (f: string, k: string) => files.last(f, k) }) }));

import { POST as checkout } from "@/app/api/checkout/route";
import { POST as payPage } from "@/app/api/checkout/pay/route";
import { POST as createFamily } from "@/app/api/families/route";
import { getFamilyStore, type MemoryFamilyStore } from "@/lib/db/access";
import { partnerRow, printMemory, resetPrintMemory } from "@/lib/db/print/memory";
import { printOrders } from "@/lib/db/print/orders";
import { priceStore } from "@/lib/db/print/price";
import { createRules } from "@/lib/print/price/rules";
import type { PriceRule, TariffTerms } from "@/lib/print/price/settings";
import { createTariffs } from "@/lib/print/price/tariffs";
import type { PrintKind } from "@/lib/print/types";
import { maxDiscount, printCart } from "./print-ask";
import { promoService } from "./promo/server";
import { cancelPrintOrder, loadPriceBook, recheckOrder, reconcilePayments, serverPayments } from "./server";

const ON = "payments_v2,print_partners_v1,centers_v1,promo_v1";
const DELIVERY = { name: "Тестовый Получатель", phone: "+7 700 000 00 00", address: "Алматы, улица Примерная, 1" };
const STD = 33_900;
const COPY = 17_900;

files.view = (id) => {
  const f = printMemory().print_files.find((x) => x.id === id);
  return f ? { id: f.id, kind: f.kind, status: f.status, pages: { total: f.pages, bw: f.pages_bw, color: 0, photo: 0, blank: 0 }, spineMm: 8, photosSmall: 0, confirmedAt: f.confirmed_at, stale: stale.has(f.id) } : null;
};
files.last = (familyId, kind) => {
  const f = printMemory().print_files.filter((x) => x.family_id === familyId && x.kind === kind).at(-1);
  return f ? files.view(f.id) : null;
};

beforeEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  jar.clear();
  jar.set("ks_dev", crypto.randomUUID());
  stale.clear();
  resetPrintMemory();
  vi.stubEnv("FLAGS_ON", ON);
  vi.stubEnv("PAY_DEMO_FLOW", "redirect");
});

interface Book {
  familyId: string;
  token: string;
}
async function newBook(from?: Book): Promise<Book> {
  const form = new FormData();
  form.set("name", "Книга семьи");
  form.set("storytellerName", "Рассказчик");
  if (from) form.set("payer", from.token);
  const res = await createFamily(new Request("http://localhost/api/families", { method: "POST", body: form }));
  expect(res.status).toBe(201);
  return (await res.json()) as Book;
}
/** Собранный и подтверждённый макет семьи */
function file(b: Book, o: { kind?: PrintKind; pages?: number; confirmed?: boolean } = {}): string {
  const id = crypto.randomUUID();
  const pages = o.pages ?? 120;
  const at = new Date().toISOString();
  printMemory().print_files.push({ id, family_id: b.familyId, kind: o.kind ?? "standard", lang: "ru", book_hash: "h", status: "ready", pages, pages_bw: pages, pages_color: 0, pages_photo: 0, pages_blank: 0, ready_at: at, created_at: at, confirmed_at: o.confirmed === false ? null : at } as unknown as ReturnType<typeof printMemory>["print_files"][number]);
  return id;
}

interface Line {
  sku: string;
  unitKzt: number;
  discountKzt: number;
  creditKzt?: number;
  totalKzt: number;
}
interface Answer {
  orderId: string;
  status: string;
  amountKzt: number;
  error?: string;
  message?: string;
  price?: { wasKzt: number; nowKzt: number; why: string };
  preview?: { amountKzt: number; lines: Line[] };
}
async function send(fn: (r: Request) => Promise<Response>, path: string, b: Book, body: unknown): Promise<{ http: number; body: Answer; text: string }> {
  const res = await fn(new Request(`http://localhost${path}`, { method: "POST", headers: { "content-type": "application/json", "x-family-token": b.token }, body: JSON.stringify(body) }));
  const text = await res.text();
  // ни прибыль, ни себестоимость, ни партнёр в ответ семье не попадают
  expect(text).not.toMatch(/profit|cost|partner|tariff|snapshot|прибыл|себестоим/i);
  return { http: res.status, body: JSON.parse(text) as Answer, text };
}
const what = (fileId: string, copies = 1, country = "KZ") => ({ country, zone: "main", copies, fileId });
const look = (b: Book, print: unknown, extra: object = {}) => send(checkout, "/api/checkout", b, { plan: "print-1", preview: true, print, ...extra });
const order = (b: Book, print: unknown, expectKzt: number | undefined, extra: object = {}) => send(checkout, "/api/checkout", b, { plan: "print-1", extras: [], idempotencyKey: crypto.randomUUID(), delivery: DELIVERY, print, ...(expectKzt === undefined ? {} : { expectKzt }), ...extra });
const confirm = (b: Book, orderId: string, expectKzt: number) => send(payPage, "/api/checkout/pay", b, { orderId, action: "pay", expectKzt });
async function buy(b: Book, print: unknown, kzt: number, extra: object = {}): Promise<string> {
  const o = await order(b, print, kzt, extra);
  expect(o.body, o.text).toMatchObject({ amountKzt: kzt });
  const r = await confirm(b, o.body.orderId, kzt);
  expect(r.body, r.text).toMatchObject({ status: "paid" });
  return o.body.orderId;
}
async function digital(b: Book, kzt = 14_900): Promise<string> {
  const o = await send(checkout, "/api/checkout", b, { plan: "digital-2", idempotencyKey: crypto.randomUUID() });
  expect(o.body.amountKzt).toBe(kzt);
  expect((await confirm(b, o.body.orderId, kzt)).body.status).toBe("paid");
  return o.body.orderId;
}
const runs = () => printMemory().print_orders;
const money = (orderId: string) => {
  const po = runs().find((x) => x.order_id === orderId)!;
  return printMemory().print_order_money.find((x) => x.print_order_id === po.id)!;
};

const terms = (base: number): TariffTerms => ({
  currency: "KZT",
  vatIncluded: true,
  vatBp: 0,
  leadDays: 5,
  minPages: 40,
  maxPages: 300,
  body: { shape: "pages", base, includedPages: 120, extraBw: 20, extraColor: 60, photoPage: 50, runDiscounts: [], packaging: 700, delivery: [{ zone: "main", price: 2_200 }] },
});
function partner(name = "Тестовая типография", priority = 100): string {
  const row = partnerRow({ name });
  const m = printMemory();
  m.print_partners.push(row);
  for (const kind of ["standard", "full"]) m.print_partner_countries.push({ partner_id: row.id, country: "KZ", kind, priority, active: true, created_at: row.created_at });
  return row.id;
}
/** Партнёр предложил, мы приняли: действует с этой минуты */
async function agree(partnerId: string, base: number): Promise<string> {
  const t = createTariffs(priceStore()!);
  const p = await t.propose({ partnerId, country: "KZ", kind: "standard", terms: terms(base), side: "partner", author: "Партнёр" });
  if (!p.ok) throw new Error(p.code);
  const a = await t.answer({ id: p.tariff.id, partnerId, side: "us", author: "Мы", answer: "accept", validFrom: new Date() });
  if (!a.ok) throw new Error(a.code);
  return a.tariff.id;
}
async function rule(patch: Partial<PriceRule>): Promise<void> {
  const r = createRules(priceStore()!);
  const live = (await r.live("family", "KZ", "standard"))!;
  const { id: _i, version, validFrom: _f, author: _a, note: _n, reverts: _r, ...old } = live as typeof live & Record<string, unknown>;
  const done = await r.publish({ rule: { ...(old as unknown as PriceRule), ...patch }, after: version, validFrom: new Date(), author: "Мы" });
  if (!done.ok) throw new Error(done.code);
}

let seq = 0;
async function promoCode(o: object): Promise<string> {
  const promo = promoService()!;
  const code = `PRINT-${Date.now().toString(36).toUpperCase().slice(-5)}${++seq}`;
  await promo.addCampaignCode(await promo.createCampaign({ kind: "campaign", title: "Тест", discountKind: "pct", discountValue: 20, ...o }), code);
  return code;
}

describe("печать по расчёту: показали и списали", () => {
  it("1 и 3 экземпляра: цена из настроек, заказ печати со снимком; ни прибыли, ни себестоимости в ответе", async () => {
    const b = await newBook();
    const f = file(b);
    expect((await look(b, what(f))).body.preview).toMatchObject({ amountKzt: STD });
    const three = STD + 2 * COPY;
    expect((await look(b, what(f, 3))).body.preview).toMatchObject({ amountKzt: three, lines: [{ unitKzt: three, discountKzt: 0 }] });
    const id = await buy(b, what(f, 3), three);
    expect(runs()).toHaveLength(1);
    expect(runs()[0]).toMatchObject({ order_id: id, source: "family", kind: "standard", copies: 3, country: "KZ", file_id: f, pages: 120, status: "paid", partner_id: null });
    const m = money(id);
    expect(m).toMatchObject({ price_kzt: three, discount_kzt: 0, credit_kzt: 0, paid_kzt: three });
    expect(m.snapshot).toMatchObject({ v: 1, mode: "fixed", copies: 3, pages: { total: 120 }, rule: { version: 1 }, paid: { priceKzt: three, paidKzt: three } });
    // выручка = себестоимость + сборы + прибыль, до тенге
    const paid = (m.snapshot as { paid: { costKzt: number; feesKzt: number; profitKzt: number } }).paid;
    expect(paid.costKzt + paid.feesKzt + paid.profitKzt).toBe(three);
  });

  it("цифра оплачена, семья из центра: зачёт 14 900, −15 % с остатка — к оплате 16 150, прибыль 12 192 (PRINT.md §3.4)", async () => {
    const b = await newBook();
    Object.assign((getFamilyStore() as MemoryFamilyStore).families.get(b.familyId)!, { source: "kiosk" });
    await digital(b);
    const id = await buy(b, what(file(b)), 16_150);
    expect(money(id)).toMatchObject({ price_kzt: STD, credit_kzt: 14_900, discount_kzt: 2_850, paid_kzt: 16_150, profit_kzt: 12_192 });
    expect((money(id).snapshot as { paid: object }).paid).toMatchObject({ discountRule: "center_print" });
  });

  it("вторая книга семьи: −20 % — 27 120, минимальная прибыль проходит", async () => {
    const a = await newBook();
    await digital(a);
    const b = await newBook(a);
    const id = await buy(b, what(file(b)), 27_120);
    expect(money(id)).toMatchObject({ discount_kzt: 6_780, profit_kzt: 8_478 });
  });

  it("та же книга ещё раз: полный тираж, без второго зачёта и без скидки «вторая книга»", async () => {
    const b = await newBook();
    await digital(b);
    const f = file(b);
    await buy(b, what(f), STD - 14_900);
    expect((await look(b, what(f, 2))).body.preview).toMatchObject({ amountKzt: STD + COPY });
    await buy(b, what(f, 2), STD + COPY);
    expect(runs().map((r) => r.copies)).toEqual([1, 2]);
  });

  it("двойное нажатие и вторая вкладка: один платёж и один заказ печати", async () => {
    const b = await newBook();
    const f = file(b);
    const key = crypto.randomUUID();
    const [x, y] = await Promise.all([order(b, what(f), STD, { idempotencyKey: key }), order(b, what(f), STD, { idempotencyKey: key })]);
    expect(x.body.orderId).toBe(y.body.orderId);
    await confirm(b, x.body.orderId, STD);
    await confirm(b, x.body.orderId, STD);
    expect((await order(b, what(f), STD, { idempotencyKey: key })).body).toMatchObject({ orderId: x.body.orderId, status: "paid" });
    // другая вкладка: ключ новый, сумма на экране та же
    expect((await order(b, what(f), STD)).body).toMatchObject({ orderId: x.body.orderId, status: "paid" });
    expect((await serverPayments().store.ordersOf(b.familyId)).filter((o) => o.status === "paid")).toHaveLength(1);
    expect(runs()).toHaveLength(1);
  });
});

describe("клиент ничего не подложит", () => {
  it("цена, страницы, скидка в запросе — отказ; без суммы с экрана — отказ; не та сумма — «было, стало», денег нет", async () => {
    const b = await newBook();
    const f = file(b);
    for (const extra of [{ pages: 40 }, { totalKzt: 1 }, { discount: 50 }]) expect((await look(b, { ...what(f), ...extra })).http).toBe(400);
    expect((await look(b, what(f, 0))).http).toBe(400);
    expect((await look(b, what(f, 21))).http).toBe(400);
    expect((await order(b, what(f), undefined)).http).toBe(400);
    const low = await order(b, what(f), 100);
    expect([low.http, low.body.error, low.body.price]).toMatchObject([409, "price_changed", { wasKzt: 100, nowKzt: STD }]);
    expect(await serverPayments().store.ordersOf(b.familyId)).toEqual([]);
  });

  it("макет чужой, другого вида, не подтверждён или устарел — print_file; печать с цифровым тарифом — отказ", async () => {
    const [b, other] = [await newBook(), await newBook()];
    const f = file(b);
    const bad = [file(other), file(b, { kind: "full" }), file(b, { confirmed: false }), crypto.randomUUID()];
    for (const id of bad) expect([(await look(b, what(id))).body.error, (await order(b, what(id), STD)).body.error]).toEqual(["print_file", "print_file"]);
    expect((await look(b, what(f), { plan: "digital-2" })).http).toBe(400);
    // книгу поправили, пока семья стояла на странице оплаты: деньги не списываем
    const o = await order(b, what(f), STD);
    stale.add(f);
    expect((await confirm(b, o.body.orderId, STD)).http).toBe(400);
    expect((await serverPayments().getStatus(o.body.orderId))!.status).not.toBe("paid");
    expect(runs()).toEqual([]);
  });

  it("страны ещё нет — print_soon; приём закрыт или партнёр на паузе — print_closed, фиксированная цена сама не включается", async () => {
    const b = await newBook();
    const f = file(b);
    expect((await look(b, what(f, 1, "DE"))).body.error).toBe("print_soon");
    const p = partner();
    await agree(p, 12_500);
    await rule({ mode: "tariff" });
    const kzt = (await look(b, what(f))).body.preview!.amountKzt;
    const o = await order(b, what(f), kzt);
    printMemory().print_partners[0]!.status = "paused";
    expect((await look(b, what(f))).body.error).toBe("print_closed");
    expect((await confirm(b, o.body.orderId, kzt)).http).toBe(400);
    printMemory().print_partners[0]!.status = "active";
    await rule({ mode: "closed" });
    expect((await look(b, what(f))).body.error).toBe("print_closed");
  });

  it("без макета печать не продаём ни по прежней ссылке, ни без номера файла; подарок по коду — отдаём", async () => {
    const b = await newBook();
    const old = await send(checkout, "/api/checkout", b, { plan: "print-1", idempotencyKey: crypto.randomUUID(), delivery: DELIVERY });
    expect(old).toMatchObject({ http: 400, body: { error: "print_file" } });
    expect((await order(b, { country: "KZ", zone: "main", copies: 1 }, STD)).http).toBe(400);
    expect(runs()).toEqual([]);
    const ask = { familyId: b.familyId, sku: "book.print.standard" };
    await expect(printCart({ ...ask, gift: false })).rejects.toMatchObject({ code: "print_file" });
    const gift = await printCart({ ...ask, gift: true });
    expect(gift.offer).toMatchObject({ unitKzt: STD, firstKzt: STD });
    expect(gift.meta.file).toBeUndefined();
  });

  it("скидка съедает минимальную прибыль — «уточняем цену», оплаты нет; предел скидки точный до тенге", async () => {
    const a = await newBook();
    await digital(a);
    const b = await newBook(a);
    const f = file(b);
    await rule({ minProfitKzt: 9_000 });
    expect((await look(b, what(f))).body.error).toBe("print_review");
    expect((await order(b, what(f), 27_120)).body.error).toBe("print_review");
    // тот же макет без кода и без скидки — платят как обычно
    await rule({ minProfitKzt: 7_500 });
    const code = await promoCode({ discountValue: 50 });
    const c = await newBook();
    const fc = file(c);
    expect((await look(c, what(fc), { promo: code })).body.error).toBe("print_review");
    expect((await look(c, what(fc))).body.preview!.amountKzt).toBe(STD);
    const cost = { printKzt: 12_500, packagingKzt: 700, deliveryKzt: 2_200, digitalKzt: 1_750, vatKzt: 0 };
    const r = { minProfitKzt: 7_500, acquiringBp: 250, turnoverBp: 300, vatMode: "none" as const, vatBp: 1_600 };
    const d = maxDiscount({ firstKzt: STD, totalKzt: STD, costFirst: cost, rule: r as never });
    expect(d).toBeGreaterThan(6_780);
    expect(maxDiscount({ firstKzt: STD, totalKzt: STD, costFirst: cost, rule: { ...r, minProfitKzt: 99_999 } as never })).toBe(0);
  });
});

describe("живая цена", () => {
  it("тариф принят → цена в открытой вкладке сменилась до оплаты → оплатили → тариф снова другой: сумма заказа прежняя", async () => {
    const b = await newBook();
    const f = file(b);
    const p = partner();
    expect((await look(b, what(f))).body.preview!.amountKzt).toBe(STD); // вкладка открыта: «Фиксированная»
    const first = await agree(p, 6_000);
    await rule({ mode: "tariff" });
    const now = (await look(b, what(f))).body.preview!.amountKzt;
    expect(now).toBeLessThan(STD); // стало дешевле — новая цена сразу
    const old = await order(b, what(f), STD);
    expect([old.http, old.body.price]).toMatchObject([409, { wasKzt: STD, nowKzt: now }]);
    const id = await buy(b, what(f), now);
    const run = runs()[0]!;
    expect(run).toMatchObject({ order_id: id, partner_id: p, tariff_id: first, status: "new", partner_currency: "KZT" });
    const before = structuredClone([run, money(id)]);
    await agree(p, 20_000);
    const row = (await serverPayments().getStatus(id))!;
    expect(row.amount_kzt).toBe(now);
    expect(await recheckOrder(serverPayments(), row)).toBeNull();
    expect([runs()[0], money(id)]).toEqual(before);
    expect(Number(run.partner_sum)).toBe(6_000 + 700 + 2_200);
  });

  it("тариф вырос, а расчёт ещё держится — цена прежняя; срок вышел — «было, стало» до оплаты", async () => {
    const b = await newBook();
    const f = file(b);
    const p = partner();
    await agree(p, 12_500);
    await rule({ mode: "tariff" });
    const was = (await look(b, what(f))).body.preview!.amountKzt;
    const o = await order(b, what(f), was);
    await agree(p, 18_000);
    expect((await look(b, what(f))).body.preview!.amountKzt).toBe(was);
    expect(await recheckOrder(serverPayments(), (await serverPayments().getStatus(o.body.orderId))!)).toBeNull();
    for (const q of printMemory().print_quotes) q.expires_at = new Date(Date.now() - 1_000).toISOString();
    const late = await confirm(b, o.body.orderId, was);
    expect([late.http, late.body.error]).toEqual([409, "price_changed"]);
    expect(late.body.price!.wasKzt).toBe(was);
    expect(late.body.price!.nowKzt).toBeGreaterThan(was);
    expect(runs()).toEqual([]);
    // согласились с новой — списали её
    expect((await confirm(b, o.body.orderId, late.body.price!.nowKzt)).body.status).toBe("paid");
    expect(money(runs()[0]!.order_id!)).toMatchObject({ paid_kzt: late.body.price!.nowKzt });
  });

  it("заказ печати не завёлся сразу — доводит сверка, второй раз не заводит", async () => {
    const b = await newBook();
    const quiet = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const spy = vi.spyOn(printOrders()!.constructor.prototype as { create: () => Promise<never> }, "create").mockRejectedValueOnce(new Error("сбой"));
    const id = await buy(b, what(file(b)), STD);
    expect(runs()).toEqual([]);
    await reconcilePayments();
    await reconcilePayments();
    expect(runs().filter((r) => r.order_id === id)).toHaveLength(1);
    expect(quiet).toHaveBeenCalled();
    spy.mockRestore();
  });
});

describe("возврат: сначала печать, потом деньги", () => {
  it("до печати — заказ печати «Отменён», деньги вернулись; повтор ничего не меняет", async () => {
    const b = await newBook();
    const id = await buy(b, what(file(b)), STD);
    const po = runs()[0]!;
    const ask = { printOrderId: po.id, reason: "family", by: "staff:1", key: "k1" };
    expect(await cancelPrintOrder(ask)).toEqual({ ok: true, refundKzt: STD });
    expect(runs()[0]!.status).toBe("cancelled");
    expect((await serverPayments().getStatus(id))!.status).toBe("refunded");
    expect(await cancelPrintOrder(ask)).toEqual({ ok: true, refundKzt: 0 });
    expect(await cancelPrintOrder({ ...ask, printOrderId: crypto.randomUUID() })).toEqual({ ok: false, code: "not_found" });
  });

  it("«Вернуть» в карточке семьи: печать отменяется первой; уже печатают — отказ, деньги на месте", async () => {
    const b = await newBook();
    const f = file(b);
    const one = await buy(b, what(f), STD);
    await serverPayments().refund(one, "family_request");
    expect([runs()[0]!.status, (await serverPayments().getStatus(one))!.status]).toEqual(["cancelled", "refunded"]);
    const c = await newBook();
    const two = await buy(c, what(file(c)), STD);
    runs()[1]!.status = "printing";
    await expect(serverPayments().refund(two, "family_request")).rejects.toMatchObject({ code: "not_refundable" });
    expect((await serverPayments().getStatus(two))!.status).toBe("paid");
    expect(await cancelPrintOrder({ printOrderId: runs()[1]!.id, reason: "family", by: "staff:1", key: "k2" })).toEqual({ ok: false, code: "not_allowed" });
  });
});

describe("флаг", () => {
  it("включён — печать в прайсе из настроек, «Закрыто» снимает её с продажи; выключен — 39 900 и 59 900, печать по расчёту закрыта", async () => {
    const store = serverPayments().store;
    const on = await loadPriceBook(store);
    expect([on.amounts["book.print.standard"], on.amounts["book.print.gift"], on.amounts["book.digital.standard"]]).toEqual([STD, 42_900, 14_900]);
    await rule({ mode: "closed" });
    expect((await loadPriceBook(store)).active).toMatchObject({ "book.print.standard": false, "book.print.gift": true });

    const b = await newBook();
    const f = file(b);
    vi.stubEnv("FLAGS_ON", "payments_v2");
    const off = await loadPriceBook(store);
    expect([off.amounts["book.print.standard"], off.amounts["book.print.gift"]]).toEqual([39_900, 59_900]);
    expect((await look(b, what(f))).body.error).toBe("print_closed");
    const old = await send(checkout, "/api/checkout", b, { plan: "print-1", idempotencyKey: crypto.randomUUID(), delivery: DELIVERY });
    expect(old.body.amountKzt).toBe(39_900);
    expect((await confirm(b, old.body.orderId, 39_900)).body.status).toBe("paid");
    expect(runs()).toEqual([]); // старая печать — в прежней очереди оператора
  });
});
