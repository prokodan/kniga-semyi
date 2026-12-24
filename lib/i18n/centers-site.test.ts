// Ц3 (docs/v3/CENTERS.md §12.1): сторож цен — на публичных страницах центров и в письмах заявки нет ни сумм, ни валют, ни процентов.
// Цены центра живут в org_prices и видны только в кабинете руководителя.
import { readFileSync } from "node:fs";
import { expect, it, vi } from "vitest";
import { APPLY } from "@/lib/mail/centers/apply";
import { en } from "./dict/en";
import { kk } from "./dict/kk";
import { ko } from "./dict/ko";
import { ru } from "./dict/ru";
import { tr } from "./dict/tr";
import { uk } from "./dict/uk";
import { LOCALES } from "./locales";

vi.mock("server-only", () => ({}));
const DICTS = { ru, en, kk, ko, uk, tr } as Record<string, Record<string, string>>;
const MONEY = /[₸₩$€₺₴₽]|\d\s*%|\b(?:KZT|USD|KRW|EUR|TRY|UAH)\b|\d\s*(?:тг|тенге|руб|сом|원|TL|грн)/;

it.each(LOCALES)("%s: в словах «Подключить центр» нет цен", (l) => {
  const own = Object.entries(DICTS[l]!).filter(([k]) => k.startsWith("cs."));
  expect(own.length).toBeGreaterThan(100);
  expect(own.filter(([, v]) => MONEY.test(v)).map(([k]) => k)).toEqual([]);
});

it("в письмах заявки нет цен", () => {
  expect(JSON.stringify(APPLY)).not.toMatch(MONEY);
});

it("публичные страницы центров не читают цены центра и цены книги", () => {
  for (const f of ["app/(centers)/centers/start/page.tsx", "app/(centers)/centers/start/actions.ts", "components/site/centers/ApplyForm.tsx", "components/site/centers/CentersV3.tsx"])
    expect(readFileSync(f, "utf8"), f).not.toMatch(/org_prices|orgPrice|priceOf|formatMoney|payments\/(?:prices|catalog)/);
});
