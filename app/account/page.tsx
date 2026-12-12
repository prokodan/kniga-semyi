import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { accountsOn, requireAccount } from "@/lib/auth/server";
import { memberLinkToken } from "@/lib/db/access";
import { otherRegionBooks, type RemoteBook } from "@/lib/regions/peer-server";
import { LocaleSwitcher } from "@/components/ui/LocaleSwitcher";
import { getT } from "@/lib/i18n/server";
import { flag } from "@/lib/flags";
import { lifecycleStore } from "@/lib/db/cabinet";
import { setRemindersAction } from "./actions";
import { LogoutButton } from "./_ui/LogoutButton";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: `${t("account.meta.title")} · ${t("brand")}`, robots: { index: false, follow: false }, referrer: "no-referrer" };
}

// S1б (флаг accounts_v1): кабинет — мои книги и выход. S2d: у каждой книги — «Оплата, архив и удаление» (/account/books/<id>). Почта — только маской.
// Т9 (#1081): «Открыть книгу» — личная ссылка участника (family_tokens вида member: права — роль в книге, убрали из книги —
// ссылка отозвана; выводится из id строки и перца, открытым текстом не хранится). #1079: «Создать ещё книгу» внизу списка —
// /start?from=<личная ссылка книги, где вы владелец>: вторая книга −20 % по существующим правилам (payments_v2, связь плательщика).
type Search = Promise<{ joined?: string; reminders?: string; claim?: string }>;

/** S1г: вход через Google прошёл, а книга (кнопка на /start) не привязалась — почему (правило Р8, как у кода). */
// Т14 (#1172): other_region — книга в другом регионе, чем аккаунт (вход через Google / код на хосте региона)
const CLAIM_NOTICE = {
  has_owner: "account.claim.has_owner",
  reserved: "account.claim.reserved",
  no_family: "account.claim.no_family",
  other_region: "account.claim.other_region",
} as const;

/** А6-2: статус книги другого региона — только то, что отдаёт регион (без содержимого). */
const REMOTE_STATUS = {
  active: "account.remote.active",
  moving: "account.remote.moving",
  pending: "account.remote.pending",
} as const satisfies Record<RemoteBook["status"], string>;

const ROLE = { owner: "account.role.owner", editor: "account.role.editor", viewer: "account.role.viewer" } as const;

