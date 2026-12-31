import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getDemoOrderStore } from "@/app/api/checkout/orders";
import { payGate } from "@/lib/authz/server";
import { getFamilyByToken } from "@/lib/db/access";
import { LinkNotFound } from "../../_ui/LinkNotFound";
import { OwnerPaysPage } from "../../_ui/OwnerPays";
import { CheckoutForm } from "./CheckoutForm";
import { RodNote } from "./RodNote";
import { ContinueRecording } from "./ContinueRecording";
import { buttonCls, MAIN } from "@/components/ui/Button";
import { cardCls } from "@/components/ui/Card";
import { EXTRA_OPTIONS, formatKzt, PLANS, planOfOrder, plansForLangs, SOON_EXTRAS } from "@/lib/payments/plans";
import { bookRelation } from "@/lib/payments/books";
import { payFailed } from "@/lib/payments/paths";
import { familyBookLangs, familyShowLangs } from "@/lib/pipeline/book-langs";
import { flagFor } from "@/lib/source-flag";
import { loadPriceBook, ownedBooks, paidBooksCount, paidBookView, paymentsV2, plansFrom, priceRecheckOn, refundSecondBookOn, serverPayments, soonFrom } from "@/lib/payments/server";
import { toFamilyRegion } from "@/lib/regions/redirect";
import { centerPrintScreen } from "@/lib/centers/print-price";
import { orgCodeForFamily } from "@/lib/community/server";
import { lowestFrom, PhotobookLater, PrintEntry } from "@/components/print-family/PrintEntry";
import { digitalOnly, kindOfPlan, printBookPath } from "@/components/print-family/types";
import { familyPrintOn, printFrom } from "@/components/print-family/view";
import { FamilyScreen } from "@/components/ui/v3/FamilyScreen";
import { AccountNav } from "@/components/account-nav/AccountNav";
import { SHOP_V3 } from "@/components/ui/v3/shop";
import { designV3For } from "@/lib/flags/preview";
import { promoFromCookie, promoFromInput, promoOn } from "@/lib/payments/promo/server";
import { getT } from "@/lib/i18n/server";
import { familyEditionState } from "../../_ui/edition-server";
import { editionCards } from "@/components/edition/edition-view";
import { pricedEditionCards } from "@/lib/payments/shop";
import { BOOK_ITEM, rodScreen } from "@/lib/payments/rod/server";
import { getTaleView } from "@/lib/tale";
import { thresholdVars } from "@/lib/tale/types";
import type { Locale } from "@/lib/i18n/locales";
import type { T } from "@/lib/i18n/translate";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("pay.meta.checkout"), robots: { index: false, follow: false } };
}

