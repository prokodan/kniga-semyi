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

describe("quote: доплата, зачёт, новая книга (Т3)", () => {
  const own = (sku: string, paidKzt: number, bookKey: string | null = null) => ({ sku, paidKzt, book: bookKey });
  const q = (sku: string, owned: ReturnType<typeof own>[], paidBooks = owned.length ? 1 : 0, meta?: Record<string, string>) =>
    quote({ items: [{ sku, ...(meta ? { meta } : {}) }], book, paidBooks, owned });

  it("повышение цифры — разница цен, не вторая книга (paidBooks = 1 не даёт −20 %)", () => {
    expect(q("book.digital.standard", [own("book.digital.short", 12_900)])).toMatchObject({ amountKzt: 2_000, discountKzt: 12_900, rule: "upgrade" });
    expect(q("book.digital.full", [own("book.digital.short", 12_900)]).amountKzt).toBe(4_000);
    expect(q("book.digital.full", [own("book.digital.standard", 14_900)]).amountKzt).toBe(2_000);
  });

  it("печать после цифры — цена печати минус уплаченное; подарочная; без зачёта у подарка (0 ₸)", () => {
    expect(q("book.print.standard", [own("book.digital.standard", 14_900)])).toMatchObject({ amountKzt: 25_000, rule: "print_credit" });
    expect(q("book.print.gift", [own("book.digital.full", 16_900)]).amountKzt).toBe(43_000);
    expect(q("book.print.standard", [own("book.digital.standard", 0)])).toMatchObject({ amountKzt: 39_900, rule: null });
  });

  it("зачёт не уводит цену ниже нуля", () => {
    expect(q("book.print.standard", [own("book.digital.standard", 99_999)]).amountKzt).toBe(0);
  });

  it("уже есть то же или более полное — строка «owned» без скидок (заказ не создаётся)", () => {
    expect(q("book.digital.short", [own("book.digital.full", 16_900)]).lines[0]).toMatchObject({ rule: "owned", totalKzt: 12_900, discountKzt: 0 });
    expect(q("book.digital.full", [own("book.print.standard", 39_900)]).lines[0]!.rule).toBe("owned");
  });

  it("другой рассказчик — новая книга: вторая −20 %, а повышение своей книги от этого не зависит", () => {
    const owned = [own("book.digital.standard", 14_900)];
    expect(q("book.digital.standard", owned, 1, { storyteller: "st-2" })).toMatchObject({ amountKzt: 11_920, rule: "second_book" });
    expect(q("book.digital.full", owned, 1)).toMatchObject({ amountKzt: 2_000, rule: "upgrade" });
    // у второй книги свой тариф: повышение чужой книги — доплата к ней, не к первой. Доплата — разница ЦЕН ступеней
    // (14 900 − 12 900), а не «цена − уплаченное»: скидка второй книги (она заплатила 10 320) на разницу не влияет
    const two = [own("book.digital.standard", 14_900), own("book.digital.short", 10_320, "st-2")];
    expect(q("book.digital.standard", two, 2, { storyteller: "st-2" })).toMatchObject({ amountKzt: 2_000, rule: "upgrade" });
  });

  it("без owned (прежний вызов) всё — новая книга: вторая −20 %", () => {
    expect(one("book.digital.standard", 1).amountKzt).toBe(11_920);
  });

  it("цена центра фиксирована и при купленной цифре — без зачёта", () => {
    const r = quote({ items: [{ sku: "book.print.standard" }], book, paidBooks: 1, owned: [own("book.digital.standard", 14_900)], org: { ref: "akcc", prices: { "book.print.standard": 27_900 } } });
    expect(r.amountKzt).toBe(27_900);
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
