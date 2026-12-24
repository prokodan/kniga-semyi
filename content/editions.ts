// В1a (флаг book_editions, решения Данила 18.12): версии книги — ДАННЫЕ, а не отдельный алгоритм. Интервью (lib/interview),
// сборщик и PDF (В1b), стена оплаты и хаб (В1d) читают профиль версии отсюда; цены и товары — каталог оплаты (В1c).
//
//   Короткая — 5 глав (пункты костяка объединены, по смыслу ничего не выкинуто), только обязательные вопросы, до 1 уточнения;
//              допы — древо и «Наказ внукам».
//   Стандарт — 8 глав как сейчас, обязательные + ~10 лучших дополнительных (пометка standardPick в костяке), до 3 уточнений;
//              + «Слова нашей семьи», «Рецепт семьи», «Решения».
//   Полная   — 8 глав, все вопросы, до 3 уточнений, + главы «Внуки спрашивают» (В2a) и «Голоса семьи» (В2b); без аудиокниги.
//
// «Корни» бесплатны и одинаковы для всех версий (до оплаты версии ещё нет): профиль на них не действует. Версия действует
// после оплаты — из права на заказ (entitlements). Семья без версии (создана до флага или ещё не платила) — legacy: null,
// всё как до В1 байт в байт. Апгрейд — в любой момент и после готовой книги; понижения нет.
import { PACK_SUFFIX } from "@/content/packs";
import { BLOCKS } from "@/content/questions/blocks";
import { spineFor, type SpineItem, type SpineLevel } from "@/content/questions/spine";
import { LIFE_BLOCKS, type LifeBlock } from "@/lib/types";

export type Edition = "short" | "standard" | "full";
/** Порядок = ранг: апгрейд идёт только вправо. */
export const EDITIONS: readonly Edition[] = ["short", "standard", "full"];

/** Что спрашивать вне «Корней»: только must; must + лучшие дополнительные (standardPick); всё. */
export type EditionDepth = "must" | "must+top" | "all";
/** Допы уровня книги (В1b читает, что собирать): древо, «Наказ внукам», словарь «Слова нашей семьи», рецепт, «Решения». */
export type BookExtra = "tree" | "nakaz" | "family_words" | "recipe" | "decisions";
/** Новые главы Полной (В2a, В2b). */
export type NewChapter = "grandkids_ask" | "family_voices";

export type EditionText = { ru: string; ko: string; kk: string; en: string; uk: string; tr: string };

export interface EditionChapter {
  /** id главы книги: у Стандарта и Полной — id раздела карты жизни, у Короткой объединённые — свои */
  id: string;
  /** Разделы карты жизни в главе, по порядку */
  blocks: readonly LifeBlock[];
  title: EditionText;
}

export interface EditionProfile {
  edition: Edition;
  title: EditionText;
  chapters: readonly EditionChapter[];
  depth: EditionDepth;
  /** Сколько уточнений на историю вне «Корней» */
  followups: number;
  extras: readonly BookExtra[];
  newChapters: readonly NewChapter[];
  /** «Голоса семьи» (В2b, #1488): сколько голосов родных на книгу; 0 — главы нет и ссылка для родных не выдаётся. */
  voices: number;
  audiobook: boolean;
}

/** Бесплатная глава — одна для всех версий (lib/interview/spine.ts FREE_BLOCK). */
export const FREE_CHAPTER: LifeBlock = "roots";
/** Уточнений на историю без версии и в «Корнях» — как сейчас (lib/interview/policy.ts MAX_FOLLOWUPS; сверяет тест). */
export const LEGACY_FOLLOWUPS = 3;

const blockTitle = (b: LifeBlock): EditionText => {
  const t = BLOCKS.find((x) => x.id === b)!;
  return { ru: t.ru, ko: t.ko, kk: t.kk, en: t.en, uk: t.uk, tr: t.tr };
};
/** Глава = раздел карты жизни (Стандарт, Полная — «8 глав как сейчас»). */
const byBlock = (b: LifeBlock): EditionChapter => ({ id: b, blocks: [b], title: blockTitle(b) });

