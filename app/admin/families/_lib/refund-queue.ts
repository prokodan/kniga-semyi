import "server-only";
// #1980, #1989: заявка на возврат — сколько уже вернули, сколько осталось и что удержим за скидку второй книги. Считаем до кнопки: оператор
// видит ту же сумму, что уйдёт семье.
import type { RefundRequestRow } from "@/lib/db/cabinet/sql";
import { refundSecondBookOn, serverPayments } from "@/lib/payments/server";
import { netPaidKzt } from "@/lib/payments/store";

export interface RefundQueueRow extends RefundRequestRow {
  /** Уже вернули раньше (часть) */
  refundedKzt: number;
  /** Что ещё можно вернуть */
  leftKzt: number;
  /** Вычет за скидку второй книги; нет вычета — null */
  net: { returnKzt: number; withheldKzt: number; second: number | null } | null;
  /** Сумма не посчиталась — кнопки нет, показываем это */
  broken: boolean;
}

export async function refundQueue(rows: readonly RefundRequestRow[]): Promise<RefundQueueRow[]> {
  const p = serverPayments();
  return Promise.all(
    rows.map(async (r) => {
      try {
        const order = await p.getStatus(r.order_id);
        if (!order) throw new Error("заказ не найден");
        // двойную оплату возвращаем целиком, вычета нет (как в refundOrderAction)
        const plan = refundSecondBookOn() && r.reason !== "duplicate" ? await p.refundPlan(order) : null;
        return { ...r, refundedKzt: order.refunded_kzt, leftKzt: netPaidKzt(order), net: plan && plan.withheldKzt > 0 ? plan : null, broken: false };
      } catch (e) {
        console.error("[admin/families] сумма возврата:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
        return { ...r, refundedKzt: 0, leftKzt: r.amount_kzt, net: null, broken: true };
      }
    }),
  );
}
