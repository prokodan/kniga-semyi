import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { buttonCls } from "@/components/ui/Button";
import { cardCls } from "@/components/ui/Card";
import { payGate } from "@/lib/authz/server";
import { getFamilyByToken } from "@/lib/db/access";
import { TALE2_EXTRA_KZT } from "@/lib/payments";
import { addLangOffers, langsLocked } from "@/lib/payments/langs";
import { payFailed } from "@/lib/payments/paths";
import { formatKzt, plansForLangs } from "@/lib/payments/plans";
import { langPriceKzt, loadPriceBook, ownedBooks, paidBooksCount, paymentsV2, plansFrom, priceRecheckOn, serverPayments } from "@/lib/payments/server";
import { digitalRows, hasBook, langRows, printRows, taleRow, type ShopRow } from "@/lib/payments/shop";
import { LANG_UI } from "@/lib/pipeline/langs";
import { familyBookLangs, familyLangFlags } from "@/lib/pipeline/book-langs";
import { toFamilyRegion } from "@/lib/regions/redirect";
import { flagFor } from "@/lib/source-flag";
import { getTaleView } from "@/lib/tale";
import { LinkNotFound } from "../../../_ui/LinkNotFound";
import { OwnerPaysPage } from "../../../_ui/OwnerPays";
import { TaleBuy } from "../../../extras/[token]/TaleBuy";
import { getT } from "@/lib/i18n/server";
import { centerPrintScreen } from "@/lib/centers/print-price";
import { orgCodeForFamily } from "@/lib/community/server";
import { OrgCodeNote } from "@/components/community/OrgNote";
import type { T } from "@/lib/i18n/translate";
import { DEFAULT_PLAN_ID } from "@/lib/payments/plans";
import { buttonCls as buttonV3 } from "@/components/ui/v3/Button";
import { FamilyScreen } from "@/components/ui/v3/FamilyScreen";
import { AccountNav } from "@/components/account-nav/AccountNav";
import { SHOP_V3 } from "@/components/ui/v3/shop";
import { designV3For } from "@/lib/flags/preview";
import { audiobookLangName, audiobookRows } from "@/lib/payments/audiobook";
import { audiobookOn, audiobookShop } from "@/lib/payments/audiobook-server";
import { pricedEditionCards } from "@/lib/payments/shop";
import { editionCards } from "@/components/edition/edition-view";
import { familyEditionState } from "../../../_ui/edition-server";
import { EditionCards } from "./EditionCards";
import { RodNote } from "../RodNote";
import { lowestFrom, PrintEntry } from "@/components/print-family/PrintEntry";
import { familyPrintOn, printFrom } from "@/components/print-family/view";
import { audiobookItem } from "@/lib/payments/audiobook";
import { BOOK_ITEM, rodForItem, rodScreenAll } from "@/lib/payments/rod/server";
import { expects, extraPrice } from "@/lib/payments/rod/view";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: `${t("plan.meta.title")} · ${t("brand")}`, robots: { index: false, follow: false } };
}

