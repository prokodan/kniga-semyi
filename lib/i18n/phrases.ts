// I1 (#1166): фразы, которые приходят готовыми из данных и lib/* (каталог и прайс оплаты, строки «Тарифа и покупок»,
// названия языков), — переводим по русскому тексту. Нет перевода — русский текст как есть (ru — всегда как есть).
// Новая фраза в каталоге без перевода не ломает экран: она просто остаётся по-русски, пока её не добавят сюда.
import { PHRASES_EN } from "./dict/en/phrases";
import { PHRASES_KK } from "./dict/kk/phrases";
import { PHRASES_KO } from "./dict/ko/phrases";
import { PHRASES_UK } from "./dict/uk/phrases";
import { PHRASES_TR } from "./dict/tr/phrases";
import type { Locale } from "./locales";

const PHRASES: Record<Locale, Readonly<Record<string, string>>> = { ru: {}, en: PHRASES_EN, kk: PHRASES_KK, ko: PHRASES_KO, uk: PHRASES_UK, tr: PHRASES_TR };

export function phrase(locale: Locale, ru: string): string;
export function phrase(locale: Locale, ru: string | null | undefined): string | null | undefined;
export function phrase(locale: Locale, ru: string | null | undefined): string | null | undefined {
  if (ru == null || locale === "ru") return ru;
  return PHRASES[locale][ru] ?? ru;
}
