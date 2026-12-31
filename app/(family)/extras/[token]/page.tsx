import type { Metadata } from "next";
import Link from "next/link";
import { getDemoOrderStore } from "@/app/api/checkout/orders";
import { payGate } from "@/lib/authz/server";
import { getFamilyByToken } from "@/lib/db/access";
import { getT } from "@/lib/i18n/server";
import { phrase } from "@/lib/i18n/phrases";
import type { T } from "@/lib/i18n/translate";
import { flagFor } from "@/lib/source-flag";
import { TALE2_EXTRA_KZT } from "@/lib/payments";
import { EXTRA_OPTIONS, formatKzt, planOfOrder, soonExtrasFor } from "@/lib/payments/plans";
import { loadPriceBook, paidBookView, paymentsV2, priceRecheckOn, serverPayments, soonFrom } from "@/lib/payments/server";
import { getTaleView, type TaleView } from "@/lib/tale";
import { thresholdVars } from "@/lib/tale/types";
import { LinkNotFound } from "../../_ui/LinkNotFound";
import { OwnerPaysNote } from "../../_ui/OwnerPays";
import { TaleBuy } from "./TaleBuy";
import { toFamilyRegion } from "@/lib/regions/redirect";
import { buttonCls, MAIN } from "@/components/ui/Button";
import { cardCls } from "@/components/ui/Card";
import { extraBookLangs, LANG_UI } from "@/lib/pipeline/langs";
import type { ReactNode } from "react";
import { FamilyScreen } from "@/components/ui/v3/FamilyScreen";
import { AccountNav } from "@/components/account-nav/AccountNav";
import { SHOP_V3 } from "@/components/ui/v3/shop";
import { designV3For } from "@/lib/flags/preview";
import { AUDIOBOOK_SKU, audiobookHref, audiobookLangName } from "@/lib/payments/audiobook";
import { rodScreen } from "@/lib/payments/rod/server";
import { expects, extraPrice } from "@/lib/payments/rod/view";
import { audiobookOn, audiobookShop } from "@/lib/payments/audiobook-server";
import { PhotobookLater } from "@/components/print-family/PrintEntry";
import { printPartnersOn } from "@/lib/print/on";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("tale.meta.extras"), robots: { index: false, follow: false } };
}

const card = "flex flex-col gap-3 rounded-card bg-paper-deep p-5 shadow-card";
const cta = "button flex min-h-12 items-center justify-center rounded-button bg-seal px-6 py-4 text-elder font-semibold text-paper active:bg-seal-dark";

