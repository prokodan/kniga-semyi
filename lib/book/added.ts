// #414 п. 3 (флаг family_review): книгу собрали, потом записали ещё главы — повод нажать «Пересобрать» виден сразу.
// Чистые функции без server-only: страница семьи, страница книги и тесты.

/** Главы книги, записанные после сборки PDF (момент записи главы позже built_at). Нет даты сборки — 0. */
export function countAddedSince(chapters: readonly { created_at: string }[], builtAt: string | null | undefined): number {
  const t = builtAt ? Date.parse(builtAt) : NaN;
  if (!Number.isFinite(t)) return 0;
  return chapters.filter((c) => Date.parse(c.created_at) > t).length;
}

function chaptersAfter(n: number): string {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return "глава";
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return "главы";
  return "глав";
}

/** «Добавлено 2 главы после сборки — пересоберите книгу»; 0 — null (пометки нет). */
export function addedNote(n: number): string | null {
  if (n <= 0) return null;
  const word = chaptersAfter(n);
  return `${word === "глава" ? "Добавлена" : "Добавлено"} ${n} ${word} после сборки — пересоберите книгу`;
}
