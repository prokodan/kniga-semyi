// «Книга записана целиком» (#532, решение Данила 01.12; строка в docs/DECISIONS.md): во ВСЕХ разделах карты жизни
// все must-пункты костяка (content/questions/spine.ts) закрыты — есть рассказ — или осознанно пропущены рассказчиком.
// Одна функция на весь продукт: подарок «История для самых маленьких» открывается по ней, «Сказка 2.0» по ней советует
// подождать. Правила пункта — те же, что у интервью и «пробелов» админки (lib/interview/spine.ts → spineGaps): пол,
// ветка «детей нет», слоты имён. Чистая функция без базы и ИИ (загрузка — lib/book/complete-db.ts).
import { recordedPacks } from "@/content/packs";
import { BLOCKS } from "@/content/questions/blocks";
import { SPINE } from "@/content/questions/spine";
import { baseQuestionId, mustItems, spineGaps, type SpineState } from "@/lib/interview/spine";
import { type LifeBlock, type Story } from "@/lib/types";
import type { Locale } from "@/lib/i18n/locales";
import { translate, translatePlural } from "@/lib/i18n/translate";

export type CompletionStory = Pick<Story, "question_id" | "status" | "parent_story_id"> & Partial<Pick<Story, "storyteller_id">>;

export interface BookCompletionInput {
  /** Культурные пакеты семьи (families.culture_packs); нет — умолчание базы */
  packs?: readonly string[] | null;
  /** Костяк последней сессии (sessions.state.spine): пол, дети, слоты. Нет — семья записывалась без костяка (банк v1) */
  spine?: SpineState | null;
  /** Основные рассказы рассказчика (уточнения parent_story_id не считаются) */
  stories: readonly CompletionStory[];
  /** Вопросы, пропущенные кнопкой «Пропустить» (sessions.state.skipped_question_ids всех сессий) */
  skipped?: readonly string[];
  /**
   * #894 (флаг record_loop): вопросы, закрытые без своего рассказа — разметкой монологов и «уже отвечено»
   * (sessions.state.covered_question_ids всех сессий). Пункт закрыт: рассказчик о нём уже говорил. Нет — как до #894.
   */
  covered?: readonly string[];
}

export interface BookCompletion {
  complete: boolean;
  /** Сколько обязательных тем ещё не рассказано (пропущенные — не в счёт: это осознанный выбор рассказчика) */
  left: number;
  /** Разделы, где ещё есть нерассказанные обязательные темы — в порядке книги */
  sections: { block: LifeBlock; ru: string; left: number }[];
  /** #894: разделы, где рассказчик пропустил все обязательные темы и ни одной не рассказал, — «Пропущено рассказчиком» */
  skippedBlocks: LifeBlock[];
  /** #894: пропущенные вопросы, о которых так и не рассказано, — для «Ответить на пропущенное» (id как в сессии) */
  skippedQuestions: string[];
}

/** Пункты, вопросов которых нет в банке v1 (newQuestion): семье без костяка их не задавали — в «завершена» не считаем. */
const V2_ONLY = new Set(SPINE.filter((i) => i.newQuestion).map((i) => i.id));

/**
 * Книга завершена: во всех разделах карты жизни все must-пункты рассказаны или осознанно пропущены.
 * «Нет имени» (рассказ есть, имени человека нет) — пункт закрыт: рассказ записан, имя дописывают в словаре имён.
 */
export function bookCompletion(input: BookCompletionInput): BookCompletion {
  const main = input.stories.filter((s) => !s.parent_story_id && s.question_id);
  const answered = [...main.filter((s) => s.status !== "skipped").map((s) => s.question_id!), ...(input.covered ?? [])];
  const skippedRaw = [...main.filter((s) => s.status === "skipped").map((s) => s.question_id!), ...(input.skipped ?? [])];
  const skipped = skippedRaw.map(baseQuestionId);
  const packs = recordedPacks(input.packs);
  // #1902: ничего ещё не рассказано — впереди весь костяк (первый вопрос заводит его в сессии): считаем все темы сразу, иначе
  // после первого рассказа «осталось» вырастает на три. Книга банка v1 с рассказами и без костяка — как раньше.
  const fresh = main.length === 0 && !input.covered?.length && !input.skipped?.length;
  const counted = (g: { item: string }) => Boolean(input.spine) || fresh || !V2_ONLY.has(g.item);
  const all = spineGaps({ packs, spine: input.spine ?? null, answered, skipped });
  const gaps = all.filter((g) => g.reason === "нет рассказа" && counted(g));
  const by = new Map<LifeBlock, number>();
  for (const g of gaps) by.set(g.block, (by.get(g.block) ?? 0) + 1);
  const sections = BLOCKS.filter((b) => by.has(b.id)).map((b) => ({ block: b.id, ru: b.ru, left: by.get(b.id)! }));
  // #894: раздел, где все обязательные темы пропущены и ни одна не рассказана (ни своим рассказом, ни разметкой)
  const must = mustItems(packs, input.spine ?? {}).filter((i) => counted({ item: i.id }));
  const told = new Set(answered.map(baseQuestionId));
  const skippedBlocks = BLOCKS.map((b) => b.id).filter((block) => {
    const items = must.filter((i) => i.block === block);
    const inBlock = all.filter((g) => g.block === block && g.reason === "пропущен");
    return items.length > 0 && inBlock.length === items.length && !main.some((s) => s.status !== "skipped" && blockOfQuestion(s.question_id!) === block);
  });
  const skippedQuestions = [...new Set(skippedRaw)].filter((id) => !told.has(baseQuestionId(id)));
  return { complete: gaps.length === 0, left: gaps.length, sections, skippedBlocks, skippedQuestions };
}

/** Раздел вопроса по id банка: «hardship-03», «traditions-01-koryo» → раздел до первого «-». */
const blockOfQuestion = (id: string): LifeBlock | null => {
  const head = id.split("-")[0] as LifeBlock;
  return BLOCKS.some((b) => b.id === head) ? head : null;
};

/**
 * «осталось 5 тем в 3 разделах» — без давления, только факт (страница книги и подарок). Л4b (#1304): на языке интерфейса
 * (ключи book.left.*; название раздела — из банка на этом языке), по умолчанию ru — как было.
 */
export function completionLeftText(c: Pick<BookCompletion, "left" | "sections">, locale: Locale = "ru"): string {
  const s = c.sections.length;
  const topics = translatePlural(locale, "book.left.topics", c.left);
  if (s !== 1) return translate(locale, "book.left.inSections", { topics, s });
  const one = c.sections[0]!;
  return translate(locale, "book.left.inSection", { topics, section: sectionName(one, locale) });
}

/** Л11b (#1453): название раздела карты жизни на языке интерфейса (ru — как раньше, `ru` раздела). */
export function sectionName(one: { block: string; ru: string }, locale: Locale = "ru"): string {
  return (BLOCKS.find((b) => b.id === one.block) as Record<string, string> | undefined)?.[locale] ?? one.ru;
}
