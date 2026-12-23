// А4 (флаг audiobook_v1, решения Данила 18–19.12, #1518): продажа допа «Аудиокнига» — чистые правила без сервера и базы.
// Их читают сервис оплаты (service.createOrder: «уже есть», «сначала основной язык», «переозвучка — после первичной»),
// сборка для сервера (audiobook-server.ts) и экраны «Тариф и покупки» / «Дополнения».
//
//   extra.audiobook        — обе дорожки (B «Голос рассказчика», A «Книга вслух») на основном языке книги; meta.lang строки —
//                            основной язык на момент покупки; право — extra.audiobook.
//   extra.audiobook.lang   — дорожка A на следующем языке книги (meta.lang); право — extra.audiobook.lang.<код>.
//   extra.audiobook.redo   — переозвучка дорожки A на языке (meta.lang); право — extra.audiobook.redo.<код> (на каждый заказ своё).
// Коды языков — языки книги семьи из реестра (lib/i18n/languages, слой book), список не зашит.
import type { Locale } from "@/lib/i18n/locales";
import { hasVoice, isLangCode, language } from "@/lib/i18n/languages";
import { hasOwn, makeT, type Key } from "@/lib/i18n/translate";
import { formatKzt } from "./plans";
import type { ShopRow } from "./shop";
import { withRodCredit } from "./shop";

export const AUDIOBOOK_SKU = "extra.audiobook";
export const AUDIOBOOK_LANG_SKU = "extra.audiobook.lang";
export const AUDIOBOOK_REDO_SKU = "extra.audiobook.redo";

/** Что покупают: основной язык (обе дорожки), дорожку A на следующем языке, переозвучку A на языке. */
export const AUDIOBOOK_KINDS = ["base", "lang", "redo"] as const;
export type AudiobookKind = (typeof AUDIOBOOK_KINDS)[number];

/** Дорожка: A — «Книга вслух» (диктор), B — «Голос рассказчика» (живые записи). */
export type AudiobookTrack = "A" | "B";

const SKU_OF: Readonly<Record<AudiobookKind, string>> = { base: AUDIOBOOK_SKU, lang: AUDIOBOOK_LANG_SKU, redo: AUDIOBOOK_REDO_SKU };

export const isAudiobookKind = (x: unknown): x is AudiobookKind => typeof x === "string" && (AUDIOBOOK_KINDS as readonly string[]).includes(x);
export const isAudiobookSku = (sku: string): boolean => sku === AUDIOBOOK_SKU || sku.startsWith(`${AUDIOBOOK_SKU}.`);

/** Позиция корзины: SKU и язык (meta.lang — у всех трёх: у основного — основной язык книги). */
export function audiobookItem(kind: AudiobookKind, lang: string): { sku: string; meta: { lang: string } } {
  return { sku: SKU_OF[kind], meta: { lang } };
}

/** Код языка в meta.lang: две строчные латинские буквы (как у extra.lang). */
export const isLangCodeShape = (x: unknown): x is string => typeof x === "string" && /^[a-z]{2}$/.test(x);

interface EntLike {
  sku: string;
  order_id: string | null;
  revoked_at: string | null;
  ends_at: string | null;
}
interface OrderLike {
  id: string;
  items: readonly { sku: string; meta?: Record<string, string> }[];
}

/**
 * П1 (#1598): что возвращает заказ аудиокниги — по позициям заказа: язык (meta.lang) и дорожки.
 *   extra.audiobook        — обе дорожки основного языка (lang null — позиция без языка: все языки семьи, как до П1);
 *   extra.audiobook.lang   — дорожка A этого языка;
 *   extra.audiobook.redo   — переозвучка дорожки A этого языка.
 */
export interface AudiobookRefundScope {
  kind: AudiobookKind;
  lang: string | null;
  tracks: readonly AudiobookTrack[];
}

export function audiobookRefundScopes(items: readonly { sku: string; meta?: Record<string, string> | null }[]): AudiobookRefundScope[] {
  const out: AudiobookRefundScope[] = [];
  for (const l of items) {
    const lang = isLangCodeShape(l.meta?.lang) ? l.meta!.lang : null;
    if (l.sku === AUDIOBOOK_SKU) out.push({ kind: "base", lang, tracks: ["A", "B"] });
    else if (l.sku === AUDIOBOOK_LANG_SKU) out.push({ kind: "lang", lang, tracks: ["A"] });
    else if (l.sku === AUDIOBOOK_REDO_SKU) out.push({ kind: "redo", lang, tracks: ["A"] });
  }
  return out;
}

/** Права аудиокниги семьи (только действующие: возврат снимает право). */
export interface AudiobookRights {
  /** Основной язык (куплено extra.audiobook): обе дорожки; null — аудиокниги нет */
  main: string | null;
  /** Заказ основной покупки (для «у вас уже есть») */
  mainOrderId: string | null;
  /** Языки дорожки A сверх основного: код → заказ */
  extra: Readonly<Record<string, string | null>>;
  /** Оплаченные переозвучки: язык и заказ (каждая — своя запись дорожки A) */
  redos: readonly { lang: string; orderId: string | null }[];
}

