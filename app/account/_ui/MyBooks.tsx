// Р2б (флаг books_nav, docs/v3/ROD.md §6): карточки «Моих книг» — фото и имя рассказчика, название, прогресс «Глава 3 из 5»,
// роль, «Открыть» и настройки книги; внизу — «Начать новую книгу». Данные готовы в lib/account/books.ts: здесь ничего не
// считаем. Скидку пишем, только если новая книга точно с ней выйдет (newBook.discount), — цену решает оплата.
// data-testid те же, что у прежнего вида (app/account/page.tsx).
import Link from "next/link";
import { BookPhoto } from "@/components/account-nav/BookPhoto";
import type { AccountBookProgress, AccountBooks } from "@/lib/account/books";
import type { T } from "@/lib/i18n/translate";
import { getT } from "@/lib/i18n/server";
import { SECOND_BOOK_PCT } from "@/lib/payments/catalog";

const ROLE = { owner: "account.role.owner", editor: "account.role.editor", viewer: "account.role.viewer" } as const;

export interface MyBooksClasses {
  card: string;
  bookName: string;
  meta: string;
  text: string;
  small: string;
  primary: string;
  secondary: string;
  newBook: string;
}

/** Строка прогресса — теми же словами, что на странице книги. */
export function progressText(t: T, p: AccountBookProgress): string {
  if (p.kind === "chapters") return p.done ? t("bn.done", { total: p.total }) : t("ed.hub.chapter", { n: p.number, total: p.total });
  if (p.kind === "free") return t(p.started ? "bn.free.started" : "bn.free.none");
  return `${t("book.chaptersStarted")} ${t("book.chaptersOf", { n: p.started, total: p.total })}`;
}

export async function MyBooks({ data, c }: { data: AccountBooks; c: MyBooksClasses }) {
  const { t } = await getT();
  return (
    <ul className="flex flex-col gap-3" data-testid="account-books" data-view="books-nav">
      {data.books.map((b) => (
        <li key={b.familyId} className={c.card} data-testid="account-book" data-family={b.familyId}>
          <div className="flex items-center gap-4">
            <BookPhoto name={b.storyteller?.name ?? b.name} url={b.storyteller?.photoUrl ?? null} className="size-16 text-3xl" />
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <h2 className={`${c.bookName} break-words`}>{b.storyteller?.name ?? b.name}</h2>
              {b.storyteller && <p className={`${c.text} break-words`}>{b.name}</p>}
              <p className={c.meta} data-testid="account-book-role" data-role={b.role}>
                {t("account.youAre", { role: t(ROLE[b.role]) })}
              </p>
            </div>
          </div>
          {b.progress && (
            <p className={c.text} data-testid="account-book-progress" data-kind={b.progress.kind}>
              {progressText(t, b.progress)}
            </p>
          )}
          {b.token ? (
            <Link href={`/f/${b.token}`} className={c.primary} data-testid="account-book-open">
              {t("account.open")}
            </Link>
          ) : (
            <p className={c.small}>{t("account.openByLink")}</p>
          )}
          <Link href={`/account/books/${b.familyId}`} className={c.secondary} data-testid="account-book-settings">
            {b.role === "owner" ? t("account.settings.owner") : t("account.settings.member")}
          </Link>
        </li>
      ))}
      <li className="flex flex-col gap-2">
        <Link href={data.newBook.href} className={c.newBook} data-testid="account-new-book" data-offer={data.newBook.discount ? "discount" : "none"}>
          {t("bn.new")}
        </Link>
        {data.newBook.discount && (
          <p className={`${c.small} text-center`} data-testid="account-new-book-note">
            {t("book.second.note", { pct: SECOND_BOOK_PCT })}
          </p>
        )}
      </li>
    </ul>
  );
}
