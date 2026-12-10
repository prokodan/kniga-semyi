// S1а: расчёт цены и скидок — вторая книга −20 % только на вторую, код общины −15 %, скидки не складываются,
// цена центра фиксированная. Деньги — целые тенге.
import { describe, expect, it } from "vitest";
import { defaultPriceBook } from "./catalog";
import { matchCommunityCode, parseCommunityCodes, PricingError, quote } from "./pricing";

const book = defaultPriceBook();
const one = (sku: string, paidBooks = 0, community: { ref: string; pct: number } | null = null) => quote({ items: [{ sku }], book, paidBooks, community });

describe("quote", () => {
  it("первая книга — полная цена", () => {
    const q = one("book.digital.standard");
    expect(q).toMatchObject({ amountKzt: 14_900, discountKzt: 0, rule: null, version: "2026-12-05" });
    expect(q.lines[0]).toMatchObject({ sku: "book.digital.standard", title: "Цифровая · Стандарт", unitKzt: 14_900, totalKzt: 14_900 });
  });

  it("вторая книга −20 %: цифра «Стандарт» → 11 920 ₸; третья и дальше — полная цена", () => {
    expect(one("book.digital.standard", 1)).toMatchObject({ amountKzt: 11_920, discountKzt: 2_980, rule: "second_book" });
    expect(one("book.digital.short", 1).amountKzt).toBe(10_320);
    expect(one("book.print.standard", 1).amountKzt).toBe(31_920);
    expect(one("book.digital.standard", 2)).toMatchObject({ amountKzt: 14_900, rule: null });
    expect(one("book.digital.standard", 5).amountKzt).toBe(14_900);
  });

  it("вторая книга — скидка только на одну позицию книги и не на допы", () => {
    const q = quote({ items: [{ sku: "book.digital.full" }, { sku: "extra.tale2" }], book, paidBooks: 1 });
    expect(q.lines.map((l) => [l.sku, l.totalKzt, l.rule])).toEqual([
      ["book.digital.full", 13_520, "second_book"],
      ["extra.tale2", 6_900, null],
    ]);
    expect(q.amountKzt).toBe(20_420);
  });

  it("код общины −15 % на каждую позицию", () => {
    const akcc = { ref: "akcc", pct: 15 };
    const q = quote({ items: [{ sku: "book.digital.standard" }, { sku: "extra.tale2" }], book, paidBooks: 0, community: akcc });
    expect(q.lines.map((l) => l.totalKzt)).toEqual([12_665, 5_865]);
    expect(q).toMatchObject({ amountKzt: 18_530, discountKzt: 3_270, rule: "community:akcc" });
  });

  it("скидки не складываются: берётся бо́льшая (вторая книга 20 % > код 15 %)", () => {
    const q = one("book.digital.standard", 1, { ref: "akcc", pct: 15 });
    expect(q).toMatchObject({ amountKzt: 11_920, rule: "second_book" });
  });

  it("цена центра (org_prices) — фиксированная, без скидок", () => {
    const q = quote({ items: [{ sku: "book.print.standard" }], book, paidBooks: 1, community: { ref: "akcc", pct: 15 }, org: { ref: "akcc", prices: { "book.print.standard": 27_900 } } });
    expect(q).toMatchObject({ amountKzt: 27_900, discountKzt: 0, rule: "org:akcc" });
  });

  it("неизвестный SKU — ошибка", () => {
    expect(() => one("gold.9")).toThrow(PricingError);
  });
});

describe("коды общины", () => {
  it("разбор env и сравнение без регистра и пробелов; чужой код — null", () => {
    const codes = parseCommunityCodes("akcc:АКНЦ, akcc:Hanin2026 ,bad, :x, BAD REF:y");
    expect(matchCommunityCode(codes, " акнц ")).toEqual({ ref: "akcc", pct: 15 });
    expect(matchCommunityCode(codes, "HANIN2026")).toEqual({ ref: "akcc", pct: 15 });
    expect(matchCommunityCode(codes, "нет-такого")).toBeNull();
    expect(matchCommunityCode(codes, "")).toBeNull();
    expect(matchCommunityCode(parseCommunityCodes(undefined), "АКНЦ")).toBeNull();
  });
});
