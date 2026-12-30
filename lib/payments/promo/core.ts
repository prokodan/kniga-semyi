// Л1f (флаг promo_v1): чистая часть промокодов — типы, коды, хэши, умолчания, на что действует код и сколько он даёт.
// Без базы, окружения и server-only (но с node:crypto — в браузер не тащить: правила скидки для браузера — ./rules.ts).
// Решения Данила 16.12 — docs/v3/PAYMENTS.md §11.
import { createHmac, randomInt } from "node:crypto";
import { isFullOffer, type DiscountKind, type PromoOffer } from "./rules";

export * from "./rules";

export type PromoKind = "personal" | "campaign" | "gift";
export type RedemptionStatus = "reserved" | "consumed" | "released";

/** Умолчания (решения 16.12): кампания — 50 использований и 30 дней; личный и подарок — одно использование. */
export const CAMPAIGN_DEFAULT_USES = 50;
export const CAMPAIGN_DEFAULT_DAYS = 30;
/** Бронь кода на время оплаты; без оплаты гаснет. */
export const RESERVE_MIN = 30;
/** Перебор: не больше 5 неудачных попыток за 10 минут на аккаунт, устройство и IP (каждый ключ отдельно). */
export const ATTEMPT_LIMIT = 5;
export const ATTEMPT_WINDOW_MIN = 10;
/** Всплеск: столько неудач у всех за окно — тревога в бот (одна на порог, без кодов). */
export const SPIKE_FAILS = 30;
/** Пометка в админке: столько активаций разных книг с одного устройства. */
export const DEVICE_FLAG_AT = 3;
/** Награда носителю (Н2): не чаще одного кода за столько дней. */
export const HOLDER_COOLDOWN_DAYS = 30;

/** Личный код: 10 знаков без путаных 0 / O / 1 / I. */
export const PERSONAL_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
export const PERSONAL_LEN = 10;

export interface PromoCampaign {
  id: string;
  slug: string | null;
  kind: PromoKind;
  title: string;
  discount_kind: DiscountKind;
  discount_value: number;
  skus: string[];
  gift_sku: string | null;
  starts_at: string;
  ends_at: string | null;
  max_uses: number | null;
  budget_kzt: number | null;
  budget_used_kzt: number;
  first_purchase_only: boolean;
  allow_free_print: boolean;
  active: boolean;
  created_by: string;
  created_at: string;
}

export interface PromoCode {
  id: string;
  campaign_id: string;
  code_hash: string;
  /** Читаемый код — только у кампании (его раздают); у личного и подарка — null (показ один раз). */
  code_text: string | null;
  email_hash: string | null;
  holder_hash: string | null;
  max_uses: number | null;
  uses: number;
  active: boolean;
  created_at: string;
}

export interface Redemption {
  id: string;
  code_id: string;
  campaign_id: string;
  family_id: string;
  account_id: string | null;
  order_id: string | null;
  status: RedemptionStatus;
  discount_kzt: number;
  device_hash: string | null;
  ip_hash: string | null;
  reserved_at: string;
  expires_at: string;
  consumed_at: string | null;
  released_at: string | null;
}

/** Нормализация ввода: без пробелов и регистра; кириллические двойники латиницы — в латиницу (А/В/Е/К/М/Н/О/Р/С/Т/Х). */
export function normalizePromo(input: string): string {
  const map: Record<string, string> = { А: "A", В: "B", Е: "E", К: "K", М: "M", Н: "H", О: "O", Р: "P", С: "C", Т: "T", Х: "X" };
  return input
    .trim()
    .toUpperCase()
    .replace(/[\s_]+/g, "")
    .replace(/[АВЕКМНОРСТХ]/g, (ch) => map[ch] ?? ch);
}

/** Код кампании, который вводит админка: латиница, цифры и дефис, 4–24 знака. */
export const isCampaignCode = (code: string) => /^[A-Z0-9-]{4,24}$/.test(code);

/** HMAC кода (поиск в базе) — перцем входа; без перца не работает (сервер без AUTH_PEPPER промокоды не включает). */
export const promoHash = (pepper: string, code: string) => createHmac("sha256", pepper).update(`promo:${normalizePromo(code)}`, "utf8").digest("hex");

