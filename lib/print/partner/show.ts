// П2: слова и даты заказа для экранов типографии. Чистый модуль: деньги — в валюте партнёра, даты — по Алматы.
import type { Key } from "@/lib/i18n/dict/ru";
import type { PrintOrderStatus } from "../types";

export const STATUS_KEY = {
  paid: "pp.s.paid",
  new: "pp.s.new",
  accepted: "pp.s.accepted",
  file_ok: "pp.s.file_ok",
  printing: "pp.s.printing",
  ready: "pp.s.ready",
  sent: "pp.s.sent",
  delivered: "pp.s.delivered",
  file_problem: "pp.s.file_problem",
  declined: "pp.s.declined",
  defect: "pp.s.defect",
  cancelled: "pp.s.cancelled",
} as const satisfies Record<PrintOrderStatus, Key>;

/** Целые суммы — без «,00»: «8 478 ₸», «12,50 $». */
export function money(n: number, currency: string, locale: string): string {
  try {
    return new Intl.NumberFormat(locale, { style: "currency", currency, currencyDisplay: "narrowSymbol", minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 }).format(n);
  } catch {
    return `${n} ${currency}`;
  }
}

const ZONE = "Asia/Almaty";
export const day = (iso: string, locale: string): string => new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", timeZone: ZONE }).format(new Date(iso));
export const dayYear = (iso: string, locale: string): string =>
  new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", year: "numeric", timeZone: ZONE }).format(new Date(iso));
export const moment = (iso: string, locale: string): string =>
  new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: ZONE }).format(new Date(iso));
