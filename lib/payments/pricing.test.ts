// S1а: расчёт цены и скидок — вторая книга −20 % только на вторую, код общины −15 %, скидки не складываются,
// цена центра фиксированная. Деньги — целые тенге.
import { describe, expect, it } from "vitest";
import { defaultPriceBook } from "./catalog";
import { cartOfLines } from "./recheck";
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

// Р6а (флаг rod_discount, docs/v3/ROD.md §11): «Книга Рода −20 %» и зачёт — ещё два кандидата, а не надбавка к прежним скидкам
describe("скидка и зачёт Рода", () => {
  const rod = { pct: 20 };
  const rodCredit = { kzt: 2_980 };
  const promo = (kind: "pct" | "kzt", value: number, skus: string[] = []) => ({ codeId: "12345678-0000-4000-8000-000000000000", campaignId: "c", kind, value, skus, allowFreePrint: false });
  const q = (skus: string[], o: Partial<Parameters<typeof quote>[0]> = {}) => quote({ items: skus.map((sku) => ({ sku })), book, paidBooks: 0, ...o });
  const short = (r: ReturnType<typeof quote>) => r.lines.map((l) => [l.rule, l.discountKzt]);
  const own = (sku: string, paidKzt: number) => ({ sku, paidKzt, book: null });

  it("три тарифа: 10 320 / 11 920 / 13 520", () => {
    for (const s of ["book.digital", "book"]) expect(["short", "standard", "full"].map((x) => q([`${s}.${x}`], { rod }).amountKzt)).toEqual([10_320, 11_920, 13_520]);
  });

  it("на позиции — одна лучшая скидка: община, промокод, «вторая книга» и Род не складываются", () => {
    const sku = ["book.digital.standard"];
    const community = { ref: "akcc", pct: 15 };
    expect(short(q(sku, { rod, community }))).toEqual([["rod", 2_980]]);
    expect(short(q(sku, { rod, community, promo: promo("pct", 10) }))).toEqual([["rod", 2_980]]);
    expect(short(q(sku, { rod, promo: promo("pct", 50) }))).toEqual([["promo:12345678", 7_450]]);
    expect(short(q(sku, { rod, paidBooks: 1 }))).toEqual([["second_book", 2_980]]);
    expect(q(sku, { rod, promo: promo("pct", 10) }).promo).toMatchObject({ applied: false });
  });

  it("скидка — только на одну новую цифровую книгу: не печать, не повышение, не дополнения, не цена центра", () => {
    expect(short(q(["book.print.standard"], { rod }))).toEqual([[null, 0]]);
    expect(short(q(["book.digital.standard", "extra.tale2"], { rod }))).toEqual([["rod", 2_980], [null, 0]]);
    expect(short(q(["book.digital.standard", "book.digital.short"], { rod }))).toEqual([["rod", 2_980], [null, 0]]);
    expect(short(q(["book.digital.full"], { rod, owned: [own("book.digital.standard", 14_900)] }))).toEqual([["upgrade", 14_900]]);
    expect(short(q(["upgrade.short.full"], { rod, owned: [own("book.short", 12_900)] }))).toEqual([["upgrade", 12_900]]);
    expect(q(["book.digital.standard"], { rod, org: { ref: "akcc", prices: { "book.digital.standard": 14_000 } } }).amountKzt).toBe(14_000);
  });

  it("зачёт — одна позиция: дополнение или печать; не цифровая книга и не доплата", () => {
    expect(short(q(["book.digital.standard", "extra.tale2", "extra.lang"], { rodCredit }))).toEqual([[null, 0], ["rod_credit", 2_980], [null, 0]]);
    expect(q(["extra.tale2"], { rodCredit }).lines[0]).toMatchObject({ rodCreditKzt: 2_980, totalKzt: 3_920 });
    expect(short(q(["book.digital.full"], { rodCredit, owned: [own("book.digital.standard", 14_900)] }))).toEqual([["upgrade", 14_900]]);
    expect(short(q(["book.print.standard"], { rodCredit }))).toEqual([["rod_credit", 2_980]]);
  });

  it("зачёт при печати после цифры — сверх уплаченного, но не вместе с кодом общины", () => {
    const owned = [own("book.digital.standard", 14_900)];
    const line = q(["book.print.standard"], { rodCredit: { kzt: 9_000 }, owned }).lines[0]!;
    expect(line).toMatchObject({ rule: "print_credit", creditKzt: 14_900, rodCreditKzt: 9_000, totalKzt: 16_000 });
    const c = q(["book.print.standard"], { rodCredit, owned, community: { ref: "akcc", pct: 15 } }).lines[0]!; // 15 % от остатка 25 000 = 3 750 — выгоднее
    expect([c.totalKzt, c.rodCreditKzt]).toEqual([21_250, undefined]);
  });

  it("зачёт проиграл или сравнялся — не тратится; больше цены — 0 ₸", () => {
    expect(short(q(["extra.tale2"], { rodCredit, promo: promo("pct", 50) }))).toEqual([["promo:12345678", 3_450]]);
    expect(q(["extra.tale2"], { rodCredit: { kzt: 1_035 }, community: { ref: "akcc", pct: 15 } }).lines[0]!.rodCreditKzt).toBeUndefined();
    expect(q(["extra.audiobook.lang"], { rodCredit }).amountKzt).toBe(0);
  });

  it("ничего не положено — расчёт прежний до байта", () => {
    for (const skus of [["book.digital.standard", "extra.tale2"], ["book.print.gift"], ["extra.lang"]])
      for (const paidBooks of [0, 1]) expect(JSON.stringify(q(skus, { paidBooks, rod: null, rodCredit: null }))).toBe(JSON.stringify(q(skus, { paidBooks })));
  });
});

