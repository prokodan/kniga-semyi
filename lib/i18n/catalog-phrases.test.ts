// Л9d (#1419): названия и подписи каталога оплаты, которые приходят из lib/** по-русски, переводятся через phrase() —
// на каждом языке интерфейса, не только на ru. Новая подпись в каталоге без перевода — красный тест, а не русская строка
// на английском экране.
import { describe, expect, it, vi } from "vitest";
import { lineTitle, SKUS, skuTitle } from "@/lib/payments/catalog";
import { LANG_LOCK_WARNING, addLangOffers } from "@/lib/payments/langs";
import { EXTRA_OPTIONS, ONE_LANG_NOTE, PLANS, PRODUCT_TITLES, SOON_EXTRAS } from "@/lib/payments/plans";
import { BOOK_LANG_CHOICES } from "@/lib/pipeline/langs";
import { PHRASES_EN } from "./dict/en/phrases";
import { PHRASES_KK } from "./dict/kk/phrases";
import { PHRASES_KO } from "./dict/ko/phrases";
import { PHRASES_UK } from "./dict/uk/phrases";

vi.mock("server-only", () => ({}));

const TABLES: Record<string, Readonly<Record<string, string>>> = { en: PHRASES_EN, kk: PHRASES_KK, ko: PHRASES_KO, uk: PHRASES_UK };
const LOCALES = Object.keys(TABLES);

function strings(): string[] {
  const out = new Set<string>();
  for (const s of SKUS) {
    out.add(s.title);
    out.add(s.note);
    if (s.per) out.add(s.per);
  }
  for (const p of Object.values(PRODUCT_TITLES)) {
    out.add(p.title);
    out.add(p.short);
  }
  for (const p of PLANS) {
    out.add(p.title);
    out.add(p.note);
  }
  for (const e of [...EXTRA_OPTIONS, ...SOON_EXTRAS]) {
    out.add(e.title);
    out.add(e.note);
    if ("per" in e && typeof e.per === "string") out.add(e.per);
  }
  for (const c of BOOK_LANG_CHOICES) {
    out.add(c.label);
    out.add(c.hint);
  }
  out.add(LANG_LOCK_WARNING);
  out.add(ONE_LANG_NOTE);
  for (const o of addLangOffers(["ru", "ko"], 0, { kk: true, any: true })) out.add(o.label);
  return [...out].filter((x) => /[А-Яа-яЁё]/.test(x));
}

describe("каталог оплаты: подписи переведены на все языки интерфейса (#1419)", () => {
  for (const locale of LOCALES) {
    it(`${locale}: у каждой подписи каталога есть перевод`, () => {
      // запись в таблице обязательна, даже если слово пишется так же («Стандарт» на казахском и украинском)
      const missing = strings().filter((s) => !(s in TABLES[locale]!));
      expect(missing).toEqual([]);
    });
  }
  it("название строки заказа по SKU: ru — как раньше, en — не по-русски", () => {
    expect(skuTitle("book.digital.standard")).toBe("Цифровая · Стандарт");
    expect(skuTitle("book.print.gift")).toBe("Печатная · Подарочная");
    expect(skuTitle("extra.tale2")).toBe("Сказка");
    expect(skuTitle("extra.tale")).toBe("Сказка для внуков");
    expect(skuTitle("book.digital.standard", "en")).toBe("Digital · Standard");
    expect(skuTitle("extra.tale2", "en")).toBe("Fairy tale");
    expect(skuTitle("extra.tale", "en")).toBe("A fairy tale for the grandchildren");
    expect(skuTitle("unknown.sku", "en")).toBe("unknown.sku");
  });
  it("строка заказа: ru — как сохранено (с доплатой), другие языки — по SKU", () => {
    const line = { sku: "book.digital.full", title: "Цифровая · Полная — доплата с «Стандарт»" };
    expect(lineTitle(line)).toBe(line.title);
    expect(lineTitle(line, "ru")).toBe(line.title);
    expect(lineTitle(line, "en")).toBe("Digital · Complete");
  });
});
