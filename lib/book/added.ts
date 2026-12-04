// #414 п. 3 (флаг family_review): книгу собрали, потом записали ещё главы — повод нажать «Пересобрать» виден сразу.
// #623 (флаг book_assembler): одна цифра глав везде — глава = раздел книги («Глава 1 · Корни»), как в оглавлении PDF и на
// экране книги после #558; рассказы считаются отдельно: «2 главы (4 рассказа)». Без флага глава = рассказ, как было.
// Чистые функции без server-only: страница семьи, страница книги и тесты.

/** Главы книги, записанные после сборки PDF (момент записи главы позже built_at). Нет даты сборки — 0. */
export function countAddedSince(chapters: readonly { created_at: string }[], builtAt: string | null | undefined): number {
  const t = builtAt ? Date.parse(builtAt) : NaN;
  if (!Number.isFinite(t)) return 0;
  return chapters.filter((c) => Date.parse(c.created_at) > t).length;
}

/**
 * #623: главы-разделы книги — раздел карты жизни с любым числом рассказов считается одной главой, рассказ без раздела —
 * сам себе глава (как группы оглавления PDF и `sections_ready` экрана книги, #558).
 */
export function countSections(stories: readonly { id: string; block?: string | null }[]): number {
  return new Set(stories.map((s) => s.block ?? `story:${s.id}`)).size;
}

/** #623: в скольких главах-разделах есть рассказы, записанные после сборки PDF. Нет даты сборки — 0. */
export function countAddedSections(stories: readonly { id: string; block?: string | null; created_at: string }[], builtAt: string | null | undefined): number {
  const t = builtAt ? Date.parse(builtAt) : NaN;
  if (!Number.isFinite(t)) return 0;
  return countSections(stories.filter((s) => Date.parse(s.created_at) > t));
}

/**
 * #784 (флаг multi_topic): показанные главы разделов, в которых нет своих рассказов, — глава из одних перенесённых кусков
 * (#735). PDF печатает её отдельной главой оглавления, поэтому и экран книги считает её главой. created_at — строки главы.
 */
export function piecesOnlySections<T extends { block: string }>(shown: readonly T[], stories: readonly { block?: string | null }[]): T[] {
  const own = new Set(stories.map((s) => s.block).filter(Boolean));
  return shown.filter((c) => !own.has(c.block));
}

function plural(n: number, one: string, few: string, many: string): string {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
  return many;
}

const chaptersAfter = (n: number) => plural(n, "глава", "главы", "глав");

/** #623: «2 главы (4 рассказа)» — главы-разделы и рассказы в них, как строка «Готово для книги» экрана книги (#558). */
export function bookCountText(sections: number, stories: number): string {
  return `${sections} ${chaptersAfter(sections)}${stories > 0 ? ` (${stories} ${plural(stories, "рассказ", "рассказа", "рассказов")})` : ""}`;
}

/**
 * «Добавлено 2 главы после сборки — пересоберите книгу»; 0 — null (пометки нет).
 * #623: `stories` (флаг book_assembler) — n считает главы-разделы, рядом — сколько в них новых рассказов:
 * «Добавлена 1 глава (2 рассказа) после сборки — пересоберите книгу». Не задано — подпись как раньше.
 */
export function addedNote(n: number, stories?: number | null): string | null {
  if (n <= 0) return null;
  const word = chaptersAfter(n);
  const count = stories ? bookCountText(n, stories) : `${n} ${word}`;
  return `${word === "глава" ? "Добавлена" : "Добавлено"} ${count} после сборки — пересоберите книгу`;
}
