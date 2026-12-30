// #1932: что показать в «Языки книги» до первой готовой главы — чистая функция без server-only (хаб, экран согласия, тест).
// Раньше список был из трёх пар с русским: у книги «Қазақша | English» не было галочки, а после смены на одну из трёх пар
// вернуться к своей было нельзя.
import { BOOK_LANG_CHOICES, parseBookLangChoice, type BookLangFlags } from "@/lib/pipeline/langs";
import type { BookLang } from "@/lib/types";
import { langOwnName } from "./display";

export interface BookLangRow {
  /** "kk,en" — то же, что понимают /consent/<токен>/langs?to= и PATCH langs */
  id: string;
  /** Подпись; у старых вариантов — русский текст, ключ phrase() */
  label: string;
  /** Пояснение старых вариантов (ключ phrase()); у других пар — нет */
  hint: string | null;
  on: boolean;
}

/** Пара (или один язык) книги своими именами: «Қазақша | English». */
export const pairOwnNames = (langs: readonly BookLang[]): string => langs.map(langOwnName).join(" | ");

/** Нынешняя пара (с галочкой), затем прежние пары семьи и три обычных варианта; без повторов и без языков, которые семье нельзя. */
export function bookLangRows(langs: readonly BookLang[], earlier: readonly (readonly BookLang[])[], flags: BookLangFlags): BookLangRow[] {
  const current = langs.slice(0, 2).join(",");
  const usual = BOOK_LANG_CHOICES.map((c): BookLangRow => ({ id: c.id, label: c.label, hint: c.hint, on: c.id === current }));
  const own = (pair: readonly BookLang[]): BookLangRow => ({ id: pair.join(","), label: pairOwnNames(pair), hint: null, on: pair.join(",") === current });
  const other = [langs.slice(0, 2), ...earlier.map((p) => p.slice(0, 2))]
    .filter((p, i) => p.length > 0 && (i === 0 || parseBookLangChoice(p.join(","), flags) !== null))
    .map(own)
    .filter((r, i, all) => !usual.some((u) => u.id === r.id) && all.findIndex((x) => x.id === r.id) === i);
  return [...other, ...usual];
}
