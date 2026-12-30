import { createHash } from "node:crypto";
import { z } from "zod";
import { findPlan, planExtras } from "@/lib/payments/plans";
import { AccessError } from "@/lib/db/access";
import { createDemoPayments, EXTRAS_KZT } from "@/lib/payments";
import { findSku, skuOfPlan } from "@/lib/payments/catalog";
import { editionBookSku, payerBooksOf, paymentsV2, serverPayments } from "@/lib/payments/server";
import { communityForCheckout } from "@/lib/community/server";
import { checkoutPath, paidPath } from "@/lib/payments/paths";
import { PaymentError } from "@/lib/payments/service";
import { startPayment } from "@/lib/payments/start";
import { PricingError } from "@/lib/payments/pricing";
import { errorResponse, familyToken, ok, readJson, requireFamily } from "../_family/http";
import { getDemoOrderStore, normalizeExtras } from "./orders";
import { orderWithPromo, promoView, startPromo, type PromoView } from "@/lib/payments/promo/checkout";
import { apiT } from "@/app/api/_lib/t";
import { paymentText } from "@/lib/i18n/api";
import { isPrintSku } from "@/lib/payments/books";
import { printPartnersOn } from "@/lib/print/on";
import { COPIES_MAX, MAIN_ZONE } from "@/lib/print/types";
import { paymentErrorResponse } from "@/app/api/_lib/pay-error";
import type { T } from "@/lib/i18n/translate";
import { checkDelivery, needsDelivery } from "@/lib/payments/delivery";
import { deliveryOpen, saveDeliveryOrStop } from "@/lib/payments/delivery-server";
import { DeliveryInput } from "@/lib/payments/delivery-input";

export const dynamic = "force-dynamic";

const inFlight = new Map<string, Promise<unknown>>();

async function placeOrder(familyId: string, product: "digital" | "print", extras: string[]) {
  const store = getDemoOrderStore();
  const existing = await store.findPaid(familyId, product, extras);
  if (existing) return { orderId: existing.id, status: existing.status, amountKzt: existing.amount_kzt, repeated: true };
  const res = await createDemoPayments(store.save).checkout({ familyId, product, extras });
  return { orderId: res.orderId, status: res.status, amountKzt: res.amountKzt, repeated: false };
}

const Body = z.object({
  plan: z.string().min(1).max(40),
  extras: z.array(z.string().max(40)).max(10).default([]),
  /** payments_v2: код общины (−15 %) */
  code: z.string().max(40).optional(),
  /** payments_v2: ключ идемпотентности — UUID, созданный страницей; повтор с ним возвращает тот же заказ */
  idempotencyKey: z.string().min(8).max(120).optional(),
  /** payments_v2: только расчёт (итог на экране), заказ не создаётся */
  preview: z.boolean().optional(),
  /** payments_v2: оплату начали из интервью — после страницы оплаты демо вернуться к записи */
  from: z.enum(["record"]).optional(),
  /** Л1f (флаг promo_v1): промокод — проверяет только сервер; не складывается с другими скидками */
  promo: z.string().max(40).optional(),
  /** Сумма с экрана (Р6б — rod_discount, П2 — price_recheck). Другая — заказ не создаём: «обновите страницу» или 409 price_changed */
  expectKzt: z.number().int().min(0).optional(),
  /** 2А (#1910), payments_v2: кому и куда отправить печатную книгу — без этого печать не продаём */
  delivery: DeliveryInput,
  /**
   * П1 (флаг print_partners_v1): что печатаем. Только страна, зона, тираж и подтверждённый макет: страницы, цену и скидку считает сервер, лишнее
   * поле здесь — отказ.
   */
  print: z
    .strictObject({ country: z.string().regex(/^[A-Z]{2}$/), zone: z.string().regex(/^[a-z][a-z0-9_-]{0,29}$/).default(MAIN_ZONE), copies: z.number().int().min(1).max(COPIES_MAX), fileId: z.uuid() })
    .optional(),
});

/** П1: печать — часть ключа повтора: другой тираж или макет — другой заказ. */
const printSig = (p: z.infer<typeof Body>["print"]) => (p ? `${p.country}.${p.zone}.${p.copies}.${p.fileId}` : "");

