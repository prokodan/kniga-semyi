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
//     он вычитается отдельно и виден в строке (creditKzt);
//   • Л1f (флаг promo_v1, решения 16.12): промокод — ещё один кандидат рядом с «второй книгой» и кодом общины (у повышения
//     и печати после цифры — на остаток после зачёта, вместе с кодом общины); не складывается; при равенстве проигрывает.
//     Скидка в ₸ — на одну позицию заказа; 100 % на печать — только с галочкой кампании (promo/core.ts → promoDiscountOn).
//   • В1c (флаг book_editions, решения 18.12): апгрейд версии «upgrade.<от>.<до>» — цена версии «до» минус цена версии «от»
//     по ТЕКУЩЕМУ каталогу (rule upgrade, зачёт в creditKzt); дальше — как у повышения тарифа: «второй книги» нет, код общины
//     или промокод — один лучший, на остаток после зачёта. Понижения нет (такой SKU не существует).
//   • Р6а (флаг rod_discount, docs/v3/ROD.md §11): `rod` — «Книга Рода −20 %», ещё один кандидат: только на одну НОВУЮ цифровую книгу
//     (не печать, не повышение, не дополнения); `rod_credit` — зачёт Рода в ₸: одна позиция заказа — дополнение или печать. Оба не
//     складываются ни с чем: на позиции остаётся бо́льшая скидка, при равенстве зачёт не тратится. Кому положено — решает сервер
//     (lib/payments/rod), сюда приходит готовое; не передано — расчёт прежний до байта.
//   • А2 (флаг centers_v1, решение 24.12): `centerPrint` — печать семье любого центра −15 %, без кода. Только печать; ещё один кандидат:
//     после своей цифры — на остаток. Кто семья центра, решает сервер (lib/centers/print-price.ts); не передано — расчёт прежний.
//   • П1 (флаг print_partners_v1, docs/v3/PRINT.md §3.4): `print` — цена всего тиража из расчёта печати вместо прайса. Скидка по-прежнему одна.
//     Сильнее maxDiscountKzt она опустила бы прибыль ниже минимума: printLow — такой заказ не продаём. 100 % на печать с галочкой — подарок, можно.
//     repeat — ещё один тираж уже купленной книги: без зачёта цифры (он потрачен) и без «второй книги». Не передано — расчёт прежний.
// Деньги — целые тенге, скидка округляется до тенге (14 900 × 20 % = 2 980 → 11 920).
import { bookRelation, isDigitalSku, isPrintSku, upgradeRelation, type OwnedBook } from "./books";
import { COMMUNITY_PCT, EDITION_SKU, findSku, isBookSku, parseUpgrade, runTitle, SECOND_BOOK_PCT, skuTitle, type PriceBook } from "./catalog";
import { promoDiscountOn, promoRule, type PromoOffer } from "./promo/rules";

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
  /** second_book | upgrade | print_credit | community:akcc | center_print:<центр> | org:akcc | promo:<8 знаков id кода> | rod | rod_credit | owned | null */
  rule: string | null;
  /** Зачтено уже уплаченное (повышение тарифа, печать после цифры): входит в discountKzt */
  creditKzt?: number;
  /** Р6а: сколько на этой позиции списал зачёт Рода (входит в discountKzt). Не creditKzt: это не уплаченное за эту книгу */
  rodCreditKzt?: number;
  /** А2: на остаток после зачёта действует скидка семьям центра (правило строки — print_credit, поэтому отметка отдельно) */
  centerPrint?: true;
  meta?: Record<string, string>;
}

