// Ц5 (флаг centers_v1, docs/v3/CENTERS.md §4.6, §12.2): «Книги» — номер, имя, прогресс, статус и показ. Ни глав, ни фото, ни голоса здесь
// нет: их нет уже в данных (lib/centers/list.ts). В админский режим вместо имени — номер.
import type { Metadata } from "next";
import Link from "next/link";
import { BookCard } from "@/components/center/books/BookCard";
import { SetupNext } from "@/components/center/setup/SetupNext";
import { CenterShell } from "@/components/center/Shell";
import { CV3 } from "@/components/center/v3";
import { centerPage } from "@/lib/centers/gate";
import { loadBooks, waitsFamily, type BookItem, type BooksPage } from "@/lib/centers/list";
import type { Key } from "@/lib/i18n/dict/ru";
import { getT } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";
export const generateMetadata = async (): Promise<Metadata> => ({ title: (await getT()).t("ce.nav.books"), robots: { index: false, follow: false } });

// #1953: удаляемая книга стоит только в «Все», с датой: в работе, готовой или ждущей семью она не считается
const FILTERS: readonly { id: string; label: Key; has: (b: BookItem) => boolean }[] = [
  { id: "all", label: "cb.books.all", has: () => true },
  { id: "wait", label: "cb.books.wait", has: (b) => !b.eraseOn && b.status === "wait" },
  { id: "work", label: "cb.books.work", has: (b) => !b.eraseOn && b.status === "recording" },
  { id: "ready", label: "cb.books.ready", has: (b) => !b.eraseOn && b.status === "ready" },
  { id: "handover", label: "cb.books.handover", has: (b) => waitsFamily(b) || (!b.eraseOn && b.status === "confirm") },
  { id: "family", label: "cb.books.family", has: (b) => b.status === "family" },
];

export default async function CenterBooksPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { org } = await centerPage("org_books");
  const { t, tp, locale } = await getT();
  const day = (at: string) => new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", timeZone: org.tz }).format(new Date(at));
  const sp = await searchParams;
  const filter = FILTERS.find((f) => f.id === sp.f) ?? FILTERS[0]!;

  let page: BooksPage | null = null;
  try {
    page = await loadBooks(org.id);
  } catch (e) {
    console.error("[center] книги:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
  }
  const items = page?.items ?? [];
  const shown = items.filter(filter.has);

  return (
    <CenterShell title={t("ce.nav.books")} tab="books" demoToggle={false}>
      {!page ? (
        <p role="alert" className={CV3.error}>
          {t("cb.books.err")}
        </p>
      ) : items.length === 0 ? (
        <p className={CV3.empty} data-testid="books-empty">
          {t("cb.books.empty")}
        </p>
      ) : (
        <>
          <nav className={CV3.tabs} aria-label={t("cb.books.filter")}>
            {FILTERS.map((f) => {
              const n = items.filter(f.has).length;
              if (n === 0 && f !== filter && f.id !== "all") return null; // пустых кнопок не показываем: по ним нечего открыть
              return (
                <Link
                  key={f.id}
                  href={f.id === "all" ? "/center/books" : `/center/books?f=${f.id}`}
                  aria-current={f === filter ? "page" : undefined}
                  className={`${CV3.tab} ${f === filter ? CV3.tabOn : CV3.tabOff}`}
                  data-testid={`books-filter-${f.id}`}
                >
                  {t(f.label)} · {n}
                </Link>
              );
            })}
          </nav>
          {shown.length === 0 ? <p className={CV3.empty}>{t("cb.books.empty.filter")}</p> : null}
          <ul className="flex flex-col gap-3" data-testid="books-list">
            {shown.map((b) => (
              <BookCard key={b.familyId} book={b} t={t} day={day} />
            ))}
          </ul>
        </>
      )}
      {page && page.community > 0 ? (
        <p className="text-body-v3 text-ink-soft" data-testid="books-community">
          {tp("cb.books.community", page.community)}
        </p>
      ) : null}
      {page && page.gone.length > 0 ? (
        <section className="flex flex-col gap-3" aria-labelledby="books-gone">
          <h2 id="books-gone" className={CV3.h2}>
            {t("cb.books.gone")}
          </h2>
          <ul className="flex flex-col gap-2 text-body-v3 text-walnut" data-testid="books-gone">
            {page.gone.map((g) => (
              <li key={g.id}>{t(g.paid === "spent" ? "cb.books.gone.paid" : "cb.books.gone.other", { n: g.number })}</li>
            ))}
          </ul>
        </section>
      ) : null}
      <SetupNext on={sp.setup} t={t} />
    </CenterShell>
  );
}