// POST /api/checkout — оплата книги по ссылке семьи: { token, plan: "digital-2", extras: [...] }.
// Без флага payments_v2 — старый путь: заказ сразу «оплачено (демо)» в demo_orders. С флагом — заказ в orders → платёж
// провайдера (демо: подписанное уведомление тем же путём, что вебхук) → права в entitlements. Повтор возвращает тот же заказ.
export async function POST(req: Request) {
  const t = await apiT();
  try {
    const raw = await readJson(req);
    const token = familyToken(req, raw);
    const view = await requireFamily(token, "pay");
    const body = Body.parse(raw ?? {});
    if (paymentsV2()) {
      // Двойной тап в одном процессе: второй запрос ждёт первый (на разных экземплярах — ключ идемпотентности в базе).
      const key = `v2|${view.family.id}|${body.plan}|${[...body.extras].sort().join(",")}|${body.code ?? ""}|${body.promo ?? ""}|${body.preview ? "p" : ""}|${printSig(body.print)}`;
      const prev = inFlight.get(key);
      if (prev) await prev.catch(() => undefined);
      const run = checkoutV2(req, token!, view.family, body, t);
      inFlight.set(key, run);
      try {
        return await run;
      } finally {
        if (inFlight.get(key) === run) inFlight.delete(key);
      }
    }

    if (body.print) throw PaymentError.of("print_closed", "pf.closed");
    const plan = findPlan(body.plan);
    if (!plan) throw new AccessError("bad_request", t("api.pay.noPlan"));
    // Семья выбирает только обычные допы; уровни (plan:*) добавляет сервер по выбранному варианту.
    const chosen = body.extras.filter((e) => !e.startsWith("plan:"));
    if (chosen.some((e) => !(e in EXTRAS_KZT))) throw new AccessError("bad_request", t("api.pay.noExtra"));
    const extras = normalizeExtras([...planExtras(plan), ...chosen]);

    // Двойной тап приходит двумя запросами почти одновременно: второй ждёт первый и получает тот же заказ.
    const key = `${view.family.id}|${plan.product}|${extras.join(",")}`;
    const prev = inFlight.get(key);
    if (prev) await prev.catch(() => undefined);
    const run = placeOrder(view.family.id, plan.product, extras);
    inFlight.set(key, run);
    try {
      const r = await run;
      return ok({ ...r, plan: plan.id, demo: true }, r.repeated ? 200 : 201);
    } finally {
      if (inFlight.get(key) === run) inFlight.delete(key);
    }
  } catch (e) {
    // П1: экран печати решает по коду — перечитать макет, сказать «уточняем» или «сейчас не печатаем»
    if (e instanceof PaymentError && e.code.startsWith("print_")) return ok({ error: e.code, message: paymentText(t, e) }, 400);
    if (e instanceof PaymentError) return paymentErrorResponse(t, e);
    if (e instanceof PricingError) return errorResponse(new AccessError("bad_request", t("api.pay.noVariant")));
    return errorResponse(e);
  }
}

