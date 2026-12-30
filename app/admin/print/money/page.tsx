// П7 (docs/v3/PRINT.md §5, §7, флаг print_partners_v1): выручка, себестоимость и прибыль по заказам и месяцам, долг типографиям, «Оплачено».
// Только команде с print_money: у типографии и у семьи этих чисел нет нигде.
import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { one, SuperShell, type Search } from "@/app/admin/_ui/SuperShell";
import { Confirm } from "@/components/admin/Confirm";
import { Badge, btnGhostCls, Notice, Section } from "@/components/admin/ui";
import { Fact, NeedCode } from "@/components/print-settle/admin";
import { formatKzt } from "@/lib/payments/plans";
import { printStaffPage } from "@/lib/print/gate";
import { printSettle, type SettleMonth } from "@/lib/print/settle";
import { hasFreshCode, quiet } from "@/lib/print/settle/gate";
import { debts, isMonth, moneyMonths, monthOf, payable, toPay } from "@/lib/print/settle/month";
import { dayName, monthName, sumIn } from "@/lib/print/settle/show";
import { markPaidAction } from "./actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Деньги печати · админка · Книга семьи", robots: { index: false, follow: false } };

const PAGE = "/admin/print/money";
const LINES_MAX = 100;
const PAID_MAX = 12;
const link = "flex min-h-12 items-center self-start text-ink underline underline-offset-4";

export default async function AdminPrintMoneyPage({ searchParams }: { searchParams: Search }) {
  const staff = await printStaffPage("print_money");
  const sp = await searchParams;
  const settle = printSettle();
  const data = settle
    ? await quiet("деньги", async () => {
        const [months, lines, names, charges] = await Promise.all([settle.months(), settle.money(), settle.names(), settle.surcharges({})]);
        return { months, lines, names, asked: charges.filter((c) => c.status === "asked").length };
      })
    : null;
  const shell = (body: ReactNode) => (
    <SuperShell title="Деньги печати" ok={one(sp.ok)} err={one(sp.err)}>
      {body}
    </SuperShell>
  );
  if (!data) return shell(<p className="text-ink-soft">Деньги печати сейчас не прочитать. Обновите страницу через минуту.</p>);

  const fresh = hasFreshCode(staff);
  const nameOf = (id: string) => data.names.get(id) ?? "Типография";
  const owed = debts(data.months);
  const due = data.months.filter((m) => m.status !== "paid" && (toPay(m) > 0 || m.asked || m.unpriced));
  const paid = data.months.filter((m) => m.status === "paid");
  const totals = moneyMonths(data.lines);
  const wanted = one(sp.m);
  const month = isMonth(wanted) ? wanted : totals[0]?.month;
  const total = totals.find((t) => t.month === month);
  const lines = data.lines.filter((l) => monthOf(l.createdAt) === month);

  return shell(
    <>
      {data.asked ? (
        <Notice tone="info">
          <Link href="/admin/print/surcharges" className={link} data-testid="to-surcharges">
            Доплаты ждут ответа: {data.asked}
          </Link>
        </Notice>
      ) : null}

      <Section id="debt" title="Долг типографиям" hint="За отправленные заказы, по дню отправки и времени Алматы. Деньги переводите сами, здесь только отметка.">
        {owed.length ? (
          <dl data-testid="print-debts">
            {owed.map((d) => (
              <Fact key={`${d.partnerId}-${d.currency}`} name={nameOf(d.partnerId)} strong>
                {sumIn(d.sum, d.currency, "ru")}
              </Fact>
            ))}
          </dl>
        ) : (
          <p className="text-ink-soft">Сейчас мы никому не должны.</p>
        )}
        {due.some((m) => m.status === "closed") ? <NeedCode next={PAGE} fresh={fresh} what="Чтобы отметить оплату" /> : null}
        {due.length ? (
          <ul className="flex flex-col" data-testid="print-due">
            {due.map((m) => (
              <PartnerMonth key={`${m.partnerId}-${m.month}-${m.currency}`} m={m} name={nameOf(m.partnerId)} canPay={fresh && payable(data.months, m) !== null} />
            ))}
          </ul>
        ) : null}
        {paid.length ? (
          <details className="disclosure" data-testid="print-paid">
            <summary className="flex min-h-12 cursor-pointer items-center text-ink underline underline-offset-4">Оплаченные месяцы</summary>
            <ul className="flex flex-col">
              {paid.slice(0, PAID_MAX).map((m) => (
                <PartnerMonth key={`${m.partnerId}-${m.month}-${m.currency}`} m={m} name={nameOf(m.partnerId)} canPay={false} />
              ))}
            </ul>
            {paid.length > PAID_MAX ? <p className="text-sm text-ink-soft">Остальные — в таблице.</p> : null}
          </details>
        ) : null}
        {data.months.length ? (
          <a href={`${PAGE}/csv?what=partners`} download className={btnGhostCls} data-testid="csv-partners">
            Таблица по типографиям (CSV)
          </a>
        ) : null}
        <Link href="/admin/print/surcharges" className={link}>
          Все доплаты
        </Link>
      </Section>

      <Section id="ours" title="Наши деньги" hint="По дню оплаты заказа. Возврат семье и доплата типографии уменьшают прибыль.">
        {total && month ? (
          <>
            {totals.length > 1 ? (
              <nav aria-label="Месяц" className="flex flex-wrap gap-2">
                {totals.slice(0, 12).map((t) => (
                  <Link key={t.month} href={`${PAGE}?m=${t.month}#ours`} aria-current={t.month === month ? "page" : undefined} className={`${btnGhostCls} ${t.month === month ? "font-bold" : ""}`}>
                    {monthName(t.month, "ru")}
                  </Link>
                ))}
              </nav>
            ) : null}
            <div data-testid="print-total" data-month={month}>
              <h3 className="font-medium text-ink first-letter:uppercase">{monthName(month, "ru")}</h3>
              <dl>
                <Fact name="Заказов и книг">{`${total.orders} и ${total.copies}`}</Fact>
                <Fact name="Выручка">{formatKzt(total.revenueKzt)}</Fact>
                <Fact name="Себестоимость">{formatKzt(total.costKzt)}</Fact>
                {total.surchargeKzt ? <Fact name="Доплаты типографиям">{formatKzt(total.surchargeKzt)}</Fact> : null}
                {total.refundKzt ? <Fact name="Вернули семьям (из выручки уже вычли)">{formatKzt(total.refundKzt)}</Fact> : null}
                <Fact name="Прибыль" strong>
                  {formatKzt(total.profitKzt)}
                </Fact>
              </dl>
              {total.noMoney ? <p className="text-sm text-ink-soft">Без расчёта: {total.noMoney}. Это книги из пакетов центров и старые заказы, в суммы они не входят.</p> : null}
            </div>
            <ul className="flex flex-col" data-testid="print-lines">
              {lines.slice(0, LINES_MAX).map((l) => (
                <li key={l.id} className="flex flex-col border-b border-line py-3 last:border-b-0" data-order={l.number}>
                  <span className="flex items-baseline justify-between gap-3">
                    <span className="font-medium text-ink">Заказ № {l.number}</span>
                    <span className="font-bold text-ink tabular-nums">{l.money ? formatKzt(l.profitKzt) : "без расчёта"}</span>
                  </span>
                  {l.money ? (
                    <span className="text-sm text-ink-soft tabular-nums">
                      Выручка {formatKzt(l.revenueKzt)}, себестоимость {formatKzt(l.costKzt)}
                      {l.surchargeKzt ? `, доплата ${formatKzt(l.surchargeKzt)}` : ""}
                      {l.refundKzt ? `, вернули ${formatKzt(l.refundKzt)}` : ""}
                    </span>
                  ) : null}
                  <span className="text-sm text-ink-soft">{l.partnerId ? nameOf(l.partnerId) : "Печатаем сами"}</span>
                </li>
              ))}
            </ul>
            {lines.length > LINES_MAX ? <p className="text-sm text-ink-soft">Показаны последние {LINES_MAX}. Все заказы — в таблице.</p> : null}
            <a href={`${PAGE}/csv?what=orders`} download className={btnGhostCls} data-testid="csv-orders">
              Таблица по заказам (CSV)
            </a>
          </>
        ) : (
          <p className="text-ink-soft">Оплаченных заказов на печать пока нет.</p>
        )}
      </Section>
    </>,
  );
}

