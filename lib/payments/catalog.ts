// S1а (флаг payments_v2): каталог — что продаём и что это открывает. Цены — таблица prices (миграция
// 20261210230000_payments_v2.sql); здесь их зеркало DEFAULT_PRICES для работы без базы (mock, тесты, локально) —
// тест сверяет зеркало с миграцией. Без server-only: каталог читают и страницы, и клиентские компоненты.
// Экономика 05.12 (claude/06-economics-gtm.md §3, решения Данила 10.12). Пометка verify — «сверить» (Р11).
import type { Locale } from "@/lib/i18n/locales";
import { phrase } from "@/lib/i18n/phrases";

/** Версия прайса = дата экономики. Заказ хранит её снимком (orders.price_version). */
export const PRICE_VERSION = "2026-12-05";

export type SkuKind = "book" | "print" | "extra" | "subscription";
/** sellable — продаётся; soon — видно в каталоге, не продаётся; gift — подарок, не продаётся */
export type SkuStatus = "sellable" | "soon" | "gift";
/**
 * Права, которые открывает SKU (entitlements.sku → права). book — книга оплачена (стена после бесплатной главы);
 * print — печать; tale2 — «Сказка»; tale_legacy — старый доп «Сказка для внуков» с книгой (только перенос, не продаётся);
 * lang — докупленный язык (перенос; покупка языка пока по старому пути, см. docs/v3/PAYMENTS.md §8);
 * audiobook — аудиокнига (А4, флаг audiobook_v1): основной язык или дорожка A на следующем языке; переозвучка права не даёт.
 */
export type Right = "book" | "print" | "tale2" | "tale_legacy" | "lang" | "audiobook";

export interface Sku {
  id: string;
  kind: SkuKind;
  status: SkuStatus;
  title: string;
  titleKo: string;
  note: string;
  /** «/год», «/мес» — у подписки */
  per?: string;
  /** Продаётся с этой даты (ISO), до неё — «скоро» */
  sellableFrom?: string;
  /** Сверить с Данилом (Р11): цена или смысл взяты «как в коде» */
  verify?: boolean;
}

/** SKU книги по id тарифа экрана оплаты (id тарифов прежние: на них завязаны ссылки и e2e). */
export const PLAN_SKU = {
  "digital-1": "book.digital.short",
  "digital-2": "book.digital.standard",
  "digital-3": "book.digital.full",
  "print-1": "book.print.standard",
  "print-2": "book.print.gift",
} as const;
export type PlanId = keyof typeof PLAN_SKU;