async function checkoutV2(req: Request, token: string, family: { id: string; labs?: string[] | null }, body: z.infer<typeof Body>, t: T) {
  const familyId = family.id;
  const sku = skuOfPlan(body.plan);
  if (!sku) throw new AccessError("bad_request", t("api.pay.noPlan"));
  const extras = [...new Set(body.extras.filter((e) => !e.startsWith("plan:")))];
  if (extras.some((e) => findSku(e)?.kind !== "extra")) throw new AccessError("bad_request", t("api.pay.noExtra"));
  const enc = encodeURIComponent(token);
  const back = body.from === "record" ? "&from=record" : "";
  const p = serverPayments({ payPage: (id) => `/checkout/${enc}/pay?order=${id}${back}` });
  // В1c (флаг book_editions): цифровой тариф — версия книги (book.short…), у книги версия ниже — апгрейд upgrade.<сейчас>.<до>
  // (разница цен каталога). Книга без версии (оплачена до флага) — тариф как сейчас, байт в байт.
  // П1: печать с макетом — позиция помнит, что именно печатаем. Сумму с экрана ждём обязательно: по ней видно, что семья согласилась с этой ценой.
  const print = body.print;
  if (print && !isPrintSku(sku)) throw new AccessError("bad_request", t("api.pay.noPlan"));
  if (print && !printPartnersOn()) throw PaymentError.of("print_closed", "pf.closed");
  if (print && !body.preview && body.expectKzt === undefined) throw new AccessError("bad_request", t("api.pay.busy"));
  const meta = print ? { meta: { country: print.country, zone: print.zone, copies: String(print.copies), file: print.fileId } } : {};
  const items = [{ sku: await editionBookSku(family, sku, p), ...meta }, ...extras.map((e) => ({ sku: e }))];
  const community = body.code?.trim() ? await communityForCheckout(familyId, body.code) : null;
  if (body.code?.trim() && !community) throw new AccessError("bad_request", t("pay.community.bad"));

  // #997: книги плательщика (семья, ссылкой которой создана эта) входят в «вторую книгу −20 %»
  const payerBooks = await payerBooksOf(familyId);
  // Л1f (флаг promo_v1): промокод проверяет только сервер (перебор, срок, почта, «100 % — только аккаунту»)
  const promo = body.promo?.trim() ? await startPromo(family, body.promo, p.store) : null;
  if (body.preview) {
    const q = await p.preview({ familyId, items, community, payerBooks, promo: promo?.offer ?? null });
    const pv: PromoView | null = promo ? promoView(promo, q) : null;
    return ok({ preview: { amountKzt: q.amountKzt, discountKzt: q.discountKzt, lines: q.lines, community: community?.ref ?? null, promo: pv } });
  }
  if (promo?.campaign.kind === "gift") throw new AccessError("bad_request", t("api.promo.isGift"));

  const delivery = needsDelivery(sku) ? checkDelivery(body.delivery) : null;
  if (delivery?.bad.length) throw new AccessError("bad_request", t("api.pay.needDelivery"));

  const cart = { familyId, items, community, payerBooks, idempotencyKey: body.idempotencyKey ?? autoKey(familyId, items, `${body.code ?? ""}${body.promo ?? ""}`, print ? `${printSig(print)}:${body.expectKzt}` : ""), ...(body.expectKzt !== undefined ? { expectKzt: body.expectKzt } : {}) };
  const r = promo ? await orderWithPromo(p, promo, cart) : await p.createOrder(cart);
  if (r.legacy) {
    // Книга этого тарифа уже оплачена по старому пути (demo_orders) — второй заказ не создаём.
    return ok({ orderId: r.order.id, status: "paid", amountKzt: r.order.amount_kzt, plan: body.plan, demo: true, repeated: true, redirectUrl: null });
  }
  let order = r.order;
  // адрес — до оплаты: не сохранился — деньги не берём
  if (delivery && deliveryOpen(order)) await saveDeliveryOrStop(t, order, delivery.value);
  let redirectUrl: string | null = null;
  if (order.status === "created" || order.status === "pending") {
    ({ order, redirectUrl } = await startPayment(p, order, { origin: new URL(req.url).origin, paid: paidPath(token, body.from), failed: checkoutPath(token, { plan: body.plan, from: body.from, failed: true }) }));
  }
  if (order.status !== "paid" && !redirectUrl) throw new AccessError("bad_request", t("api.pay.failed"));
  return ok(
    {
      orderId: order.id,
      number: order.number,
      status: order.status,
      amountKzt: order.amount_kzt,
      discountKzt: order.discount_kzt,
      plan: body.plan,
      demo: order.mode === "demo",
      repeated: !r.created,
      redirectUrl,
      ...("promo" in r ? { promo: r.promo } : {}),
    },
    r.created ? 201 : 200,
  );
}

/** Без ключа от страницы (старый клиент, скрипт): одна корзина семьи в одну минуту — один заказ. */
function autoKey(familyId: string, items: { sku: string }[], code: string | undefined, print: string): string {
  const minute = Math.floor(Date.now() / 60_000);
  const what = print ? `:p${createHash("sha256").update(print).digest("hex").slice(0, 12)}` : "";
  return `auto:${familyId}:${items.map((i) => i.sku).sort().join("+")}:${code?.trim().length ? "c" : ""}${what}:${minute}`.slice(0, 120);
}
