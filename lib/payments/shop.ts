// Ф2 (флаг payments_v2): экран «Тариф и покупки» с книги — что у книги уже есть и что можно докупить, одним списком:
// тариф и повышение тарифа, печать с зачётом уплаченного за цифру, языки книги, «Сказка» (закрыта — сколько осталось).
// Цены — из каталога (PriceBook) и того же quote(), что считает сервер; здесь только подписи и состояния строк.
// Чистый модуль без сервера: его читают страница /checkout/<токен>/plan и тесты.
import type { OwnedBook } from "./books";
import { bookRelation, editionItemFor, isDigitalSku, isPrintSku } from "./books";
import { skuOfPlan, type PriceBook } from "./catalog";
import type { AddLangOffer } from "./langs";
import { formatKzt, type Plan } from "./plans";
import { isCenterPrintRule, quote, type CenterPrintOffer } from "./pricing";
import { rodInputs, type RodView } from "./rod/view";
import type { Locale } from "@/lib/i18n/locales";
import { phrase } from "@/lib/i18n/phrases";
import { makeT, makeTp, type T } from "@/lib/i18n/translate";

export type ShopState = "owned" | "buy" | "closed";

export interface ShopRow {
  id: string;
  title: string;
  note: string | null;
  state: ShopState;
  /** Подпись кнопки — тёплым языком, с ценой */
  cta: string | null;
  /** Куда ведёт кнопка (оплата — /checkout/<токен>?plan=…); null — действие на месте (покупка сказки) или кнопки нет */
  href: string | null;
  /** К оплате после зачёта и скидок */
  priceKzt: number | null;
  /** Зачтено уже уплаченное (повышение тарифа, печать после цифры) */
  creditKzt: number;
}

export interface TariffInput {
  token: string;
  plans: readonly Plan[];
  book: PriceBook;
  owned: readonly OwnedBook[];
  /** Сколько разных книг плательщика уже оплачено — для «вторая книга −20 %» (как на экране оплаты) */
  paidBooks: number;
  /** Р6б (флаг rod_discount): скидка и зачёт Рода; нет — цены как раньше */
  rod?: RodView | null;
  /** А2 (флаг centers_v1): семья центра — печать со скидкой; нет — цены как раньше */
  centerPrint?: CenterPrintOffer | null;
}

/** Р6б: цена строки уже с зачётом Рода — сказать, сколько он взял. */
export const withRodCredit = (t: T, note: string, kzt: number): string => (kzt > 0 ? `${note.replace(/\.$/, "")} · ${t("pay.rod.rowCredit", { credit: formatKzt(kzt) })}` : note);

const checkoutHref = (token: string, planId: string) => `/checkout/${encodeURIComponent(token)}?plan=${encodeURIComponent(planId)}`;

/** Цена строки тем же расчётом, что экран оплаты и сервер (зачёт, «вторая книга»). */
function priced(i: TariffInput, sku: string): { total: number; credit: number; rule: string | null; rodCredit: number; byCenter: boolean } {
  const q = quote({ items: [{ sku }], book: i.book, paidBooks: i.paidBooks, owned: i.owned, ...rodInputs(i.rod), centerPrint: i.centerPrint });
  const line = q.lines[0]!;
  return { total: line.totalKzt, credit: line.creditKzt ?? 0, rule: line.rule, rodCredit: line.rodCreditKzt ?? 0, byCenter: isCenterPrintRule(line.rule) || Boolean(line.centerPrint) };
}

/**
 * Х3 (#1503, флаг book_editions): карточки версий — «к оплате» тем же quote(), что итог оплаты: товар версии или апгрейда
 * (editionItemFor, как сервер), «вторая книга −20 %», зачёт уплаченного. Без этого карточка показала бы цену каталога, а
 * итог — со скидкой. Карточки, которые нельзя выбрать (своя, ниже, после печати, «скоро»), — как есть.
 */
