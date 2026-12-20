import "server-only";
// Л1f (флаг promo_v1): сборка порта промокодов для сервера — хранилище (lib/db/promo), перец AUTH_PEPPER (HMAC кодов, почты,
// устройства и IP), тревога в бот, письмо с кодом (порт Mailer, мимо очереди jobs). Кто вводит код: аккаунт (почта
// подтверждена кодом или Google), устройство (cookie ks_dev), IP, «первая ли покупка».
//
// Окружение: AUTH_PEPPER — тот же, что у входа (без него в Production промокоды выключены; вне Production — постоянная
// строка, чтобы локально и в e2e всё работало без секретов).
import { randomUUID } from "node:crypto";
import { cookies, headers } from "next/headers";
import { authEnv } from "@/lib/auth/config";
import { currentAccount } from "@/lib/auth/server";
import { promoStore } from "@/lib/db/promo";
import { flag } from "@/lib/flags";
import { appEnv, siteUrl } from "@/lib/hosting";
import { getMailer } from "@/lib/mail";
import { recipientMailLang, withMailLang } from "@/lib/mail/lang";
import { sendAccessAlert } from "@/lib/privacy/server";
import { findSku } from "../catalog";
import { isPaidStatus } from "../store";
import { discountLabel, normalizePromo, PROMO_GROUPS, prettyCode, type PromoCampaign } from "./core";
import { createPromo, type Promo, type Who } from "./service";

/** id устройства для лимита попыток и пометок (случайный, без связи с человеком), год. */
export const DEVICE_COOKIE = "ks_dev";
/** Код из ссылки /checkout/promo/<код> — до оплаты, 30 дней. Только формат; проверяет сервер на странице оплаты. */
export const PROMO_COOKIE = "ks_promo";

const LOCAL_PEPPER = "kniga-promo-local-pepper-not-for-production-0001";

function pepper(): string | null {
  const e = authEnv();
  if (e.ok) return e.keys.pepper;
  return appEnv() === "production" ? null : LOCAL_PEPPER;
}

/** Порт промокодов; null — нет базы (Production без DATABASE_URL) или перца. */
export function promoService(): Promo | null {
  const p = pepper();
  const store = p ? promoStore() : null;
  if (!p || !store) return null;
  return createPromo({ store, pepper: p, alert: async (text) => void (await sendAccessAlert(text)) });
}

/** Промокоды на оплате этой семьи: флаг promo_v1 (+ payments_v2) и настроенный порт. */
export function promoOn(ctx: { familyId: string; labs?: string[] | null }): boolean {
  return flag("payments_v2") && flag("promo_v1", { familyId: ctx.familyId, labs: ctx.labs ?? [] }) && promoService() !== null;
}

/** Код из ?promo= или cookie ссылки — только формат (не больше 24 знаков); годность проверяет сервер. */
export function promoFromInput(raw: string | string[] | undefined | null): string | null {
  const v = typeof raw === "string" ? normalizePromo(raw) : "";
  return /^[A-Z0-9-]{4,24}$/.test(v) ? v : null;
}

/** Код, оставленный ссылкой /checkout/promo/<код>. */
export async function promoFromCookie(): Promise<string | null> {
  return promoFromInput((await cookies()).get(PROMO_COOKIE)?.value);
}

function clientIp(h: Pick<Headers, "get">): string | null {
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip")?.trim() || null;
}

/**
 * Кто вводит код (в ручке: cookie устройства можно поставить). firstPurchase — у семьи нет ни одной оплаченной покупки
 * (ordersOf: paid / partially_refunded) и книг по старому пути.
 */
export async function whoFor(familyId: string, o: { setDevice: boolean; paidOrders: () => Promise<{ status: string }[]>; legacyPaid: () => Promise<number> }): Promise<Who> {
  const jar = await cookies();
  let deviceId = jar.get(DEVICE_COOKIE)?.value ?? null;
  if (!deviceId && o.setDevice) {
    deviceId = randomUUID();
    jar.set(DEVICE_COOKIE, deviceId, { httpOnly: true, sameSite: "lax", secure: appEnv() !== "development", path: "/", maxAge: 365 * 86_400 });
  }
  const s = await currentAccount().catch(() => null);
  const emailHash = s ? await s.service.emailHmacOf(s.accountId).catch(() => null) : null;
  const [orders, legacy] = await Promise.all([o.paidOrders().catch(() => []), o.legacyPaid().catch(() => 0)]);
  return {
    familyId,
    account: s && emailHash ? { id: s.accountId, emailHash } : null,
    deviceId,
    ip: clientIp(await headers()),
    firstPurchase: legacy === 0 && !orders.some((x) => isPaidStatus(x.status as never)),
  };
}

