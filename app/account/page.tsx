import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { accountsOn, requireAccount } from "@/lib/auth/server";
import { memberLinkToken } from "@/lib/db/access";
import { otherRegionBooks, type RemoteBook } from "@/lib/regions/peer-server";
import { LocaleSwitcher } from "@/components/ui/LocaleSwitcher";
import { getT } from "@/lib/i18n/server";
import { flag } from "@/lib/flags";
import { rodForMe } from "@/lib/rod/shown";
import { lifecycleStore } from "@/lib/db/cabinet";
import { setRemindersAction } from "./actions";
import { LogoutButton } from "./_ui/LogoutButton";
import { SupportEmailNotice } from "./_ui/SupportEmailNotice";
import { EntryShellV3 } from "@/app/_ui/EntryShellV3";
import { AccountPageNav } from "@/components/account-nav/AccountPageNav";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { ENTRY_V3 } from "@/app/_ui/entry-v3";
import { designV3 } from "@/lib/flags/preview";
import { accountBooks, booksNavOn } from "@/lib/account/books";
import { MyBooks } from "./_ui/MyBooks";
import { ownBooks } from "@/lib/account/rod-books";
import { familyTreeBooks } from "@/lib/account/family-tree";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: `${t("account.meta.title")} · ${t("brand")}`, robots: { index: false, follow: false }, referrer: "same-origin" };
}

// S1б (флаг accounts_v1): кабинет — мои книги и выход. S2d: у каждой книги — «Оплата, архив и удаление» (/account/books/<id>). Почта — только маской.
// Т9 (#1081): «Открыть книгу» — личная ссылка участника (family_tokens вида member: права — роль в книге, убрали из книги —
// ссылка отозвана; выводится из id строки и перца, открытым текстом не хранится). #1079: «Создать ещё книгу» внизу списка —
// /start?from=<личная ссылка книги, где вы владелец>: вторая книга −20 % по существующим правилам (payments_v2, связь плательщика).
type Search = Promise<{ joined?: string; reminders?: string; claim?: string; sem?: string }>;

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

// Д2d (флаг design_v3): классы кабинета — прежние (без флага) или v3 (app/_ui/entry-v3.ts). Книги, роли, приглашение, выход и
// data-testid те же; в v3 «Безопасность» и «Выйти» — отдельной группой под чертой, внизу.
const LEGACY = {
  bounced: "flex min-h-12 flex-col gap-1 rounded-card border border-danger/40 bg-paper-deep p-4 text-ink",
  bouncedLink: "text-ink-soft underline underline-offset-4",
  note: "rounded-card border border-line bg-paper-deep p-4 text-ink",
  secondary: "min-h-12 rounded-button border border-line bg-paper px-6 py-3 text-center text-ink",
  card: "flex flex-col gap-3 rounded-card border border-line bg-paper p-5",
  text: "text-ink",
  soft: "text-ink-soft",
  primary: "min-h-12 rounded-button bg-seal px-6 py-4 text-center font-semibold text-paper",
  bookName: "font-serif text-xl text-ink",
  meta: "text-sm text-muted",
  small: "text-sm text-ink-soft",
  newBook: "flex min-h-12 items-center justify-center rounded-button border border-seal bg-paper px-6 py-4 text-center font-semibold text-seal",
  h2: "font-serif text-2xl",
  remoteCard: "flex flex-col gap-2 rounded-card border border-line bg-paper p-5",
  cardTitle: "font-serif text-xl text-ink",
  err: "text-danger",
  toggle: "min-h-12 w-full rounded-button border border-line bg-paper px-6 py-3 text-ink",
  footer: "flex flex-col gap-2",
  locale: "rounded-card border border-line bg-paper px-4 py-2",
  localeHint: "pb-2 text-sm text-muted",
  rules: "text-sm text-muted",
};
const V3: typeof LEGACY = {
  bounced: "flex min-h-12 flex-col gap-1 rounded-card-v3 border-v3 border-danger/60 bg-paper p-4 text-walnut",
  bouncedLink: "text-ink-soft underline underline-offset-4",
  note: ENTRY_V3.note,
  secondary: ENTRY_V3.secondary,
  card: ENTRY_V3.card,
  text: ENTRY_V3.text,
  soft: ENTRY_V3.soft,
  primary: ENTRY_V3.primary,
  bookName: "font-display text-3xl font-bold text-walnut",
  meta: ENTRY_V3.hint,
  small: "text-body-v3 text-ink-soft",
  newBook: "press flex min-h-14 items-center justify-center rounded-button border-v3 border-copper bg-paper px-6 py-3 text-center text-lg font-semibold text-copper",
  h2: ENTRY_V3.h2,
  remoteCard: ENTRY_V3.card,
  cardTitle: ENTRY_V3.h3,
  err: "text-danger",
  toggle: ENTRY_V3.secondary,
  footer: "mt-4 flex flex-col gap-3 border-t border-line pt-8",
  locale: "rounded-card-v3 border border-line bg-linen px-4 py-2",
  localeHint: `pb-2 ${ENTRY_V3.hint}`,
  rules: ENTRY_V3.hint,
};

