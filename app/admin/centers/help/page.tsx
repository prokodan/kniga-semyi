// Ц8 (флаг centers_v1, docs/v3/CENTERS.md §12.5): обращения центров. Сверху те, что ждут ответа, — раньше срок, выше строка.
import type { Metadata } from "next";
import Link from "next/link";
import { Notice, Section } from "@/components/admin/ui";
import { StatusChip } from "@/components/center/StatusChip";
import { STATUS } from "@/lib/centers/status";
import { answerBy, isLate } from "@/lib/centers/tickets";
import { requireCareStore, type TeamTicket } from "@/lib/db/centers/care";
import { makeT } from "@/lib/i18n/translate";
import { one, type Search } from "../../_ui/SuperShell";
import { centersPage } from "../_lib/gate";
import { CentersShell } from "../_ui/CentersShell";
import { Due } from "./Due";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Обращения центров · центры · Книга семьи", robots: { index: false, follow: false } };

const t = makeT("ru");

const Row = ({ x }: { x: TeamTicket }) => (
  <li data-ticket={x.status} data-late={x.status === "new" && isLate(x.askedAt)}>
    <Link href={`/admin/centers/help/${x.id}`} className="flex min-h-16 flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-card border border-line bg-paper p-4">
      <span>
        <span className="text-lg font-semibold underline underline-offset-4">
          № {x.number} · {x.orgName}
        </span>
        <span className="block text-ink-soft">
          {t(`cd.h.topic.${x.topic}`)}
          {x.bookNumber ? ` · книга № ${x.bookNumber}` : ""}
        </span>
      </span>
      <span className="flex flex-col gap-1">
        <StatusChip status={STATUS.ticket[x.status]} t={t} />
        {x.status === "new" ? <Due askedAt={x.askedAt} /> : null}
      </span>
    </Link>
  </li>
);

export default async function Page({ searchParams }: { searchParams: Search }) {
  await centersPage("orgs_help");
  const store = requireCareStore();
  const [sp, waiting, all] = await Promise.all([searchParams, store.teamTickets("new", 200), store.teamTickets(null, 100)]);
  const rest = all.filter((x) => x.status !== "new");
  const queue = waiting.toSorted((a, b) => answerBy(a.askedAt).localeCompare(answerBy(b.askedAt)) || a.askedAt.localeCompare(b.askedAt));
  return (
    <CentersShell title="Обращения центров" tab="help" ok={one(sp.ok)} err={one(sp.err)}>
      <Section title="Ждут ответа" hint="Центру обещан ответ за один рабочий день, пн–пт.">
        {queue.length ? (
          <ul className="flex flex-col gap-3" data-testid="tickets-waiting">
            {queue.map((x) => (
              <Row key={x.id} x={x} />
            ))}
          </ul>
        ) : (
          <Notice tone="info">Все ответы даны. Новое обращение появится здесь, а в бот придёт одна строка без имён и текста.</Notice>
        )}
      </Section>
      {rest.length > 0 ? (
        <Section title="Отвеченные и закрытые">
          <ul className="flex flex-col gap-3" data-testid="tickets-done">
            {rest.map((x) => (
              <Row key={x.id} x={x} />
            ))}
          </ul>
        </Section>
      ) : null}
    </CentersShell>
  );
}