// ТР1: tr — Claude, на вычитку носителю. Тексты kk / ko / en / uk объединённых глав написал Claude — на вычитку носителям (как content/questions/blocks.ts).
const SHORT_CHAPTERS: readonly EditionChapter[] = [
  byBlock("roots"),
  {
    id: "childhood_youth",
    blocks: ["childhood", "youth"],
    title: { ru: "Детство и юность", ko: "어린 시절과 청춘", kk: "Балалық пен жастық шақ", en: "Childhood and Youth", uk: "Дитинство і юність", tr: "Çocukluk ve gençlik" },
  },
  {
    id: "work_love",
    blocks: ["work", "love"],
    title: { ru: "Работа и семья", ko: "일과 가족", kk: "Еңбек пен отбасы", en: "Work and Family", uk: "Робота і родина", tr: "İş ve aile" },
  },
  {
    id: "hardship_traditions",
    blocks: ["hardship", "traditions"],
    title: {
      ru: "Что пережили и что храним",
      ko: "견뎌 낸 시절과 지켜 온 것",
      kk: "Басымыздан өткен мен сақтағанымыз",
      en: "What We Lived Through and What We Keep",
      uk: "Що пережили і що бережемо",
      tr: "Yaşadıklarımız ve koruduklarımız",
    },
  },
  byBlock("legacy"),
];

const EIGHT: readonly EditionChapter[] = LIFE_BLOCKS.map(byBlock);

export const EDITION_PROFILES: Readonly<Record<Edition, EditionProfile>> = {
  short: {
    edition: "short",
    title: { ru: "Короткая", ko: "짧은 책", kk: "Қысқа", en: "Short", uk: "Коротка", tr: "Kısa" },
    chapters: SHORT_CHAPTERS,
    depth: "must",
    followups: 1,
    extras: ["tree", "nakaz"],
    newChapters: [],
    voices: 0,
    audiobook: false,
  },
  standard: {
    edition: "standard",
    title: { ru: "Стандарт", ko: "표준", kk: "Стандарт", en: "Standard", uk: "Стандарт", tr: "Standart" },
    chapters: EIGHT,
    depth: "must+top",
    followups: 3,
    extras: ["tree", "nakaz", "family_words", "recipe", "decisions"],
    newChapters: [],
    voices: 0,
    audiobook: false,
  },
  full: {
    edition: "full",
    title: { ru: "Полная", ko: "완전판", kk: "Толық", en: "Full", uk: "Повна", tr: "Tam" },
    chapters: EIGHT,
    depth: "all",
    followups: 3,
    extras: ["tree", "nakaz", "family_words", "recipe", "decisions"],
    newChapters: ["grandkids_ask", "family_voices"],
    voices: 3,
    audiobook: false,
  },
};

/**
 * В3b (#1505, решения Данила 18.12): оценка времени записи на стене оплаты — одна таблица; стена читает её
 * (components/edition/edition-view.ts). Диапазоны НЕ пересекаются, чтобы семья видела разницу версий: «до 1 ч» / «1–2 ч» /
 * «2–3,5 ч». Страниц на стене нет до калибровки на живых записях (#1515): замер eval/editions/measure.eval.ts (18.12) —
 * Короткая 15–17 мин, 10 стр.; Стандарт 23–24 мин, 13 стр.; Полная 33–36 мин, 17 стр. — сделан на коротких ответах eval
 * (≈ 20 слов), живой рассказчик говорит дольше. Главы и вопросы стена берёт из профиля версии и банка вопросов.
 */
export interface EditionEstimate {
  /** часы записи [от, до], шаг полчаса; от = 0 — «до N ч» */
  hours: readonly [number, number];
}

export const EDITION_ESTIMATES: Readonly<Record<Edition, EditionEstimate>> = {
  short: { hours: [0, 1] },
  standard: { hours: [1, 2] },
  full: { hours: [2, 3.5] },
};

