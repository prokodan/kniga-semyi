// ТР1: регистр и сравнение строк с учётом языка. Турецкий: İ ↔ i и I ↔ ı — `toLowerCase()` без локали превращает
// «İstanbul» в «i̇stanbul» (лишняя точка), а «ISPARTA» — в «isparta» вместо «ısparta». Где язык книги или интерфейса
// может быть tr — регистр и сортировка только через эти функции (или с явной локалью «tr»).
// Чистые функции без server-only: их зовут и сервер, и экраны.

/** Языки, у которых регистр и алфавит отличаются от «общих» правил ICU и важны в книге / интерфейсе. */
const LOCALE_OF: Readonly<Record<string, string>> = { ru: "ru", kk: "kk", ko: "ko", en: "en", uk: "uk", tr: "tr" };

/** Локаль для toLocale*Case / Intl.Collator; неизвестный язык и пусто — русская (как было до ТР1). */
export function caseLocale(lang?: string | null): string {
  return (lang && LOCALE_OF[lang]) || "ru";
}

/** Строчные буквы по правилам языка: lowerIn("ISPARTA", "tr") === "ısparta". */
export const lowerIn = (s: string, lang?: string | null): string => s.toLocaleLowerCase(caseLocale(lang));

/** Прописные буквы по правилам языка: upperIn("istanbul", "tr") === "İSTANBUL". */
export const upperIn = (s: string, lang?: string | null): string => s.toLocaleUpperCase(caseLocale(lang));

/** Первая буква прописная (остальное как есть): capitalIn("ilk", "tr") === "İlk". */
export function capitalIn(s: string, lang?: string | null): string {
  const first = [...s][0];
  return first ? upperIn(first, lang) + s.slice(first.length) : s;
}

const collators = new Map<string, Intl.Collator>();

/** Сравнение по алфавиту языка (Intl.Collator): у tr «ç» после «c», «ı» перед «i». */
export function compareIn(lang?: string | null): (a: string, b: string) => number {
  const loc = caseLocale(lang);
  let c = collators.get(loc);
  if (!c) collators.set(loc, (c = new Intl.Collator(loc)));
  return c.compare;
}

/** Одинаковы ли слова без учёта регистра по правилам языка (tr: «İstanbul» = «istanbul», «ISPARTA» ≠ «isparta»). */
export const sameIn = (a: string, b: string, lang?: string | null): boolean => lowerIn(a, lang) === lowerIn(b, lang);

/**
 * Х2 (#1572): одно ли это слово без учёта регистра, когда язык слов неизвестен или разный (слова семьи из разных языков,
 * сравнение имён): «İsmail» = «ismail» = «ISMAIL». Регистр — по tr (у «İ» нет лишней точки), затем «ı» → «i»: так и
 * турецкое, и английское прописное «I» совпадают со строчным. Кириллицу и хангыль не трогает.
 */
export const foldAny = (s: string): string => s.toLocaleLowerCase("tr").replace(/ı/g, "i");
export const sameAny = (a: string, b: string): boolean => foldAny(a) === foldAny(b);
