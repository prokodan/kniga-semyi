// П7: как показать расчёты: месяц словами, деньги в своей валюте, строки CSV. Чистые функции — их зовут кабинет типографии, админка и файлы.
import type { SettleMonth, Surcharge } from "./index";
import { cents, monthOf, toPay, type MoneyLine } from "./month";
import type { SettleLine } from "./store";

const ZONE = "Asia/Almaty";
/** «январь 2027 г.» на языке экрана */
export const monthName = (month: string, locale: string): string => new Intl.DateTimeFormat(locale, { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${month}-01T00:00:00Z`));
export const dayName = (iso: string, locale: string): string => new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", timeZone: ZONE }).format(new Date(iso));
/** 2027-01-12 по Алматы — для файла */
const isoDay = (iso: string): string => new Date(new Date(iso).getTime() + 5 * 3_600_000).toISOString().slice(0, 10);

/** Целые суммы — без «,00». Валюта, которой Intl не знает, — кодом. */
export function sumIn(n: number, currency: string, locale: string): string {
  try {
    return new Intl.NumberFormat(locale, { style: "currency", currency, currencyDisplay: "narrowSymbol", minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 }).format(n);
  } catch {
    return `${n} ${currency}`;
  }
}

export interface PartnerCsvWords {
  head: readonly string[];
  kind(k: SettleLine["kind"]): string;
  status(m: SettleMonth["status"]): string;
}

export type Cell = string | number;

/**
 * Файл типографии: строка на заказ, доплаты рядом с причиной. Своё и только своё: что причитается, но не цена семьи и не наши деньги.
 * Доплата в другой валюте идёт отдельной строкой — складывать разные валюты нельзя.
 */
export function partnerRows(lines: readonly SettleLine[], charges: readonly Surcharge[], months: readonly SettleMonth[], w: PartnerCsvWords): Cell[][] {
  const state = (l: SettleLine, currency: string): string => {
    const m = months.find((x) => x.partnerId === l.partnerId && x.month === monthOf(l.sentAt) && x.currency === currency);
    return m ? w.status(m.status) : "";
  };
  const rows = [...lines]
    .sort((a, b) => b.sentAt.localeCompare(a.sentAt) || b.number - a.number)
    .flatMap((l) => {
      const own = charges.filter((c) => c.printOrderId === l.id && c.partnerId === l.partnerId && c.status === "accepted");
      const row = (currency: string, sum: number | null, copies: Cell): Cell[] => {
        const extra = own.filter((c) => c.currency === currency);
        const plus = cents(extra.reduce((n, c) => n + c.amount, 0));
        return [monthOf(l.sentAt), l.number, isoDay(l.sentAt), w.kind(l.kind), copies, l.pages ?? "", sum ?? "", plus, cents((sum ?? 0) + plus), currency, extra.map((c) => c.reason).join("; "), state(l, currency)];
      };
      const others = [...new Set(own.map((c) => c.currency))].filter((c) => c !== l.currency);
      return [row(l.currency, l.sum, l.copies), ...others.map((c) => row(c, 0, ""))];
    });
  return [[...w.head], ...rows];
}

const RU_KIND = { standard: "Стандарт", full: "Полная" } as const;

/** Файл команды: наши деньги по заказам. */
export function moneyRows(lines: readonly MoneyLine[], names: ReadonlyMap<string, string>): Cell[][] {
  return [
    ["Месяц оплаты", "Заказ", "Откуда", "Книга", "Экземпляров", "Типография", "Выручка, ₸", "Себестоимость, ₸", "Доплаты типографии, ₸", "Возвраты семье, ₸", "Прибыль, ₸"],
    ...lines.map((l): Cell[] => [
      monthOf(l.createdAt),
      l.number,
      l.source === "center" ? "центр" : "семья",
      RU_KIND[l.kind],
      l.copies,
      l.partnerId ? (names.get(l.partnerId) ?? "") : "печатаем сами",
      ...(l.money ? [l.revenueKzt, l.costKzt, l.surchargeKzt, l.refundKzt, l.profitKzt] : ["", "", l.surchargeKzt, "", ""]),
    ]),
  ];
}

/** Файл команды: месяцы партнёров. */
export function payoutRows(months: readonly SettleMonth[], names: ReadonlyMap<string, string>): Cell[][] {
  const status = { open: "месяц идёт", closed: "ждёт оплаты", paid: "оплачено" } as const;
  return [
    ["Месяц отправки", "Типография", "Заказов", "Книг", "За печать", "Доплаты", "К выплате", "Валюта", "Расчёт", "Отмечено"],
    ...months.map((m): Cell[] => [m.month, names.get(m.partnerId) ?? "", m.orders, m.copies, m.sum, m.surcharges, toPay(m), m.currency, status[m.status], m.paidAt ? isoDay(m.paidAt) : ""]),
  ];
}