export const SKUS: readonly Sku[] = [
  { id: "book.digital.short", kind: "book", status: "sellable", title: "Короткая", titleKo: "짧은 책", note: "PDF на двух языках книги, QR с голосом к каждой главе" },
  { id: "book.digital.standard", kind: "book", status: "sellable", title: "Стандарт", titleKo: "표준", note: "Вся жизнь по карте: детство, юность, семья, традиции" },
  { id: "book.digital.full", kind: "book", status: "sellable", title: "Полная", titleKo: "완전판", note: "Самая полная книга: больше глав, рассказчиков и фото" },
  // В1c (флаг book_editions, решения Данила 18.12): версии книги — тот же смысл, что у цифровых тарифов, но право несёт
  // версию (профиль глав и вопросов — content/editions.ts, В1a). Семьи без версии остаются на book.digital.* — как сейчас.
  { id: "book.short", kind: "book", status: "sellable", title: "Короткая", titleKo: "짧은 책", note: "5 глав: только главное — корни, детство, работа и семья, что пережили, слова внукам" },
  { id: "book.standard", kind: "book", status: "sellable", title: "Стандарт", titleKo: "표준", note: "8 глав по карте жизни и лучшие дополнительные вопросы" },
  { id: "book.full", kind: "book", status: "sellable", title: "Полная", titleKo: "완전판", note: "8 глав, все вопросы, «Внуки спрашивают» и «Голоса семьи»" },
  { id: "book.print.standard", kind: "print", status: "sellable", title: "Стандарт", titleKo: "표준", note: "Настоящая книга в руки + цифровая версия" },
  { id: "book.print.gift", kind: "print", status: "sellable", title: "Подарочная", titleKo: "선물판", note: "Подарочное издание в твёрдой обложке — к юбилею" },
  {
    id: "extra.tale2",
    kind: "extra",
    status: "sellable",
    title: "Сказка",
    titleKo: "동화",
    note: "Детям от 4–5 лет: свои герои-зверята и свой мир, а в сюжете угадывается путь рассказчика",
  },
  {
    id: "extra.little_story",
    kind: "extra",
    status: "gift",
    title: "История для самых маленьких",
    titleKo: "아이들을 위한 이야기",
    note: "Наш подарок, когда книга записана целиком: настоящая история простыми словами, 4 страницы с картинками",
  },
  { id: "extra.lang", kind: "extra", status: "sellable", title: "Язык книги", titleKo: "책 언어 추가", note: "Ещё один язык книги", verify: true },
  // А4 (флаг audiobook_v1, решения Данила 18–19.12): аудиокнига — две дорожки одного товара. Строка заказа языка / переозвучки
  // несёт meta.lang, право — extra.audiobook.lang.<код> / extra.audiobook.redo.<код> (grantSkuOf). Продаёт ручка семьи под флагом.
  {
    id: "extra.audiobook",
    kind: "extra",
    status: "sellable",
    title: "Аудиокнига",
    titleKo: "오디오북",
    note: "Две дорожки на основном языке книги: живой голос рассказчика и книга вслух — диктор читает текст по главам",
  },
  {
    id: "extra.audiobook.lang",
    kind: "extra",
    status: "sellable",
    title: "Аудиокнига на ещё одном языке",
    titleKo: "다른 언어 오디오북",
    note: "Книга вслух на следующем языке книги — диктор читает текст по главам",
  },
  {
    id: "extra.audiobook.redo",
    kind: "extra",
    status: "sellable",
    title: "Переозвучка аудиокниги",
    titleKo: "오디오북 다시 녹음",
    note: "Диктор заново читает книгу вслух на этом языке — после правок текста",
  },
  {
    id: "sub.family_plus.year",
    kind: "subscription",
    status: "soon",
    title: "«Семья+»",
    titleKo: "가족+",
    note: "Новые записи, голоса и главы — книга растёт вместе с семьёй",
    per: "/год",
    sellableFrom: "2028-01-01",
  },
  {
    id: "sub.family_plus.month",
    kind: "subscription",
    status: "soon",
    title: "«Семья+» помесячно",
    titleKo: "가족+ 월간",
    note: "То же помесячно",
    per: "/мес",
    sellableFrom: "2028-01-01",
  },
  { id: "extra.copy", kind: "extra", status: "soon", title: "Ещё экземпляр", titleKo: "추가 인쇄본", note: "Печатная книга для каждой ветви семьи", verify: true },
  { id: "extra.video", kind: "extra", status: "soon", title: "Видеоистория", titleKo: "영상 이야기", note: "Фото и живой голос — короткий фильм о жизни рассказчика", verify: true },
  { id: "extra.tree", kind: "extra", status: "soon", title: "Семейное древо", titleKo: "가계도", note: "Имена, даты и места из рассказов — в одном древе", verify: true },
  { id: "extra.translation", kind: "extra", status: "soon", title: "Перевод KZ / EN", titleKo: "카자흐어 · 영어 번역", note: "Ещё два языка — для внуков, которые живут далеко", verify: true },
  { id: "extra.legacy", kind: "extra", status: "soon", title: "Пакет «Наследие»", titleKo: "유산 패키지", note: "Книга, печать и допы одним подарком — для всей семьи", verify: true },
];

/** Зеркало начального прайса миграции (без базы — эти цены). Тест: lib/payments/catalog.test.ts. */
export const DEFAULT_PRICES: Readonly<Record<string, number>> = {
  "book.digital.short": 12_900,
  "book.digital.standard": 14_900,
  "book.digital.full": 16_900,
  "book.short": 12_900,
  "book.standard": 14_900,
  // цена Полной — пока текущая (решение 18.12): меняется одной цифрой здесь и строкой prices новой миграции
  "book.full": 16_900,
  "book.print.standard": 39_900,
  "book.print.gift": 59_900,
  "extra.tale2": 6_900,
  "extra.little_story": 0,
  "extra.lang": 4_900,
  // А4: аудиокнига — обе дорожки на основном языке; дорожка A на следующем языке; переозвучка A на языке
  "extra.audiobook": 6_900,
  "extra.audiobook.lang": 2_900,
  "extra.audiobook.redo": 2_900,
  "sub.family_plus.year": 9_900,
  "sub.family_plus.month": 1_490,
  "extra.copy": 17_900,
  "extra.video": 14_900,
  "extra.tree": 9_900,
  "extra.translation": 4_900,
  "extra.legacy": 89_900,
};

