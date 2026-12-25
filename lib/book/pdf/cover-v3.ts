// Д4b (флаг design_v3): строка «Семья <фамилия>» обложки PDF v3 — из данных книги, без догадок.
// Чистые функции — тест lib/book/pdf/v3.test.ts.

const PATRONYMIC = /(вна|вич|ична|ич|кызы|қызы|улы|ұлы|оглы)$/i;

/**
 * Фамилия семьи для обложки:
 * 1) из названия книги «Книга семьи Ким» / «Книга семьи: Ким» / «Семья Ким» — то, что после этих слов;
 * 2) иначе из имени рассказчика в порядке «Фамилия Имя Отчество» («Ким Мария Петровна» → «Ким») — только когда третье
 *    слово похоже на отчество (так имя вписывают в киоске и на старте);
 * 3) иначе null: на обложке остаётся название книги, «Семья …» не выдумываем.
 */
export function coverSurname(title: string, storytellerName: string): string | null {
  const t = title.trim().replace(/\s+/g, " ");
  const m = t.match(/^(?:книга\s+семьи|семья)\s*[:—–-]?\s*(.+)$/i);
  if (m) {
    const rest = m[1]!.trim().replace(/[«»"“”.]/g, "").trim();
    if (rest && rest.split(" ").length <= 3) return rest;
  }
  const words = storytellerName.trim().split(/\s+/);
  if (words.length === 3 && PATRONYMIC.test(words[2]!) && /^\p{Lu}/u.test(words[0]!)) return words[0]!;
  return null;
}

/** «Семья Ким»; фамилии нет — null. */
export function coverFamilyLine(title: string, storytellerName: string): string | null {
  const s = coverSurname(title, storytellerName);
  return s ? `Семья ${s}` : null;
}

/** #1977: кегль строки обложки — пока всегда прежний (правка — следующим коммитом) */
export function coverFontSize(_text: string, base: number, _size: "A5" | "A4" = "A5"): number {
  return base;
}
