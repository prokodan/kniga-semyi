// [Р1б] Сторож волны 0 плана «Книги, семья и Род» (docs/v3/ROD.md §15.3): цены «как сейчас». Таблица ниже — «было»: сколько стоит
// первая, вторая, третья и четвёртая книга, с кодом общины и с промокодом. Р2а (плательщик по аккаунту) и Р6а (скидка Рода) с
// ВЫКЛЮЧЕННЫМИ своими флагами обязаны давать те же числа. Числа здесь меняет только решение Данила о ценах, а не правка кода.
// Расчёт — та же функция, что у заказа (quote), и та же ручка, что у экрана оплаты (POST /api/checkout). Настоящих денег нет.
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const jar = vi.hoisted(() => new Map<string, string>());
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => (jar.has(name) ? { name, value: jar.get(name)! } : undefined),
    set: (name: string, value: string) => void jar.set(name, value),
  }),
  headers: async () => new Headers({ "x-forwarded-for": "10.0.0.7" }),
}));

import { POST as checkout } from "@/app/api/checkout/route";
import { POST as createFamily } from "@/app/api/families/route";
import { memoryPaymentsStore } from "@/lib/db/payments";
import { defaultPriceBook } from "@/lib/payments/catalog";
import { matchCommunityCode, parseCommunityCodes, quote } from "@/lib/payments/pricing";
import type { PromoOffer } from "@/lib/payments/promo/rules";
import { promoService } from "@/lib/payments/promo/server";

beforeEach(() => {
  jar.clear();
  jar.set("ks_dev", crypto.randomUUID());
  // только эти два флага: сторож держит поведение без флагов новых волн, что бы ни было включено у того, кто запускает
  vi.stubEnv("FLAGS_ON", "payments_v2,promo_v1");
  vi.stubEnv("COMMUNITY_CODES", "akcc:АКНЦ");
});

const book = defaultPriceBook();
const akcc = matchCommunityCode(parseCommunityCodes("akcc:АКНЦ"), "акнц")!;
const promo = (value: number, o: Partial<PromoOffer> = {}): PromoOffer => ({
  codeId: "abcdef12-0000-4000-8000-000000000000",
  campaignId: "c",
  kind: "pct",
  value,
  skus: [],
  allowFreePrint: false,
  ...o,
});
type Extra = { community?: { ref: string; pct: number }; promo?: PromoOffer };
/** Цена и правило книги, когда у плательщика уже оплачено paidBooks других книг */
function price(sku: string, paidBooks: number, extra: Extra = {}): string {
  const q = quote({ items: [{ sku }], book, paidBooks, ...extra });
  expect(q.discountKzt).toBe(book.amounts[sku]! - q.amountKzt); // скидка и итог сходятся с прайсом
  return `${q.amountKzt} ${q.rule ?? "—"}`;
}

const SECOND = "second_book";
const CODE = "community:akcc";
const PROMO = "promo:abcdef12";

/** «Было»: [первая, вторая, третья, четвёртая] книга плательщика */
const WAS: Record<string, { plain: string[]; akcc: string[]; promo20: string[]; promo30: string[] }> = {
  "book.digital.short": {
    plain: ["12900 —", `10320 ${SECOND}`, "12900 —", "12900 —"],
    akcc: [`10965 ${CODE}`, `10320 ${SECOND}`, `10965 ${CODE}`, `10965 ${CODE}`],
    promo20: [`10320 ${PROMO}`, `10320 ${SECOND}`, `10320 ${PROMO}`, `10320 ${PROMO}`],
    promo30: [`9030 ${PROMO}`, `9030 ${PROMO}`, `9030 ${PROMO}`, `9030 ${PROMO}`],
  },
  "book.digital.standard": {
    plain: ["14900 —", `11920 ${SECOND}`, "14900 —", "14900 —"],
    akcc: [`12665 ${CODE}`, `11920 ${SECOND}`, `12665 ${CODE}`, `12665 ${CODE}`],
    promo20: [`11920 ${PROMO}`, `11920 ${SECOND}`, `11920 ${PROMO}`, `11920 ${PROMO}`],
    promo30: [`10430 ${PROMO}`, `10430 ${PROMO}`, `10430 ${PROMO}`, `10430 ${PROMO}`],
  },
  "book.digital.full": {
    plain: ["16900 —", `13520 ${SECOND}`, "16900 —", "16900 —"],
    akcc: [`14365 ${CODE}`, `13520 ${SECOND}`, `14365 ${CODE}`, `14365 ${CODE}`],
    promo20: [`13520 ${PROMO}`, `13520 ${SECOND}`, `13520 ${PROMO}`, `13520 ${PROMO}`],
    promo30: [`11830 ${PROMO}`, `11830 ${PROMO}`, `11830 ${PROMO}`, `11830 ${PROMO}`],
  },
  "book.print.standard": {
    plain: ["39900 —", `31920 ${SECOND}`, "39900 —", "39900 —"],
    akcc: [`33915 ${CODE}`, `31920 ${SECOND}`, `33915 ${CODE}`, `33915 ${CODE}`],
    promo20: [`31920 ${PROMO}`, `31920 ${SECOND}`, `31920 ${PROMO}`, `31920 ${PROMO}`],
    promo30: [`27930 ${PROMO}`, `27930 ${PROMO}`, `27930 ${PROMO}`, `27930 ${PROMO}`],
  },
  "book.print.gift": {
    plain: ["59900 —", `47920 ${SECOND}`, "59900 —", "59900 —"],
    akcc: [`50915 ${CODE}`, `47920 ${SECOND}`, `50915 ${CODE}`, `50915 ${CODE}`],
    promo20: [`47920 ${PROMO}`, `47920 ${SECOND}`, `47920 ${PROMO}`, `47920 ${PROMO}`],
    promo30: [`41930 ${PROMO}`, `41930 ${PROMO}`, `41930 ${PROMO}`, `41930 ${PROMO}`],
  },
};
// версии книги (book_editions) стоят столько же, сколько цифровые тарифы, и скидки у них те же
for (const e of ["short", "standard", "full"]) WAS[`book.${e}`] = WAS[`book.digital.${e}`]!;

