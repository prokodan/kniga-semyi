// Ц5 (флаг centers_v1, docs/v3/CENTERS.md §12.2, угроза У9): «Старейшины» — кого ждут на запись. Раздел только для руководителя и
// сотрудников: ни общему PIN, ни команде, ни планшету телефонов не видно.
import { randomUUID } from "node:crypto";
import type { Metadata } from "next";
import { getKioskStore } from "@/app/api/kiosk/_lib/store";
import { CenterShell } from "@/components/center/Shell";
import { StatusChip } from "@/components/center/StatusChip";
import { CV3 } from "@/components/center/v3";
import { ActionForm, RepeatKey, SubmitButton } from "@/components/ui/form";
import { addDays, centerDay, eldersReady, listElders, type ElderItem } from "@/lib/centers/elders";
import { centerPage } from "@/lib/centers/gate";
import { STATUS } from "@/lib/centers/status";
import { getT } from "@/lib/i18n/server";
import { addElderAction, moveElderAction, removeElderAction } from "./actions";
import { isElderNote, isGoodElderNote } from "./notes";

export const dynamic = "force-dynamic";
export const generateMetadata = async (): Promise<Metadata> => ({ title: (await getT()).t("ce.nav.elders"), robots: { index: false, follow: false } });

const SOFT = "text-body-v3 text-ink-soft";
const LABEL = "flex flex-col gap-2 text-body-v3 text-walnut";

export default async function CenterEldersPage({ searchParams }: { searchParams: Promise<{ r?: string }> }) {
  const { org } = await centerPage("org_elders");
  const { r } = await searchParams;
  const { t, locale } = await getT();
  const ready = eldersReady();
  const today = await centerDay(org.id);
  let elders: ElderItem[] | null = null;
  let volunteers: { id: string; name: string }[] = [];
  try {
    [elders, volunteers] = await Promise.all([listElders(org.id, today), getKioskStore().listVolunteers(org.id)]);
  } catch (e) {
    console.error("[center] старейшины:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
  }
  const nameOf = new Map(volunteers.map((v) => [v.id, v.name]));
  const day = (d: string) => new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${d}T00:00:00Z`));
  const last = addDays(today, 365);
  const active = org.status === "active";

  return (
    <CenterShell title={t("ce.nav.elders")} tab="elders" demoToggle={false}>
      <p className="text-lg text-ink-soft">{t("cb.elders.lead")}</p>
      {isElderNote(r) ? (
        <p
          role={isGoodElderNote(r) ? "status" : "alert"}
          className={isGoodElderNote(r) ? "rounded-card-v3 border border-line bg-linen px-4 py-3 text-walnut" : CV3.error}
          data-testid="elder-note"
          data-note={r}
        >
          {t(`cb.elders.r.${r}`)}
        </p>
      ) : null}

      {!ready ? (
        <p role="alert" className={CV3.error}>
          {t("cb.elders.closed")}
        </p>
      ) : active ? (
        <section className={CV3.card} aria-labelledby="elder-add">
          <h2 id="elder-add" className={CV3.h2}>
            {t("cb.elders.add")}
          </h2>
          <ActionForm action={addElderAction} className="flex flex-col gap-4 sm:max-w-md" data-testid="elder-form">
            <RepeatKey name="key" value={randomUUID()} />
            <label className={LABEL}>
              {t("cb.elders.name")}
              <input name="name" required maxLength={120} autoComplete="off" className={CV3.input} />
            </label>
            <label className={LABEL}>
              {t("cb.elders.phone")}
              <input name="phone" type="tel" maxLength={32} autoComplete="off" className={CV3.input} />
              <span className={SOFT}>{t("cb.elders.phone.hint")}</span>
            </label>
            <label className={LABEL}>
              {t("cb.elders.day")}
              <input name="day" type="date" min={today} max={last} defaultValue={today} className={CV3.input} />
            </label>
            <label className={LABEL}>
              {t("cb.elders.volunteer")}
              <select name="volunteer" defaultValue="" className={CV3.input}>
                <option value="">{t("cb.elders.volunteer.any")}</option>
                {volunteers.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex min-h-12 cursor-pointer items-start gap-3 text-body-v3 text-walnut">
              <input type="checkbox" name="agreed" required className="mt-1 size-6 shrink-0 accent-copper" />
              {t("cb.elders.agree")}
            </label>
            <SubmitButton busy="add" className={`${CV3.btn} self-start`}>
              {t("cb.elders.add")}
            </SubmitButton>
            <p className={SOFT}>{t("cb.elders.keep")}</p>
          </ActionForm>
        </section>
      ) : null}

      {!elders ? (
        <p role="alert" className={CV3.error}>
          {t("cb.books.err")}
        </p>
      ) : elders.length === 0 ? (
        ready ? (
          <p className={CV3.empty} data-testid="elders-empty">
            {t("cb.elders.empty")}
          </p>
        ) : null
      ) : (
        <ul className="flex flex-col gap-3" data-testid="elders-list">
          {elders.map((e) => (
            <li key={e.id} className={CV3.card} data-testid="elder-row" data-status={e.status}>
              <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                <p className="font-display text-2xl leading-tight font-bold break-words text-walnut">{e.name}</p>
                <StatusChip status={STATUS.elder[e.status]} t={t} />
              </div>
              <p className={SOFT}>
                {[e.visitOn ? day(e.visitOn) : t("cb.elders.noday"), e.volunteerId ? nameOf.get(e.volunteerId) : null].filter(Boolean).join(" · ")}
              </p>
              {e.phone ? (
                <a href={`tel:${e.phone.replace(/[^\d+]/g, "")}`} className="flex min-h-12 items-center self-start text-body-v3 text-walnut underline underline-offset-4">
                  {e.phone}
                </a>
              ) : null}
              {e.deleteAfter ? <p className={SOFT}>{t("cb.elders.until", { date: day(e.deleteAfter) })}</p> : null}
              <div className="flex flex-wrap items-start gap-x-6">
                {active && e.status !== "recorded" ? (
                  <details>
                    <summary className="flex min-h-12 cursor-pointer items-center text-body-v3 text-ink-soft underline underline-offset-4">{t("cb.elders.move")}</summary>
                    <ActionForm action={moveElderAction} className="flex flex-wrap items-end gap-3 pt-2">
                      <input type="hidden" name="id" value={e.id} />
                      <label className={LABEL}>
                        {t("cb.elders.day")}
                        <input name="day" type="date" required min={today} max={last} defaultValue={e.visitOn && e.visitOn >= today ? e.visitOn : today} className={CV3.input} />
                      </label>
                      <SubmitButton busy="save" className={CV3.ghost}>
                        {t("cb.elders.move")}
                      </SubmitButton>
                    </ActionForm>
                  </details>
                ) : null}
                <details>
                  <summary className="flex min-h-12 cursor-pointer items-center text-body-v3 text-danger underline underline-offset-4">{t("cb.elders.remove")}</summary>
                  <ActionForm action={removeElderAction} className="flex max-w-md flex-col gap-3 pt-2">
                    <input type="hidden" name="id" value={e.id} />
                    <p className="text-body-v3 text-walnut">{t("cb.elders.remove.text")}</p>
                    <SubmitButton busy="delete" className="min-h-12 self-start rounded-button border border-danger px-5 font-semibold text-danger">
                      {t("cb.elders.remove.yes")}
                    </SubmitButton>
                  </ActionForm>
                </details>
              </div>
            </li>
          ))}
        </ul>
      )}
    </CenterShell>
  );
}
