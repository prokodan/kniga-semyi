// #492 (решение Данила 02.12) — пробелы собранной главы → вопросы интервью.
//
// Сборщик пишет пустые обязательные пункты раздела в book_chapters.gaps ([{ item, title, questions }], формат его —
// lib/book/assemble/source.ts chapterGaps, здесь только читаем). Интервью спрашивает о них этого же рассказчика:
//   • не больше GAPS_PER_SESSION вопросов за сессию и только когда обязательные пункты текущего раздела позади;
//   • только по разделам, у которых глава уже собрана (есть строка book_chapters);
//   • никогда про тяжёлые темы: раздел «Трудные времена», пункты с исторической темой и бережные пункты (супруг —
//     вдовство, развод) не спрашиваем совсем; уточнение к рассказу, где звучит утрата, война, голод или репрессии, — тоже;
//   • от чего рассказчик отказался («пропустить», «не хочу») — не спрашиваем;
//   • о чём уже спросили (spine.asked — во всех сессиях рассказчика) — второй раз не спрашиваем.
// Когда и кому — решает этот файл и движок (lib/interview/engine.ts), без ИИ. Модель, как и раньше, только пишет
// формулировку вопроса (вход next_question тот же: пометка «пробел главы» идёт в существующее необязательное note).
//
// Три вида пробелов:
//   empty — обязательный пункт без единой истории (из book_chapters.gaps): задаём вопрос банка этого пункта;
//   name  — рассказ о маме / папе есть, а имени нет (в gaps такого поля нет — берём из слотов костяка и текста рассказа):
//           один вопрос об имени, ответ дописывается к тому же рассказу;
//   year  — рассказ есть, а года нет (то же: слоты и текст рассказа): один вопрос о годе, ответ — к тому же рассказу.
// Чистые функции без базы и ИИ — их гоняют тесты и симулятор (eval/sim/full-book.ts).
import { nameSlotAction } from "@/content/questions/spine";
import type { LifeBlock, Question } from "@/lib/types";
import { isClosed, type SessionState } from "./policy";
import { TOPIC_LEXICON, askable, baseQuestionId, detectName, mustItems, nameAskText, parseYear, slotId, type FamilyItem, type SpineCtx } from "./spine";

/** Решение Данила 02.12: не больше двух вопросов по пробелам за сессию. */
export const GAPS_PER_SESSION = 2;

export type GapKind = "empty" | "name" | "year";

/** Строка собранной главы: раздел и его пробелы (как записал сборщик). Лишние поля пробела не читаем. */
export interface ChapterGapsRow {
  block: LifeBlock;
  gaps: readonly { item: string; title?: string; questions?: readonly string[] }[];
}

/** Основной рассказ рассказчика: на какой вопрос, в каком он состоянии и что сказано (ответ + ответы на уточнения). */
export interface TellerStory {
  id: string;
  questionId: string | null;
  status: string;
  answer: string;
}

export interface GapSource {
  chapters: readonly ChapterGapsRow[];
  stories: readonly TellerStory[];
}

export interface GapAsk {
  /** «R4:empty» — так пробел записан в spine.asked */
  key: string;
  kind: GapKind;
  item: FamilyItem;
  question: Question;
  /** name / year: рассказ, к которому допишется ответ */
  storyId?: string;
  /** name / year: текст вопроса (без ИИ) */
  text?: string;
}

export const gapKey = (item: string, kind: GapKind) => `${item}:${kind}`;

// ---------------- тяжёлые темы ----------------

/** Раздел, по которому вопросов-пробелов нет совсем. */
export const HEAVY_BLOCKS: readonly LifeBlock[] = ["hardship"];

const L = "(?<![\\p{L}])";
const R = "(?![\\p{L}])";
/** Утраты и репрессии в словах рассказчика. Ловит лишнее («пионерский лагерь») — тогда просто не спрашиваем. */
export const LOSS = new RegExp(
  `${L}(умер(?:ла|ли|ш\\p{L}*)?${R}|умира\\p{L}*|помер\\p{L}*|погиб\\p{L}*|похорон\\p{L}*|хорони\\p{L}*|схорони\\p{L}*|скончал\\p{L}*|` +
    `не\\s+стало|не\\s+вернул\\p{L}*|пропал\\p{L}*\\s+без\\s+вести|овдове\\p{L}*|вдов\\p{L}*|сирот\\p{L}*|детдом\\p{L}*|развел\\p{L}*|разв[её]л\\p{L}*|развод\\p{L}*|` +
    `репресс\\p{L}*|арестова\\p{L}*|расстрел\\p{L}*|посадили|забрали\\s+ночью|лагер(?:ь|я|е|ю|ем|ях|ей)${R}|ссылк\\p{L}*|сослали|` +
    `раскулач\\p{L}*|голод\\p{L}*|қайтыс\\p{L}*|қаза\\s+бол\\p{L}*)`,
  "iu",
);
const HEAVY_TOPICS = ["war", "asharshylyk", "deportation_1937", "zheltoksan"] as const;

