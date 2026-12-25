// Ц5 (флаг centers_v1, docs/v3/CENTERS.md §4, §12.2): карточка книги. Сначала — что сейчас с книгой и что можно сделать, потом чья она,
// сколько готово и кому её показывают. Рассказчик не разрешил сотрудникам читать — «Открыть книгу» и «Древо» не рисуются вовсе, а сами
// адреса закрывает lib/authz. Открытие карточки строк в базе не создаёт (§3.5): старая книга без строки — без номера и без чужих блоков.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AskAccess } from "@/components/center/books/AskAccess";
import { bookNumber, Erasing } from "@/components/center/books/BookCard";
import { PlanBlock } from "@/components/center/books/PlanBlock";
import { ShowBlock } from "@/components/center/books/ShowBlock";
import { ExtrasPanel } from "@/components/center/extras/ExtrasPanel";
import { HandoverPanel } from "@/components/center/handover/HandoverPanel";
import { PrintButton } from "@/components/center/print/PrintButton";
import { SecondBookButton } from "@/components/center/second/SecondBookButton";
import { CenterShell } from "@/components/center/Shell";
import type { BookSlotProps } from "@/components/center/slots";
import { StatusChip } from "@/components/center/StatusChip";
import { CV3 } from "@/components/center/v3";
import { familyById } from "@/lib/book/view/load";
import { centerPage } from "@/lib/centers/gate";
import { loadBook, type BookItem } from "@/lib/centers/list";
import { STATUS } from "@/lib/centers/status";
import { getT } from "@/lib/i18n/server";
import { isBookNote, isGoodBookNote } from "../notes";

export const dynamic = "force-dynamic";
// имени в заголовке вкладки нет: он остаётся в истории браузера
export const generateMetadata = async (): Promise<Metadata> => ({ title: (await getT()).t("ce.nav.books"), robots: { index: false, follow: false } });

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const TEXT = "text-body-v3 text-walnut";
const SOFT = "text-body-v3 text-ink-soft";

const whose = (b: BookItem) => (b.status === "closed" ? "closed" : b.status === "family" ? "family" : "center");

export default async function CenterBookPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ r?: string }> }) {
  const entry = await centerPage("org_books");
  const { id } = await params;
  const b = UUID.test(id) ? await loadBook(entry.org.id, id) : null;
  if (!b) notFound();
  const { r } = await searchParams;
  const { t, tp, locale } = await getT();
  const token = b.staffReads ? (await familyById(b.familyId))?.family.access_token : null;
  const slot: BookSlotProps | null = b.row ? { entry, book: b.row, progress: b.progress, hasOwner: b.hasOwner } : null;
  const day = (at: string) => new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", timeZone: entry.org.tz }).format(new Date(at));
  const atCenter = whose(b) === "center";

  return (
    <CenterShell title={b.name ?? bookNumber(b, t)} tab="books" demoToggle={false}>
      <nav>
        <Link href="/center/books" className="inline-flex min-h-12 items-center text-body-v3 text-ink-soft underline-offset-4 hover:underline">
          {t("cb.book.back")}
        </Link>
      </nav>
      {isBookNote(r) ? (
        <p
          role={isGoodBookNote(r) ? "status" : "alert"}
          className={isGoodBookNote(r) ? "rounded-card-v3 border border-line bg-linen px-4 py-3 text-walnut" : CV3.error}
          data-testid="book-note"
          data-note={r}
        >
          {t(`cb.r.${r}`)}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-x-6 gap-y-2" data-testid="book-status" data-status={b.status}>
        <span className={SOFT}>{bookNumber(b, t)}</span>
        {b.eraseOn ? <Erasing on={b.eraseOn} day={day} t={t} /> : <StatusChip status={STATUS.book[b.status]} t={t} />}
        <StatusChip status={STATUS.paid[b.paid]} t={t} />
      </div>

      {slot ? (
        <HandoverPanel {...slot} />
      ) : atCenter && !b.demo && !b.hasOwner && entry.actor.role !== "org_support" ? (
        // Ц6: старая книга АКНЦ без строки — передать можно, строку заведёт само действие (§3.5)
        <Link href={`/center/books/${b.familyId}/handover`} className={`${CV3.btn} self-start`} data-testid="hand-go">
          {t("ch.hand.go")}
        </Link>
      ) : null}
      {b.ask ? <AskAccess book={b} day={day} t={t} /> : null}

      <section className={CV3.card} aria-labelledby="book-read">
        <h2 id="book-read" className={CV3.h2}>
          {t("cb.book.done")}
        </h2>
        <p className={TEXT} data-testid="book-progress">
          {b.progress.stories > 0 ? tp("cb.book.done.text", b.progress.stories, { total: b.progress.total, ready: b.progress.ready }) : t("cb.book.progress.none")}
        </p>
        {token ? (
          <div className="flex flex-wrap gap-3">
            <a href={`/book/${encodeURIComponent(token)}`} className={CV3.btn} data-testid="book-open">
              {t("cb.open.book")}
            </a>
            <Link href={`/center/tree/${b.familyId}`} className={CV3.ghost} data-testid="book-tree">
              {t("cb.open.tree")}
            </Link>
          </div>
        ) : null}
      </section>

      <ShowBlock book={b} t={t} />

      <section className={CV3.card} aria-labelledby="book-whose">
        <h2 id="book-whose" className={CV3.h2}>
          {t("cb.book.whose")}
        </h2>
        <p className={TEXT}>{t(`cb.book.whose.${whose(b)}`)}</p>
        {atCenter ? <PlanBlock book={b} t={t} /> : null}
      </section>

      {slot ? (
        <>
          <PrintButton {...slot} />
          <ExtrasPanel {...slot} />
          <SecondBookButton {...slot} />
        </>
      ) : null}

      {atCenter && !b.demo && !b.hasOwner && entry.actor.role === "org_manager" ? (
        // Ц6 (#1837): рассказчик попросил удалить; что произойдёт и свежий код — на следующем экране
        <Link href={`/center/books/${b.familyId}/erase`} className="inline-flex min-h-12 items-center self-start px-2 text-danger underline underline-offset-4" data-testid="book-erase">
          {t("ch.erase.link")}
        </Link>
      ) : null}
    </CenterShell>
  );
}
