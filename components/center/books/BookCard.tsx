// Ц5: строка списка «Книги». Чего нет в BookItem, того нет и на экране: имя null — остаётся номер.
import Link from "next/link";
import { CV3 } from "@/components/center/v3";
import { StatusChip } from "@/components/center/StatusChip";
import type { BookItem } from "@/lib/centers/list";
import { STATUS } from "@/lib/centers/status";
import type { T } from "@/lib/i18n/translate";

export const bookNumber = (b: Pick<BookItem, "number">, t: T): string => (b.number ? t("cb.book.no", { n: b.number }) : t("cb.book.old"));
export const bookProgress = (b: Pick<BookItem, "progress">, t: T): string =>
  b.progress.stories > 0 ? t("cb.book.progress", { n: b.progress.stories, total: b.progress.total }) : t("cb.book.progress.none");

/** #1953: удаляемая книга — до какого дня её можно вернуть, вместо обычного статуса */
export function Erasing({ on, day, t }: { on: string; day: (at: string) => string; t: T }) {
  return (
    <span className="text-body-v3 font-semibold text-danger" data-testid="book-erasing">
      {t("ch.erase.on", { date: day(on) })}
    </span>
  );
}

export function BookCard({ book: b, t, day }: { book: BookItem; t: T; day: (at: string) => string }) {
  return (
    <li>
      <Link href={`/center/books/${b.familyId}`} className={`${CV3.card} press hover:bg-linen`} data-testid="book-row" data-status={b.status}>
        <span className="flex flex-col gap-1">
          <span className="text-body-v3 text-ink-soft">
            {b.name ? `${bookNumber(b, t)} · ` : ""}
            {bookProgress(b, t)}
            {b.demo ? ` · ${t("cb.book.demo")}` : ""}
          </span>
          <span className="font-display text-2xl leading-tight font-bold break-words text-walnut">{b.name ?? bookNumber(b, t)}</span>
        </span>
        <span className="flex flex-wrap gap-x-5 gap-y-2">
          {b.eraseOn ? <Erasing on={b.eraseOn} day={day} t={t} /> : <StatusChip status={STATUS.book[b.status]} t={t} />}
          <StatusChip status={STATUS.show[b.show]} t={t} />
        </span>
      </Link>
    </li>
  );
}
