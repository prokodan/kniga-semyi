import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ROLE_LABEL } from "@/lib/auth/roles";
import { accountsOn, requireAccount } from "@/lib/auth/server";
import { memberLinkToken } from "@/lib/db/access";
import { otherRegionBooks, type RemoteBook } from "@/lib/regions/peer-server";
import { flag } from "@/lib/flags";
import { lifecycleStore } from "@/lib/db/cabinet";
import { setRemindersAction } from "./actions";
import { LogoutButton } from "./_ui/LogoutButton";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Кабинет · Книга семьи", robots: { index: false, follow: false }, referrer: "no-referrer" };

// S1б (флаг accounts_v1): кабинет — мои книги и выход. S2d: у каждой книги — «Оплата, архив и удаление» (/account/books/<id>). Почта — только маской.
// Т9 (#1081): «Открыть книгу» — личная ссылка участника (family_tokens вида member: права — роль в книге, убрали из книги —
// ссылка отозвана; выводится из id строки и перца, открытым текстом не хранится). #1079: «Создать ещё книгу» внизу списка —
// /start?from=<личная ссылка книги, где вы владелец>: вторая книга −20 % по существующим правилам (payments_v2, связь плательщика).
type Search = Promise<{ joined?: string; reminders?: string; claim?: string }>;

/** S1г: вход через Google прошёл, а книга (кнопка на /start) не привязалась — почему (правило Р8, как у кода). */
const CLAIM_NOTICE: Record<string, string> = {
  has_owner: "Вы вошли, но у этой книги уже есть владелец — попросите его пригласить вас.",
  reserved: "Вы вошли, но владельцем этой книги может стать только адрес, указанный при её создании, или тот, кто её оплатил.",
  no_family: "Вы вошли, но книга не найдена. Откройте её по ссылке из сообщения.",
};

/** А6-2: статус книги другого региона — только то, что отдаёт регион (без содержимого). */
const REMOTE_STATUS: Record<RemoteBook["status"], string> = {
  active: "книга работает",
  moving: "книга переезжает — запись откроется через 5–15 минут",
  pending: "книга переехала — подтвердите вход кодом в её регионе, и она появится в списке",
};

export default async function AccountPage({ searchParams }: { searchParams: Search }) {
  if (!accountsOn()) notFound();
  const me = await requireAccount("/account");
  const sp = await searchParams;
  const [masked, books, bouncedAt, remote] = await Promise.all([
    me.service.maskedEmail(me.accountId),
    me.service.myFamilies(me.accountId),
    me.service.emailBouncedAt(me.accountId).catch(() => null),
    // А6-2 (#1114 п. 1, флаг regions_v1): книги этой почты в других регионах — подписанным запросом, без содержимого
    me.service
      .emailHmacOf(me.accountId)
      .then((h) => (h ? otherRegionBooks(h) : []))
      .catch((): RemoteBook[] => []),
  ]);
  const links = await Promise.all(books.map((b) => memberLinkToken(b.family_id, me.accountId).catch(() => null)));
  // S4 (#1167, флаг mail_lifecycle): отписка от напоминаний о книге
  const remindersShown = flag("mail_lifecycle");
  const remindersOff = remindersShown ? await (lifecycleStore()?.remindersOff(me.accountId) ?? Promise.resolve(false)).catch(() => false) : false;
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

      {sp.claim && CLAIM_NOTICE[sp.claim] && (
        <p role="status" className="rounded-card border border-line bg-paper-deep p-4 text-ink" data-testid="account-claim-notice">
          {CLAIM_NOTICE[sp.claim]}
        </p>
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

      {remote.length > 0 && (
        <section className="flex flex-col gap-3" aria-labelledby="remote-h" data-testid="account-remote-books">
          <h2 id="remote-h" className="font-serif text-2xl">
            Книги в других регионах хранения
          </h2>
          <p className="text-sm text-ink-soft">Эти книги хранятся в другой стране. Чтобы открыть, войдите на сайте их региона той же почтой.</p>
          <ul className="flex flex-col gap-3">
            {remote.map((b) => (
              <li key={`${b.region}:${b.id}`} className="flex flex-col gap-2 rounded-card border border-line bg-paper p-5" data-testid="account-remote-book" data-status={b.status}>
                <p className="font-serif text-xl text-ink">{b.name}</p>
                <p className="text-sm text-muted">
                  Вы — {ROLE_LABEL[b.role]} · {REMOTE_STATUS[b.status]}
                </p>
                {b.origin ? (
                  <a href={`${b.origin}/login?next=/account`} className="min-h-12 rounded-button border border-line bg-paper px-6 py-3 text-center text-ink">
                    Войти в регионе книги
                  </a>
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      )}

      {remindersShown && (
        <section className="flex flex-col gap-3 rounded-card border border-line bg-paper p-5" data-testid="account-reminders">
          <h2 className="font-serif text-xl text-ink">Напоминания о книге</h2>
          <p className="text-ink-soft">
            Иногда мы напоминаем вернуться к книге: когда давно не было новых рассказов и когда готова глава «Корни». Сейчас напоминания{" "}
            <b>{remindersOff ? "отключены" : "включены"}</b>. Коды входа, чеки и письма об удалении книги приходят всегда.
          </p>
          {sp.reminders === "err" && (
            <p role="alert" className="text-danger" data-testid="account-reminders-err">
              Не получилось сохранить. Попробуйте ещё раз через минуту.
            </p>
          )}
          {(sp.reminders === "off" || sp.reminders === "on") && (
            <p role="status" className="text-ink" data-testid="account-reminders-ok">
              {sp.reminders === "off" ? "Готово: напоминания отключены." : "Готово: напоминания включены."}
            </p>
          )}
          <form action={setRemindersAction}>
            <input type="hidden" name="off" value={remindersOff ? "0" : "1"} />
            <button type="submit" className="min-h-12 w-full rounded-button border border-line bg-paper px-6 py-3 text-ink" data-testid="account-reminders-toggle">
              {remindersOff ? "Включить напоминания" : "Отключить напоминания"}
            </button>
          </form>
        </section>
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
