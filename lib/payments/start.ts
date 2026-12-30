// 2А (#1900): начать оплату заказа — один путь для книги, языка, аудиокниги и сказки. Демо проводит платёж сразу (тем же
// уведомлением, что вебхук); настоящий банк отвечает адресом своей страницы — его отдаём экрану, заказ ждёт уведомления.
import type { Payments } from "./service";
import type { OrderRow } from "./store";

export interface StartedPayment {
  order: OrderRow;
  /** Страница банка; null — оплачено сразу или платить не надо */
  redirectUrl: string | null;
}

export async function startPayment(
  p: Pick<Payments, "createPayment" | "handleWebhook" | "getStatus">,
  order: OrderRow,
  to: { origin: string; paid: string; failed: string },
): Promise<StartedPayment> {
  if (order.status !== "created" && order.status !== "pending") return { order, redirectUrl: null };
  const start = await p.createPayment(order, {
    returnUrl: `${to.origin}${to.paid}`,
    failUrl: `${to.origin}${to.failed}`,
    resultUrl: `${to.origin}/api/payments/webhook/${order.provider}`,
  });
  if (!start.confirmation) return { order: start.order, redirectUrl: start.redirectUrl };
  const w = await p.handleWebhook(start.order.provider, start.confirmation.rawBody, start.confirmation.signature);
  if (!w.ok) throw new Error(`payments: уведомление не принято (${w.code})`);
  return { order: (await p.getStatus(order.id)) ?? start.order, redirectUrl: start.redirectUrl };
}
