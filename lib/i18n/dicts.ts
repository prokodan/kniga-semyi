// П3 № 6: словари на СЕРВЕРЕ (страницы, письма, PDF, ручки, тесты, скрипты) — все языки сразу, без ожидания.
// В браузерной сборке вместо этого файла берётся dicts.browser.ts (next.config.ts, turbopack.resolveAlias): туда уходит только
// язык страницы. Поэтому подключать — ТОЛЬКО как "@/lib/i18n/dicts" и только из translate.ts, phrases.ts и client.tsx;
// сами словари (./dict/<язык>) в клиентский код не тянуть. Сторож — one-language.test.ts и scripts/one-language.mjs (после сборки).
import { en } from "./dict/en";
import { PHRASES_EN } from "./dict/en/phrases";
import { kk } from "./dict/kk";
import { PHRASES_KK } from "./dict/kk/phrases";
import { ko } from "./dict/ko";
import { PHRASES_KO } from "./dict/ko/phrases";
import { ru, type Key } from "./dict/ru";
import { tr } from "./dict/tr";
import { PHRASES_TR } from "./dict/tr/phrases";
import { uk } from "./dict/uk";
import { PHRASES_UK } from "./dict/uk/phrases";
import type { Locale } from "./locales";

export type Dict = Partial<Record<Key, string>>;
export type Phrases = Readonly<Record<string, string>>;

const DICTS: Record<Locale, Dict> = { ru, en, kk, ko, uk, tr };
const PHRASES: Record<Locale, Phrases> = { ru: {}, en: PHRASES_EN, kk: PHRASES_KK, ko: PHRASES_KO, uk: PHRASES_UK, tr: PHRASES_TR };

/** Словарь языка; null — в браузере его (ещё) нет, на сервере есть всегда. */
export function dictOf(locale: Locale): Dict | null {
  return DICTS[locale];
}

/** Фразы из данных по русскому тексту (lib/i18n/phrases.ts). */
export function phrasesOf(locale: Locale): Phrases {
  return PHRASES[locale];
}

/** Отрисовке нужен словарь этого языка. На сервере он уже есть; в браузере — подождать загрузки (см. dicts.browser.ts). */
export function needDict(locale: Locale): void {
  void locale;
}
