import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { accountsOn, requireAccount } from "@/lib/auth/server";
import { acceptInviteAction } from "./actions";
import { EntryShellV3 } from "@/app/_ui/EntryShellV3";
import { AccountPageNav } from "@/components/account-nav/AccountPageNav";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { ENTRY_V3 } from "@/app/_ui/entry-v3";
import { designV3 } from "@/lib/flags/preview";
import { getT } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("acc.invite.meta"), robots: { index: false, follow: false }, referrer: "no-referrer" };
}

const field = "min-h-12 w-full rounded-button border border-line bg-paper px-4 py-3 text-center font-mono text-elder tracking-widest text-ink uppercase";
const primary = "min-h-12 w-full rounded-button bg-seal px-6 py-4 text-center font-semibold text-paper active:bg-seal-dark";

// Д2d (флаг design_v3): классы — прежние или v3; поле, кнопка и data-testid те же
const LEGACY = {
  field,
  primary,
  error: "rounded-card border border-danger/40 bg-paper p-4 text-danger",
  form: "flex flex-col gap-3 rounded-card border border-line bg-paper p-5",
  label: "flex flex-col gap-2 text-ink",
  hint: "text-sm text-muted",
};
const V3: typeof LEGACY = {
  field: "min-h-12 w-full rounded-2xl border border-line bg-paper px-4 py-3 text-center font-mono text-elder tracking-widest text-walnut uppercase focus:border-copper focus:outline-none",
  primary: ENTRY_V3.primary,
  error: ENTRY_V3.error,
  form: `flex flex-col gap-3 ${ENTRY_V3.block}`,
  label: ENTRY_V3.label,
  hint: ENTRY_V3.hint,
};

// Т9 (#1080, флаг accounts_v1): адрес из письма-приглашения. Сначала вход по своей почте (код входа), потом код приглашения —
// и книга в «Мои книги» с ролью «соавтор». Ссылки с токеном семьи в письме нет: без входа по почте приглашённого код бесполезен.
export default async function InvitePage({ searchParams }: { searchParams: Promise<{ err?: string }> }) {
  if (!accountsOn()) notFound();
  const me = await requireAccount("/account/invite");
  const [masked, sp] = await Promise.all([me.service.maskedEmail(me.accountId), searchParams]);
  const v3 = await designV3();
  const { t } = await getT();
  const c = v3 ? V3 : LEGACY;
  const lead = masked ? t("acc.invite.leadAs", { email: masked }) : t("acc.invite.lead");
  const body = (
    <>
      {sp.err && (
        <p role="alert" className={c.error} data-testid="invite-accept-err">
          {sp.err}
        </p>
      )}
      <ActionForm action={acceptInviteAction} className={c.form}>
        <label className={c.label}>
          {t("acc.invite.code")}
          <input
            name="code"
            required
            autoComplete="one-time-code"
            autoCapitalize="characters"
            spellCheck={false}
            maxLength={12}
            placeholder="K7QH-M2XP"
            className={c.field}
            data-testid="invite-code"
          />
        </label>
        <SubmitButton busy="open" className={c.primary} data-testid="invite-accept">
          {t("acc.invite.accept")}
        </SubmitButton>
      </ActionForm>
      <p className={c.hint}>{t("acc.invite.otherMail")}</p>
    </>
  );
  if (v3) {
    return (
      <EntryShellV3 aside={<AccountPageNav next="/account/invite" />} eyebrow={t("acc.eyebrow")} title={t("acc.invite.title")} lead={lead} back={{ href: "/account", label: t("acc.back.books") }} testId="invite-page">
        {body}
      </EntryShellV3>
    );
  }
  return (
    <main className="mx-auto flex max-w-xl flex-col gap-6 px-5 py-10" data-testid="invite-page">
      <header className="flex flex-col gap-2">
        <Link href="/account" className="min-h-12 py-3 text-ink-soft underline underline-offset-4">
          {t("acc.back.books")}
        </Link>
        <h1 className="font-serif text-3xl leading-tight">{t("acc.invite.title")}</h1>
        <p className="text-ink-soft">{lead}</p>
      </header>
      {body}
    </main>
  );
}
