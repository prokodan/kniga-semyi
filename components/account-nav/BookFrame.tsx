// Р2б (флаг books_nav, docs/v3/ROD.md §6): «книга, в которой человек сейчас, видна на каждом экране». Полоска
// «Книга: Анна Петровна ▾» — первой строкой экрана, над шапкой; ставит её layout адресов с ссылкой книги (/f, /record,
// /checkout, /consent, /extras, /book), поэтому новый экран книги получает её сам. Рассказ и правка (/chapter/<id>,
// /draft/<id>) ссылку держат в ?token= — там полоску ставит страница (<BookTop>).
// Запись (<RecordBook>) сначала спрашивает «Сейчас записываем: … Верно?», если в этой вкладке открывали другую книгу.
// Флаг выключен, design_v3 выключен, ссылка не подошла — только содержимое: разметка и запросы прежние.
import { Suspense, type ReactNode } from "react";
import { bookNavFamily, currentBook } from "@/lib/account/books";
import { BookSwitch } from "./BookSwitch";
import { RecordGate } from "./RecordGate";

/** Место полоски, пока читается книга: страница не прыгает. */
function BarPlace() {
  return <div aria-hidden className="min-h-14 bg-walnut-deep print:hidden" data-design="v3" />;
}

async function BookBar({ token }: { token: string }) {
  const book = await currentBook(token);
  if (!book) return null;
  const { name, photoUrl } = book.storyteller ?? { name: book.name, photoUrl: null };
  return <BookSwitch familyId={book.familyId} token={token} name={name} photoUrl={photoUrl} />;
}

export async function BookTop({ token }: { token: string }) {
  if (!(await bookNavFamily(token))) return null;
  return (
    <Suspense fallback={<BarPlace />}>
      <BookBar token={token} />
    </Suspense>
  );
}

export function BookFrame({ token, children }: { token: string; children: ReactNode }) {
  return (
    <>
      <BookTop token={token} />
      {children}
    </>
  );
}

/**
 * Экран записи книги: сначала вопрос «Сейчас записываем: … Верно?» (RecordGate). Ставит страница, а не layout: согласие,
 * права и «ссылка не подошла» решаются раньше вопроса, как и сейчас.
 */
export async function RecordBook({ token, children }: { token: string; children: ReactNode }) {
  const book = (await bookNavFamily(token)) ? await currentBook(token) : null;
  if (!book) return children;
  const { name, photoUrl } = book.storyteller ?? { name: book.name, photoUrl: null };
  return (
    <RecordGate familyId={book.familyId} token={token} name={name} photoUrl={photoUrl}>
      {children}
    </RecordGate>
  );
}
