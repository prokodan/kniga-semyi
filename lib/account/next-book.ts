// И6 (#1709, флаг books_nav, docs/v3/ROD.md §6 «Начать следующую»): когда книгу можно назвать готовой и спросить «Кого запишем
// следующим?». Чистые правила — без базы и браузера; показывает карточку components/account-nav/NextBook.tsx.
import type { StoryStatus } from "@/lib/types";

/**
 * Книга готова: веха «Книга записана» пройдена (lib/book/complete.ts) и ни один рассказ рассказчика больше не в работе — иначе
 * карточка сказала бы «готова», пока глава ещё пишется или не получилась. Из одних пропусков книга не готова.
 */
export function bookReady(
  complete: boolean | undefined,
  stories: readonly { storyteller_id?: string | null; status: StoryStatus }[],
  storytellerId: string | null | undefined,
): boolean {
  if (!complete || !storytellerId) return false;
  const told = stories.filter((s) => (!s.storyteller_id || s.storyteller_id === storytellerId) && s.status !== "skipped");
  return told.length > 0 && told.every((s) => s.status === "ready");
}

/** Книги, где нажали «Позже», — что лежит в хранилище телефона; чужое и битое — пусто. */
export function parseLater(raw: string | null | undefined): string[] {
  try {
    const v = JSON.parse(raw ?? "null") as unknown;
    return Array.isArray(v) ? v.filter((id): id is string => typeof id === "string") : [];
  } catch {
    return [];
  }
}

const MAX = 50;
export const withLater = (list: readonly string[], familyId: string): string[] => [...list.filter((id) => id !== familyId), familyId].slice(-MAX);
