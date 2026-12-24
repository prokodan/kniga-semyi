// Ц7 (флаг centers_v1, docs/v3/CENTERS.md §8.2–§8.3): «Баланс» — сколько книг осталось, счета, книги без первой главы, история. Главное действие
// одно — «Купить книги». Цен на этой странице нет: они в форме заказа и в счёте.
import type { Metadata } from "next";
import Link from "next/link";
import { Confirm } from "@/components/center/money/Confirm";
import { SetupNext } from "@/components/center/setup/SetupNext";
import { CenterShell } from "@/components/center/Shell";
import { StatusChip } from "@/components/center/StatusChip";
import { CV3 } from "@/components/center/v3";
import { centerPage } from "@/lib/centers/gate";
import { itemOf } from "@/lib/centers/prices";
import { CENTER } from "@/lib/centers/settings";
import { STATUS } from "@/lib/centers/status";
import { daysAgo, requireMoneyStore } from "@/lib/db/centers/money";
import { getT } from "@/lib/i18n/server";
import { formatKzt } from "@/lib/payments/plans";
import { BALANCE_UNITS, type OrgBalanceMove } from "@/lib/types";
import { cancelInvoiceAction, freeBookAction } from "./actions";
import { BalanceNoteLine } from "./Note";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT()).t("ce.nav.balance"), robots: { index: false, follow: false } };
}

const SMALL = "text-body-v3 text-ink-soft";
const signed = (n: number) => (n > 0 ? `+${n}` : `${n}`.replace("-", "−"));
/** Списание меняет отложенное, остальное — то, что можно начать. */
const change = (m: OrgBalanceMove) => (m.d_available !== 0 ? m.d_available : m.d_held);

