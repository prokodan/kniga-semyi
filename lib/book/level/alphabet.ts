import { compareIn } from "@/lib/i18n/case";

// Л8b (A-15, #1407): алфавит для сортировки — отдельным модулем без словарей пакетов (его берёт и древо, lib/tree/book.ts).
/**
 * Л8b (A-15, #1407): порядок «по алфавиту» — алфавит основного языка книги (Intl.Collator), не всегда русский: у kk буквы
 * і, ұ, ү, ө, ә стоят по казахскому алфавиту. Без языка и для ru — как раньше (localeCompare(…, "ru") — тот же порядок).
 */
// ТР1: + tr (ç, ğ, ı, ö, ş, ü по турецкому алфавиту) — общий помощник lib/i18n/case.ts.
export function byAlphabet(lang?: string | null): (a: string, b: string) => number {
  return compareIn(lang);
}
