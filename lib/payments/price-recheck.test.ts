// П2 (#1762, флаг price_recheck): цена сверяется перед самой оплатой. Главное: списали ровно то, с чем семья согласилась; цена
// изменилась — 409 «было, стало» и денег нет; флаг выключен — заказ платится по цене, с которой создан, как раньше.
// Путь — как у людей: POST /api/families (payer), /api/checkout и /api/checkout/pay. Денег нет, провайдер — демо.
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const jar = vi.hoisted(() => new Map<string, string>());
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => (jar.has(name) ? { name, value: jar.get(name)! } : undefined),
    set: (name: string, value: string) => void jar.set(name, value),
  }),
  headers: async () => new Headers({ "x-forwarded-for": "10.0.0.8" }),
}));

import { POST as checkout } from "@/app/api/checkout/route";
import { POST as payPage } from "@/app/api/checkout/pay/route";
import { POST as createFamily } from "@/app/api/families/route";
import { GET as halykPay } from "@/app/api/payments/halyk/pay/route";
import { defaultPriceBook } from "./catalog";
import { cartOfLines, whyChanged } from "./recheck";
import type { QuoteInput } from "./pricing";
import { buyLang, recheckOrder, serverPayments } from "./server";
import type { PaymentError } from "./service";

const FULL = 14_900;
const LESS = 11_920;
const ON = "payments_v2,price_recheck";
beforeEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  jar.clear();
  jar.set("ks_dev", crypto.randomUUID());
  vi.stubEnv("FLAGS_ON", ON);
  vi.stubEnv("PAY_DEMO_FLOW", "redirect");
});