// /extras/<token> — после демо-оплаты: «оплачено (демо)», сказка для внуков (I8) и «скоро»-карточки.
export default async function ExtrasPage({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ tale?: string; paid?: string }> }) {
  const { token } = await params;
  await toFamilyRegion(token, `/extras/${token}`); // А2г-2: семья другого региона — 307 на его хост (REGION_HOSTS)
  const view = await getFamilyByToken(token);
  if (!view) return <LinkNotFound token={token} />;
  const { t, locale } = await getT();
  // Т10 (#1098): покупка сказки и «Тариф и покупки» — только владельцу; остальным вместо кнопок тёплый текст
  const gate = await payGate(token, view.family.id);
  const ownerPays = gate.ok ? null : { masked: gate.masked };

  // S1а (флаг payments_v2): «Оплачено» — из orders / entitlements, цены — из prices; без флага — demo_orders и константы
  const v2 = paymentsV2();
  const priceBook = v2 ? await loadPriceBook(serverPayments().store) : null;
  const legacyOrder = v2 ? null : await getDemoOrderStore().latestPaid(view.family.id);
  const order = v2
    ? await paidBookView(view.family.id, locale)
    : legacyOrder && { title: planOfOrder(legacyOrder)?.fullTitle ?? t("tale.extras.bookFallback"), amountKzt: legacyOrder.amount_kzt };
  // #1901: сумма заказа включает доп — называем и его
  const taleWithBook = legacyOrder?.extras.includes("tale") ? (EXTRA_OPTIONS.find((e) => e.id === "tale")?.title ?? null) : null;
  // #532: две сказки — две страницы («История для самых маленьких» — у всех, «Сказка» — флаг tales_v2)
  const ctx = { familyId: view.family.id, labs: view.family.labs, source: view.family.source };
  const tale2 = flagFor("tales_v2", ctx);
  const tale2Price = priceBook?.amounts["extra.tale2"] ?? TALE2_EXTRA_KZT;
  // D1: «Сказка» покупается здесь — «Оформить · 6 900 ₸»; после покупки плашка и «К сказке»
  // #825: древо и казахский уже в книге семьи — не предлагать их как «скоро» (чат 2C-7: древо у всех)
  const soon = priceBook ? soonFrom(priceBook, { tree: true, kk: flagFor("lang_kk", ctx) }) : soonExtrasFor({ tree: true, kk: flagFor("lang_kk", ctx) });
  const t2: TaleView | null =
    tale2 ? await getTaleView(view.family.id, "tale2").catch((e: unknown) => (console.warn(`[extras] сказка: ${e instanceof Error ? e.message : e}`), null)) : null;
  const t2Open = Boolean(t2?.access?.open);
  const t2Threshold = t2?.threshold ?? null;
  // #1901: оплачена вместе с книгой, но историй пока мало — называем её и второй раз не продаём
  const t2Paid = Boolean(t2?.access?.paid);
  const sp = await searchParams;
  const justBought = t2Open && sp.tale === "ok";
  // Д3c (флаг design_v3): те же действия и порядок — карточками v3
  const v3 = await designV3For(view.family);

  // Ф2 (флаг payments_v2): «Дополнения» — только купленное и открытое; купить — на экране «Тариф и покупки»
  if (v2) {
    const little = await getTaleView(view.family.id, "little").catch(() => null);
    // А4 (флаг audiobook_v1, #1518): аудиокнига — купленная (языки) или предложение владельцу; при любой версии книги и без версии
    const ab = audiobookOn(view.family)
      ? await audiobookShop(view.family).catch((e: unknown) => (console.warn(`[extras] аудиокнига: ${e instanceof Error ? e.message.slice(0, 120) : "ошибка"}`), null))
      : null;
    const abBase = ab?.offers.find((o) => o.kind === "base");
    // Р6б (флаг rod_discount): с зачётом Рода — та же цена, что на экране покупки и в заказе
    const abPrice = ab && abBase && priceBook ? extraPrice(priceBook, AUDIOBOOK_SKU, abBase.priceKzt, ab.rights.main || ownerPays ? null : await rodScreen(view.family.id, { sku: AUDIOBOOK_SKU })).kzt : (abBase?.priceKzt ?? 0);
    const audiobook: AudiobookItem | null = !ab || !abBase
      ? null
      : ab.rights.main
        ? { owned: ab.langs.map((l) => audiobookLangName(locale, l)) }
        : ownerPays
          ? null
          : {
              buy: {
                href: audiobookHref(token, "base", abBase.lang),
                note: t("ab.sale.base.note", { lang: audiobookLangName(locale, abBase.lang) }),
                cta: t("ab.sale.base.cta", { price: formatKzt(abPrice) }),
              },
            };
    return (
      <Additions
        nav={<AccountNav family={view.family} token={token} />}
        token={token}
        order={order}
        tale={t2Open}
        justBought={justBought}
        justPaid={sp.paid === "1"}
        little={Boolean(little?.access?.open)}
        langs={extraBookLangs(view.family).map((l) => phrase(locale, LANG_UI[l].name))}
        audiobook={audiobook}
        ownerPays={ownerPays}
        photobook={printPartnersOn()}
        v3={v3}
        t={t}
      />
    );
  }

  const k = v3 ? EXTRAS_V3 : EXTRAS;
  const soonCards = soon.map((s) => (
    <article key={s.id} className={k.soon}>
      <div className="flex items-baseline justify-between gap-3">
        <p className={v3 ? SHOP_V3.h3 : "font-serif text-xl"}>{phrase(locale, s.title)}</p>
        <span className="whitespace-nowrap text-ink-soft">
          {formatKzt(s.priceKzt)}
          {phrase(locale, s.per) ?? ""}
          {s.alt ? ` · ${formatKzt(s.alt.priceKzt)}${phrase(locale, s.alt.per)}` : ""}
        </span>
      </div>
      <p className="text-sm text-muted" lang="ko">
        {s.titleKo}
      </p>
      <p className="text-ink-soft">{phrase(locale, s.note)}</p>
      <span className="self-start rounded-button bg-paper-deep px-3 py-1 text-sm text-muted">{t("tale.extras.soon")}</span>
    </article>
  ));
  const heading = order ? t("tale.extras.thanks") : t("tale.extras.heading");
  const body = (
    <>
      {justBought ? (
        <section role="status" data-testid="tale-bought" className={k.bought}>
          <p className={k.text}>
            <b className="font-semibold">{t("tale.extras.bought.b")}</b> {t("tale.extras.bought.t")}
          </p>
          <Link href={`/extras/${token}/tale2`} className={k.cta}>
            {t("tale.extras.toTale")}
          </Link>
        </section>
      ) : null}

      {order ? (
        <section className={k.paid}>
          <p className="text-sm tracking-widest text-jade uppercase">{t("tale.extras.paid")}</p>
          {v3 ? null : <h1 className="font-serif text-3xl leading-tight">{heading}</h1>}
          <p className={v3 ? k.title : "text-ink-soft"}>
            {order.title}
            {taleWithBook ? ` + ${phrase(locale, taleWithBook)}` : ""} · {formatKzt(order.amountKzt)}
          </p>
          <p className="text-sm text-muted">{t("tale.extras.demo")}</p>
        </section>
      ) : (
        <section className={k.choose}>
          {v3 ? null : <h1 className="font-serif text-3xl leading-tight">{heading}</h1>}
          <p className="text-ink-soft">{t("tale.extras.chooseFirst")}</p>
          <Link href={`/checkout/${token}`} className={k.chooseCta}>
            {t("tale.extras.chooseBook")}
          </Link>
        </section>
      )}

      <section className="flex flex-col gap-3">
        <h2 className={k.h2}>{t("tale.extras.h2")}</h2>

        <article className={k.card}>
          <div className="flex items-baseline justify-between gap-3">
            <p className={k.title}>{t("tale.little.title")}</p>
            <span className="whitespace-nowrap text-jade">{t("tale.extras.gift")}</span>
          </div>
          <p className="text-ink-soft">{t("tale.extras.giftBlurb")}</p>
          <Link href={`/extras/${token}/little-story`} className={k.cta}>
            {t("tale.extras.openGift")}
          </Link>
        </article>
        {tale2 ? (
          <article id="tale" className={`${k.card} scroll-mt-4`}>
            <div className="flex items-baseline justify-between gap-3">
              <p className={k.title}>{t("tale.tale2.title")}</p>
              <span className="whitespace-nowrap text-jade">{t2Open || t2Paid ? t("tale.extras.done") : formatKzt(tale2Price)}</span>
            </div>
            <p className="text-ink-soft">{t("tale.extras.tale2Blurb")}</p>
            {t2Open ? (
              <Link href={`/extras/${token}/tale2`} className={k.cta}>
                {t("tale.openTale")}
              </Link>
            ) : t2Paid && t2Threshold ? (
              <>
                <p data-testid="tale-paid-later" className="text-ink">
                  {t("tale.extras.paidLater")} {t("api.tale.threshold", thresholdVars(t2Threshold))}
                </p>
                <Link href={`/extras/${token}/tale2`} className={k.more}>
                  {t("tale.extras.more")}
                </Link>
              </>
            ) : (
              <>
                {ownerPays ? (
                  <OwnerPaysNote token={token} masked={ownerPays.masked} next={`/extras/${token}`} />
                ) : t2 && t2Threshold?.open !== false ? (
                  <TaleBuy v3={v3} token={token} price={t2.access?.priceKzt ?? tale2Price} doneHref={`/extras/${token}?tale=ok`} {...expects(priceRecheckOn(), t2.access?.priceKzt ?? tale2Price)} />
                ) : null}
                {t2Threshold && !t2Threshold.open ? (
                  <p className="text-ink-soft">
                    {t("tale.extras.needMore", { need: t2Threshold.needStories, sections: t2Threshold.needSections, have: t2Threshold.stories })}
                  </p>
                ) : null}
                <Link href={`/extras/${token}/tale2`} className={k.more}>
                  {t("tale.extras.more")}
                </Link>
              </>
            )}
          </article>
        ) : null}

        {v3 ? <div className={SHOP_V3.grid}>{soonCards}</div> : soonCards}
      </section>

      <Link href={`/f/${token}/tales`} className={k.back}>
        {t("tale.back.tales")}
      </Link>
      <Link href={`/f/${token}`} className={k.book}>
        {t("tale.back.bookArrow")}
      </Link>
    </>
  );

  if (v3) {
    return (
      <FamilyScreen nav={<AccountNav family={view.family} token={token} />} eyebrow={`${t("brand")} · 우리 이야기`} title={heading}>
        {body}
      </FamilyScreen>
    );
  }

  return (
    <main className="mx-auto flex max-w-xl flex-col gap-6 px-5 py-8">
      <p className="text-sm tracking-widest text-muted uppercase">{t("brand")} · 우리 이야기</p>

      {body}
    </main>
  );
}

