// Ф2 (#1614, флаг book_editions): книга с несколькими рассказчиками. Решение Данила по #1537 (19.12): версия покупается на
// книгу, все рассказчики книги пользуются ею. Книга печатается частями «Рассказывает …» — у каждого рассказчика свои главы
// (по версии книги, тот же профиль), свой «Наказ» и свой пол подписей. Один рассказчик — частей нет, книга как раньше.
// Чистые функции без сервера — общие для PDF (lib/book/pdf/*) и онлайн-книги (lib/book/view/*).
import type { BookLang } from "@/lib/types";

/**
 * Подпись части книги «Рассказывает …» на языке книги. kk / ko / en / uk / tr — Claude, на вычитку носителям (как подписи PDF
 * в ANY_PDF_TEXT): форма без рода и падежа имени — имя стоит как есть («Anlatan: …», «… 님이 들려준 이야기»).
 */
export const NARRATED_BY: Readonly<Record<BookLang, (name: string) => string>> = {
  ru: (n) => `Рассказывает ${n}`,
  kk: (n) => `Әңгімелейтін — ${n}`,
  ko: (n) => `${n} 님이 들려준 이야기`,
  en: (n) => `Told by ${n}`,
  uk: (n) => `Розповідає ${n}`,
  tr: (n) => `Anlatan: ${n}`,
};

/** Подпись части на языке; языка нет в таблице — по-русски. */
export function narratedBy(name: string, lang: BookLang | string = "ru"): string {
  const f = (NARRATED_BY as Readonly<Record<string, (n: string) => string>>)[lang] ?? NARRATED_BY.ru;
  return f(name.trim());
}

/** Имена рассказчиков на обложке: «Анна Ким и Иван Ким» (союз — на языке книги). Один — как есть. */
const AND: Readonly<Record<BookLang, string>> = { ru: " и ", kk: " және ", ko: " · ", en: " and ", uk: " і ", tr: " ve " };

export function narratorNames(names: readonly string[], lang: BookLang | string = "ru"): string {
  const list = names.map((n) => n.trim()).filter(Boolean);
  if (list.length <= 1) return list[0] ?? "";
  const and = (AND as Readonly<Record<string, string>>)[lang] ?? AND.ru;
  return `${list.slice(0, -1).join(", ")}${and}${list.at(-1)}`;
}

/** Рассказчик книги — минимум для разбиения рассказов на части. */
export interface NarratorRef {
  id: string;
}

/**
 * Рассказы части: рассказчик, которому они принадлежат. Первый рассказчик забирает и рассказы без storyteller_id (старые
 * записи до мультирассказчика) — у остальных только свои.
 */
export function storiesOfNarrator<S extends { storyteller_id?: string | null }>(stories: readonly S[], narrators: readonly NarratorRef[], index: number): S[] {
  const id = narrators[index]?.id;
  if (!id) return [];
  if (index === 0) {
    const others = new Set(narrators.slice(1).map((n) => n.id));
    return stories.filter((s) => !s.storyteller_id || !others.has(s.storyteller_id));
  }
  return stories.filter((s) => s.storyteller_id === id);
}

/** Ключ страницы части в карте страниц оглавления и префикс ключей её глав (у первого рассказчика префикса нет). */
export const partKey = (id: string) => `part:${id}`;
export const partPrefix = (index: number, id: string) => (index === 0 ? "" : `${id}:`);

/**
 * Рассказчики книги: первый (на обложке) и другие, у кого есть готовые рассказы в книге (не уточнения), — по порядку
 * добавления. Один — список из одного (книга как раньше).
 */
export function bookNarrators<N extends { id: string; created_at: string }>(
  main: N | null | undefined,
  all: readonly N[],
  stories: readonly { storyteller_id?: string | null; status: string; parent_story_id?: string | null }[],
): N[] {
  if (!main) return [];
  const others = all
    .filter((n) => n.id !== main.id && stories.some((s) => s.storyteller_id === n.id && s.status === "ready" && !s.parent_story_id))
    .sort((a, b) => a.created_at.localeCompare(b.created_at));
  return [main, ...others];
}
