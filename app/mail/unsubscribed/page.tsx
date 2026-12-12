import type { Metadata } from "next";
import Link from "next/link";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Напоминания · Книга семьи", robots: { index: false, follow: false }, referrer: "no-referrer" };

// S4 (#1167): страница после отписки от напоминаний (/api/mail/unsubscribe). Без входа и без данных человека.
export default async function UnsubscribedPage({ searchParams }: { searchParams: Promise<{ err?: string }> }) {
  const err = (await searchParams).err;
  const failed = Boolean(err);
  const expired = err === "expired";
  return (
    <main className="mx-auto flex max-w-xl flex-col gap-4 px-5 py-10" data-testid="mail-unsubscribed">
      <p className="text-sm tracking-widest text-muted uppercase">Книга семьи</p>
      {failed ? (
        <>
          <h1 className="font-serif text-3xl leading-tight">{expired ? "Ссылка устарела" : "Ссылка не сработала"}</h1>
          <p className="text-ink-soft">
            {expired ? "Она действует три месяца с письма." : "Возможно, она повреждена."} Отключить напоминания можно и вручную: войдите в кабинет и выберите
            «Напоминания о книге».
          </p>
        </>
      ) : (
        <>
          <h1 className="font-serif text-3xl leading-tight">Напоминания отключены</h1>
          <p className="text-ink-soft">
            Мы больше не будем напоминать о книге. Письма с кодом входа, чеками и об удалении книги по-прежнему приходят — они нужны для
            безопасности. Передумаете — включите напоминания в кабинете.
          </p>
        </>
      )}
      <Link href="/account" className="min-h-12 rounded-button border border-line bg-paper px-6 py-3 text-center text-ink">
        Открыть кабинет
      </Link>
    </main>
  );
}