// /checkout/<token> — выбор «цифра / печать» по ценам финмодели и допов → «оплачено (демо)».
export default async function CheckoutPage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ from?: string | string[]; plan?: string | string[]; promo?: string | string[]; pay?: string | string[] }>;
}) {
  const { token } = await params;
  await toFamilyRegion(token, `/checkout/${token}`); // А2г-2: семья другого региона — 307 на его хост (REGION_HOSTS)
  // #488: оплату начали из интервью (стена после «Корней», флаг book_assembler) — после оплаты сразу назад к записи
  const sp = await searchParams;
  const fromRecord = sp.from === "record";
  // Ф2: тариф выбран на экране «Тариф и покупки» — открываем оплату уже с ним
  const initialPlan = typeof sp.plan === "string" ? sp.plan : undefined;
  const recordHref = fromRecord ? `/record/${token}` : undefined;
  const failed = payFailed(sp.pay);
  const view = await getFamilyByToken(token);
  if (!view) return <LinkNotFound token={token} />;
  // Т10 (#1098): оплачивает владелец — рассказчику, читателю и соавтору вместо кнопок тёплый текст
  const gate = await payGate(token, view.family.id);
  if (!gate.ok) return <OwnerPaysPage token={token} name={view.family.name} masked={gate.masked} next={`/checkout/${token}`} />;

  const { t, locale } = await getT();
  // S1а (флаг payments_v2): цены из prices, «Оплачено» — из orders / entitlements (старые demo_orders — для совместимости)
  const v2 = paymentsV2();
  const offer = v2 ? await checkoutOfferV2(view.family.id, t, locale, { kk: flagFor("lang_kk", { familyId: view.family.id, labs: view.family.labs, source: view.family.source }) }) : null;
  // П1 (#2064, флаг pay_one_screen): пока книга не куплена — версии и оплата на одном экране, остальное свёрнуто. С книги (плитка
  // «Тариф и покупки») сюда приходят все: у кого книга уже есть, тому нужны дополнения — экран «Тариф и покупки».
  const compact = Boolean(offer && !offer.ownedBooks.length && flagFor("pay_one_screen", { familyId: view.family.id, labs: view.family.labs, source: view.family.source }));
  // П4 (флаг print_partners_v1): печать — на своём экране: цена зависит от книги, страны и тиража. Здесь — только «от N ₸» и ссылка туда
  const printOn = v2 && familyPrintOn();
  const printKind = printOn ? kindOfPlan(initialPlan) : null;
  if (printKind) redirect(printBookPath(token, { kind: printKind, failed, promo: promoFromInput(sp.promo) }));
  if (offer?.ownedBooks.length && sp.from === "book" && !initialPlan) redirect(`/checkout/${token}/plan`);
  // самая полная книга уже есть — выбирать здесь нечего: печать и дополнения на «Тариф и покупки»
  if (printOn && !initialPlan && !recordHref && !failed && offer && bookRelation(offer.ownedBooks, "book.digital.full").kind === "owned") redirect(`/checkout/${token}/plan`);
  const from = printOn ? await printFrom() : null;
  // #556: с хорошим голосом нажатие «Продолжить запись» заранее разблокирует звук для первого вопроса
  const legacyPaid = v2 ? null : await getDemoOrderStore().latestPaid(view.family.id);
  // Л3 (#1185, флаг accounts_v1): книга по ссылке-приглашению центра — код общины центра (−15 %) подставлен в поле
  const orgCode = offer ? await orgCodeForFamily(view.family.id) : null;
  // В1d (флаг book_editions): цифровые тарифы — карточками версий книги; книга без версии или флаг выключен — как сейчас
  const editionState = offer ? await familyEditionState(view.family, offer.ownedBooks) : null;
  // Х3 (#1503): «к оплате» на карточках — тем же расчётом, что итог (вторая книга, зачёт)
  const editions = editionState && offer ? { cards: pricedEditionCards(editionCards(editionState, view.family.culture_packs ?? []), { book: offer.priceBook, owned: offer.ownedBooks, paidBooks: offer.paidBooks, rod: offer.rod }) } : null;
  const paid = offer
    ? offer.paid && { title: offer.paid.title, amountKzt: offer.paid.amountKzt }
    : legacyPaid && { title: planOfOrder(legacyPaid)?.fullTitle ?? t("pay.fallbackBook"), amountKzt: legacyPaid.amount_kzt };

  // #1901 (старый путь): «Сказка для внуков» — та же «Сказка»: уже есть — не предлагаем, материала мало — говорим до оплаты, когда откроется
  const tale = !v2 && flagFor("tales_v2", { familyId: view.family.id, labs: view.family.labs, source: view.family.source }) ? await getTaleView(view.family.id, "tale2").catch(() => null) : null;
  const extras = EXTRA_OPTIONS.filter((e) => !(e.id === "tale" && (tale?.access?.open || tale?.access?.paid))).map((e) =>
    e.id === "tale" && tale?.threshold && !tale.threshold.open ? { ...e, later: t("api.tale.threshold", thresholdVars(tale.threshold)) } : e,
  );

  // Л1f (флаг promo_v1): «Есть промокод?»; код из ?promo= или ссылки /checkout/promo/<код> подставлен (проверяет сервер)
  const promo = offer && promoOn({ familyId: view.family.id, labs: view.family.labs }) ? { initial: promoFromInput(sp.promo) ?? (await promoFromCookie()) ?? undefined, giftHref: `/checkout/${token}/gift` } : null;

  // Д3c (флаг design_v3): тот же поток, те же блоки — в виде /pricing v3
  const v3 = await designV3For(view.family);
  const back = offer && !recordHref ? (compact ? { href: `/f/${token}`, label: t("nav.backToBook") } : { href: `/checkout/${token}/plan`, label: t("pay.backToPlan") }) : null;

  // #1918: корейские подписи — только у книги с корейским (как страница семьи, #304)
  const korean = familyShowLangs(view.family).includes("ko");
  const eyebrow = korean || locale === "ko" ? t("pay.eyebrow") : t("brand");

  const body = (
    <>
      {failed ? (
        <p role="alert" data-testid="pay-failed" className={v3 ? SHOP_V3.note : cardCls("deep", "md", "text-ink", "border-gold/50")}>
          {t("pay.failed")}
        </p>
      ) : null}
      <p role="note" className={v3 ? SHOP_V3.note : cardCls("deep", "md", "text-ink-soft", "border-gold/50")}>
        <strong className={v3 ? "text-walnut" : "text-ink"}>{t("pay.demoNote.strong")}</strong> {t("pay.demoNote.text")}
      </p>

      {paid && (
        <section className={v3 ? SHOP_V3.cardOwned : cardCls("paper", "md", "flex flex-col gap-3", "border-jade/40")}>
          <p className={v3 ? SHOP_V3.h3 : "font-serif text-xl"}>
            {t("pay.paidLine", { title: paid.title, amount: formatKzt(paid.amountKzt) })}
          </p>
          {recordHref && (
            <ContinueRecording
              href={recordHref}
              voice
              className={v3 ? SHOP_V3.primary : buttonCls("primary", "lg", `button w-full ${MAIN}`)}
            />
          )}
          <Link
            href={offer ? `/f/${token}` : `/extras/${token}`}
            className={
              v3
                ? SHOP_V3.secondary
                : recordHref
                  ? buttonCls("secondary", "md", "w-full")
                  : buttonCls("secondary", "lg", "button w-full", "border-jade/60")
            }
          >
            {offer ? t("nav.toBook") : t("pay.toExtrasOld")}
          </Link>
        </section>
      )}

      {offer?.rod ? <RodNote rod={offer.rod} t={t} locale={locale} v3={v3} /> : null}

      {offer ? (
        <CheckoutForm
          v3={v3}
          token={token}
          plans={plansForLangs(printOn ? digitalOnly(offer.plans) : offer.plans, familyBookLangs(view.family).length)}
          extras={[]}
          soon={printOn ? offer.soon.filter((s) => s.id !== "extra.copy") : offer.soon}
          {...(printOn
            ? {
                printEntry: <PrintEntry token={token} from={from && lowestFrom(from)} t={t} {...(v3 ? { className: ENTRY_V3 } : {})} />,
                soonMore: <PhotobookLater t={t} className={v3 ? SHOP_V3.card : cardCls("paper", "md", "flex flex-col gap-1")} />,
              }
            : {})}
          v2={{ priceBook: offer.priceBook, paidBooks: offer.paidBooks, owned: offer.owned, ownedBooks: offer.ownedBooks, gift: offer.gift }}
          {...(initialPlan ? { initialPlan } : {})}
          {...(orgCode ? { initialCommunity: orgCode } : {})}
          {...(editions ? { editions } : {})}
          {...(offer.rod ? { rod: offer.rod } : {})}
          {...(offer.centerPrint ? { centerPrint: offer.centerPrint } : {})}
          {...(priceRecheckOn() ? { recheck: true } : {})}
          {...(refundSecondBookOn() ? { refundNote: true } : {})}
          {...(promo ? { promo: promo.initial ? promo : { giftHref: promo.giftHref } } : {})}
          {...(recordHref ? { recordHref, voice: true } : {})}
          {...(korean ? {} : { korean })}
          {...(compact ? { compact } : {})}
        />
      ) : (
        <CheckoutForm v3={v3} token={token} plans={plansForLangs(PLANS, familyBookLangs(view.family).length)} extras={extras} soon={SOON_EXTRAS} {...(korean ? {} : { korean })} {...(recordHref ? { recordHref, voice: true } : {})} />
      )}

      {/* S3a: цена центра (B2B) — только org_prices по договору, на странице семьи не показывается */}
    </>
  );

  if (v3) {
    return (
      <FamilyScreen nav={<AccountNav family={view.family} token={token} />} eyebrow={eyebrow} title={t("pay.title")} lead={view.family.name} {...(back ? { back } : {})}>
        {body}
      </FamilyScreen>
    );
  }

  return (
    <main className="mx-auto flex max-w-xl flex-col gap-6 px-5 py-8">
      {back ? (
        <nav className="flex min-h-12 items-center border-b border-line">
          <Link href={back.href} className="min-h-12 py-3 text-ink-soft">
            {back.label}
          </Link>
        </nav>
      ) : null}
      <p className="text-sm tracking-widest text-muted uppercase">{eyebrow}</p>
      <div className="flex flex-col gap-2">
        <h1 className="font-serif text-3xl leading-tight">{t("pay.title")}</h1>
        <p className="text-ink-soft">{view.family.name}</p>
      </div>

      {body}
    </main>
  );
}