export function pricedEditionCards<C extends { planId: string; state: string; payKzt: number }>(cards: readonly C[], i: Pick<TariffInput, "book" | "owned" | "paidBooks" | "rod"> & { community?: { ref: string; pct: number } | null }): C[] {
  return cards.map((c) => {
    if (c.state !== "buy" && c.state !== "upgrade") return c;
    const sku = editionItemFor(c.planId, i.owned);
    if (!sku) return c;
    const line = quote({ items: [{ sku }], book: i.book, paidBooks: i.paidBooks, owned: i.owned, community: i.community ?? null, ...rodInputs(i.rod) }).lines[0];
    return line ? { ...c, payKzt: line.totalKzt, secondBook: line.rule === "second_book", ...(i.community && line.rule === `community:${i.community.ref}` ? { communityPct: i.community.pct } : {}), ...(line.rule === "rod" && i.rod?.rod ? { rodPct: i.rod.rod.pct } : {}) } : c;
  });
}

/** Цифровая книга: ваш тариф, повышение с доплатой или выбор тарифа. Печать уже есть — цифровая версия входит в неё. */
export function digitalRows(i: TariffInput, locale: Locale = "ru"): ShopRow[] {
  const t = makeT(locale);
  const q = (title: string) => t("shop.quoted", { title: phrase(locale, title) });
  const digital = i.plans.filter((p) => p.product === "digital");
  const print = i.owned.find((b) => isPrintSku(b.sku) && b.book === null);
  if (print) {
    return [{ id: "digital", title: t("plan.digital"), note: t("shop.digital.inPrint"), state: "owned", cta: null, href: null, priceKzt: null, creditKzt: 0 }];
  }
  return digital.flatMap((p): ShopRow[] => {
    const sku = skuOfPlan(p.id);
    if (!sku) return [];
    const rel = bookRelation(i.owned, sku);
    if (rel.kind === "owned") {
      // ниже купленного тарифа не предлагаем; купленный — «ваш тариф»
      return rel.sku === sku ? [{ id: p.id, title: q(p.title), note: t("shop.yourPlan"), state: "owned", cta: null, href: null, priceKzt: null, creditKzt: 0 }] : [];
    }
    const { total, credit, rule } = priced(i, sku);
    if (rel.kind === "upgrade") {
      return [
        {
          id: p.id,
          title: q(p.title),
          note: t("shop.upgrade.note", { note: phrase(locale, p.note) }),
          state: "buy",
          cta: t("shop.upgrade.cta", { title: phrase(locale, p.title), price: formatKzt(total) }),
          href: checkoutHref(i.token, p.id),
          priceKzt: total,
          creditKzt: credit,
        },
      ];
    }
    const second = rule === "second_book" ? t("shop.secondBook") : rule === "rod" ? t("pay.rod.rowBook") : "";
    return [{ id: p.id, title: q(p.title), note: phrase(locale, p.note), state: "buy", cta: t("shop.choose.cta", { title: phrase(locale, p.title), price: formatKzt(total), second }), href: checkoutHref(i.token, p.id), priceKzt: total, creditKzt: credit }];
  });
}

/** Печатная книга: заказ с зачётом уплаченного за цифру; уже заказана — «заказана». */
export function printRows(i: TariffInput, locale: Locale = "ru"): ShopRow[] {
  const t = makeT(locale);
  const q = (title: string) => t("shop.quoted", { title: phrase(locale, title) });
  return i.plans
    .filter((p) => p.product === "print")
    .flatMap((p): ShopRow[] => {
      const sku = skuOfPlan(p.id);
      if (!sku) return [];
      const rel = bookRelation(i.owned, sku);
      if (rel.kind === "owned") {
        return isPrintSku(rel.sku) && rel.sku === sku ? [{ id: p.id, title: q(p.title), note: t("shop.print.ordered"), state: "owned", cta: null, href: null, priceKzt: null, creditKzt: 0 }] : [];
      }
      const { total, credit, rodCredit, byCenter } = priced(i, sku);
      const base = credit > 0 ? t("shop.print.credit", { note: phrase(locale, p.note), credit: formatKzt(credit) }) : phrase(locale, p.note);
      const note = withRodCredit(t, base, rodCredit) + (byCenter ? t("shop.print.center", { pct: i.centerPrint!.pct }) : "");
      return [{ id: p.id, title: q(p.title), note, state: "buy", cta: t("shop.print.cta", { title: phrase(locale, p.title), price: formatKzt(total) }), href: checkoutHref(i.token, p.id), priceKzt: total, creditKzt: credit }];
    });
}

