import "server-only";
// П3 (#2163): чтение для экранов цены — действующая настройка, история, чего не хватает для «По тарифу», корзины, свежие курсы.
import { printAdmin } from "@/lib/db/print/admin";
import { printRules, type PriceRule, type PriceRuleVersion } from "../price/settings";
import { HOME_COUNTRY, isPrintKind, PRICE_SCOPES, type PriceScope, type PrintKind } from "../types";
import { missingForTariff, type Missing } from "./missing";
import { tariffStates } from "./tariff-state";
import { isCountry } from "./words";

export interface RuleRef {
  scope: PriceScope;
  country: string;
  kind: PrintKind;
}
export function ruleRef(get: (name: string) => string | undefined): RuleRef | null {
  const scope = PRICE_SCOPES.find((s) => s === get("scope"));
  const kind = get("kind");
  const country = get("country") ?? HOME_COUNTRY;
  return scope && isPrintKind(kind) && isCountry(country) ? { scope, country, kind } : null;
}
export const ruleHref = (r: RuleRef, from?: string): string => `/admin/print/prices/rule?scope=${r.scope}&country=${r.country}&kind=${r.kind}${from ? `&from=${from}` : ""}`;

/** Курсы не старше rateDays дней: по ним можно считать «по тарифу». */
export function freshRates(rates: readonly { currency: string; asOf: string }[], rateDays: number, now: Date = new Date()): string[] {
  return rates.filter((r) => now.getTime() - Date.parse(r.asOf) <= rateDays * 86_400_000).map((r) => r.currency);
}

export async function missingFor(ref: Pick<RuleRef, "country" | "kind">, rateDays: number): Promise<Missing[]> {
  const cards = (await printAdmin()?.partners()) ?? [];
  const serving = cards.filter((c) => c.countries.some((x) => x.country === ref.country && x.kind === ref.kind));
  const tariffs = (await tariffStates(serving))?.filter((t) => t.country === ref.country && t.kind === ref.kind) ?? [];
  const rates = (await printRules()?.rates()) ?? [];
  return missingForTariff({ ...ref, cards, tariffs, freshRates: freshRates(rates, rateDays) });
}

/** Настройки для новой страны: наши обычные числа, печать закрыта, пока её не включат. */
export async function startingRule(ref: RuleRef): Promise<PriceRule | null> {
  const port = printRules();
  const home = (await port?.live(ref.scope, HOME_COUNTRY, ref.kind)) ?? (await port?.live("family", HOME_COUNTRY, ref.kind)) ?? null;
  return home ? { ...onlyRule(home), ...ref, mode: "closed", packagePages: ref.scope === "center" ? (home.packagePages ?? 160) : null, setExtraKzt: ref.scope === "center" ? (home.setExtraKzt ?? 0) : null } : null;
}

/** Версия → сами настройки, без номера, автора и даты. */
export function onlyRule(v: PriceRuleVersion): PriceRule {
  return {
    scope: v.scope,
    country: v.country,
    kind: v.kind,
    mode: v.mode,
    fixedKzt: v.fixedKzt,
    fixedCopyKzt: v.fixedCopyKzt,
    profitKzt: v.profitKzt,
    copyProfitKzt: v.copyProfitKzt,
    digitalCostKzt: v.digitalCostKzt,
    acquiringBp: v.acquiringBp,
    turnoverBp: v.turnoverBp,
    vatMode: v.vatMode,
    vatBp: v.vatBp,
    roundStep: v.roundStep,
    roundTail: v.roundTail,
    minPriceKzt: v.minPriceKzt,
    maxPriceKzt: v.maxPriceKzt,
    minProfitKzt: v.minProfitKzt,
    packagePages: v.packagePages,
    setExtraKzt: v.setExtraKzt,
    quoteDays: v.quoteDays,
    rateDays: v.rateDays,
  };
}
export const newestVersion = (history: readonly PriceRuleVersion[]): number => history.reduce((n, v) => Math.max(n, v.version), 0);
