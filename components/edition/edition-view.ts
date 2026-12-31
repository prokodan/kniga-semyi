// В1d (флаг book_editions, решения Данила 18.12): что показать семье про версии книги — чистые функции, их проверяют тесты.
// Данные — профили версий (content/editions.ts, В1a) и цены каталога (lib/payments/catalog.ts, В1c): числа глав, вопросов,
// допов и разницы цен здесь НЕ зашиты. Экраны: стена оплаты после «Корней» (запись), карточки версий на оплате, хаб книги.
//
//   • До оплаты версии нет: «Глава «Корни» — бесплатно. Дальше — 5 или 8 глав, по версии книги» (числа — из профилей).
//   • Стена оплаты и оплата: три карточки (главы, вопросы, время записи, что входит; страниц нет до #1515), Стандарт — «Советуем».
//   • После оплаты: «Глава 2 из 5» по профилю и спокойная строка апгрейда «Хотите полнее? +<разница> ₸ — …».
//   • Апгрейд — только вверх; после оплаченной печати апгрейда нет (решение Данила по #1491, 18.12): строки не показываем,
//     карточки выше текущей — «после печати версия не меняется».
import { addedByUpgrade, EDITION_ESTIMATES, EDITION_PROFILES, EDITIONS, FREE_CHAPTER, editionRank, questionInEdition, type BookExtra, type Edition, type EditionProfile, type NewChapter, type EditionText } from "@/content/editions";
import { photoSlots } from "@/lib/photos/slots";
import { QUESTIONS } from "@/content/questions/bank";
import type { LifeBlock } from "@/lib/types";

/** Тариф экрана оплаты той же ступени (id прежние, контракт В1c: PLAN_EDITION в lib/payments/catalog.ts). */
export const EDITION_PLAN: Readonly<Record<Edition, string>> = { short: "digital-1", standard: "digital-2", full: "digital-3" };
export const editionOfPlan = (planId: string): Edition | null => EDITIONS.find((e) => EDITION_PLAN[e] === planId) ?? null;

/** Рекомендуем одну версию — Стандарт (решение 18.12). */
export const RECOMMENDED: Edition = "standard";

/** Что входит — ключи словаря «ed.inc.*» по порядку: глубина вопросов, допы, новые главы. */
export type IncludeKey = `ed.inc.${EditionProfile["depth"] | BookExtra | NewChapter}`;

export interface EditionFacts {
  edition: Edition;
  planId: string;
  chapters: number;
  questions: number;
  /** вопросов рассказчику всего, вместе с «Корнями» (стена: «около N вопросов», В3b #1505) */
  asked: number;
  /** главы родных сверх глав рассказчика (Полная: «Внуки спрашивают», «Голоса семьи») */
  kinChapters: number;
  /** часы записи [от, до] без пересечений между версиями — content/editions.ts EDITION_ESTIMATES (В3b #1505); страниц нет до #1515 */
  hours: readonly [number, number];
  includes: IncludeKey[];
  /** П4 (флаг book_photos_v1): мест для фото у глав и разделов — из состава версии; фото у семьи не включены — поля нет */
  photos?: number;
}

/** Сколько вопросов (вне «Корней») задаёт версия при пакетах традиций семьи. */
export function questionsOf(edition: Edition, packs: readonly string[] = []): number {
  const p = EDITION_PROFILES[edition];
  return QUESTIONS.filter((q) => q.block !== FREE_CHAPTER && questionInEdition(p, q, packs)).length;
}

/**
 * П2 (#1600, решение Данила 19.12): «Рецепт семьи» в составе версии — только когда рецепт у семьи включён (флаг family_recipe;
 * рецепт включаем вместе с версиями). recipe не передан — как раньше (строка есть).
 */
export interface FactsOptions {
  recipe?: boolean;
  photos?: boolean;
}

export function editionFacts(edition: Edition, packs: readonly string[] = [], o: FactsOptions = {}): EditionFacts {
  const p = EDITION_PROFILES[edition];
  const extras = o.recipe === false ? p.extras.filter((x) => x !== "recipe") : p.extras;
  const questions = questionsOf(edition, packs);
  const est = EDITION_ESTIMATES[edition];
  return {
    edition,
    planId: EDITION_PLAN[edition],
    chapters: p.chapters.length,
    questions,
    asked: questions + QUESTIONS.filter((q) => q.block === FREE_CHAPTER && questionInEdition(p, q, packs)).length,
    kinChapters: p.newChapters.length,
    hours: est.hours,
    includes: [`ed.inc.${p.depth}`, ...extras.map((x) => `ed.inc.${x}` as const), ...p.newChapters.map((x) => `ed.inc.${x}` as const)],
    ...(o.photos ? { photos: photoSlots(edition).length } : {}),
  };
}

