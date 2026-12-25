import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { consentText } from "@/app/(family)/consent/[token]/text";
import { payGate } from "@/lib/authz/server";
import { getFamilyByToken } from "@/lib/db/access";
import { flagFor } from "@/lib/source-flag";
import { langPriceKzt, loadPriceBook, priceRecheckOn, serverPayments } from "@/lib/payments/server";
import { rodScreen } from "@/lib/payments/rod/server";
import { expects, extraPrice } from "@/lib/payments/rod/view";
import { RodCreditLine, RodNote } from "../RodNote";
import { addableLangs, langsLocked, withAddedLang } from "@/lib/payments/langs";
import { payFailed } from "@/lib/payments/paths";
import { formatKzt } from "@/lib/payments/plans";
import { effectiveBookLangs } from "@/lib/pipeline/langs";
import { LinkNotFound } from "../../../_ui/LinkNotFound";
import { OwnerPaysPage } from "../../../_ui/OwnerPays";
import { AddLangForm } from "./AddLangForm";
import { cardCls } from "@/components/ui/Card";
import { toFamilyRegion } from "@/lib/regions/redirect";
import { FamilyScreen } from "@/components/ui/v3/FamilyScreen";
import { AccountNav } from "@/components/account-nav/AccountNav";
import { SHOP_V3 } from "@/components/ui/v3/shop";
import { designV3For } from "@/lib/flags/preview";
import { getT } from "@/lib/i18n/server";
import { promoFromCookie, promoFromInput, promoOn } from "@/lib/payments/promo/server";
import type { BookLang } from "@/lib/types";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("pay.lang.meta"), robots: { index: false, follow: false } };
}

// #306 (флаги lang_kk + lang_change): «Добавить язык» после первой готовой (бесплатной) главы — демо-оплата
// (денег нет, lib/payments) → язык в book_langs → готовые главы переводятся. Цена — 4 900 ₸ (#236); с payments_v2 — из прайса (#983).
// Л8e (A-04, #1397, флаг promo_v1): строка «Есть промокод?»; код из ?promo= или ссылки /checkout/promo/<код> подставлен (проверяет сервер).
export default async function AddLangPage({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ add?: string; promo?: string | string[]; pay?: string | string[] }> }) {
  const { token } = await params;
  await toFamilyRegion(token, `/checkout/${token}/lang`); // А2г-2: семья другого региона — 307 на его хост (REGION_HOSTS)
  const { add, promo: promoParam, pay } = await searchParams;
  const failed = payFailed(pay);
  const view = await getFamilyByToken(token);
  if (!view) return <LinkNotFound token={token} />;
  const { family, storyteller } = view;
  // Т10 (#1098): язык докупает владелец — остальным вместо кнопки тёплый текст
  const gate = await payGate(token, family.id);
  if (!gate.ok) return <OwnerPaysPage token={token} name={family.name} masked={gate.masked} next={`/checkout/${token}/plan`} />;
  const ctx = { familyId: family.id, labs: family.labs, source: family.source };
  if (!flagFor("lang_kk", ctx) || !flagFor("lang_change", ctx)) redirect(`/f/${token}`);
  // Л2d: общий порт языков книги (Л2b-1, флаг book_any_lang) — «Добавить язык» из листа ведёт сюда и для en / uk
  const flags = { kk: true, any: flagFor("book_any_lang", ctx), tr: flagFor("lang_tr", ctx) };
  const current = effectiveBookLangs(family, flags);
  const lang = addableLangs(current, flags).find((l) => l === add);
  if (!lang || !langsLocked(view.stories)) redirect(`/f/${token}`);
  const { t, locale } = await getT();
  const name = t(`pay.langName.${lang as BookLang}`);
  const [full, rod] = await Promise.all([langPriceKzt(), rodScreen(family.id, { sku: "extra.lang", meta: { lang } })]);
  // Р6б (флаг rod_discount): цена с зачётом Рода — та же, что возьмёт заказ
  const { kzt: price, creditKzt } = rod?.credit ? extraPrice(await loadPriceBook(serverPayments().store), "extra.lang", full, rod) : { kzt: full, creditKzt: 0 };
  const promo = promoOn({ familyId: family.id, labs: family.labs })
    ? { initial: promoFromInput(promoParam) ?? (await promoFromCookie()) ?? undefined, giftHref: `/checkout/${token}/gift` }
    : null;
  const langs = withAddedLang(current, lang);
  const consent = consentText(storyteller?.name ?? "рассказчик", langs); // i18n-ok: текст согласия — юридический, по-русски (#1177 п. 4)

  // Д3c (флаг design_v3): те же тексты, согласие и кнопка в виде v3
  const v3 = await designV3For(family);
  const body = (
    <>
      {failed ? (
        <p role="alert" data-testid="pay-failed" className={v3 ? SHOP_V3.note : cardCls("deep", "md", "text-ink", "border-gold/50")}>
          {t("pay.failed")}
        </p>
      ) : null}
      <p className="text-ink-soft">
        {t("pay.lang.intro", { name })}
      </p>
      <p className={v3 ? "flex items-baseline justify-between gap-3 rounded-card-v3 border border-line bg-paper p-6" : cardCls("deep", "md", "flex items-baseline justify-between gap-3 text-lg")}>
        <span>{t("pay.lang.oneMore")}</span>
        <span className={v3 ? `text-3xl ${SHOP_V3.price}` : "font-semibold whitespace-nowrap"}>{formatKzt(price)}</span>
      </p>
      <RodCreditLine creditKzt={creditKzt} kzt={price} t={t} />
      <RodNote rod={rod} t={t} locale={locale} v3={v3} only="credit" />
      <p className={v3 ? SHOP_V3.note : cardCls("paper", "md", "text-ink-soft")}>
        <strong className={v3 ? "text-walnut" : "text-ink"}>{t("pay.demoNote.strong")}</strong> {t("pay.lang.demoNote")}
      </p>
      <p className="text-ink-soft">{t("pay.lang.consentLead", { name: storyteller?.name ?? t("pay.lang.storytellerWith") })}</p>
      <blockquote className={v3 ? "rounded-card-v3 border-l-4 border-seal bg-linen p-5 text-elder text-walnut" : "rounded-card border-l-4 border-seal bg-paper-deep p-5 text-elder text-ink"}>
        {consent}
      </blockquote>
      <AddLangForm v3={v3} token={token} lang={lang} name={name} price={formatKzt(price)} {...(promo ? { promo } : {})} {...expects(rod || priceRecheckOn(), price)} />
      <Link href={`/f/${token}`} className={`-my-3 py-3 ${v3 ? SHOP_V3.back : "text-center text-ink-soft underline underline-offset-4"}`}>
        {t("pay.lang.back")}
      </Link>
    </>
  );

  if (v3) {
    return (
      <FamilyScreen nav={<AccountNav family={view.family} token={token} />} eyebrow={t("pay.lang.eyebrow")} title={t("pay.lang.title", { name })}>
        {body}
      </FamilyScreen>
    );
  }

  return (
    <main className="mx-auto flex max-w-xl flex-col gap-6 px-5 py-8">
      <p className="text-sm tracking-widest text-muted uppercase">{t("pay.lang.eyebrow")}</p>
      <h1 className="font-serif text-3xl leading-tight">{t("pay.lang.title", { name })}</h1>
      {body}
    </main>
  );
}
