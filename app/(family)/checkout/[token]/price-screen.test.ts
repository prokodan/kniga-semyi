// П2 (#1762, флаг price_recheck): блок «Цена изменилась» на всех языках каталога; пока цена та же, экран оплаты прежний до знака.
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: () => undefined, refresh: () => undefined, replace: () => undefined }) }));
import { PriceChanged, priceChangeOf } from "@/components/pay/PriceChanged";
import { LOCALES } from "@/lib/i18n/locales";
import { makeT } from "@/lib/i18n/translate";
import { defaultPriceBook } from "@/lib/payments/catalog";
import { PRICE_WHYS } from "@/lib/payments/recheck";
import { plansFrom } from "@/lib/payments/server";
import { CheckoutForm } from "./CheckoutForm";
import { PayDemo } from "./pay/PayDemo";

const book = defaultPriceBook();
const change = { wasKzt: 11_920, nowKzt: 14_900, why: "second_used" as const };

describe("экран «Цена изменилась»", () => {
  it("флаг включён, цена та же — разметка формы не меняется", () => {
    const form = (recheck?: true) =>
      renderToStaticMarkup(createElement(CheckoutForm, { token: "tok", plans: plansFrom(book), extras: [], v3: true, v2: { priceBook: book, paidBooks: 1, ownedBooks: [] }, ...(recheck ? { recheck } : {}) }));
    expect(form(true)).toBe(form());
  });

  it("П2 (#1055): строка о возврате первой — только под скидкой второй книги и только с флагом", () => {
    const form = (paidBooks: number, refundNote?: true) =>
      renderToStaticMarkup(createElement(CheckoutForm, { token: "tok", plans: plansFrom(book), extras: [], v3: true, v2: { priceBook: book, paidBooks, ownedBooks: [] }, ...(refundNote ? { refundNote } : {}) }));
    expect(form(1, true)).toContain("Если потом вернёте первую книгу");
    expect(form(1)).not.toContain("second-book-refund");
    expect(form(0, true)).toBe(form(0));
    expect(form(2, true)).toBe(form(2));
  });

  it("А2: печать семье центра — строка скидки своими словами, без «кода общины»; обычной семье экран прежний", () => {
    const form = (centerPrint?: { ref: string; pct: number }) =>
      renderToStaticMarkup(createElement(CheckoutForm, { token: "tok", initialPlan: "print-1", plans: plansFrom(book), extras: [], v3: true, v2: { priceBook: book, paidBooks: 0, ownedBooks: [] }, ...(centerPrint ? { centerPrint } : {}) })).replace(/\s/g, " ");
    const mine = form({ ref: "aknc", pct: 15 });
    expect(mine).toContain("Печать для семей центра");
    expect(mine).toContain("−5 985 ₸");
    expect(mine).toContain("33 915 ₸");
    expect(form()).not.toMatch(/Печать для семей центра|33 915/);
  });

  it.each(LOCALES)("%s: обе суммы, своя причина у каждого случая, без ключей и пустых подстановок", (locale) => {
    const t = makeT(locale);
    const seen = PRICE_WHYS.map((why) => {
      const text = renderToStaticMarkup(createElement(PriceChanged, { change: { ...change, why }, t, v3: true, codeHint: true })).replace(/\s/g, " ");
      expect(text).toContain("11 920 ₸");
      expect(text).toContain("14 900 ₸");
      expect(text).not.toMatch(/pay\.price|\{|undefined/);
      expect(text).toContain('role="alert"');
      return text;
    });
    expect(new Set(seen).size).toBe(PRICE_WHYS.length);
  });

  it("страница оплаты демо: новая сумма — на самой кнопке; без изменений — кнопки прежние", () => {
    const page = (o: object) => renderToStaticMarkup(createElement(PayDemo, { token: "tok", orderId: "o", status: "created", doneHref: "/a", failHref: "/b", v3: true, ...o }));
    expect(page({ expectKzt: 14_900, change: null })).toBe(page({}));
    expect(page({ expectKzt: 11_920, change }).replace(/\s/g, " ")).toContain("Оплатить 14 900 ₸ (демо)");
  });

  it("новую цену узнаём только из ответа 409 price_changed", () => {
    expect(priceChangeOf(409, { error: "price_changed", price: change })).toEqual(change);
    expect(priceChangeOf(409, { error: "price_changed", price: { ...change, why: "x" } })).toEqual({ ...change, why: "other" });
    for (const [status, data] of [[400, { error: "price_changed", price: change }], [409, { error: "conflict" }], [409, null]] as const) expect(priceChangeOf(status, data)).toBeNull();
  });
});
