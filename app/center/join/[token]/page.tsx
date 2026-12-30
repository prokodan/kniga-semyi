// Ц2 (флаг centers_v1, docs/v3/CENTERS.md §6): приглашение сотруднику центра. Ссылка сама доступа не даёт: войти нужно под той почтой, куда
// пришло письмо. Чужая, отозванная, принятая и просроченная ссылки — один и тот же экран.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { LogoutButton } from "@/app/account/_ui/LogoutButton";
import { EntryShellV3 } from "@/app/_ui/EntryShellV3";
import { ENTRY_V3 } from "@/app/_ui/entry-v3";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { authService, currentAccount } from "@/lib/auth/server";
import { movedLinkUrl } from "@/lib/centers/moved";
import { centersForMe } from "@/lib/centers/shown";
import { openInvite } from "@/lib/centers/people";
import { getT } from "@/lib/i18n/server";
import { joinAction } from "./actions";

export const dynamic = "force-dynamic";
/** Одно и то же для любой ссылки: превью в мессенджере не выдаёт ни центра, ни того, действует ли она. */
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: `${t("ce.join.title")} · ${t("brand")}`, robots: { index: false, follow: false }, referrer: "same-origin" };
}

export default async function JoinPage({ params }: { params: Promise<{ token: string }> }) {
  if (!(await centersForMe())) notFound();
  const { token } = await params;
  const [invite, me, { t }] = await Promise.all([openInvite(token), currentAccount(), getT()]);

  if (!invite) {
    const url = await movedLinkUrl("org_invites", token, `/center/join/${token}`); // #1819: центр теперь в другом регионе
    if (url) redirect(url);
    return (
      <EntryShellV3 title={t("ce.join.gone.title")} lead={t("ce.join.gone.text")} testId="join-gone">
        <Link href="/center" className={ENTRY_V3.secondary}>
          {t("ce.join.open")}
        </Link>
      </EntryShellV3>
    );
  }

  const mine = me ? (await me.service.emailHmacOf(me.accountId)) === invite.email_hmac : false;
  const role = invite.role === "manager" ? "manager" : "staff";
  const auth = authService();
  const to = auth.ok ? auth.service.maskStaffEmail(invite.email_hmac, invite.email_enc) : null;
  const here = `/center/join/${token}`;
  return (
    <EntryShellV3 title={t("ce.join.title")} lead={t("ce.join.lead", { center: invite.org.name })} testId="join">
      <section className="flex flex-col gap-2 text-elder text-walnut">
        <p className="font-semibold">{t("ce.join.role", { role: t(`ce.role.${role}`) })}</p>
        <p className={ENTRY_V3.soft}>{t(`ce.join.${role}`)}</p>
        <p className={ENTRY_V3.soft}>{t("ce.join.own")}</p>
      </section>
      {me && !mine ? (
        <section className="flex flex-col gap-3" data-testid="join-other">
          <p role="alert" className={ENTRY_V3.error}>
            {t("ce.join.other", { email: (await me.service.maskedEmail(me.accountId).catch(() => null)) ?? "—" })}
          </p>
          <LogoutButton />
        </section>
      ) : me ? (
        <ActionForm action={joinAction}>
          <input type="hidden" name="token" value={token} />
          <SubmitButton busy="open" className={ENTRY_V3.primary} data-testid="join-accept">
            {t("ce.join.accept")}
          </SubmitButton>
        </ActionForm>
      ) : (
        <div className="flex flex-col gap-3">
          <Link href={`/login?next=${encodeURIComponent(here)}`} className={ENTRY_V3.primary} data-testid="join-login">
            {t("ce.join.login")}
          </Link>
          {to && <p className={ENTRY_V3.hint}>{t("ce.join.to", { email: to })}</p>}
        </div>
      )}
    </EntryShellV3>
  );
}