/**
 * Заказ оплачен (service.settlePaid → onPaid): активация «оплачено». Сбой не ломает оплату.
 * П2 (#1599): флаг promo_v1 здесь не читаем — бронь у заказа есть, только если код приняли на оплате (там флаг читается с
 * семьёй и labs). Раньше проверка без семьи пропускала «оплачено» у семей с promo_v1 в labs: бронь через 30 минут
 * освобождалась, одноразовый код снова работал, лимит и бюджет кампании не уменьшались. Нет брони — consume ничего не делает.
 */
export async function consumePromoFor(orderId: string): Promise<void> {
  try {
    await promoService()?.consume(orderId);
  } catch (e) {
    console.warn("[promo] активация после оплаты:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
  }
}

/** На что действует код — для письма и админки: «цифровая книга, язык книги» / «всё». */
export function promoWhat(c: Pick<PromoCampaign, "kind" | "skus" | "gift_sku">): string {
  if (c.kind === "gift" && c.gift_sku) return findSku(c.gift_sku) ? `${findSku(c.gift_sku)!.kind === "print" ? "печатная" : "цифровая"} книга «${findSku(c.gift_sku)!.title}»` : c.gift_sku;
  if (c.skus.length === 0) return "все покупки";
  return c.skus.map((s) => PROMO_GROUPS.find((g) => g.id === s)?.title.toLowerCase() ?? findSku(s)?.title ?? s).join(", ");
}

const dayRu = (iso: string) => new Date(iso).toLocaleDateString("ru-RU", { timeZone: "Asia/Almaty", day: "numeric", month: "long", year: "numeric" });

/** Ссылка, которая подставит код на странице оплаты. */
export function promoLink(code: string, origin: string | undefined = siteUrl()): string {
  return `${(origin ?? "").replace(/\/+$/, "")}/checkout/promo/${encodeURIComponent(prettyCode(code))}`;
}

/** Письмо с кодом (шаблон promo_code) — сразу через порт почты, не в очередь jobs. false — не ушло. */
export async function mailPromoCode(to: string, code: string, campaign: PromoCampaign, lang?: string | null): Promise<boolean> {
  try {
    await withMailLang(recipientMailLang(lang), () =>
      getMailer().send("promo_code", to, {
        code: prettyCode(code),
        label: discountLabel(campaign),
        what: promoWhat(campaign),
        until: campaign.ends_at ? dayRu(campaign.ends_at) : null,
        url: promoLink(code),
        scope: campaign.kind === "gift" && campaign.gift_sku ? { gift: campaign.gift_sku } : { skus: campaign.skus },
      }),
    );
    return true;
  } catch (e) {
    console.warn("[promo] письмо с кодом:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
    return false;
  }
}

/**
 * Порт для Н2 (награда носителю за проверку): −50 % за принятую сессию, 100 % на цифровую «Стандарт» за 3 сессии, не чаще
 * 1 кода в месяц, печать не входит. holder — постоянный id носителя (в базе — HMAC); email — куда отправить письмо с кодом
 * (в базе — HMAC почты). Код возвращается один раз: показать носителю или оставить только в письме.
 */
export async function rewardReviewer(i: { holder: string; sessions: number; email?: string | null }): Promise<{ code: string; mailed: boolean } | null> {
  const promo = promoService();
  if (!promo) return null;
  const { emailHmac } = await import("@/lib/auth/core");
  const p = pepper()!;
  const email = i.email?.trim() || null;
  const r = await promo.reviewerReward({ holder: i.holder, sessions: i.sessions, emailHash: email ? emailHmac(p, email) : null });
  const campaign = await promoStore()!.getCampaign(r.row.campaign_id);
  const mailed = email && campaign ? await mailPromoCode(email, r.code, campaign) : false;
  return { code: r.code, mailed };
}

/** HMAC почты для привязки кода (тот же, что accounts.email_hmac). null — перца нет. */
export async function promoEmailHash(email: string): Promise<string | null> {
  const p = pepper();
  if (!p) return null;
  const { emailHmac } = await import("@/lib/auth/core");
  return emailHmac(p, email);
}
