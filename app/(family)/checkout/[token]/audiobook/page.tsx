import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { payGate } from "@/lib/authz/server";
import { getFamilyByToken } from "@/lib/db/access";
import { audiobookItem, audiobookLangName, isAudiobookKind } from "@/lib/payments/audiobook";
import { audiobookOn, audiobookShop } from "@/lib/payments/audiobook-server";
import { payFailed } from "@/lib/payments/paths";
import { formatKzt } from "@/lib/payments/plans";
import { rodScreen } from "@/lib/payments/rod/server";
import { expects, extraPrice } from "@/lib/payments/rod/view";
import { loadPriceBook, priceRecheckOn, serverPayments } from "@/lib/payments/server";
import { RodCreditLine, RodNote } from "../RodNote";
import { LinkNotFound } from "../../../_ui/LinkNotFound";
import { OwnerPaysPage } from "../../../_ui/OwnerPays";
import { AudiobookForm } from "./AudiobookForm";
import { cardCls } from "@/components/ui/Card";
import { toFamilyRegion } from "@/lib/regions/redirect";
import { FamilyScreen } from "@/components/ui/v3/FamilyScreen";
import { AccountNav } from "@/components/account-nav/AccountNav";
import { SHOP_V3 } from "@/components/ui/v3/shop";
import { designV3For } from "@/lib/flags/preview";
import { getT } from "@/lib/i18n/server";
import { promoFromCookie, promoFromInput, promoOn } from "@/lib/payments/promo/server";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("ab.pay.meta"), robots: { index: false, follow: false } };
}

// А4 (флаг audiobook_v1 + payments_v2, #1518): оплата допа «Аудиокнига» — ?add=base|lang|redo&lang=<код языка книги>.
// Что можно купить, решают те же правила, что у «Тариф и покупки» (audiobookShop → audiobookOffers); чужая ссылка — на «Тариф».
// Любая версия книги и семья без версии. Платит владелец (payGate, Т10). Промокод — строка «Есть промокод?» (флаг promo_v1).
export default async function AudiobookPage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ add?: string; lang?: string; promo?: string | string[]; pay?: string | string[] }>;
}) {
  const { token } = await params;
  await toFamilyRegion(token, `/checkout/${token}/audiobook`);
  const { add, lang, promo: promoParam, pay } = await searchParams;
  const failed = payFailed(pay);
  const view = await getFamilyByToken(token);
  if (!view) return <LinkNotFound token={token} />;
  const { family } = view;
  const gate = await payGate(token, family.id);
  if (!gate.ok) return <OwnerPaysPage token={token} name={family.name} masked={gate.masked} next={`/checkout/${token}/plan`} />;
  if (!audiobookOn(family)) redirect(`/checkout/${token}/plan`);
  const shop = await audiobookShop(family);
  const offer = shop.offers.find((o) => o.kind === add && o.lang === lang && o.state === "buy");
  if (!offer || !isAudiobookKind(add)) redirect(`/checkout/${token}/plan`);

  const { t, locale } = await getT();
  const name = audiobookLangName(locale, offer.lang);
  // Р6б (флаг rod_discount): цена с зачётом Рода — та же, что возьмёт заказ
  const item = audiobookItem(offer.kind, offer.lang);
  const rod = await rodScreen(family.id, item);
  const { kzt, creditKzt } = rod?.credit ? extraPrice(await loadPriceBook(serverPayments().store), item.sku, offer.priceKzt, rod) : { kzt: offer.priceKzt, creditKzt: 0 };
  const price = formatKzt(kzt);
  const promo = promoOn({ familyId: family.id, labs: family.labs })
    ? { initial: promoFromInput(promoParam) ?? (await promoFromCookie()) ?? undefined, giftHref: `/checkout/${token}/gift` }
    : null;
  const title = t(`ab.pay.title.${offer.kind}`, { lang: name });

  const v3 = await designV3For(family);
  const body = (
    <>
      {failed ? (
        <p role="alert" data-testid="pay-failed" className={v3 ? SHOP_V3.note : cardCls("deep", "md", "text-ink", "border-gold/50")}>
          {t("pay.failed")}
        </p>
      ) : null}
      <p className="text-ink-soft">{t(`ab.pay.intro.${offer.kind}`, { lang: name })}</p>
      <p className={v3 ? "flex items-baseline justify-between gap-3 rounded-card-v3 border border-line bg-paper p-6" : cardCls("deep", "md", "flex items-baseline justify-between gap-3 text-lg")}>
        <span>{t("ab.pay.price")}</span>
        <span className={v3 ? `text-3xl ${SHOP_V3.price}` : "font-semibold whitespace-nowrap"}>{price}</span>
      </p>
      <RodCreditLine creditKzt={creditKzt} kzt={kzt} t={t} />
      <RodNote rod={rod} t={t} locale={locale} v3={v3} only="credit" />
      <p className={v3 ? SHOP_V3.note : cardCls("paper", "md", "text-ink-soft")}>{t("ab.pay.confirmNote")}</p>
      <p className={v3 ? SHOP_V3.note : cardCls("paper", "md", "text-ink-soft")}>
        <strong className={v3 ? "text-walnut" : "text-ink"}>{t("pay.demoNote.strong")}</strong> {t("pay.demoShort")}
      </p>
      <AudiobookForm v3={v3} token={token} kind={offer.kind} lang={offer.lang} name={name} price={price} {...(promo ? { promo } : {})} {...expects(rod || priceRecheckOn(), kzt)} />
      <Link href={`/checkout/${token}/plan`} className={`-my-3 py-3 ${v3 ? SHOP_V3.back : "text-center text-ink-soft underline underline-offset-4"}`}>
        {t("ab.pay.back")}
      </Link>
    </>
  );

  if (v3) {
    return (
      <FamilyScreen nav={<AccountNav family={view.family} token={token} />} eyebrow={t("ab.pay.eyebrow")} title={title}>
        {body}
      </FamilyScreen>
    );
  }
  return (
    <main className="mx-auto flex max-w-xl flex-col gap-6 px-5 py-8">
      <p className="text-sm tracking-widest text-muted uppercase">{t("ab.pay.eyebrow")}</p>
      <h1 className="font-serif text-3xl leading-tight">{title}</h1>
      {body}
    </main>
  );
}