// А2 (centers_v1, решение Данила 24.12): семьям всех центров печать −15 % — без кода, только печать, без сложения с другими скидками.
describe("печать семье центра", () => {
  const centerPrint = { ref: "cabc", pct: 15 };
  const q = (skus: string[], over: Partial<Parameters<typeof quote>[0]> = {}) => quote({ items: skus.map((sku) => ({ sku })), book, paidBooks: 0, centerPrint, ...over });

  it("обе печатные −15 %, цифра и дополнения — полная цена", () => {
    expect(q(["book.print.standard"])).toMatchObject({ amountKzt: 33_915, rule: "center_print:cabc" });
    expect(q(["book.print.gift"]).amountKzt).toBe(50_915);
    expect(q(["book.digital.standard", "extra.tale2"])).toMatchObject({ amountKzt: 21_800, discountKzt: 0, rule: null });
  });

  it("после своей цифры — от остатка; код общины и промокод не прибавляются", () => {
    const owned = [{ sku: "book.digital.standard", paidKzt: 14_900, book: null }];
    const line = q(["book.print.standard"], { owned, paidBooks: 1 }).lines[0]!;
    expect(line).toMatchObject({ totalKzt: 21_250, creditKzt: 14_900, rule: "print_credit", centerPrint: true });
    expect(q(["book.print.standard"], { owned, paidBooks: 1, community: { ref: "akcc", pct: 15 } }).lines[0]).toEqual(quote({ items: [{ sku: "book.print.standard" }], book, owned, paidBooks: 1, community: { ref: "akcc", pct: 15 } }).lines[0]);
  });

  it("подаренная центром цифра стоила семье 0 — печать 33 915", () => {
    expect(q(["book.print.standard"], { owned: [{ sku: "book.digital.standard", paidKzt: 0, book: null, fromCenter: true }] }).amountKzt).toBe(33_915);
  });

  it("берётся одна лучшая: вторая книга −20 % сильнее, код общины при равенстве остаётся кодом", () => {
    expect(q(["book.print.standard"], { paidBooks: 1 })).toMatchObject({ amountKzt: 31_920, rule: "second_book" });
    expect(q(["book.print.standard"], { community: { ref: "akcc", pct: 15 } }).rule).toBe("community:akcc");
  });

  it("не семья центра — расчёт прежний до байта", () => {
    for (const sku of ["book.print.standard", "book.digital.standard"]) expect(JSON.stringify(q([sku], { centerPrint: null }))).toBe(JSON.stringify(one(sku)));
  });

  it("пересчёт перед оплатой: скидку на печать не принимает за код общины", () => {
    const owned = [{ sku: "book.digital.standard", paidKzt: 14_900, book: null }];
    expect(cartOfLines(q(["book.print.standard", "extra.tale2"], { owned, paidBooks: 1 }).lines)!.community).toBeNull();
    expect(cartOfLines(q(["book.print.standard"]).lines)!.community).toBeNull();
  });
});

