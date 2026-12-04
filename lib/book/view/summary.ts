// U5: короткая сводка модели книги для кабинета центра — строка карточки семьи и итог на главной /center.
// Чистые функции (без базы): считают по тем же разделам, что видит семья в оглавлении (./build.ts).
// Считаем только разделы карты жизни (не «Другие рассказы») и только те, где что-то есть.
import type { BookView } from "./types";

export interface SectionCounts {
  /** Связная глава готова и показывается */
  chapter: number;
  /** Глава сейчас собирается */
  assembling: number;
  /** Раздел идёт рассказами */
  stories: number;
}

export function sectionCounts(view: Pick<BookView, "sections">): SectionCounts {
  const c: SectionCounts = { chapter: 0, assembling: 0, stories: 0 };
  for (const s of view.sections) {
    if (s.block === null || s.status === "none") continue;
    c[s.status] += 1;
  }
  return c;
}

function plural(n: number, one: string, few: string, many: string): string {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
  return many;
}

/** «2 связные главы · 1 собирается · 1 рассказами»; ничего — «глав пока нет». */
export function sectionCountsText(c: SectionCounts): string {
  const parts: string[] = [];
  if (c.chapter) parts.push(`${c.chapter} ${plural(c.chapter, "связная глава", "связные главы", "связных глав")}`);
  if (c.assembling) parts.push(`${c.assembling} собирается`);
  if (c.stories) parts.push(`${c.stories} рассказами`);
  return parts.length ? parts.join(" · ") : "глав пока нет";
}

/** Итог по семьям на модуле — для главной кабинета. */
export function viewsTotals(views: readonly Pick<BookView, "sections">[]): {
  families: number;
  chapter: number;
  assembling: number;
} {
  const all = views.map(sectionCounts);
  return {
    families: views.length,
    chapter: all.reduce((n, c) => n + c.chapter, 0),
    assembling: all.reduce((n, c) => n + c.assembling, 0),
  };
}
