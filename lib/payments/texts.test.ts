// S3a: цены и скидки в текстах интерфейса — по каталогу 05.12 (lib/payments/catalog.ts), а не старыми цифрами.
// «Вторая книга −40 %» и «АКНЦ 25 000 ₸ за историю» — из плана до экономики: вторая книга −20 % (SECOND_BOOK_PCT),
// цена центра — только org_prices (27 900 ₸, по договору) и на страницах семьи не показывается.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";
import { DEFAULT_ORG_PRICES, DEFAULT_PRICES, SECOND_BOOK_PCT } from "./catalog";

const ROOT = join(__dirname, "..", "..");

function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return name === "node_modules" || name.startsWith(".") ? [] : sources(p);
    return /\.tsx?$/.test(name) && !/\.test\.tsx?$/.test(name) ? [p] : [];
  });
}

const UI = ["app", "components"].flatMap((d) => sources(join(ROOT, d)));

describe("тексты цен и скидок = каталог 05.12", () => {
  it("каталог: вторая книга −20 %, центр 27 900 ₸ за печатную «Стандарт»", () => {
    expect(SECOND_BOOK_PCT).toBe(20);
    expect(DEFAULT_ORG_PRICES.akcc?.["book.print.standard"]).toBe(27_900);
    expect(DEFAULT_PRICES["book.print.standard"]! - DEFAULT_PRICES["book.digital.standard"]!).toBe(25_000); // печать после цифры «Стандарт»
  });

  it("нигде в интерфейсе нет «скидки 40 %» — только SECOND_BOOK_PCT", () => {
    const bad = UI.filter((f) => /скидк\S*\s+40\s?%/.test(readFileSync(f, "utf8"))).map((f) => relative(ROOT, f));
    expect(bad).toEqual([]);
  });

  it("цены центра на страницах нет (B2B_KZT_PER_STORY снят)", () => {
    const bad = UI.filter((f) => /B2B_KZT_PER_STORY|25[\s _]?000 ₸ за/.test(readFileSync(f, "utf8"))).map((f) => relative(ROOT, f));
    expect(bad).toEqual([]);
  });
});
