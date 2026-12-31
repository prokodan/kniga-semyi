// П2 (docs/v3/PRINT.md §5): список заказов типографии. Просроченные сверху; партнёр — всегда из входа.
import { randomUUID } from "node:crypto";
import Link from "next/link";
import type { ReactNode } from "react";
import { acceptManyAction } from "@/app/print/orders/actions";
import { CV3 } from "@/components/center/v3";
import { can } from "@/lib/authz/can";
import type { PartnerEntry } from "@/lib/authz/server";
import { printOrders } from "@/lib/db/print/orders";
import { getT } from "@/lib/i18n/server";
import { PRINT_TABS } from "@/lib/print/flow";
import { forPartner, type PartnerOrder } from "@/lib/print/orders";
import { deadlineOf, DUE_FILTERS, DUE_TABS, lateFirst, PAGE_SIZE, queueFilter, readQueue, TABS } from "@/lib/print/partner/queue";
import { day, money, STATUS_KEY } from "@/lib/print/partner/show";
import { PickForm } from "./PickForm";
import { PrintEmpty } from "./Shell";

const GOOD = "rounded-card-v3 border border-line bg-linen px-4 py-3 text-walnut";
const num = (v: string | string[] | undefined): number => (typeof v === "string" && /^\d{1,3}$/.test(v) ? Number(v) : 0);

export async function OrderQueue({ entry, raw }: { entry: PartnerEntry; raw: Record<string, string | string[] | undefined> }) {
  const { t } = await getT();
  const orders = printOrders();
  if (!orders) return <PrintEmpty text={t("pp.down")} />;
  const q = readQueue(raw);
  const now = new Date();
  const partnerId = entry.partner.id;
  const filter = queueFilter(q, partnerId, now);
  const [counts, rows, total] = await Promise.all([
    Promise.all(TABS.map((tab) => orders.count({ partnerId, statuses: PRINT_TABS[tab] }))),
    q.badNumber ? [] : orders.list({ ...filter, limit: PAGE_SIZE, offset: q.number === null ? (q.page - 1) * PAGE_SIZE : 0 }),
    q.badNumber || q.number !== null ? 0 : orders.count(filter),
  ]);
  const list = lateFirst(rows.map(forPartner), now);
  const searching = q.number !== null || q.badNumber;
  const pick = q.tab === "new" && !searching && list.length > 1 && can(entry.actor, { action: "print_accept", partner: entry.partner }) === "ok";
  const page = (p: number) => `/print?${new URLSearchParams({ tab: q.tab, ...(q.due ? { due: q.due } : {}), p: String(p) })}`;
  const [done, rest] = [num(raw.done), num(raw.rest)];
  const empty = q.badNumber ? t("pp.find.bad") : q.number !== null ? t("pp.find.none", { n: q.number }) : t(q.due ? "pp.empty.due" : `pp.empty.${q.tab}`);
  const cards = (
    <ul className="flex flex-col gap-3" data-testid="print-orders">
      {list.map((o) => (
        <OrderCard key={o.id} o={o} now={now} pick={pick} />
      ))}
    </ul>
  );

  return (
    <>
      <nav aria-label={t("pp.nav.orders")} className={CV3.tabs} data-testid="print-tabs">
        {TABS.map((tab, i) => (
          <Link key={tab} href={`/print?tab=${tab}`} aria-current={!searching && tab === q.tab ? "page" : undefined} className={`${CV3.tab} ${!searching && tab === q.tab ? CV3.tabOn : CV3.tabOff}`} data-tab={tab}>
            {t(`pp.tab.${tab}`)}
            {counts[i] ? <span className="ml-2 font-normal tabular-nums">{counts[i]}</span> : null}
          </Link>
        ))}
      </nav>
      <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between">
        <form action="/print" className="flex items-end gap-2" role="search">
          <label className="flex min-w-0 flex-1 flex-col gap-1 text-walnut">
            {t("pp.find")}
            <input name="n" inputMode="numeric" maxLength={12} defaultValue={q.number ?? ""} className={CV3.input} data-testid="print-find" />
          </label>
          <button type="submit" className={CV3.ghost}>
            {t("pp.find.go")}
          </button>
        </form>
        {!searching && DUE_TABS.includes(q.tab) ? (
          <nav aria-label={t("pp.due")} className="flex flex-wrap items-center gap-x-4 gap-y-1" data-testid="print-due">
            <span className="text-ink-soft">{t("pp.due")}:</span>
            {[null, ...DUE_FILTERS].map((d) => (
              <Link
                key={d ?? "any"}
                href={d ? `/print?tab=${q.tab}&due=${d}` : `/print?tab=${q.tab}`}
                aria-current={d === q.due ? "true" : undefined}
                className={`flex min-h-12 items-center underline-offset-4 ${d === q.due ? "font-semibold text-walnut" : "text-ink-soft underline"}`}
              >
                {t(`pp.due.${d ?? "any"}`)}
              </Link>
            ))}
          </nav>
        ) : null}
      </div>

      {done > 0 ? (
        <p role="status" className={GOOD} data-testid="print-picked">
          {t("pp.pick.done", { n: done })}
        </p>
      ) : null}
      {rest > 0 ? (
        <p role="alert" className={CV3.error} data-testid="print-picked-rest">
          {t("pp.pick.rest", { n: rest })}
        </p>
      ) : null}
      {raw.r === "none" || raw.r === "denied" ? (
        <p role="alert" className={CV3.error}>
          {t(raw.r === "none" ? "pp.pick.none" : "pp.r.denied")}
        </p>
      ) : null}

      {list.length === 0 ? (
        <PrintEmpty text={empty} />
      ) : pick ? (
        <PickForm key={list.map((o) => o.id).join()} action={acceptManyAction} repeatKey={randomUUID()}>
          {cards}
        </PickForm>
      ) : (
        cards
      )}
      {searching ? (
        <Link href="/print" className="flex min-h-12 items-center self-start text-ink-soft underline underline-offset-4">
          {t("pp.find.clear")}
        </Link>
      ) : null}
      {total > PAGE_SIZE ? (
        <nav className="flex flex-wrap gap-3">
          {q.page > 1 ? (
            <Link href={page(q.page - 1)} className={CV3.ghost}>
              {t("pp.more.prev")}
            </Link>
          ) : null}
          {q.page * PAGE_SIZE < total ? (
            <Link href={page(q.page + 1)} className={CV3.ghost}>
              {t("pp.more.next")}
            </Link>
          ) : null}
        </nav>
      ) : null}
    </>
  );
}