// Ф2 (флаг payments_v2): «Тариф и покупки» — один экран с книги: тариф и повышение тарифа, печать (с зачётом уплаченного
// за цифру), языки книги, «Сказка» (закрыта — «откроется после N историй, осталось K»). Цены — из каталога (prices) тем же
// quote(), что считает сервер (lib/payments/shop.ts); оплата — прежние экраны /checkout (тариф выбран заранее), /checkout/lang
// и демо-покупка сказки. Купленное и открытое — «Дополнения» (/extras). Без флага — прежний экран оплаты.
export default async function PlanPage({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ pay?: string | string[] }> }) {
  const { token } = await params;
  const failed = payFailed((await searchParams).pay);
  await toFamilyRegion(token, `/checkout/${token}/plan`); // А2г-2: семья другого региона — 307 на его хост (REGION_HOSTS)
  if (!paymentsV2()) redirect(`/checkout/${token}`);
  const view = await getFamilyByToken(token);
  if (!view) return <LinkNotFound token={token} />;
  const { family } = view;
  // Т10 (#1098): «Тариф и покупки» — только владельцу; рассказчику, читателю и соавтору вместо кнопок тёплый текст
  const gate = await payGate(token, family.id);
  if (!gate.ok) return <OwnerPaysPage token={token} name={family.name} masked={gate.masked} next={`/checkout/${token}/plan`} />;
  const ctx = { familyId: family.id, labs: family.labs, source: family.source };
  const langChange = flagFor("lang_kk", ctx) && flagFor("lang_change", ctx);
  const tale2 = flagFor("tales_v2", ctx);

  const { locale, t } = await getT();
  const p = serverPayments();
  // Л3 (#1185, флаг accounts_v1): книга по ссылке-приглашению центра — строка «код центра −15 % подставится при оплате»
  // А4 (флаг audiobook_v1, #1518): раздел «Аудиокнига» — при любой версии книги и без версии
  const abOn = audiobookOn(family);
  const [book, owned, paidBooks, langPrice, tale, orgCode, ab, rodAll, centerPrint] = await Promise.all([
    loadPriceBook(p.store),
    ownedBooks(family.id),
    paidBooksCount(family.id),
    langChange ? langPriceKzt() : Promise.resolve(0),
    tale2 ? getTaleView(family.id, "tale2").catch((e: unknown) => (console.warn(`[plan] сказка: ${e instanceof Error ? e.message : e}`), null)) : Promise.resolve(null),
    orgCodeForFamily(family.id),
    abOn ? audiobookShop(family).catch((e: unknown) => (console.warn(`[plan] аудиокнига: ${e instanceof Error ? e.message.slice(0, 120) : "ошибка"}`), null)) : Promise.resolve(null),
    rodScreenAll(family.id), // Р6б (флаг rod_discount): null — цены и строки как раньше
    centerPrintScreen(family.id), // А2 (флаг centers_v1): null — печать по обычной цене
  ]);
  const rod = rodForItem(rodAll, BOOK_ITEM);
  const tariff = { token, plans: plansForLangs(plansFrom(book), familyBookLangs(family).length), book, owned, paidBooks, rod, centerPrint };
  const digital = digitalRows(tariff, locale);
  // Х3 (#1503, флаг book_editions): над строками тарифа — карточки версий (как стена и оплата), цена — тем же расчётом, что итог;
  // после печати карточек нет (цифра входит в печать), книга без версии — только прежние строки тарифа
  const editionState = await familyEditionState(family, owned);
  const edCards = editionState && !editionState.printPaid ? pricedEditionCards(editionCards(editionState, family.culture_packs ?? []), tariff) : null;
  // П4 (флаг print_partners_v1): печать — на своём экране (цена по книге, стране и тиражу), здесь «от N ₸» и ссылка; без флага — прежние строки
  const livePrint = familyPrintOn();
  const from = livePrint ? await printFrom() : null;
  const print = livePrint ? [] : printRows(tariff, locale);
  // Л9a (#1416): языки книги и предложения «Добавить язык» — по флагам семьи (book_any_lang: докупленный en / uk виден)
  const langs = familyBookLangs(family);
  const langNames = langs.map((l) => (l === "ru" ? "русский" : LANG_UI[l].name)); // i18n-ok: названия по-русски, экран переводит их через phrase()
  // Р6б: дополнения — сразу с зачётом, как их посчитает заказ
  const withCredit = <O extends { priceKzt: number }>(o: O, item: { sku: string; meta?: Record<string, string> }): O & { rodCreditKzt?: number } => {
    const x = extraPrice(book, item.sku, o.priceKzt, rodForItem(rodAll, item));
    return x.creditKzt > 0 ? { ...o, priceKzt: x.kzt, rodCreditKzt: x.creditKzt } : o;
  };
  const langList = langChange ? langRows({ token, current: langNames, locked: langsLocked(view.stories), offers: addLangOffers(langs, langPrice, familyLangFlags(family)).map((o) => withCredit(o, { sku: "extra.lang", meta: { lang: o.lang } })) }, locale) : [];
  const taleItem = tale2
    ? taleRow({ token, ...withCredit({ priceKzt: tale?.access?.priceKzt ?? book.amounts["extra.tale2"] ?? TALE2_EXTRA_KZT }, { sku: "extra.tale2" }), open: Boolean(tale?.access?.open), threshold: tale?.threshold ?? null }, locale)
    : null;

  const abList = ab ? audiobookRows(token, ab.offers.map((o) => withCredit(o, audiobookItem(o.kind, o.lang))), (l) => audiobookLangName(locale, l), locale) : [];

  // Д3c (флаг design_v3): те же разделы и кнопки — карточками /pricing v3
  const v3 = await designV3For(family);
  const Section = v3 ? ShopSectionV3 : ShopSection;
  const lead = hasBook(owned) ? t("plan.leadOwned") : t("plan.leadNew");

  const body = (
    <>
      {failed ? (
        <p role="alert" data-testid="pay-failed" className={v3 ? SHOP_V3.note : cardCls("deep", "md", "text-ink", "border-gold/50")}>
          {t("pay.failed")}
        </p>
      ) : null}
      <p role="note" className={v3 ? SHOP_V3.note : cardCls("deep", "md", "text-sm text-ink-soft", "border-gold/50")}>
        {t("plan.demo")}
      </p>
      {orgCode ? <OrgCodeNote title={orgCode.title} /> : null}
      <RodNote rod={rod} t={t} locale={locale} v3={v3} />

      {edCards ? (
        <section aria-labelledby="editions-title" data-testid="shop-editions" className="flex flex-col gap-3">
          <h2 id="editions-title" className={v3 ? SHOP_V3.h2 : "font-serif text-2xl"}>
            {t("ed.wall.title")}
          </h2>
          <EditionCards token={token} cards={edCards} v3={v3} />
        </section>
      ) : null}
      {/* #1918: версии уже показаны карточками — те же тарифы строками второй раз не повторяем */}
      {edCards ? null : <Section id="tariff" title={t("plan.digital")} rows={digital} t={t} />}
      {livePrint ? (
        <section id="print" aria-labelledby="print-title" data-testid="shop-print" className={`flex scroll-mt-4 flex-col ${v3 ? "gap-4" : "gap-3"}`}>
          <h2 id="print-title" className={v3 ? SHOP_V3.h2 : "font-serif text-2xl"}>
            {t("plan.print")}
          </h2>
          <PrintEntry token={token} from={from && lowestFrom(from)} t={t} {...(v3 ? { className: "press flex min-h-14 items-center justify-between gap-3 rounded-card-v3 border border-gold bg-paper p-6 text-walnut" } : {})} />
        </section>
      ) : (
        <Section id="print" title={t("plan.print")} rows={print} t={t} />
      )}
      {langList.length ? <Section id="langs" title={t("plan.langs")} rows={langList} t={t} /> : null}
      {abList.length ? <Section id="audiobook" title={t("plan.audiobook")} rows={abList} t={t} /> : null}
      {taleItem ? (
        <Section id="tale" title={t("plan.tale")} rows={[taleItem]} t={t}>
          {taleItem.state === "buy" ? (
            <TaleBuy v3={v3} token={token} price={taleItem.priceKzt ?? 0} doneHref={`/extras/${token}?tale=ok`} label={taleItem.cta ?? undefined} {...expects(rod || priceRecheckOn(), taleItem.priceKzt ?? 0)} />
          ) : null}
        </Section>
      ) : null}

      <Link href={`/extras/${token}`} data-testid="shop-extras" className={v3 ? SHOP_V3.secondary : buttonCls("secondary", "md", "w-full")}>
        {t("plan.extras")}
      </Link>
    </>
  );

  if (v3) {
    return (
      <FamilyScreen nav={<AccountNav family={view.family} token={token} />} title={t("plan.title")} lead={lead} back={{ href: `/f/${token}`, label: t("nav.backToBook") }} locale>
        {body}
      </FamilyScreen>
    );
  }

  return (
    <main className="mx-auto flex max-w-xl flex-col gap-6 px-5 py-8">
      <nav className="flex min-h-12 items-center border-b border-line">
        <Link href={`/f/${token}`} className="min-h-12 py-3 text-ink-soft">
          {t("nav.backToBook")}
        </Link>
      </nav>
      <header className="flex flex-col gap-2">
        <h1 className="font-serif text-3xl leading-tight">{t("plan.title")}</h1>
        <p className="text-ink-soft">{lead}</p>
      </header>
      {body}
    </main>
  );
}

