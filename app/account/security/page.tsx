import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { accountsOn, requireAccount } from "@/lib/auth/server";
import { deviceText, sessionLine } from "../_lib/sessions";
import { ChangeEmailForm } from "./_ui/ChangeEmailForm";
import { LogoutAllButton } from "./_ui/LogoutAllButton";
import { SessionButton } from "./_ui/SessionButton";
import { SupportEmailNotice } from "../_ui/SupportEmailNotice";
import { EntryShellV3 } from "@/app/_ui/EntryShellV3";
import { AccountPageNav } from "@/components/account-nav/AccountPageNav";
import { ENTRY_V3 } from "@/app/_ui/entry-v3";
import { designV3 } from "@/lib/flags/preview";
import { getT } from "@/lib/i18n/server";
import { SUPPORT_EMAIL } from "@/lib/mail/layout";
import { supportEmailOn } from "@/lib/staff/email-change-server";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("acc.sec.meta"), robots: { index: false, follow: false }, referrer: "same-origin" };
}

// S1в (#978, флаг accounts_v1): безопасность аккаунта — «Мои сессии» (устройства, выйти на одном или везде), смена почты (код на
// прежний и на новый адрес) и подсказка про опасные действия (удаление и экспорт книги — только владелец и код не старше 10 минут).
// Почта — только маской; IP и полного User-Agent в базе нет.
// Д2d (флаг design_v3): вид v3 — каркас EntryShellV3; «Выйти везде» и «Опасные действия» — в рамке danger. Действия те же.
const LEGACY = {
  bounced: "flex flex-col gap-2 rounded-card border border-danger/40 bg-paper-deep p-5",
  bouncedTitle: "font-serif text-xl text-ink",
  text: "text-ink",
  h2: "font-serif text-2xl",
  soft: "text-ink-soft",
  card: "flex flex-col gap-3 rounded-card border border-line bg-paper p-5",
  device: "font-serif text-xl text-ink",
  here: "ml-2 rounded-button bg-paper-deep px-2 py-1 font-sans text-sm text-ink-soft",
  meta: "text-sm text-muted",
  small: "text-sm text-ink-soft",
  danger: "flex flex-col gap-2 rounded-card border border-line bg-paper-deep p-5",
  dangerTitle: "font-serif text-2xl",
};
const V3: typeof LEGACY = {
  bounced: "flex flex-col gap-2 rounded-card-v3 border-v3 border-danger/60 bg-paper p-5",
  bouncedTitle: ENTRY_V3.dangerTitle,
  text: ENTRY_V3.text,
  h2: ENTRY_V3.h2,
  soft: ENTRY_V3.soft,
  card: ENTRY_V3.card,
  device: ENTRY_V3.h3,
  here: "ml-2 inline-block rounded-button bg-linen px-3 py-1 align-middle font-sans text-body-v3 font-normal text-ink-soft",
  meta: ENTRY_V3.hint,
  small: "text-body-v3 text-ink-soft",
  danger: ENTRY_V3.dangerZone,
  dangerTitle: ENTRY_V3.dangerTitle,
};
export default async function SecurityPage({ searchParams }: { searchParams: Promise<{ sem?: string }> }) {
  if (!accountsOn()) notFound();
  const me = await requireAccount("/account/security");
  const [masked, sessions, bouncedAt] = await Promise.all([
    me.service.maskedEmail(me.accountId),
    me.service.sessions(me),
    me.service.emailBouncedAt(me.accountId).catch(() => null),
  ]);
  const sp = await searchParams;
  const now = new Date();
  const v3 = await designV3();
  const { t, locale } = await getT();
  const c = v3 ? V3 : LEGACY;
  const body = (
    <>
      <SupportEmailNotice accountId={me.accountId} back="security" done={sp.sem} />

      {bouncedAt && (
        // Т7а (#1036): почтовый сервер отклонил адрес насовсем — письма (кроме кодов) не шлём, пока почта не заработает
        <section role="alert" className={c.bounced} data-testid="email-bounced">
          <h2 className={c.bouncedTitle}>{t("acc.sec.bounced.title")}</h2>
          <p className={c.text}>{t("acc.sec.bounced.text")}</p>
        </section>
      )}

      <section className="flex flex-col gap-3" aria-labelledby="sessions-h">
        <h2 id="sessions-h" className={c.h2}>{t("acc.sec.sessions.title")}</h2>
        <p className={c.soft}>{t("acc.sec.sessions.text")}</p>
        <ul className="flex flex-col gap-3" data-testid="sessions">
          {sessions.map((s) => (
            <li key={s.id} className={c.card} data-testid={s.current ? "session-current" : "session"}>
              <div className="flex flex-col gap-1">
                <p className={c.device}>
                  {deviceText(t, s.device)}
                  {s.current && <span className={c.here}>{t("acc.sec.thisDevice")}</span>}
                </p>
                <p className={c.meta}>{sessionLine(t, locale, s, now)}</p>
              </div>
              {!s.current && <SessionButton id={s.id} label={deviceText(t, s.device)} />}
            </li>
          ))}
        </ul>
        <LogoutAllButton />
        {/* Ф1 (staging 11.12): «Выйти везде» закрывает аккаунт, а книгу по ссылке семьи открывает любой, у кого есть ссылка (так задумано) */}
        <p className={c.small} data-testid="logout-all-links-note">
          {t("acc.sec.logoutNote")}
        </p>
      </section>

      <section className="flex flex-col gap-3" aria-labelledby="email-h">
        <h2 id="email-h" className={c.h2}>{t("acc.sec.email.title")}</h2>
        <p className={c.soft}>{t("acc.sec.email.text")}</p>
        <ChangeEmailForm />
        {/* #1057, решение Данила 11.12: прежний ящик не открывается — смена только через поддержку, с записью в журнале */}
        <div className={c.card} data-testid="email-lost">
          <p className={c.text}>{t(supportEmailOn() ? "at.sem.lost" : "acc.sec.email.lost")}</p>
          <a href={`mailto:${SUPPORT_EMAIL}`} className="inline-flex min-h-12 w-fit items-center text-ink underline underline-offset-4">
            {SUPPORT_EMAIL}
          </a>
        </div>
      </section>

      <section className={c.danger} aria-labelledby="danger-h">
        <h2 id="danger-h" className={c.dangerTitle}>{t("acc.sec.danger.title")}</h2>
        <p className={c.text}>{t("acc.sec.danger.text")}</p>
        <p className={c.small} data-testid="reauth-state">
          {me.fresh ? t("acc.sec.danger.fresh") : t("acc.sec.danger.stale")}
        </p>
        <p className={c.small}>{t("acc.sec.danger.where")}</p>
      </section>
    </>
  );
  if (v3) {
    return (
      <EntryShellV3
        eyebrow={t("acc.eyebrow")}
        title={t("acc.sec.title")}
        aside={<AccountPageNav next="/account/security" />}
        back={{ href: "/account", label: t("acc.back.books") }}
        hero={masked && <p className={ENTRY_V3.lead} data-testid="security-email">{t("acc.sec.yourMail", { email: masked })}</p>}
      >
        <div className="flex flex-col gap-8">{body}</div>
      </EntryShellV3>
    );
  }
  return (
    <main className="mx-auto flex max-w-xl flex-col gap-8 px-5 py-10">
      <header className="flex flex-col gap-2">
        <Link href="/account" className="min-h-12 py-3 text-ink-soft underline underline-offset-4">
          {t("acc.back.books")}
        </Link>
        <h1 className="font-serif text-3xl leading-tight">{t("acc.sec.title")}</h1>
        {masked && <p className="text-ink-soft" data-testid="security-email">{t("acc.sec.yourMail", { email: masked })}</p>}
      </header>
      {body}
    </main>
  );
}