/** АКНЦ (B2B, Р17 «а»): печатная «Стандарт» с доставкой — org_prices, не публичный прайс. Зеркало миграции. */
export const DEFAULT_ORG_PRICES: Readonly<Record<string, Readonly<Record<string, number>>>> = {
  akcc: { "book.print.standard": 27_900 },
};

/** Скидки (решения 10.12): вторая книга −20 % (только на вторую), код общины АКНЦ −15 %. */
export const SECOND_BOOK_PCT = 20;
export const COMMUNITY_PCT = 15;

export function findSku(id: string): Sku | undefined {
  const up = parseUpgrade(id);
  if (up) {
    const to = SKUS.find((s) => s.id === EDITION_SKU[up.to])!;
    return { ...to, id, note: `${to.note} — доплата разницы с «${SKUS.find((s) => s.id === EDITION_SKU[up.from])!.title}»` };
  }
  return SKUS.find((s) => s.id === id);
}

export const isBookSku = (sku: string): boolean => sku.startsWith("book.");

// ---------- В1c (флаг book_editions): версии книги и апгрейд ----------

/** Версии книги (решения Данила 18.12): Короткая — 5 глав, Стандарт — 8, Полная — 8 + «Внуки спрашивают» и «Голоса семьи». */
export const EDITIONS = ["short", "standard", "full"] as const;
export type Edition = (typeof EDITIONS)[number];

/** SKU версии — право на книгу с версией. */
export const EDITION_SKU: Readonly<Record<Edition, string>> = { short: "book.short", standard: "book.standard", full: "book.full" };

/** Тариф экрана оплаты → версия (id тарифов прежние: digital-1 … digital-3). */
export const PLAN_EDITION: Readonly<Record<string, Edition>> = { "digital-1": "short", "digital-2": "standard", "digital-3": "full" };

export const editionRank = (e: Edition): number => EDITIONS.indexOf(e) + 1;
export const isEdition = (x: unknown): x is Edition => typeof x === "string" && (EDITIONS as readonly string[]).includes(x);

/** Товар апгрейда «upgrade.<от>.<до>»: только вверх (понижения нет). */
export const upgradeSku = (from: Edition, to: Edition): string => `upgrade.${from}.${to}`;

/** Разобрать SKU апгрейда; не апгрейд или «вниз / на месте» — null. */
export function parseUpgrade(sku: string): { from: Edition; to: Edition } | null {
  const m = /^upgrade\.([a-z]+)\.([a-z]+)$/.exec(sku);
  if (!m || !isEdition(m[1]) || !isEdition(m[2]) || editionRank(m[2]) <= editionRank(m[1])) return null;
  return { from: m[1], to: m[2] };
}

export const isUpgradeSku = (sku: string): boolean => parseUpgrade(sku) !== null;

/** Позиция про книгу: сама книга или апгрейд её версии (один товар для «одного открытого заказа», зачёта и возврата). */
export const isBookLineSku = (sku: string): boolean => isBookSku(sku) || isUpgradeSku(sku);

/** Версия, которую даёт SKU: book.short… и апгрейд (версия «до»); книги без версии (book.digital.*, печать) — null. */
export function editionOfSku(sku: string): Edition | null {
  const up = parseUpgrade(sku);
  if (up) return up.to;
  return EDITIONS.find((e) => EDITION_SKU[e] === sku) ?? null;
}

/** А4: позиции аудиокниги, у которых право — на язык (meta.lang): дорожка A на следующем языке и переозвучка. */
export const AUDIOBOOK_LANG_SKUS: readonly string[] = ["extra.audiobook.lang", "extra.audiobook.redo"];

/**
 * SKU права, которое выдаёт позиция заказа: апгрейд → право на книгу версии «до»; язык → extra.lang.<код>;
 * А4: дорожка A на языке / переозвучка → extra.audiobook.lang.<код> / extra.audiobook.redo.<код>.
 */
export function grantSkuOf(line: { sku: string; meta?: Record<string, string> }): string {
  const up = parseUpgrade(line.sku);
  if (up) return EDITION_SKU[up.to];
  if (line.sku === "extra.lang" && line.meta?.lang) return `extra.lang.${line.meta.lang}`;
  if (AUDIOBOOK_LANG_SKUS.includes(line.sku) && line.meta?.lang) return `${line.sku}.${line.meta.lang}`;
  return line.sku;
}