function ShopSection({ id, title, rows, children, t }: { id: string; title: string; rows: readonly ShopRow[]; children?: ReactNode; t: T }) {
  if (!rows.length) return null;
  return (
    <section id={id} aria-labelledby={`${id}-title`} data-testid={`shop-${id}`} className="flex scroll-mt-4 flex-col gap-3">
      <h2 id={`${id}-title`} className="font-serif text-2xl">
        {title}
      </h2>
      <ul className="flex flex-col gap-3">
        {rows.map((r) => (
          <li
            key={r.id}
            data-testid="shop-row"
            data-row={r.id}
            data-state={r.state}
            className={cardCls(r.state === "owned" ? "paper" : "deep", "md", "flex flex-col gap-3", r.state === "owned" ? "border-jade/40" : "border-line")}
          >
            <div className="flex items-baseline justify-between gap-3">
              <p className="font-semibold">{r.title}</p>
              {r.state === "owned" ? (
                <span className="whitespace-nowrap text-sm text-jade">{t("plan.owned")}</span>
              ) : r.state === "closed" && r.priceKzt ? (
                <span className="whitespace-nowrap text-sm text-muted">{formatKzt(r.priceKzt)}</span>
              ) : null}
            </div>
            {r.note ? <p className={`text-sm ${r.state === "closed" ? "text-ink" : "text-ink-soft"}`}>{r.note}</p> : null}
            {r.href && r.cta ? (
              <Link href={r.href} data-testid="shop-cta" className={buttonCls("secondary", "md", "w-full", r.state === "owned" ? "border-line" : "border-ink")}>
                {r.cta}
              </Link>
            ) : null}
          </li>
        ))}
      </ul>
      {children}
    </section>
  );
}

