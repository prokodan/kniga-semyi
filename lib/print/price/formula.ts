// П1 (docs/v3/PRINT.md §3.2, §3.4): цена печати — чистые функции без базы, часов и окружения. Одна и та же считает цену семье, пакет центра,
// калькулятор админки и сумму партнёру. Дроби считаем целыми (BigInt): «вверх до тенге» не должно зависеть от двоичного 0,1 + 0,2.
import type { PrintKind, PrintPages, PrintTariffBody } from "../types";
import type { PriceParts, PrintPrice } from "./index";
import type { PriceRule, TariffTerms } from "./settings";

const BP = 10_000;
const big = (n: number) => BigInt(n);
/** Деление неотрицательных: вверх и до ближайшего (половина — вверх). */
const ceilDiv = (a: bigint, b: bigint) => (a + b - 1n) / b;
const roundDiv = (a: bigint, b: bigint) => (2n * a + b) / (2n * b);
/** Деньги партнёра хранятся до двух знаков, курс — до шести. */
const minor = (v: number) => big(Math.round(v * 100));
const micro = (v: number) => big(Math.round(v * 1_000_000));

export interface Rate {
  kztPerUnit: number;
  /** «2026-12-31» */
  asOf: string;
}
export const KZT_RATE: Rate = { kztPerUnit: 1, asOf: "" };

/** Курс на дату годится, пока ему не больше days дней. */
export const rateFresh = (r: Rate, days: number, now: Date): boolean => {
  const age = now.getTime() - Date.parse(`${r.asOf}T00:00:00Z`);
  return Number.isFinite(age) && age < (days + 1) * 86_400_000;
};

/** Печать одного экземпляра по страницам, сотые доли валюты партнёра, до скидки тиража и НДС. null — страниц больше последней ступени. */
function printMinor(body: PrintTariffBody, p: PrintPages): bigint | null {
  if (body.shape === "steps") {
    const step = [...body.steps].sort((a, b) => a.upTo - b.upTo).find((s) => p.total <= s.upTo);
    return step ? minor(step.price) : null;
  }
  // включённые страницы съедают сначала ч/б, потом цветные, потом страницы с фото
  let left = body.includedPages;
  const beyond = (n: number) => {
    const inside = Math.min(left, n);
    left -= inside;
    return big(n - inside);
  };
  const bw = beyond(p.bw);
  const color = beyond(p.color) + beyond(p.photo);
  return minor(body.base) + bw * minor(body.extraBw) + color * minor(body.extraColor) + big(p.photo) * minor(body.photoPage);
}

/** Скидка тиража: ступень с наибольшим from ≤ экземпляров. */
const runDiscountBp = (body: PrintTariffBody, copies: number): number => body.runDiscounts.reduce<{ from: number; bp: number } | null>((b, d) => (d.from <= copies && (!b || d.from > b.from) ? d : b), null)?.bp ?? 0;

type Misfit = "pages" | "zone";
interface Units {
  /** Сотые доли валюты: печать экземпляра, упаковка экземпляра, доставка заказа */
  print: bigint;
  packaging: bigint;
  delivery: bigint;
  discountBp: number;
  /** НДС, который надо прибавить: партнёр назвал цену без него */
  addVatBp: number;
}

function units(t: TariffTerms, pages: PrintPages, copies: number, zone: string): Units | Misfit {
  if (pages.total < t.minPages || pages.total > t.maxPages) return "pages";
  const print = printMinor(t.body, pages);
  if (print === null) return "pages";
  const way = t.body.delivery.find((d) => d.zone === zone);
  if (!way) return "zone";
  return { print, packaging: minor(t.body.packaging), delivery: minor(way.price), discountBp: runDiscountBp(t.body, copies), addVatBp: t.vatIncluded ? 0 : t.vatBp };
}

/** Сумма партнёру за тираж к выплате, в его валюте: с НДС, если он назвал цену без НДС. Тенге — вверх до целого, другие — до сотых. */
export function partnerSum(t: TariffTerms, o: { pages: PrintPages; copies: number; zone?: string }): number | null {
  const u = units(t, o.pages, o.copies, o.zone ?? "main");
  if (typeof u === "string") return null;
  const n = big(o.copies);
  // × 10⁸: скидка и НДС в базисных пунктах
  const sum = (u.print * n * big(BP - u.discountBp) + (u.packaging * n + u.delivery) * big(BP)) * big(BP + u.addVatBp);
  const scale = big(BP) * big(BP);
  return t.currency === "KZT" ? Number(ceilDiv(sum, scale * 100n)) : Number(ceilDiv(sum, scale)) / 100;
}

