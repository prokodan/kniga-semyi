// П7 (docs/v3/PRINT.md §7): арифметика расчётов — чистые функции, без базы и окружения.
//   • Причитается за тираж, который партнёр отправил. Месяц — по ПЕРВОЙ отправке, по Алматы: перепечатка брака — за счёт типографии, второй
//     раз её не считаем, и из закрытого месяца заказ не уходит.
//   • Вернули семье деньги после печати — партнёру всё равно должны: книгу он напечатал. Это наш убыток, он виден в наших деньгах.
//   • Отменённый и неотправленный заказ в расчёт не входит.
//   • Доплата — только принятая и только того партнёра, который напечатал.
import type { SettleMonth, Surcharge } from "./index";
import type { SaleLine, SettleLine } from "./store";

/** Алматы: UTC+5 круглый год */
const ZONE = 5 * 3_600_000;
/** «2027-01» — месяц по Алматы. */
export const monthOf = (at: string | Date): string => new Date(new Date(at).getTime() + ZONE).toISOString().slice(0, 7);
export const isMonth = (v: unknown): v is string => typeof v === "string" && /^20\d{2}-(0[1-9]|1[0-2])$/.test(v);
export const cents = (n: number): number => Math.round(n * 100) / 100;

const keyOf = (m: Pick<SettleMonth, "partnerId" | "month" | "currency">): string => `${m.partnerId}|${m.month}|${m.currency}`;
const newestFirst = (a: SettleMonth, b: SettleMonth): number =>
  b.month.localeCompare(a.month) || a.partnerId.localeCompare(b.partnerId) || a.currency.localeCompare(b.currency);

/** Доплаты, которые относятся к отправленным тиражам: своего партнёра, принятые или ещё без ответа. */
const chargesOf = (l: SettleLine, all: readonly Surcharge[]): Surcharge[] =>
  all.filter((s) => s.printOrderId === l.id && s.partnerId === l.partnerId && (s.status === "accepted" || s.status === "asked"));

/** Месяцы всех партнёров, новые первыми. «Оплачено» — замороженные цифры из paid. */
export function settleMonths(lines: readonly SettleLine[], surcharges: readonly Surcharge[], paid: readonly SettleMonth[], now: Date): SettleMonth[] {
  const at = monthOf(now);
  const by = new Map<string, SettleMonth & { defects: number; unpriced: number; asked: number }>();
  const row = (l: SettleLine, currency: string) => {
    const id = { partnerId: l.partnerId, month: monthOf(l.sentAt), currency };
    let r = by.get(keyOf(id));
    if (!r) {
      r = { ...id, orders: 0, copies: 0, sum: 0, surcharges: 0, status: id.month < at ? "closed" : "open", paidAt: null, defects: 0, unpriced: 0, asked: 0 };
      by.set(keyOf(id), r);
    }
    return r;
  };
  for (const l of lines) {
    const r = row(l, l.currency);
    r.orders++;
    r.copies += l.copies;
    r.sum = cents(r.sum + (l.sum ?? 0));
    if (l.sum === null) r.unpriced++;
    if (l.status === "defect") r.defects++;
    for (const s of chargesOf(l, surcharges)) {
      const c = row(l, s.currency);
      if (s.status === "asked") c.asked++;
      else c.surcharges = cents(c.surcharges + s.amount);
    }
  }
  for (const p of paid) by.set(keyOf(p), { ...p, defects: 0, unpriced: 0, asked: 0 });
  return [...by.values()].sort(newestFirst);
}

/**
 * Можно ли отметить «оплачено»: месяц закончился, ещё не отмечен, есть за что платить и все просьбы о доплате решены. null — нельзя.
 */
export function payable(months: readonly SettleMonth[], o: { partnerId: string; month: string; currency: string }): SettleMonth | null {
  const m = months.find((x) => keyOf(x) === keyOf(o));
  return m && m.status === "closed" && !m.asked && toPay(m) > 0 ? m : null;
}
export const toPay = (m: Pick<SettleMonth, "sum" | "surcharges">): number => cents(m.sum + m.surcharges);

/** Сколько мы должны партнёрам: все неоплаченные месяцы, вместе с текущим, по валютам. */
export function debts(months: readonly SettleMonth[]): { partnerId: string; currency: string; sum: number }[] {
  const by = new Map<string, { partnerId: string; currency: string; sum: number }>();
  for (const m of months) {
    if (m.status === "paid") continue;
    const k = `${m.partnerId}|${m.currency}`;
    const d = by.get(k) ?? { partnerId: m.partnerId, currency: m.currency, sum: 0 };
    d.sum = cents(d.sum + toPay(m));
    by.set(k, d);
  }
  return [...by.values()].filter((d) => d.sum > 0);
}

export interface MoneyLine extends SaleLine {
  /** Цена минус скидка минус возврат */
  revenueKzt: number;
  costKzt: number;
  /** Принятые доплаты в тенге */
  surchargeKzt: number;
  profitKzt: number;
}
export interface MoneyMonth {
  month: string;
  orders: number;
  copies: number;
  revenueKzt: number;
  costKzt: number;
  surchargeKzt: number;
  refundKzt: number;
  profitKzt: number;
  /** Книги из пакетов центров и заказы без расчёта: в суммы не входят */
  noMoney: number;
}

/** Наши деньги по заказам. Доплата партнёру и возврат семье уменьшают прибыль, снимок заказа при этом не меняется. */
export function moneyLines(sales: readonly SaleLine[], surcharges: readonly Surcharge[]): MoneyLine[] {
  return sales
    .filter((s) => s.status !== "cancelled")
    .map((s) => {
      const surchargeKzt = surcharges.filter((c) => c.printOrderId === s.id && c.partnerId === s.partnerId && c.status === "accepted").reduce((n, c) => n + (c.amountKzt ?? 0), 0);
      const m = s.money;
      return {
        ...s,
        surchargeKzt,
        revenueKzt: m ? m.priceKzt - m.discountKzt - s.refundKzt : 0,
        costKzt: m?.costKzt ?? 0,
        profitKzt: m ? m.profitKzt - surchargeKzt - s.refundKzt : 0,
      };
    })
    .sort((a, b) => b.number - a.number);
}

/** По месяцу оплаты заказа, новые первыми. */
export function moneyMonths(lines: readonly MoneyLine[]): MoneyMonth[] {
  const by = new Map<string, MoneyMonth>();
  for (const l of lines) {
    const month = monthOf(l.createdAt);
    const m = by.get(month) ?? { month, orders: 0, copies: 0, revenueKzt: 0, costKzt: 0, surchargeKzt: 0, refundKzt: 0, profitKzt: 0, noMoney: 0 };
    m.orders++;
    m.copies += l.copies;
    if (l.money) {
      m.revenueKzt += l.revenueKzt;
      m.costKzt += l.costKzt;
      m.surchargeKzt += l.surchargeKzt;
      m.refundKzt += l.refundKzt;
      m.profitKzt += l.profitKzt;
    } else m.noMoney++;
    by.set(month, m);
  }
  return [...by.values()].sort((a, b) => b.month.localeCompare(a.month));
}
