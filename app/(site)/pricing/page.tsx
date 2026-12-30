import type { Metadata } from "next";
import { OfferCard, type OfferView } from "@/components/site/OfferCard";
import { loginOn } from "@/components/site/gate";
import { siteOffers } from "@/components/site/offers";
import { PricingV3 } from "@/components/site/PricingV3";
import { pageMeta } from "@/components/site/seo";
import { SiteShellV3 } from "@/components/site/SiteShellV3";
import { buttonCls, MAIN } from "@/components/ui";
import Link from "next/link";
import { OG_LOCALE } from "@/lib/i18n/meta";
import { getT } from "@/lib/i18n/server";
import { designV3 } from "@/lib/flags/preview";
import { cardCls } from "@/components/ui/Card";
import { withLivePrint } from "@/components/print-family/offers";
import { PhotobookLater } from "@/components/print-family/PrintEntry";
import { printFrom } from "@/components/print-family/view";
import { phrase } from "@/lib/i18n/phrases";
import { formatKzt } from "@/lib/payments/plans";
import { bookPhotosOn } from "@/lib/photos/on";

// S2е (флаг landing_v3): цены — из каталога и прайса (lib/payments), один компонент OfferCard. Это витрина: оплата — на /start и в книге.
export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getT();
  return pageMeta({
    title: t("pricing.meta.title"),
    description: t("pricing.meta.description"),
    path: "/pricing",
    brand: t("brand"),
    ogLocale: OG_LOCALE[locale],
  });
}

function Group({ title, note, items }: { title: string; note?: string; items: OfferView[] }) {
  if (items.length === 0) return null;
  return (
    <section aria-label={title} className="flex flex-col gap-3">
      <h2 className="font-serif text-3xl">{title}</h2>
      {note && <p className="text-ink-soft">{note}</p>}
      <ul className="flex flex-col gap-3">
        {items.map((o) => (
          <OfferCard key={o.id} offer={o} />
        ))}
      </ul>
    </section>
  );
}

export default async function PricingPage() {
  const [catalog, { t, locale }, from] = await Promise.all([siteOffers(), getT(), printFrom()]);
  // П4 (флаг print_partners_v1): печать — «от N ₸» из расчёта печати; флаг выключен — цены прайса, как раньше
  const offers = from ? withLivePrint(catalog, from) : catalog;
  // Д2б (флаг design_v3): новый вид; без флага — разметка ниже, как была
  if (await designV3()) {
    return (
      <SiteShellV3 showLogin={loginOn()} current="/pricing">
        <PricingV3 offers={offers} livePrint={from !== null} photos={bookPhotosOn()} />
      </SiteShellV3>
    );
  }
  return (
    <>
      <header className="flex flex-col gap-3">
        <h1 className="font-serif text-4xl leading-tight">{t("pricing.title")}</h1>
        <p className="text-elder text-ink-soft">{t("pricing.lead")}</p>
      </header>
      <Group title={t("pricing.digital")} note={t("pricing.digitalNote")} items={offers.digital} />
      {from ? (
        <section aria-label={t("pricing.print")} className="flex flex-col gap-3">
          <h2 className="font-serif text-3xl">{t("pricing.print")}</h2>
          <p className="text-ink-soft">{t("pricing.printNote")}</p>
          <ul className="flex flex-col gap-3">
            {offers.print.map((o) => (
              <li key={o.id} data-offer={o.id} className={cardCls("paper", "md", "site-rise flex flex-col gap-1")}>
                <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <h3 className="font-serif text-xl">{phrase(locale, o.title)}</h3>
                  <p data-testid="pricing-price" className="text-lg font-semibold">
                    {t("pf.from", { price: formatKzt(o.priceKzt) })}
                  </p>
                </div>
                <p className="text-ink-soft">{phrase(locale, o.note)}</p>
              </li>
            ))}
          </ul>
          {offers.print.length ? null : <p className="text-ink">{t("pf.closed")}</p>}
          <p className="text-ink-soft">{t("pf.credit.site")}</p>
        </section>
      ) : (
        <Group title={t("pricing.print")} note={t("pricing.printNote")} items={offers.print} />
      )}
      <Group title={t("pricing.extras")} items={offers.extras} />
      <Group title={t("pricing.soon")} note={t("pricing.soonNote")} items={offers.soon} />
      {from ? <PhotobookLater t={t} className={cardCls("paper", "md", "flex flex-col gap-1")} nameCls="font-serif text-xl" /> : null}
      {offers.secondBookPct !== null && (
        <p className="text-ink-soft">{t("pricing.secondBook", { pct: offers.secondBookPct })}</p>
      )}
      <section className="flex flex-col gap-3 pb-4">
        <Link href="/start" className={buttonCls("primary", "lg", `${MAIN} w-full sm:w-fit`)}>
          {t("home.cta")}
        </Link>
        <p className="text-sm text-muted">{t("pricing.noSignup")}</p>
      </section>
    </>
  );
}
