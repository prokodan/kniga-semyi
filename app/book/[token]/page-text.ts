// Л9d (A-11, #1177): тексты страницы сборки PDF, которые раньше собирали функции lib/* по-русски (счёт глав и рассказов,
// «Добавлено … после сборки», «на русском и корейском», «противоречие между главами»), — теперь по языку интерфейса.
// На ru строки те же, что у lib/book/added, lib/pipeline/langs, lib/book/level/conflicts (app/book/[token]/page-text.test.ts).
import type { FactConflict } from "@/lib/book/level/conflicts";
import type { BookLang } from "@/lib/types";
import { secondLang } from "@/lib/pipeline/langs";
import type { T, TP } from "@/lib/i18n/translate";

/** «2 главы (4 рассказа)» — главы-разделы и рассказы в них. */
export function bookCountLine(t: T, tp: TP, sections: number, stories: number): string {
  return stories > 0 ? `${tp("pdf.chapters", sections)} (${tp("pdf.stories", stories)})` : tp("pdf.chapters", sections);
}

/** «Добавлена 1 глава (2 рассказа) после сборки — пересоберите книгу»; нет добавленных — null. */
export function addedLine(t: T, tp: TP, n: number, stories?: number | null): string | null {
  if (n <= 0) return null;
  const count = stories ? bookCountLine(t, tp, n, stories) : tp("pdf.chapters", n);
  return tp("pdf.added", n, { count });
}

/** «на русском и корейском» / «на русском». */
export function langsLine(t: T, langs: readonly BookLang[]): string {
  const second = secondLang(langs);
  return second ? t("pdf.langs.with", { lang: t(`pdf.lang.${second}.prep`) }) : t("pdf.langs.only");
}

/** Название второго языка книги («корейский») — для «… перевод исправленных глав будет готов». */
export function secondLangName(t: T, langs: readonly BookLang[]): string | null {
  const second = secondLang(langs);
  return second ? t(`pdf.lang.${second}.name`) : null;
}

/** ««Бабушка»: в главе «…» — 1930 год, а в главе «…» — 1932». */
export function conflictLine(t: T, c: FactConflict): string {
  const year = c.kind === "year";
  return t("pdf.conflict", { subject: c.subject, a: c.a.chapter, b: c.b.chapter, va: year ? t("pdf.conflict.year", { v: c.a.value }) : c.a.value, vb: c.b.value });
}
