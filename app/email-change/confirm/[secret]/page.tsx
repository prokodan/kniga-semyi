import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { Shell } from "@/app/email-change/_ui/Shell";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { getT } from "@/lib/i18n/server";
import { SUPPORT_EMAIL } from "@/lib/mail/layout";
import { emailChange, supportEmailOn } from "@/lib/staff/email-change-server";
import { confirmEmailAction } from "./actions";

// Ф9 (#2042, флаг support_email_change): страница из письма на НОВЫЙ адрес. Код вводит сам человек. Открытие страницы ничего не меняет:
// ссылку мог открыть почтовый робот. Прежний адрес и имя аккаунта здесь не показываем. Без флага — 404.
export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: `${t("at.sem.meta")} · ${t("brand")}`, robots: { index: false, follow: false }, referrer: "same-origin" };
}

const ERR_KEY = { format: "at.sem.err.format", wrong: "at.sem.err.wrong", taken: "at.sem.err.taken", rate: "at.sem.err.rate" } as const;
const isErr = (s: string | undefined): s is keyof typeof ERR_KEY => Boolean(s && Object.hasOwn(ERR_KEY, s));
const STATE_KEY = { waiting: "at.sem.waiting", applied: "at.sem.applied", locked: "at.sem.locked", code_expired: "at.sem.codeExpired", gone: "at.sem.gone" } as const;

export default async function ConfirmEmailPage({ params, searchParams }: { params: Promise<{ secret: string }>; searchParams: Promise<{ err?: string }> }) {
  if (!supportEmailOn()) notFound();
  const ec = emailChange(await headers());
  if (!ec) notFound();
  const { secret } = await params;
  const { err } = await searchParams;
  const { state } = await ec.confirmView(secret);
  const { t } = await getT();
  // «адрес занят» закрывает заявку, поэтому показываем причину и на закрытой
  const shown = isErr(err) && (state === "enter" || (err === "taken" && state === "gone")) ? err : null;

  return (
    <Shell title={t("at.sem.confirm.title")} testId="email-change-confirm">
      {(c) => (
        <>
          {shown && (
            <p role="alert" className={c.error} data-testid="email-change-err" data-err={shown}>
              {t(ERR_KEY[shown])}
            </p>
          )}
          {state === "enter" ? (
            <>
              <p className={c.text}>{t("at.sem.confirm.lead")}</p>
              <ActionForm action={confirmEmailAction} className="flex flex-col gap-4">
                <input type="hidden" name="secret" value={secret} />
                <label className={c.label}>
                  {t("at.sem.confirm.code")}
                  <input name="code" required inputMode="numeric" autoComplete="one-time-code" maxLength={12} className={c.field} data-testid="email-change-code" />
                </label>
                <SubmitButton busy="check" className={c.primary} data-testid="email-change-submit">
                  {t("at.sem.confirm.button")}
                </SubmitButton>
              </ActionForm>
            </>
          ) : (
            <>
              {shown !== "taken" && (
                <p role="status" className={c.note} data-testid="email-change-state" data-state={state}>
                  {t(STATE_KEY[state])}
                </p>
              )}
              {state === "applied" ? (
                <a href="/login" className={c.link}>
                  {t("at.sem.login")}
                </a>
              ) : (
                <a href={`mailto:${SUPPORT_EMAIL}`} className={c.link}>
                  {SUPPORT_EMAIL}
                </a>
              )}
            </>
          )}
        </>
      )}
    </Shell>
  );
}
