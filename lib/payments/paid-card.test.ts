// 2А: после оплаты — сразу в книгу, дополнения предлагаем там (решение Данила 25.12).
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { PaidCard } from "@/app/(family)/f/[token]/PaidCard";
import { LOCALES } from "@/lib/i18n/locales";
import { translate, type T } from "@/lib/i18n/translate";
import { paidCardView } from "./paid-card";

const NOW = new Date("2026-12-25T10:00:00Z");
type Row = Parameters<typeof paidCardView>[0][number];
const row = (o: Partial<Row> = {}): Row => ({
  status: "paid",
  items: [{ sku: "book.digital.standard", title: "Цифровая · Стандарт", unitKzt: 14_900, discountKzt: 0, totalKzt: 14_900, rule: null }],
  amount_kzt: 14_900,
  mode: "live",
  created_at: "2026-12-25T09:50:00Z",
  paid_at: "2026-12-25T09:55:00Z",
  ...o,
});
const html = (rows: Row[], locale: (typeof LOCALES)[number] = "ru") => {
  const view = paidCardView(rows, locale, NOW);
  const t: T = (k, v) => translate(locale, k, v);
  return view ? renderToStaticMarkup(createElement(PaidCard, { token: "tok", view, t, cls: { card: "c", title: "t", soft: "s", button: "b" } })) : "";
};

describe("карточка на странице книги после оплаты", () => {
  it("оплачено — «Спасибо», что и за сколько, ссылка на дополнения", () => {
    const h = html([row()]);
    expect(h).toContain('data-state="paid"');
    expect(h).toContain("Спасибо! Оплата прошла");
    expect(h).toContain("Цифровая · Стандарт");
    expect(h.replace(/\s/g, " ")).toContain("14 900 ₸");
    expect(h).toContain('href="/checkout/tok/plan"');
    expect(h).not.toContain("демонстрация");
  });
  it("демо-оплата — говорим, что деньги не списаны", () => {
    expect(html([row({ mode: "demo" })])).toContain("деньги не списывались");
  });
  it("банк ещё не ответил — «ждём», без «спасибо» и без покупок, второй раз платить не нужно", () => {
    const h = html([row({ created_at: "2026-12-25T08:00:00Z", paid_at: "2026-12-25T08:01:00Z" }), row({ status: "pending", paid_at: null })]);
    expect(h).toContain('data-state="waiting"');
    expect(h).toContain("платить второй раз не нужно");
    expect(h).not.toContain("Спасибо");
    expect(h).not.toContain("href=");
  });
  it("нет заказа, заказ отменён или возвращён, прошли сутки — карточки нет", () => {
    expect(html([])).toBe("");
    for (const status of ["canceled", "failed", "refunded"] as unknown as Row["status"][]) expect(html([row({ status })])).toBe("");
    expect(html([row({ created_at: "2026-12-23T09:50:00Z", paid_at: "2026-12-23T09:55:00Z" })])).toBe("");
  });
  it("на каждом языке каталога", () => {
    const all = LOCALES.map((l) => html([row()], l));
    expect(new Set(all).size).toBe(LOCALES.length);
  });
});