export const isEdition = (x: unknown): x is Edition => typeof x === "string" && (EDITIONS as readonly string[]).includes(x);

/** Профиль версии; нет версии (legacy) — null: читающий ведёт себя как до В1. */
export function profileOf(edition: Edition | null | undefined): EditionProfile | null {
  return edition && isEdition(edition) ? EDITION_PROFILES[edition] : null;
}

export const editionRank = (e: Edition | null | undefined): number => (e ? EDITIONS.indexOf(e) : -1);

/** Можно ли перейти на `to`: только вверх (из «без версии» — на любую). Понижения и «та же версия» — нет. */
export const canUpgrade = (from: Edition | null | undefined, to: Edition): boolean => editionRank(to) > editionRank(from);

// ── Версия из права на заказ (контракт с В1c: товары каталога lib/payments/catalog.ts) ──

/** SKU книги версии. Прежние book.digital.* / book.print.* версии НЕ дают: такие семьи — legacy, как сейчас. */
export const EDITION_SKU: Readonly<Record<Edition, string>> = { short: "book.short", standard: "book.standard", full: "book.full" };
/** Товар апгрейда «upgrade.<от>.<до>» (цена — разница, считает каталог В1c). */
export const upgradeSku = (from: Edition, to: Edition): string => `upgrade.${from}.${to}`;

/** Версия, которую даёт SKU права: book.<версия> или upgrade.<от>.<до> → <до>; прочее — null. */
export function editionOfSku(sku: string): Edition | null {
  const book = /^book\.(short|standard|full)$/.exec(sku);
  if (book) return book[1] as Edition;
  const up = /^upgrade\.(short|standard|full)\.(short|standard|full)$/.exec(sku);
  if (up && editionRank(up[2] as Edition) > editionRank(up[1] as Edition)) return up[2] as Edition;
  return null;
}

/** Строка права (entitlements) — только то, что нужно версии. */
export interface EditionRight {
  sku: string;
  revoked_at?: string | null;
  ends_at?: string | null;
}

/**
 * Версия семьи — из действующих прав на заказ: старшая из book.<версия> и upgrade.<от>.<до> (снятые возвратом и истёкшие
 * не считаются). Нет таких прав (не платили или куплено до флага) — null: legacy. Флаг book_editions решает вызывающий.
 */
export function editionOf(family: { entitlements?: readonly EditionRight[] | null } | null | undefined, now: Date = new Date()): Edition | null {
  let best: Edition | null = null;
  for (const r of family?.entitlements ?? []) {
    if (r.revoked_at) continue;
    if (r.ends_at && new Date(r.ends_at).getTime() <= now.getTime()) continue;
    const e = editionOfSku(r.sku);
    if (e && editionRank(e) > editionRank(best)) best = e;
  }
  return best;
}

/**
 * Х3 (#1534): снято ли возвратом право на версию старше нынешней (без возвратов версия была бы старше). Истёкшие права
 * возвратом не считаются. Нужно интервью: открытая сессия понижает версию только после возврата, не после покупки.
 */
export function editionRefunded(family: { entitlements?: readonly EditionRight[] | null } | null | undefined, now: Date = new Date()): boolean {
  const all = (family?.entitlements ?? []).map((r) => ({ ...r, revoked_at: null }));
  return editionRank(editionOf({ entitlements: all }, now)) > editionRank(editionOf(family, now));
}

// ── Главы и вопросы по профилю ──

/** Глава профиля, в которую входит раздел карты жизни. */
export function chapterOf(profile: EditionProfile, block: LifeBlock): EditionChapter {
  return profile.chapters.find((c) => c.blocks.includes(block)) ?? byBlock(block);
}

/** Номер главы раздела (с 1) — «Глава 2 из 5». */
export const chapterNumber = (profile: EditionProfile, block: LifeBlock): number => profile.chapters.indexOf(chapterOf(profile, block)) + 1;