// Классы /extras без payments_v2: прежние (без флага design_v3) и v3 (Д3c)
const EXTRAS = {
  bought: "flex flex-col gap-3 rounded-2xl border border-jade bg-paper p-4",
  text: "text-ink",
  cta,
  paid: "flex flex-col gap-2 rounded-card border border-jade/40 bg-paper p-5",
  choose: "flex flex-col gap-3 rounded-card bg-paper-deep p-5",
  chooseCta: "button flex items-center justify-center rounded-button bg-seal px-6 py-4 text-elder font-semibold text-paper active:bg-seal-dark",
  h2: "font-serif text-2xl",
  card,
  title: "font-serif text-2xl",
  more: "button flex min-h-12 items-center justify-center rounded-button border border-line px-6 py-3 text-ink",
  soon: "flex flex-col gap-1 rounded-card border border-line bg-paper p-5",
  back: "button flex min-h-12 items-center justify-center rounded-button border border-line px-6 py-3 text-ink",
  book: "button flex items-center justify-center rounded-button border border-line px-6 py-3 text-ink",
};

const EXTRAS_V3: typeof EXTRAS = {
  bought: SHOP_V3.cardOwned,
  text: "text-walnut",
  cta: SHOP_V3.primary,
  paid: SHOP_V3.cardOwned,
  choose: SHOP_V3.card,
  chooseCta: SHOP_V3.primary,
  h2: SHOP_V3.h2,
  card: SHOP_V3.card,
  title: SHOP_V3.h3,
  more: SHOP_V3.secondary,
  soon: SHOP_V3.card,
  back: SHOP_V3.secondary,
  book: SHOP_V3.secondary,
};