/**
 * Д3c (флаг design_v3): те же строки карточками, как на /pricing v3: цифра — тремя в ряд, средний тариф тёмный. Крупная
 * цена — только полная (без зачёта): доплату называет сама кнопка, чтобы «2 000 ₸» не читалось ценой тарифа.
 */
function ShopSectionV3({ id, title, rows, children, t }: { id: string; title: string; rows: readonly ShopRow[]; children?: ReactNode; t: T }) {
  if (!rows.length) return null;
  const grid = rows.length === 1 ? "grid gap-4" : id === "tariff" ? "grid gap-4 md:grid-cols-3" : SHOP_V3.grid;
  return (
    <section id={id} aria-labelledby={`${id}-title`} data-testid={`shop-${id}`} className="flex scroll-mt-4 flex-col gap-4">
      <h2 id={`${id}-title`} className={SHOP_V3.h2}>
        {title}
      </h2>
      <ul className={grid}>
        {rows.map((r) => {
          const dark = r.id === DEFAULT_PLAN_ID && r.state === "buy";
          const bigPrice = (id === "tariff" || id === "print") && r.state === "buy" && !r.creditKzt && r.priceKzt;
          return (
            <li
              key={r.id}
              data-testid="shop-row"
              data-row={r.id}
              data-state={r.state}
              className={`flex flex-col gap-3 rounded-card-v3 border p-6 ${
                dark ? "border-walnut bg-walnut text-paper" : r.state === "owned" ? "border-jade/40 bg-paper" : "border-line bg-paper"
              }`}
            >
              <div className="flex items-baseline justify-between gap-3">
                <p className="font-display text-2xl font-bold">{r.title}</p>
                {r.state === "owned" ? (
                  <span className="text-base font-semibold whitespace-nowrap text-jade">{t("plan.owned")}</span>
                ) : r.state === "closed" && r.priceKzt ? (
                  <span className="text-base whitespace-nowrap text-muted">{formatKzt(r.priceKzt)}</span>
                ) : null}
              </div>
              {bigPrice ? <p className={`text-4xl leading-none ${SHOP_V3.price}`}>{formatKzt(bigPrice)}</p> : null}
              {r.note ? <p className={`grow text-base ${dark ? "text-on-dark" : "text-ink-soft"}`}>{r.note}</p> : null}
              {r.href && r.cta ? (
                <Link
                  href={r.href}
                  data-testid="shop-cta"
                  className={buttonV3(dark ? "primary" : "secondary", "md", dark ? "dark" : "light", "w-full")}
                >
                  {r.cta}
                </Link>
              ) : null}
            </li>
          );
        })}
      </ul>
      {children}
    </section>
  );
}
