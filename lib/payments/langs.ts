// #306 (флаг lang_change): правила смены языков книги — чистые функции без server-only (страница семьи, API, тесты).
// Решение Данила 28.11: до первой готовой (бесплатной) главы языки книги можно сменить — с новым текстом согласия и
// галочкой «Согласен»; после неё базовые языки не меняются — можно только докупить ещё один язык (демо-оплата).
// «Бесплатной главы» как понятия в коде нет — считаем первую готовую главу семьи (основную, не уточнение).
import { language } from "@/lib/i18n/languages";
import { ALL_BOOK_LANGS, BOOK_LANG_CHOICES, bookLangAllowed, type BookLangChoice, type BookLangFlags } from "@/lib/pipeline/langs";
import type { BookLang } from "@/lib/types";
import { LANG_EXTRA_KZT } from "./index";

/** Предупреждение — на выборе языков (/start, «Языки книги») и в согласии. Формулировка Данила (#306). */
export const LANG_LOCK_WARNING = "После бесплатной главы сменить язык книги нельзя — можно только докупить ещё один язык.";

/** Языки, которые можно докупить без book_any_lang: перевод с русского есть для корейского и казахского (как до Л2b-1). */
const ADDABLE: readonly Exclude<BookLang, "ru">[] = ["kk", "ko"];

/** Есть ли у семьи готовая глава (первая готовая = «бесплатная»): после неё базовые языки книги не меняются. */
export function langsLocked(stories: readonly { status: string; parent_story_id?: string | null }[]): boolean {
  return stories.some((s) => s.status === "ready" && !s.parent_story_id);
}

/**
 * Какие языки можно добавить к книге (их ещё нет среди языков книги). Л2b-1 (флаг book_any_lang): любой язык реестра со
 * слоем book ≥ beta, который семье можно (в том числе ru — к книге kk,en), в порядке реестра; право — extra.lang.<код>.
 */
export function addableLangs(langs: readonly BookLang[], flags?: BookLangFlags): BookLang[] {
  if (!flags?.any) return ADDABLE.filter((l) => !langs.includes(l));
  return ALL_BOOK_LANGS.filter((l) => bookLangAllowed(l, flags) && !langs.includes(l));
}

/** Л2b-1: язык можно купить «Добавить язык» (право extra.lang.<код>): язык слоя book реестра, который семье можно. */
export function purchasableLang(lang: string, flags: BookLangFlags): lang is BookLang {
  return bookLangAllowed(lang, flags);
}

/** book_langs после покупки языка: базовая пара не меняется, новый язык — в конец. */
export function withAddedLang(langs: readonly BookLang[], lang: BookLang): BookLang[] {
  return langs.includes(lang) ? [...langs] : [...langs, lang];
}

/** Вариант «Языки книги» по базовой паре (первые два языка) — докупленные сверх неё не влияют на выбор. */
export function baseChoiceOf(langs: readonly BookLang[]): BookLangChoice | null {
  const base = langs.slice(0, 2).join(",");
  return BOOK_LANG_CHOICES.find((c) => c.langs.join(",") === base)?.id ?? null;
}

/** «казахский» / «корейский» / «английский» — для кнопки «Добавить казахский». Название — из реестра языков. */
export function langName(lang: BookLang): string {
  return language(lang).ru;
}

export interface AddLangOffer {
  lang: BookLang;
  label: string;
  priceKzt: number;
}

/**
 * Предложения «Добавить язык» для книги. priceKzt — цена языка из того же источника, что страница оплаты и заказ
 * (langPriceKzt: каталог prices при payments_v2, иначе константа); не задана — константа старого пути (#998).
 */
export function addLangOffers(langs: readonly BookLang[], priceKzt: number = LANG_EXTRA_KZT, flags?: BookLangFlags): AddLangOffer[] {
  return addableLangs(langs, flags).map((lang) => ({ lang, label: `Добавить ${langName(lang)}`, priceKzt }));
}