/** В рассказе звучит тяжёлое: утрата, репрессии, война, голод, переселение, Желтоқсан. */
export function isHeavyText(text: string): boolean {
  const t = text.replace(/ё/g, "е");
  return LOSS.test(t) || LOSS.test(text) || HEAVY_TOPICS.some((topic) => TOPIC_LEXICON[topic].test(text));
}

/** Пункт, о котором вопрос-пробел не задаём никогда: «Трудные времена», историческая тема, бережный пункт. */
export function isHeavyItem(item: Pick<FamilyItem, "block" | "history" | "gentle">): boolean {
  return HEAVY_BLOCKS.includes(item.block) || Boolean(item.history) || Boolean(item.gentle);
}

// ---------------- год ----------------

/**
 * Вопрос о годе к рассказу обязательного пункта — без ИИ. Только пункты, где год нужен главе (хронология, подписи) и
 * вопрос звучит естественно; у остальных пробела «нет года» не бывает. Тексты — на вычитку Владу (как PERSON в spine.ts).
 */
export const YEAR_ASK: Record<string, { slot: string; text: string }> = {
  R1: { slot: "year", text: "В каком году вы родились?" },
  C1: { slot: "years", text: "В какие годы вы жили в доме своего детства? Хотя бы примерно." },
  Y1: { slot: "years", text: "В какие годы вы учились в школе? Хотя бы примерно." },
  Y2: { slot: "year", text: "В каком году вы пошли учиться дальше или работать? Хотя бы примерно." },
  W1: { slot: "since", text: "С какого года вы работали по своей профессии? Хотя бы примерно." },
  L2: { slot: "years", text: "В каких годах родились ваши дети?" },
};

/** В рассказе назван год: полный цифрами («1949») или словами («в сорок девятом»). «С 61-го» годом не считаем. */
export function hasYear(text: string): boolean {
  return /(?<!\d)(1[89]\d\d|20[0-2]\d)(?!\d)/.test(text) || parseYear(text) !== null;
}

// ---------------- очередь ----------------

const LIVE = (s: TellerStory) => s.status !== "skipped" && s.status !== "failed";
const on = (s: TellerStory, questions: readonly string[]) => Boolean(s.questionId) && (questions.includes(s.questionId!) || questions.includes(baseQuestionId(s.questionId!)));

/**
 * Очередь вопросов по пробелам этого рассказчика — по порядку: сначала пустые пункты, потом имена, потом годы; внутри —
 * по костяку. Лимит сессии и момент («после обязательных пунктов раздела») — у движка; здесь — что вообще можно спросить.
 *
 * `find` — вопрос банка семьи по id из костяка (у пакетного слоя id может быть «traditions-01-koryo»);
 * `inSession` — вопрос есть в банке сессии: открытый вопрос интервью задаст само, своим чередом.
 */