export default async function AccountPage({ searchParams }: { searchParams: Search }) {
  if (!accountsOn()) notFound();
  const me = await requireAccount("/account");
  const sp = await searchParams;
  const { t } = await getT();
  // Р2б (флаг books_nav): книги, прогресс и «Начать новую книгу» — готовым ответом lib/account/books.ts; без флага — как было
  const booksNav = booksNavOn();
  const [masked, mine, books, bouncedAt, elsewhere] = await Promise.all([
    me.service.maskedEmail(me.accountId),
    accountBooks(me),
    booksNav ? [] : me.service.myFamilies(me.accountId),
    me.service.emailBouncedAt(me.accountId).catch(() => null),
    // А6-2 (#1114 п. 1, флаг regions_v1): книги этой почты в других регионах — подписанным запросом, без содержимого
    booksNav
      ? []
      : me.service
          .emailHmacOf(me.accountId)
          .then((h) => (h ? otherRegionBooks(h) : []))
          .catch((): RemoteBook[] => []),
  ]);
  const remote = mine?.elsewhere ?? elsewhere;
  const links = await Promise.all(books.map((b) => memberLinkToken(b.family_id, me.accountId).catch(() => null)));
  // А-шапка (#1663, флаг account_nav): «Покупки» и «Настройки» — свои страницы; напоминания переехали в «Настройки»
  const nav = flag("account_nav");
  // S4 (#1167, флаг mail_lifecycle): отписка от напоминаний о книге
  const remindersShown = flag("mail_lifecycle") && !nav;
  const remindersOff = remindersShown ? await (lifecycleStore()?.remindersOff(me.accountId) ?? Promise.resolve(false)).catch(() => false) : false;
  // #1079: скидка на ещё одну книгу — от книги, где вы владелец (плательщик); список — новыми сверху
  const ownIdx = books.findIndex((b) => b.role === "owner");
  const moreHref = ownIdx >= 0 && links[ownIdx] ? `/start?from=${links[ownIdx]}` : "/start";
  // Р3в (флаг family_tree): «Как связаны книги» — когда своих книг две и больше
  // Р5в (rod_v1): «Ваш Род: позвать родню» — у владельца хотя бы одной книги
  const rodShown = (await rodForMe()) && (await ownBooks(me).catch(() => [])).length > 0;
  const linksShown = (await familyTreeBooks(me).catch(() => [])).length > 1;
  const v3 = await designV3();
  const c = v3 ? V3 : LEGACY;
  const body = (
    <>
      <SupportEmailNotice accountId={me.accountId} back="account" done={sp.sem} />

      {bouncedAt && (
        // Т7а (#1036): почта не принимает письма — тёплое предупреждение и путь к смене адреса
        <Link
          href="/account/security"
          role="alert"
          className={c.bounced}
          data-testid="account-email-bounced"
        >
          <b>{t("account.bounced.title")}</b>
          <span className={c.bouncedLink}>{t("account.bounced.text")}</span>
        </Link>
      )}

      {sp.claim && sp.claim in CLAIM_NOTICE && (
        <p role="status" className={c.note} data-testid="account-claim-notice">
          {t(CLAIM_NOTICE[sp.claim as keyof typeof CLAIM_NOTICE])}
        </p>
      )}

      {(sp.joined === "1" || sp.joined === "viewer") && (
        <p role="status" className={c.note} data-testid="account-joined" data-role={sp.joined === "viewer" ? "viewer" : "editor"}>
          {sp.joined === "viewer" ? t("account.joined.viewer") : t("account.joined.editor")}
        </p>
      )}

      <Link
        href="/account/invite"
        className={c.secondary}
        data-testid="account-invite-code"
      >
        {t("account.inviteCode")}
      </Link>

      {mine && mine.books.length > 0 ? (
        <MyBooks data={mine} c={c} />
      ) : books.length === 0 ? (
        <section className={c.card}>
          <p className={c.text}>{t("account.empty")}</p>
          <p className={c.soft}>
            {t("account.empty.text")}
          </p>
          <Link href="/start" className={c.primary}>
            {t("account.create")}
          </Link>
        </section>
      ) : (
        <ul className="flex flex-col gap-3" data-testid="account-books">
          {books.map((b, i) => (
            <li key={b.family_id} className={c.card}>
              <div className="flex flex-col gap-1">
                <p className={c.bookName}>{b.name}</p>
                <p className={c.meta} data-testid="account-book-role" data-role={b.role}>
                  {t("account.youAre", { role: t(ROLE[b.role]) })}
                </p>
              </div>
              {links[i] ? (
                <Link href={`/f/${links[i]}`} className={c.primary} data-testid="account-book-open">
                  {t("account.open")}
                </Link>
              ) : (
                <p className={c.small}>{t("account.openByLink")}</p>
              )}
              {/* S2d: оплата, экспорт, удаление, журнал доступа */}
              <Link
                href={`/account/books/${b.family_id}`}
                className={c.secondary}
                data-testid="account-book-settings"
              >
                {b.role === "owner" ? t("account.settings.owner") : t("account.settings.member")}
              </Link>
            </li>
          ))}
          <li>
            {/* #1079: ещё одна книга — вошедший сразу владелец (Ф1); −20 % — по ссылке книги, где вы владелец */}
            <Link href={moreHref} className={c.newBook} data-testid="account-new-book">
              {t("account.createMore")}
            </Link>
          </li>
        </ul>
      )}

      {linksShown && (
        <Link href="/account/links" className={c.secondary} data-testid="account-links-link">
          {t("fl.link")}
        </Link>
      )}

      {rodShown && (
        <Link href="/account/rod" className={c.secondary} data-testid="account-rod-link">
          {t("rod.link")}
        </Link>
      )}

      {remote.length > 0 && (
        <section className="flex flex-col gap-3" aria-labelledby="remote-h" data-testid="account-remote-books">
          <h2 id="remote-h" className={c.h2}>
            {t("account.remote.title")}
          </h2>
          <p className={c.small}>{t("account.remote.text")}</p>
          <ul className="flex flex-col gap-3">
            {remote.map((b) => (
              <li key={`${b.region}:${b.id}`} className={c.remoteCard} data-testid="account-remote-book" data-status={b.status}>
                <p className={c.bookName}>{b.name}</p>
                <p className={c.meta}>
                  {t("account.youAre", { role: t(ROLE[b.role]) })} · {t(REMOTE_STATUS[b.status])}
                </p>
                {b.origin ? (
                  <a href={`${b.origin}/login?next=/account`} className={c.secondary}>
                    {t("account.remote.login")}
                  </a>
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      )}

      {remindersShown && (
        <section className={c.card} data-testid="account-reminders">
          <h2 className={c.cardTitle}>{t("account.reminders.title")}</h2>
          <p className={c.soft}>
            {t("account.reminders.lead")}{" "}
            <b>{remindersOff ? t("account.reminders.off") : t("account.reminders.on")}</b>. {t("account.reminders.tail")}
          </p>
          {sp.reminders === "err" && (
            <p role="alert" className={c.err} data-testid="account-reminders-err">
              {t("account.reminders.err")}
            </p>
          )}
          {(sp.reminders === "off" || sp.reminders === "on") && (
            <p role="status" className={c.text} data-testid="account-reminders-ok">
              {sp.reminders === "off" ? t("account.reminders.doneOff") : t("account.reminders.doneOn")}
            </p>
          )}
          <ActionForm action={setRemindersAction}>
            <input type="hidden" name="off" value={remindersOff ? "0" : "1"} />
            <SubmitButton busy="save" className={c.toggle} data-testid="account-reminders-toggle">
              {remindersOff ? t("account.reminders.enable") : t("account.reminders.disable")}
            </SubmitButton>
          </ActionForm>
        </section>
      )}

      <div className={c.footer}>
        {nav && (
          <>
            <Link href="/account/orders" className={c.secondary} data-testid="account-orders-link">
              {t("an.menu.orders")}
            </Link>
            <Link href="/account/settings" className={c.secondary} data-testid="account-settings-link">
              {t("an.menu.settings")}
            </Link>
          </>
        )}
        <Link href="/account/security" className={c.secondary} data-testid="account-security">
          {t("account.security")}
        </Link>
        <LogoutButton />
        {/* I1 (флаг i18n_v1): язык интерфейса — и здесь, не только в шапке сайта */}
        <div className={c.locale} data-testid="account-locale">
          <LocaleSwitcher wide />
          <p className={c.localeHint}>{t("locale.hint")}</p>
        </div>
        <p className={c.rules}>
          {t("account.rules")}
        </p>
      </div>
    </>
  );
  if (v3) {
    return (
      <EntryShellV3
        eyebrow={t("brand")}
        title={t("account.title")}
        locale={false}
        aside={<AccountPageNav next="/account" />}
        hero={masked && <p className={ENTRY_V3.lead} data-testid="account-email">{t("account.signedInAs", { email: masked })}</p>}
      >
        {body}
      </EntryShellV3>
    );
  }
  return (
    <main className="mx-auto flex max-w-xl flex-col gap-6 px-5 py-10">
      <header className="flex flex-col gap-2">
        <p className="text-sm tracking-widest text-muted uppercase">{t("brand")}</p>
        <h1 className="font-serif text-3xl leading-tight">{t("account.title")}</h1>
        {masked && <p className="text-ink-soft" data-testid="account-email">{t("account.signedInAs", { email: masked })}</p>}
      </header>
      {body}
    </main>
  );
}