/** Затраты одного экземпляра, целые тенге. vatKzt — НДС партнёра внутри них: к зачёту только в режиме «плательщик НДС». */
export interface Cost {
  printKzt: number;
  packagingKzt: number;
  deliveryKzt: number;
  digitalKzt: number;
  vatKzt: number;
}
const costKzt = (c: Cost) => c.printKzt + c.packagingKzt + c.deliveryKzt + c.digitalKzt;

function costs(t: TariffTerms, rate: Rate, digitalKzt: number, o: { pages: PrintPages; copies: number; zone: string }): { first: Cost; copy: Cost } | Misfit {
  const u = units(t, o.pages, o.copies, o.zone);
  if (typeof u === "string") return u;
  // сначала валюта партнёра, потом × курс, вверх до целого тенге
  const kzt = (m: bigint, discountBp = 0) => Number(ceilDiv(m * big(BP - discountBp) * big(BP + u.addVatBp) * micro(rate.kztPerUnit), 100n * big(BP) * big(BP) * 1_000_000n));
  const vatIn = (v: number) => Number((big(v) * big(t.vatBp)) / big(BP + t.vatBp));
  const of = (delivery: number, digital: number): Cost => {
    const printKzt = kzt(u.print, u.discountBp);
    const packagingKzt = kzt(u.packaging);
    return { printKzt, packagingKzt, deliveryKzt: delivery, digitalKzt: digital, vatKzt: vatIn(printKzt) + vatIn(packagingKzt) + vatIn(delivery) };
  };
  return { first: of(kzt(u.delivery), digitalKzt), copy: of(0, 0) };
}

/** Стартовые затраты §3.2 — пока у «Фиксированной» нет партнёра: без них «прибыль» в деньгах была бы выдумкой. Печать — вместе с упаковкой. */
export const DEFAULT_COST: Readonly<Record<PrintKind, { printKzt: number; deliveryKzt: number }>> = {
  standard: { printKzt: 13_200, deliveryKzt: 2_200 },
  full: { printKzt: 19_800, deliveryKzt: 2_200 },
};

type Fees = Pick<PriceRule, "acquiringBp" | "turnoverBp" | "vatMode" | "vatBp">;
/** Доля цены, которая остаётся нам: 1 − эквайринг − налог, у плательщика НДС ещё минус НДС внутри цены (16/116). */
function keep(f: Fees): { num: bigint; den: bigint } {
  const rest = big(BP - f.acquiringBp - f.turnoverBp);
  if (f.vatMode === "none") return { num: rest, den: big(BP) };
  return { num: rest * big(BP + f.vatBp) - big(f.vatBp) * big(BP), den: big(BP) * big(BP + f.vatBp) };
}
export const feesFit = (f: Fees): boolean => keep(f).num > 0n;

/** Что останется после сборов и затрат от выручки revenueKzt. Округление — одно, до тенге. */
export function profitOf(revenueKzt: number, cost: Cost, f: Fees): number {
  const k = keep(f);
  return Number(roundDiv(big(revenueKzt) * k.num, k.den)) + (f.vatMode === "payer" ? cost.vatKzt : 0) - costKzt(cost);
}

/** Наименьшее k × step + tail, при котором после сборов хватает на затраты и прибыль. */
export function priceUp(cost: Cost, profitKzt: number, r: Fees & Pick<PriceRule, "roundStep" | "roundTail">): number {
  const k = keep(r);
  const need = Math.max(0, costKzt(cost) + profitKzt - (r.vatMode === "payer" ? cost.vatKzt : 0));
  const least = Number(ceilDiv(big(need) * k.den, k.num));
  return Math.max(0, Math.ceil((least - r.roundTail) / r.roundStep)) * r.roundStep + r.roundTail;
}

