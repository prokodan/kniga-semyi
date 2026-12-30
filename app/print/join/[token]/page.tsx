// П2 (docs/v3/PRINT.md §5, флаг print_partners_v1): приглашение в кабинет типографии. Ссылка сама доступа не даёт: войти нужно под той почтой,
// куда пришло письмо. Чужая, отозванная, принятая и просроченная ссылки — один и тот же экран. Флаг проверяет app/print/layout.tsx.
import type { Metadata } from "next";
import Link from "next/link";
import { LogoutButton } from "@/app/account/_ui/LogoutButton";
import { EntryShellV3 } from "@/app/_ui/EntryShellV3";
import { ENTRY_V3 } from "@/app/_ui/entry-v3";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { authService, currentAccount } from "@/lib/auth/server";
import { getT } from "@/lib/i18n/server";
import { printPartnersOn } from "@/lib/print/on";
import { openInvite } from "@/lib/print/partner/invites";
import { joinPrintAction } from "./actions";

export const dynamic = "force-dynamic";
/** Одно и то же для любой ссылки: превью в мессенджере не выдаёт ни типографии, ни того, действует ли она. */
export async function generateMetadata(): Promise<Metadata> {
  if (!printPartnersOn()) return {};
  const { t } = await getT();
  return { title: `${t("pp.join.title")} · ${t("brand")}`, robots: { index: false, follow: false }, referrer: "same-origin" };
}

export default async function JoinPrintPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const [found, me, { t }] = await Promise.all([openInvite(token), currentAccount(), getT()]);

  if (!found) {
    return (
      <EntryShellV3 title={t("ce.join.gone.title")} lead={t("pp.join.gone")} testId="print-join-gone">
        <Link href="/print" className={ENTRY_V3.secondary}>
          {t("pp.join.open")}
        </Link>
      </EntryShellV3>
    );
  }

  const { invite, partner } = found;
  const mine = me ? (await me.service.emailHmacOf(me.accountId)) === invite.emailHmac : false;
  const auth = authService();
  const to = auth.ok ? auth.service.maskStaffEmail(invite.emailHmac, invite.emailEnc) : null;
  return (
    <EntryShellV3 title={t("pp.join.title")} lead={t("pp.join.lead", { name: partner.name })} testId="print-join">
      <section className="flex flex-col gap-2 text-elder text-walnut">
        <p className="font-semibold">{t("ce.join.role", { role: t(`ce.role.${invite.role}`) })}</p>
        <p className={ENTRY_V3.soft}>{t(`pp.join.${invite.role}`)}</p>
        <p className={ENTRY_V3.soft}>{t("pp.join.own")}</p>
      </section>
      {me && !mine ? (
        <section className="flex flex-col gap-3" data-testid="print-join-other">
          <p role="alert" className={ENTRY_V3.error}>
            {t("ce.join.other", { email: (await me.service.maskedEmail(me.accountId).catch(() => null)) ?? "—" })}
          </p>
          <LogoutButton />
        </section>
      ) : me ? (
        <ActionForm action={joinPrintAction}>
          <input type="hidden" name="token" value={token} />
          <SubmitButton busy="open" className={ENTRY_V3.primary} data-testid="print-join-accept">
            {t("ce.join.accept")}
          </SubmitButton>
        </ActionForm>
      ) : (
        <div className="flex flex-col gap-3">
          <Link href={`/login?next=${encodeURIComponent(`/print/join/${token}`)}`} className={ENTRY_V3.primary} data-testid="print-join-login">
            {t("ce.join.login")}
          </Link>
          {to && <p className={ENTRY_V3.hint}>{t("ce.join.to", { email: to })}</p>}
        </div>
      )}
    </EntryShellV3>
  );
}
