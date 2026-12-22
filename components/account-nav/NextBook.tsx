"use client";
// И6 (#1709, флаг books_nav, docs/v3/ROD.md §6 «Начать следующую»): на странице готовой книги — «Книга готова: Анна Петровна. Кого
// запишем следующим?» с кнопками «Записать ещё одного родного» и «Позже». Когда показывать — lib/account/next-book.ts; кому обещать
// скидку — lib/payments/second-book.ts (тот же счёт, что у цены): строка приходит готовой, без неё о скидке ни слова.
// «Позже» прячет карточку на этом телефоне (localStorage, внутри только id книги); вместо неё внизу страницы возвращается прежняя
// плитка «Записать книгу для ещё одного родственника» (<UnlessNextBook>) — начать следующую можно в любой день.
import Link from "next/link";
import { useId, useSyncExternalStore, type ReactNode } from "react";
import { BOOK_V3 } from "@/components/book/v3/classes";
import { parseLater, withLater } from "@/lib/account/next-book";
import { useT } from "@/lib/i18n/client";

const KEY = "ks:next-later";
let memory: string | null = null; // хранилище закрыто (приватный режим) — помним до перезагрузки
const subs = new Set<() => void>();

function read(): string[] {
  try {
    return parseLater(localStorage.getItem(KEY) ?? memory);
  } catch {
    return parseLater(memory);
  }
}

function putOff(familyId: string): void {
  memory = JSON.stringify(withLater(read(), familyId));
  try {
    localStorage.setItem(KEY, memory);
  } catch {
    /* остаётся в памяти */
  }
  subs.forEach((f) => f());
}

const subscribe = (f: () => void) => {
  subs.add(f);
  return () => void subs.delete(f);
};
/** Спрашиваем ли сейчас. На сервере «Позже» не видно — до первой отрисовки в браузере карточки нет, плитка внизу есть. */
const useAsking = (familyId: string) =>
  useSyncExternalStore(
    subscribe,
    () => !read().includes(familyId),
    () => false,
  );

interface NextBookProps {
  familyId: string;
  /** Рассказчик готовой книги */
  name: string;
  /** /start — с плательщиком (?from=…), когда право «pay» есть */
  href: string;
  /** null — скидки этот человек не получит: не обещаем */
  discountPct: number | null;
}

export function NextBook(props: NextBookProps) {
  return useAsking(props.familyId) ? <NextBookCard {...props} /> : null;
}

export function NextBookCard({ familyId, name, href, discountPct }: NextBookProps) {
  const { t } = useT();
  const title = useId();
  return (
    <section aria-labelledby={title} className={BOOK_V3.card} data-testid="next-book" data-offer={discountPct === null ? "none" : "discount"}>
      <h2 id={title} className={`${BOOK_V3.h2} break-words`}>
        {t("bn.next.title", { name })}
      </h2>
      {discountPct !== null && <p className={BOOK_V3.soft}>{t("book.second.note", { pct: discountPct })}</p>}
      <Link href={href} className={BOOK_V3.primary} data-testid="next-book-start">
        {t("bn.next.start")}
      </Link>
      <button type="button" className={BOOK_V3.secondary} onClick={() => putOff(familyId)} data-testid="next-book-later">
        {t("bn.next.later")}
      </button>
    </section>
  );
}

/** Плитка внизу страницы — когда карточки нет: два одинаковых предложения на одном экране не нужны. */
export function UnlessNextBook({ familyId, children }: { familyId: string; children: ReactNode }) {
  return useAsking(familyId) ? null : children;
}