/** Пункт костяка входит в версию: «Корни» — всегда; глубина must / must+top (must или standardPick) / all. */
export function itemInEdition(profile: EditionProfile, item: Pick<SpineItem, "block" | "standardPick"> & { level: SpineLevel }): boolean {
  if (item.block === FREE_CHAPTER || profile.depth === "all") return true;
  if (item.level === "must") return true;
  return profile.depth === "must+top" && Boolean(item.standardPick);
}

const baseId = (id: string) => id.replace(PACK_SUFFIX, "");

/**
 * Задаём ли вопрос банка в этой версии: по его главному пункту костяка (как lib/interview/spine.ts primaryItem) с уровнем
 * для пакетов семьи. Вопрос вне костяка — задаём (как сейчас). «Корни» — всегда.
 */
export function questionInEdition(profile: EditionProfile, q: { id: string; block: LifeBlock }, packs: readonly string[]): boolean {
  if (q.block === FREE_CHAPTER || profile.depth === "all") return true;
  const items = spineFor(packs);
  const b = baseId(q.id);
  const item = items.find((i) => i.questions[0] === q.id || i.questions[0] === b) ?? items.find((i) => i.questions.includes(q.id) || i.questions.includes(b));
  return item ? itemInEdition(profile, item) : true;
}

/** Уточнений на историю: в «Корнях» и без версии — как сейчас (null — решает интервью: MAX_FOLLOWUPS). */
export function followupsFor(profile: EditionProfile | null, block: LifeBlock | null | undefined): number | null {
  if (!profile || !block || block === FREE_CHAPTER) return null;
  return profile.followups;
}

/**
 * Что добавит апгрейд: вопросы банка, которых не было в версии `from` и которые есть в `to`, по разделам карты жизни.
 * `from` = null — до оплаты (legacy): сравнивать не с чем, пусто.
 */
export function addedByUpgrade(
  from: Edition | null | undefined,
  to: Edition,
  questions: readonly { id: string; block: LifeBlock }[],
  packs: readonly string[],
): { block: LifeBlock; ids: string[] }[] {
  const a = profileOf(from);
  const b = profileOf(to);
  if (!a || !b || !canUpgrade(from, to)) return [];
  const out = new Map<LifeBlock, string[]>();
  for (const q of questions) {
    if (questionInEdition(b, q, packs) && !questionInEdition(a, q, packs)) out.set(q.block, [...(out.get(q.block) ?? []), q.id]);
  }
  return LIFE_BLOCKS.filter((x) => out.has(x)).map((block) => ({ block, ids: out.get(block)! }));
}

// ── Апгрейд посреди интервью: что сказать рассказчику ──

export type NoticeLang = keyof EditionText;

const ruPlural = (n: number, one: string, few: string, many: string): string => {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
  return many;
};

/**
 * «В главе «Детство» добавилось 3 вопроса.» — по одной фразе на главу, где апгрейд добавил вопросы (только начатые главы;
 * их выбирает интервью). Тексты kk / ko / en / uk написал Claude — на вычитку носителям.
 */
export function upgradeNotice(added: readonly { block: LifeBlock; count: number }[], lang: NoticeLang = "ru"): string {
  return added
    .filter((a) => a.count > 0)
    .map(({ block, count: n }) => {
      const t = blockTitle(block)[lang];
      switch (lang) {
        case "kk":
          return `«${t}» тарауына тағы ${n} сұрақ қосылды.`;
        case "ko":
          return `‘${t}’ 장에 질문이 ${n}개 더 생겼어요.`;
        case "en":
          return `The chapter “${t}” now has ${n} more ${n === 1 ? "question" : "questions"}.`;
        case "tr":
          return `“${t}” bölümüne ${n} soru daha eklendi.`;
        case "uk":
          return `У розділі «${t}» додалося ${n} ${ruPlural(n, "запитання", "запитання", "запитань")}.`;
        default:
          return `В главе «${t}» ${ruPlural(n, "добавился", "добавилось", "добавилось")} ${n} ${ruPlural(n, "вопрос", "вопроса", "вопросов")}.`;
      }
    })
    .join(" ");
}