const STATE = { open: { word: "Месяц идёт", tone: "info" }, closed: { word: "Ждёт оплаты", tone: "near" }, paid: { word: "Оплачено", tone: "ok" } } as const;

function PartnerMonth({ m, name, canPay }: { m: SettleMonth; name: string; canPay: boolean }) {
  const { word, tone } = STATE[m.status];
  const money = (n: number) => sumIn(n, m.currency, "ru");
  const title = monthName(m.month, "ru");
  return (
    <li className="flex flex-col gap-2 border-b border-line py-4 last:border-b-0" data-month={m.month} data-status={m.status}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-medium text-ink">
          {name}, {title}
        </span>
        <Badge tone={tone}>{m.status === "paid" && m.paidAt ? `${word} ${dayName(m.paidAt, "ru")}` : word}</Badge>
      </div>
      <dl>
        <Fact name="Заказов и книг">{`${m.orders} и ${m.copies}`}</Fact>
        <Fact name="За печать">{money(m.sum)}</Fact>
        <Fact name="Доплаты">{money(m.surcharges)}</Fact>
        <Fact name="К выплате" strong>
          {money(toPay(m))}
        </Fact>
      </dl>
      {m.asked ? <p className="text-sm text-ink-soft">Доплат без ответа: {m.asked}. Сначала ответьте на них.</p> : null}
      {m.unpriced ? <p className="text-sm text-danger">Заказов без суммы: {m.unpriced}. В «К выплате» их нет, договоритесь о цене отдельно.</p> : null}
      {m.defects ? <p className="text-sm text-ink-soft">Сейчас в браке: {m.defects}. Платим один раз, перепечатка за счёт типографии.</p> : null}
      {canPay ? (
        <Confirm
          action={markPaidAction}
          fields={{ partner: m.partnerId, month: m.month, currency: m.currency }}
          label="Отметить оплату"
          yes="Да, оплачено"
          busy="save"
          testId="mark-paid"
          question={
            <p>
              {name}, {title}: {money(toPay(m))}. Отмечайте после перевода. Итог месяца больше не изменится, снять отметку нельзя.
            </p>
          }
        />
      ) : null}
    </li>
  );
}
