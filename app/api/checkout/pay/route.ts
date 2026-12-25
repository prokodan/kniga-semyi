import { z } from "zod";
import { AccessError } from "@/lib/db/access";
import { paymentsV2, priceRecheckOn, recheckOrder, reissueOrder, serverPayments } from "@/lib/payments/server";
import { orderFailPath, paidPath } from "@/lib/payments/paths";
import { PaymentError, planOfOrderRow } from "@/lib/payments/service";
import { OPEN_STATUSES } from "@/lib/payments/store";
import { errorResponse, familyToken, ok, readJson, requireFamily } from "../../_family/http";
import { apiT } from "@/app/api/_lib/t";
import { paymentErrorResponse } from "@/app/api/_lib/pay-error";

export const dynamic = "force-dynamic";

const Body = z.object({
  orderId: z.string().uuid(),
  action: z.enum(["pay", "cancel"]),
  /** П2 (#1762, флаг price_recheck): сумма, с которой семья согласилась на этой странице */
  expectKzt: z.number().int().min(0).optional(),
});

// POST /api/checkout/pay — «страница оплаты» демо-провайдера (режим PAY_DEMO_FLOW=redirect, флаг payments_v2):
// { token, orderId, action: pay | cancel }. Сервер «от имени провайдера» подписывает уведомление и проводит его тем же
// handleWebhook, что и HTTP-вебхук. Чужой заказ — 404, как будто его нет.
// П2 (#1762, флаг price_recheck): перед списанием цена считается заново. Не та, с которой согласились, — 409 price_changed и списания нет;
// согласились с новой — прежний заказ закрыт, платим новый на ту же корзину.
export async function POST(req: Request) {
  try {
    if (!paymentsV2()) throw new AccessError("not_found", (await apiT())("api.pay.pageNotFound"));
    const raw = await readJson(req);
    const view = await requireFamily(familyToken(req, raw), "pay");
    const body = Body.parse(raw ?? {});
    const p = serverPayments();
    let order = await p.getStatus(body.orderId);
    if (!order || order.family_id !== view.family.id || order.provider !== "demo") throw new AccessError("not_found", (await apiT())("api.pay.orderNotFound"));
    if (body.action === "pay" && OPEN_STATUSES.includes(order.status) && priceRecheckOn()) {
      const change = await recheckOrder(p, order);
      const nowKzt = change?.nowKzt ?? order.amount_kzt;
      const agreed = body.expectKzt ?? order.amount_kzt;
      if (agreed !== nowKzt) throw PaymentError.priceChanged({ wasKzt: agreed, nowKzt, why: change?.why ?? "other" });
      if (change) {
        const token = familyToken(req, raw)!;
        const origin = new URL(req.url).origin;
        const start = await p.createPayment(await reissueOrder(p, order, nowKzt), {
          returnUrl: `${origin}${paidPath(token)}`,
          failUrl: `${origin}${orderFailPath(token, order, planOfOrderRow(order))}`,
          resultUrl: `${origin}/api/payments/webhook/demo`,
        });
        // провайдера новых заказов успели сменить — платим у него
        if (start.redirectUrl) return ok({ orderId: start.order.id, status: start.order.status, redirectUrl: start.redirectUrl });
        order = start.order;
      }
    }
    if (order.status === "created" || order.status === "pending") {
      const ev = p.demo.event({
        kind: body.action === "pay" ? "paid" : "failed",
        provider_ref: order.provider_ref ?? `demo_${order.id}`,
        order_id: order.id,
        amount_kzt: order.amount_kzt,
      });
      const w = await p.handleWebhook("demo", ev.rawBody, ev.signature);
      if (!w.ok) throw new Error(`payments: уведомление демо не принято (${w.code})`);
    }
    const now = await p.getStatus(order.id);
    return ok({ orderId: order.id, status: now?.status ?? order.status });
  } catch (e) {
    if (e instanceof PaymentError) return paymentErrorResponse(await apiT(), e);
    return errorResponse(e);
  }
}
