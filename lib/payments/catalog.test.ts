// S1а: каталог и прайс — зеркало DEFAULT_PRICES совпадает с начальным прайсом миграции; цены экономики 05.12;
// «скоро» и «подарок» не продаются; «Семья+» — только с 2028.
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { DEFAULT_ORG_PRICES, DEFAULT_PRICES, defaultPriceBook, PLAN_SKU, PRICE_VERSION, rightsOf, sellable, SKUS, skuOfPlan, skuTitle } from "./catalog";

const SQL = readFileSync(path.join(process.cwd(), "supabase/migrations/20261210230000_payments_v2.sql"), "utf8");
/** В1c: версии книги — строки prices отдельной миграции */
const SQL_EDITIONS = readFileSync(path.join(process.cwd(), "supabase/migrations/20261218150000_b1c_book_editions.sql"), "utf8");
/** А4: аудиокнига — строки prices отдельной миграции */
const SQL_AUDIOBOOK = readFileSync(path.join(process.cwd(), "supabase/migrations/20261219010000_a4_audiobook_prices.sql"), "utf8");

function seeded(table: "prices" | "org_prices"): string[][] {
  const sqls = table === "prices" ? [SQL, SQL_EDITIONS, SQL_AUDIOBOOK] : [SQL];
  return sqls.flatMap((sql) => rows(sql.split(`insert into public.${table}`)[1]!.split("on conflict")[0]!));
}

function rows(block: string): string[][] {
  return block
    .split("\n")
    .map((l) => /^\s*\((.*)\),?\s*$/.exec(l)?.[1])
    .filter((l): l is string => Boolean(l))
    .map((l) => l.split(",").map((x) => x.trim().replace(/^'|'$/g, "")));
}

describe("прайс: зеркало = миграция", () => {
  it("каждая строка prices миграции = DEFAULT_PRICES, active = «продаётся» по каталогу", () => {
    const rows = seeded("prices");
    expect(rows.length).toBe(Object.keys(DEFAULT_PRICES).length);
    for (const [sku, , amount, active, version] of rows) {
      expect(DEFAULT_PRICES[sku!], sku).toBe(Number(amount));
      expect(version).toBe(PRICE_VERSION);
      expect(active === "true", sku).toBe(SKUS.find((s) => s.id === sku)!.status === "sellable");
    }
  });

  it("org_prices: АКНЦ — печатная «Стандарт» с доставкой 27 900 ₸, не в публичном прайсе", () => {
    expect(seeded("org_prices").map(([org, sku, amount]) => [org, sku, Number(amount)])).toEqual([["akcc", "book.print.standard", 27_900]]);
    expect(DEFAULT_ORG_PRICES.akcc!["book.print.standard"]).toBe(27_900);
    expect(DEFAULT_PRICES["book.print.standard"]).toBe(39_900);
  });
});

describe("цены экономики 05.12 (решения Данила 10.12)", () => {
  it("цифра 12 900 / 14 900 / 16 900, печать 39 900 / 59 900, сказка 6 900, «История для самых маленьких» — подарок", () => {
    const by = (plan: keyof typeof PLAN_SKU) => DEFAULT_PRICES[PLAN_SKU[plan]];
    expect([by("digital-1"), by("digital-2"), by("digital-3"), by("print-1"), by("print-2")]).toEqual([12_900, 14_900, 16_900, 39_900, 59_900]);
    expect(DEFAULT_PRICES["extra.tale2"]).toBe(6_900);
    expect(DEFAULT_PRICES["extra.little_story"]).toBe(0);
    expect(DEFAULT_PRICES["sub.family_plus.year"]).toBe(9_900);
    expect(DEFAULT_PRICES["sub.family_plus.month"]).toBe(1_490);
  });

  it("старых цен (6 900 / 24 900 за книгу) в новом прайсе нет", () => {
    const books = Object.entries(DEFAULT_PRICES).filter(([sku]) => sku.startsWith("book."));
    expect(books.map(([, v]) => v)).not.toContain(6_900);
    expect(books.map(([, v]) => v)).not.toContain(24_900);
  });

  it("продаётся: книги, печать, сказка; не продаётся: «скоро», подарок, «Семья+» до 2028", () => {
    const b = defaultPriceBook();
    for (const sku of Object.values(PLAN_SKU)) expect(sellable(b, sku), sku).toBe(true);
    expect(sellable(b, "extra.tale2")).toBe(true);
    expect(sellable(b, "extra.little_story")).toBe(false);
    for (const sku of ["extra.copy", "extra.video", "extra.tree", "extra.translation", "extra.legacy"]) expect(sellable(b, sku), sku).toBe(false);
    expect(sellable(b, "sub.family_plus.year", new Date("2027-06-01"))).toBe(false);
    // даже с наступлением 2028 — пока статус каталога «скоро» и active = false в прайсе
    expect(sellable(b, "sub.family_plus.year", new Date("2028-02-01"))).toBe(false);
    expect(sellable(b, "gold.9")).toBe(false);
  });

  it("права и названия SKU; тарифы экрана → SKU", () => {
    expect(rightsOf("book.digital.standard")).toEqual(["book"]);
    expect(rightsOf("book.print.gift")).toEqual(["book", "print"]);
    expect(rightsOf("extra.tale2")).toEqual(["tale2"]);
    expect(rightsOf("extra.tale")).toEqual(["tale_legacy"]);
    expect(rightsOf("extra.lang.kk")).toEqual(["lang"]);
    expect(skuOfPlan("digital-2")).toBe("book.digital.standard");
    expect(skuOfPlan("gold-9")).toBeUndefined();
    expect(skuTitle("book.digital.standard")).toBe("Цифровая · Стандарт");
    expect(skuTitle("book.print.gift")).toBe("Печатная · Подарочная");
  });
});