const partsOf = (priceKzt: number, c: Cost, f: Fees): PriceParts => {
  const cost = costKzt(c);
  const profitKzt = profitOf(priceKzt, c, f);
  return { printKzt: c.printKzt, packagingKzt: c.packagingKzt, deliveryKzt: c.deliveryKzt, digitalKzt: c.digitalKzt, costKzt: cost, feesKzt: priceKzt - cost - profitKzt, profitKzt };
};
const plus = (a: PriceParts, b: PriceParts, times: number): PriceParts => ({
  printKzt: a.printKzt + b.printKzt * times,
  packagingKzt: a.packagingKzt + b.packagingKzt * times,
  deliveryKzt: a.deliveryKzt + b.deliveryKzt * times,
  digitalKzt: a.digitalKzt + b.digitalKzt * times,
  costKzt: a.costKzt + b.costKzt * times,
  feesKzt: a.feesKzt + b.feesKzt * times,
  profitKzt: a.profitKzt + b.profitKzt * times,
});

/** Готовый расчёт: деньги первого, каждого следующего и всего тиража. */
export interface PriceSheet {
  firstKzt: number;
  copyKzt: number;
  totalKzt: number;
  /** Затраты первого и следующего — по ним проверяем прибыль после скидки */
  costFirst: Cost;
  costCopy: Cost;
  first: PriceParts;
  copy: PriceParts;
  run: PriceParts;
  costFrom: "tariff" | "default";
}

export interface CalcInput {
  rule: PriceRule;
  /** Действующий (или предложенный) тариф; null — партнёра с тарифом нет */
  terms: TariffTerms | null;
  /** Курс валюты тарифа, уже проверенный на свежесть; null — нет */
  rate: Rate | null;
  pages: PrintPages;
  copies: number;
  zone: string;
}

/** Цена и разбор. sheet есть и при «уточняем»: команда видит, что именно вышло за границы. */
export function calc(i: CalcInput): { price: PrintPrice; sheet: PriceSheet | null } {
  const { rule, terms, copies } = i;
  if (rule.mode === "closed") return { price: { state: "closed", reason: "mode" }, sheet: null };
  if (rule.mode === "tariff" && !terms) return { price: { state: "closed", reason: "no_tariff" }, sheet: null };
  if (rule.mode === "tariff" && !i.rate) return { price: { state: "closed", reason: "no_rate" }, sheet: null };

  let c: { first: Cost; copy: Cost };
  let costFrom: PriceSheet["costFrom"] = "tariff";
  // страницы проверяем и без курса: заказ всё равно уйдёт этому партнёру
  const made = terms ? costs(terms, i.rate ?? KZT_RATE, rule.digitalCostKzt, i) : null;
  if (typeof made === "string") return { price: { state: "review", reason: made === "pages" ? "pages" : "other" }, sheet: null };
  if (made && i.rate) c = made;
  else {
    costFrom = "default";
    const d = DEFAULT_COST[rule.kind];
    const copy: Cost = { printKzt: d.printKzt, packagingKzt: 0, deliveryKzt: 0, digitalKzt: 0, vatKzt: 0 };
    c = { first: { ...copy, deliveryKzt: d.deliveryKzt, digitalKzt: rule.digitalCostKzt }, copy };
  }

  const fixed = rule.mode === "fixed";
  if ((fixed && (rule.fixedKzt === null || rule.fixedCopyKzt === null)) || !feesFit(rule)) return { price: { state: "review", reason: "other" }, sheet: null };
  const firstKzt = fixed ? rule.fixedKzt! : priceUp(c.first, rule.profitKzt, rule);
  const copyKzt = fixed ? rule.fixedCopyKzt! : priceUp(c.copy, rule.copyProfitKzt, rule);
  const totalKzt = firstKzt + copyKzt * (copies - 1);
  const first = partsOf(firstKzt, c.first, rule);
  const copy = partsOf(copyKzt, c.copy, rule);
  const sheet: PriceSheet = { firstKzt, copyKzt, totalKzt, costFirst: c.first, costCopy: c.copy, first, copy, run: plus(first, copy, copies - 1), costFrom };

  // первый экземпляр проверяем отдельно: остальные не закрывают его недостачу; следующий не печатаем себе в убыток
  const reason = firstKzt < rule.minPriceKzt ? "below_min" : firstKzt > rule.maxPriceKzt ? "above_max" : first.profitKzt < rule.minProfitKzt || (copies > 1 && copy.profitKzt < 0) ? "low_profit" : null;
  if (reason) return { price: { state: "review", reason }, sheet };
  return { price: { state: "ok", mode: rule.mode as "fixed" | "tariff", kind: rule.kind, copies, firstKzt, copyKzt, totalKzt }, sheet };
}

