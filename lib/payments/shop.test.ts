// Ф2 (флаг payments_v2): экран «Тариф и покупки» — строки и цены по каталогу, теми же правилами, что сервер.
import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import type { OwnedBook } from "./books";
import { defaultPriceBook } from "./catalog";
import { addLangOffers } from "./langs";
import { plansFrom } from "./server";
import { digitalRows, hasBook, langRows, printRows, taleRow } from "./shop";

const book = defaultPriceBook();
const plans = plansFrom(book);
const T = "tok";
const tariff = (owned: OwnedBook[] = [], paidBooks = 0) => ({ token: T, plans, book, owned, paidBooks });
const amount = (sku: string) => book.amounts[sku]!;
const kzt = (n: number) => `${n.toLocaleString("ru-RU")} ₸`.replace(/\s/g, " ");
const flat = (s: string | null) => (s ?? "").replace(/\s/g, " ");

describe("цифровая книга", () => {
  it("ничего не куплено: три тарифа «Выбрать … · цена» со ссылкой на оплату с выбранным тарифом", () => {
    const rows = digitalRows(tariff());
    expect(rows.map((r) => r.id)).toEqual(["digital-1", "digital-2", "digital-3"]);
    expect(rows.every((r) => r.state === "buy")).toBe(true);
    expect(flat(rows[1]!.cta)).toBe(`Выбрать «Стандарт» · ${kzt(amount("book.digital.standard"))}`);
    expect(rows[1]!.href).toBe("/checkout/tok?plan=digital-2");
  });

  it("куплен «Стандарт»: ниже — не предлагаем, свой — «Ваш тариф», выше — доплата разницы", () => {
    const owned: OwnedBook[] = [{ sku: "book.digital.standard", paidKzt: amount("book.digital.standard"), book: null }];
    const rows = digitalRows(tariff(owned, 1));
    expect(rows.map((r) => [r.id, r.state])).toEqual([
      ["digital-2", "owned"],
      ["digital-3", "buy"],
    ]);
    const diff = amount("book.digital.full") - amount("book.digital.standard");
    expect(flat(rows[1]!.cta)).toBe(`Перейти на тариф «Полная» · доплата ${kzt(diff)}`);
    expect(rows[1]!).toMatchObject({ priceKzt: diff, creditKzt: amount("book.digital.standard"), href: "/checkout/tok?plan=digital-3" });
  });

  it("печать уже есть — цифровая версия входит в неё, тарифы не предлагаем", () => {
    const rows = digitalRows(tariff([{ sku: "book.print.standard", paidKzt: 1, book: null }], 1));
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ state: "owned", cta: null });
  });

  it("вторая книга плательщика — цена со скидкой и пометкой", () => {
    const rows = digitalRows(tariff([], 1));
    const std = rows.find((r) => r.id === "digital-2")!;
    expect(std.priceKzt).toBe(Math.round(amount("book.digital.standard") * 0.8));
    expect(std.cta).toContain("со скидкой на вторую книгу");
  });
});

describe("печатная книга", () => {
  it("после цифры: цена печати минус всё уплаченное за цифру, в подписи — сколько зачтём", () => {
    const owned: OwnedBook[] = [
      { sku: "book.digital.standard", paidKzt: 14_900, book: null },
      { sku: "book.digital.full", paidKzt: 2_000, book: null },
    ];
    const rows = printRows(tariff(owned, 1));
    const std = rows.find((r) => r.id === "print-1")!;
    expect(std.priceKzt).toBe(amount("book.print.standard") - 16_900);
    expect(std.creditKzt).toBe(16_900);
    expect(flat(std.note)).toContain(`Зачтём ${kzt(16_900)}`);
    expect(flat(std.cta)).toBe(`Заказать печать «Стандарт» · ${kzt(amount("book.print.standard") - 16_900)}`);
  });

  it("печать заказана — строка «заказана», другую печать той же книги не предлагаем", () => {
    const rows = printRows(tariff([{ sku: "book.print.standard", paidKzt: 1, book: null }], 1));
    expect(rows.map((r) => [r.id, r.state])).toEqual([["print-1", "owned"]]);
    expect(hasBook([{ sku: "book.print.standard", paidKzt: 1, book: null }])).toBe(true);
    expect(hasBook([])).toBe(false);
  });
});

describe("языки книги", () => {
  it("до первой главы — сменить бесплатно на странице книги; после — «Добавить …» с ценой каталога", () => {
    expect(langRows({ token: T, current: ["русский"], locked: false, offers: [] }).map((r) => r.id)).toEqual(["langs-current", "langs-change"]);
    const rows = langRows({ token: T, current: ["русский", "корейский"], locked: true, offers: addLangOffers(["ru", "ko"], 4_900) });
    const kk = rows.find((r) => r.id === "lang-kk")!;
    expect(flat(kk.cta)).toBe(`Добавить казахский · ${kzt(4_900)}`);
    expect(kk.href).toBe("/checkout/tok/lang?add=kk");
    expect(rows[0]!.title).toBe("русский, корейский");
  });
});

describe("сказка", () => {
  const th = (stories: number, sections = 4) => ({ stories, needStories: 12, sections, needSections: 4, open: stories >= 12 && sections >= 4 });
  it("закрыта — «откроется после N историй, осталось K», без кнопки", () => {
    expect(taleRow({ token: T, priceKzt: 6_900, open: false, threshold: th(3, 3) })).toMatchObject({
      state: "closed",
      cta: null,
      note: "Откроется после 12 историй, осталось 9",
    });
    expect(taleRow({ token: T, priceKzt: 6_900, open: false, threshold: { ...th(12, 2), open: false } }).note).toBe("Откроется, когда истории будут из 4 разделов книги (сейчас — из 2)");
  });

  it("порог пройден — «Оформить сказку · цена»; оформлена — «Открыть сказку»", () => {
    expect(flat(taleRow({ token: T, priceKzt: 6_900, open: false, threshold: th(12) }).cta)).toBe(`Оформить сказку · ${kzt(6_900)}`);
    expect(taleRow({ token: T, priceKzt: 6_900, open: true, threshold: th(12) })).toMatchObject({ state: "owned", cta: "Открыть сказку", href: "/extras/tok/tale2" });
  });
});
