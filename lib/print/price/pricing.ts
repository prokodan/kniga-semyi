// П1 (docs/v3/PRINT.md §3): расчёт для семьи, центра и админки поверх чистой формулы. Клиент присылает только страну, зону, вид и тираж;
// страницы берём из собранного файла этой семьи, цену — из действующих настроек и тарифа.
import type { Edition } from "@/content/editions";
import type { PrintFiles } from "../file";
import { isPartnerId } from "../partners";
import { COPIES_MAX, HOME_COUNTRY, isPrintKind, MAIN_ZONE, type PriceScope, type PrintKind, type PrintPages } from "../types";
import { calc, isCountry, isZone, KZT_RATE, partnerSum, profitOf, rateFresh, ruleOk, termsOk, type PriceSheet, type Rate } from "./formula";
import type { PriceAsk, PriceParts, PriceReview, PrintPrice, PrintPricing, PrintQuote } from "./index";
import { findRoute, routes, type NoRoute, type Route } from "./route";
import { liveRule } from "./rules";
import type { PriceRule, PriceRuleVersion, TariffTerms } from "./settings";
import type { PriceStore, QuoteRow } from "./store";

/** Типовая книга (П0): без вёрстки точнее не знаем. Все страницы — текст. */
export const TYPICAL_PAGES: Readonly<Record<Edition, number>> = { short: 80, standard: 120, full: 200 };
const plain = (n: number): PrintPages => ({ total: n, bw: n, color: 0, photo: 0, blank: 0 });
/** Самая тонкая типовая книга вида — «от N ₸»: «Короткая» печатается по «Стандарту». */
const THINNEST: Readonly<Record<PrintKind, Edition>> = { standard: "short", full: "full" };

export class PrintAskError extends Error {
  constructor(readonly code: "country" | "zone" | "kind" | "copies" | "file") {
    super(`print_ask_${code}`);
    this.name = "PrintAskError";
  }
}

/** Страна, зона, вид и тираж пришли от клиента: чужих значений в расчёт не пускаем. */
export function checkAsk(ask: PriceAsk): { country: string; zone: string; kind: PrintKind; copies: number } {
  const zone = ask.zone ?? MAIN_ZONE;
  if (!isCountry(ask.country)) throw new PrintAskError("country");
  if (!isZone(zone)) throw new PrintAskError("zone");
  if (!isPrintKind(ask.kind)) throw new PrintAskError("kind");
  if (!Number.isInteger(ask.copies) || ask.copies < 1 || ask.copies > COPIES_MAX) throw new PrintAskError("copies");
  return { country: ask.country, zone, kind: ask.kind, copies: ask.copies };
}

interface Scene {
  rule: PriceRuleVersion | null;
  route: Route | null;
  why: NoRoute;
  rate: Rate | null;
}

async function rateFor(s: PriceStore, currency: string, days: number, now: Date): Promise<Rate | null> {
  if (currency === "KZT") return KZT_RATE;
  const r = (await s.rates()).find((x) => x.currency === currency);
  return r && rateFresh(r, days, now) ? { kztPerUnit: r.kztPerUnit, asOf: r.asOf } : null;
}

async function sceneOf(s: PriceStore, scope: PriceScope, country: string, kind: PrintKind, now: Date): Promise<Scene> {
  const rule = liveRule(await s.rules(scope, country, kind), now);
  const { route, why } = await findRoute(s, country, kind, now);
  return { rule, route, why, rate: rule && route ? await rateFor(s, route.tariff.currency, rule.rateDays, now) : null };
}

const SOON: { price: PrintPrice; sheet: PriceSheet | null } = { price: { state: "soon" }, sheet: null };

function priceIn(c: Scene, o: { pages: PrintPages; copies: number; zone: string }): { price: PrintPrice; sheet: PriceSheet | null } {
  if (!c.rule) return SOON;
  if (c.rule.mode === "tariff" && !c.route) return c.why === "soon" ? SOON : { price: { state: "closed", reason: c.why }, sheet: null };
  return calc({ rule: c.rule, terms: c.route?.tariff ?? null, rate: c.rate, ...o });
}

/** Условия тарифа без служебных полей: их храним в снимке, чтобы сумму можно было пересчитать через год. */
export const termsOf = (t: TariffTerms): TariffTerms => ({ currency: t.currency, vatIncluded: t.vatIncluded, vatBp: t.vatBp, leadDays: t.leadDays, minPages: t.minPages, maxPages: t.maxPages, body: t.body });

