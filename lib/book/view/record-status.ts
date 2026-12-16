// 1B (флаг record_loop, решение Данила 07.12): статусы глав и веха книги. «Книга записана» — веха (lib/book/complete.ts,
// complete = true), она не откатывается; статусы глав — отдельный слой поверх тех же данных, что и веха (рассказы,
// пропуски и разметка ВСЕХ сессий рассказчика — lib/book/complete-db.ts → loadCompletionInput). Чистые функции без базы.
//
// Статус главы (раздела карты жизни) — по must-пунктам костяка (правила пункта — spineGaps, как у вехи) и вопросам главы:
//  • recorded    «записано»               — все must-пункты главы рассказаны или закрыты монологом (или осознанно
//                                           пропущены — веха их принимает), и главу не дополняют;
//  • skipped     «пропущено рассказчиком» — в главе ни одного рассказа и ничего не закрыто, все must-пункты пропущены;
//  • adding      «дополняется (k из n)»   — в главе остались пропущенные вопросы и есть рассказ, записанный ПОСЛЕ
//                                           пропуска: о вопросе, который раньше пропустили (пропуск остался в прошлой
//                                           сессии), или любой рассказ в главе, где все must-пункты были пропущены;
//                                           n — вопросы главы в банке семьи, k — рассказанные (своим рассказом или монологом);
//  • not_started «ещё не начато»          — только до вехи: в главе нет своих рассказов и пропусков.
// До вехи у начатой, но не записанной главы статуса записи нет (null) — оглавление показывает, как сейчас.
import { BLOCKS } from "@/content/questions/blocks";
import { SPINE } from "@/content/questions/spine";
import type { BookCompletionInput, CompletionStory } from "@/lib/book/complete";
import { bankForPacks } from "@/lib/interview/bank";
import { baseQuestionId, mustItems, spineGaps } from "@/lib/interview/spine";
import { translate, translatePlural } from "@/lib/i18n/translate";
import type { Locale } from "@/lib/i18n/locales";
import { DEFAULT_CULTURE_PACKS, type LifeBlock } from "@/lib/types";

export type ChapterRecordStatus = "recorded" | "skipped" | "adding" | "not_started";

export interface ChapterRecord {
  block: LifeBlock;
  status: ChapterRecordStatus | null;
  /** Рассказанные вопросы главы (k): своим рассказом или монологом */
  told: number;
  /** Вопросы главы в банке семьи (n) */
  total: number;
}

/** Рассказ для статусов: раздел (если известен) — иначе по id вопроса. */
export type RecordStory = CompletionStory & { block?: LifeBlock | null };

export interface ChapterRecordsInput extends Omit<BookCompletionInput, "stories"> {
  stories: readonly RecordStory[];
  /** Веха: книга записана (bookCompletion(...).complete) */
  complete: boolean;
}

/** Пункты новых вопросов v2 семье без костяка (банк v1) не задавали — как у вехи (lib/book/complete.ts). */
const V2_ONLY = new Set(SPINE.filter((i) => i.newQuestion).map((i) => i.id));

/** Раздел вопроса по id банка: «hardship-03», «traditions-01-koryo» → раздел до первого «-». */
function blockOfQuestion(id: string | null | undefined): LifeBlock | null {
  const head = id?.split("-")[0] as LifeBlock | undefined;
  return head && BLOCKS.some((b) => b.id === head) ? head : null;
}

