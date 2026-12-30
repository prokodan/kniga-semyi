// П7: строка базы → вид порта. Чистые функции — одни для памяти и Kysely.
import type { SettleMonth, Surcharge } from "@/lib/print/settle";
import type { SaleLine } from "@/lib/print/settle/store";
import type { Selectable } from "kysely";
import type { DB } from "../../sql/schema";

export const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export const asSurcharge = (r: Selectable<DB["print_surcharges"]> & { number: number | null }): Surcharge => ({
  id: r.id,
  printOrderId: r.print_order_id,
  ...(r.number === null ? {} : { number: r.number }),
  partnerId: r.partner_id,
  amount: Number(r.amount),
  currency: r.currency,
  reason: r.reason,
  status: r.status as Surcharge["status"],
  createdAt: r.created_at,
  decidedAt: r.decided_at,
  amountKzt: r.amount_kzt,
});

export const asPaid = (r: Selectable<DB["print_payouts"]>): SettleMonth => ({
  partnerId: r.partner_id,
  month: r.month.slice(0, 7),
  currency: r.currency,
  orders: r.orders,
  copies: r.copies,
  sum: Number(r.sum),
  surcharges: Number(r.surcharges),
  status: "paid",
  paidAt: r.paid_at,
});

/**
 * Сколько из денег за печать вернули семье. Вернули весь заказ — всё, что заплачено за печать; часть — не больше этого: в заказе могла быть и
 * сказка, а снимок знает только печать.
 */
export function refundOf(paidKzt: number, order: { status: string; kzt: number } | null): number {
  if (!order) return 0;
  return order.status === "refunded" ? paidKzt : Math.min(paidKzt, order.kzt);
}

type MoneyRow = { price_kzt: number; discount_kzt: number; cost_kzt: number; profit_kzt: number };
export const moneyOf = (m: MoneyRow): NonNullable<SaleLine["money"]> => ({ priceKzt: m.price_kzt, discountKzt: m.discount_kzt, costKzt: m.cost_kzt, profitKzt: m.profit_kzt });

/** Доплата в тенге для наших денег. Курса нет — null: на экране пометка, а не чужая цифра. */
export const toKzt = (amount: number, currency: string, rate: number | null): number | null => (currency === "KZT" ? Math.round(amount) : rate === null ? null : Math.round(amount * rate));
