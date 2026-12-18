// Банк вопросов для интервью-агента — тонкий адаптер над content/questions.
//
// Агент НЕ знает ни количества вопросов, ни их id: всё берётся из банка во время работы.
// Поэтому когда V0 (Влад) заменит заглушку в content/questions/bank.ts на полный банк
// (8 блоков × 5 вопросов) — здесь и в остальном lib/interview ничего править не нужно.
// Для тестов и симулятора (I15) банк можно передать свой: createQuestionBank(questions).
import { profileOf, questionInEdition, type Edition } from "@/content/editions";
import { isDefaultPacks, normalizePacks, resolveBank } from "@/content/packs";
import { BLOCKS, DEFAULT_MINIMUM } from "@/content/questions/blocks";
import { QUESTIONS } from "@/content/questions/bank";
import { bankFor } from "@/content/questions/spine";
import { DEFAULT_CULTURE_PACKS, LIFE_BLOCKS, type LifeBlock, type Question, type SpokenLang } from "@/lib/types";

/**
 * Название раздела карты жизни. Л3b (#1327): кроме ru / ko — kk, en, uk (content/questions/blocks.ts), чтобы экран записи
 * показывал раздел на языке интерфейса. Необязательны: старые сессии и свои блоки тестов их не знают (тогда — ru).
 */
export interface BlockTitle {
  ru: string;
  ko: string;
  kk?: string;
  en?: string;
  uk?: string;
  tr?: string;
}

export interface QuestionBank {
  /** Все вопросы в порядке показа: по блокам карты жизни, внутри блока — как в банке. */
  all(): readonly Question[];
  get(id: string): Question | undefined;
  inBlock(block: LifeBlock): readonly Question[];
  first(): Question;
  blockTitle(block: LifeBlock): BlockTitle;
}

export function createQuestionBank(
  questions: readonly Question[] = QUESTIONS,
  blocks: readonly ({ id: LifeBlock } & BlockTitle)[] = BLOCKS,
): QuestionBank {
  if (questions.length === 0) throw new Error("Банк вопросов пуст");
  const order = new Map(LIFE_BLOCKS.map((b, i) => [b, i]));
  const ids = new Set<string>();
  const normalized = questions.map((q, idx) => {
    if (ids.has(q.id)) throw new Error(`Банк вопросов: повтор id ${q.id}`);
    ids.add(q.id);
    // Пустой минимум не должен ломать проверку полноты — берём общий по умолчанию.
    return { q: { ...q, minimum: q.minimum.length > 0 ? q.minimum : DEFAULT_MINIMUM }, idx };
  });
  const sorted = normalized
    .sort((a, b) => (order.get(a.q.block) ?? 99) - (order.get(b.q.block) ?? 99) || a.idx - b.idx)
    .map((x) => x.q);
  const byId = new Map(sorted.map((q) => [q.id, q]));
  const titles = new Map<LifeBlock, BlockTitle>(
    blocks.map((b) => [b.id, { ru: b.ru, ko: b.ko, ...(b.kk ? { kk: b.kk } : {}), ...(b.en ? { en: b.en } : {}), ...(b.uk ? { uk: b.uk } : {}), ...(b.tr ? { tr: b.tr } : {}) }]),
  );

  return {
    all: () => sorted,
    get: (id) => byId.get(id),
    inBlock: (block) => sorted.filter((q) => q.block === block),
    first: () => sorted[0]!,
    blockTitle: (block) => titles.get(block) ?? { ru: block, ko: block },
  };
}

let defaultBank: QuestionBank | null = null;
/** Банк из content/questions (заглушка W0 сейчас, полный V0 потом). */
export function getQuestionBank(): QuestionBank {
  defaultBank ??= createQuestionBank();
  return defaultBank;
}

// ── #233: банк семьи по культурным пакетам (флаг culture_packs) ──────────────────────────────

/**
 * Пакеты семьи, по которым строить банк и подсказки. null — флаг выключен: всё как сейчас (банк V0, подсказки корё).
 * Флаг включён — families.culture_packs (нет колонки / пусто — умолчание general + koryo).
 */
export function familyPacks(family: { culture_packs?: readonly string[] | null } | null | undefined, flagOn: boolean): string[] | null {
  if (!flagOn) return null;
  const packs = family?.culture_packs?.length ? family.culture_packs : DEFAULT_CULTURE_PACKS;
  return normalizePacks(packs);
}

const packBanks = new Map<string, QuestionBank>();

/**
 * Банк вопросов для пакетов семьи. general + koryo — тот же объект, что getQuestionBank() (банк V0 без изменений).
 * Корейская строка вопроса и раздела — только у семей с koryo: у остальных ko пустой (экран её не показывает).
 * `lang` — язык рассказа; по-казахски вопросы звучат готовыми клипами (lib/voice/kk.ts, флаг spoken_kk). Битый пакет — ошибка (ловят тесты).
 * Без `bookAssembler` — банк v1, как до #446 (снимок bank-v0.snapshot.json).
 */
export function bankForPacks(
  packs: readonly string[] | null | undefined,
  lang: SpokenLang = "ru",
  /** #446 (флаг book_assembler): банк v2 — новые вопросы и правки минимума (content/questions/spine.ts, bankFor). */
  o: { bookAssembler?: boolean } = {},
): QuestionBank {
  const v2 = Boolean(o.bookAssembler);
  if (!v2 && (!packs || (isDefaultPacks(packs) && lang !== "kk"))) return getQuestionBank();
  const layers = normalizePacks(packs?.length ? packs : DEFAULT_CULTURE_PACKS);
  const key = `${layers.join("+")}:${lang}${v2 ? ":v2" : ""}`;
  let bank = packBanks.get(key);
  if (!bank) {
    const withKo = layers.includes("koryo");
    const questions = (v2 ? bankFor(layers, lang, { bookAssembler: true }) : resolveBank(layers, lang)).map((q) => (withKo ? q : { ...q, ko: "" }));
    bank = createQuestionBank(questions, withKo ? BLOCKS : BLOCKS.map((b) => ({ ...b, ko: "" })));
    packBanks.set(key, bank);
  }
  return bank;
}

// ── В1a (флаг book_editions): банк версии книги ──────────────────────────────────────────────

const editionBanks = new WeakMap<QuestionBank, Map<string, QuestionBank>>();

/**
 * Банк сессии по версии книги (content/editions.ts): «Корни» — целиком, остальные главы — по глубине профиля (Короткая —
 * только обязательные, Стандарт — обязательные и лучшие дополнительные, Полная — всё). Вопросы вне версии в банк не
 * попадают — значит, не задаются и не засчитываются пройденными: после апгрейда они появятся и в уже пройденных главах.
 * Нет версии — тот же объект банка (legacy, байт в байт).
 */
export function bankForEdition(bank: QuestionBank, edition: Edition | null | undefined, packs: readonly string[] | null | undefined): QuestionBank {
  const profile = profileOf(edition);
  if (!profile || profile.depth === "all") return bank;
  const layers = normalizePacks(packs?.length ? packs : DEFAULT_CULTURE_PACKS);
  const key = `${profile.edition}:${layers.join("+")}`;
  let byKey = editionBanks.get(bank);
  if (!byKey) editionBanks.set(bank, (byKey = new Map()));
  let out = byKey.get(key);
  if (!out) {
    const keep = bank.all().filter((q) => questionInEdition(profile, q, layers));
    out = createQuestionBank(keep, LIFE_BLOCKS.map((b) => ({ id: b, ...bank.blockTitle(b) })));
    byKey.set(key, out);
  }
  return out;
}
