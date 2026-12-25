"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useEarlyFields } from "@/components/ui/useEarlyFields";
import { ContinueRecording } from "./ContinueRecording";
import { buttonCls, MAIN } from "@/components/ui/Button";
import { cardCls } from "@/components/ui/Card";
import { SHOP_V3 } from "@/components/ui/v3/shop";
import { DEFAULT_PLAN_ID, formatKzt, PRODUCT_TITLES, type ExtraOption, type Plan, type SoonExtra } from "@/lib/payments/plans";
import { COMMUNITY_PCT, skuOfPlan, type PriceBook } from "@/lib/payments/catalog";
import { editionItemFor, type OwnedBook } from "@/lib/payments/books";
import { EditionCompare } from "@/components/edition/EditionCompare";
import { selectable, RECOMMENDED, EDITION_PLAN, type EditionCard } from "@/components/edition/edition-view";
import { isCenterPrintRule, quote, type CenterPrintOffer } from "@/lib/payments/pricing";
import { expects, rodInputs, type RodView } from "@/lib/payments/rod/view";
import { useT } from "@/lib/i18n/client";
import { phrase } from "@/lib/i18n/phrases";
import { PriceChanged, priceChangeOf, type PriceChange } from "@/components/pay/PriceChanged";
import { DeliveryFields, EMPTY_DELIVERY, focusDelivery } from "@/components/pay/DeliveryFields";
import { checkDelivery, needsDelivery, type DeliveryField } from "@/lib/payments/delivery";
import { PromoRow, type PromoView } from "./PromoRow";

const GROUPS = (["digital", "print"] as const).map((product) => ({ product, ...PRODUCT_TITLES[product] }));

// Д3c (флаг design_v3): прежние классы — здесь, вид v3 — components/ui/v3/shop.ts. Без флага разметка та же, что была.
const LEGACY = {
  paid: cardCls("paper", "md", "flex flex-col gap-3", "border-jade/40"),
  paidTitle: "font-serif text-2xl",
  primary: buttonCls("primary", "lg", `button w-full ${MAIN}`),
  secondary: buttonCls("secondary", "md", "w-full"),
  legend: "mb-2 font-serif text-2xl",
  legendKo: "text-base text-muted",
  extra: cardCls("paper", "md", "press flex min-h-14 cursor-pointer items-start gap-3"),
  checkbox: "mt-1 size-5 accent-seal",
  item: cardCls("paper", "md", "flex flex-col gap-1"),
  codeLabel: "font-semibold",
  input: "min-h-12 min-w-0 flex-1 rounded-button border border-line bg-paper px-4 text-ink",
  apply: buttonCls("secondary", "md"),
  h2: "font-serif text-2xl",
  soonList: "flex flex-col gap-2",
  bar: "sticky bottom-0 -mx-5 flex flex-col gap-2 border-t border-line bg-paper px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]",
  total: "font-serif text-2xl",
};

const V3: typeof LEGACY = {
  paid: SHOP_V3.cardOwned,
  paidTitle: SHOP_V3.h3,
  primary: SHOP_V3.primary,
  secondary: SHOP_V3.secondary,
  legend: `mb-3 ${SHOP_V3.h2}`,
  legendKo: "text-base text-muted",
  extra: "press flex min-h-14 cursor-pointer items-start gap-3 rounded-card-v3 border border-line bg-paper p-6",
  checkbox: "mt-1 size-6 shrink-0 accent-copper",
  item: SHOP_V3.card,
  codeLabel: SHOP_V3.h3,
  input: SHOP_V3.input,
  apply: SHOP_V3.secondaryInline,
  h2: SHOP_V3.h2,
  soonList: SHOP_V3.grid,
  bar: "sticky bottom-0 -mx-5 flex flex-col gap-2 border-t border-line bg-paper px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:-mx-8 sm:px-8",
  total: `text-3xl ${SHOP_V3.price}`,
};

