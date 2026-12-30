// П4 (docs/v3/PRINT.md §3.1): что увидит семья — на поддельных портах: «примерно» до макета, точная после, «было / стало», закрыто, «скоро».
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import type { OwnedBook } from "@/lib/payments/books";
import type { PrintFiles, PrintFileView } from "@/lib/print/file";
import type { PriceAsk, PrintPrice, PrintPricing, PrintQuote } from "@/lib/print/price";
import { hasDigital, paidDigital, printBookView, type PrintBookPorts } from "./view";

const ASK: PriceAsk = { country: "KZ", zone: "main", kind: "standard", copies: 2 };
const FILE: PrintFileView = { id: "f1", kind: "standard", status: "ready", pages: { total: 104, bw: 100, color: 4, photo: 0, blank: 0 }, spineMm: 8, photosSmall: 0, confirmedAt: null, stale: false };
const price = (first: number, copy: number): PrintPrice => ({ state: "ok", mode: "tariff", kind: "standard", copies: 2, firstKzt: first, copyKzt: copy, totalKzt: first + copy });
const DIGITAL: OwnedBook[] = [{ book: null, sku: "book.digital.standard", paidKzt: 1 } as OwnedBook];

let estimate: PrintPrice;
let quote: PrintQuote | Error;
let file: PrintFileView | null;
let owned: OwnedBook[];
let asked: PriceAsk[];
let notified: boolean;

const ports = (o: Partial<PrintBookPorts> = {}): PrintBookPorts => ({
  pricing: {
    estimate: async (a: PriceAsk) => (asked.push(a), estimate),
    quote: async () => {
      if (quote instanceof Error) throw quote;
      return quote;
    },
  } as unknown as PrintPricing,
  files: { current: async () => file } as unknown as PrintFiles,
  interest: { has: async () => notified },
  owned: async () => owned,
  edition: async () => null,
  ...o,
});

beforeEach(() => {
  estimate = price(300, 100);
  quote = { id: "q1", price: price(400, 150), expiresAt: "2027-01-10T00:00:00.000Z", beforeKzt: null };
  file = FILE;
  owned = DIGITAL;
  asked = [];
  notified = false;
});

describe("printBookView", () => {
  it("расчёта нет — «сейчас не принимаем», без ошибки", async () => {
    expect(await printBookView("fam", ASK, ports({ pricing: null }))).toEqual({ state: "closed" });
  });

  it("электронной книги нет — «примерно» и подсказка, макет не спрашиваем", async () => {
    owned = [];
    const current = vi.fn();
    const v = await printBookView("fam", ASK, ports({ files: { current } as unknown as PrintFiles }));
    expect(v).toMatchObject({ state: "estimate", why: "digital_first", price: { firstKzt: 300, copyKzt: 100, totalKzt: 400 } });
    expect(current).not.toHaveBeenCalled();
  });

  it("«примерно» — по версии книги", async () => {
    file = null;
    await printBookView("fam", ASK, ports({ edition: async () => "short" }));
    expect(asked[0]).toMatchObject({ kind: "standard", edition: "short" });
  });

  it.each([
    ["макета нет", null, "not_started"],
    ["собирается", { ...FILE, status: "building", pages: null }, "building"],
    ["в очереди", { ...FILE, status: "queued", pages: null }, "building"],
    ["не собрался", { ...FILE, status: "failed", pages: null }, "failed"],
    ["книга изменилась", { ...FILE, stale: true, confirmedAt: "2026-12-31T00:00:00Z" }, "stale"],
  ] as const)("%s — «примерно», точной цены нет", async (_, f, why) => {
    file = f as PrintFileView | null;
    expect(await printBookView("fam", ASK, ports())).toMatchObject({ state: "estimate", why });
  });

  it("сборки файлов нет — «примерно» и честное «сейчас не соберём»", async () => {
    expect(await printBookView("fam", ASK, ports({ files: null }))).toMatchObject({ state: "estimate", why: "files_off" });
  });

  it("макет готов — точная цена, срок и страницы; режим цены наружу не выходит", async () => {
    const v = await printBookView("fam", ASK, ports());
    expect(v).toEqual({
      state: "exact",
      price: { kind: "standard", copies: 2, firstKzt: 400, copyKzt: 150, totalKzt: 550 },
      expiresAt: "2027-01-10T00:00:00.000Z",
      beforeKzt: null,
      file: { id: "f1", pages: 104, photosSmall: 0, confirmed: false },
    });
  });

  it("цена стала другой — «было / стало»; та же сумма — без лишних слов", async () => {
    quote = { ...(quote as PrintQuote), beforeKzt: 500 };
    expect(await printBookView("fam", ASK, ports())).toMatchObject({ state: "exact", beforeKzt: 500 });
    quote = { ...(quote as PrintQuote), beforeKzt: 550 };
    expect(await printBookView("fam", ASK, ports())).toMatchObject({ state: "exact", beforeKzt: null });
  });

  it("книгу поправили, пока считали, — просим собрать заново; прочие сбои не прячем", async () => {
    quote = Object.assign(new Error("print_ask_file"), { code: "file" });
    expect(await printBookView("fam", ASK, ports())).toMatchObject({ state: "estimate", why: "stale" });
    quote = new Error("db");
    await expect(printBookView("fam", ASK, ports())).rejects.toThrow("db");
  });

  it("«уточняем», «закрыто» и «скоро в вашей стране» — без цены и без оплаты", async () => {
    const q = quote as PrintQuote;
    quote = { ...q, price: { state: "review", reason: "low_profit" } };
    expect(await printBookView("fam", ASK, ports())).toEqual({ state: "review" });
    quote = { ...q, id: "", price: { state: "closed", reason: "paused" } };
    expect(await printBookView("fam", ASK, ports())).toEqual({ state: "closed" });
    owned = [];
    estimate = { state: "soon" };
    expect(await printBookView("fam", { ...ASK, country: "UZ" }, ports())).toEqual({ state: "soon", notified: false });
    notified = true;
    expect(await printBookView("fam", { ...ASK, country: "UZ" }, ports())).toEqual({ state: "soon", notified: true });
  });
});

it("hasDigital: книга другого рассказчика не считается", () => {
  expect(hasDigital(DIGITAL)).toBe(true);
  expect(hasDigital([{ ...DIGITAL[0]!, book: "other" }])).toBe(false);
  expect(hasDigital([])).toBe(false);
});

it("paidDigital: зачёт обещаем, только когда за электронную книгу платили и печати ещё не было", () => {
  const paid = { sku: "book.digital.standard", paidKzt: 14_900, book: null };
  expect(paidDigital([paid])).toBe(true);
  expect(paidDigital([{ ...paid, paidKzt: 0 }])).toBe(false);
  expect(paidDigital([paid, { sku: "book.print.standard", paidKzt: 19_000, book: null }])).toBe(false);
  expect(paidDigital([])).toBe(false);
});
