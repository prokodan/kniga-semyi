// «Книга записана целиком» (#532, решение Данила 01.12; строка в docs/DECISIONS.md): во ВСЕХ разделах карты жизни
// все must-пункты костяка (content/questions/spine.ts) закрыты — есть рассказ — или осознанно пропущены рассказчиком.
// Одна функция на весь продукт: подарок «История для самых маленьких» открывается по ней, «Сказка 2.0» по ней советует
// подождать. Правила пункта — те же, что у интервью и «пробелов» админки (lib/interview/spine.ts → spineGaps): пол,
// ветка «детей нет», слоты имён. Чистая функция без базы и ИИ (загрузка — lib/book/complete-db.ts).
import { BLOCKS } from "@/content/questions/blocks";
import { SPINE } from "@/content/questions/spine";
import { baseQuestionId, spineGaps, type SpineState } from "@/lib/interview/spine";
import { DEFAULT_CULTURE_PACKS, type LifeBlock, type Story } from "@/lib/types";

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
}

export interface BookCompletion {
  complete: boolean;
  /** Сколько обязательных тем ещё не рассказано (пропущенные — не в счёт: это осознанный выбор рассказчика) */
  left: number;
  /** Разделы, где ещё есть нерассказанные обязательные темы — в порядке книги */
  sections: { block: LifeBlock; ru: string; left: number }[];
}

/** Пункты, вопросов которых нет в банке v1 (newQuestion): семье без костяка их не задавали — в «завершена» не считаем. */
const V2_ONLY = new Set(SPINE.filter((i) => i.newQuestion).map((i) => i.id));

/**
 * Книга завершена: во всех разделах карты жизни все must-пункты рассказаны или осознанно пропущены.
 * «Нет имени» (рассказ есть, имени человека нет) — пункт закрыт: рассказ записан, имя дописывают в словаре имён.
 */
export function bookCompletion(input: BookCompletionInput): BookCompletion {
  const main = input.stories.filter((s) => !s.parent_story_id && s.question_id);
  const answered = main.filter((s) => s.status !== "skipped").map((s) => s.question_id!);
  const skipped = [...main.filter((s) => s.status === "skipped").map((s) => s.question_id!), ...(input.skipped ?? [])].map(baseQuestionId);
  const packs = input.packs?.length ? input.packs : DEFAULT_CULTURE_PACKS;
  const gaps = spineGaps({ packs, spine: input.spine ?? null, answered, skipped }).filter(
    (g) => g.reason === "нет рассказа" && (input.spine || !V2_ONLY.has(g.item)),
  );
  const by = new Map<LifeBlock, number>();
  for (const g of gaps) by.set(g.block, (by.get(g.block) ?? 0) + 1);
  const sections = BLOCKS.filter((b) => by.has(b.id)).map((b) => ({ block: b.id, ru: b.ru, left: by.get(b.id)! }));
  return { complete: gaps.length === 0, left: gaps.length, sections };
}

/** «осталось 5 тем в 3 разделах» — без давления, только факт (страница книги и подарок). */
export function completionLeftText(c: Pick<BookCompletion, "left" | "sections">): string {
  const n = c.left;
  const s = c.sections.length;
  const one = n % 10 === 1 && n % 100 !== 11;
  const few = [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100);
  const head = one ? `осталась ${n} тема` : few ? `остались ${n} темы` : `осталось ${n} тем`;
  const where = s === 1 ? `в разделе «${c.sections[0]!.ru}»` : `в ${s} разделах`;
  return `${head} ${where}`;
}