/** Статусы всех восьми глав карты жизни — в порядке книги. */
export function chapterRecords(input: ChapterRecordsInput): ChapterRecord[] {
  const packs = input.packs?.length ? input.packs : DEFAULT_CULTURE_PACKS;
  const spine = input.spine ?? null;
  const bank = bankForPacks(packs, "ru", { bookAssembler: Boolean(spine) });
  const counted = (item: string) => Boolean(spine) || !V2_ONLY.has(item);
  const main = input.stories.filter((s) => !s.parent_story_id && s.question_id);
  const told = main.filter((s) => s.status !== "skipped");
  const answered = [...told.map((s) => s.question_id!), ...(input.covered ?? [])];
  const toldIds = new Set(answered.map(baseQuestionId));
  // пропуски всех сессий и ответы-отказы: вопрос, о котором рассказали ПОСЛЕ пропуска, остаётся в пропусках прошлой сессии
  const skippedEver = new Set([...main.filter((s) => s.status === "skipped").map((s) => s.question_id!), ...(input.skipped ?? [])].map(baseQuestionId));
  const gaps = spineGaps({ packs, spine, answered, skipped: [...skippedEver] }).filter((g) => counted(g.item));
  const must = mustItems(packs, spine ?? {}).filter((i) => counted(i.id));
  const blockOf = (s: RecordStory) => (s.block && BLOCKS.some((b) => b.id === s.block) ? s.block : blockOfQuestion(s.question_id));

  return BLOCKS.map(({ id: block }) => {
    const items = must.filter((i) => i.block === block);
    const missing = gaps.filter((g) => g.block === block && g.reason === "нет рассказа").length;
    const mustSkipped = gaps.filter((g) => g.block === block && g.reason === "пропущен").length;
    const allMustSkipped = items.length > 0 && items.every((i) => skippedEver.has(i.questions[0]!));
    const questions = [...new Set(bank.inBlock(block).map((q) => baseQuestionId(q.id)))];
    const total = questions.length;
    const k = questions.filter((id) => toldIds.has(id)).length;
    const skippedLeft = questions.filter((id) => skippedEver.has(id) && !toldIds.has(id)).length;
    const stories = told.filter((s) => blockOf(s) === block);
    const reopened = stories.some((s) => skippedEver.has(baseQuestionId(s.question_id!)));
    const status: ChapterRecordStatus | null =
      stories.length === 0 && k === 0 && items.length > 0 && mustSkipped === items.length
        ? "skipped"
        : skippedLeft > 0 && stories.length > 0 && (reopened || allMustSkipped)
          ? "adding"
          : missing === 0 && (input.complete || items.length > 0 || stories.length > 0)
            ? "recorded"
            : !input.complete && stories.length === 0 && skippedLeft === 0
              ? "not_started"
              : null;
    return { block, status, told: k, total };
  });
}

/**
 * Подпись статуса главы в оглавлении — тёплая, коротко (курсивом, как «рассказами» / «глава»). #1177: язык — по ключам словаря
 * (lib/i18n/dict/<язык>/book-status.ts); без locale — по-русски, как раньше.
 */
export function chapterRecordLabel(r: Pick<ChapterRecord, "status" | "told" | "total">, locale: Locale = "ru"): string | null {
  switch (r.status) {
    case "recorded":
      return translate(locale, "book.status.recorded");
    case "skipped":
      return translate(locale, "book.status.skipped");
    case "adding":
      return translate(locale, "book.status.adding", { told: r.told, total: r.total });
    case "not_started":
      return translate(locale, "book.status.notStarted");
    default:
      return null;
  }
}

/** Шапка хаба после вехи: «Книга записана» / «Книга записана · дополняется». До вехи — null (как сейчас). */
export function bookMilestoneText(complete: boolean, chapters: readonly Pick<ChapterRecord, "status">[], locale: Locale = "ru"): string | null {
  if (!complete) return null;
  return translate(locale, chapters.some((c) => c.status === "adding") ? "book.milestone.adding" : "book.milestone.recorded");
}

/** Сводка под шапкой: «8 глав: 6 записано · 1 пропущено · 1 дополняется» (нулевые не показываем). Только после вехи. */
export function chapterSummaryText(complete: boolean, chapters: readonly Pick<ChapterRecord, "status">[], locale: Locale = "ru"): string | null {
  if (!complete || chapters.length === 0) return null;
  const n = (s: ChapterRecordStatus) => chapters.filter((c) => c.status === s).length;
  const parts = [
    [n("recorded"), "book.summary.recorded"],
    [n("skipped"), "book.summary.skipped"],
    [n("adding"), "book.summary.adding"],
  ] as const;
  const shown = parts.filter(([k]) => k > 0).map(([k, key]) => translate(locale, key, { n: k }));
  return translate(locale, "book.summary.line", { chapters: translatePlural(locale, "book.summary.chapters", chapters.length), parts: shown.join(" · ") });
}

/** Вторая кнопка хаба: после вехи с пропущенной главой — «Записать пропущенную главу», иначе «Ответить на пропущенное». */
export function skippedButtonText(
  loop: { complete: boolean; chapters?: readonly Pick<ChapterRecord, "status">[]; skippedBlocks: readonly LifeBlock[] },
  locale: Locale = "ru",
): string {
  const chapterSkipped = loop.chapters ? loop.chapters.some((c) => c.status === "skipped") : loop.skippedBlocks.length > 0;
  return translate(locale, loop.complete && chapterSkipped ? "book.skippedButton.chapter" : "book.skippedButton.questions");
}