const active = (e: EntLike, at: Date) => !e.revoked_at && (!e.ends_at || new Date(e.ends_at) > at);

/**
 * Права аудиокниги по entitlements и заказам семьи. Основной язык — из строки заказа права (meta.lang); строки нет
 * (подарок оператора, перенос) — null у языка, но право есть: тогда основной язык решает вызывающий (первый язык книги).
 */
export function audiobookRightsOf(ents: readonly EntLike[], orders: readonly OrderLike[], at: Date, fallbackMain: string | null = null): AudiobookRights {
  const byId = new Map(orders.map((o) => [o.id, o]));
  const live = ents.filter((e) => active(e, at));
  const base = live.find((e) => e.sku === AUDIOBOOK_SKU);
  const line = base?.order_id ? byId.get(base.order_id)?.items.find((l) => l.sku === AUDIOBOOK_SKU) : undefined;
  const main = base ? (line?.meta?.lang ?? fallbackMain) : null;
  const extra: Record<string, string | null> = {};
  const redos: { lang: string; orderId: string | null }[] = [];
  for (const e of live) {
    if (e.sku.startsWith(`${AUDIOBOOK_LANG_SKU}.`)) {
      const lang = e.sku.slice(AUDIOBOOK_LANG_SKU.length + 1);
      if (lang !== main) extra[lang] = e.order_id;
    } else if (e.sku.startsWith(`${AUDIOBOOK_REDO_SKU}.`)) {
      redos.push({ lang: e.sku.slice(AUDIOBOOK_REDO_SKU.length + 1), orderId: e.order_id });
    }
  }
  return { main, mainOrderId: base?.order_id ?? null, extra, redos };
}

/** Языки дорожки A, на которые у семьи есть первичная озвучка (основной первым). */
export function narrationLangs(r: AudiobookRights): string[] {
  return r.main ? [r.main, ...Object.keys(r.extra).filter((l) => l !== r.main)] : Object.keys(r.extra);
}

/**
 * Можно ли продать позицию при этих правах. owned — уже куплено (вернуть прежний заказ: orderId); first — сначала основной
 * язык; redo_first — переозвучка только после первичной на этом языке; bad_lang — нет языка. null — продаём.
 * baseInCart — основной язык в той же корзине (тогда следующий язык можно сразу).
 */
export type AudiobookBlock =
  | { kind: "owned"; orderId: string | null }
  | { kind: "first" }
  | { kind: "redo_first" }
  | { kind: "bad_lang" };

export function audiobookBlock(r: AudiobookRights, item: { sku: string; meta?: Record<string, string> }, baseInCart = false): AudiobookBlock | null {
  const lang = item.meta?.lang;
  if (!isLangCodeShape(lang)) return { kind: "bad_lang" };
  if (item.sku === AUDIOBOOK_SKU) return r.main !== null ? { kind: "owned", orderId: r.mainOrderId } : null;
  if (item.sku === AUDIOBOOK_LANG_SKU) {
    if (r.main === null && !baseInCart) return { kind: "first" };
    if (lang === r.main) return { kind: "owned", orderId: r.mainOrderId };
    if (lang in r.extra) return { kind: "owned", orderId: r.extra[lang] ?? null };
    return null;
  }
  if (item.sku === AUDIOBOOK_REDO_SKU) return narrationLangs(r).includes(lang) ? null : { kind: "redo_first" };
  return { kind: "bad_lang" };
}

/**
 * Записи аудиокниги, которые права должны создать через порт А1 (идемпотентно — по заказу, языку и дорожке).
 * Основной язык — дорожки B и A; следующий язык — A; переозвучка — A заново (снова «ждёт подтверждения»).
 */
export interface AudiobookOpen {
  lang: string;
  track: AudiobookTrack;
  reason: "primary" | "redo";
  orderId: string | null;
  /** Переозвучка: её номер среди оплаченных переозвучек этого языка (1, 2, …) — по нему порт А1 не повторяет уже сделанную */
  redoN?: number;
}

export function audiobookOpens(r: AudiobookRights): AudiobookOpen[] {
  const out: AudiobookOpen[] = [];
  if (r.main) {
    out.push({ lang: r.main, track: "B", reason: "primary", orderId: r.mainOrderId }, { lang: r.main, track: "A", reason: "primary", orderId: r.mainOrderId });
  }
  for (const [lang, orderId] of Object.entries(r.extra)) out.push({ lang, track: "A", reason: "primary", orderId });
  const n: Record<string, number> = {};
  for (const x of r.redos) out.push({ lang: x.lang, track: "A", reason: "redo", orderId: x.orderId, redoN: (n[x.lang] = (n[x.lang] ?? 0) + 1) });
  return out;
}

