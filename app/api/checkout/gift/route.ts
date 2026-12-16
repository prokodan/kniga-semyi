import { z } from "zod";
import { AccessError } from "@/lib/db/access";
import { findSku, skuTitle } from "@/lib/payments/catalog";
import { PRODUCT_TITLES } from "@/lib/payments/plans";
import { orderWithPromo, startPromo } from "@/lib/payments/promo/checkout";
import { NOT_VALID_RU } from "@/lib/payments/promo/core";
import { serverPayments } from "@/lib/payments/server";
import { PaymentError } from "@/lib/payments/service";
import { errorResponse, familyToken, ok, readJson, requireFamily } from "../../_family/http";

export const dynamic = "force-dynamic";

const OWNED_RU = "Эта книга у вас уже есть — подарок можно передать другой семье";

const Body = z.object({
  code: z.string().min(1).max(40),
  /** только узнать, что за подарок (экран до кнопки «Активировать») */
  preview: z.boolean().optional(),
});

/** «Цифровая · Стандарт» */
function giftTitle(sku: string): string {
  const s = findSku(sku);
  if (!s) return skuTitle(sku);
  if (s.kind === "book") return `${PRODUCT_TITLES.digital.short} · ${s.title}`;
  if (s.kind === "print") return `${PRODUCT_TITLES.print.short} · ${s.title}`;
  return s.title;
}

// POST /api/checkout/gift — Л1f (флаг promo_v1): «Активировать подарок» по ссылке семьи: { token, code, preview? }.
// Подарок 100 % — заказ на 0 ₸ тем же путём, что оплата (orders → права → чек), режим promo, без провайдера. Только аккаунту с
// подтверждённой почтой (проверка кода); подарок печати — только если кампания разрешила 100 % на печать. Не подошёл — «Код не подошёл».
export async function POST(req: Request) {
  try {
    const raw = await readJson(req);
    const view = await requireFamily(familyToken(req, raw), "pay");
    const body = Body.parse(raw ?? {});
    const p = serverPayments();
    const promo = await startPromo(view.family, body.code, p.store);
    const sku = promo.campaign.kind === "gift" ? promo.campaign.gift_sku : null;
    if (!sku || !findSku(sku)) throw new AccessError("bad_request", NOT_VALID_RU);
    // книга уже есть в том же или более полном виде — подарок ей не нужен (код не тратим)
    const q = await p.preview({ familyId: view.family.id, items: [{ sku }], promo: promo.offer });
    if (q.lines[0]?.rule === "owned") throw new AccessError("bad_request", OWNED_RU);
    if (body.preview) return ok({ gift: { sku, title: giftTitle(sku), code: promo.shown } });

    const r = await orderWithPromo(p, promo, {
      familyId: view.family.id,
      items: [{ sku }],
      idempotencyKey: `gift:${view.family.id}:${promo.codeId}`.slice(0, 120),
    });
    let order = r.order;
    if (!r.promo.applied || order.amount_kzt !== 0) throw new AccessError("bad_request", NOT_VALID_RU);
    if (order.status === "created" || order.status === "pending") {
      const origin = new URL(req.url).origin;
      const start = await p.createPayment(order, { returnUrl: `${origin}/`, failUrl: `${origin}/`, resultUrl: `${origin}/` });
      order = start.order;
    }
    if (order.status !== "paid") throw new AccessError("bad_request", "Не получилось активировать — попробуйте, пожалуйста, ещё раз");
    return ok({ orderId: order.id, number: order.number, status: order.status, sku, title: giftTitle(sku) }, r.created ? 201 : 200);
  } catch (e) {
    if (e instanceof PaymentError) return errorResponse(new AccessError("bad_request", e.code === "already_owned" ? OWNED_RU : e.message));
    return errorResponse(e);
  }
}