/** Снимок расчёта (print_quotes.snapshot → print_order_money.snapshot). Скидки и зачёт добавит оплата. */
function snapshotOf(c: Scene & { rule: PriceRuleVersion }, o: { zone: string; copies: number; pages: PrintPages }, sheet: PriceSheet | null, beforeKzt: number | null): Record<string, unknown> {
  return {
    v: 1,
    mode: c.rule.mode,
    country: c.rule.country,
    zone: o.zone,
    kind: c.rule.kind,
    copies: o.copies,
    pages: o.pages,
    rule: c.rule,
    tariff: c.route ? { id: c.route.tariff.id, version: c.route.tariff.version, partnerId: c.route.partner.id, ...termsOf(c.route.tariff) } : null,
    rate: c.route && c.rate ? { currency: c.route.tariff.currency, ...c.rate } : null,
    firstKzt: sheet?.firstKzt ?? null,
    copyKzt: sheet?.copyKzt ?? null,
    totalKzt: sheet?.totalKzt ?? null,
    parts: sheet ? { first: sheet.first, copy: sheet.copy, run: sheet.run } : null,
    cost: sheet ? { first: sheet.costFirst, copy: sheet.costCopy } : null,
    costFrom: sheet?.costFrom ?? null,
    beforeKzt,
  };
}

/** Цена из сохранённого расчёта — та, что обещали семье. */
export function priceOfQuote(q: QuoteRow): PrintPrice {
  if (q.status === "review" || q.firstKzt === null || q.copyKzt === null || q.totalKzt === null) return { state: "review", reason: q.reviewReason ?? "other" };
  return { state: "ok", mode: q.snapshot.mode === "tariff" ? "tariff" : "fixed", kind: q.kind, copies: q.copies, firstKzt: q.firstKzt, copyKzt: q.copyKzt, totalKzt: q.totalKzt };
}
const viewOf = (q: QuoteRow): PrintQuote => ({ id: q.id, price: priceOfQuote(q), expiresAt: q.expiresAt, beforeKzt: typeof q.snapshot.beforeKzt === "number" ? q.snapshot.beforeKzt : null });

export interface PricingDeps {
  store: PriceStore;
  clock?: () => Date;
  /** Порт П5: устарел ли файл. null — сборки ещё нет */
  files?: () => Pick<PrintFiles, "byId"> | null;
  /** Команде: новая задача «уточняем цену». Без семьи и ссылок */
  onReview?: (q: { kind: PrintKind; country: string; reason: PriceReview }) => Promise<void>;
  /** «от N ₸» для публичных страниц: запомнить на минуту */
  cache?: { get(kind: PrintKind): number | null | undefined; set(kind: PrintKind, v: number | null): void };
}