/** А4: аудиокнига в «Дополнениях» — купленная (названия языков) или кнопка оформить. */
type AudiobookItem = { owned: string[] } | { buy: { href: string; note: string; cta: string } };

/**
 * Ф2 (флаг payments_v2): «Дополнения» — только то, что у книги уже есть: оплаченная книга, оформленная «Сказка»,
 * открытый подарок «История для самых маленьких», докупленные языки. Купить что-то ещё — «Тариф и покупки».
 */
function Additions({
  token,
  order,
  tale,
  justBought,
  justPaid,
  little,
  langs,
  audiobook = null,
  photobook = false,
  ownerPays,
  v3,
  t,
  nav = null,
}: {
  t: T;
  /** А-шапка (#1663, флаг account_nav): правый край шапки */
  nav?: ReactNode;
  /** Д3c: флаг design_v3 */
  v3: boolean;
  token: string;
  order: { title: string; amountKzt: number } | null;
  tale: boolean;
  justBought: boolean;
  /** Только что оплатили книгу (/extras/<токен>?paid=1) — «Спасибо!» */
  justPaid: boolean;
  little: boolean;
  langs: string[];
  /** А4 (флаг audiobook_v1) */
  audiobook?: AudiobookItem | null;
  /** П4 (флаг print_partners_v1): строка «фотоальбом — доступно позже», без цены и кнопки */
  photobook?: boolean;
  /** Т10 (#1098): не владелец — вместо «Тариф и покупки» тёплый текст «оплачивает владелец». */
  ownerPays: { masked: string | null } | null;
}) {
  const abOwned = audiobook && "owned" in audiobook ? audiobook.owned : null;
  const empty = !order && !tale && !little && langs.length === 0 && !abOwned;
  const item = v3 ? SHOP_V3.cardOwned : cardCls("paper", "md", "flex flex-col gap-3", "border-jade/40");
  const name = v3 ? SHOP_V3.h3 : "font-serif text-xl";
  const main = v3 ? SHOP_V3.primary : buttonCls("primary", "md", `w-full ${MAIN}`);
  const quiet = v3 ? SHOP_V3.secondary : buttonCls("secondary", "md", "w-full");
  const lead = t("tale.extras.lead");
  const body = (
    <>

      {justBought ? (
        <section role="status" data-testid="tale-bought" className={v3 ? SHOP_V3.cardOwned : cardCls("paper", "md", "flex flex-col gap-3", "border-jade")}>
          <p className={v3 ? "text-walnut" : "text-ink"}>
            <b className="font-semibold">{t("tale.extras.bought.b")}</b> {t("tale.extras.bought.t")}
          </p>
          <Link href={`/extras/${token}/tale2`} className={main}>
            {t("tale.extras.toTale")}
          </Link>
        </section>
      ) : null}

      {empty ? (
        <p data-testid="additions-empty" className={v3 ? SHOP_V3.note : cardCls("deep", "md", "text-ink-soft")}>
          {t("tale.extras.empty")}
        </p>
      ) : (
        <ul data-testid="additions" className="flex flex-col gap-3">
          {order ? (
            <li data-testid="addition" data-item="book" className={item}>
              <p className="text-sm tracking-widest text-jade uppercase">{t("tale.extras.paid")}</p>
              <h2 className={v3 ? SHOP_V3.h2 : "font-serif text-2xl leading-tight"}>{justPaid ? t("tale.extras.thanks") : t("tale.extras.yourBook")}</h2>
              <p className="text-ink-soft">
                {order.title} · {formatKzt(order.amountKzt)}
              </p>
              <p className="text-sm text-muted">{t("tale.extras.demo")}</p>
            </li>
          ) : null}
          {tale ? (
            <li id="tale" data-testid="addition" data-item="tale2" className={`${item} scroll-mt-4`}>
              <div className="flex items-baseline justify-between gap-3">
                <p className={name}>{t("tale.tale2.title")}</p>
                <span className="whitespace-nowrap text-jade">{t("tale.extras.done")}</span>
              </div>
              <Link href={`/extras/${token}/tale2`} className={justBought ? quiet : main}>
                {t("tale.openTale")}
              </Link>
            </li>
          ) : null}
          {little ? (
            <li data-testid="addition" data-item="little" className={item}>
              <div className="flex items-baseline justify-between gap-3">
                <p className={name}>{t("tale.little.title")}</p>
                <span className="whitespace-nowrap text-jade">{t("tale.extras.gift")}</span>
              </div>
              <Link href={`/extras/${token}/little-story`} className={quiet}>
                {t("tale.extras.openGift")}
              </Link>
            </li>
          ) : null}
          {langs.map((l) => (
            <li key={l} data-testid="addition" data-item={`lang-${l}`} className={item}>
              <p className={name}>{t("tale.extras.lang", { lang: l })}</p>
              <p className="text-sm text-ink-soft">{t("tale.extras.langNote")}</p>
            </li>
          ))}
          {abOwned ? (
            <li id="audiobook" data-testid="addition" data-item="audiobook" className={`${item} scroll-mt-4`}>
              <div className="flex items-baseline justify-between gap-3">
                <p className={name}>{t("ab.extras.title")}</p>
                <span className="whitespace-nowrap text-jade">{t("tale.extras.done")}</span>
              </div>
              <p className="text-ink-soft">{t("ab.extras.langs", { langs: abOwned.join(", ") })}</p>
              <p className="text-sm text-ink-soft">{t("ab.extras.note")}</p>
            </li>
          ) : null}
        </ul>
      )}

      {audiobook && "buy" in audiobook ? (
        <section id="audiobook" data-testid="audiobook-offer" className={v3 ? SHOP_V3.note : cardCls("deep", "md", "flex flex-col gap-3")}>
          <p className={name}>{t("ab.extras.title")}</p>
          <p className="text-ink-soft">{audiobook.buy.note}</p>
          <Link href={audiobook.buy.href} className={quiet}>
            {audiobook.buy.cta}
          </Link>
        </section>
      ) : null}

      {photobook ? <PhotobookLater t={t} className={v3 ? SHOP_V3.card : cardCls("paper", "md", "flex flex-col gap-1", "border-line")} nameCls={name} /> : null}

      {ownerPays ? (
        <OwnerPaysNote token={token} masked={ownerPays.masked} next={`/checkout/${token}/plan`} />
      ) : (
        <Link
          href={`/checkout/${token}/plan`}
          data-testid="additions-shop"
          className={v3 ? (empty ? SHOP_V3.primary : SHOP_V3.secondary) : buttonCls(empty ? "primary" : "secondary", "md", "w-full")}
        >
          {t("plan.title")}
        </Link>
      )}
      <Link href={`/f/${token}/tales`} className={quiet}>
        {t("tale.back.tales")}
      </Link>
    </>
  );

  if (v3) {
    return (
      <FamilyScreen nav={nav} title={t("tale.extras.title")} lead={lead} back={{ href: `/f/${token}`, label: t("tale.extras.toBook") }}>
        {body}
      </FamilyScreen>
    );
  }

  return (
    <main className="mx-auto flex max-w-xl flex-col gap-6 px-5 py-8">
      <nav className="flex min-h-12 items-center border-b border-line">
        <Link href={`/f/${token}`} className="min-h-12 py-3 text-ink-soft">
          {t("tale.extras.toBook")}
        </Link>
      </nav>
      <header className="flex flex-col gap-2">
        <h1 className="font-serif text-3xl leading-tight">{t("tale.extras.title")}</h1>
        <p className="text-ink-soft">{lead}</p>
      </header>
      {body}
    </main>
  );
}
