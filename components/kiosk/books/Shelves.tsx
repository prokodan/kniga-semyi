"use client";
// К2: «Полки» — ряды полок с обложками книг. Общие у «Показа 2.0» (витрина, без касаний, до двух рядов) и архива
// с читалкой (все книги, прокрутка вверх/вниз, касание обложки открывает книгу). Обложка — Cover (Book.tsx).
import type { CSSProperties, ReactNode, Ref } from "react";
import { Cover, toneOf } from "./Book";
import type { ShelfLayout } from "./geometry";
import type { ShowBook } from "@/components/kiosk/show2/types";

const mix = (token: string, pct: number) => `color-mix(in srgb, var(--color-${token}) ${pct}%, transparent)`;

/** Доска полки: кромка светлее, низ темнее, тень на стену. */
const BOARD: CSSProperties = {
  backgroundImage: `linear-gradient(180deg, ${mix("paper", 35)}, transparent 35%, ${mix("ink", 18)})`,
  boxShadow: `0 10px 18px -8px ${mix("ink", 45)}`,
};

export interface ShelfItem {
  book: ShowBook;
  /** номер книги в общем списке — от него цвет переплёта */
  index: number;
}

export function Shelves({
  rows,
  layout,
  onOpen,
  lifted = null,
  shelfRef,
  className = "",
  children,
  v3 = false,
  openLabel = (name) => `Открыть книгу: ${name}`,
}: {
  rows: readonly (readonly ShelfItem[])[];
  layout: ShelfLayout;
  /** есть — обложки кнопками: касание открывает книгу (el — для раскрытия от её места) */
  onOpen?: (index: number, el: HTMLElement) => void;
  /** id книги, которая сейчас «снята с полки» — её место на полке пустое */
  lifted?: string | null;
  shelfRef?: Ref<HTMLDivElement>;
  className?: string;
  children?: ReactNode;
  /** Д4a (флаг design_v3): доска полки на тёмном орехе — толще и тёмная (макет: тёплое дерево под корешками) */
  v3?: boolean;
  /** Ц4: подпись обложки-кнопки на языке киоска */
  openLabel?: (name: string) => string;
}) {
  const { coverW, coverH, gap } = layout;
  return (
    <div ref={shelfRef} data-shelf className={className}>
      {children}
      {rows.map((row, r) => (
        <div key={r} data-shelf-row className="flex flex-col items-center">
          <div className="flex items-end justify-center px-2" style={{ gap }}>
            {row.map(({ book, index }) => {
              const style: CSSProperties = { width: coverW, height: coverH, visibility: lifted === book.id ? "hidden" : undefined };
              return onOpen ? (
                <button
                  key={book.id}
                  type="button"
                  data-shelf-book={book.id}
                  data-kind={book.kind}
                  data-testid="kiosk-shelf-book"
                  aria-label={openLabel(book.name)}
                  onClick={(e) => onOpen(index, e.currentTarget)}
                  className="press block shrink-0 rounded-r-lg p-0 text-left focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-seal"
                  style={style}
                >
                  <Cover book={book} tone={toneOf(index)} />
                </button>
              ) : (
                <div key={book.id} data-shelf-book={book.id} data-kind={book.kind} className="shrink-0" style={style}>
                  <Cover book={book} tone={toneOf(index)} />
                </div>
              );
            })}
          </div>
          <div aria-hidden className={v3 ? "h-3.5 w-full max-w-6xl rounded-sm bg-on-dark-muted/30" : "h-4 w-full max-w-6xl rounded-sm bg-gold/60"} style={BOARD} />
        </div>
      ))}
    </div>
  );
}

/** Разбить книги на ряды по perRow. skip (Ц4) — книги, которых на полке больше нет; номера остальных не меняются. */
export function toRows(books: readonly ShowBook[], perRow: number, from = 0, count = books.length, skip?: ReadonlySet<string>): ShelfItem[][] {
  const items = books
    .slice(from, from + count)
    .map((book, i) => ({ book, index: from + i }))
    .filter(({ book }) => !skip?.has(book.id));
  const out: ShelfItem[][] = [];
  for (let i = 0; i < items.length; i += Math.max(1, perRow)) out.push(items.slice(i, i + Math.max(1, perRow)));
  return out;
}