// П1 (#2161, docs/v3/PRINT.md §3.4): цена тиража из расчёта печати; скидка по-прежнему одна и не опускает прибыль ниже минимальной
describe("печать по расчёту", () => {
  const STD = "book.print.standard";
  const offer = { unitKzt: 33_900, firstKzt: 33_900, maxDiscountKzt: 7_800 };
  const promo = (o: object = {}) => ({ codeId: "abcdef12-0000-4000-8000-000000000000", campaignId: "c", kind: "pct" as const, value: 20, skus: [], allowFreePrint: false, ...o });
  const run = (o: object = {}, sku = STD) => quote({ items: [{ sku }], book, paidBooks: 0, print: offer, ...o });
  const digital = [{ sku: "book.digital.standard", book: null, paidKzt: 14_900 }];

  it("цена — из расчёта, а не из прайса; цифровую книгу расчёт печати не трогает", () => {
    expect(run().lines[0]).toMatchObject({ unitKzt: 33_900, totalKzt: 33_900, rule: null });
    expect(run({}, "book.digital.standard").amountKzt).toBe(14_900);
    expect(quote({ items: [{ sku: STD }], book, paidBooks: 0 }).amountKzt).toBe(39_900);
  });

  it("контрольные суммы: −20 % — 27 120, код −15 % — 28 815; скидки не складываются", () => {
    expect(run({ paidBooks: 1 }).amountKzt).toBe(27_120);
    expect(run({ community: { ref: "akcc", pct: 15 } }).amountKzt).toBe(28_815);
    expect(run({ paidBooks: 1, community: { ref: "akcc", pct: 15 } })).toMatchObject({ amountKzt: 27_120, rule: "second_book" });
    expect(run({ paidBooks: 1 }).printLow).toBeUndefined();
  });

  it("после цифры: зачёт 14 900, семье центра −15 % с остатка — к оплате 16 150", () => {
    const l = run({ owned: digital, paidBooks: 1, centerPrint: { ref: "c", pct: 15 } }).lines[0]!;
    expect(l).toMatchObject({ creditKzt: 14_900, discountKzt: 17_750, totalKzt: 16_150, rule: "print_credit", centerPrint: true });
  });

  it("скидка больше допустимой — printLow; зачёт Рода урезается до допустимого", () => {
    expect(run({ promo: promo({ value: 50 }) }).printLow).toBe(true);
    expect(run({ rodCredit: { kzt: 20_000 } })).toMatchObject({ amountKzt: 26_100, lines: [{ rodCreditKzt: 7_800 }] });
    expect(run({ rodCredit: { kzt: 20_000 } }).printLow).toBeUndefined();
  });

  it("100 % на печать: с галочкой — подарок, но только первый экземпляр; без галочки — код печать не трогает", () => {
    const gift = promo({ kind: "free", value: 0, allowFreePrint: true });
    expect(run({ promo: gift })).toMatchObject({ amountKzt: 0 });
    const three = run({ promo: gift, print: { ...offer, unitKzt: 69_700 } });
    expect(three.amountKzt).toBe(35_800);
    expect(three.printLow).toBeUndefined();
    expect(run({ promo: promo({ kind: "free", value: 0 }) })).toMatchObject({ amountKzt: 33_900, promo: { applied: false } });
  });

  it("ещё один тираж купленной книги (repeat) — полная цена: ни зачёта, ни «второй книги»; код действует", () => {
    const owned = [{ sku: STD, book: null, paidKzt: 33_900 }];
    expect(run({ owned }).lines[0]!.rule).toBe("owned");
    const again = { ...offer, repeat: true as const };
    expect(run({ owned, paidBooks: 1, print: again })).toMatchObject({ amountKzt: 33_900, rule: null });
    expect(run({ owned, print: again, community: { ref: "akcc", pct: 15 } }).amountKzt).toBe(28_815);
  });
});
