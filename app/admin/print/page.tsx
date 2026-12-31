// П3 (docs/v3/PRINT.md §5–§6, флаг print_partners_v1): заказы печати у всех партнёров — что просрочено, где проблема, что дальше. Без цен: экран
// видит и поддержка. П6: здесь заказы и семей, и центров; заявки центров сводим с очередью при каждом взгляде.
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Badge, btnGhostCls, fmtTime, inputCls, Notice, Section } from "@/components/admin/ui";
import { one, SuperShell, type Search } from "@/app/admin/_ui/SuperShell";
import { syncCenterPrints } from "@/lib/centers/print-orders";
import { printAdmin } from "@/lib/db/print/admin";
import { printOrders } from "@/lib/db/print/orders";
import { quiet } from "@/lib/print/admin/gate";
import { deadline, lateBy } from "@/lib/print/admin/overdue";
import { findOrder, QUEUE_TABS, readQueue, type QueueTab } from "@/lib/print/admin/queue";
import { statusTone } from "@/lib/print/admin/status-tone";
import { count, country, KIND, STATUS, TAB } from "@/lib/print/admin/words";
import { printStaffPage } from "@/lib/print/gate";
import { isPartnerId } from "@/lib/print/partners";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Заказы партнёрам · админка · Книга семьи", robots: { index: false, follow: false } };

const TABS: Readonly<Record<QueueTab, string>> = { ...TAB, late: "Просрочены" };
const EMPTY: Readonly<Record<QueueTab, string>> = {
  late: "Просрочек нет.",
  new: "Новых заказов нет.",
  work: "В работе ничего нет.",
  ready: "Готовых книг, которые ждут отправки, нет.",
  sent: "Отправленных ещё нет.",
  problems: "Проблем нет.",
};

