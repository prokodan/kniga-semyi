// Ц8 (флаг centers_v1, docs/v3/CENTERS.md §12.2): «Помощь» — «Написать нам» и обращения центра. Главное действие одно — «Отправить». Сотруднику
// тему «Оплата» не предлагаем и таких обращений не показываем.
import type { Metadata } from "next";
import { randomUUID } from "node:crypto";
import Link from "next/link";
import { DeskNote } from "@/components/center/help/Note";
import { CenterShell } from "@/components/center/Shell";
import { StatusChip } from "@/components/center/StatusChip";
import { CV3 } from "@/components/center/v3";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { centerPage } from "@/lib/centers/gate";
import { STATUS } from "@/lib/centers/status";
import { answerBy, TEXT_MAX, topicsFor } from "@/lib/centers/tickets";
import { requireCareStore } from "@/lib/db/centers/care";
import { getT } from "@/lib/i18n/server";
import { sendTicketAction } from "./actions";
import { isGood, isHelpNote } from "./notes";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT()).t("ce.nav.help"), robots: { index: false, follow: false } };
}

const SMALL = "text-body-v3 text-ink-soft";

export default async function HelpPage({ searchParams }: { searchParams: Promise<{ r?: string; topic?: string; book?: string }> }) {
  const { org, actor } = await centerPage("org_help");
  const manager = actor.role === "org_manager";
  const [{ r, topic, book }, { t, locale }, tickets] = await Promise.all([searchParams, getT(), requireCareStore().tickets(org.id, manager)]);
  const topics = topicsFor(manager);
  const picked = topics.find((x) => x === topic) ?? "";
  // «Ответить до» — уже день, а не минута: часовой пояс его не сдвигает
  const date = (day: string) => new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${day}T00:00:00Z`));

  return (
    <CenterShell title={t("ce.nav.help")} tab="help" demoToggle={false}>
      {isHelpNote(r) ? <DeskNote note={r} good={isGood(r)} text={t(`cd.h.r.${r}`)} /> : null}
      <ActionForm action={sendTicketAction} className={CV3.card} data-testid="help-form">
        <h2 className={CV3.h2}>{t("cd.h.title")}</h2>
        <p className="text-walnut">{t("cd.h.lead")}</p>
        <input type="hidden" name="id" value={randomUUID()} />
        <label className="flex flex-col gap-1 text-walnut">
          {t("cd.h.topic")}
          <select name="topic" required defaultValue={picked} className={CV3.input}>
            <option value="" disabled>
              …
            </option>
            {topics.map((x) => (
              <option key={x} value={x}>
                {t(`cd.h.topic.${x}`)}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-walnut">
          {t("cd.h.book")}
          <input name="book" inputMode="numeric" pattern="\d{1,6}" maxLength={6} autoComplete="off" defaultValue={/^\d{1,6}$/.test(book ?? "") ? book : ""} className={`${CV3.input} max-w-40`} />
        </label>
        <label className="flex flex-col gap-1 text-walnut">
          {t("cd.h.text")}
          <textarea name="text" required maxLength={TEXT_MAX} rows={5} autoComplete="off" aria-describedby="help-hint" className={`${CV3.input} py-3`} />
        </label>
        <p id="help-hint" className={SMALL}>
          {t("cd.h.hint")}
        </p>
        <SubmitButton busy="send" className={`${CV3.btn} self-start`}>
          {t("cd.h.send")}
        </SubmitButton>
      </ActionForm>

      <section className="flex flex-col gap-3" aria-labelledby="help-list">
        <h2 id="help-list" className={CV3.h2}>
          {t("cd.h.list")}
        </h2>
        {tickets.length === 0 ? (
          <p className={CV3.empty}>{t("cd.h.empty")}</p>
        ) : (
          <ul className="flex flex-col divide-y divide-line rounded-card-v3 border border-line bg-paper" data-testid="help-list">
            {tickets.map((x) => (
              <li key={x.id} data-ticket={x.status}>
                <Link href={`/center/help/${x.id}`} className="flex min-h-16 flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-3 hover:bg-linen">
                  <span className="text-walnut">
                    <span className="text-lg font-semibold underline underline-offset-4">{t("cd.h.n", { n: x.number })}</span>
                    <span className={`block ${SMALL}`}>
                      {t(`cd.h.topic.${x.topic}`)}
                      {x.status === "new" ? ` · ${t("cd.h.by", { date: date(answerBy(x.askedAt)) })}` : ""}
                    </span>
                  </span>
                  <StatusChip status={STATUS.ticket[x.status]} t={t} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </CenterShell>
  );
}
