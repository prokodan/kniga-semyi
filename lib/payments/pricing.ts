// S1а (флаг payments_v2): расчёт цены заказа — чистая функция без базы и окружения. Одна и та же на сервере (правда)
// и в браузере (итог на экране до оплаты). Клиент цену не присылает: сервер считает сам.
//
// Правила (решения Данила 10.12):
//   • цена центра (org_prices) — фиксированная, других скидок на эту позицию нет;
//   • вторая книга −20 %: только на одну позицию книги в заказе, когда у семьи уже ровно одна оплаченная книга;
//     третья и дальше — полная цена. «Вторая» считается по семье (плательщика без аккаунтов нет, account_id = null);
//   • код общины АКНЦ −15 % — на каждую позицию заказа;
//   • скидки не складываются: на позиции берётся бо́льшая (при равенстве — вторая книга).
// Деньги — целые тенге, скидка округляется до тенге (14 900 × 20 % = 2 980 → 11 920).
import { COMMUNITY_PCT, findSku, isBookSku, SECOND_BOOK_PCT, skuTitle, type PriceBook } from "./catalog";

export interface QuoteItemInput {
  sku: string;
  meta?: Record<string, string>;
}

export interface QuoteLine {
  sku: string;
  title: string;
  unitKzt: number;
  discountKzt: number;
  totalKzt: number;
  /** second_book | community:akcc | org:akcc | null */
  rule: string | null;
  meta?: Record<string, string>;
}

export interface Quote {
  lines: QuoteLine[];
  amountKzt: number;
  discountKzt: number;
  version: string;
  /** Главное правило заказа (первое применённое) — orders.discount_rule */
  rule: string | null;
}

export interface QuoteInput {
  items: readonly QuoteItemInput[];
  book: PriceBook;
  /** Сколько оплаченных книг у семьи уже есть (без этого заказа) */
  paidBooks: number;
  /** Код общины принят: { ref: "akcc", pct: 15 } */
  community?: { ref: string; pct: number } | null;
  /** Цены центра, если платит центр: org_ref и цены SKU */
  org?: { ref: string; prices: Readonly<Record<string, number>> } | null;
}

export class PricingError extends Error {
  constructor(
    readonly code: "unknown_sku",
    readonly sku: string,
  ) {
    super(`${code}: ${sku}`);
  }
}

const pct = (unit: number, p: number) => Math.round((unit * p) / 100);

export function quote(input: QuoteInput): Quote {
  let secondBookLeft = input.paidBooks === 1;
  const lines = input.items.map((it): QuoteLine => {
    const orgUnit = input.org?.prices[it.sku];
    const base = input.book.amounts[it.sku];
    if (typeof orgUnit !== "number" && typeof base !== "number") throw new PricingError("unknown_sku", it.sku);
    if (!findSku(it.sku)) throw new PricingError("unknown_sku", it.sku);
    const meta = it.meta ? { meta: it.meta } : {};
    if (typeof orgUnit === "number") {
      return { sku: it.sku, title: skuTitle(it.sku), unitKzt: orgUnit, discountKzt: 0, totalKzt: orgUnit, rule: `org:${input.org!.ref}`, ...meta };
    }
    const unit = base!;
    const candidates: { rule: string; discount: number }[] = [];
    if (secondBookLeft && isBookSku(it.sku)) candidates.push({ rule: "second_book", discount: pct(unit, SECOND_BOOK_PCT) });
    if (input.community) candidates.push({ rule: `community:${input.community.ref}`, discount: pct(unit, input.community.pct) });
    const best = candidates.reduce<{ rule: string; discount: number } | null>((b, c) => (!b || c.discount > b.discount ? c : b), null);
    if (best?.rule === "second_book") secondBookLeft = false;
    const discount = best && best.discount > 0 ? Math.min(best.discount, unit) : 0;
    return { sku: it.sku, title: skuTitle(it.sku), unitKzt: unit, discountKzt: discount, totalKzt: unit - discount, rule: discount > 0 ? best!.rule : null, ...meta };
  });
  const amountKzt = lines.reduce((s, l) => s + l.totalKzt, 0);
  const discountKzt = lines.reduce((s, l) => s + l.discountKzt, 0);
  return { lines, amountKzt, discountKzt, version: input.book.version, rule: lines.find((l) => l.rule)?.rule ?? null };
}

/** Коды общины из окружения: «akcc:КОД1,akcc:КОД2». Сравнение без регистра и пробелов по краям. */
export function parseCommunityCodes(raw: string | undefined): Map<string, string> {
  const m = new Map<string, string>();
  for (const part of (raw ?? "").split(",")) {
    const i = part.indexOf(":");
    if (i <= 0) continue;
    const ref = part.slice(0, i).trim().toLowerCase();
    const code = part.slice(i + 1).trim();
    if (/^[a-z][a-z0-9_]{1,29}$/.test(ref) && code) m.set(normCode(code), ref);
  }
  return m;
}

export const normCode = (code: string) => code.trim().toLocaleUpperCase("ru-RU");

/** Принять код общины: null — не подошёл. Процент один на все общины (сейчас — АКНЦ). */
export function matchCommunityCode(codes: ReadonlyMap<string, string>, input: string | null | undefined): { ref: string; pct: number } | null {
  if (!input?.trim()) return null;
  const ref = codes.get(normCode(input));
  return ref ? { ref, pct: COMMUNITY_PCT } : null;
}