/** Числа глав версий для строки «Дальше — 5 или 8 глав»: разные по возрастанию. */
export function chapterCounts(): number[] {
  return [...new Set(EDITIONS.map((e) => EDITION_PROFILES[e].chapters.length))].sort((a, b) => a - b);
}

/** Цены версий из каталога (PriceBook.amounts по SKU book.short…); нет цены — версия не продаётся. */
export type EditionPrices = Partial<Record<Edition, number>>;
export const EDITION_PRICE_SKU: Readonly<Record<Edition, string>> = { short: "book.short", standard: "book.standard", full: "book.full" };
export function editionPrices(amounts: Readonly<Record<string, number | undefined>>): EditionPrices {
  const out: EditionPrices = {};
  for (const e of EDITIONS) {
    const v = amounts[EDITION_PRICE_SKU[e]];
    if (typeof v === "number") out[e] = v;
  }
  return out;
}

/**
 * Состояние карточки версии для семьи:
 *   buy     — версии ещё нет: цена версии;
 *   upgrade — версия выше текущей: доплата = разница цен каталога;
 *   owned   — это её версия; lower — ниже текущей (понижения нет);
 *   print   — выше текущей, но печать уже оплачена: версия не меняется (#1491);
 *   off     — в каталоге нет цены (не продаётся).
 */
export type CardState = "buy" | "upgrade" | "owned" | "lower" | "print" | "off";

export interface EditionCard extends EditionFacts {
  state: CardState;
  /** что заплатить сейчас: цена (buy) или разница (upgrade); иначе 0 */
  payKzt: number;
  priceKzt: number | null;
  recommended: boolean;
  /** Х3 (#1503): «к оплате» со скидкой «вторая книга» (lib/payments/shop.ts pricedEditionCards — тот же расчёт, что итог) */
  secondBook?: boolean;
  /** Р6б (флаг rod_discount): «к оплате» со скидкой Рода, % */
  rodPct?: number;
  /** 2А (#1904): «к оплате» со скидкой по коду общины, % */
  communityPct?: number;
}

export interface EditionSituation {
  /** версия книги семьи; null — ещё не платили */
  current: Edition | null;
  /** печать уже оплачена — апгрейда нет (#1491) */
  printPaid: boolean;
  prices: EditionPrices;
  /** В3a: с какой версии семья доплатила до текущей (первая версия до апгрейдов); апгрейда не было — null / нет */
  from?: Edition | null;
  /** П2 (#1600): рецепт у семьи включён (флаг family_recipe); false — строки «Рецепт семьи» в составе версий нет */
  recipe?: boolean;
  /** П4: фото у глав включены (флаг book_photos_v1) — карточка называет, сколько их поместится */
  photos?: boolean;
}

export function editionCards(s: EditionSituation, packs: readonly string[] = []): EditionCard[] {
  return EDITIONS.map((e): EditionCard => {
    const facts = editionFacts(e, packs, { recipe: s.recipe, photos: s.photos });
    const price = s.prices[e] ?? null;
    const base = { ...facts, priceKzt: price, recommended: e === RECOMMENDED };
    if (s.current === e) return { ...base, state: "owned", payKzt: 0 };
    if (s.current && editionRank(e) < editionRank(s.current)) return { ...base, state: "lower", payKzt: 0 };
    if (price === null) return { ...base, state: "off", payKzt: 0 };
    if (!s.current) return { ...base, state: "buy", payKzt: price };
    if (s.printPaid) return { ...base, state: "print", payKzt: 0 };
    const from = s.prices[s.current];
    if (typeof from !== "number") return { ...base, state: "off", payKzt: 0 };
    return { ...base, state: "upgrade", payKzt: Math.max(0, price - from) };
  });
}

/** Можно ли выбрать карточку (купить или доплатить). */
export const choosable = (c: Pick<EditionCard, "state">): boolean => c.state === "buy" || c.state === "upgrade";
/**
 * Радио на оплате: ещё и своя версия — как у прежних тарифов, уже купленная книга выбирается, а сервер вернёт ту же покупку
 * (второй раз не продаётся). Ниже текущей, после печати и «скоро» — не выбрать.
 */