const CODE2 = /^[A-Z]{2}$/;
const CODE3 = /^[A-Z]{3}$/;
const ZONE = /^[a-z0-9_-]{1,40}$/;
const int = (v: unknown, min: number, max: number): v is number => typeof v === "number" && Number.isInteger(v) && v >= min && v <= max;
export const isCountry = (v: unknown): v is string => typeof v === "string" && CODE2.test(v);
export const isCurrency = (v: unknown): v is string => typeof v === "string" && CODE3.test(v);
export const isZone = (v: unknown): v is string => typeof v === "string" && ZONE.test(v);

/** Сходятся ли цифры тарифа. Тело приходит из формы обеих сторон: проверяем всё, что потом войдёт в цену. */
export function termsOk(t: TariffTerms): boolean {
  const b = t.body as PrintTariffBody | null | undefined;
  if (!b || typeof b !== "object" || !isCurrency(t.currency) || typeof t.vatIncluded !== "boolean") return false;
  const whole = t.currency === "KZT";
  const money = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= 10_000_000 && (whole ? Number.isInteger(v) : Math.abs(v * 100 - Math.round(v * 100)) < 1e-6);
  if (!int(t.vatBp, 0, 5_000) || !int(t.leadDays, 1, 90) || !int(t.minPages, 1, 2_000) || !int(t.maxPages, t.minPages, 2_000)) return false;
  if (!money(b.packaging) || !Array.isArray(b.delivery) || !Array.isArray(b.runDiscounts)) return false;
  const zones = b.delivery.map((d) => d?.zone);
  if (zones.length > 50 || !zones.includes("main") || new Set(zones).size !== zones.length || !b.delivery.every((d) => isZone(d?.zone) && money(d.price))) return false;
  const froms = b.runDiscounts.map((d) => d?.from);
  if (froms.length > 20 || new Set(froms).size !== froms.length || !b.runDiscounts.every((d) => int(d?.from, 1, 100) && int(d.bp, 0, 9_000))) return false;
  if (b.shape === "pages") return money(b.base) && b.base > 0 && int(b.includedPages, 0, 2_000) && money(b.extraBw) && money(b.extraColor) && money(b.photoPage);
  if (b.shape !== "steps" || !Array.isArray(b.steps) || b.steps.length < 1 || b.steps.length > 50) return false;
  // ступени по возрастанию и до самого большого числа страниц: иначе у части книг цены не было бы
  return b.steps.every((s, i) => int(s?.upTo, i ? b.steps[i - 1]!.upTo + 1 : 1, 2_000) && money(s.price) && s.price > 0) && b.steps.at(-1)!.upTo >= t.maxPages;
}

/** Сходятся ли настройки цены — те же границы, что держит база. */
export function ruleOk(r: PriceRule): boolean {
  const sum = (v: unknown) => int(v, 0, 10_000_000);
  const small = (v: unknown) => int(v, 0, 1_000_000);
  const orNull = (v: unknown, ok: (x: unknown) => boolean) => v === null || ok(v);
  return (
    (r.scope === "family" || r.scope === "center") &&
    isCountry(r.country) &&
    (r.kind === "standard" || r.kind === "full") &&
    (r.mode === "fixed" || r.mode === "tariff" || r.mode === "closed") &&
    orNull(r.fixedKzt, sum) &&
    orNull(r.fixedCopyKzt, sum) &&
    (r.mode !== "fixed" || (r.fixedKzt !== null && r.fixedCopyKzt !== null)) &&
    small(r.profitKzt) &&
    small(r.copyProfitKzt) &&
    small(r.digitalCostKzt) &&
    int(r.acquiringBp, 0, 3_000) &&
    int(r.turnoverBp, 0, 3_000) &&
    (r.vatMode === "none" || r.vatMode === "payer") &&
    int(r.vatBp, 0, 5_000) &&
    feesFit(r) &&
    int(r.roundStep, 1, 100_000) &&
    int(r.roundTail, 0, r.roundStep - 1) &&
    sum(r.minPriceKzt) &&
    int(r.maxPriceKzt, r.minPriceKzt, 10_000_000) &&
    small(r.minProfitKzt) &&
    orNull(r.packagePages, (v) => int(v, 1, 2_000)) &&
    orNull(r.setExtraKzt, small) &&
    int(r.quoteDays, 1, 60) &&
    int(r.rateDays, 1, 365)
  );
}
