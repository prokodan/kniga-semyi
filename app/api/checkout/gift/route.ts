import { z } from "zod";
import { AccessError } from "@/lib/db/access";
import { getT } from "@/lib/i18n/server";
import { findSku, skuTitle } from "@/lib/payments/catalog";
import { orderWithPromo, startPromo } from "@/lib/payments/promo/checkout";
import { editionBookSku, serverPayments } from "@/lib/payments/server";
import { PaymentError } from "@/lib/payments/service";
import { apiT, paymentText } from "@/app/api/_lib/t";
import { checkDelivery, needsDelivery } from "@/lib/payments/delivery";
import { deliveryOpen, saveDeliveryOrStop } from "@/lib/payments/delivery-server";
import { DeliveryInput } from "@/lib/payments/delivery-input";
import { errorResponse, familyToken, ok, readJson, requireFamily } from "../../_family/http";

export const dynamic = "force-dynamic";

const Body = z.object({
  code: z.string().min(1).max(40),
  /** только узнать, что за подарок (экран до кнопки «Активировать») */
  preview: z.boolean().optional(),
  /** 2А (#1910): подарок — печатная книга: кому и куда её отправить */
  delivery: DeliveryInput,
});

// POST /api/checkout/gift — Л1f (флаг promo_v1): «Активировать подарок» по ссылке семьи: { token, code, preview? }.
// Подарок 100 % — заказ на 0 ₸ тем же путём, что оплата (orders → права → чек), режим promo, без провайдера. Только аккаунту с
// подтверждённой почтой (проверка кода); подарок печати — только если кампания разрешила 100 % на печать. Не подошёл — «Код не подошёл».
export async function POST(req: Request) {
  const t = await apiT();
  const { locale } = await getT().catch(() => ({ locale: "ru" as const }));
  try {
    const raw = await readJson(req);
    const view = await requireFamily(familyToken(req, raw), "pay");
    const body = Body.parse(raw ?? {});
    const p = serverPayments();
    const promo = await startPromo(view.family, body.code, p.store);
    const giftSku = promo.campaign.kind === "gift" ? promo.campaign.gift_sku : null;
    if (!giftSku || !findSku(giftSku)) throw new AccessError("bad_request", t("api.promo.notValid"));
    // В1c (флаг book_editions): подарок цифровой книги семье с версиями — версия книги (или апгрейд до неё), код тот же
    const sku = await editionBookSku(view.family, giftSku, p);
    // книга уже есть в том же или более полном виде — подарок ей не нужен (код не тратим)
    const q = await p.preview({ familyId: view.family.id, items: [{ sku }], promo: promo.offer });
    if (q.lines[0]?.rule === "owned") throw new AccessError("bad_request", t("api.gift.owned"));
    if (body.preview) return ok({ gift: { sku, title: skuTitle(sku, locale), code: promo.shown, ...(needsDelivery(sku) ? { print: true } : {}) } });
    const delivery = needsDelivery(sku) ? checkDelivery(body.delivery) : null;
    if (delivery?.bad.length) throw new AccessError("bad_request", t("api.pay.needDelivery"));

    const r = await orderWithPromo(p, promo, {
      familyId: view.family.id,
      items: [{ sku }],
      idempotencyKey: `gift:${view.family.id}:${promo.codeId}`.slice(0, 120),
    });
    let order = r.order;
    if (!r.promo.applied || order.amount_kzt !== 0) throw new AccessError("bad_request", t("api.promo.notValid"));
    if (delivery && deliveryOpen(order)) await saveDeliveryOrStop(t, order, delivery.value);
    if (order.status === "created" || order.status === "pending") {
      const origin = new URL(req.url).origin;
      const start = await p.createPayment(order, { returnUrl: `${origin}/`, failUrl: `${origin}/`, resultUrl: `${origin}/` });
      order = start.order;
    }
    if (order.status !== "paid") throw new AccessError("bad_request", t("api.gift.failed"));
    return ok({ orderId: order.id, number: order.number, status: order.status, sku, title: skuTitle(sku, locale) }, r.created ? 201 : 200);
  } catch (e) {
    if (e instanceof PaymentError) return errorResponse(new AccessError("bad_request", e.code === "already_owned" ? t("api.gift.owned") : paymentText(t, e)));
    return errorResponse(e);
  }
}
