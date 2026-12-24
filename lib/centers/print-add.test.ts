// А2 (docs/v3/CENTERS.md §8.6): печать к уже записанной книге — доплата разницы между комплектацией «Печатная» и тем, что центр за книгу
// уже заплатил. Сколько заплатил — разбор журнала баланса: какая куплённая единица досталась этой книге.
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
import { EXAMPLE_PRICES } from "@/lib/db/centers/money/example-prices";
import type { BalanceKind, OrgInvoiceLine } from "@/lib/types";
import { priceList } from "./prices";
import { paidForBook, printAddOf, type BookMove } from "./print-add";

const items = priceList(EXAMPLE_PRICES.map((p) => ({ sku: p.sku, amountKzt: p.amount_kzt, minQty: p.min_qty })))!;
const price = (sku: string) => EXAMPLE_PRICES.find((p) => p.sku === sku)!.amount_kzt;
const ONE = price("center.book");
const BULK = Math.min(...EXAMPLE_PRICES.filter((p) => /^center\.book/.test(p.sku)).map((p) => p.amount_kzt));
const PRINT = price("center.print");
const line = (sku: string, qty: number, unitKzt: number): OrgInvoiceLine => ({ sku, title: sku, qty, unitKzt, totalKzt: unitKzt * qty });
const mv = (kind: BalanceKind, d: number, o: Partial<BookMove> = {}): BookMove => ({ kind, d_available: d, org_book_id: null, link_id: null, invoice_id: null, ...o });
const hold = (book: string) => mv("hold", -1, { org_book_id: book });
const spend = (book: string, link: string | null = null) => mv("spend", 0, { org_book_id: book, link_id: link });
const buy = (id: string, n: number) => mv("purchase", n, { invoice_id: id });
const paid = (moves: BookMove[], lines: Record<string, OrgInvoiceLine[]>, book = "a", links: string[] = []) => paidForBook({ moves, links, invoices: lines }, book, items);

describe("сколько центр уже заплатил за книгу", () => {
  it("цена единицы — из её счёта: обычная и «от тридцати»; списание ничего не меняет", () => {
    expect(paid([buy("i", 1), hold("a")], { i: [line("center.book", 1, ONE)] })).toBe(ONE);
    expect(paid([buy("i", 30), hold("a"), spend("a")], { i: [line("center.book.30", 30, BULK)] })).toBe(BULK);
  });

  it("единицы уходят по порядку покупки: первая книга из первого счёта, следующая — из второго", () => {
    const lines = { i: [line("center.book", 1, ONE)], j: [line("center.book.30", 30, BULK)] };
    const moves = [buy("i", 1), buy("j", 30), hold("b"), hold("a")];
    expect(paid(moves, lines, "b")).toBe(ONE);
    expect(paid(moves, lines, "a")).toBe(BULK);
  });

  it("подаренная командой единица — ноль; книга из «Печатной» или комплекта — цена одной цифровой", () => {
    expect(paid([mv("grant", 10), hold("a")], {})).toBe(0);
    expect(paid([buy("i", 1), hold("a")], { i: [line("center.print", 1, PRINT)] })).toBe(ONE);
    expect(paid([buy("i", 3), hold("b"), hold("c"), hold("a")], { i: [line("center.book", 2, ONE), line("center.set", 1, price("center.set"))] })).toBe(ONE);
  });

  it("освободили и отложили снова: единица вернулась на своё место; исправление в минус снимает последние", () => {
    const lines = { i: [line("center.book", 1, ONE)] };
    expect(paid([buy("i", 1), mv("grant", 1), hold("b"), mv("release", 1, { org_book_id: "b" }), hold("a")], lines)).toBe(ONE);
    expect(paid([mv("grant", 1), buy("i", 1), mv("correct", -1), hold("a")], lines)).toBe(0);
  });

  it("подарок откладывается по ссылке, а книга появляется позже: ищем по ссылке", () => {
    const moves = [buy("i", 1), mv("hold", -1, { link_id: "l" }), spend("a", "l")];
    expect(paid(moves, { i: [line("center.book", 1, ONE)] }, "a", ["l"])).toBe(ONE);
    expect(paid(moves, { i: [line("center.book", 1, ONE)] }, "a")).toBe(0); // чужая ссылка — не наша книга
  });

  it("книги в журнале нет или журнал неполный — ноль, без выдуманных сумм", () => {
    expect(paid([], {})).toBe(0);
    expect(paid([hold("a")], {})).toBe(0);
    expect(paid([buy("нет счёта", 1), hold("a")], {})).toBe(0);
  });
});

describe("доплата", () => {
  it("цена «Печатной» минус уплаченное за книгу", () => {
    expect(printAddOf(items, ONE)).toEqual({ printKzt: PRINT, paidKzt: ONE, addKzt: PRINT - ONE });
    expect(printAddOf(items, BULK)!.addKzt).toBe(PRINT - BULK);
  });

  it("за книгу не платили, цены печати нет или доплачивать нечего — доплаты нет: печать по обычной комплектации", () => {
    expect(printAddOf(items, 0)).toBeNull();
    expect(printAddOf(items.filter((i) => i.key !== "print"), ONE)).toBeNull();
    expect(printAddOf(items, PRINT)).toBeNull();
  });
});
