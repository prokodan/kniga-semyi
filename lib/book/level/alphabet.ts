// Л8b (A-15, #1407): алфавит для сортировки — отдельным модулем без словарей пакетов (его берёт и древо, lib/tree/book.ts).
/**
 * Л8b (A-15, #1407): порядок «по алфавиту» — алфавит основного языка книги (Intl.Collator), не всегда русский: у kk буквы
 * і, ұ, ү, ө, ә стоят по казахскому алфавиту. Без языка и для ru — как раньше (localeCompare(…, "ru") — тот же порядок).
 */
export function byAlphabet(lang?: string | null): (a: string, b: string) => number {
  const known = lang === "kk" || lang === "ko" || lang === "en" || lang === "uk" ? lang : "ru";
  return new Intl.Collator(known).compare;
}
