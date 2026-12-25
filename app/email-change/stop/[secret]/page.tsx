import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { Shell } from "@/app/email-change/_ui/Shell";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { getT } from "@/lib/i18n/server";
import { SUPPORT_EMAIL } from "@/lib/mail/layout";
import { emailChange, supportEmailOn } from "@/lib/staff/email-change-server";
import { stopEmailAction } from "./actions";

// Ф9 (#2042): «Это не я» — страница из письма на ПРЕЖНИЙ адрес. Останавливает смену в любой момент до неё, кнопкой: само открытие ничего не
// меняет (ссылку мог открыть почтовый робот). Флаг выключили посреди заявки — настоящая ссылка всё равно работает.
export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: `${t("at.sem.meta")} · ${t("brand")}`, robots: { index: false, follow: false }, referrer: "same-origin" };
}

const STATE_KEY = { stopped: "at.sem.stop.done", applied: "at.sem.stop.applied", gone: "at.sem.gone" } as const;

export default async function StopEmailPage({ params, searchParams }: { params: Promise<{ secret: string }>; searchParams: Promise<{ err?: string }> }) {
  const ec = emailChange(await headers());
  if (!ec) notFound();
  const { secret } = await params;
  const { err } = await searchParams;
  const { state } = await ec.cancelView(secret);
  if (state === "gone" && !supportEmailOn()) notFound();
  const { t } = await getT();

  return (
    <Shell title={t("at.sem.stop.title")} testId="email-change-stop">
      {(c) => (
        <>
          {err === "rate" && (
            <p role="alert" className={c.error} data-testid="email-change-err">
              {t("at.sem.err.rate")}
            </p>
          )}
          {state === "can" ? (
            <>
              <p className={c.text}>{t("at.sem.stop.lead")}</p>
              <ActionForm action={stopEmailAction}>
                <input type="hidden" name="secret" value={secret} />
                <SubmitButton busy="wait" className={c.primary} data-testid="email-change-stop-button">
                  {t("at.sem.stop.button")}
                </SubmitButton>
              </ActionForm>
            </>
          ) : (
            <>
              <p role="status" className={c.note} data-testid="email-change-state" data-state={state}>
                {t(STATE_KEY[state])}
              </p>
              <a href={`mailto:${SUPPORT_EMAIL}`} className={c.link}>
                {SUPPORT_EMAIL}
              </a>
            </>
          )}
        </>
      )}
    </Shell>
  );
}