export interface Quote {
  lines: QuoteLine[];
  amountKzt: number;
  discountKzt: number;
  version: string;
  /** Главное правило заказа (первое применённое) — orders.discount_rule */
  rule: string | null;
  /**
   * Л1f: промокод передан — сколько он дал (applied: хоть одна позиция взяла его) и сколько дал бы без других скидок (best).
   * applied = false и best > 0 — «У вас уже скидка больше — оставили её»; best = 0 — код к этой корзине не подходит.
   * П2 (#1605): zeroesLine — код обнулил хотя бы одну позицию (скидка суммой ≥ цены, 100 %): то же правило, что у 100 % —
   * только аккаунту с подтверждённой почтой (promo/checkout.ts → promoView).
   */
  promo?: { applied: boolean; discountKzt: number; bestKzt: number; zeroesLine?: true };
  /** П1: со скидкой прибыль печати ниже минимальной. Клиенту не отдаём: сервер отвечает «уточняем цену» */
  printLow?: true;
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
  /** Л1f: промокод (проверен сервером: срок, лимит, почта — promo/service.ts) */
  promo?: PromoOffer | null;
  /** Р6а: этой книге положена «Книга Рода» — процент */
  rod?: { pct: number } | null;
  /** Р6а: зачёт Рода, который аккаунт может потратить сейчас, ₸ */
  rodCredit?: { kzt: number } | null;
  /** А2: семья какого-либо центра — печать со скидкой */
  centerPrint?: CenterPrintOffer | null;
  /** П1: печать через партнёров — цена тиража и сколько можно уступить. Только на сервере */
  print?: PrintOffer | null;
}

export interface PrintOffer {
  /** Цена всего тиража */
  unitKzt: number;
  /** Цена первого экземпляра: 100 % по коду — это подаренная книга, а не весь тираж */
  firstKzt: number;
  maxDiscountKzt: number;
  repeat?: true;
}

export interface CenterPrintOffer {
  ref: string;
  pct: number;
}

export class PricingError extends Error {
  constructor(
    readonly code: "unknown_sku" | "bad_upgrade",
    readonly sku: string,
  ) {
    super(`${code}: ${sku}`);
  }
}

const pct = (unit: number, p: number) => Math.round((unit * p) / 100);

/** Правило строки: отдельное от кода общины — пересчёт перед оплатой (recheck.ts) не должен раздать скидку всему заказу. */
const centerPrintRule = (ref: string) => `center_print:${ref}`;
export const isCenterPrintRule = (rule: string | null | undefined): boolean => rule?.startsWith("center_print:") ?? false;

/** Р6а: на что тратится зачёт Рода (§11.3): сказка, язык, аудиокнига и другие дополнения, печать. Не цифровая книга и не доплата за неё. */
export const rodCreditFits = (sku: string): boolean => sku.startsWith("extra.") || isPrintSku(sku);

