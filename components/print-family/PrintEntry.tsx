// П4 (docs/v3/PRINT.md §11): вход к печатной книге — «Печатная книга, от N ₸». Одна карточка на оплате, на странице книги и в покупках:
// цена печати живёт в одном месте, здесь только «от». Цены нет (печать закрыта) — карточка без цены, экран печати объяснит сам.
import Link from "next/link";
import { cardCls } from "@/components/ui/Card";
import type { T } from "@/lib/i18n/translate";
import { formatKzt } from "@/lib/payments/plans";
import type { PrintKind } from "@/lib/print/types";
import { printBookPath } from "./types";

export type PrintFrom = Record<PrintKind, number | null>;

/** Наименьшая цена из открытых видов; всё закрыто — null. */
export function lowestFrom(from: PrintFrom, kinds: readonly PrintKind[] = ["standard", "full"]): number | null {
  const open = kinds.flatMap((k) => (from[k] === null ? [] : [from[k]]));
  return open.length ? Math.min(...open) : null;
}

export function PrintEntry({ token, from, t, className, noteCls = "text-ink-soft", kind }: { token: string; from: number | null; t: T; className?: string; noteCls?: string; kind?: PrintKind }) {
  return (
    <Link href={printBookPath(token, { kind })} className={className ?? `press flex min-h-14 items-center justify-between gap-3 ${cardCls("paper", "md", "", "border-gold")}`} data-testid="print-entry">
      <span className="flex min-w-0 flex-col">
        <span className="font-semibold">{t("pf.title")}</span>
        <span className={noteCls}>{t("pf.entry.note")}</span>
      </span>
      <span className="shrink-0 text-right">{from === null ? <span className="text-seal">→</span> : <span className="font-semibold whitespace-nowrap">{t("pf.from", { price: formatKzt(from) })}</span>}</span>
    </Link>
  );
}

/** Отдельный фотоальбом — идея на потом (#2171): без цены и без кнопки. */
export function PhotobookLater({ t, className, nameCls = "font-semibold", noteCls = "text-ink-soft" }: { t: T; className: string; nameCls?: string; noteCls?: string }) {
  return (
    <div className={className} data-testid="photobook-later">
      <p className={nameCls}>{t("pf.photobook")}</p>
      <p className={noteCls}>{t("pf.photobook.later")}</p>
    </div>
  );
}