// Выбор варианта и допов + кнопка «Оплатить (демо)». Повторное нажатие заблокировано, сервер тоже не плодит дубли.
export function CheckoutForm({
  token,
  plans,
  extras,
  soon = [],
  recordHref,
  returnHref,
  voice = false,
  v2,
  initialPlan,
  initialCommunity,
  promo,
  editions,
  rod = null,
  centerPrint = null,
  recheck = false,
  refundNote = false,
  v3 = false,
}: {
  /** Д3c: флаг design_v3 — вид v3; поля, кнопки и поток оплаты те же */
  v3?: boolean;
  token: string;
  /** Ф2: тариф, выбранный на экране «Тариф и покупки» (/checkout/<токен>?plan=…); нет или не продаётся — по умолчанию */
  initialPlan?: string;
  /** Л3 (#1185): книга по ссылке-приглашению центра — код общины центра подставлен заранее (сервер при оплате сверит его сам) */
  initialCommunity?: { ref: string; code: string; title: string };
  plans: Plan[];
  extras: ExtraOption[];
  soon?: SoonExtra[];
  /** #488: оплату начали из интервью — после оплаты кнопка «Продолжить запись» (по жесту: iPhone озвучит вопрос) */
  recordHref?: string;
  /** В3a (флаг book_editions): доплата со строки апгрейда на хабе — после оплаты назад на хаб (/f/<токен>), а не в «Покупки» */
  returnHref?: string;
  /** #556: флаг question_voice — нажатие «Продолжить запись» разблокирует звук первого вопроса */
  voice?: boolean;
  /**
   * S1а (флаг payments_v2): прайс и сколько книг семья уже оплатила — итог со скидками считает тот же quote(), что сервер
   * (сервер всё равно пересчитывает сам); подарок — строкой без галочки; поле «Код общины».
   */
  v2?: { priceBook: PriceBook; paidBooks: number; owned?: string[]; ownedBooks?: OwnedBook[]; gift?: { title: string; note: string } };
  /**
   * Л1f (флаг promo_v1): свёрнутая строка «Есть промокод?». initial — код из ?promo= или ссылки /checkout/promo/<код>
   * (подставляется и проверяется сервером при открытии); giftHref — экран «Активировать подарок».
   */
  promo?: { initial?: string; giftHref: string };
  /**
   * В1d (флаг book_editions): вместо трёх цифровых тарифов — карточки версий книги (главы, время записи, страницы, что входит).
   * Тарифы те же (digital-1…3 → short / standard / full), итог — версия или апгрейд по разнице цен (тот же quote, что сервер).
   * Нет — экран как сейчас.
   */
  editions?: { cards: EditionCard[] };
  /** Р6б (флаг rod_discount): скидка и зачёт Рода — в итог; сумма с экрана уходит с заказом. Нет — экран и запрос как раньше */
  rod?: RodView | null;
  /** А2 (флаг centers_v1): семья центра — печать со скидкой, без кода. Нет — экран как раньше */
  centerPrint?: CenterPrintOffer | null;
  /** П2 (#1762, флаг price_recheck): сумма с экрана уходит с заказом; цена изменилась — показываем новую и ждём согласия */
  recheck?: boolean;
  /** П2 (#1055, флаг refund_second_book): под скидкой второй книги — что будет при возврате первой */
  refundNote?: boolean;
}) {
  const c = v3 ? V3 : LEGACY;
  const { t, locale } = useT();
  const router = useRouter();
  const [planId, setPlanId] = useState(() => (editions ? editionStartPlan(editions.cards, plans, initialPlan) : null) ??
    (initialPlan && plans.some((p) => p.id === initialPlan) ? initialPlan : plans.some((p) => p.id === DEFAULT_PLAN_ID) ? DEFAULT_PLAN_ID : (plans[0]?.id ?? "")),
  );
  // Допы платные — по умолчанию не отмечены: итог = выбранная книга.
  const [chosen, setChosen] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [paidNow, setPaidNow] = useState(false);
  const [code, setCode] = useState(initialCommunity?.code ?? "");
  const [community, setCommunity] = useState<{ ref: string; code: string } | null>(initialCommunity ? { ref: initialCommunity.ref, code: initialCommunity.code } : null);
  const [codeMsg, setCodeMsg] = useState<string | null>(initialCommunity ? t("pay.community.prefilled", { title: initialCommunity.title, pct: COMMUNITY_PCT }) : null);
  const [codeBusy, setCodeBusy] = useState(false);
  // #1243: код общины набран до гидрации — в состояние (кнопка «Применить» включается по нему); как и в onChange, прежний принятый код сбрасывается
  const earlyCode = useEarlyFields((_, value) => {
    setCode(value);
    setCommunity(null);
    setCodeMsg(null);
  });
  // Л1f: промокод — итог с ним считает только сервер (клиент не знает правил кода)
  const [promoOpen, setPromoOpen] = useState(Boolean(promo?.initial));
  const [promoCode, setPromoCode] = useState(promo?.initial ?? "");
  const [promoState, setPromoState] = useState<PromoState | null>(null);
  const [promoMsg, setPromoMsg] = useState<string | null>(null);
  const [promoBusy, setPromoBusy] = useState(false);
  // какой код сейчас «включён» (применён или из ссылки) и для какой корзины он уже не подошёл — без повторных запросов
  const [promoActive, setPromoActive] = useState<string | null>(promo?.initial ?? null);
  const [promoFailedFor, setPromoFailedFor] = useState<string | null>(null);
  const [priceChange, setPriceChange] = useState<(PriceChange & { key: string }) | null>(null);
  // 2А (#1910): кому и куда отправить печатную книгу — до оплаты
  const [delivery, setDelivery] = useState(EMPTY_DELIVERY);
  const [badDelivery, setBadDelivery] = useState<DeliveryField[]>([]);
  const sending = useRef(false);
  // S1а: ключ идемпотентности заказа — один на открытие страницы (двойной тап и повтор запроса → тот же заказ)
  const idemKey = useRef<string | null>(null);
  const paidRef = useRef<HTMLElement>(null);
  // форма сменилась коротким блоком — показать его (кнопка «Оплатить» была внизу длинной страницы)
  useEffect(() => {
    if (paidNow) paidRef.current?.scrollIntoView({ block: "center" });
  }, [paidNow]);

  const plan = plans.find((p) => p.id === planId);
  // В1d: версия книги или апгрейд по тарифу (как на сервере, lib/payments/books.ts editionItemFor)
  const sku = plan ? ((editions && v2?.ownedBooks ? editionItemFor(plan.id, v2.ownedBooks) : null) ?? skuOfPlan(plan.id)) : undefined;
  const printed = Boolean(v2) && needsDelivery(sku);
  const q =
    v2 && sku
      ? // Т3: что куплено — по нему повышение тарифа считается доплатой, печать после цифры — зачётом, а не «второй книгой»
        // (уже купленная книга второй раз не продаётся — сервер вернёт ту покупку, строка «owned» без скидок)
        quote({
          items: [{ sku }],
          book: v2.priceBook,
          paidBooks: v2.ownedBooks ? v2.paidBooks : v2.owned?.includes(sku) ? 0 : v2.paidBooks,
          ...(v2.ownedBooks ? { owned: v2.ownedBooks } : {}),
          community: community ? { ref: community.ref, pct: COMMUNITY_PCT } : null,
          ...rodInputs(rod),
          centerPrint,
        })
      : null;
  // Л1f: промокод взял позицию — итог из расчёта сервера (тот же quote, с правилами кода)
  const promoNow = promoState && promoState.plan === planId && promoState.community === (community?.code ?? null) ? promoState : null;
  const promoApplied = promoNow?.applied ? promoNow : null;
  // П2: новая цена от сервера — пока выбор тот же; другой тариф или код считаются заново
  const changeKey = `${planId}|${community?.code ?? ""}|${promoActive ?? ""}`;
  const change = priceChange?.key === changeKey ? priceChange : null;
  const quoted = promoApplied ? promoApplied.amountKzt : q ? q.amountKzt : (plan?.priceKzt ?? 0) + extras.filter((e) => chosen.includes(e.id)).reduce((s, e) => s + e.priceKzt, 0);
  const total = change ? change.nowKzt : quoted;
  const discount = !promoApplied && q?.lines[0]?.discountKzt ? q.lines[0] : null;
  // Т3: зачёт (повышение тарифа / печать после цифры) — отдельной строкой, код общины на остаток — своей
  const credit = discount?.creditKzt ?? 0;
  const rodCredit = discount?.rodCreditKzt ?? 0;
  const restDiscount = discount ? discount.discountKzt - credit - rodCredit : 0;
  const creditLabel = discount?.rule === "upgrade" ? t("pay.credit.upgrade") : t("pay.credit.digital");

  async function applyCode() {
    if (!plan || codeBusy) return;
    const value = code.trim();
    if (!value) {
      setCommunity(null);
      setCodeMsg(null);
      return;
    }
    setCodeBusy(true);
    setCodeMsg(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "content-type": "application/json", "x-family-token": token },
        body: JSON.stringify({ plan: plan.id, code: value, preview: true }),
      });
      const data = (await res.json().catch(() => ({}))) as { preview?: { community: string | null }; message?: string };
      if (!res.ok || !data.preview?.community) {
        setCommunity(null);
        setCodeMsg(data.message ?? t("pay.community.bad"));
      } else {
        setCommunity({ ref: data.preview.community, code: value });
        setCodeMsg(t("pay.community.ok", { pct: COMMUNITY_PCT }));
      }
    } catch {
      setCodeMsg(t("pay.err.server"));
    } finally {
      setCodeBusy(false);
    }
  }

  /** Расчёт с промокодом на сервере: состояние строки или текст ошибки. */
  async function fetchPromo(value: string, forPlan: string, communityCode: string | null): Promise<{ state: PromoState } | { message: string }> {
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "content-type": "application/json", "x-family-token": token },
        body: JSON.stringify({ plan: forPlan, promo: value, preview: true, ...(communityCode ? { code: communityCode } : {}) }),
      });
      const data = (await res.json().catch(() => ({}))) as { preview?: { amountKzt: number; promo: PromoView | null }; message?: string };
      const pv = data.preview?.promo;
      if (!res.ok || !pv) return { message: data.message ?? t("api.promo.notValid") };
      return { state: { ...pv, input: value, plan: forPlan, community: communityCode, amountKzt: data.preview!.amountKzt } };
    } catch {
      return { message: t("pay.err.server") };
    }
  }

  const showPromo = (r: { state: PromoState } | { message: string }, key: string) => {
    if ("state" in r) {
      setPromoState(r.state);
      setPromoMsg(null);
      setPromoFailedFor(null);
    } else {
      setPromoState(null);
      setPromoMsg(r.message);
      setPromoFailedFor(key);
    }
  };

  async function applyPromo(value: string, forPlan: string) {
    if (!forPlan || promoBusy) return;
    const v = value.trim();
    if (!v) {
      setPromoState(null);
      setPromoMsg(null);
      return;
    }
    setPromoBusy(true);
    setPromoMsg(null);
    setPromoActive(v);
    showPromo(await fetchPromo(v, forPlan, community?.code ?? null), `${v}|${forPlan}|${community?.code ?? ""}`);
    setPromoBusy(false);
  }

  // код из ссылки — проверить при открытии; другой тариф или код общины — пересчитать на сервере
  const promoInput = promoActive;
  const communityCode = community?.code ?? null;
  const promoKey = `${promoInput ?? ""}|${planId}|${communityCode ?? ""}`;
  const promoStale = Boolean(
    promo && promoInput && planId && !promoBusy && promoFailedFor !== promoKey && !(promoState && promoState.input === promoInput && promoState.plan === planId && promoState.community === communityCode),
  );
  useEffect(() => {
    if (!promoStale || !promoInput) return;
    let alive = true;
    void fetchPromo(promoInput, planId, communityCode).then((r) => {
      if (alive) showPromo(r, promoKey);
    });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [promoStale, promoKey]);

  async function pay() {
    if (sending.current || !plan) return;
    const to = printed ? checkDelivery(delivery) : null;
    setBadDelivery(to?.bad ?? []);
    if (to?.bad.length) {
      setError(t("api.pay.needDelivery"));
      focusDelivery(to.bad);
      return;
    }
    sending.current = true;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "content-type": "application/json", "x-family-token": token },
        body: JSON.stringify(
          v2
            ? {
                plan: plan.id,
                extras: chosen,
                idempotencyKey: (idemKey.current ??= crypto.randomUUID()),
                ...(community ? { code: community.code } : {}),
                ...(promoState?.applied && promoState.plan === plan.id ? { promo: promoState.input } : {}),
                ...(recordHref ? { from: "record" } : {}),
                ...(to ? { delivery: to.value } : {}),
                ...expects(rod || recheck, total),
              }
            : { plan: plan.id, extras: chosen },
        ),
      });
      const data = (await res.json().catch(() => ({}))) as { orderId?: string; message?: string; redirectUrl?: string | null };
      const changed = priceChangeOf(res.status, data);
      if (changed) {
        // П2: оплаты не было — показать новую цену; строки скидок и промокод пересчитать, новая попытка — новый заказ
        setPriceChange({ ...changed, key: changeKey });
        if (promoState) setPromoState(null);
        idemKey.current = null;
        router.refresh();
        sending.current = false;
        setBusy(false);
        return;
      }
      if (!res.ok || !data.orderId) throw new Error(data.message ?? t("pay.err.order"));
      if (data.redirectUrl) {
        // S1а: страница оплаты провайдера (демо в режиме redirect) — туда и обратно
        window.location.assign(data.redirectUrl);
        return;
      }
      if (recordHref) {
        setPaidNow(true);
        setBusy(false);
        return;
      }
      if (returnHref) {
        router.push(returnHref);
        return;
      }
      router.push(`/extras/${token}?paid=1`);
    } catch (e) {
      setError(e instanceof Error ? e.message : t("pay.err.order"));
      if (rod) {
        // Р6б: скидку или зачёт могли занять в другой вкладке — показать новую цену, а новая попытка — новый заказ
        idemKey.current = null;
        router.refresh();
      }
      sending.current = false;
      setBusy(false);
    }
  }

  if (paidNow && recordHref) {
    return (
      <section ref={paidRef} className={c.paid} aria-labelledby="paid-title" role="status">
        <h2 id="paid-title" className={c.paidTitle}>
          {t("pay.thanks")}
        </h2>
        <p className="text-ink-soft">{t("pay.thanks.note")}</p>
        <ContinueRecording
          href={recordHref}
          voice={voice}
          className={c.primary}
        />
        <Link href={`/extras/${token}?paid=1`} className={c.secondary}>
          {v2 ? t("pay.toExtras") : t("pay.toExtrasOld")}
        </Link>
      </section>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {GROUPS.map((g) => {
        const list = plans.filter((p) => p.product === g.product);
        const choose = (id: string) => {
          setPlanId(id);
          idemKey.current = null;
        };
        return (
          <fieldset key={g.product} className="flex flex-col gap-3">
            <legend className={c.legend}>
              {phrase(locale, g.title)} <span className={c.legendKo} lang="ko">{g.titleKo}</span>
            </legend>
            {editions && g.product === "digital" ? (
              <EditionCompare mode="radio" v3={v3} cards={editions.cards} selected={planId} onSelect={choose} />
            ) : v3 ? (
              <PlanCardsV3 product={g.product} plans={list} planId={planId} onChoose={choose} />
            ) : (
              list.map((p) => {
                const active = p.id === planId;
                return (
                  <label
                    key={p.id}
                    className={`press flex min-h-14 cursor-pointer items-start gap-3 rounded-card border p-4 ${
                      active ? "border-seal bg-paper-deep" : "border-line bg-paper"
                    }`}
                  >
                    <input type="radio" name="plan" value={p.id} checked={active} onChange={() => choose(p.id)} className="mt-1 size-5 accent-seal" />
                    <span className="flex flex-1 flex-col gap-1">
                      <span className="flex items-baseline justify-between gap-3">
                        <span className="font-semibold">{phrase(locale, p.title)}</span>
                        <span className="font-serif text-xl whitespace-nowrap">{formatKzt(p.priceKzt)}</span>
                      </span>
                      <span className="text-sm text-muted" lang="ko">
                        {p.titleKo}
                      </span>
                      <span className="text-sm text-ink-soft">{phrase(locale, p.note)}</span>
                    </span>
                  </label>
                );
              })
            )}
          </fieldset>
        );
      })}

      {printed && <DeliveryFields value={delivery} onChange={setDelivery} bad={badDelivery} v3={v3} />}

      {extras.length > 0 && (
        <fieldset className="flex flex-col gap-3">
          <legend className={c.legend}>{t("pay.extras")}</legend>
          {extras.map((e) => (
            <label key={e.id} className={c.extra}>
              <input
                type="checkbox"
                checked={chosen.includes(e.id)}
                onChange={(ev) => setChosen((c) => (ev.target.checked ? [...c, e.id] : c.filter((x) => x !== e.id)))}
                className={c.checkbox}
              />
              <span className="flex flex-1 flex-col gap-1">
                <span className="flex items-baseline justify-between gap-3">
                  <span className="font-semibold">{phrase(locale, e.title)}</span>
                  <span className="whitespace-nowrap text-jade">{e.priceKzt > 0 ? formatKzt(e.priceKzt) : t("pay.free")}</span>
                </span>
                <span className="text-sm text-muted" lang="ko">
                  {e.titleKo}
                </span>
                <span className="text-sm text-ink-soft">{phrase(locale, e.note)}</span>
              </span>
            </label>
          ))}
        </fieldset>
      )}

      {v2?.gift && (
        <section className={c.item} aria-label={t("pay.giftAria")}>
          <span className="flex items-baseline justify-between gap-3">
            <span className="font-semibold">{v2.gift.title}</span>
            <span className="whitespace-nowrap text-jade">{t("pay.free")}</span>
          </span>
          <span className="text-sm text-ink-soft">{v2.gift.note}</span>
        </section>
      )}

      {v2 && (
        <div className="flex flex-col gap-2">
          <label id="code-title" htmlFor="community-code" className={c.codeLabel}>
            {t("pay.community.label")} <span className="text-sm font-normal text-muted">{t("pay.community.ifAny")}</span>
          </label>
          <div className="flex gap-2">
            <input
              id="community-code"
              ref={earlyCode}
              type="text"
              autoComplete="off"
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                if (community) setCommunity(null);
                setCodeMsg(null);
                idemKey.current = null;
              }}
              className={c.input}
            />
            <button type="button" onClick={() => void applyCode()} disabled={codeBusy || !code.trim()} className={c.apply}>
              {codeBusy ? t("pay.checking") : t("pay.apply")}
            </button>
          </div>
          {codeMsg && (
            <p role="status" className={community ? "text-sm text-jade" : "text-sm text-danger"}>
              {codeMsg}
            </p>
          )}
        </div>
      )}

      {v2 && promo && (
        <PromoRow
          c={c}
          open={promoOpen}
          onOpen={() => setPromoOpen(true)}
          code={promoCode}
          onCode={(v) => {
            setPromoCode(v);
            setPromoState(null);
            setPromoMsg(null);
            setPromoActive(null);
            idemKey.current = null;
          }}
          busy={promoBusy}
          onApply={() => planId && void applyPromo(promoCode, planId)}
          state={promoNow}
          message={promoMsg}
          giftHref={promo.giftHref}
        />
      )}

      {soon.length > 0 && (
        <section aria-labelledby="soon-title" className="flex flex-col gap-3">
          <h2 id="soon-title" className={c.h2}>
            {t("pay.soon")} <span className="text-base text-muted" lang="ko">곧 출시</span>
          </h2>
          <ul className={c.soonList}>
            {soon.map((s) => (
              <li key={s.id} className={c.item}>
                <span className="flex items-baseline justify-between gap-3">
                  <span className="font-semibold">{phrase(locale, s.title)}</span>
                  <span className="whitespace-nowrap text-ink-soft">
                    {formatKzt(s.priceKzt)}
                    {phrase(locale, s.per) ?? ""}
                    {s.alt ? ` · ${formatKzt(s.alt.priceKzt)}${phrase(locale, s.alt.per)}` : ""}
                  </span>
                </span>
                <span className="text-sm text-muted" lang="ko">
                  {s.titleKo}
                </span>
                <span className="text-sm text-ink-soft">{phrase(locale, s.note)}</span>
                <span className="self-start rounded-button bg-paper-deep px-3 py-1 text-sm text-muted">{t("pay.soon.badge")}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className={c.bar}>
        {credit > 0 && (
          <p className="flex items-baseline justify-between text-sm">
            <span className="text-ink-soft">{creditLabel}</span>
            <span className="text-jade">−{formatKzt(credit)}</span>
          </p>
        )}
        {discount && restDiscount > 0 && (
          <p className="flex items-baseline justify-between text-sm">
            <span className="text-ink-soft">{discount.rule === "second_book" ? t("pay.secondBook") : discount.rule === "rod" ? t("pay.rod.book") : isCenterPrintRule(discount.rule) || discount.centerPrint ? t("pay.centerPrint") : t("pay.community.label")}</span>
            <span className="text-jade">−{formatKzt(restDiscount)}</span>
          </p>
        )}
        {refundNote && discount?.rule === "second_book" && restDiscount > 0 && (
          <p className="text-sm text-ink-soft" data-testid="second-book-refund">
            {t("pay.secondBook.refund")}
          </p>
        )}
        {rodCredit > 0 && (
          <p className="flex items-baseline justify-between text-sm" data-testid="rod-credit-line">
            <span className="text-ink-soft">{t("pay.rod.credit")}</span>
            <span className="text-jade">−{formatKzt(rodCredit)}</span>
          </p>
        )}
        {promoApplied && promoApplied.discountKzt > 0 && (
          <p className="flex items-baseline justify-between text-sm" data-testid="promo-line">
            <span className="text-ink-soft">{t("pay.promo.line", { label: promoApplied.label })}</span>
            <span className="text-jade">−{formatKzt(promoApplied.discountKzt)}</span>
          </p>
        )}
        {change && <PriceChanged change={change} t={t} v3={v3} />}
        <p className="flex items-baseline justify-between">
          <span className="text-ink-soft">{t("pay.total")}</span>
          <span className={c.total} data-testid="checkout-total">{formatKzt(total)}</span>
        </p>
        <button data-testid="checkout-pay"
          type="button"
          onClick={pay}
          disabled={busy || !plan || (change !== null && promoStale)}
          className={c.primary}
        >
          {busy ? t("pay.processing") : change ? t("pay.price.pay", { price: formatKzt(change.nowKzt) }) : t("pay.payDemo")}
        </button>
        <p className="text-center text-sm text-muted">{t("pay.demoShort")}</p>
        {error && (
          <p role="alert" className="text-center text-danger">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}

/**
 * В1d: с какого тарифа открыть оплату в режиме версий. Тариф из ссылки — если его можно выбрать (версия не ниже текущей или
 * печать); иначе рекомендуемая версия (Стандарт), если её можно выбрать, затем первая доступная, затем печать.
 */
function editionStartPlan(cards: EditionCard[], plans: Plan[], initial?: string): string | null {
  const open = cards.filter((c) => selectable(c) && plans.some((p) => p.id === c.planId)).map((c) => c.planId);
  const isEdition = (id: string) => cards.some((c) => c.planId === id);
  if (initial && plans.some((p) => p.id === initial) && (!isEdition(initial) || open.includes(initial))) return initial;
  if (open.includes(EDITION_PLAN[RECOMMENDED])) return EDITION_PLAN[RECOMMENDED];
  return open[0] ?? plans.find((p) => p.product === "print")?.id ?? null;
}

type PromoState = PromoView & { input: string; plan: string; community: string | null; amountKzt: number };

/**
 * Д3c (флаг design_v3): тарифы карточками, как на /pricing v3: цифра — тремя в ряд, печать — фото книги и строки.
 * Выбранная карточка тёмная. Те же радиокнопки в том же порядке.
 */
function PlanCardsV3({ product, plans, planId, onChoose }: { product: Plan["product"]; plans: Plan[]; planId: string; onChoose: (id: string) => void }) {
  const { locale } = useT();
  const radio = (p: Plan) => (
    <input type="radio" name="plan" value={p.id} checked={p.id === planId} onChange={() => onChoose(p.id)} className={SHOP_V3.radio(p.id === planId)} />
  );
  if (product === "digital") {
    return (
      <div className="grid gap-4 md:grid-cols-3">
        {plans.map((p) => {
          const active = p.id === planId;
          return (
            <label key={p.id} className={`${SHOP_V3.choice(active)} flex-col gap-3 p-6`}>
              <span className="flex items-center justify-between gap-3">
                <span className="font-display text-3xl font-bold">{phrase(locale, p.title)}</span>
                {radio(p)}
              </span>
              <span className={`text-4xl ${SHOP_V3.price}`}>{formatKzt(p.priceKzt)}</span>
              <span className={`grow text-base ${SHOP_V3.choiceSoft(active)}`}>{phrase(locale, p.note)}</span>
              <span className={`text-sm ${SHOP_V3.choiceSoft(active)}`} lang="ko">
                {p.titleKo}
              </span>
            </label>
          );
        })}
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-4 md:flex-row md:gap-6">
      <div className="relative hidden min-h-72 flex-1 overflow-hidden rounded-card-v3 bg-linen md:block">
        <Image src="/brand/book-copper.jpg" alt="" fill sizes="26rem" className="object-cover object-top" />
      </div>
      <div className="flex flex-1 flex-col justify-center gap-3">
        {plans.map((p) => {
          const active = p.id === planId;
          return (
            <label key={p.id} className={`${SHOP_V3.choice(active)} items-start gap-3 p-5`}>
              {radio(p)}
              <span className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <span className="font-display text-2xl font-bold">{phrase(locale, p.title)}</span>
                  <span className={`text-3xl ${SHOP_V3.price}`}>{formatKzt(p.priceKzt)}</span>
                </span>
                <span className={`text-base ${SHOP_V3.choiceSoft(active)}`}>{phrase(locale, p.note)}</span>
                <span className={`text-sm ${SHOP_V3.choiceSoft(active)}`} lang="ko">
                  {p.titleKo}
                </span>
              </span>
            </label>
          );
        })}
      </div>
    </div>
  );
}