describe("таблица цен «было»: какая по счёту книга × скидка", () => {
  const row = (sku: string, extra?: Extra) => [0, 1, 2, 3].map((paid) => price(sku, paid, extra));

  it.each(Object.entries(WAS))("%s", (sku, was) => {
    expect({ plain: row(sku), akcc: row(sku, { community: akcc }), promo20: row(sku, { promo: promo(20) }), promo30: row(sku, { promo: promo(30) }) }).toEqual(was);
  });

  it("скидки не складываются: вторая книга, код общины и промокод вместе — одна, бо́льшая", () => {
    const sku = "book.digital.standard";
    expect(price(sku, 1, { community: akcc, promo: promo(10) })).toBe(`11920 ${SECOND}`);
    expect(price(sku, 1, { community: akcc, promo: promo(20) })).toBe(`11920 ${SECOND}`); // равны — остаётся вторая книга
    expect(price(sku, 1, { community: akcc, promo: promo(30) })).toBe(`10430 ${PROMO}`);
    expect(price(sku, 2, { community: akcc, promo: promo(15) })).toBe(`12665 ${CODE}`); // равны — остаётся код общины
    expect(price(sku, 0, { community: akcc, promo: promo(0, { kind: "kzt", value: 5_000 }) })).toBe(`9900 ${PROMO}`);
  });

  it("корзина: вторая книга — только на книгу, не на сказку; код общины — на обе позиции", () => {
    const cart = (paidBooks: number, extra: Extra = {}) =>
      quote({ items: [{ sku: "book.digital.standard" }, { sku: "extra.tale2" }], book, paidBooks, ...extra }).lines.map((l) => `${l.totalKzt} ${l.rule ?? "—"}`);
    expect(cart(0)).toEqual(["14900 —", "6900 —"]);
    expect(cart(1)).toEqual([`11920 ${SECOND}`, "6900 —"]);
    expect(cart(2)).toEqual(["14900 —", "6900 —"]);
    expect(cart(1, { community: akcc })).toEqual([`11920 ${SECOND}`, `5865 ${CODE}`]);
    expect(cart(2, { community: akcc })).toEqual([`12665 ${CODE}`, `5865 ${CODE}`]);
  });

  it("две книги в одном заказе: −20 % — на одну", () => {
    const two = quote({ items: [{ sku: "book.digital.standard" }, { sku: "book.digital.full" }], book, paidBooks: 1 });
    expect(two.lines.map((l) => [l.totalKzt, l.rule])).toEqual([[11_920, SECOND], [16_900, null]]);
  });
});

// ---------------- тот же путь, что у экрана: книга с payer → POST /api/checkout ----------------

/** Новая книга; payer — ссылка семьи, из которой её начали (/start?from=…) */
async function newBook(payer?: string): Promise<{ familyId: string; token: string }> {
  const form = new FormData();
  form.set("name", "Книга семьи");
  form.set("storytellerName", "Рассказчик");
  if (payer) form.set("payer", payer);
  const res = await createFamily(new Request("http://localhost/api/families", { method: "POST", body: form }));
  expect(res.status).toBe(201);
  return (await res.json()) as { familyId: string; token: string };
}
async function call(token: string, body: Record<string, unknown>) {
  const res = await checkout(
    new Request("http://localhost/api/checkout", { method: "POST", headers: { "content-type": "application/json", "x-family-token": token }, body: JSON.stringify({ plan: "digital-2", ...body }) }),
  );
  return { status: res.status, body: (await res.json()) as { amountKzt: number; status: string; message?: string; preview?: { amountKzt: number; lines: { rule: string | null }[] } } };
}
/** Что видит семья до оплаты: «цена правило» */
async function shown(token: string, body: Record<string, unknown> = {}): Promise<string> {
  const { preview } = (await call(token, { ...body, preview: true })).body;
  return `${preview!.amountKzt} ${preview!.lines[0]!.rule ?? "—"}`;
}
/** Оплатить; сколько взяли */
async function buy(token: string, body: Record<string, unknown> = {}): Promise<number> {
  const r = await call(token, { ...body, idempotencyKey: crypto.randomUUID() });
  expect(r.body.status).toBe("paid");
  return r.body.amountKzt;
}