/** Есть ли у книги цифровая или печатная книга — для подписи «Ваша книга». */
export function hasBook(owned: readonly OwnedBook[]): boolean {
  return owned.some((b) => b.book === null && (isDigitalSku(b.sku) || isPrintSku(b.sku)));
}

export interface LangsInput {
  token: string;
  /** Языки книги сейчас (RU первым) — названия для «в книге» */
  current: readonly string[];
  /** Докупить можно (после первой главы язык не меняют — только добавляют) */
  locked: boolean;
  /** rodCreditKzt — сколько из цены уже взял зачёт Рода (Р6б) */
  offers: readonly (AddLangOffer & { rodCreditKzt?: number })[];
}

/** Языки: что уже в книге и что можно добавить. До первой главы язык меняют на странице книги бесплатно. */
export function langRows(i: LangsInput, locale: Locale = "ru"): ShopRow[] {
  const t = makeT(locale);
  const have: ShopRow = { id: "langs-current", title: i.current.map((l) => phrase(locale, l)).join(", "), note: t("shop.langs.current"), state: "owned", cta: null, href: null, priceKzt: null, creditKzt: 0 };
  if (!i.locked) {
    return [have, { id: "langs-change", title: t("shop.langs.change"), note: t("shop.langs.changeNote"), state: "buy", cta: t("shop.langs.changeCta"), href: `/f/${encodeURIComponent(i.token)}#book-langs`, priceKzt: null, creditKzt: 0 }];
  }
  return [
    have,
    ...i.offers.map(
      (o): ShopRow => ({
        id: `lang-${o.lang}`,
        title: phrase(locale, o.label),
        note: withRodCredit(t, t("shop.langs.addNote"), o.rodCreditKzt ?? 0),
        state: "buy",
        cta: `${phrase(locale, o.label)} · ${formatKzt(o.priceKzt)}`,
        href: `/checkout/${encodeURIComponent(i.token)}/lang?add=${o.lang}`,
        priceKzt: o.priceKzt,
        creditKzt: 0,
      }),
    ),
  ];
}


export interface TaleInput {
  token: string;
  priceKzt: number;
  /** Р6б: сколько из цены уже взял зачёт Рода */
  rodCreditKzt?: number;
  /** Сказка оформлена (куплена или подарена) */
  open: boolean;
  threshold: { stories: number; needStories: number; sections: number; needSections: number; open: boolean } | null;
}

/** «Сказка»: оформлена — открыть; порог пройден — оформить; закрыта — «откроется после N историй, осталось K». */
export function taleRow(i: TaleInput, locale: Locale = "ru"): ShopRow {
  const tr = makeT(locale);
  const tp = makeTp(locale);
  const base = { id: "tale2", title: tr("shop.tale"), creditKzt: 0 };
  if (i.open) return { ...base, note: tr("shop.tale.open"), state: "owned", cta: tr("shop.tale.openCta"), href: `/extras/${encodeURIComponent(i.token)}/tale2`, priceKzt: null };
  const t = i.threshold;
  if (t && !t.open) {
    const left = Math.max(0, t.needStories - t.stories);
    const note =
      left > 0
        ? tr("shop.tale.afterStories", { stories: tp("shop.tale.stories", t.needStories), left })
        : tr("shop.tale.afterSections", { sections: tp("shop.tale.sections", t.needSections), now: t.sections });
    return { ...base, note, state: "closed", cta: null, href: null, priceKzt: i.priceKzt };
  }
  return { ...base, note: withRodCredit(tr, tr("shop.tale.note"), i.rodCreditKzt ?? 0), state: "buy", cta: tr("shop.tale.cta", { price: formatKzt(i.priceKzt) }), href: null, priceKzt: i.priceKzt };
}
