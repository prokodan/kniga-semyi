// Ц7 (docs/v3/CENTERS.md §8.1, §14.3): прайс центра. Одна действующая ступень, скидки не складываются; цен и порогов в коде нет, публичные
// страницы прайс центров не берут, семья его в расчёте не видит.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { EXAMPLE_PRICES } from "@/lib/db/centers/money/example-prices";
import { PRICE_REF } from "@/lib/db/centers/money/types";
import { memoryPaymentsStore } from "@/lib/db/payments";
import { DEFAULT_ORG_PRICES } from "@/lib/payments/catalog";
import { quote } from "@/lib/payments/pricing";
import { loadPriceBook } from "@/lib/payments/server";
import { ITEMS, itemOf, MAX_QTY, orderLines, priceList, tierFor, totalOf, type Order } from "./prices";
import { givesOf, unitsOf } from "./units";

const rows = EXAMPLE_PRICES.map((p) => ({ sku: p.sku, amountKzt: p.amount_kzt, minQty: p.min_qty }));
const items = priceList(rows, { "extra.tale2": 1_000, "extra.lang": 2_000 })!;
const lines = (o: Order) => orderLines(items, o, (k) => k);

describe("цена заказа", () => {
  it.each([
    [1, 11_920],
    [29, 11_920],
    [30, 10_430],
    [31, 10_430],
    [MAX_QTY, 10_430],
  ])("%i цифровых — по %i", (qty, each) => {
    expect(lines({ book: qty })).toEqual([{ sku: qty < 30 ? "center.book" : "center.book.30", title: "book", qty, unitKzt: each, totalKzt: each * qty }]);
  });

  it("скидка от количества — только у цифровых: печатные к порогу не прибавляются и сами не дешевеют", () => {
    const l = lines({ book: 29, print: 40, set: 30, audio: 30 })!;
    expect(l.map((x) => x.unitKzt)).toEqual([11_920, 27_900, 32_900, 5_520]);
    expect(totalOf(l)).toBe(29 * 11_920 + 40 * 27_900 + 30 * 32_900 + 30 * 5_520);
  });

  it("пустой заказ, дробь, минус, больше предела, чего нет в прайсе — счёта нет", () => {
    for (const o of [{}, { book: 0 }, { book: 1.5 }, { book: -1 }, { book: MAX_QTY + 1 }, { book: Number.NaN }]) expect(lines(o), JSON.stringify(o)).toBeNull();
    expect(orderLines(priceList(rows)!, { book: 1, tale: 1 }, (k) => k)).toBeNull();
  });

  it("нет цены книги от одной штуки — прайса нет, ничего не выдумываем", () => {
    expect(priceList([])).toBeNull();
    expect(priceList(rows.filter((r) => r.sku !== "center.book"))).toBeNull();
    expect(priceList(rows.map((r) => ({ ...r, amountKzt: 0 })))).toBeNull();
  });

  it("каждая строка прайса известна заказу и что-то даёт на баланс", () => {
    for (const r of rows) {
      expect(itemOf(r.sku), r.sku).not.toBeNull();
      expect(givesOf(r.sku), r.sku).not.toBeNull();
    }
    expect(items.map((i) => i.key)).toEqual([...ITEMS]);
    expect(tierFor(items[0]!, 30).sku).toBe("center.book.30");
    expect(unitsOf(lines({ book: 30, print: 1, set: 2, audio: 1, tale: 3, lang: 1 })!)).toEqual({ book: 33, print: 3, audio: 3, tale: 3, lang: 1 });
    expect(itemOf("toString")).toBeNull();
    expect(givesOf("book.digital.standard")).toBeNull();
  });
});

describe("сторожа", () => {
  const root = process.cwd();
  const read = (f: string) => readFileSync(path.join(root, f), "utf8");
  const code = (dir: string): string[] =>
    readdirSync(path.join(root, dir), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? code(`${dir}/${e.name}`) : /\.tsx?$/.test(e.name) && !e.name.includes(".test.") ? [`${dir}/${e.name}`] : []));

  it("прайс для запуска без базы — тот же, что в миграции", () => {
    const sql = read("supabase/migrations/20261224120000_centers_money.sql");
    const got = [...sql.matchAll(/\('centers',\s*'([\w.]+)',\s*(\d+),\s*(\d+),/g)].map((m) => ({ org_ref: PRICE_REF, sku: m[1], amount_kzt: Number(m[2]), min_qty: Number(m[3]) }));
    expect(got).toEqual([...EXAMPLE_PRICES]);
  });

  it("чисел из прайса нет ни в коде центров, ни в словарях", () => {
    const nums = [...new Set(EXAMPLE_PRICES.map((p) => String(p.amount_kzt)))].map((n) => n.replace(/(\d+)(\d{3})$/, "$1[_ \\u00a0.,]?$2"));
    const re = new RegExp(`(?<!\\d)(?:${nums.join("|")})(?!\\d)`);
    const files = ["lib/centers", "app/center", "components/center", "app/admin/centers", "app/gift", "app/community", "lib/i18n/dict", "app/(site)", "components/site"].flatMap(code);
    expect(files.length).toBeGreaterThan(100);
    expect(files.filter((f) => re.test(read(f)))).toEqual([]);
    // порог скидки — тоже строка прайса
    for (const f of ["lib/centers/prices.ts", "lib/centers/invoices.ts", "components/center/money/BuyForm.tsx", "app/center/balance/buy/page.tsx"]) expect(read(f), f).not.toMatch(/\b30\b/);
  });

  it("прайс для запуска без базы берёт одно хранилище памяти; публичные страницы и оплата семьи прайс центров не берут", () => {
    const files = ["lib", "app", "components"].flatMap(code);
    expect(files.filter((f) => /example-prices"/.test(read(f)))).toEqual(["lib/db/centers/money/memory.ts"]);
    const users = files.filter((f) => /from "@\/lib\/centers\/(?:prices|invoices)"/.test(read(f)));
    expect(users.filter((f) => !/^(?:lib\/centers|app\/center|components\/center\/(?:money|print))\//.test(f))).toEqual([]);
  });

  it("остаток меняется только через журнал: нигде не ставится числом", () => {
    const files = ["lib/centers/balance.ts", ...code("lib/db/centers")];
    expect(files.filter((f) => /\.set\(\{[^}]*(?:available|held):\s*\d/.test(read(f)))).toEqual([]);
    // вне журнала меняется только отметка «о малом остатке предупредили»
    const sets = files.flatMap((f) => [...read(f).matchAll(/updateTable\("org_balance"\)\s*\.set\(([^)]*)/g)].map((m) => [f, m[1]!.split(":")[0]!.trim()]));
    expect(sets.filter(([f]) => f !== "lib/centers/balance.ts")).toEqual([["lib/db/centers/money/sql.ts", "{ warned_at"]]);
    expect(files.filter((f) => /(?:updateTable|deleteFrom)\("org_balance_log"\)/.test(read(f)))).toEqual([]);
  });
});

it("расчёт семьи прайс центров не видит: ни в обычном прайсе, ни в расчёте", async () => {
  const store = memoryPaymentsStore();
  const book = await loadPriceBook(store);
  for (const p of EXAMPLE_PRICES) {
    expect(book.amounts[p.sku], p.sku).toBeUndefined();
    expect(() => quote({ items: [{ sku: p.sku }], book, paidBooks: 0 }), p.sku).toThrow();
  }
  expect(Object.keys(DEFAULT_ORG_PRICES)).not.toContain(PRICE_REF);
});
