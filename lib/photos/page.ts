import "server-only";
// Ф1 (#2166, флаг book_photos_v1): что показать на страницах книги семьи — фото одной главы и список всех мест («Фото книги»).
import type { BookView, SectionView } from "@/lib/book/view/types";
import type { LifeBlock } from "@/lib/types";
import { photoView, type PhotoView, type SlotPhotos } from "./rules";
import { photosForBook, photosOnFor, type PhotoFamily } from "./server";
import { photoSlots, slotInEdition } from "./slots";

/** Место в книге для экрана: печатное фото первым, остальные — следом. */
export interface SlotView {
  slot: string;
  photos: PhotoView[];
}

export interface BookPhotosView {
  slots: (SlotView & { kind: "chapter" | "section"; section: SectionView | null; /** Есть что иллюстрировать: глава собрана или в ней уже есть рассказы */ ready: boolean })[];
  /** Сколько глав с фото в печати */
  filled: number;
}

const views = (s: SlotPhotos | undefined): PhotoView[] => (s ? [...(s.print ? [s.print] : []), ...s.others].map((p) => photoView(p)) : []);

const sectionReady = (s: SectionView | null): boolean => Boolean(s && (s.chapter || s.stories.length || s.later.length));

/** null — фото семье не включены. */
export async function bookPhotosView(family: PhotoFamily, view: Pick<BookView, "sections">): Promise<BookPhotosView | null> {
  if (!photosOnFor(family)) return null;
  const { edition, slots } = await photosForBook(family);
  const at = (b: LifeBlock | null) => (b ? slotInEdition(b, edition) : null);
  const list = photoSlots(edition).map((s) => {
    const section = s.kind === "chapter" ? (view.sections.find((x) => at(x.block) === s.id) ?? null) : null;
    return { slot: s.id, kind: s.kind, photos: views(slots.get(s.id)), section, ready: s.kind === "section" || sectionReady(section) };
  });
  return { slots: list, filled: list.filter((s) => s.photos.some((p) => p.inPrint)).length };
}