let seq = 0;
async function promoCode(discountValue: number): Promise<string> {
  const service = promoService()!;
  const campaign = await service.createCampaign({ kind: "campaign", title: "Сторож", discountKind: "pct", discountValue });
  const code = `NOW-${crypto.randomUUID().slice(0, 6).toUpperCase()}${++seq}`;
  await service.addCampaignCode(campaign, code);
  return code;
}

describe("экран оплаты «было»: книги одного плательщика по очереди", () => {
  it("первая 14 900 → вторая 11 920 → третья и четвёртая снова 14 900; показали столько же, сколько взяли", async () => {
    const first = await newBook();
    expect(await shown(first.token)).toBe("14900 —");
    expect(await buy(first.token)).toBe(14_900);

    const second = await newBook(first.token);
    expect(await shown(second.token)).toBe(`11920 ${SECOND}`);
    expect(await buy(second.token)).toBe(11_920);

    for (let n = 3; n <= 4; n++) {
      const next = await newBook(first.token);
      expect(await shown(next.token)).toBe("14900 —");
      expect(await buy(next.token)).toBe(14_900);
    }
  });

  // Не так, как решено («−20 % только на вторую», 10.12): плательщик связан с книгой, со страницы которой начали, а плательщика
  // этой книги не ищем. Сторож держит то, что есть без флагов; для книг с аккаунтом исправлено за books_nav (И2, решение Данила 22.12):
  // таблица «было → стало» — lib/payments/second-book.test.ts. Книги без аккаунта считаются так и с флагом.
  it("третья, начатая со страницы ВТОРОЙ, получает −20 % ещё раз; начатая со страницы первой — нет (#1687)", async () => {
    const first = await newBook();
    await buy(first.token);
    const second = await newBook(first.token);
    await buy(second.token);
    const fromFirst = await newBook(first.token);
    const fromSecond = await newBook(second.token);
    expect([await shown(fromFirst.token), await shown(fromSecond.token)]).toEqual(["14900 —", `11920 ${SECOND}`]);
    expect(await buy(fromSecond.token)).toBe(11_920);
  });

  it("скидка — по оплаченным книгам, а не по начатым: первая не оплачена — скидки нет; оплачена — −20 % видят обе начатые, пока одну не купят", async () => {
    const first = await newBook();
    const a = await newBook(first.token);
    const b = await newBook(first.token);
    expect(await shown(a.token)).toBe("14900 —");
    await buy(first.token);
    expect([await shown(a.token), await shown(b.token)]).toEqual([`11920 ${SECOND}`, `11920 ${SECOND}`]);
    await buy(a.token);
    expect(await shown(b.token)).toBe("14900 —");
  });

  it("книга без ссылки плательщика — отдельная: скидки нет, связи нет", async () => {
    const first = await newBook();
    await buy(first.token);
    const other = await newBook();
    expect(await shown(other.token)).toBe("14900 —");
    expect(await memoryPaymentsStore().payerGroup(other.familyId)).toEqual([]);
  });

  it("код общины: первая 12 665, вторая 11 920 (вторая книга выгоднее), третья 12 665; чужой код — отказ", async () => {
    const code = "акнц";
    const first = await newBook();
    expect(await shown(first.token, { code })).toBe(`12665 ${CODE}`);
    expect(await buy(first.token, { code })).toBe(12_665);
    const second = await newBook(first.token);
    expect(await shown(second.token, { code })).toBe(`11920 ${SECOND}`);
    expect(await buy(second.token, { code })).toBe(11_920);
    const third = await newBook(first.token);
    expect(await shown(third.token, { code })).toBe(`12665 ${CODE}`);
    expect((await call(third.token, { code: "нет-такого", preview: true })).status).toBe(400);
  });

  it("промокод −30 %: первая, вторая и третья — 10 430; −10 % на второй книге проигрывает скидке второй книги", async () => {
    const [p30, p10] = [await promoCode(30), await promoCode(10)];
    const rule = expect.stringMatching(/^10430 promo:[0-9a-f]{8}$/);
    const first = await newBook();
    expect(await shown(first.token, { promo: p30 })).toEqual(rule);
    expect(await buy(first.token, { promo: p30 })).toBe(10_430);
    const second = await newBook(first.token);
    expect(await shown(second.token, { promo: p10 })).toBe(`11920 ${SECOND}`);
    expect(await shown(second.token, { promo: p30 })).toEqual(rule);
    expect(await buy(second.token)).toBe(11_920);
    const third = await newBook(first.token);
    expect(await shown(third.token, { promo: p30 })).toEqual(rule);
  });
});
