// Ц8 (флаг centers_v1, docs/v3/CENTERS.md §8.6, §12.2): «Заказать печать» в карточке книги. Видит руководитель; книга готова и ещё у центра.
// Главная кнопка карточки — «Передать семье», поэтому эта — вторая. Заявки, которые уже есть, показываем и после передачи.
import Link from "next/link";
import type { BookSlotProps } from "@/components/center/slots";
import { StatusChip } from "@/components/center/StatusChip";
import { CV3 } from "@/components/center/v3";
import { eraseOn } from "@/lib/centers/erase";
import { printOffer } from "@/lib/centers/invoices";
import { allReady } from "@/lib/centers/print";
import { STATUS } from "@/lib/centers/status";
import { printable, requireCareStore } from "@/lib/db/centers/care";
import { requireMoneyStore } from "@/lib/db/centers/money";
import { getT } from "@/lib/i18n/server";
import { paysText } from "./pays";

const SMALL = "text-body-v3 text-ink-soft";

export async function PrintButton({ entry, book, progress, hasOwner }: BookSlotProps) {
  if (entry.actor.role !== "org_manager" || !book.family_id) return null;
  const [orders, erased] = await Promise.all([requireCareStore().prints(entry.org.id), eraseOn(book.family_id).catch(() => null)]);
  const mine = orders.filter((p) => p.org_book_id === book.id);
  const can = entry.org.status === "active" && printable(book) && !hasOwner && !erased && allReady(progress);
  if (!can && mine.length === 0) return null;
  const free = entry.org.billing === "free";
  // #1905: «уже куплены» — только если печатные есть на балансе; баланс не прочитался — просто «платит центр»
  const left = can && !free ? await requireMoneyStore().balance(entry.org.id).then((b) => b.find((x) => x.unit === "print")?.available ?? 0, () => 0) : 0;
  const offer = can && !free && left === 0 ? await printOffer(entry.org.id, book.id).catch(() => null) : null;
  const { t, tp } = await getT();
  return (
    <section className={CV3.card} aria-labelledby="book-print" data-testid="book-print">
      <h2 id="book-print" className={CV3.h2}>
        {t("ce.nav.print")}
      </h2>
      {mine.length > 0 ? (
        <ul className="flex flex-col gap-2">
          {mine.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 text-walnut">
              {tp("cd.p.copies", p.copies)}
              <StatusChip status={STATUS.print[p.status]} t={t} />
            </li>
          ))}
        </ul>
      ) : null}
      {can ? (
        <>
          <Link href={`/center/print/new?book=${book.id}`} className={`${CV3.ghost} self-start`} data-testid="print-go">
            {t("cd.p.title")}
          </Link>
          <p className={SMALL}>
            {t("cd.p.card")} {paysText(t, { free, left, offer })}
          </p>
        </>
      ) : null}
      {mine.length > 0 && entry.org.status === "active" ? (
        <Link href="/center/print" className="inline-flex min-h-12 items-center self-start text-walnut underline underline-offset-4">
          {t("cd.p.more")}
        </Link>
      ) : null}
    </section>
  );
}
