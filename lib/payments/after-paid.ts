// S3d (#985, #995, #1000; флаг payments_v2): что происходит после оплаты заказа — один раз, при переходе в paid
// (service.settlePaid → deps.onPaid). Чистый модуль: куда писать — передаётся (сборка — lib/payments/server.ts, тест — фейки).
//   • событие order_paid в аналитику (product_events): SKU, сумма, режим, число позиций — без id заказа, имён и текстов;
//     и для демо, и для живых (режим в props: воронка бота делит их по orders.mode);
//   • письмо-чек владельцу через порт почты (шаблон receipt) — только живые деньги: демо-оплата чеком не является
//     (PAYMENTS.md §3.4), кабинет показывает «демо-чек» сам;
//   • строка в бот — только живые: № заказа, сумма, позиции каталога (без семьи).
//   • Л1f: заказ по промокоду на 0 ₸ (mode promo) — чек владельцу тоже (позиции, «Скидка», итог 0 ₸); в бот — нет.
import type { MailParams } from "@/lib/mail/port";
import { isPromoRule } from "./promo/rules";
import { receiptOf } from "./receipt";
import { orderNumberLabel, type OrderRow } from "./store";

export interface AfterPaidSinks {
  track(props: Record<string, string | number>): Promise<unknown>;
  mailReceipt(params: MailParams["receipt"]): Promise<unknown>;
  ping(text: string): Promise<unknown>;
}

const code = (s: string | null | undefined) => (s ?? "").toLowerCase().replace(/[^a-z0-9_.-]+/g, "_").slice(0, 24);

/** Свойства события order_paid: только коды и числа. */
export function orderPaidProps(o: Pick<OrderRow, "items" | "amount_kzt" | "discount_kzt" | "mode" | "discount_rule">): Record<string, string | number> {
  const main = o.items.find((l) => l.sku.startsWith("book.")) ?? o.items[0];
  return {
    sku: code(main?.sku) || "none",
    amount_kzt: o.amount_kzt,
    discount_kzt: o.discount_kzt,
    lines: o.items.length,
    mode: o.mode,
    ...(o.discount_rule ? { rule: code(o.discount_rule) } : {}),
  };
}

const dayRu = (iso: string | null) => {
  const d = iso ? new Date(iso) : new Date();
  return `${String(d.getUTCDate()).padStart(2, "0")}.${String(d.getUTCMonth() + 1).padStart(2, "0")}.${d.getUTCFullYear()}`;
};

/** Чек: № заказа, дата, позиции каталога (названия без имён) по полной цене, скидка и итог (#1960). */
export function receiptParams(o: Pick<OrderRow, "number" | "number_region" | "paid_at" | "items" | "discount_kzt" | "amount_kzt">): MailParams["receipt"] {
  const promo = o.items.some((l) => isPromoRule(l.rule));
  const r = receiptOf(o);
  return {
    ...(promo ? { discountLabel: o.items.some((l) => (l.creditKzt ?? 0) > 0) ? "Скидка по промокоду и зачёт" : "Скидка по промокоду" } : {}),
    ref: orderNumberLabel(o),
    paidOn: dayRu(o.paid_at),
    lines: r.lines.map((l, i) => ({ title: l.title, amountKzt: l.priceKzt ?? o.items[i]!.totalKzt, sku: l.sku })),
    discountKzt: r.discountKzt,
    totalKzt: o.amount_kzt,
  };
}

const tenge = (n: number) => `${Math.round(n).toLocaleString("ru-RU")} ₸`;

/** Строка бота про живую оплату: без семьи, только № и позиции каталога. */
export function paidPingText(o: Pick<OrderRow, "number" | "number_region" | "items" | "amount_kzt">): string {
  return `💳 Оплата: заказ № ${orderNumberLabel(o)} · ${tenge(o.amount_kzt)} · ${o.items.map((l) => l.title).join(", ").slice(0, 120)}`;
}

/** Всё после оплаты; каждый шаг сам по себе: сбой одного не мешает остальным и не ломает оплату. */
export async function afterPaid(o: OrderRow, sinks: AfterPaidSinks): Promise<void> {
  const steps: Promise<unknown>[] = [sinks.track(orderPaidProps(o))];
  if (o.mode === "live") steps.push(sinks.mailReceipt(receiptParams(o)), sinks.ping(paidPingText(o)));
  // Л1f: заказ по промокоду на 0 ₸ — тот же чек («Скидка −…», итог 0 ₸); в бот — без суммы оплаты, это не выручка
  if (o.mode === "promo") steps.push(sinks.mailReceipt(receiptParams(o)));
  const r = await Promise.allSettled(steps);
  const failed = r.filter((x) => x.status === "rejected").length;
  if (failed) console.warn(`[payments] после оплаты № ${o.number}: не сработало шагов — ${failed}`);
}
