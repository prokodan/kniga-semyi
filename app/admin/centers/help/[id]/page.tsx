// Ц8 (флаг centers_v1, docs/v3/CENTERS.md §12.5): одно обращение — переписка, ответ, закрыть. Текст расшифровывается только на этой странице.
import type { Metadata } from "next";
import { randomUUID } from "node:crypto";
import Link from "next/link";
import { notFound } from "next/navigation";
import { btnCls, btnGhostCls, inputCls, Section } from "@/components/admin/ui";
import { ActionForm, RepeatKey, SubmitButton } from "@/components/ui/form";
import { StatusChip } from "@/components/center/StatusChip";
import { STATUS } from "@/lib/centers/status";
import { readMessages, TEXT_MAX } from "@/lib/centers/tickets";
import { requireCareStore, UUID } from "@/lib/db/centers/care";
import { makeT } from "@/lib/i18n/translate";
import { one, SuperShell, type Search } from "../../../_ui/SuperShell";
import { centersPage } from "../../_lib/gate";
import { answerAction, closeAction } from "../actions";
import { Due } from "../Due";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Обращение центра · центры · Книга семьи", robots: { index: false, follow: false } };

const t = makeT("ru");
const when = (at: string) => new Intl.DateTimeFormat("ru", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Almaty" }).format(new Date(at));

export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Search }) {
  await centersPage("orgs_help");
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const found = UUID.test(id) ? await requireCareStore().teamTicket(id) : null;
  if (!found) notFound();
  const { ticket: x } = found;
  return (
    <SuperShell title={`Обращение № ${x.number}`} ok={one(sp.ok)} err={one(sp.err)}>
      <p className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <Link href={`/admin/centers/${x.org_id}`} className="inline-flex min-h-12 items-center underline underline-offset-4">
          {x.orgName}
        </Link>
        <StatusChip status={STATUS.ticket[x.status]} t={t} />
        <span className="text-ink-soft">
          {t(`cd.h.topic.${x.topic}`)}
          {x.bookNumber ? ` · книга № ${x.bookNumber}` : ""}
        </span>
        {x.status === "new" ? <Due askedAt={x.askedAt} /> : null}
      </p>
      <ol className="flex flex-col gap-3" data-testid="ticket-messages">
        {readMessages(found.messages).map((m) => (
          <li key={m.id} className={`flex flex-col gap-1 rounded-card border border-line p-4 ${m.from === "team" ? "bg-paper-deep" : "bg-paper"}`} data-from={m.from}>
            <p className="text-sm text-ink-soft">
              <b>{m.from === "team" ? "Команда" : "Центр"}</b> · {when(m.at)}
            </p>
            <p className="wrap-anywhere whitespace-pre-wrap">{m.text ?? "Не читается: нет ключа шифрования этого региона."}</p>
          </li>
        ))}
      </ol>
      <Section title="Ответить" hint="Ответ появится в кабинете центра. Тому, кто спрашивал, уйдёт письмо с номером обращения, без текста.">
        <ActionForm action={answerAction} className="flex flex-col gap-3" data-testid="ticket-answer">
          <RepeatKey value={randomUUID()} />
          <input type="hidden" name="ticket" value={x.id} />
          <label className="flex flex-col gap-1">
            Ответ
            <textarea name="text" required maxLength={TEXT_MAX} rows={5} autoComplete="off" className={`${inputCls} py-3`} />
          </label>
          <SubmitButton busy="send" className={`${btnCls} self-start`}>
            Отправить ответ
          </SubmitButton>
        </ActionForm>
        {x.status !== "closed" ? (
          <ActionForm action={closeAction}>
            <input type="hidden" name="ticket" value={x.id} />
            <SubmitButton className={btnGhostCls}>
              {x.status === "new" ? "Закрыть без ответа" : "Закрыть обращение"}
            </SubmitButton>
          </ActionForm>
        ) : null}
      </Section>
    </SuperShell>
  );
}
