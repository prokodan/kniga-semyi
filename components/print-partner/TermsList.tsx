// П2: условия тарифа строками — одинаково в действующем, в предложении и в истории.
import { getT } from "@/lib/i18n/server";
import { money } from "@/lib/print/partner/show";
import type { TariffTerms } from "@/lib/print/price/settings";
import { MAIN_ZONE } from "@/lib/print/types";

export async function TermsList({ terms: v }: { terms: TariffTerms }) {
  const { t, locale } = await getT();
  const sum = (n: number) => money(n, v.currency, locale);
  const pct = (bp: number) => new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(bp / 100);
  const b = v.body;
  const rows: [string, string][] = [
    ...(b.shape === "pages"
      ? ([
          [t("pp.t.base"), sum(b.base)],
          [t("pp.t.included"), String(b.includedPages)],
          [t("pp.t.bw"), sum(b.extraBw)],
          [t("pp.t.color"), sum(b.extraColor)],
          [t("pp.t.photo"), sum(b.photoPage)],
        ] as [string, string][])
      : b.steps.map((s): [string, string] => [t("pp.t.upto.v", { n: s.upTo }), sum(s.price)])),
    ...b.runDiscounts.map((r): [string, string] => [t("pp.t.runs"), t("pp.t.run.v", { n: r.from, p: pct(r.bp) })]),
    [t("pp.t.packaging"), sum(b.packaging)],
    ...b.delivery.map((d): [string, string] => [d.zone === MAIN_ZONE ? t("pp.t.delivery") : t("pp.t.delivery.zone", { zone: d.zone }), sum(d.price)]),
    [t("pp.t.vat"), v.vatBp ? t(v.vatIncluded ? "pp.t.vat.v" : "pp.t.vat.top.v", { p: pct(v.vatBp) }) : t("pp.t.vat.none")],
    [t("pp.t.lead.days"), String(v.leadDays)],
    [t("pp.t.range"), t("pp.t.range.v", { a: v.minPages, b: v.maxPages })],
  ];
  return (
    <dl className="flex flex-col">
      {rows.map(([k, value], i) => (
        <div key={i} className="flex items-baseline justify-between gap-x-4 border-b border-line py-2 last:border-b-0">
          <dt className="min-w-0 text-ink-soft">{k}</dt>
          <dd className="shrink-0 text-right font-semibold text-walnut tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