const ENTRY_V3 = "press flex min-h-14 items-center justify-between gap-3 rounded-card-v3 border border-gold bg-paper p-6 text-walnut";

/** S1а: витрина по прайсу (prices или зеркало миграции), сколько книг уже оплачено, оплаченная книга. */
async function checkoutOfferV2(familyId: string, t: T, locale: Locale, has: { kk: boolean }) {
  const p = serverPayments();
  const [priceBook, paidBooks, paid, owned, rod, centerPrint] = await Promise.all([loadPriceBook(p.store), paidBooksCount(familyId), paidBookView(familyId, locale), ownedBooks(familyId), rodScreen(familyId, BOOK_ITEM), centerPrintScreen(familyId)]);
  return {
    priceBook,
    paidBooks,
    owned: [...new Set(owned.map((b) => b.sku))],
    ownedBooks: owned,
    /** Р6б (флаг rod_discount): null — Рода нет, экран как раньше */
    rod,
    /** А2 (флаг centers_v1): семья центра — печать −15 %; null — цены как раньше */
    centerPrint,
    paid,
    plans: plansFrom(priceBook),
    soon: soonFrom(priceBook, { tree: true, kk: has.kk }),
    gift: { title: t("pay.kidsGift.title"), note: t("pay.kidsGift.note") },
  };
}
