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

/** Ширина обложки под текст: лист минус поля по 44 pt */
const COVER_PAD = 44 * 2;
const SHEET_W = { A5: 419.53, A4: 595.28 } as const;
/** Ширина буквы в долях кегля, с запасом под полужирный: обычная / широкая (ж, м, ш, щ, ы, ю, ф, m, w), строчная / заглавная */
const EM = { v3: { low: 0.54, lowWide: 0.8, up: 0.82, upWide: 1.1 }, serif: { low: 0.68, lowWide: 1, up: 0.86, upWide: 1.16 } } as const;

/**
 * #1977: кегль строки обложки. Слова на обложке не переносятся, поэтому слишком длинная фамилия уходила за край листа.
 * Самое длинное слово помещается — кегль прежний; нет — ровно такой, чтобы поместилось.
 */
export function coverFontSize(text: string, base: number, size: keyof typeof SHEET_W = "A5", font: keyof typeof EM = "v3"): number {
  const em = EM[font];
  const wide = (word: string) =>
    [...word].reduce((sum, c) => {
      if (/[\u1100-\u11ff\u3130-\u318f\uac00-\ud7af]/u.test(c)) return sum + 1;
      const big = /\p{Lu}/u.test(c);
      return sum + (/[жмшщыюфmw]/iu.test(c) ? (big ? em.upWide : em.lowWide) : big ? em.up : em.low);
    }, 0);
  const longest = Math.max(1, ...text.trim().split(/\s+/).map(wide));
  return Math.min(base, Math.floor(((SHEET_W[size] - COVER_PAD) / longest) * 10) / 10);
}
