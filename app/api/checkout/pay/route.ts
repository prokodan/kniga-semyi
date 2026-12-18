import { z } from "zod";
import { AccessError } from "@/lib/db/access";
import { paymentsV2, serverPayments } from "@/lib/payments/server";
import { errorResponse, familyToken, ok, readJson, requireFamily } from "../../_family/http";
import { apiT } from "@/app/api/_lib/t";

export const dynamic = "force-dynamic";

const Body = z.object({ orderId: z.string().uuid(), action: z.enum(["pay", "cancel"]) });

// POST /api/checkout/pay — «страница оплаты» демо-провайдера (режим PAY_DEMO_FLOW=redirect, флаг payments_v2):
// { token, orderId, action: pay | cancel }. Сервер «от имени провайдера» подписывает уведомление и проводит его тем же
// handleWebhook, что и HTTP-вебхук. Чужой заказ — 404, как будто его нет.
export async function POST(req: Request) {
  try {
    if (!paymentsV2()) throw new AccessError("not_found", (await apiT())("api.pay.pageNotFound"));
    const raw = await readJson(req);
    const view = await requireFamily(familyToken(req, raw), "pay");
    const body = Body.parse(raw ?? {});
    const p = serverPayments();
    const order = await p.getStatus(body.orderId);
    if (!order || order.family_id !== view.family.id || order.provider !== "demo") throw new AccessError("not_found", (await apiT())("api.pay.orderNotFound"));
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
    return errorResponse(e);
  }
}