/** Права SKU (в том числе тех, что только переносятся из demo_orders). */
export function rightsOf(sku: string): Right[] {
  if (isUpgradeSku(sku)) return ["book"];
  if (sku.startsWith("book.print.")) return ["book", "print"];
  if (sku.startsWith("book.")) return ["book"];
  if (sku === "extra.tale2") return ["tale2"];
  if (sku === "extra.tale") return ["tale_legacy"];
  if (sku.startsWith("extra.lang")) return ["lang"];
  // А4: основной язык и дорожка A на языке — право «аудиокнига»; переозвучка (extra.audiobook.redo.*) права не добавляет
  if (sku === "extra.audiobook" || sku.startsWith("extra.audiobook.lang")) return ["audiobook"];
  return [];
}

export function planOfSku(sku: string): PlanId | undefined {
  const plan = (Object.keys(PLAN_SKU) as PlanId[]).find((p) => PLAN_SKU[p] === sku);
  if (plan) return plan;
  // В1c: версия и апгрейд — тариф экрана той же ступени (digital-1 … digital-3)
  const e = editionOfSku(sku);
  return e ? ((Object.keys(PLAN_EDITION) as PlanId[]).find((p) => PLAN_EDITION[p] === e) ?? undefined) : undefined;
}

export function skuOfPlan(planId: string): string | undefined {
  return (PLAN_SKU as Record<string, string>)[planId];
}

/**
 * «Цифровая · Стандарт» — для чека, «Оплачено» и админки. Л9d (#1419): `locale` — язык интерфейса, подписи через phrase();
 * без него (админка, письма, тесты) — по-русски, как было. Заказ хранит SKU, поэтому название строки берём по нему,
 * а не из сохранённого русского `items[].title`.
 */
export function skuTitle(sku: string, locale: Locale = "ru"): string {
  const s = findSku(sku);
  if (!s) return sku === "extra.tale" ? phrase(locale, "Сказка для внуков") : sku;
  if (s.kind === "book") return `${phrase(locale, "Цифровая")} · ${phrase(locale, s.title)}`;
  if (s.kind === "print") return `${phrase(locale, "Печатная")} · ${phrase(locale, s.title)}`;
  return phrase(locale, s.title);
}

/** П1: тираж печати в названии строки: « × 3»; один экземпляр — пусто. */
export function runTitle(meta: Readonly<Record<string, string>> | null | undefined): string {
  const n = Number(meta?.copies);
  return Number.isInteger(n) && n > 1 ? ` × ${n}` : "";
}

/**
 * Название строки заказа для семьи. ru — как сохранено в заказе (там бывает «… — доплата с «Стандарт»»), остальные языки —
 * по SKU: заказ хранит SKU, а русский title — только снимок на момент оплаты.
 */
export function lineTitle(line: { sku: string; title: string; meta?: Readonly<Record<string, string>> }, locale: Locale = "ru"): string {
  return locale === "ru" ? line.title : `${skuTitle(line.sku, locale)}${runTitle(line.meta)}`;
}

/** Прайс на момент расчёта: цена и «продаётся ли» по SKU + версия. */
export interface PriceBook {
  version: string;
  amounts: Readonly<Record<string, number>>;
  /** false — «скоро» или подарок: в каталоге, но не продаётся */
  active: Readonly<Record<string, boolean>>;
}

/** Прайс без базы: зеркало миграции. */
export function defaultPriceBook(): PriceBook {
  const active: Record<string, boolean> = {};
  for (const s of SKUS) active[s.id] = s.status === "sellable";
  return { version: PRICE_VERSION, amounts: { ...DEFAULT_PRICES }, active };
}

/** Можно ли продать SKU сейчас: есть в каталоге, продаётся по каталогу и по прайсу, дата продаж наступила. */
export function sellable(book: PriceBook, sku: string, at: Date = new Date()): boolean {
  // В1c: апгрейд продаётся, когда продаются обе версии (цена — разница их цен, своей строки прайса нет)
  const up = parseUpgrade(sku);
  if (up) return sellable(book, EDITION_SKU[up.from], at) && sellable(book, EDITION_SKU[up.to], at);
  const s = findSku(sku);
  if (!s || s.status !== "sellable") return false;
  if (s.sellableFrom && at < new Date(s.sellableFrom)) return false;
  return book.active[sku] === true && typeof book.amounts[sku] === "number";
}