async function OrderCard({ o, now, pick }: { o: PartnerOrder; now: Date; pick: boolean }) {
  const { t, tp, locale } = await getT();
  const due = deadlineOf(o, now);
  const facts: ReactNode[] = [t(`pp.kind.${o.kind}`), o.pages ? tp("pp.pages", o.pages) : null, tp("pp.copies", o.copies)].filter(Boolean);
  return (
    <li className={`flex items-stretch gap-1 rounded-card-v3 border bg-paper ${due?.late ? "border-danger/60" : "border-line"}`} data-order={o.number} data-late={due?.late ? "" : undefined}>
      {pick ? (
        <label className="flex min-w-12 cursor-pointer items-center justify-center pl-3">
          <input type="checkbox" name="pick" value={`${o.id}:${o.rev}`} aria-label={t("pp.pick", { n: o.number })} className="size-6 accent-copper" />
        </label>
      ) : null}
      <Link href={`/print/orders/${o.id}`} className="flex min-w-0 flex-1 flex-col gap-1 p-4 sm:flex-row sm:items-center sm:gap-6">
        <span className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="flex flex-wrap items-baseline gap-x-3">
            <span className="text-lg font-semibold text-walnut">{t("pp.order", { n: o.number })}</span>
            <span className="text-ink-soft">{t(STATUS_KEY[o.status])}</span>
          </span>
          <span className="text-walnut">{facts.join(" · ")}</span>
        </span>
        <span className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 sm:flex-col sm:items-end">
          {o.sum !== null && o.currency ? <span className="font-semibold text-walnut tabular-nums">{money(o.sum, o.currency, locale)}</span> : null}
          {due ? (
            <span className={due.late ? "text-danger" : "text-ink-soft"}>
              {due.late ? <span className="font-semibold">{`${t("pp.late")} · `}</span> : null}
              {t(`pp.till.${due.what}`, { date: day(due.at, locale) })}
            </span>
          ) : null}
        </span>
      </Link>
    </li>
  );
}
