// 2А (решение Данила 25.12 «После оплаты — сразу в книгу. Дополнения предлагать там»): что показать на странице книги после
// возврата из банка (/f/<токен>?paid=1). Чистая функция: заказы семьи → последний заказ, оплачен он или банк ещё не ответил.
import type { Locale } from "@/lib/i18n/locales";
import { lineTitle } from "./catalog";
import { isPaidStatus, OPEN_STATUSES, type OrderRow } from "./store";

export interface PaidCardView {
  state: "paid" | "waiting";
  title: string;
  amountKzt: number;
  /** демо-оплата: денег не списывали — так и говорим */
  demo: boolean;
}

/** Адрес с ?paid=1 могли сохранить или переслать — старую оплату спустя сутки не празднуем */
const FRESH_MS = 24 * 3_600_000;

type Row = Pick<OrderRow, "status" | "items" | "amount_kzt" | "mode" | "created_at" | "paid_at">;

export function paidCardView(orders: readonly Row[], locale: Locale, now: Date = new Date()): PaidCardView | null {
  const at = (o: Row) => Date.parse(o.paid_at ?? o.created_at);
  const last = [...orders].sort((a, b) => at(b) - at(a))[0];
  if (!last || now.getTime() - at(last) > FRESH_MS) return null;
  const state = isPaidStatus(last.status) ? "paid" : OPEN_STATUSES.includes(last.status) ? "waiting" : null;
  return state && { state, title: last.items.map((i) => lineTitle(i, locale)).join(" + "), amountKzt: last.amount_kzt, demo: last.mode === "demo" };
}