export default async function AccountPage({ searchParams }: { searchParams: Search }) {
  if (!accountsOn()) notFound();
  const me = await requireAccount("/account");
  const sp = await searchParams;
  const { t } = await getT();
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
        <p className="text-sm tracking-widest text-muted uppercase">{t("brand")}</p>
        <h1 className="font-serif text-3xl leading-tight">{t("account.title")}</h1>
        {masked && <p className="text-ink-soft" data-testid="account-email">{t("account.signedInAs", { email: masked })}</p>}
      </header>

      {bouncedAt && (
        // Т7а (#1036): почта не принимает письма — тёплое предупреждение и путь к смене адреса
        <Link
          href="/account/security"
          role="alert"
          className="flex min-h-12 flex-col gap-1 rounded-card border border-danger/40 bg-paper-deep p-4 text-ink"
          data-testid="account-email-bounced"
        >
          <b>{t("account.bounced.title")}</b>
          <span className="text-ink-soft underline underline-offset-4">{t("account.bounced.text")}</span>
        </Link>
      )}

      {sp.claim && sp.claim in CLAIM_NOTICE && (
        <p role="status" className="rounded-card border border-line bg-paper-deep p-4 text-ink" data-testid="account-claim-notice">
          {t(CLAIM_NOTICE[sp.claim as keyof typeof CLAIM_NOTICE])}
        </p>
      )}

      {(sp.joined === "1" || sp.joined === "viewer") && (
        <p role="status" className="rounded-card border border-line bg-paper-deep p-4 text-ink" data-testid="account-joined" data-role={sp.joined === "viewer" ? "viewer" : "editor"}>
          {sp.joined === "viewer" ? t("account.joined.viewer") : t("account.joined.editor")}
        </p>
      )}

      <Link
        href="/account/invite"
        className="min-h-12 rounded-button border border-line bg-paper px-6 py-3 text-center text-ink"
        data-testid="account-invite-code"
      >
        {t("account.inviteCode")}
      </Link>

      {books.length === 0 ? (
        <section className="flex flex-col gap-3 rounded-card border border-line bg-paper p-5">
          <p className="text-ink">{t("account.empty")}</p>
          <p className="text-ink-soft">
            {t("account.empty.text")}
          </p>
          <Link href="/start" className="min-h-12 rounded-button bg-seal px-6 py-4 text-center font-semibold text-paper">
            {t("account.create")}
          </Link>
        </section>
      ) : (
        <ul className="flex flex-col gap-3" data-testid="account-books">
          {books.map((b, i) => (
            <li key={b.family_id} className="flex flex-col gap-3 rounded-card border border-line bg-paper p-5">
              <div className="flex flex-col gap-1">
                <p className="font-serif text-xl text-ink">{b.name}</p>
                <p className="text-sm text-muted" data-testid="account-book-role" data-role={b.role}>
                  {t("account.youAre", { role: t(ROLE[b.role]) })}
                </p>
              </div>
              {links[i] ? (
                <Link href={`/f/${links[i]}`} className="min-h-12 rounded-button bg-seal px-6 py-4 text-center font-semibold text-paper" data-testid="account-book-open">
                  {t("account.open")}
                </Link>
              ) : (
                <p className="text-sm text-ink-soft">{t("account.openByLink")}</p>
              )}
              {/* S2d: оплата, экспорт, удаление, журнал доступа */}
              <Link
                href={`/account/books/${b.family_id}`}
                className="min-h-12 rounded-button border border-line bg-paper px-6 py-3 text-center text-ink"
                data-testid="account-book-settings"
              >
                {b.role === "owner" ? t("account.settings.owner") : t("account.settings.member")}
              </Link>
            </li>
          ))}
          <li>
            {/* #1079: ещё одна книга — вошедший сразу владелец (Ф1); −20 % — по ссылке книги, где вы владелец */}
            <Link href={moreHref} className="flex min-h-12 items-center justify-center rounded-button border border-seal bg-paper px-6 py-4 text-center font-semibold text-seal" data-testid="account-new-book">
              {t("account.createMore")}
            </Link>
          </li>
        </ul>
      )}

      {remote.length > 0 && (
        <section className="flex flex-col gap-3" aria-labelledby="remote-h" data-testid="account-remote-books">
          <h2 id="remote-h" className="font-serif text-2xl">
            {t("account.remote.title")}
          </h2>
          <p className="text-sm text-ink-soft">{t("account.remote.text")}</p>
          <ul className="flex flex-col gap-3">
            {remote.map((b) => (
              <li key={`${b.region}:${b.id}`} className="flex flex-col gap-2 rounded-card border border-line bg-paper p-5" data-testid="account-remote-book" data-status={b.status}>
                <p className="font-serif text-xl text-ink">{b.name}</p>
                <p className="text-sm text-muted">
                  {t("account.youAre", { role: t(ROLE[b.role]) })} · {t(REMOTE_STATUS[b.status])}
                </p>
                {b.origin ? (
                  <a href={`${b.origin}/login?next=/account`} className="min-h-12 rounded-button border border-line bg-paper px-6 py-3 text-center text-ink">
                    {t("account.remote.login")}
                  </a>
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      )}

      {remindersShown && (
        <section className="flex flex-col gap-3 rounded-card border border-line bg-paper p-5" data-testid="account-reminders">
          <h2 className="font-serif text-xl text-ink">{t("account.reminders.title")}</h2>
          <p className="text-ink-soft">
            {t("account.reminders.lead")}{" "}
            <b>{remindersOff ? t("account.reminders.off") : t("account.reminders.on")}</b>. {t("account.reminders.tail")}
          </p>
          {sp.reminders === "err" && (
            <p role="alert" className="text-danger" data-testid="account-reminders-err">
              {t("account.reminders.err")}
            </p>
          )}
          {(sp.reminders === "off" || sp.reminders === "on") && (
            <p role="status" className="text-ink" data-testid="account-reminders-ok">
              {sp.reminders === "off" ? t("account.reminders.doneOff") : t("account.reminders.doneOn")}
            </p>
          )}
          <form action={setRemindersAction}>
            <input type="hidden" name="off" value={remindersOff ? "0" : "1"} />
            <button type="submit" className="min-h-12 w-full rounded-button border border-line bg-paper px-6 py-3 text-ink" data-testid="account-reminders-toggle">
              {remindersOff ? t("account.reminders.enable") : t("account.reminders.disable")}
            </button>
          </form>
        </section>
      )}

      <div className="flex flex-col gap-2">
        <Link href="/account/security" className="min-h-12 rounded-button border border-line bg-paper px-6 py-3 text-center text-ink" data-testid="account-security">
          {t("account.security")}
        </Link>
        <LogoutButton />
        {/* I1 (флаг i18n_v1): язык интерфейса — и здесь, не только в шапке сайта */}
        <div className="rounded-card border border-line bg-paper px-4 py-2" data-testid="account-locale">
          <LocaleSwitcher wide />
          <p className="pb-2 text-sm text-muted">{t("locale.hint")}</p>
        </div>
        <p className="text-sm text-muted">
          {t("account.rules")}
        </p>
      </div>
    </main>
  );
}
