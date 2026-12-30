// П0 (docs/v3/PRINT.md §9): место фото в книге = глава или раздел её версии. Одно место — одно фото в печати. Состав берём из версии
// (content/editions.ts), а не из числа: «Короткая» — 5, «Стандарт» — 8, «Полная» — 10. Чистый модуль.
import { EDITION_PROFILES, FREE_CHAPTER, type Edition } from "@/content/editions";
import { LIFE_BLOCKS } from "@/lib/types";

export interface PhotoSlot {
  id: string;
  /** chapter — глава, section — раздел «Полной» («Внуки спрашивают», «Голоса семьи») */
  kind: "chapter" | "section";
}

/** Книга без версии (создана раньше версий) — восемь глав, как «Стандарт». */
export function photoSlots(edition: Edition | null): readonly PhotoSlot[] {
  if (!edition) return LIFE_BLOCKS.map((id) => ({ id, kind: "chapter" }));
  const p = EDITION_PROFILES[edition];
  return [...p.chapters.map((c): PhotoSlot => ({ id: c.id, kind: "chapter" })), ...p.newChapters.map((id): PhotoSlot => ({ id, kind: "section" }))];
}

export const isPhotoSlot = (edition: Edition | null, id: string): boolean => photoSlots(edition).some((s) => s.id === id);

/**
 * Книгу дополнили до большей версии: объединённая глава «Короткой» становится первой из своих глав («Детство и юность» → «Детство»).
 * Место, которого в новой версии нет, — null: фото остаётся в книге на сайте, но не печатается.
 */
export function slotInEdition(id: string, edition: Edition | null): string | null {
  if (isPhotoSlot(edition, id)) return id;
  for (const p of Object.values(EDITION_PROFILES)) {
    const c = p.chapters.find((x) => x.id === id);
    const to = c?.blocks.find((b) => isPhotoSlot(edition, b));
    if (to) return to;
  }
  // обратно: раздел жизни, который в этой версии — часть объединённой главы
  return edition ? (EDITION_PROFILES[edition].chapters.find((c) => (c.blocks as readonly string[]).includes(id))?.id ?? null) : null;
}

/** До оплаты версии готова только бесплатная глава — и фото одно, к ней. */
export const FREE_SLOT: string = FREE_CHAPTER;
