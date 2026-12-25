// Ц8 (флаг centers_v1, docs/v3/CENTERS.md §12.2): одно обращение — переписка, «Дописать», «Закрыть». Чужое обращение, а для сотрудника и
// обращение об оплате — как несуществующее.
import type { Metadata } from "next";
import { randomUUID } from "node:crypto";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DeskNote } from "@/components/center/help/Note";
import { CenterShell } from "@/components/center/Shell";
import { StatusChip } from "@/components/center/StatusChip";
import { CV3 } from "@/components/center/v3";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { centerPage } from "@/lib/centers/gate";
import { STATUS } from "@/lib/centers/status";
import { answerBy, readMessages, TEXT_MAX } from "@/lib/centers/tickets";
import { requireCareStore, UUID } from "@/lib/db/centers/care";
import { getT } from "@/lib/i18n/server";
import { closeTicketAction, replyTicketAction } from "../actions";
import { isGood, isHelpNote } from "../notes";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT()).t("ce.nav.help"), robots: { index: false, follow: false } };
}

const SMALL = "text-body-v3 text-ink-soft";

export default async function TicketPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ r?: string }> }) {
  const { org, actor } = await centerPage("org_help");
  const [{ id }, { r }, { t, locale }] = await Promise.all([params, searchParams, getT()]);
  const found = UUID.test(id) ? await requireCareStore().ticket(org.id, id, actor.role === "org_manager") : null;
  if (!found) notFound();
  const { ticket } = found;
  const when = (at: string) => new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: org.tz }).format(new Date(at));
  const by = new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${answerBy(ticket.askedAt)}T00:00:00Z`));

  return (
    <CenterShell title={t("cd.h.n", { n: ticket.number })} tab="help" demoToggle={false}>
      <Link href="/center/help" className="inline-flex min-h-12 items-center self-start text-walnut underline underline-offset-4">
        {t("cd.h.back")}
      </Link>
      {/* уже ответили — «ответим за день» от старого адреса не показываем */}
      {isHelpNote(r) && !(r === "sent" && ticket.status !== "new") ? <DeskNote note={r} good={isGood(r)} text={t(`cd.h.r.${r}`)} /> : null}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2" data-testid="ticket-status" data-status={ticket.status}>
        <StatusChip status={STATUS.ticket[ticket.status]} t={t} />
        <span className={SMALL}>
          {t(`cd.h.topic.${ticket.topic}`)}
          {ticket.bookNumber ? ` · ${t("cd.p.book", { n: ticket.bookNumber })}` : ""}
          {ticket.status === "new" ? ` · ${t("cd.h.by", { date: by })}` : ""}
        </span>
      </div>

      <ol className="flex flex-col gap-3" data-testid="ticket-messages">
        {readMessages(found.messages).map((m) => (
          <li key={m.id} className={`flex flex-col gap-1 rounded-card-v3 border border-line px-4 py-3 ${m.from === "team" ? "bg-linen" : "bg-paper"}`} data-from={m.from}>
            <p className={SMALL}>
              <span className="font-semibold text-walnut">{t(`cd.h.from.${m.from}`)}</span> · {when(m.at)}
            </p>
            <p className="wrap-anywhere text-lg whitespace-pre-wrap text-walnut">{m.text ?? t("cd.h.unread")}</p>
          </li>
        ))}
      </ol>

      <ActionForm action={replyTicketAction} className={CV3.card} data-testid="ticket-reply">
        <input type="hidden" name="id" value={randomUUID()} />
        <input type="hidden" name="ticket" value={ticket.id} />
        <label className="flex flex-col gap-1 text-walnut">
          {t("cd.h.more")}
          <textarea name="text" required maxLength={TEXT_MAX} rows={3} autoComplete="off" className={`${CV3.input} py-3`} />
        </label>
        <p className={SMALL}>{t("cd.h.hint")}</p>
        <SubmitButton busy="send" className={`${CV3.btn} self-start`}>
          {t("cd.h.send")}
        </SubmitButton>
      </ActionForm>

      {ticket.status !== "closed" ? (
        <ActionForm action={closeTicketAction} className="flex flex-col gap-1">
          <input type="hidden" name="ticket" value={ticket.id} />
          <SubmitButton busy="wait" className={`${CV3.ghost} self-start`} data-testid="ticket-close">
            {t("cd.h.close")}
          </SubmitButton>
          <p className={SMALL}>{t("cd.h.close.hint")}</p>
        </ActionForm>
      ) : null}
    </CenterShell>
  );
}
