import "server-only";
// П3 (#2163): цена семьи и наша прибыль по условиям тарифа — «сейчас» (действующий) и «станет». Один расчёт для страницы и для полей с экрана.
import { priceColumns, type PriceColumn } from "@/lib/print/admin/preview";
import { onlyRule, startingRule, type RuleRef } from "@/lib/print/admin/rules-page";
import { SAMPLES } from "@/lib/print/admin/samples";
import { sum } from "@/lib/print/admin/words";
import { printPricing } from "@/lib/print/price";
import { printRules, printTariffs, type PriceRule, type TariffTerms } from "@/lib/print/price/settings";

export interface TermsPreview {
  now: PriceColumn[] | null;
  next: PriceColumn[];
  /** Сумма партнёру за одну книгу, в его валюте */
  partner: (string | null)[];
}

export async function currentRule(ref: RuleRef): Promise<PriceRule | null> {
  const live = await printRules()?.live(ref.scope, ref.country, ref.kind);
  return live ? onlyRule(live) : startingRule(ref);
}

export async function previewOf(ref: Pick<RuleRef, "country" | "kind">, terms: TariffTerms, live: TariffTerms | null): Promise<TermsPreview | null> {
  const pricing = printPricing();
  const tariffs = printTariffs();
  const rule = await currentRule({ scope: "family", country: ref.country, kind: ref.kind });
  if (!pricing || !tariffs || !rule) return null;
  const asTariff: PriceRule = { ...rule, mode: "tariff" };
  const [now, next] = await Promise.all([live ? priceColumns(pricing, { rule: asTariff, terms: live }) : null, priceColumns(pricing, { rule: asTariff, terms })]);
  const partner = SAMPLES.map((pages) => {
    const s = tariffs.sum(terms, { pages, copies: 1 });
    return s === null ? null : sum(s, terms.currency);
  });
  return { now, next, partner };
}
