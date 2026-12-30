"use client";
// #1840: заставка «Обложки книг, которые семьи разрешили показывать» (org_brand.idle = covers). Книги — те же, что в «Показе»; раз в 20 секунд
// экран спрашивает, можно ли их ещё показывать (useAlive). Нечего показать или нет сети — ряда нет, остаётся логотип, как в настройке «логотип».
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Shelves, toRows } from "@/components/kiosk/books/Shelves";
import { showShelf } from "@/components/kiosk/books/geometry";
import type { ShowBook } from "@/components/kiosk/show2/types";
import { CenterMark } from "./parts";
import { useAlive } from "./useAlive";

const NONE: readonly string[] = [];

/** Ряд обложек; children — что показать, пока обложек нет. */
export function IdleCovers({ children }: { children: ReactNode }) {
  const [books, setBooks] = useState<readonly ShowBook[]>([]);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const { ids, offline } = useAlive(NONE, books.length > 0);

  useEffect(() => {
    let gone = false;
    const measure = () => setSize({ w: window.innerWidth, h: window.innerHeight });
    measure();
    window.addEventListener("resize", measure);
    fetch("/api/kiosk/show/covers", { cache: "no-store" })
      .then((r) => (r.ok ? (r.json() as Promise<{ books?: ShowBook[] }>) : null))
      .then((d) => {
        if (!gone && Array.isArray(d?.books)) setBooks(d.books);
      })
      .catch(() => undefined); // нет сети — остаётся логотип
    return () => {
      gone = true;
      window.removeEventListener("resize", measure);
    };
  }, []);

  const shown = useMemo(() => (offline ? [] : books.filter((b) => ids.has(b.id))), [books, ids, offline]);
  if (!shown.length || !size.w) return children;
  const layout = showShelf(size.w, size.h);
  return (
    <div data-testid="idle-covers" className="flex flex-col items-center gap-8">
      <CenterMark />
      <Shelves rows={toRows(shown, layout.perRow).slice(0, 1)} layout={layout} v3 />
    </div>
  );
}
