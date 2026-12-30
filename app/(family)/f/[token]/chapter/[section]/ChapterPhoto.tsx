// Ф1 (#2166, флаг book_photos_v1): фото на странице главы. Блок появляется, когда в главе есть рассказ: пустую главу фото не заменяет. Читателю
// без права правки — только если фото уже есть. Без флага — ничего. Сбой фото страницу главы не роняет.
import Link from "next/link";
import { BOOK_V3 } from "@/components/book/v3/classes";
import { PhotoBlock } from "@/components/photos/PhotoBlock";
import type { BookView, SectionView } from "@/lib/book/view/types";
import { getT } from "@/lib/i18n/server";
import { bookPhotosView } from "@/lib/photos/page";
import type { PhotoFamily } from "@/lib/photos/server";

export async function ChapterPhoto({ family, token, view, section, canWrite }: { family: PhotoFamily; token: string; view: BookView; section: SectionView; canWrite: boolean }) {
  if (!section.block) return null;
  const book = await bookPhotosView(family, view).catch(() => null);
  const at = book?.slots.find((s) => s.section?.key === section.key);
  if (!book || !at || !(at.photos.length || (canWrite && at.ready))) return null;
  const { t } = await getT();
  return (
    <div className="flex flex-col gap-1">
      <PhotoBlock token={token} slot={at.slot} photos={at.photos} canEdit={canWrite} chapter={section.ru} />
      <Link href={`/f/${token}/chapter/photos`} data-testid="photos-all" className={BOOK_V3.link}>
        {t("ph.all")} · {t("ph.count", { n: book.filled, max: book.slots.length })}
      </Link>
    </div>
  );
}
