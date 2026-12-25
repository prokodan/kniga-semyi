// Ц6 (флаг centers_v1, docs/v3/CENTERS.md §7.5, §12.2): закрыть центр. Сначала — что произойдёт с книгами, потом свежий код и название
// центра руками. Центр уже закрывается — сколько книг осталось передать и «Передумать», пока можно.
import type { Metadata } from "next";
import Link from "next/link";
import { EmailCodeForm } from "@/app/(auth)/_ui/EmailCodeForm";
import { EntryV3Provider } from "@/app/_ui/EntryV3";
import { CenterShell } from "@/components/center/Shell";
import { CV3 } from "@/components/center/v3";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { centerPage } from "@/lib/centers/gate";
import { leavePlan } from "@/lib/centers/leave";
import { CENTER } from "@/lib/centers/settings";
import { requireHandoverStore } from "@/lib/db/centers/handover";
import { getT } from "@/lib/i18n/server";
import { leaveAction, stayAction } from "./actions";
import { isGoodLeaveNote, isLeaveNote } from "./notes";

export const dynamic = "force-dynamic";
export const generateMetadata = async (): Promise<Metadata> => ({ title: (await getT()).t("ce.set.leave"), robots: { index: false, follow: false } });

const SOFT = "text-body-v3 text-ink-soft";
const DANGER = "min-h-12 self-start rounded-button border border-danger px-5 font-semibold text-danger";

export default async function LeavePage({ searchParams }: { searchParams: Promise<{ r?: string }> }) {
  const { org, fresh } = await centerPage("org_leave");
  const { r } = await searchParams;
  const { t, locale } = await getT();
  const { left } = await requireHandoverStore().leaving(org.id);
  const plan = org.status === "leaving" && org.leaving_at ? leavePlan(org.leaving_at) : null;
  const day = (at: string) => new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", year: "numeric", timeZone: org.tz }).format(new Date(at));
  const code = (
    <section className={`${CV3.card} max-w-md`} data-testid="leave-reauth">
      <p className="text-lg text-walnut">{t("ch.leave.reauth")}</p>
      <EntryV3Provider>
        <EmailCodeForm purpose="reauth" next="/center/settings/leave" />
      </EntryV3Provider>
    </section>
  );

  return (
    <CenterShell title={t("ce.set.leave")} tab="settings" demoToggle={false}>
      {isLeaveNote(r) ? (
        <p
          role={isGoodLeaveNote(r) ? "status" : "alert"}
          className={isGoodLeaveNote(r) ? "rounded-card-v3 border border-line bg-linen px-4 py-3 text-walnut" : CV3.error}
          data-testid="leave-note"
          data-note={r}
        >
          {t(`ch.leave.r.${r}`)}
        </p>
      ) : null}
      {plan ? (
        <>
          <section className={CV3.card} data-testid="leaving">
            <h2 className={CV3.h2}>{t("ch.leave.on", { date: day(plan.endsAt) })}</h2>
            <p className="text-lg text-walnut" data-testid="leave-left">
              {t("ch.leave.on.text", { n: left })}
            </p>
            <p className={SOFT}>{t("ch.leave.families")}</p>
            <Link href="/center/books" className={`${CV3.btn} self-start`}>
              {t("ch.leave.books")}
            </Link>
          </section>
          {!plan.undoUntil ? (
            <p className={SOFT}>{t("ch.leave.late")}</p>
          ) : (
            <>
              <p className={SOFT}>{t("ch.leave.stay.text", { date: day(plan.undoUntil) })}</p>
              {fresh ? (
                <ActionForm action={stayAction}>
                  <SubmitButton busy="save" className={CV3.ghost} data-testid="leave-stay">
                    {t("ch.leave.stay")}
                  </SubmitButton>
                </ActionForm>
              ) : (
                code
              )}
            </>
          )}
        </>
      ) : (
        <>
          <section className={CV3.card} data-testid="leave-what">
            <p className="text-lg text-walnut">{t("ch.leave.lead", { days: CENTER.leavingDays, n: left })}</p>
            <p className={SOFT}>{t("ch.leave.families")}</p>
            <p className={SOFT}>{t("ch.leave.unused")}</p>
            <p className={SOFT}>{t("ch.leave.undo", { n: CENTER.leavingUndoDays })}</p>
          </section>
          {fresh ? (
            <ActionForm action={leaveAction} className="flex max-w-md flex-col gap-4" data-testid="leave-form">
              <label className="flex flex-col gap-2 text-walnut">
                {t("ch.leave.name", { name: org.name })}
                <input name="name" required maxLength={200} autoComplete="off" className={CV3.input} />
              </label>
              <SubmitButton busy="wait" className={DANGER}>
                {t("ch.leave.go")}
              </SubmitButton>
            </ActionForm>
          ) : (
            code
          )}
        </>
      )}
    </CenterShell>
  );
}
