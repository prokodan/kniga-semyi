// Д2б (флаг design_v3): /pricing в дизайне v3 — docs/design/v3/source/Pricing.html. Названия, цены, допы, доплата и скидки —
// только из siteOffers() (каталог и прайс lib/payments); зачёт и скидки показываем, только когда они действуют в оплате
// (payments_v2). Это витрина: все кнопки выбора ведут на /start, как прежняя кнопка страницы.
import Image from "next/image";
import { ButtonLink, Card, SectionHeading } from "@/components/ui/v3";
import { phrase } from "@/lib/i18n/phrases";
import { getT } from "@/lib/i18n/server";
import { DEFAULT_PLAN_ID, formatKzt } from "@/lib/payments/plans";
import { PhotobookLater } from "@/components/print-family/PrintEntry";
import { editionOfPlan } from "@/components/edition/edition-view";
import { photoSlots } from "@/lib/photos/slots";
import { kindOfPlan } from "@/components/print-family/types";
import type { OfferView } from "./OfferCard";
import type { SiteOffers } from "./offers";
import styles from "./PricingV3.module.css";

const SECTION = "mx-auto max-w-v3 px-4 pt-14 sm:px-8 md:pt-20";
const GRID = "mt-6 grid grid-cols-[repeat(auto-fit,minmax(min(100%,16.25rem),1fr))] gap-4";
const PRICE = "font-display font-semibold whitespace-nowrap";