<<<<<<< HEAD
export function createPricing(deps: PricingDeps): PrintPricing {
=======
/** То же с расчётом по типовой книге: им пользуется только оплата (lib/payments/print-ask.ts), экранам он не нужен. */
export interface PayPricing extends PrintPricing {
  quoteTypical(familyId: string, ask: PriceAsk): Promise<PrintQuote>;
}

export function createPricing(deps: PricingDeps): PayPricing {
>>>>>>> p4-int
  const { store } = deps;
  const clock = deps.clock ?? (() => new Date());

  /** Чужие настройки и тариф с экрана админки — поверх действующих. */
  async function sceneWith(o: { scope: PriceScope; country: string; kind: PrintKind; rule?: PriceRule; terms?: TariffTerms }): Promise<{ rule: PriceRule; terms: TariffTerms | null; rate: Rate | null; why: NoRoute } | null> {
    const now = clock();
    const c = await sceneOf(store, o.scope, o.country, o.kind, now);
    const rule = o.rule ?? c.rule;
    if (!rule) return null;
    const terms = o.terms ?? c.route?.tariff ?? null;
    return { rule, terms, rate: terms ? await rateFor(store, terms.currency, rule.rateDays, now) : null, why: c.why };
  }

<<<<<<< HEAD
=======
  /** Расчёт, который держится quote_days дней. file.id = null — по типовой книге: вёрстки у семьи ещё нет. */
  async function hold(familyId: string, a: ReturnType<typeof checkAsk>, file: { id: string | null; pages: PrintPages }): Promise<PrintQuote> {
    const { q, review } = await store.locked(`print_quote:${familyId}`, async (s): Promise<{ q: PrintQuote; review?: PriceReview }> => {
      const now = clock();
      const c = await sceneOf(s, "family", a.country, a.kind, now);
      const { price, sheet } = priceIn(c, { pages: file.pages, copies: a.copies, zone: a.zone });
      // закрыто — значит закрыто и для обещанной цены: печатать некому
      if (price.state === "closed" || price.state === "soon" || !c.rule) return { q: { id: "", price, expiresAt: now.toISOString(), beforeKzt: null } };

      const prev = await s.lastQuote({ familyId, ...a, typical: file.id === null });
      const same = prev !== null && prev.fileId === file.id;
      // Обещали на quote_days дней — держим, даже если тариф вырос. Стало дешевле — семья платит меньше.
      if (same && prev.status === "ok" && Date.parse(prev.expiresAt) > now.getTime() && !(price.state === "ok" && price.totalKzt < prev.totalKzt!)) return { q: viewOf(prev) };
      if (same && prev.status === "review" && price.state === "review" && prev.reviewReason === price.reason) return { q: viewOf(prev) };

      const was = prev?.status === "ok" ? prev.totalKzt : null;
      const beforeKzt = price.state === "ok" && was !== null && was !== price.totalKzt ? was : null;
      if (prev) await s.setQuote(prev.id, ["ok", "review"], "replaced");
      const row = await s.addQuote({
        familyId,
        ...a,
        fileId: file.id,
        status: price.state,
        reviewReason: price.state === "review" ? price.reason : null,
        firstKzt: sheet?.firstKzt ?? null,
        copyKzt: sheet?.copyKzt ?? null,
        totalKzt: sheet?.totalKzt ?? null,
        partnerId: c.route?.partner.id ?? null,
        tariffId: c.route?.tariff.id ?? null,
        ruleId: c.rule.id,
        snapshot: snapshotOf({ ...c, rule: c.rule }, { ...a, pages: file.pages }, sheet, beforeKzt),
        expiresAt: new Date(now.getTime() + c.rule.quoteDays * 86_400_000).toISOString(),
        createdAt: now.toISOString(),
      });
      return { q: viewOf(row), ...(price.state === "review" ? { review: price.reason } : {}) };
    });
    // сообщение команде — после записи: сбой бота не отменяет расчёт
    if (review) await deps.onReview?.({ kind: a.kind, country: a.country, reason: review }).catch(() => undefined);
    return q;
  }

>>>>>>> p4-int
  return {
    async from(kind) {
      const kept = deps.cache?.get(kind);
      if (kept !== undefined) return kept;
      const c = await sceneOf(store, "family", HOME_COUNTRY, kind, clock());
      const { price } = priceIn(c, { pages: plain(TYPICAL_PAGES[THINNEST[kind]]), copies: 1, zone: MAIN_ZONE });
      const v = price.state === "ok" ? price.firstKzt : null;
      deps.cache?.set(kind, v);
      return v;
    },

    async estimate(ask) {
      const a = checkAsk(ask);
      const edition = ask.edition ?? (a.kind === "full" ? "full" : "standard");
      const c = await sceneOf(store, "family", a.country, a.kind, clock());
      return priceIn(c, { pages: plain(TYPICAL_PAGES[edition]), copies: a.copies, zone: a.zone }).price;
    },

    async quote(familyId, ask, fileId) {
      const a = checkAsk(ask);
      const file = isPartnerId(fileId) && isPartnerId(familyId) ? await store.file(familyId, fileId) : null;
      if (!file || file.kind !== a.kind || (await deps.files?.()?.byId(fileId))?.stale) throw new PrintAskError("file");
<<<<<<< HEAD
      const { q, review } = await store.locked(`print_quote:${familyId}`, async (s): Promise<{ q: PrintQuote; review?: PriceReview }> => {
        const now = clock();
        const c = await sceneOf(s, "family", a.country, a.kind, now);
        const { price, sheet } = priceIn(c, { pages: file.pages, copies: a.copies, zone: a.zone });
        // закрыто — значит закрыто и для обещанной цены: печатать некому
        if (price.state === "closed" || price.state === "soon" || !c.rule) return { q: { id: "", price, expiresAt: now.toISOString(), beforeKzt: null } };

        const prev = await s.lastQuote({ familyId, ...a });
        const same = prev !== null && prev.fileId === fileId;
        // Обещали на quote_days дней — держим, даже если тариф вырос. Стало дешевле — семья платит меньше.
        if (same && prev.status === "ok" && Date.parse(prev.expiresAt) > now.getTime() && !(price.state === "ok" && price.totalKzt < prev.totalKzt!)) return { q: viewOf(prev) };
        if (same && prev.status === "review" && price.state === "review" && prev.reviewReason === price.reason) return { q: viewOf(prev) };

        const was = prev?.status === "ok" ? prev.totalKzt : null;
        const beforeKzt = price.state === "ok" && was !== null && was !== price.totalKzt ? was : null;
        if (prev) await s.setQuote(prev.id, ["ok", "review"], "replaced");
        const row = await s.addQuote({
          familyId,
          ...a,
          fileId,
          status: price.state,
          reviewReason: price.state === "review" ? price.reason : null,
          firstKzt: sheet?.firstKzt ?? null,
          copyKzt: sheet?.copyKzt ?? null,
          totalKzt: sheet?.totalKzt ?? null,
          partnerId: c.route?.partner.id ?? null,
          tariffId: c.route?.tariff.id ?? null,
          ruleId: c.rule.id,
          snapshot: snapshotOf({ ...c, rule: c.rule }, { ...a, pages: file.pages }, sheet, beforeKzt),
          expiresAt: new Date(now.getTime() + c.rule.quoteDays * 86_400_000).toISOString(),
          createdAt: now.toISOString(),
        });
        return { q: viewOf(row), ...(price.state === "review" ? { review: price.reason } : {}) };
      });
      // сообщение команде — после записи: сбой бота не отменяет расчёт
      if (review) await deps.onReview?.({ kind: a.kind, country: a.country, reason: review }).catch(() => undefined);
      return q;
=======
      return hold(familyId, a, file);
    },

    async quoteTypical(familyId, ask) {
      const a = checkAsk(ask);
      return hold(familyId, a, { id: null, pages: plain(TYPICAL_PAGES[ask.edition ?? (a.kind === "full" ? "full" : "standard")]) });
>>>>>>> p4-int
    },

    async route(country, kind) {
      if (!isCountry(country) || !isPrintKind(kind)) return null;
      return (await findRoute(store, country, kind, clock())).route?.partner.id ?? null;
    },

    async assignees(printOrderId) {
      const o = isPartnerId(printOrderId) ? await store.order(printOrderId) : null;
      if (!o) return [];
      const pages = o.pages ?? plain(TYPICAL_PAGES[o.kind === "full" ? "full" : "standard"]);
      const { list } = await routes(store, o.country, o.kind, clock());
      return list
        .filter((r) => r.partner.id !== o.partnerId || o.status === "declined") // передать тому же нельзя; отказавшийся мог передумать
        .flatMap((r) => {
          const sum = partnerSum(r.tariff, { pages, copies: o.copies, zone: o.zone });
          return sum === null ? [] : [{ partnerId: r.partner.id, name: r.partner.name, tariffId: r.tariff.id, sum, currency: r.tariff.currency, leadDays: r.tariff.leadDays }];
        });
    },

    async preview(o) {
      const c = await sceneWith(o);
      const zone = o.zone ?? MAIN_ZONE;
      return o.pages.map((pages): { price: PrintPrice; parts: PriceParts | null } => {
        if (!c) return { price: { state: "soon" }, parts: null };
        if (!ruleOk(c.rule) || (o.terms && !termsOk(o.terms))) return { price: { state: "review", reason: "other" }, parts: null };
        if (c.rule.mode === "tariff" && !c.terms) return { price: c.why === "soon" ? { state: "soon" } : { state: "closed", reason: c.why }, parts: null };
        const { price, sheet } = calc({ rule: c.rule, terms: c.terms, rate: c.rate, pages, copies: o.copies, zone });
        return { price, parts: sheet?.run ?? null };
      });
    },

    async profitAt(o) {
      const c = await sceneWith(o);
      if (!c?.terms || !c.rate || !ruleOk(c.rule) || !termsOk(c.terms)) return null;
      const { sheet } = calc({ rule: { ...c.rule, mode: "tariff" }, terms: c.terms, rate: c.rate, pages: o.pages, copies: 1, zone: o.zone ?? MAIN_ZONE });
      return sheet ? profitOf(o.familyKzt, sheet.costFirst, c.rule) : null;
    },
  };
}
