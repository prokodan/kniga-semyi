// Р5в (флаг rod_v1): действующая ссылка — срок, «Скопировать ссылку», «Отозвать ссылку» (§6, шаг 3).
import { ActionForm, SubmitButton } from "@/components/ui/form";
import type { Locale } from "@/lib/i18n/locales";
import type { T } from "@/lib/i18n/translate";
import { revokeInviteAction } from "../actions";
import { CopyLink } from "./CopyLink";
import type { RodCls } from "./shell";

export function InviteCard({ family, id, link, through, expiresAt, locale, t, c }: { family: string; id: string; link: string; through: string | null; expiresAt: string; locale: Locale; t: T; c: RodCls }) {
  const date = new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(expiresAt));
  return (
    <div className={c.inset} data-testid="rod-invite" data-id={id}>
      <h3 className={c.h3}>{t("rod.inv.title")}</h3>
      {through && <p className="break-words">{t("rod.inv.through", { name: through })}</p>}
      <p className={c.soft}>
        {t("rod.inv.until", { date })} {t("rod.inv.hint")}
      </p>
      <CopyLink link={link} field={c.field} button={c.primary} />
      <ActionForm action={revokeInviteAction}>
        <input type="hidden" name="family" value={family} />
        <input type="hidden" name="invite" value={id} />
        <SubmitButton busy="wait" className={c.secondary} data-testid="rod-revoke">
          {t("rod.inv.revoke")}
        </SubmitButton>
      </ActionForm>
    </div>
  );
}