export function gapQueue(input: {
  source: GapSource;
  state: SessionState;
  ctx: SpineCtx;
  find: (id: string) => Question | undefined;
  inSession: (id: string) => boolean;
  /** [И1] #1697: имя близкого уже названо в рассказе о нём; нет — первое «звали X» (чьё бы оно ни было), как раньше */
  named?: (answer: string, itemId: string) => boolean;
}): GapAsk[] {
  const { source, state, ctx, find, inSession } = input;
  const named = input.named ?? ((answer) => detectName(answer, false) !== null);
  const { spine, packs } = ctx;
  const asked = new Set(spine.asked ?? []);
  const assembled = new Set(source.chapters.map((c) => c.block));
  // обязательные пункты этого рассказчика («детей нет» — без детей и внуков, как у пробелов для админки) в собранных главах
  const items = mustItems(packs, spine).filter((i) => assembled.has(i.block) && !isHeavyItem(i));
  const byId = new Map(items.map((i) => [i.id, i]));
  const order = (a: GapAsk, b: GapAsk) => items.indexOf(a.item) - items.indexOf(b.item);
  const refused = (q: Question, item: FamilyItem) =>
    (state.skipped_question_ids ?? []).includes(q.id) || source.stories.some((s) => s.status === "skipped" && on(s, [item.questions[0]!]));
  const fits = (q: Question) => askable(q, ctx) !== null;

  // 1. пустой обязательный пункт — из book_chapters.gaps
  const empty: GapAsk[] = [];
  for (const row of source.chapters) {
    for (const g of row.gaps ?? []) {
      const item = byId.get(g.item);
      const key = gapKey(g.item, "empty");
      if (!item || item.block !== row.block || asked.has(key) || empty.some((e) => e.key === key)) continue;
      // #677 B7 (флаг multi_topic): пункт рассказан в другом ответе или уже углублён — пробелом его не спрашиваем
      if (asked.has(`${g.item}:told`) || asked.has(`${g.item}:deepen`)) continue;
      // запись сборщика могла устареть: рассказ на этот пункт уже есть (ещё в конвейере или глава не пересобрана)
      if (source.stories.some((s) => LIVE(s) && on(s, item.questions))) continue;
      const question = find(item.questions[0]!);
      if (!question || refused(question, item) || !fits(question)) continue;
      // открытый или отложенный «позже» вопрос интервью задаст само — не дважды
      if (inSession(question.id) && !isClosed(state, question.id)) continue;
      empty.push({ key, kind: "empty", item, question });
    }
  }

  // 2–3. рассказ есть, а имени / года нет — уточнение к этому рассказу
  const names: GapAsk[] = [];
  const years: GapAsk[] = [];
  const filled = spine.slots ?? {};
  for (const item of items) {
    const story = source.stories.find((s) => LIVE(s) && on(s, [item.questions[0]!]));
    const question = find(item.questions[0]!);
    if (!story || !question || !story.answer.trim() || isHeavyText(story.answer) || !fits(question)) continue;
    // идёт уточнение по этому же рассказу — не вмешиваемся
    if (state.current_story_id === story.id) continue;

    const nameText = nameAskText(item.id, spine);
    const nameKey = gapKey(item.id, "name");
    if (
      nameText &&
      !asked.has(nameKey) &&
      !(spine.name_asked ?? []).includes(item.id) &&
      nameSlotAction({ value: filled[slotId(item.id, "name")]?.value ?? null, clear: true }) === "ask" &&
      !named(story.answer, item.id)
    ) {
      names.push({ key: nameKey, kind: "name", item, question, storyId: story.id, text: nameText });
    }

    const y = YEAR_ASK[item.id];
    const yearKey = gapKey(item.id, "year");
    if (y && !asked.has(yearKey) && !filled[slotId(item.id, y.slot)] && !(item.id === "R1" && spine.birth_year != null) && !hasYear(story.answer)) {
      years.push({ key: yearKey, kind: "year", item, question, storyId: story.id, text: y.text });
    }
  }
  return [...empty.sort(order), ...names.sort(order), ...years.sort(order)];
}

// ---------------- слова движка ----------------

export const GAP_PHRASES = {
  /** Возврат к собранной главе с новым вопросом */
  back: (title: string) => `Давайте ненадолго вернёмся к главе «${title}» — там осталось место, о котором я ещё не спросила.`,
  /** Второй вопрос подряд о той же главе — без повторения длинной фразы */
  more: "И ещё один вопрос к этой главе.",
  /** Возврат к уже записанному рассказу — уточнить имя или год */
  detail: (title: string) => `Давайте ненадолго вернёмся к главе «${title}» — хочу уточнить одну деталь.`,
} as const;

/** Пометка для next_question (существующее необязательное поле spine.questions[].note). */
export const gapNote = (title: string) =>
  `пробел главы «${title}»: в собранной главе об этом пока ничего нет — задайте один короткий вопрос, без отсылок к прошлым ответам`;

/** Год из ответа на вопрос о годе → слот пункта (и год рождения для R1). null — года в ответе нет. */
export function yearFromAnswer(itemId: string, text: string): { slot: string; year: number } | null {
  const y = YEAR_ASK[itemId];
  if (!y) return null;
  const d = text.match(/(?<!\d)(1[89]\d\d|20[0-2]\d)(?!\d)/);
  const year = d ? Number(d[1]) : parseYear(text);
  return year ? { slot: slotId(itemId, y.slot), year } : null;
}