export default async function AdminPrintPage({ searchParams }: { searchParams: Search }) {
  await printStaffPage("print_orders");
  await syncCenterPrints();
  const sp = await searchParams;
  const partnerId = isPartnerId(one(sp.partner)) ? one(sp.partner) : undefined;
  const wanted = QUEUE_TABS.find((t) => t === one(sp.tab)) ?? null;
  const page = Math.max(1, Math.min(1000, Number(one(sp.page)) || 1));
  const asked = (one(sp.n) ?? "").replace(/\D/g, "");
  const orders = printOrders();
  if (asked && orders) {
    const found = await quiet("поиск заказа", () => findOrder(orders, Number(asked.slice(0, 9))));
    if (found) redirect(`/admin/print/orders/${found.id}`);
  }
  const now = new Date();
  const [queue, cards] = await Promise.all([orders ? quiet("очередь печати", () => readQueue(orders, { tab: wanted, page, now, ...(partnerId ? { partnerId } : {}) })) : null, quiet("партнёры", async () => (await printAdmin()?.partners()) ?? [])]);
  const names = new Map((cards ?? []).map((c) => [c.partner.id, c.partner.name]));
  const link = (o: { tab: QueueTab; page?: number }) => `/admin/print?${new URLSearchParams({ tab: o.tab, ...(partnerId ? { partner: partnerId } : {}), ...(o.page && o.page > 1 ? { page: String(o.page) } : {}) })}`;
  return (
    <SuperShell title="Заказы партнёрам" ok={one(sp.ok)} err={one(sp.err)}>
      <form method="get" action="/admin/print" role="search" className="flex flex-col gap-3 sm:flex-row sm:items-end">
        {wanted ? <input type="hidden" name="tab" value={wanted} /> : null}
        {(cards?.length ?? 0) > 1 ? (
          <label className="flex flex-1 flex-col gap-1">
            <span className="font-medium text-ink">Партнёр</span>
            <select name="partner" defaultValue={partnerId ?? ""} className={inputCls}>
              <option value="">Все партнёры</option>
              {cards?.map((c) => (
                <option key={c.partner.id} value={c.partner.id}>
                  {c.partner.name}
                </option>
              ))}
            </select>
          </label>
        ) : null}
        <label className="flex flex-1 flex-col gap-1">
          <span className="font-medium text-ink">Номер заказа</span>
          <input name="n" inputMode="numeric" defaultValue={asked} autoComplete="off" className={inputCls} data-testid="print-search" />
        </label>
        <button type="submit" className={btnGhostCls}>
          Показать
        </button>
      </form>
      {asked ? <Notice tone="info">Заказа № {asked} нет. Проверьте номер: он на упаковочном листе и в письме партнёра.</Notice> : null}

      {!queue ? (
        <Notice tone="err">Заказы сейчас не прочитать. Обновите страницу через минуту.</Notice>
      ) : (
        <>
          <nav aria-label="Состояние заказов" className="flex flex-wrap gap-2" data-testid="print-tabs">
            {QUEUE_TABS.map((t) => (
              <Link
                key={t}
                href={link({ tab: t })}
                aria-current={t === queue.tab ? "page" : undefined}
                className={`inline-flex min-h-12 items-center gap-2 rounded-button border px-4 ${t === queue.tab ? "border-ink bg-paper-deep font-semibold text-ink" : "border-line text-ink-soft"}`}
              >
                {TABS[t]}
                <span className={`tabular-nums ${queue.counts[t] && (t === "late" || t === "problems") ? "font-semibold text-danger" : "text-muted"}`}>{queue.counts[t]}</span>
              </Link>
            ))}
          </nav>
          <Section title={TABS[queue.tab]} hint={queue.tab === "late" ? "Партнёр не принял заказ за 24 рабочих часа или книга не отправлена к обещанному дню." : undefined}>
            {queue.rows.length ? (
              <ul className="flex flex-col gap-3" data-testid="print-queue">
                {queue.rows.map((o) => {
                  const late = lateBy(o, now);
                  const due = deadline(o);
                  return (
                    <li key={o.id} data-order={o.number}>
                      <Link href={`/admin/print/orders/${o.id}`} className="flex min-h-16 flex-col gap-1 rounded-card border border-line p-4">
                        <span className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-lg font-semibold text-ink">№ {o.number}</span>
                          <Badge tone={statusTone(o.status)}>{STATUS[o.status]}</Badge>
                        </span>
                        <span className="text-ink-soft">
                          «{KIND[o.kind]}», {count(o.copies, "книга", "книги", "книг")}
                          {o.pages ? `, ${o.pages} стр.` : ""}, {country(o.country)}
                          {o.source === "center" ? ", центр" : ""}
                          {o.demo ? ", пробный" : ""}
                        </span>
                        <span className="text-sm text-muted">{o.partner_id ? `Партнёр «${names.get(o.partner_id) ?? "закрыт"}»` : "Партнёра нет"}</span>
                        {late && due ? (
                          <span className="text-sm font-medium text-danger">{late === "accept" ? `Не принят, ждали до ${fmtTime(due.toISOString())}` : `Срок отправки был ${fmtTime(due.toISOString())}`}</span>
                        ) : due ? (
                          <span className="text-sm text-muted">{o.status === "new" ? "Ждём ответа до" : "Отправить до"} {fmtTime(due.toISOString())}</span>
                        ) : null}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="text-ink-soft">{EMPTY[queue.tab]} {Object.values(queue.counts).some(Boolean) ? "" : "Первый заказ появится, когда семья оплатит печать или центр закажет её. Печать, которую оплатили раньше, — в пункте «Печать»."}</p>
            )}
            {queue.page > 1 || queue.more ? (
              <div className="flex gap-2">
                {queue.page > 1 ? (
                  <Link href={link({ tab: queue.tab, page: queue.page - 1 })} className={btnGhostCls}>
                    Назад
                  </Link>
                ) : null}
                {queue.more ? (
                  <Link href={link({ tab: queue.tab, page: queue.page + 1 })} className={btnGhostCls}>
                    Дальше
                  </Link>
                ) : null}
              </div>
            ) : null}
          </Section>
        </>
      )}
    </SuperShell>
  );
}