/** livePrint — П4 (флаг print_partners_v1): цены печати — «от N ₸»: точная зависит от книги; photos (флаг book_photos_v1) — сколько фото у глав */
export async function PricingV3({ offers, livePrint = false, photos = false }: { offers: SiteOffers; livePrint?: boolean; photos?: boolean }) {
  const { locale, t } = await getT();
  const say = (s: string) => phrase(locale, s);
  const price = (o: OfferView) => (o.priceKzt > 0 ? `${formatKzt(o.priceKzt)}${phrase(locale, o.per) ?? ""}` : t("offer.gift"));
  const photosOf = (o: OfferView) => (photos && editionOfPlan(o.id) ? t("pf.photos.upTo", { n: photoSlots(editionOfPlan(o.id)).length }) : null);
  // Те же названия, что семья увидит на экране «Печатная книга»
  const kindOf = (o: OfferView) => (livePrint ? kindOfPlan(o.id) : null);
  // payments_v2: повышение тарифа и печать после цифры — доплатой; без него этого не обещаем
  const topUp = offers.printTopUp;
  const credit = topUp !== null || livePrint;
  const discounts = offers.secondBookPct !== null || offers.communityPct !== null;
  const faq = [
    { q: t("pricing.v3.faq.free.q"), a: t("pricing.v3.faq.free.a") },
    ...(credit ? [{ q: t("pricing.v3.faq.upgrade.q"), a: t("pricing.v3.faq.upgrade.a") }] : []),
    { q: t("home.faq.4.q"), a: t("home.faq.4.a") },
  ];

  return (
    <div className="pb-14 text-walnut md:pb-20">
      <div className="bg-walnut-deep">
        <div className="mx-auto max-w-v3 px-4 pt-10 pb-14 sm:px-8 md:pt-20 md:pb-24">
          <SectionHeading level="h1" tone="dark" eyebrow={t("pricing.meta.title")} title={t("pricing.v3.title")} className="max-w-5xl!" />
          <p className="mt-5 max-w-2xl text-lead text-on-dark">
            {credit ? `${t("pricing.v3.lead")} ${t("pricing.v3.leadCredit")}` : t("pricing.v3.lead")}
          </p>
        </div>
      </div>

      {offers.digital.length > 0 && (
        <section aria-label={t("pricing.digital")} className={SECTION}>
          <SectionHeading title={t("pricing.digital")} lead={t("pricing.digitalNote")} />
          <ul className={GRID}>
            {offers.digital.map((o) => {
              const main = o.id === DEFAULT_PLAN_ID;
              const name = t("pricing.v3.chooseNamed", { name: say(o.title) });
              return (
                <Card as="li" key={o.id} tone={main ? "dark" : "light"} pad="lg" className={`flex flex-col gap-4 ${styles.rise}`} data-offer={o.id}>
                  <h3 className="font-display text-3xl font-bold">{say(o.title)}</h3>
                  <p data-testid="pricing-price" className={`text-5xl leading-none ${PRICE}`}>{price(o)}</p>
                  <div className={`flex grow flex-col gap-1 text-base ${main ? "text-on-dark" : "text-ink-soft"}`}>
                    <p>{say(o.note)}</p>
                    {photosOf(o) ? <p data-testid="offer-photos">{photosOf(o)}</p> : null}
                  </div>
                  <ButtonLink href="/start" variant={main ? "primary" : "secondary"} tone={main ? "dark" : "light"} aria-label={name} className="w-full">
                    {main ? name : t("pricing.v3.choose")}
                  </ButtonLink>
                </Card>
              );
            })}
          </ul>
        </section>
      )}

      {offers.print.length > 0 && (
        <section aria-label={t("pricing.print")} className={`${SECTION} flex flex-wrap items-stretch gap-6 md:gap-12`}>
          <div className={`relative min-h-90 min-w-0 flex-[1_1_21.25rem] overflow-hidden rounded-card-v3 bg-linen ${styles.rise}`}>
            <Image src="/brand/book-copper.jpg" alt={t("pricing.print")} fill sizes="(max-width: 56rem) 100vw, 35rem" className="object-cover object-top" />
          </div>
          <div className="flex min-w-0 flex-[1_1_28.75rem] flex-col gap-4">
            <SectionHeading title={t("pricing.print")} lead={t("pricing.printNote")} />
            <ul className="flex flex-col gap-4">
              {offers.print.map((o) => (
                <li key={o.id} data-offer={o.id} className={`flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-t border-line pt-4 ${styles.rise}`}>
                  <div className="min-w-0 flex-[1_1_12rem]">
                    <h3 className="font-display text-2xl font-bold">{kindOf(o) ? t(`pf.kind.${kindOf(o)!}`) : say(o.title)}</h3>
                    <p className="text-base text-ink-soft">{kindOf(o) ? t(`pf.kind.${kindOf(o)!}Note`) : say(o.note)}</p>
                  </div>
                  <p data-testid="pricing-price" className={`text-4xl ${PRICE}`}>{livePrint ? t("pf.from", { price: price(o) }) : price(o)}</p>
                </li>
              ))}
            </ul>
            {credit && (
              <p data-testid="pricing-print-credit" className={`rounded-card-v3 bg-linen px-5 py-4 text-base ${styles.rise}`}>
                {topUp ? t("pricing.v3.printTopUp", { name: say(topUp.fromTitle), price: formatKzt(topUp.priceKzt) }) : t("pf.credit.site")}
              </p>
            )}
          </div>
        </section>
      )}

      {(offers.extras.length > 0 || offers.gifts.length > 0 || discounts) && (
        <section aria-label={t("pricing.v3.extras")} className={SECTION}>
          <SectionHeading title={t("pricing.v3.extras")} />
          <ul className={GRID}>
            {[...offers.extras, ...offers.gifts].map((o) => (
              <Card as="li" key={o.id} className={`flex flex-col gap-2 ${styles.rise}`} data-offer={o.id}>
                <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <h3 className="font-display text-2xl font-bold">{say(o.title)}</h3>
                  <p data-testid="pricing-price" className="font-semibold whitespace-nowrap">
                    {price(o)}
                  </p>
                </div>
                <p className="text-base text-ink-soft">{say(o.note)}</p>
              </Card>
            ))}
            {livePrint && (
              <li className={styles.rise}>
                <PhotobookLater t={t} className="flex h-full flex-col gap-2 rounded-card-v3 border border-line bg-paper p-6" nameCls="font-display text-2xl font-bold" noteCls="text-base text-ink-soft" />
              </li>
            )}
            {discounts && (
              <Card as="li" className={`flex flex-col gap-2 ${styles.rise}`} data-testid="pricing-discounts">
                <h3 className="font-display text-2xl font-bold">{t("pricing.v3.discounts")}</h3>
                {offers.secondBookPct !== null && <p className="text-base text-ink-soft">{t("pricing.secondBook", { pct: offers.secondBookPct })}</p>}
                {offers.communityPct !== null && <p className="text-base text-ink-soft">{t("pricing.v3.community", { pct: offers.communityPct })}</p>}
                <p className="text-sm text-muted">{t("pricing.v3.noStack")}</p>
              </Card>
            )}
          </ul>
        </section>
      )}

      <section aria-label={t("pricing.v3.faq")} className="mx-auto max-w-3xl px-4 pt-16 sm:px-8 md:pt-24">
        <SectionHeading title={t("pricing.v3.faq")} />
        {/* Д5b: вопросы — как на главной v3 (карточка, «+» вместо треугольника браузера), только на светлом */}
        <div className="mt-4 flex flex-col divide-y divide-line rounded-card-v3 border border-line bg-paper">
          {faq.map((it) => (
            <details key={it.q} className="group px-5 sm:px-6">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 text-body-v3 font-semibold text-walnut [&::-webkit-details-marker]:hidden">
                {it.q}
                <span aria-hidden="true" className="inline-block text-copper group-open:rotate-45 motion-safe:transition-transform">
                  +
                </span>
              </summary>
              <p className="pb-5 text-body-v3 text-ink-soft">{it.a}</p>
            </details>
          ))}
        </div>
        <div className="mt-10 flex flex-col items-center gap-3 text-center">
          <ButtonLink href="/start" size="lg" className="w-full sm:w-fit">
            {t("home.cta")}
          </ButtonLink>
          <p className="text-sm text-muted">{t("pricing.noSignup")}</p>
        </div>
      </section>
    </div>
  );
}