export const selectable = (c: Pick<EditionCard, "state">): boolean => choosable(c) || c.state === "owned";

export interface UpgradeOffer {
  to: Edition;
  planId: string;
  diffKzt: number;
  /** «ещё 3 главы» — когда у версии «до» больше глав; иначе — новые главы Полной */
  moreChapters: number;
  newChapters: NewChapter[];
}

/**
 * Строка апгрейда на хабе: следующая версия вверх. Нет версии, уже Полная, оплачена печать (#1491) или нет цен — null.
 */
export function upgradeOffer(s: EditionSituation): UpgradeOffer | null {
  if (!s.current || s.printPaid) return null;
  const next = EDITIONS[editionRank(s.current) + 1];
  if (!next) return null;
  const from = s.prices[s.current];
  const to = s.prices[next];
  if (typeof from !== "number" || typeof to !== "number") return null;
  const a = EDITION_PROFILES[s.current];
  const b = EDITION_PROFILES[next];
  return {
    to: next,
    planId: EDITION_PLAN[next],
    diffKzt: Math.max(0, to - from),
    moreChapters: Math.max(0, b.chapters.length - a.chapters.length),
    newChapters: b.newChapters.filter((x) => !a.newChapters.includes(x)),
  };
}

export type ChapterState = "done" | "started" | "future";

export interface HubChapters {
  edition: Edition;
  /** «Глава N из M»: первая глава, где ещё нет рассказов (все начаты — последняя) */
  number: number;
  total: number;
  chapters: { id: string; state: ChapterState }[];
}

/**
 * «Глава 2 из 5» на хабе — по профилю версии и разделам карты жизни, где уже есть рассказы. Глава из нескольких разделов
 * (Короткая) — «done», когда начаты все её разделы, «started» — когда хотя бы один.
 */
export function hubChapters(edition: Edition, covered: readonly LifeBlock[]): HubChapters {
  const p = EDITION_PROFILES[edition];
  const has = new Set(covered);
  const chapters = p.chapters.map((c) => {
    const n = c.blocks.filter((b) => has.has(b)).length;
    return { id: c.id, state: (n === c.blocks.length ? "done" : n > 0 ? "started" : "future") as ChapterState };
  });
  const firstOpen = chapters.findIndex((c) => c.state !== "done");
  return { edition, number: firstOpen === -1 ? chapters.length : firstOpen + 1, total: chapters.length, chapters };
}

/** Название главы версии по id (для строки «Глава 2 из 5 · Детство и юность» на записи). */
export function chapterTitleOf(id: string, lang: keyof EditionText = "ru"): string | null {
  for (const e of EDITIONS) {
    const c = EDITION_PROFILES[e].chapters.find((x) => x.id === id);
    if (c) return c.title[lang];
  }
  return null;
}

// ── В3a: после апгрейда — «Добавились вопросы в главах …» на хабе ──

/**
 * С какой версии основная книга семьи поднялась до текущей: самая ранняя версия среди её покупок — права book.<версия> (апгрейд
 * выдаёт право на версию «до», прежнее право остаётся) и «от» у upgrade.<от>.<до>. Апгрейда не было (или версия не выше) — null.
 */
export function upgradedFromOf(owned: readonly { sku: string; book: string | null }[], current: Edition | null): Edition | null {
  if (!current) return null;
  let from: Edition | null = null;
  for (const b of owned) {
    if (b.book !== null) continue;
    const m = /^(?:upgrade\.([a-z]+)\.[a-z]+|book\.([a-z]+))$/.exec(b.sku);
    const e = EDITIONS.find((x) => x === (m?.[1] ?? m?.[2]));
    if (e && (!from || editionRank(e) < editionRank(from))) from = e;
  }
  return from && editionRank(from) < editionRank(current) ? from : null;
}

/**
 * Вопросы, которые добавил апгрейд «от → до» и на которые ещё нет рассказа, — по главам. Пока они есть, хаб показывает
 * «В главе «…» добавилось N вопросов» (и в новой сессии тоже: строка считается из покупок и рассказов, а не из сессии).
 */
export function addedLeft(
  from: Edition | null | undefined,
  to: Edition | null,
  packs: readonly string[],
  answered: ReadonlySet<string>,
): { block: LifeBlock; count: number }[] {
  if (!from || !to) return [];
  return addedByUpgrade(from, to, QUESTIONS, packs)
    .map((a) => ({ block: a.block, count: a.ids.filter((id) => !answered.has(id)).length }))
    .filter((a) => a.count > 0);
}