export default async function BalancePage({ searchParams }: { searchParams: Promise<{ r?: string; setup?: string }> }) {
  const { org } = await centerPage("org_money");
  const [{ r, setup }, { t, tp, locale }] = await Promise.all([searchParams, getT()]);
  const free = org.billing === "free";
  if (free) {
    return (
      <CenterShell title={t("ce.nav.balance")} tab="balance" demoToggle={false}>
        <section className={CV3.card} data-testid="balance-free">
          <p className="text-lg text-walnut">{t("cm.b.free")}</p>
          <p className={SMALL}>{t("cm.b.free.spent")}</p>
        </section>
        <SetupNext on={setup} t={t} />
      </CenterShell>
    );
  }

  const store = requireMoneyStore();
  const [rows, spent, invoices, waiting, history] = await Promise.all([
    store.balance(org.id),
    store.spent(org.id),
    store.invoices(org.id),
    store.waiting(org.id, daysAgo(CENTER.releaseKioskDays)),
    store.history(org.id, 30),
  ]);
  const book = rows.find((b) => b.unit === "book");
  const left = book?.available ?? 0;
  const also = BALANCE_UNITS.flatMap((u) => (u === "book" ? [] : rows.filter((b) => b.unit === u && b.available + b.held > 0)));
  const day = (at: string) => new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", timeZone: org.tz }).format(new Date(at));

  return (
    <CenterShell title={t("ce.nav.balance")} tab="balance" demoToggle={false}>
      <p className="text-lg text-ink-soft">{t("cm.b.lead")}</p>
      <BalanceNoteLine r={r} t={t} />

      <section className={CV3.card} aria-labelledby="balance-now" data-testid="balance-now" data-left={left}>
        <h2 id="balance-now" className={CV3.eyebrow}>
          {t("cm.b.now")}
        </h2>
        <p className="font-display text-5xl leading-tight font-bold text-walnut">{tp("cm.b.left", left)}</p>
        <p className="text-lg text-walnut">{t("cm.b.row", { held: book?.held ?? 0, spent })}</p>
        <p className={SMALL}>{t("cm.b.row.hint")}</p>
        {left <= CENTER.lowBalance && (
          <p role="status" className="rounded-card-v3 border border-gold bg-linen px-4 py-3 text-walnut" data-testid="balance-low">
            {left === 0 ? t("cm.b.none") : tp("cm.b.low", left)}
          </p>
        )}
        <Link href="/center/balance/buy" className={`${CV3.btn} mt-2 self-start`} data-testid="balance-buy">
          {t("cm.b.buy")}
        </Link>
        <p className={SMALL}>{t("cm.b.buy.hint")}</p>
      </section>

      {also.length > 0 && (
        <section className="flex flex-col gap-3" aria-labelledby="balance-also">
          <h2 id="balance-also" className={CV3.h2}>
            {t("cm.b.also")}
          </h2>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {also.map((b) => (
              <li key={b.unit} className={CV3.tile}>
                <span className="text-3xl font-semibold text-walnut">{b.available}</span>
                <span className="text-ink-soft">{t(`cm.unit.${b.unit}`)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="flex flex-col gap-3" aria-labelledby="balance-invoices">
        <h2 id="balance-invoices" className={CV3.h2}>
          {t("cm.inv.title")}
        </h2>
        {invoices.length === 0 ? (
          <p className={CV3.empty}>{t("cm.inv.none")}</p>
        ) : (
          <ul className="flex flex-col gap-3" data-testid="invoice-list">
            {invoices.map((i) => (
              <li key={i.id} className={CV3.card} data-invoice={i.status}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-lg font-semibold text-walnut">
                    {t("cm.inv.n", { n: i.number })} <span className="font-normal text-ink-soft">{t("cm.inv.of", { date: day(i.created_at) })}</span>
                  </h3>
                  <span className="text-xl font-semibold text-walnut">{formatKzt(i.total_kzt)}</span>
                </div>
                <StatusChip status={STATUS.invoice[i.status]} t={t} />
                <ul className="text-body-v3 text-ink-soft">
                  {i.lines.map((l) => {
                    const item = itemOf(l.sku);
                    return (
                      <li key={l.sku}>
                        {item ? t(`cm.item.${item}`) : l.title}: {l.qty}
                      </li>
                    );
                  })}
                </ul>
                {i.demo && i.status !== "cancelled" && <p className="font-semibold text-danger">{t("cm.inv.demo")}</p>}
                <div className="flex flex-wrap items-start gap-x-5 gap-y-1">
                  <a href={`/api/center/invoices/${i.id}/pdf`} target="_blank" rel="noopener" className="flex min-h-12 items-center text-walnut underline underline-offset-4" data-testid="invoice-pdf">
                    {t("cm.inv.open")}
                  </a>
                  {i.status === "issued" && (
                    <Confirm open={t("cm.inv.cancel")} text={t("cm.inv.cancel.text", { n: i.number })} yes={t("cm.inv.cancel.yes")} id={i.id} action={cancelInvoiceAction} testId="invoice-cancel" />
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {waiting.length > 0 && (
        <section className="flex flex-col gap-3" aria-labelledby="balance-waiting" data-testid="balance-waiting">
          <h2 id="balance-waiting" className={CV3.h2}>
            {t("cm.w.title")}
          </h2>
          <p className={SMALL}>{tp("cm.w.text", CENTER.releaseKioskDays)}</p>
          <ul className="flex flex-col gap-3">
            {waiting.map((w) => (
              <li key={w.id} className={CV3.card}>
                <p className="text-lg text-walnut">
                  {t("cm.w.book", { n: w.number })} <span className="text-ink-soft">{t("cm.w.since", { date: day(w.created_at) })}</span>
                </p>
                <Confirm open={t("cm.w.free")} text={t("cm.w.free.text", { n: w.number })} yes={t("cm.w.free.yes")} id={w.id} action={freeBookAction} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="flex flex-col gap-3" aria-labelledby="balance-history">
        <h2 id="balance-history" className={CV3.h2}>
          {t("cm.h.title")}
        </h2>
        {history.length === 0 ? (
          <p className={CV3.empty}>{t("cm.h.none")}</p>
        ) : (
          <ul className="flex flex-col divide-y divide-line rounded-card-v3 border border-line bg-paper" data-testid="balance-history">
            {history.map((m) => (
              <li key={m.id} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-4 py-3">
                <span className="min-w-0 text-walnut">
                  {t(`cm.h.${m.kind}`)}
                  <span className={`block ${SMALL}`}>
                    {t(`cm.unit.${m.unit}`)} · {day(m.at)}
                  </span>
                </span>
                <span className="text-right text-lg font-semibold text-walnut">
                  {signed(change(m))}
                  <span className={`block font-normal ${SMALL}`}>{t("cm.h.left", { n: m.after_available })}</span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
      <SetupNext on={setup} t={t} />
    </CenterShell>
  );
}