export function quote(input: QuoteInput): Quote {
  let secondBookLeft = input.paidBooks === 1;
  let rodLeft = Boolean(input.rod);
  let rodCreditLeft = input.rodCredit?.kzt ?? 0;
  // Л1f: скидка промокода в ₸ — одна на заказ (первая позиция, где она выиграла); процент и 100 % — на каждую подходящую
  let promoKztLeft = input.promo?.kind === "kzt";
  let promoApplied = 0;
  let promoBest = 0;
  let promoZeroes = false;
  let printLow = false;
  const fullPromo = input.promo?.kind === "free" || (input.promo?.kind === "pct" && input.promo.value >= 100);
  const takePromo = (sku: string, price: number): number => {
    if (!input.promo) return 0;
    const d = promoDiscountOn(input.promo, sku, price);
    if (input.promo.kind === "kzt") promoBest = Math.max(promoBest, d);
    else promoBest += d;
    return input.promo.kind === "kzt" && !promoKztLeft ? 0 : d;
  };
  const promoUsed = (d: number, price: number) => {
    promoApplied += d;
    if (price > 0 && d >= price) promoZeroes = true;
    if (input.promo?.kind === "kzt") promoKztLeft = false;
  };
  const lines = input.items.map((it): QuoteLine => {
    const up = parseUpgrade(it.sku);
    if (up) return upgradeLine(it, up, input, takePromo, promoUsed);
    const orgUnit = input.org?.prices[it.sku];
    const base = input.book.amounts[it.sku];
    if (typeof orgUnit !== "number" && typeof base !== "number") throw new PricingError("unknown_sku", it.sku);
    if (!findSku(it.sku)) throw new PricingError("unknown_sku", it.sku);
    const meta = it.meta ? { meta: it.meta } : {};
    if (typeof orgUnit === "number") {
      return { sku: it.sku, title: skuTitle(it.sku), unitKzt: orgUnit, discountKzt: 0, totalKzt: orgUnit, rule: `org:${input.org!.ref}`, ...meta };
    }
    const offer = isPrintSku(it.sku) ? input.print : null;
    const unit = offer ? offer.unitKzt : base!;
    const cap = offer ? offer.maxDiscountKzt : Infinity;
    const checkCap = (discount: number, promo: boolean) => {
      if (discount > cap && !(promo && fullPromo)) printLow = true;
    };
    const more = offer ? offer.unitKzt - offer.firstKzt : 0;
    const promoOn = (price: number) => Math.min(takePromo(it.sku, price), fullPromo ? Math.max(0, price - more) : price);
    const found = isBookSku(it.sku) && input.owned ? bookRelation(input.owned, it.sku, it.meta?.storyteller ?? null) : ({ kind: "new" } as const);
    const again = found.kind === "owned" && offer?.repeat === true;
    const rel = again ? ({ kind: "new" } as const) : found;
    const name = `${skuTitle(it.sku)}${runTitle(it.meta)}`;

    // Уже есть в том же или более полном виде: заказ такой книги не создаётся (service.createOrder), строка — для экрана.
    if (rel.kind === "owned") return { sku: it.sku, title: name, unitKzt: unit, discountKzt: 0, totalKzt: unit, rule: "owned", ...meta };

    // Повышение тарифа и печать после цифры: из цены вычитается зачёт; процентные скидки — только код общины, на остаток.
    if (rel.kind === "upgrade" || rel.kind === "print_after_digital") {
      const credit = Math.min(unit, rel.kind === "upgrade" ? (input.book.amounts[rel.from] ?? 0) : rel.creditKzt);
      const rest = unit - credit;
      const communityKzt = input.community ? Math.min(pct(rest, input.community.pct), rest) : 0;
      const promoKzt = promoOn(rest);
      const rodCreditKzt = rodCreditFits(it.sku) ? Math.min(rodCreditLeft, rest, cap) : 0;
      // код общины при равной скидке главнее: строка с кодом такая же, как до А2
      const centerKzt = input.centerPrint && isPrintSku(it.sku) ? Math.min(pct(rest, input.centerPrint.pct), rest) : 0;
      const ownKzt = Math.max(communityKzt, centerKzt);
      const useCredit = rodCreditKzt > Math.max(promoKzt, ownKzt);
      if (useCredit) rodCreditLeft = 0;
      const usePromo = !useCredit && promoKzt > ownKzt;
      const useCenter = !useCredit && !usePromo && centerKzt > communityKzt;
      if (usePromo) promoUsed(promoKzt, rest);
      const extra = useCredit ? rodCreditKzt : usePromo ? promoKzt : ownKzt;
      checkCap(extra, usePromo);
      const discount = credit + extra;
      const restRule = extra > 0 ? (useCredit ? "rod_credit" : usePromo ? promoRule(input.promo!.codeId) : useCenter ? centerPrintRule(input.centerPrint!.ref) : `community:${input.community!.ref}`) : null;
      const rule = credit > 0 ? (rel.kind === "upgrade" ? "upgrade" : "print_credit") : restRule;
      const from = findSku(rel.from)?.title ?? rel.from;
      const title = rel.kind === "upgrade" ? `${name} — доплата с «${from}»` : `${name} — с зачётом цифровой «${from}»`;
      return { sku: it.sku, title, unitKzt: unit, discountKzt: discount, totalKzt: unit - discount, rule, ...(credit > 0 ? { creditKzt: credit } : {}), ...(useCredit ? { rodCreditKzt } : {}), ...(useCenter ? { centerPrint: true as const } : {}), ...meta };
    }

    const candidates: { rule: string; discount: number }[] = [];
    if (secondBookLeft && !again && isBookSku(it.sku)) candidates.push({ rule: "second_book", discount: pct(unit, SECOND_BOOK_PCT) });
    if (rodLeft && isDigitalSku(it.sku)) candidates.push({ rule: "rod", discount: pct(unit, input.rod!.pct) });
    if (input.community) candidates.push({ rule: `community:${input.community.ref}`, discount: pct(unit, input.community.pct) });
    if (input.centerPrint && isPrintSku(it.sku)) candidates.push({ rule: centerPrintRule(input.centerPrint.ref), discount: pct(unit, input.centerPrint.pct) });
    const promoKzt = promoOn(unit);
    if (promoKzt > 0) candidates.push({ rule: promoRule(input.promo!.codeId), discount: promoKzt });
    if (rodCreditLeft > 0 && rodCreditFits(it.sku)) candidates.push({ rule: "rod_credit", discount: Math.min(rodCreditLeft, unit, cap) });
    const best = candidates.reduce<{ rule: string; discount: number } | null>((b, c) => (!b || c.discount > b.discount ? c : b), null);
    if (best?.rule === "second_book") secondBookLeft = false;
    if (best?.rule === "rod") rodLeft = false;
    if (best?.rule === "rod_credit") rodCreditLeft = 0;
    if (best && best.discount > 0 && best.rule.startsWith("promo:")) promoUsed(Math.min(best.discount, unit), unit);
    const discount = best && best.discount > 0 ? Math.min(best.discount, unit) : 0;
    checkCap(discount, best?.rule.startsWith("promo:") ?? false);
    return { sku: it.sku, title: name, unitKzt: unit, discountKzt: discount, totalKzt: unit - discount, rule: discount > 0 ? best!.rule : null, ...(discount > 0 && best!.rule === "rod_credit" ? { rodCreditKzt: discount } : {}), ...meta };
  });
  const amountKzt = lines.reduce((s, l) => s + l.totalKzt, 0);
  const discountKzt = lines.reduce((s, l) => s + l.discountKzt, 0);
  const promo = input.promo ? { promo: { applied: promoApplied > 0, discountKzt: promoApplied, bestKzt: promoBest, ...(promoZeroes ? { zeroesLine: true as const } : {}) } } : {};
  return { lines, amountKzt, discountKzt, version: input.book.version, rule: lines.find((l) => l.rule)?.rule ?? null, ...promo, ...(printLow ? { printLow: true as const } : {}) };
}