/** Состояние строки допа на экране. */
export interface AudiobookOffer {
  kind: AudiobookKind;
  lang: string;
  state: "owned" | "buy";
  priceKzt: number;
  /** Р6б: сколько из цены уже взял зачёт Рода */
  rodCreditKzt?: number;
}

export interface AudiobookOffersInput {
  /** Языки книги семьи (основной первым) — из реестра, по флагам семьи */
  bookLangs: readonly string[];
  rights: AudiobookRights;
  /** Языки, где первичная озвучка A уже готова (порт А1): там можно купить переозвучку */
  narrated: readonly string[];
  prices: { base: number; lang: number; redo: number };
}

/**
 * Что показать в «Тариф и покупки»: основной язык (купить / есть); после него — каждый следующий язык книги (купить / есть);
 * переозвучка — только на языке, где первичная озвучка готова. Без основного языка следующих языков нет.
 */
export function audiobookOffers(i: AudiobookOffersInput): AudiobookOffer[] {
  const main = i.rights.main ?? i.bookLangs[0];
  if (!main) return [];
  if (i.rights.main === null) return [{ kind: "base", lang: main, state: "buy", priceKzt: i.prices.base }];
  const out: AudiobookOffer[] = [{ kind: "base", lang: main, state: "owned", priceKzt: i.prices.base }];
  for (const l of i.bookLangs) {
    if (l === main) continue;
    // ТР4 (#1524): следующий язык дорожки A — только где у языка есть диктор (слой голоса реестра, hasVoice)
    if (!hasVoice(l) && !(l in i.rights.extra)) continue;
    out.push({ kind: "lang", lang: l, state: l in i.rights.extra ? "owned" : "buy", priceKzt: i.prices.lang });
  }
  // язык A, купленный когда-то, но выпавший из языков книги, — всё равно «есть»
  for (const l of Object.keys(i.rights.extra)) if (!i.bookLangs.includes(l) && l !== main) out.push({ kind: "lang", lang: l, state: "owned", priceKzt: i.prices.lang });
  for (const l of narrationLangs(i.rights)) if (i.narrated.includes(l)) out.push({ kind: "redo", lang: l, state: "buy", priceKzt: i.prices.redo });
  return out;
}

/** Название языка на языке интерфейса (pay.langName.<код>); языка без ключа в словаре — самоназвание из реестра. */
export function audiobookLangName(locale: Locale, lang: string): string {
  const key = `pay.langName.${lang}` as Key;
  if (hasOwn("ru", key)) return makeT(locale)(key);
  return isLangCode(lang) ? language(lang).native : lang;
}

/** Ссылка на оплату допа: /checkout/<токен>/audiobook?add=<что>&lang=<код>. */
export const audiobookHref = (token: string, kind: AudiobookKind, lang: string) =>
  `/checkout/${encodeURIComponent(token)}/audiobook?add=${kind}&lang=${encodeURIComponent(lang)}`;

/** Строки раздела «Аудиокнига» экрана «Тариф и покупки». langName — название языка на языке интерфейса. */
export function audiobookRows(token: string, offers: readonly AudiobookOffer[], langName: (lang: string) => string, locale: Locale = "ru"): ShopRow[] {
  const t = makeT(locale);
  return offers.map((o): ShopRow => {
    const name = langName(o.lang);
    const id = `audiobook-${o.kind}-${o.lang}`;
    const rod = (note: string) => withRodCredit(t, note, o.rodCreditKzt ?? 0);
    if (o.kind === "base") {
      return o.state === "owned"
        ? { id, title: t("ab.sale.base.title"), note: t("ab.sale.base.owned", { lang: name }), state: "owned", cta: null, href: null, priceKzt: null, creditKzt: 0 }
        : { id, title: t("ab.sale.base.title"), note: rod(t("ab.sale.base.note", { lang: name })), state: "buy", cta: t("ab.sale.base.cta", { price: formatKzt(o.priceKzt) }), href: audiobookHref(token, "base", o.lang), priceKzt: o.priceKzt, creditKzt: 0 };
    }
    if (o.kind === "lang") {
      return o.state === "owned"
        ? { id, title: t("ab.sale.lang.title", { lang: name }), note: t("ab.sale.lang.owned"), state: "owned", cta: null, href: null, priceKzt: null, creditKzt: 0 }
        : { id, title: t("ab.sale.lang.title", { lang: name }), note: rod(t("ab.sale.lang.note")), state: "buy", cta: t("ab.sale.lang.cta", { lang: name, price: formatKzt(o.priceKzt) }), href: audiobookHref(token, "lang", o.lang), priceKzt: o.priceKzt, creditKzt: 0 };
    }
    return { id, title: t("ab.sale.redo.title", { lang: name }), note: rod(t("ab.sale.redo.note")), state: "buy", cta: t("ab.sale.redo.cta", { price: formatKzt(o.priceKzt) }), href: audiobookHref(token, "redo", o.lang), priceKzt: o.priceKzt, creditKzt: 0 };
  });
}
