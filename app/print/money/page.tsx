// П7 (docs/v3/PRINT.md §5, §7): взаиморасчёты типографии по месяцам — напечатано, доплаты, к выплате, «оплачено», таблица CSV. Денег не переводим:
// это учёт. Наших денег и цены семьи в этих данных нет.
import { PrintEmpty, PrintShell } from "@/components/print-partner/Shell";
import { SurchargeList } from "@/components/print-settle/SurchargeList";
import { say, type Say } from "@/components/print-settle/words";
import { CV3 } from "@/components/center/v3";
import { getT } from "@/lib/i18n/server";
import { partnerPage } from "@/lib/print/gate";
import { printSettle, type SettleMonth, type Surcharge } from "@/lib/print/settle";
import { toPay } from "@/lib/print/settle/month";
import { dayName, monthName, sumIn } from "@/lib/print/settle/show";

export const dynamic = "force-dynamic";

async function load(partnerId: string): Promise<{ months: SettleMonth[]; asks: Surcharge[] } | null> {
  try {
    const settle = printSettle();
    if (!settle) return null;
    const [months, asks] = await Promise.all([settle.months(partnerId), settle.surcharges({ partnerId })]);
    return { months, asks };
  } catch (e) {
    console.error("[print] расчёты:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
    return null;
  }
}

export default async function PrintMoneyPage() {
  const entry = await partnerPage("print_settle");
  const [{ locale }, data] = await Promise.all([getT(), load(entry.partner.id)]);
  const w = say(locale);
  return (
    <PrintShell entry={entry} section="money">
      {!data ? (
        <PrintEmpty text={w("down")} />
      ) : (
        <>
          <p className="text-lg text-ink-soft">{w("lead")}</p>
          {data.months.length ? (
            <>
              <a href="/print/money/csv" download className={`${CV3.ghost} self-start`} data-testid="settle-csv">
                {w("csv")}
              </a>
              <ul className="grid gap-4 lg:grid-cols-2" data-testid="settle-months">
                {data.months.map((m) => (
                  <Month key={`${m.month}-${m.currency}`} m={m} w={w} locale={locale} />
                ))}
              </ul>
            </>
          ) : (
            <PrintEmpty text={w("empty")} />
          )}
          {data.asks.length ? (
            <section className={CV3.card} aria-labelledby="settle-asks">
              <h2 id="settle-asks" className={CV3.h2}>
                {w("asks")}
              </h2>
              <SurchargeList items={data.asks} w={w} locale={locale} withOrder />
            </section>
          ) : null}
        </>
      )}
    </PrintShell>
  );
}

function Month({ m, w, locale }: { m: SettleMonth; w: Say; locale: string }) {
  const money = (n: number) => sumIn(n, m.currency, locale);
  const rows: [string, string | number][] = [
    [w("orders"), m.orders],
    [w("copies"), m.copies],
    [w("sum"), money(m.sum)],
    [w("extra"), money(m.surcharges)],
  ];
  const notes = [m.asked ? w("pending", { n: m.asked }) : null, m.unpriced ? w("unpriced", { n: m.unpriced }) : null, m.defects ? w("defects", { n: m.defects }) : null].filter((x) => x !== null);
  return (
    <li className={CV3.card} data-month={m.month} data-status={m.status}>
      <div>
        <h2 className={`${CV3.h2} first-letter:uppercase`}>{monthName(m.month, locale)}</h2>
        <p className={m.status === "paid" ? "font-semibold text-success" : "text-ink-soft"}>{m.status === "paid" ? w("paid", { date: m.paidAt ? dayName(m.paidAt, locale) : "" }) : w(m.status)}</p>
      </div>
      <dl className="flex flex-col">
        {rows.map(([k, v]) => (
          <div key={k} className="flex flex-wrap items-baseline justify-between gap-x-4 border-b border-line py-2">
            <dt className="text-ink-soft">{k}</dt>
            <dd className="font-semibold text-walnut tabular-nums">{v}</dd>
          </div>
        ))}
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 pt-3">
          <dt className="text-lg font-semibold text-walnut">{w("topay")}</dt>
          <dd className="text-lg font-bold text-walnut tabular-nums" data-testid="settle-topay">
            {money(toPay(m))}
          </dd>
        </div>
      </dl>
      {notes.map((n) => (
        <p key={n} className="text-body-v3 text-ink-soft">
          {n}
        </p>
      ))}
    </li>
  );
}