/**
 * В1c: строка апгрейда версии. Зачёт — цена версии «от» по каталогу (не уплаченное: промокод и скидки прежней покупки
 * не уменьшают доплату), остаток — со скидкой общины или промокода (одна лучшая). Без owned — считаем, что версия «от» есть.
 */
function upgradeLine(
  it: QuoteItemInput,
  up: { from: keyof typeof EDITION_SKU; to: keyof typeof EDITION_SKU },
  input: QuoteInput,
  takePromo: (sku: string, price: number) => number,
  promoUsed: (d: number, price: number) => void,
): QuoteLine {
  const meta = it.meta ? { meta: it.meta } : {};
  const toSku = EDITION_SKU[up.to];
  const fromSku = EDITION_SKU[up.from];
  const unit = input.book.amounts[toSku];
  const fromPrice = input.book.amounts[fromSku];
  if (typeof unit !== "number" || typeof fromPrice !== "number") throw new PricingError("unknown_sku", it.sku);
  if (input.owned) {
    const rel = upgradeRelation(input.owned, it.sku, it.meta?.storyteller ?? null);
    if (rel.kind === "owned") return { sku: it.sku, title: skuTitle(it.sku), unitKzt: unit, discountKzt: 0, totalKzt: unit, rule: "owned", ...meta };
    if (rel.kind === "stale") throw new PricingError("bad_upgrade", it.sku);
  }
  const credit = Math.min(unit, fromPrice);
  const rest = unit - credit;
  const communityKzt = input.community ? Math.min(pct(rest, input.community.pct), rest) : 0;
  const promoKzt = takePromo(it.sku, rest);
  const usePromo = promoKzt > communityKzt;
  if (usePromo) promoUsed(promoKzt, rest);
  const extra = usePromo ? promoKzt : communityKzt;
  const discount = credit + extra;
  const title = `${skuTitle(toSku)} — доплата с «${findSku(fromSku)!.title}»`;
  return { sku: it.sku, title, unitKzt: unit, discountKzt: discount, totalKzt: unit - discount, rule: credit > 0 ? "upgrade" : extra > 0 ? (usePromo ? promoRule(input.promo!.codeId) : `community:${input.community!.ref}`) : null, ...(credit > 0 ? { creditKzt: credit } : {}), ...meta };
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