/** Короткий хэш устройства / IP / ключа попыток (32 hex). */
export const shortHash = (pepper: string, kind: string, value: string) => createHmac("sha256", pepper).update(`promo-${kind}:${value}`, "utf8").digest("hex").slice(0, 32);

/** Личный код: 10 знаков из PERSONAL_ALPHABET (≈ 50 бит). */
export function personalCode(rand: (n: number) => number = randomInt): string {
  let s = "";
  for (let i = 0; i < PERSONAL_LEN; i++) s += PERSONAL_ALPHABET[rand(PERSONAL_ALPHABET.length)];
  return s;
}

/** Личный код по ключу повтора (#2051): тот же ключ — тот же код. Угадать нельзя: без перца его не посчитать. */
export function repeatCode(pepper: string, key: string): string {
  const bytes = createHmac("sha256", pepper).update(`promo-repeat:${key}`, "utf8").digest();
  let i = 0;
  return personalCode((n) => bytes[i++]! % n); // знаков в алфавите 32 — остаток от байта распределён ровно
}

/** Код для человека: «ABCDE-FGHJK» (личный); кампания — как есть. Ввод с дефисом и без принимается одинаково. */
export const prettyCode = (code: string) => (code.length === PERSONAL_LEN && !code.includes("-") ? `${code.slice(0, 5)}-${code.slice(5)}` : code);

/** Дефис в личном коде — только для глаз: «ABCDE-FGHJK» = «ABCDEFGHJK». Код кампании с дефисом — как ввели. */
export function lookupVariants(input: string): string[] {
  const n = normalizePromo(input);
  const bare = n.replace(/-/g, "");
  return bare.length === PERSONAL_LEN && bare !== n ? [n, bare] : [n];
}

/** Предложение для расчёта цены из кампании и кода. */
export function offerOf(c: PromoCampaign, code: Pick<PromoCode, "id">): PromoOffer {
  return {
    codeId: code.id,
    campaignId: c.id,
    kind: c.discount_kind,
    value: c.discount_value,
    skus: c.kind === "gift" && c.gift_sku ? [c.gift_sku] : c.skus,
    allowFreePrint: c.allow_free_print,
  };
}

/**
 * Почему код не подходит — для журнала и тестов (семье всегда NOT_VALID_RU). null — подходит.
 * Проверяет всё, кроме лимита и бюджета: их держит бронь (reserve) атомарно.
 */
export type Refusal =
  | "unknown"
  | "inactive"
  | "not_started"
  | "expired"
  | "used_up"
  | "budget"
  | "email"
  | "need_account"
  | "first_purchase"
  | "print_free"
  | "not_applicable"
  | "used_by_family"
  | "rate_limited";

export interface EligibilityInput {
  campaign: PromoCampaign;
  code: PromoCode;
  at: Date;
  /** Аккаунт плательщика: id и HMAC почты (почта аккаунта подтверждена кодом или Google). null — гость по ссылке. */
  account: { id: string; emailHash: string } | null;
  /** У семьи ещё нет ни одной оплаты (для «только первая покупка»). */
  firstPurchase: boolean;
}

export function refusalOf(i: EligibilityInput): Refusal | null {
  const { campaign: c, code } = i;
  if (!c.active || !code.active) return "inactive";
  const t = i.at.getTime();
  if (new Date(c.starts_at).getTime() > t) return "not_started";
  if (c.ends_at && new Date(c.ends_at).getTime() <= t) return "expired";
  if (code.max_uses !== null && code.uses >= code.max_uses) return "used_up";
  if (c.budget_kzt !== null && c.budget_used_kzt >= c.budget_kzt) return "budget";
  if (code.email_hash && code.email_hash !== i.account?.emailHash) return "email";
  if (isFullOffer(c) && !i.account) return "need_account";
  if (c.first_purchase_only && !i.firstPurchase) return "first_purchase";
  if (c.kind === "gift" && c.gift_sku && c.gift_sku.startsWith("book.print.") && !c.allow_free_print) return "print_free";
  return null;
}
