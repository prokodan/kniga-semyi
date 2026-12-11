import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ROLE_LABEL } from "@/lib/auth/roles";
import { accountsOn, requireAccount } from "@/lib/auth/server";
import { memberLinkToken } from "@/lib/db/access";
import { LogoutButton } from "./_ui/LogoutButton";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Кабинет · Книга семьи", robots: { index: false, follow: false }, referrer: "no-referrer" };

// S1б (флаг accounts_v1): кабинет — мои книги и выход. S2d: у каждой книги — «Оплата, архив и удаление» (/account/books/<id>). Почта — только маской.
// Т9 (#1081): «Открыть книгу» — личная ссылка участника (family_tokens вида member: права — роль в книге, убрали из книги —
// ссылка отозвана; выводится из id строки и перца, открытым текстом не хранится). #1079: «Создать ещё книгу» внизу списка —
// /start?from=<личная ссылка книги, где вы владелец>: вторая книга −20 % по существующим правилам (payments_v2, связь плательщика).
type Search = Promise<{ joined?: string }>;

export default async function AccountPage({ searchParams }: { searchParams: Search }) {
  if (!accountsOn()) notFound();
  const me = await requireAccount("/account");
  const sp = await searchParams;
  const [masked, books, bouncedAt] = await Promise.all([
    me.service.maskedEmail(me.accountId),
    me.service.myFamilies(me.accountId),
    me.service.emailBouncedAt(me.accountId).catch(() => null),
  ]);
  const links = await Promise.all(books.map((b) => memberLinkToken(b.family_id, me.accountId).catch(() => null)));
  // #1079: скидка на ещё одну книгу — от книги, где вы владелец (плательщик); список — новыми сверху
  const ownIdx = books.findIndex((b) => b.role === "owner");
  const moreHref = ownIdx >= 0 && links[ownIdx] ? `/start?from=${links[ownIdx]}` : "/start";
  return (
    <main className="mx-auto flex max-w-xl flex-col gap-6 px-5 py-10">
      <header className="flex flex-col gap-2">
        <p className="text-sm tracking-widest text-muted uppercase">Книга семьи</p>
        <h1 className="font-serif text-3xl leading-tight">Мои книги</h1>
        {masked && <p className="text-ink-soft" data-testid="account-email">Вы вошли как {masked}</p>}
      </header>

      {bouncedAt && (
        // Т7а (#1036): почта не принимает письма — тёплое предупреждение и путь к смене адреса
        <Link
          href="/account/security"
          role="alert"
          className="flex min-h-12 flex-col gap-1 rounded-card border border-danger/40 bg-paper-deep p-4 text-ink"
          data-testid="account-email-bounced"
        >
          <b>Почта не принимает наши письма</b>
          <span className="text-ink-soft underline underline-offset-4">Смените адрес в «Безопасности», чтобы получать уведомления о книге</span>
        </Link>
      )}

      {(sp.joined === "1" || sp.joined === "viewer") && (
        <p role="status" className="rounded-card border border-line bg-paper-deep p-4 text-ink" data-testid="account-joined" data-role={sp.joined === "viewer" ? "viewer" : "editor"}>
          {sp.joined === "viewer" ? "Готово: вы читатель книги — она в списке ниже." : "Готово: вы соавтор книги — она в списке ниже."}
        </p>
      )}

      <Link
        href="/account/invite"
        className="min-h-12 rounded-button border border-line bg-paper px-6 py-3 text-center text-ink"
        data-testid="account-invite-code"
      >
        У меня есть код приглашения
      </Link>

      {books.length === 0 ? (
        <section className="flex flex-col gap-3 rounded-card border border-line bg-paper p-5">
          <p className="text-ink">Здесь будут ваши книги.</p>
          <p className="text-ink-soft">
            Чтобы книга появилась в кабинете, откройте её по ссылке из сообщения и нажмите «Сохранить книгу в аккаунт». Или создайте
            новую — с вашей почтой она сразу окажется здесь.
          </p>
          <Link href="/start" className="min-h-12 rounded-button bg-seal px-6 py-4 text-center font-semibold text-paper">
            Создать книгу
          </Link>
        </section>
      ) : (
        <ul className="flex flex-col gap-3" data-testid="account-books">
          {books.map((b, i) => (
            <li key={b.family_id} className="flex flex-col gap-3 rounded-card border border-line bg-paper p-5">
              <div className="flex flex-col gap-1">
                <p className="font-serif text-xl text-ink">{b.name}</p>
                <p className="text-sm text-muted" data-testid="account-book-role" data-role={b.role}>
                  Вы — {ROLE_LABEL[b.role]}
                </p>
              </div>
              {links[i] ? (
                <Link href={`/f/${links[i]}`} className="min-h-12 rounded-button bg-seal px-6 py-4 text-center font-semibold text-paper" data-testid="account-book-open">
                  Открыть книгу
                </Link>
              ) : (
                <p className="text-sm text-ink-soft">Откройте книгу по ссылке из сообщения.</p>
              )}
              {/* S2d: оплата, экспорт, удаление, журнал доступа */}
              <Link
                href={`/account/books/${b.family_id}`}
                className="min-h-12 rounded-button border border-line bg-paper px-6 py-3 text-center text-ink"
                data-testid="account-book-settings"
              >
                {b.role === "owner" ? "Участники, оплата, архив и удаление" : "Участники и книга"}
              </Link>
            </li>
          ))}
          <li>
            {/* #1079: ещё одна книга — вошедший сразу владелец (Ф1); −20 % — по ссылке книги, где вы владелец */}
            <Link href={moreHref} className="flex min-h-12 items-center justify-center rounded-button border border-seal bg-paper px-6 py-4 text-center font-semibold text-seal" data-testid="account-new-book">
              Создать ещё книгу
            </Link>
          </li>
        </ul>
      )}

      <div className="flex flex-col gap-2">
        <Link href="/account/security" className="min-h-12 rounded-button border border-line bg-paper px-6 py-3 text-center text-ink" data-testid="account-security">
          Безопасность: сессии и почта
        </Link>
        <LogoutButton />
        <p className="text-sm text-muted">
          Вход действует 30 дней с последнего визита. Оплачивать, удалять книгу, снимать доступ или передавать её другому может только
          владелец; соавтор записывает, правит, приглашает родных и скачивает архив; читатель читает и слушает.
        </p>
      </div>
    </main>
  );
}
