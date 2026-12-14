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
  const [offers, { t }] = await Promise.all([siteOffers(), getT()]);
  // Д2б (флаг design_v3): новый вид; без флага — разметка ниже, как была
  if (await designV3()) {
    return (
      <SiteShellV3 showLogin={loginOn()} current="/pricing">
        <PricingV3 offers={offers} />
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
      <Group title={t("pricing.print")} note={t("pricing.printNote")} items={offers.print} />
      <Group title={t("pricing.extras")} items={offers.extras} />
      <Group title={t("pricing.soon")} note={t("pricing.soonNote")} items={offers.soon} />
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
