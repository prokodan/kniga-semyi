import "server-only";
// Л1f (флаг promo_v1): промокод на оплате — общий шаг ручек /api/checkout и /api/checkout/gift. Проверка кода (перебор,
// годность), расчёт той же функцией, что и заказ (pricing.ts: промокод — кандидат, не складывается), бронь на 30 минут,
// заказ, привязка брони к заказу. Семье при любой неудаче — «Код не подошёл» (или «Слишком много попыток»).
// Л8e (#1177): тексты — на языке интерфейса (apiT, ключи api.promo.*); по смыслу те же — не раскрываем, есть ли код.
import { AccessError } from "@/lib/db/access";
import type { Payments, CartInput, CreateOrderResult } from "../service";
import type { Quote } from "../pricing";
import { isPaidStatus, type PaymentsStore } from "../store";
import { apiT } from "@/lib/i18n/api";
import type { T } from "@/lib/i18n/translate";
import { discountLabel, isFullOffer, normalizePromo, prettyCode, type PromoCampaign, type PromoOffer } from "./core";
import { promoOn, promoService, whoFor } from "./server";
import type { Promo, Who } from "./service";

export interface PromoCtx {
  promo: Promo;
  who: Who;
  campaign: PromoCampaign;
  codeId: string;
  offer: PromoOffer;
  /** #1990: остаток бюджета кампании для этой семьи, ₸; null или нет — без бюджета */
  leftKzt?: number | null;
  /** Код для экрана: «ABCDE-FGHJK» / «ZIMA2027» */
  shown: string;
  /** Л8e: тексты ответа — на языке интерфейса запроса */
  t: T;
}

/** Что показать под полем промокода. */
export interface PromoView {
  code: string;
  label: string;
  /** Промокод взял позиции заказа: «Промокод −20 % → −2 980 ₸» */
  applied: boolean;
  discountKzt: number;
  /** Скидка семьи (вторая книга, код общины) выгоднее: «У вас уже скидка больше — оставили её» */
  kept: boolean;
  message: string | null;
  /** Код — подарок: активировать на экране «Активировать подарок» */
  gift: boolean;
}

const notValid = (t: T) => new AccessError("bad_request", t("api.promo.notValid"));
/** #1990: код верный, но денег у кампании на эту скидку не осталось — говорим прямо, семья платит полную цену. */
const noBudget = (t: T) => new AccessError("bad_request", t("api.promo.budget"));

/** Проверить введённый код для семьи. Флаг выключен, порта нет, код не подошёл — AccessError «Код не подошёл». */
export async function startPromo(family: { id: string; labs?: string[] | null }, raw: string, store: PaymentsStore): Promise<PromoCtx> {
  const t = await apiT();
  if (!promoOn({ familyId: family.id, labs: family.labs ?? [] })) throw notValid(t);
  const promo = promoService()!;
  const who = await whoFor(family.id, {
    setDevice: true,
    paidOrders: () => store.ordersOf(family.id),
    legacyPaid: async () => (await store.legacyOrders(family.id)).length,
  });
  const c = await promo.check(raw, who);
  if (!c.ok && c.reason === "budget") throw noBudget(t);
  if (!c.ok) throw new AccessError("bad_request", t(c.reason === "rate_limited" ? "api.promo.tooMany" : "api.promo.notValid"));
  return { promo, who, campaign: c.campaign, codeId: c.code.id, offer: c.offer, leftKzt: c.leftKzt, shown: prettyCode(normalizePromo(raw)), t };
}

/** Итог расчёта с промокодом для экрана. Код к корзине не подходит вовсе (best = 0) — «Код не подошёл». */
export function promoView(ctx: PromoCtx, q: Quote, o: { giftScreen?: boolean } = {}): PromoView {
  if (ctx.campaign.kind === "gift" && !o.giftScreen) return { code: ctx.shown, label: discountLabel(ctx.campaign), applied: false, discountKzt: 0, kept: false, message: null, gift: true };
  const p = q.promo;
  if (!p || p.bestKzt === 0) throw notValid(ctx.t);
  // 100 % (в том числе скидка в ₸ на всю цену заказа или одной позиции, П2 #1605) — только аккаунту с подтверждённой почтой
  if (p.applied && (q.amountKzt === 0 || p.zeroesLine) && !ctx.who.account) throw notValid(ctx.t);
  if (p.applied && typeof ctx.leftKzt === "number" && p.discountKzt > ctx.leftKzt) throw noBudget(ctx.t);
  return {
    code: ctx.shown,
    label: discountLabel(ctx.campaign),
    applied: p.applied,
    discountKzt: p.discountKzt,
    kept: !p.applied,
    message: p.applied ? null : ctx.t("api.promo.kept"),
    gift: false,
  };
}

/**
 * Заказ с промокодом: расчёт → бронь (если код взял позиции) → заказ → привязка. Бронь не прошла (лимит, бюджет, семья уже
 * использовала) — «Код не подошёл». Заказ не создался — бронь снимается. Заказ оказался уже оплаченной покупкой — тоже.
 */
export async function orderWithPromo(p: Payments, ctx: PromoCtx, cart: CartInput): Promise<CreateOrderResult & { promo: PromoView }> {
  const q = await p.preview({ ...cart, promo: ctx.offer });
  // подарок оформляется только экраном «Активировать подарок» (/api/checkout/gift); на обычной оплате он сюда не доходит
  const view = promoView(ctx, q, { giftScreen: true });
  if (!view.applied) return { ...(await p.createOrder({ ...cart, promo: null })), promo: view };
  if ((isFullOffer(ctx.campaign) || q.promo?.zeroesLine) && !ctx.who.account) throw notValid(ctx.t);
  const r = await ctx.promo.reserve({ codeId: ctx.codeId, campaignId: ctx.campaign.id }, ctx.who, view.discountKzt);
  if (!r.ok) throw r.reason === "budget" ? noBudget(ctx.t) : notValid(ctx.t);
  try {
    const order = await p.createOrder({ ...cart, promo: ctx.offer });
    if (!order.created && isPaidStatus(order.order.status)) await ctx.promo.release(r.redemption.id);
    else await ctx.promo.attach(r.redemption.id, order.order.id);
    return { ...order, promo: view };
  } catch (e) {
    await ctx.promo.release(r.redemption.id).catch(() => undefined);
    throw e;
  }
}