interface Book {
  familyId: string;
  token: string;
}
interface Answer {
  orderId: string;
  status: string;
  amountKzt: number;
  redirectUrl?: string | null;
  error?: string;
  message?: string;
  price?: { wasKzt: number; nowKzt: number; why: string };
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
const send = async (fn: (r: Request) => Promise<Response>, path: string, b: Book, body: unknown) => {
  const res = await fn(new Request(`http://localhost${path}`, { method: "POST", headers: { "content-type": "application/json", "x-family-token": b.token }, body: JSON.stringify(body) }));
  return { http: res.status, body: (await res.json()) as Answer };
};
/** Оформить заказ (страница оплаты демо ещё впереди) */
const order = (b: Book, extra: Record<string, unknown> = {}) => send(checkout, "/api/checkout", b, { plan: "digital-2", idempotencyKey: crypto.randomUUID(), ...extra });
const confirm = (b: Book, orderId: string, extra: Record<string, unknown> = {}) => send(payPage, "/api/checkout/pay", b, { orderId, action: "pay", ...extra });
async function buy(b: Book, kzt = FULL) {
  const o = await order(b);
  expect(o.body.amountKzt).toBe(kzt);
  const r = await confirm(b, o.body.orderId, { expectKzt: kzt });
  expect(r.body.status).toBe("paid");
  return o.body.orderId;
}
const charged = async (b: Book) => (await serverPayments().store.ordersOf(b.familyId)).filter((o) => o.status === "paid").map((o) => o.amount_kzt);
const back = async (b: Book) => {
  const p = serverPayments();
  await p.refund((await p.store.ordersOf(b.familyId)).find((o) => o.status === "paid")!.id, "family_request");
};

describe("страница оплаты: цена изменилась, пока заказ ждал", () => {
  it("#1762: скидку «вторая книга» забрала другая книга — 409 «было 11 920, стало 14 900», денег нет; согласились — списали 14 900", async () => {
    const a = await newBook();
    await buy(a);
    const b = await newBook(a);
    const c = await newBook(a);
    const ob = await order(b);
    const oc = await order(c);
    expect([ob.body.amountKzt, oc.body.amountKzt]).toEqual([LESS, LESS]); // обе видят скидку
    expect((await confirm(b, ob.body.orderId, { expectKzt: LESS })).body.status).toBe("paid");

    const no = await confirm(c, oc.body.orderId, { expectKzt: LESS });
    expect(no.http).toBe(409);
    expect(no.body).toMatchObject({ error: "price_changed", price: { wasKzt: LESS, nowKzt: FULL, why: "second_used" } });
    expect(no.body.message).toMatch(/было 11.920.₸, стало 14.900.₸/);
    expect(await charged(c)).toEqual([]);
    // без суммы (старая вкладка) — тоже не списываем
    expect((await confirm(c, oc.body.orderId)).http).toBe(409);

    const yes = await confirm(c, oc.body.orderId, { expectKzt: FULL });
    expect(yes.http).toBe(200);
    expect(yes.body.status).toBe("paid");
    expect(await charged(c)).toEqual([FULL]);
    // прежний заказ закрыт, второй раз не оплатить
    expect((await serverPayments().getStatus(oc.body.orderId))!.status).toBe("cancelled");
    expect((await confirm(c, oc.body.orderId, { expectKzt: LESS })).body.status).toBe("cancelled");
    expect(await charged(c)).toEqual([FULL]);
  });

  it("первую книгу вернули — скидки нет (second_gone); первую оплатили, пока ждал заказ, — скидка появилась (second_new)", async () => {
    const a = await newBook();
    await buy(a);
    const b = await newBook(a);
    const ob = await order(b);
    await back(a);
    expect((await confirm(b, ob.body.orderId, { expectKzt: LESS })).body.price).toEqual({ wasKzt: LESS, nowKzt: FULL, why: "second_gone" });

    const x = await newBook();
    const y = await newBook(x);
    const oy = await order(y);
    expect(oy.body.amountKzt).toBe(FULL);
    await buy(x);
    expect((await confirm(y, oy.body.orderId, { expectKzt: FULL })).body.price).toEqual({ wasKzt: FULL, nowKzt: LESS, why: "second_new" });
    expect((await confirm(y, oy.body.orderId, { expectKzt: LESS })).body.status).toBe("paid");
    expect(await charged(y)).toEqual([LESS]);
  });

  it("цена та же — оплата в один шаг, как раньше; согласие с чужой суммой не принимаем", async () => {
    const a = await newBook();
    const o = await order(a);
    expect((await confirm(a, o.body.orderId, { expectKzt: 100 })).body.price).toEqual({ wasKzt: 100, nowKzt: FULL, why: "other" });
    expect((await confirm(a, o.body.orderId)).body.status).toBe("paid");
    expect(await charged(a)).toEqual([FULL]);
  });

  it("код общины остаётся за заказом: 15 % от 14 900 не «меняются» и после пересчёта", async () => {
    const a = await newBook();
    const o = await order(a, { code: "АКНЦ" });
    const p = serverPayments();
    const row = (await p.getStatus(o.body.orderId))!;
    expect(row.amount_kzt).toBe(12_665);
    expect(await recheckOrder(p, row)).toBeNull();
    expect((await confirm(a, o.body.orderId, { expectKzt: row.amount_kzt })).body.status).toBe("paid");
  });

  it("книги плательщика не прочитались — «скидки нет» не показываем и оплату не держим", async () => {
    const a = await newBook();
    await buy(a);
    const b = await newBook(a);
    const ob = await order(b);
    const p = serverPayments();
    const spy = vi.spyOn(p.store, "payerGroup").mockRejectedValue(new Error("нет базы"));
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect((await confirm(b, ob.body.orderId, { expectKzt: LESS })).body.status).toBe("paid");
    expect(warn).toHaveBeenCalled();
    spy.mockRestore();
    warn.mockRestore();
    expect(await charged(b)).toEqual([LESS]);
  });

  it("флаг выключен — заказ платится по цене, с которой создан; пересчёта нет", async () => {
    vi.stubEnv("FLAGS_ON", "payments_v2");
    const a = await newBook();
    await buy(a);
    const [b, c] = [await newBook(a), await newBook(a)];
    const [ob, oc] = [await order(b), await order(c)];
    expect((await confirm(b, ob.body.orderId)).body.status).toBe("paid");
    expect((await confirm(c, oc.body.orderId, { expectKzt: LESS })).body.status).toBe("paid");
    expect(await charged(c)).toEqual([LESS]);
  });
});

describe("экран оформления: сумма с экрана", () => {
  it("цена успела измениться — 409, заказа нет; с новой суммой — заказ. Флаг выключен — прежние 400 «обновите страницу»", async () => {
    vi.stubEnv("PAY_DEMO_FLOW", "");
    const a = await newBook();
    await buy2(a, FULL);
    const [b, c] = [await newBook(a), await newBook(a)];
    await buy2(b, LESS);
    const no = await order(c, { expectKzt: LESS });
    expect(no.http).toBe(409);
    expect(no.body.price).toEqual({ wasKzt: LESS, nowKzt: FULL, why: "second_used" });
    expect(await serverPayments().store.ordersOf(c.familyId)).toEqual([]);
    vi.stubEnv("FLAGS_ON", "payments_v2");
    const old = await order(c, { expectKzt: LESS });
    expect(old.http).toBe(400);
    expect(old.body.price).toBeUndefined();
    vi.stubEnv("FLAGS_ON", ON);
    expect((await order(c, { expectKzt: FULL })).body).toMatchObject({ status: "paid", amountKzt: FULL });
  });

  it("второй язык: сумма с экрана не та — price_changed, заказа нет", async () => {
    vi.stubEnv("PAY_DEMO_FLOW", "");
    const a = await newBook();
    const no = await buyLang({ familyId: a.familyId, token: a.token, origin: "http://localhost", lang: "kk", expectKzt: 1 }).catch((e: unknown) => e as PaymentError);
    expect(no).toMatchObject({ code: "price_changed", price: { wasKzt: 1, why: "other" } });
    expect(await serverPayments().store.ordersOf(a.familyId)).toEqual([]);
  });
  const buy2 = async (b: Book, kzt: number) => expect((await order(b, { expectKzt: kzt })).body).toMatchObject({ status: "paid", amountKzt: kzt });
});

describe("Halyk: страница перед формой банка", () => {
  const HALYK = { HALYK_ENV: "test", HALYK_CLIENT_ID: "test", HALYK_CLIENT_SECRET: "test-secret-for-unit", HALYK_TERMINAL: "67e34d63-102f-4bd1-898e-370781d0074d", PAY_PROVIDER: "halyk" };
  it("цена изменилась — форма банка не открывается: «было, стало» и дорога к заказу; цена та же — форма", async () => {
    const a = await newBook();
    await buy(a);
    for (const [k, v] of Object.entries(HALYK)) vi.stubEnv(k, v);
    const bank = vi.fn(async () => new Response(JSON.stringify({ access_token: "t", expires_in: 1200, token_type: "Bearer", scope: "payment" }), { status: 200, headers: { "content-type": "application/json" } }));
    vi.stubGlobal("fetch", bank);
    const b = await newBook(a);
    const o = await order(b);
    expect(o.body.redirectUrl).toContain("/api/payments/halyk/pay?r=");
    const open = () => halykPay(new Request(o.body.redirectUrl!));
    const same = await open();
    expect(same.status).toBe(200);
    expect(await same.text()).toContain("halyk");
    await back(a);
    bank.mockClear();
    const stop = await open();
    expect(stop.status).toBe(409);
    const html = await stop.text();
    expect(html).toContain("Цена изменилась");
    expect(html).toMatch(/Было 11.920.₸, стало 14.900.₸/);
    expect(html).toMatch(/href="[^"]*\/checkout\/[^"]*plan=digital-2"/);
    expect(bank).not.toHaveBeenCalled();
    vi.stubEnv("FLAGS_ON", "payments_v2");
    expect((await open()).status).toBe(200);
  });
});

describe("чистая часть", () => {
  const book = defaultPriceBook();
  const base: QuoteInput = { items: [{ sku: "book.digital.standard" }], book, paidBooks: 0 };
  it("причина — по расчёту, который дал бы прежнюю сумму", () => {
    const at = (paidBooks: number, was: number) => whyChanged({ ...base, paidBooks }, was);
    expect(at(2, LESS)).toBe("second_used");
    expect(at(0, LESS)).toBe("second_gone");
    expect(at(1, FULL)).toBe("second_new");
    expect(at(0, 9_000)).toBe("other");
  });
  it("корзина из заказа: код общины — из правила, у доплаты — по остатку; промокод — null (скидка забронирована)", () => {
    const line = { sku: "x", title: "", unitKzt: 14_900, discountKzt: 0, totalKzt: 14_900, rule: null as string | null };
    expect(cartOfLines([line])).toEqual({ items: [{ sku: "x" }], community: null });
    expect(cartOfLines([{ ...line, rule: "community:akcc" }])!.community).toEqual({ ref: "akcc", pct: 15 });
    expect(cartOfLines([{ ...line, rule: "promo:12345678" }])).toBeNull();
    const up = { ...line, rule: "upgrade" as const, creditKzt: 4_900 };
    expect(cartOfLines([{ ...up, discountKzt: 4_900 }])!.community).toBeNull();
    expect(cartOfLines([{ ...up, discountKzt: 4_900 + 1_500 }])!.community).toEqual({ ref: "akcc", pct: 15 });
    expect(cartOfLines([{ ...up, discountKzt: 4_900 + 2_000 }])).toBeNull();
  });
});
