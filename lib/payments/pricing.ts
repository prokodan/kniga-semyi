// S1а (флаг payments_v2): расчёт цены заказа — чистая функция без базы и окружения. Одна и та же на сервере (правда)
// и в браузере (итог на экране до оплаты). Клиент цену не присылает: сервер считает сам.
//
// Правила (решения Данила 10.12):
//   • цена центра (org_prices) — фиксированная, других скидок на эту позицию нет;
//   • повышение тарифа цифры той же книги («Короткая» → «Стандарт») — доплата разницы цен (rule upgrade), не «вторая книга»;
//   • печать после купленной цифры той же книги — цена печати минус уплаченное за цифру (rule print_credit), не «вторая книга»;
//   • вторая книга −20 %: только НОВАЯ книга (другой рассказчик / другая семья того же плательщика), только на одну
//     позицию книги в заказе, когда книг уже ровно одна; третья и дальше — полная цена (books.ts — что считать «той же»);
//   • код общины АКНЦ −15 % — на каждую позицию заказа (у повышения и печати — на сумму после доплаты / зачёта);
//   • скидки не складываются: на позиции берётся бо́льшая (при равенстве — вторая книга); зачёт — не скидка-процент,
//     он вычитается отдельно и виден в строке (creditKzt).
// Деньги — целые тенге, скидка округляется до тенге (14 900 × 20 % = 2 980 → 11 920).
import { bookRelation, type OwnedBook } from "./books";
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
  /** second_book | upgrade | print_credit | community:akcc | org:akcc | owned | null */
  rule: string | null;
  /** Зачтено уже уплаченное (повышение тарифа, печать после цифры): входит в discountKzt */
  creditKzt?: number;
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
  /**
   * Сколько РАЗНЫХ книг у плательщика уже оплачено (без этого заказа): основа «второй книги». Повышение тарифа и печать
   * после цифры новой книги не добавляют (books.ts → distinctBooks).
   */
  paidBooks: number;
  /**
   * Что у семьи уже куплено по книгам: по нему покупка той же книги считается доплатой / зачётом, а не второй книгой.
   * Не передан — всё, что покупается, считается новой книгой (прежнее поведение).
   */
  owned?: readonly OwnedBook[];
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
    const rel = isBookSku(it.sku) && input.owned ? bookRelation(input.owned, it.sku, it.meta?.storyteller ?? null) : ({ kind: "new" } as const);

    // Уже есть в том же или более полном виде: заказ такой книги не создаётся (service.createOrder), строка — для экрана.
    if (rel.kind === "owned") return { sku: it.sku, title: skuTitle(it.sku), unitKzt: unit, discountKzt: 0, totalKzt: unit, rule: "owned", ...meta };

    // Повышение тарифа и печать после цифры: из цены вычитается зачёт; процентные скидки — только код общины, на остаток.
    if (rel.kind === "upgrade" || rel.kind === "print_after_digital") {
      const credit = Math.min(unit, rel.kind === "upgrade" ? (input.book.amounts[rel.from] ?? 0) : rel.creditKzt);
      const rest = unit - credit;
      const community = input.community ? Math.min(pct(rest, input.community.pct), rest) : 0;
      const discount = credit + community;
      const rule = credit > 0 ? (rel.kind === "upgrade" ? "upgrade" : "print_credit") : community > 0 ? `community:${input.community!.ref}` : null;
      const from = findSku(rel.from)?.title ?? rel.from;
      const title = rel.kind === "upgrade" ? `${skuTitle(it.sku)} — доплата с «${from}»` : `${skuTitle(it.sku)} — с зачётом цифровой «${from}»`;
      return { sku: it.sku, title, unitKzt: unit, discountKzt: discount, totalKzt: unit - discount, rule, ...(credit > 0 ? { creditKzt: credit } : {}), ...meta };
    }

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
