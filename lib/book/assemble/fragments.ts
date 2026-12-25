// #677 M2 (флаг multi_topic вместе с book_assembler): «Один ответ — несколько историй» в книге. Кусок ответа о другой
// главе переносится в свою главу: в исходной главе его нет, в своей — он есть, со ссылкой на исходный рассказ. Полный
// рассказ и его аудио в «Рассказах» не меняются — режем только источник главы (SourceStory), строки stories не трогаем.
//
// Откуда куски: разметка stories.touched (контракт #677 A — пишет интервью, M1): пункт костяка вне вопроса и quote —
// первые и последние ≤ 8 слов куска дословно из ответа. Строим здесь, при сборке главы, чистым кодом, без вызова ИИ:
//   1. находим кусок в расшифровке (ответ рассказчика) по quote.start … quote.end — неточно, по словам;
//   2. переносим его на текст после редактора: каждое предложение текста привязываем к месту в ответах (окно, где
//      больше всего его слов, — по порядку предложений), в кусок идут предложения, чьи слова в основном внутри куска;
//   3. проверяем надёжность: предложения куска идут подряд, покрывают ≥ половины слов куска, кусок — не весь рассказ,
//      не пересекается с другим куском в другую главу. Не нашли надёжно — кусок остаётся в исходной главе (лучше не
//      перенести, чем потерять), причина — в списке kept.
// #713: ответ на уточнение-экскурсию (интервью спросило о «чужой» истории, пока рассказчик «в ней») целиком — о пункте
// другой главы: он уходит в главу своего пункта вместе с куском, из-за которого его задали (excursionAnswers, blanket).
// Редактор часто заменяет слова монолога подробным рассказом из ответа — тогда по месту цитаты кусок в тексте не найти:
// ищем его по словам самого куска ответа (byWords), а не только по месту quote.
// Единица переноса — целое предложение текста после редактора: так «каждое предложение ровно в одной главе» проверяется
// напрямую (тест fragments.test.ts) — сумма источников глав рассказчика = все предложения всех его рассказов.
import { SPINE, spineItemsForQuestion, type SlotKind, type SpineItem } from "@/content/questions/spine";
import { parseDeepening, RECALL_FOREIGN } from "@/lib/interview/phrases/recall";
import { exactYearsRu } from "@/lib/pipeline/years";
import type { LifeBlock, StoryFact } from "@/lib/types";
import { fold, splitSentences, tokens } from "./metrics";
import { isKinWord, sameName } from "./source";

/** Запись разметки (#677 A). Кривое — отбрасываем (как .catch(undefined) у slots). */
export interface Touched {
  item: string;
  questionId?: string;
  level: "full" | "partial";
  missing: string[];
  cue: string;
  quote: { start: string; end: string };
}

/** Разметка истории — слитая по ответам (основной и уточнения): интервью хранит до 24 записей (mergeTouched). */
const MAX_TOUCHED = 24;
const QUOTE_WORDS = 8;

/** stories.touched → проверенный список. Не массив, нет пункта, уровня или начала цитаты — запись пропускаем. */
export function readTouched(raw: unknown): Touched[] {
  if (!Array.isArray(raw)) return [];
  const out: Touched[] = [];
  for (const x of raw) {
    if (out.length >= MAX_TOUCHED) break;
    if (!x || typeof x !== "object") continue;
    const r = x as Record<string, unknown>;
    const q = r.quote as Record<string, unknown> | undefined;
    const item = typeof r.item === "string" ? r.item.trim() : "";
    const level = r.level === "full" || r.level === "partial" ? r.level : null;
    const start = q && typeof q.start === "string" ? q.start.trim() : "";
    const end = q && typeof q.end === "string" ? q.end.trim() : "";
    if (!item || !level || !start) continue;
    out.push({
      item,
      ...(typeof r.questionId === "string" && r.questionId.trim() ? { questionId: r.questionId.trim() } : {}),
      level,
      missing: Array.isArray(r.missing) ? r.missing.filter((m): m is string => typeof m === "string").slice(0, 3) : [],
      cue: typeof r.cue === "string" ? r.cue.slice(0, 120) : "",
      quote: { start, end: end || start },
    });
  }
  return out;
}

// ---------------- слова ответа с местом ----------------

export interface Tok {
  /** слово, fold (нижний регистр, ё → е, казахские буквы → русские) */
  t: string;
  /** номер ответа */
  a: number;
  /** сквозная позиция во всех ответах */
  g: number;
  /** позиция в тексте ответа */
  from: number;
  to: number;
}

export function streamOf(answers: readonly string[]): Tok[] {
  const out: Tok[] = [];
  answers.forEach((text, a) => {
    for (const m of text.matchAll(/[\p{L}\p{N}]+/gu)) out.push({ t: fold(m[0]), a, g: out.length, from: m.index!, to: m.index! + m[0].length });
  });
  return out;
}

/** Основа слова для неточного совпадения: падежи и окончания («Уштобе / Уштобе,», «рис / рисе», «чеке / чек»). */
export const stem = (t: string) => (t.length <= 4 ? t : t.slice(0, 5));
export const sameWord = (a: string, b: string) => a === b || (a.length >= 4 && b.length >= 4 && stem(a) === stem(b));
/** Значимое слово для привязки предложений: от трёх букв (числа — любые). */
const content = (t: string) => t.length >= 3 || /^\d+$/.test(t);

/** F2: значимое слово цитаты; остальные — предлог, союз, частица («в», «на», «и», «я»). */
const hardWord = (t: string) => content(t);

/**
 * Где в ответе стоит последовательность слов цитаты: позиции начала с числом совпавших слов ≥ need. Совпадение — по
 * основе слова, допускаются пропуски (модель могла выбросить «ну», «значит»): слово цитаты ищем в окне 2 слов вперёд.
 * loose (F2, talkers 47304669585, конец цитаты «в совхоз»): только когда строгий поиск ничего не нашёл — в цитате с
 * предлогами и частицами считаются лишь значимые слова (от трёх букв, числа): предлог мог прозвучать другой
 * («на совхоз»), а у короткого конца он — половина цитаты.
 */
function findSeqOnce(stream: readonly Tok[], words: readonly string[], lo: number, hi: number, loose: boolean): { at: number; last: number; score: number }[] {
  if (!words.length) return [];
  const hardN = words.filter(hardWord).length;
  const soft = loose && hardN > 0 && hardN < words.length;
  const counted = soft ? hardN : words.length;
  const need = counted <= 2 ? counted : Math.ceil(counted * 0.75);
  const firstHard = words.find(hardWord);
  const out: { at: number; last: number; score: number }[] = [];
  for (let i = lo; i < hi; i++) {
    const t = stream[i]!.t;
    if (!sameWord(t, words[0]!) && !(words.length > 2 && sameWord(t, words[1]!)) && !(soft && sameWord(t, firstHard!))) continue;
    let p = i;
    let score = 0;
    let last = i;
    for (const w of words) {
      let hit = -1;
      for (let k = p; k < Math.min(hi, p + 3); k++) {
        if (stream[k]!.a !== stream[i]!.a) break;
        if (sameWord(stream[k]!.t, w)) {
          hit = k;
          break;
        }
      }
      if (hit >= 0) {
        if (!soft || hardWord(w)) score += 1;
        last = hit;
        p = hit + 1;
      }
    }
    if (score >= need) out.push({ at: i, last, score });
  }
  return out;
}

function findSeq(stream: readonly Tok[], words: readonly string[], lo: number, hi: number): { at: number; last: number; score: number }[] {
  const strict = findSeqOnce(stream, words, lo, hi, false);
  return strict.length ? strict : findSeqOnce(stream, words, lo, hi, true);
}

const TWICE = "начало куска встречается в расшифровке не один раз";

/**
 * Кусок в ответах: сквозные позиции первого и последнего слова. null — не нашли надёжно (и почему).
 * cue — слова рассказчика из куска (Touched.cue). Нужен, только когда начало цитаты повторяется в расшифровке (#727):
 *   • конец цитаты стоит в том же ответе лишь за одним из начал — кусок найден;
 *   • за несколькими — берём тот, в котором звучит cue; если такие куски вложены (кончаются одним словом) — самый
 *     короткий из них: лишнего из домашней главы не унесём;
 *   • иначе — не нашли надёжно, кусок остаётся на месте.
 */
export function locateQuote(answers: readonly string[], quote: Touched["quote"], cue?: string): { from: number; to: number; answer: number } | { error: string } {
  const stream = streamOf(answers);
  const startW = tokens(quote.start).slice(0, QUOTE_WORDS);
  const endW = tokens(quote.end).slice(-QUOTE_WORDS);
  if (!startW.length) return { error: "пустая цитата" };
  const starts = findSeq(stream, startW, 0, stream.length);
  if (!starts.length) return { error: "начало куска не найдено в расшифровке" };
  const best = Math.max(...starts.map((s) => s.score));
  const top = starts.filter((s) => s.score === best);
  /** Конец ищем в том же ответе, от начала куска; ближайший с лучшим совпадением. */
  const spanFrom = (s: { at: number; last: number }) => {
    const answerEnd = stream.findIndex((x) => x.a > stream[s.at]!.a);
    const hi = answerEnd < 0 ? stream.length : answerEnd;
    const ends = findSeq(stream, endW, s.at, hi);
    if (!ends.length) return null;
    const bestEnd = Math.max(...ends.map((e) => e.score));
    const e = ends.find((x) => x.score === bestEnd)!;
    return { from: s.at, to: Math.max(e.last, s.last), answer: stream[s.at]!.a };
  };
  if (top.length === 1) return spanFrom(top[0]!) ?? { error: "конец куска не найден в расшифровке" };
  const spans = top.map(spanFrom).filter((x): x is NonNullable<typeof x> => !!x);
  if (spans.length === 1) return spans[0]!;
  const cueW = tokens(cue ?? "").slice(0, QUOTE_WORDS);
  if (spans.length < 2 || cueW.length < 2) return { error: TWICE };
  const withCue = spans.filter((sp) => findSeq(stream, cueW, sp.from, sp.to + 1).some((c) => c.last <= sp.to));
  if (withCue.length === 1) return withCue[0]!;
  if (withCue.length > 1 && withCue.every((sp) => sp.to === withCue[0]!.to && sp.answer === withCue[0]!.answer)) return withCue.reduce((x, y) => (y.from > x.from ? y : x));
  return { error: TWICE };
}

// ---------------- предложения текста после редактора → место в ответах ----------------

export interface SentenceAnchor {
  /** предложение текста истории (как splitSentences) */
  text: string;
  /** номер абзаца текста */
  paragraph: number;
  /** доля значимых слов предложения, найденных в окне ответов (0…1) */
  score: number;
  /** сквозные позиции найденных слов в ответах */
  hits: number[];
}

interface Para {
  /** абзац, как в тексте */
  raw: string;
  /** разделитель ПОСЛЕ абзаца, как в тексте («\n», «\n\n») */
  sep: string;
  sentences: string[];
}

/** Текст → абзацы с разделителями и предложения (те же, что splitSentences у сборщика и проверок). */
function parasOf(text: string): Para[] {
  const parts = text.split(/(\n+)/);
  const out: Para[] = [];
  for (let i = 0; i < parts.length; i += 2) {
    const raw = parts[i] ?? "";
    const sep = parts[i + 1] ?? "";
    if (!raw.trim()) {
      if (out.length && sep) out[out.length - 1]!.sep += sep;
      continue;
    }
    out.push({ raw, sep, sentences: splitSentences(raw) });
  }
  return out;
}

/**
 * Привязка предложений к ответам: для каждого предложения — окно ответов, где больше всего его разных значимых слов
 * (окно не длиннее 2× слов предложения + 8). При равенстве — ближайшее к предыдущему предложению: редактор порядок
 * не меняет. Предложение, которого в ответах нет (связка редактора), получает score 0 и пустые hits.
 */
export function anchorSentences(text: string, answers: readonly string[]): SentenceAnchor[] {
  const stream = streamOf(answers);
  const where = new Map<string, number[]>();
  for (const x of stream) if (content(x.t)) where.set(stem(x.t), [...(where.get(stem(x.t)) ?? []), x.g]);
  const out: SentenceAnchor[] = [];
  let prev = 0;
  parasOf(text).forEach((p, paragraph) => {
    for (const sentence of p.sentences) {
      const words = [...new Set(tokens(sentence).filter(content).map(stem))];
      const hits: { g: number; w: number }[] = [];
      words.forEach((w, wi) => {
        for (const g of where.get(w) ?? []) hits.push({ g, w: wi });
      });
      hits.sort((a, b) => a.g - b.g);
      const span = 2 * tokens(sentence).length + 8;
      let best: { lo: number; hi: number; distinct: number; dist: number } | null = null;
      const count = new Map<number, number>();
      let lo = 0;
      for (let hi = 0; hi < hits.length; hi++) {
        count.set(hits[hi]!.w, (count.get(hits[hi]!.w) ?? 0) + 1);
        while (hits[hi]!.g - hits[lo]!.g > span) {
          const w = hits[lo]!.w;
          const c = (count.get(w) ?? 1) - 1;
          if (c) count.set(w, c);
          else count.delete(w);
          lo += 1;
        }
        const distinct = count.size;
        const dist = Math.abs((hits[lo]!.g + hits[hi]!.g) / 2 - prev);
        if (!best || distinct > best.distinct || (distinct === best.distinct && dist < best.dist)) best = { lo, hi, distinct, dist };
      }
      const score = words.length && best ? best.distinct / words.length : 0;
      const win = best ? hits.slice(best.lo, best.hi + 1).map((h) => h.g) : [];
      if (score >= 0.5 && win.length) prev = (win[0]! + win[win.length - 1]!) / 2;
      out.push({ text: sentence, paragraph, score, hits: score >= 0.5 ? win : [] });
    }
  });
  return out;
}

// ---------------- кусок ----------------

/** Предложение привязано к ответам уверенно — его место можно сравнивать с куском. */
const ANCHORED = 0.5;
/** Предложение в куске: такая доля его найденных слов — внутри куска. */
const INSIDE = 0.5;
/** Кусок покрыт текстом: такая доля разных значимых слов куска есть в выбранных предложениях. */
const COVERAGE = 0.5;

export interface Fragment {
  /** пункт костяка, из-за которого кусок уходит */
  item: string;
  level: Touched["level"];
  /** вопрос банка, под которым кусок встаёт в свою главу (порядок по костяку, подзаголовок) */
  questionId: string;
  /** глава, куда кусок уходит */
  block: LifeBlock;
  /** номера предложений текста истории (splitSentences по абзацам, сквозные) */
  sentences: number[];
  /** кусок ответа рассказчика (эталон «Голоса» для своей главы) */
  answer: { index: number; from: number; to: number; text: string };
  /**
   * #713: ещё куски ответов того же переноса — слова монолога, из-за которых задали экскурсию, когда редактор заменил
   * их рассказом из ответа на неё (в тексте их нет, а голос и эталон «Голоса» уходят с ответом).
   */
  more?: { index: number; from: number; to: number; text: string }[];
  /** #713: кусок — ответ на уточнение-экскурсию целиком (номер ответа) */
  excursion?: number;
}

/** Все куски ответов переноса: основной и дополнительные (#713). */
export const spansOf = (f: Pick<Fragment, "answer" | "more">): Fragment["answer"][] => [f.answer, ...(f.more ?? [])];

export interface StoryCut {
  fragments: Fragment[];
  /** куски, которые остались в исходной главе, — с причиной (видно в scores главы и в eval) */
  kept: { item: string; reason: string }[];
  /** #2012: куски нашлись, но остались дома проверкой «понятно без соседей» (standalone.ts) — рассказ остаётся своей главе */
  held?: true;
}

const itemById = new Map(SPINE.map((i) => [i.id, i]));

/** Вопрос, под которым кусок встаёт в главу пункта: вопрос из разметки, если он закрывает этот пункт, иначе основной. */
function questionFor(item: SpineItem, questionId?: string): string {
  if (questionId && spineItemsForQuestion(questionId).some((i) => i.id === item.id)) return questionId;
  return item.questions[0]!;
}

export interface CutInput {
  /** раздел, где рассказ записан */
  block: LifeBlock;
  /**
   * F2 (#790 п. 4): вопрос банка, на который отвечает рассказ, — его обязательные пункты своей главы держат при себе
   * фразу, на которую опирается кусок (см. homeMust). Нет — только по разметке.
   */
  questionId?: string | null;
  /** текст истории для главы (после редактора) */
  text: string;
  /** ответы рассказчика: основной, потом уточнения */
  answers: readonly string[];
  /** разметка истории и её уточнений (экскурсия пишет свою) */
  touched: readonly Touched[];
  /**
   * #713: уточнения «вопрос → ответ»; нет — как раньше, только по quote. Экскурсию узнаём по отметке интервью
   * excursion_item (#715), у уточнений без отметки — по тексту вопроса (запасной путь: строки до отметки).
   */
  followups?: readonly { question: string; answer: string; excursion_item?: string }[];
  /**
   * #713: cue тех же пунктов из других рассказов рассказчика. Пункт задет и раньше — интервью цитирует в экскурсии
   * первый cue (spine.deepen хранит его), а не слова этого рассказа.
   */
  cues?: readonly Pick<Touched, "item" | "cue">[];
}

// ---------------- #713: уточнение-экскурсия и кусок, переписанный редактором ----------------

/** Уточнение ссылается на уже сказанное: «Вы рассказывали: «…»» (экскурсия и углубление начинаются так). */
const RECALL_RU = /вы\s+(?:уже\s+)?(?:рассказывали|упоминали|говорили|вспоминали)/i;
/** Ф2 (#1649): уточнение на языке рассказа (kk / ko / en / uk / tr) ссылается на сказанное тем же образом — словарь каталога фраз. */
const RECALL = new RegExp(`${RECALL_RU.source}|${RECALL_FOREIGN.source}`, "iu");
/** Цитата вопроса — та же, что cue записи разметки: такая доля её слов есть в cue / quote. */
const SAME_CUE = 0.6;
const stemsOf = (text: string) => new Set(tokens(text).filter(content).map(stem));
const shareIn = (of: ReadonlySet<string>, inside: ReadonlySet<string>) => (of.size ? [...of].filter((w) => inside.has(w)).length / of.size : 0);

/**
 * Какие ответы на уточнения — ответы на экскурсию, и о каком пункте: номер ответа (как в answers) → пункт костяка.
 * Экскурсия — уточнение к той же истории о пункте ДРУГОЙ главы: «Вы рассказывали: «<cue>». <о недостающем>» (#677 B2).
 * Отдельной отметки у уточнения в строке истории нет (spine.excursion живёт в состоянии сессии, пока звучит вопрос),
 * поэтому узнаём по вопросу: он ссылается на сказанное, и его цитата — cue (или quote) записи разметки этой истории о
 * пункте другой главы (или cue того же пункта из более раннего рассказа — input.cues). Две записи подходят одинаково, а главы у них разные — не экскурсия (лучше не перенести).
 */
export function excursionAnswers(input: Pick<CutInput, "block" | "answers" | "touched" | "followups" | "cues">): Map<number, string> {
  const out = new Map<number, string>();
  const followups = input.followups ?? [];
  if (!followups.length) return out;
  const offset = Math.max(0, input.answers.length - followups.length);
  const place = (f: { answer: string }, i: number) => {
    const same = (j: number) => j >= 0 && !out.has(j) && (input.answers[j] ?? "").trim() === f.answer.trim();
    return same(offset + i) ? offset + i : input.answers.findIndex((_, j) => j >= offset && same(j));
  };
  // #715: отметка интервью — точный путь. Пункт своей главы или неизвестный — отметка не про перенос, пропускаем.
  followups.forEach((f, i) => {
    const item = f.excursion_item ? itemById.get(f.excursion_item) : undefined;
    if (!item || item.block === input.block || !f.answer?.trim()) return;
    const at = place(f, i);
    if (at >= 0) out.set(at, item.id);
  });
  if (!input.touched.length) return out;
  const foreign = input.touched.filter((t) => {
    const item = itemById.get(t.item);
    return item && item.block !== input.block;
  });
  followups.forEach((f, i) => {
    // отметка есть — текст вопроса не гадаем (и когда она о пункте своей главы: интервью знает точнее)
    if (f.excursion_item) return;
    const m = RECALL.exec(f.question ?? "");
    if (!m || !f.answer?.trim()) return;
    const quoted = [...f.question.matchAll(/«([^»]+)»/g)].map((x) => x[1]).join(" ");
    // Ф2 (#1649): углубление на языке рассказа (“…” у en / ko / tr) — цитата по словарю каталога; русский разбор не меняется
    const own = quoted ? null : parseDeepening(f.question);
    const said = stemsOf(quoted || (own && own.lang !== "ru" ? own.cue : "") || f.question.slice(m.index + m[0].length));
    if (said.size < 2) return;
    const scored = foreign
      .map((t) => {
        const earlier = (input.cues ?? []).filter((c) => c.item === t.item).map((c) => shareIn(said, stemsOf(c.cue)));
        return { t, score: Math.max(shareIn(said, stemsOf(t.cue)), shareIn(said, stemsOf(`${t.quote.start} ${t.quote.end}`)), ...earlier) };
      })
      .filter((x) => x.score >= SAME_CUE)
      .sort((x, y) => y.score - x.score);
    const best = scored[0];
    if (!best) return;
    const rival = scored.find((x) => x.score === best.score && itemById.get(x.t.item)!.block !== itemById.get(best.t.item)!.block);
    if (rival) return;
    const at = place(f, i);
    if (at >= 0) out.set(at, best.t.item);
  });
  return out;
}

/**
 * Редактор переписал кусок (#713): по месту цитаты в тексте его нет — ищем по словам самого куска ответа. Предложение
 * подходит, если его значимые слова в основном из куска (≥ 60 %, не меньше трёх; у короткого — все). Берём самую
 * полную цепочку подряд идущих таких предложений; две цепочки покрывают кусок одинаково — ненадёжно (null).
 */
function byWords(anchors: readonly SentenceAnchor[], want: ReadonlySet<string>): number[] | null {
  if (want.size < 3) return null;
  const fits = anchors.map((a) => {
    const w = stemsOf(a.text);
    const hit = [...w].filter((x) => want.has(x)).length;
    return w.size > 0 && hit >= Math.min(3, w.size) && hit / w.size >= 0.6;
  });
  const runs: { sentences: number[]; got: number }[] = [];
  for (let i = 0; i < fits.length; i++) {
    if (!fits[i]) continue;
    const sentences: number[] = [];
    while (i < fits.length && fits[i]) sentences.push(i++);
    const have = new Set(sentences.flatMap((k) => [...stemsOf(anchors[k]!.text)]));
    runs.push({ sentences, got: [...want].filter((x) => have.has(x)).length });
  }
  runs.sort((x, y) => y.got - x.got);
  if (!runs.length || (runs[1] && runs[1].got === runs[0]!.got)) return null;
  return runs[0]!.sentences;
}

/** Кусок ответа [from, to) без вырезанных кусков cuts того же ответа — что осталось, по порядку. */
function spanMinus(answer: string, index: number, cuts: readonly { index: number; from: number; to: number }[]): Fragment["answer"][] {
  const out: Fragment["answer"][] = [];
  let from = 0;
  const push = (to: number) => {
    const text = answer.slice(from, to).trim();
    if (/[\p{L}\p{N}]/u.test(text)) out.push({ index, from, to, text });
  };
  for (const c of cuts.filter((x) => x.index === index).sort((x, y) => x.from - y.from)) {
    if (c.from > from) push(c.from);
    from = Math.max(from, c.to);
  }
  if (from < answer.length) push(answer.length);
  return out;
}

const NOT_FOUND = "кусок не найден в тексте после редактора";
/** #745: кусок держится на оставленной фразе, а взять её с собой нельзя — остаётся на месте. */
export const LEANS = "держится на соседнем предложении";
/**
 * F2 (#790 п. 4, решение Данила 04.12): кусок держится на предыдущей фразе, а она несёт обязательный пункт своей главы —
 * пара остаётся дома. Это не промах раскладки, а правило: eval «Куски в нужной главе» такой кусок в счёт не берёт.
 */
export const HOME_PAIR = "держится на фразе с обязательным пунктом своей главы — пара остаётся";

/** Слова в начале фразы, которые её не открывают: междометия, частицы, «какой он был…». */
const FILLERS = new Set(["ой", "ох", "эх", "ах", "ай", "ну", "а", "и", "да", "вот", "так", "же", "ведь", "знаете", "знаешь", "какой", "какая", "какое", "какие"]);
/** Местоимение без имени рядом — о ком речь, сказано в предыдущей фразе. Ищем среди первых трёх слов («Стоял он возле шахты»). */
const PRONOUNS = new Set(["он", "она", "оно", "они", "это"]);
/** Связка с предыдущей фразой — только первым словом («Хотя, знаете…», «Потом переехали»). */
const LINKS = new Set(["там", "тогда", "хотя", "потом"]);

/** «Он / она / они» дальше первых трёх слов — о ком речь, должно быть сказано в этой же фразе раньше местоимения. */
const PERSONAL = new Set(["он", "она", "они"]);
/**
 * #783: то же местоимение в косвенной форме — «её руки пахли тестом», «у него был мотоцикл», «им тогда дали землю»,
 * «ему было семь», «их у нас было трое». Притяжательное «его отец» держится на предыдущей фразе так же: чей отец —
 * сказано там. Среди первых трёх слов их отдельно не ищем — только «до местоимения никто не назван».
 */
const OBLIQUE = new Set(["его", "её", "ее", "их", "ему", "ей", "им", "ими", "него", "неё", "нее", "ней", "нему", "нём", "них", "ним", "ними"]);
/** Слово с заглавной буквы после такого предлога — место, а не человек: «В Уштобе она готовила на всех». */
const BEFORE_PLACE = new Set(["в", "во", "на", "из", "под", "до", "через", "около", "возле", "над", "по", "из-под"]);

/**
 * Имена рассказа — слова с заглавной буквы не в начале предложения, в нижнем регистре: по ним первое слово фразы
 * («Валя, старшая, нас нянчила, она…») узнаётся как имя, даже когда за ним запятая.
 */
export function namesIn(text: string): Set<string> {
  const out = new Set<string>();
  for (const s of splitSentences(text)) for (const m of [...s.matchAll(/[\p{L}]+(?:-[\p{L}]+)*/gu)].slice(1)) if (/^\p{Lu}[\p{Ll}]{2,}/u.test(m[0])) out.add(m[0].toLowerCase());
  return out;
}

/** Слова, которыми фраза начинается, но которые никого не называют: «Когда…», «Каждое утро…», «После войны…». */
const NOT_A_NAME = new Set(
  "когда если как что чтобы пока после перед раньше сначала однажды каждый каждая каждое каждую каждые все всё всю весь еще ещё уже только даже очень тут здесь туда оттуда утром вечером днём днем ночью зимой летом осенью весной".split(" "),
);

/**
 * #745 (решение Данила 03.12): фраза начинается со слова-связки — «он», «она», «оно», «они», «это» (среди первых трёх
 * слов после междометий), «там», «тогда», «хотя», «потом» (первым словом), «а ещё». Такая фраза без предыдущей не
 * читается: «Стоял он возле шахты…», «Хотя, знаете, меня больше шахта тянула…», «Ой, какой он у меня был водитель…».
 * Находка Данила 04.12 (staging): «Хансик, кукси, чимчи — всё это она готовила…» открыл главу — «она» стоит шестым
 * словом, а кто она, сказано в оставленной фразе. Поэтому «он / она / они» ищем по всей фразе: местоимение без своего
 * имени — до него во фразе никто не назван — значит, фраза держится на предыдущей. #783: так же — косвенные формы
 * («её», «у него», «им», «ему», «их» — OBLIQUE). Назван:
 *   • словом родства или роли («мама», «омани», «бригадир»);
 *   • словом с заглавной буквы не в начале фразы и не после предлога места («В Уштобе она…» — место);
 *   • первым словом фразы, если оно не начинает перечень или вводный оборот (за ним нет запятой) и не служебное
 *     («Галю я встретил там же… — она приехала учительницей»; «Барак стоял у шахты, он…»), либо если так зовут кого-то
 *     в рассказе (names — namesIn(текст рассказа)).
 */
export function leansOnPrevious(sentence: string, names: ReadonlySet<string> = new Set()): boolean {
  const words = tokens(sentence);
  if (words[0] === "а" && (words[1] === "ещё" || words[1] === "еще")) return true;
  const head = words.filter((w, i) => !(FILLERS.has(w) && i < 6)).slice(0, 3);
  if (LINKS.has(head[0] ?? "") || head.some((w) => PRONOUNS.has(w))) return true;
  const raw = [...sentence.matchAll(/[\p{L}]+(?:-[\p{L}]+)*/gu)].map((m) => ({ w: m[0], end: m.index + m[0].length }));
  const at = raw.findIndex((x) => PERSONAL.has(x.w.toLowerCase()) || OBLIQUE.has(x.w.toLowerCase()));
  if (at < 0) return false;
  const known = (w: string) => [...names].some((n) => sameName(n, w.toLowerCase()));
  const named = raw.slice(0, at).some(({ w, end }, i) => {
    if (isKinWord(w)) return true;
    if (!/^\p{Lu}[\p{Ll}]{2,}/u.test(w)) return false;
    if (i > 0) return !BEFORE_PLACE.has(raw[i - 1]!.w.toLowerCase());
    const low = w.toLowerCase();
    if (known(w)) return true;
    return !/^\s*,/.test(sentence.slice(end)) && !NOT_A_NAME.has(low) && !FILLERS.has(low) && !LINKS.has(low) && !BEFORE_PLACE.has(low);
  });
  return !named;
}


/** Пункт обязательный — у общего банка или у какого-нибудь пакета (R6, T4): пакет семьи раскладка не знает. */
const isMust = (item: SpineItem) => item.level === "must" || Object.values(item.packLevel ?? {}).includes("must");

/** Слова о людях без имени, которые наполняют слот «кто был в семье» (R2, C1): «Родители мои из-под Посьета». */
const PEOPLE_WORDS = /^(родител|братья|братьев|сёстры|сестры|сестёр|дети|детей)/;

/**
 * F2 (#790 п. 4, решение Данила 04.12): несёт ли фраза слот обязательного пункта — того, что пункт собирает: человека
 * (слово родства, «родители», имя с заглавной не в начале фразы), место (слово с заглавной после предлога места), год.
 * Слоты-«текст» («черта», «случай») по словам не узнаём — такие пункты держит только разметка.
 */
function fillsSlot(sentence: string, kinds: ReadonlySet<SlotKind>): boolean {
  const raw = [...sentence.matchAll(/[\p{L}]+(?:-[\p{L}]+)*/gu)].map((m) => m[0]);
  const lower = (i: number) => raw[i]!.toLowerCase();
  const cap = (i: number) => /^\p{Lu}[\p{Ll}]/u.test(raw[i]!);
  const place = raw.some((_, i) => i > 0 && cap(i) && BEFORE_PLACE.has(lower(i - 1)));
  const person = raw.some((w, i) => isKinWord(w) || PEOPLE_WORDS.test(lower(i)) || (i > 0 && cap(i) && raw[i]!.length >= 3 && !BEFORE_PLACE.has(lower(i - 1))));
  const year = exactYearsRu(sentence).size > 0 || /(?<!\d)(1[89]\d{2}|20[0-4]\d)(?!\d)/.test(sentence);
  return (person && (kinds.has("name") || kinds.has("home_name") || kinds.has("list"))) || (place && kinds.has("place")) || (year && kinds.has("year"));
}

/**
 * Куски одной истории в другие главы. canMove(block) — можно ли унести кусок в главу этого раздела: true — да; строка —
 * нет, и это причина (она пишется в kept); false — нет, «в разделе ещё нет своих рассказов» (так было до #735; теперь
 * раздел без своих рассказов кусок принимает, и раскладка сервера false не возвращает).
 */
export function cutStory(input: CutInput, canMoveTo: (block: LifeBlock) => boolean | string): StoryCut {
  const noStories = (block: LifeBlock) => `в разделе «${block}» у рассказчика ещё нет своих рассказов — кусок остаётся`;
  /** null — можно; строка — причина, почему нельзя */
  const refusal = (block: LifeBlock): string | null => {
    const can = canMoveTo(block);
    return can === true ? null : typeof can === "string" ? can : noStories(block);
  };
  const canMove = (block: LifeBlock) => refusal(block) === null;
  let kept: StoryCut["kept"] = [];
  if (!input.touched.length && !(input.followups ?? []).some((f) => f.excursion_item)) return { fragments: [], kept };
  const stream = streamOf(input.answers);
  const anchors = anchorSentences(input.text, input.answers);
  const excursions = excursionAnswers(input);
  const sure = (a: SentenceAnchor) => a.score >= ANCHORED && a.hits.length > 0;
  const within = (a: SentenceAnchor, from: number, to: number) => a.hits.length > 0 && a.hits.filter((g) => g >= from && g <= to).length / a.hits.length >= INSIDE;
  /** Кусок ответа по позициям слов: до конца предложения ответа (точка, «!», «?», «…» сразу после последнего слова). */
  const spanOf = (from: number, to: number): Fragment["answer"] => {
    const piece = stream.slice(from, to + 1);
    const a = piece[0]!.a;
    const answer = input.answers[a]!;
    const fromChar = piece[0]!.from;
    const tail = /^[^\p{L}\p{N}]*?[.!?…]+/u.exec(answer.slice(piece[piece.length - 1]!.to))?.[0] ?? "";
    const toChar = piece[piece.length - 1]!.to + (tail.length <= 4 ? tail.length : 0);
    return { index: a, from: fromChar, to: toChar, text: answer.slice(fromChar, toChar).trim() };
  };
  /**
   * F2 (talkers 47304669585, W1 «В шестьдесят втором агрономом в совхоз»): кусок — часть ОДНОГО предложения текста. Конец
   * цитаты короткий («…в совхоз»), а фраза после запятой идёт дальше («…первый день в сапогах на чеке утонул») — внутри
   * куска меньше половины её слов, и правило «предложение в куске» (within) её не берёт, хотя слова куска стоят в ней
   * дословно. Единица переноса — целое предложение: берём его, если в нём почти весь кусок (≥ 75 % значимых слов куска,
   * не меньше двух) и только в нём одном, а кусок — заметная часть фразы (≥ трети её найденных слов): пары слов из длинной
   * фразы о другом не уносим.
   */
  const containing = (from: number, to: number): number | null => {
    const inner = stream.slice(from, to + 1).filter((x) => content(x.t)).map((x) => x.g);
    if (inner.length < 2) return null;
    const holders = anchors
      .map((a, i) => ({ i, a, n: inner.filter((g) => a.hits.includes(g)).length }))
      .filter((x) => sure(x.a) && x.n / inner.length >= 0.75 && x.n / x.a.hits.length >= 1 / 3);
    return holders.length === 1 ? holders[0]!.i : null;
  };
  /** Предложения, в которых стоит кусок ответа: по правилу within, иначе — одно предложение, где он целиком (F2). */
  const sentencesFor = (from: number, to: number): number[] => {
    const picked = anchors.map((a, i) => (sure(a) && within(a, from, to) ? i : -1)).filter((i) => i >= 0);
    if (picked.length) return picked;
    const one = containing(from, to);
    return one === null ? [] : [one];
  };
  /**
   * F2 (#790 п. 4, решение Данила 04.12): фразы, которые несут обязательный пункт СВОЕЙ главы, — кусок их с собой не уносит
   * («Родители мои из-под Посьета.» остаётся в «Корнях», даже когда «В тридцать седьмом их привезли…» держится на ней).
   * Пункт своей главы: из разметки (запись о пункте своей главы — по месту цитаты) или из вопроса, на который отвечает
   * рассказ (его обязательные пункты своей главы, по слотам: человек, место, год).
   */
  const homeMust = new Set<number>();
  for (const t of input.touched) {
    const item = itemById.get(t.item);
    if (!item || item.block !== input.block || !isMust(item)) continue;
    const at = locateQuote(input.answers, t.quote, t.cue);
    if (!("error" in at)) for (const i of sentencesFor(at.from, at.to)) homeMust.add(i);
  }
  const askedKinds = new Set<SlotKind>(
    (input.questionId ? spineItemsForQuestion(input.questionId) : []).filter((i) => i.block === input.block && isMust(i)).flatMap((i) => i.slots.map((x) => x.kind)),
  );
  const carriesHomeMust = (i: number) => homeMust.has(i) || (askedKinds.size > 0 && fillsSlot(anchors[i]!.text, askedKinds));
  const found: Fragment[] = [];
  /** #713: слова куска есть в ответе, а в тексте после редактора их нет — уйдут с ответом на экскурсию, если она о нём */
  const rewritten = new Map<string, Fragment["answer"]>();
  /** #713: пункты СВОЕЙ главы, о которых рассказчик сказал в ответе на экскурсию, — эти предложения остаются дома */
  const stay = new Set<number>();
  const staySpans: Fragment["answer"][] = [];
  for (const t of input.touched) {
    const item = itemById.get(t.item);
    if (!item) {
      kept.push({ item: t.item, reason: "нет такого пункта костяка" });
      continue;
    }
    if (item.block === input.block) {
      // пункт своей главы — переносить некуда; в ответе на экскурсию — не даём унести его вместе с ответом
      const at = excursions.size ? locateQuote(input.answers, t.quote, t.cue) : null;
      if (at && !("error" in at) && excursions.has(at.answer)) {
        anchors.forEach((a, i) => sure(a) && within(a, at.from, at.to) && stay.add(i));
        staySpans.push(spanOf(at.from, at.to));
      }
      continue;
    }
    if (!canMove(item.block)) {
      kept.push({ item: t.item, reason: refusal(item.block)! });
      continue;
    }
    const at = locateQuote(input.answers, t.quote, t.cue);
    if ("error" in at) {
      kept.push({ item: t.item, reason: at.error });
      continue;
    }
    const piece = stream.slice(at.from, at.to + 1);
    const want = new Set(piece.map((x) => x.t).filter(content).map(stem));
    const picked = anchors.map((a, i) => (sure(a) && within(a, at.from, at.to) ? i : -1)).filter((i) => i >= 0);
    let range: number[];
    /** F2: кусок — часть этого предложения; уходит всё предложение — и слова рассказчика (эталон «Голоса») всей фразы */
    let whole: number | null = null;
    if (picked.length) {
      const first = picked[0]!;
      const last = picked[picked.length - 1]!;
      range = Array.from({ length: last - first + 1 }, (_, k) => first + k);
      // между предложениями куска уверенно стоит чужое предложение — кусок в тексте не подряд
      if (range.some((i) => !picked.includes(i) && sure(anchors[i]!))) {
        kept.push({ item: t.item, reason: "кусок в тексте после редактора идёт не подряд" });
        continue;
      }
    } else {
      // F2: кусок — часть одного предложения (короткий конец цитаты) — переносим предложение целиком
      const one = containing(at.from, at.to);
      if (one !== null) whole = one;
      // #713: редактор переписал кусок (слова те же, место в тексте — у другого ответа) — ищем по словам куска
      const again = one !== null ? [one] : byWords(anchors, want);
      if (!again) {
        kept.push({ item: t.item, reason: NOT_FOUND });
        rewritten.set(t.item, spanOf(at.from, at.to));
        continue;
      }
      range = again;
    }
    if (range.length === anchors.length) {
      kept.push({ item: t.item, reason: "кусок — весь рассказ: рассказ остаётся в своей главе целиком" });
      continue;
    }
    const got = new Set(range.flatMap((i) => tokens(anchors[i]!.text).filter(content).map(stem)));
    const coverage = want.size ? [...want].filter((w) => got.has(w)).length / want.size : 0;
    if (coverage < COVERAGE) {
      kept.push({ item: t.item, reason: `текст после редактора покрывает кусок на ${Math.round(coverage * 100)} % — мало` });
      continue;
    }
    // F2: предложение целиком — кусок ответа от начала куска до последнего слова этой фразы в том же ответе
    const own = whole === null ? [] : anchors[whole]!.hits.filter((g) => stream[g]!.a === stream[at.from]!.a);
    const answerSpan = own.length ? spanOf(Math.min(at.from, ...own), Math.max(at.to, ...own)) : spanOf(at.from, at.to);
    found.push({ item: item.id, level: t.level, questionId: questionFor(item, t.questionId), block: item.block, sentences: range, answer: answerSpan });
  }
  // #713: ответ на экскурсию целиком — о пункте другой главы: уходит в главу своего пункта вместе с куском, из-за
  // которого её задали. Не уносит: предложения кусков в третьи главы (у них своя запись разметки) и пунктов своей главы.
  for (const [index, id] of excursions) {
    const item = itemById.get(id)!;
    // #715: экскурсия по отметке может быть о пункте без записи разметки в этой истории (его задел более ранний рассказ)
    const t = input.touched.find((x) => x.item === id);
    if (!canMove(item.block)) {
      if (!t) kept.push({ item: id, reason: refusal(item.block)! });
      continue; // у куска с записью разметки причина уже записана
    }
    const toks = stream.filter((x) => x.a === index);
    if (!toks.length) continue;
    const [lo, hi] = [toks[0]!.g, toks[toks.length - 1]!.g];
    const taken = new Set(found.filter((f) => f.block !== item.block).flatMap((f) => f.sentences));
    const picked = anchors.map((a, i) => (sure(a) && within(a, lo, hi) && !stay.has(i) && !taken.has(i) ? i : -1)).filter((i) => i >= 0);
    // связка редактора между двумя предложениями ответа уходит с ними
    const sentences = picked.flatMap((i, k) => {
      const next = picked[k + 1];
      const gap = next === undefined ? [] : Array.from({ length: next - i - 1 }, (_, d) => i + 1 + d);
      return gap.length && gap.every((g) => !sure(anchors[g]!) && !stay.has(g) && !taken.has(g)) ? [i, ...gap] : [i];
    });
    if (!sentences.length) {
      kept.push({ item: id, reason: "ответ на уточнение об этом не найден в тексте после редактора" });
      continue;
    }
    if (sentences.length === anchors.length) {
      kept.push({ item: id, reason: "ответ на уточнение — весь рассказ: рассказ остаётся в своей главе целиком" });
      continue;
    }
    const others = [...found.filter((f) => f.block !== item.block).map((f) => f.answer), ...staySpans];
    const spans = spanMinus(input.answers[index]!, index, others);
    // слова монолога, которые редактор заменил рассказом из этого ответа, уходят с ним (голос и эталон «Голоса»)
    const lost = rewritten.get(id);
    if (lost && lost.index !== index) {
      spans.push(lost);
      kept = kept.filter((k) => !(k.item === id && k.reason === NOT_FOUND));
    }
    if (!spans.length) continue;
    found.push({
      item: item.id,
      level: t?.level ?? "partial",
      questionId: questionFor(item, t?.questionId),
      block: item.block,
      sentences,
      answer: spans[0]!,
      ...(spans.length > 1 ? { more: spans.slice(1) } : {}),
      excursion: index,
    });
  }
  // #745, #752 (решения Данила 03–04.12): предложения, которые держатся друг за друга (второе начинается со
  // слова-связки: «…барак у нас был на четыре семьи… Стоял он возле шахты…»), не разлучаем — ни в главе-получателе, ни в
  // домашней. Пара «A, B» на границе куска:
  //   • размечено одно из двух (другое — нет) — кусок берёт соседнее предложение с собой, пара уходит вместе;
  //   • размечены оба и идут в одну главу — связь цела, ничего не делаем;
  //   • размечены оба в разные главы (или соседнее — о пункте своей главы) — пара остаётся на месте, оба куска — с причиной;
  //   • кусок открывает рассказ фразой-связкой или вместе с соседним стал бы всем рассказом — остаётся.
  // Ответ на экскурсию не трогаем: он отвечает на свой вопрос и идёт вместе с куском, из-за которого его задали.
  {
    const plain = () => found.filter((f) => f.excursion == null);
    /** куда размечено предложение: главы кусков, которые его держат (и тех, что уже оставлены на месте) */
    const left = new Map<number, LifeBlock[]>();
    const marks = (i: number) => [...new Set([...found.filter((f) => f.sentences.includes(i)).map((f) => f.block), ...(left.get(i) ?? [])])];
    const leave = (f: Fragment, reason: string = LEANS) => {
      const at = found.indexOf(f);
      if (at < 0) return;
      found.splice(at, 1);
      for (const i of f.sentences) left.set(i, [...(left.get(i) ?? []), f.block]);
      kept.push({ item: f.item, reason });
    };
    /** Голос и эталон «Голоса»: слова соседней фразы в том же ответе, вплотную к куску — до границы фразы ответа. */
    const stretch = (f: Fragment, i: number, back: boolean) => {
      const answer = input.answers[f.answer.index]!;
      const words = sure(anchors[i]!) ? anchors[i]!.hits.map((g) => stream[g]!).filter((x) => x.a === f.answer.index && (back ? x.from < f.answer.from : x.to > f.answer.to)) : [];
      if (!words.length) return;
      if (back) {
        let from = Math.min(...words.map((x) => x.from));
        // первое значимое слово фразы — не обязательно первое («Но справедливо…»): до начала фразы ответа
        const start = Math.max(...[...answer.slice(0, from).matchAll(/[.!?…]+["»)]*\s+/g)].map((m) => m.index! + m[0].length), 0);
        if (from - start <= 40) from = start;
        if (f.answer.from - from <= 400) f.answer = { ...f.answer, from, text: answer.slice(from, f.answer.to).trim() };
      } else {
        let to = Math.max(...words.map((x) => x.to));
        const tail = /^[^\p{L}\p{N}]*?[.!?…]+/u.exec(answer.slice(to))?.[0] ?? "";
        if (tail.length <= 4) to += tail.length;
        if (to - f.answer.to <= 400) f.answer = { ...f.answer, to, text: answer.slice(f.answer.from, to).trim() };
      }
    };
    const take = (f: Fragment, i: number, back: boolean) => {
      if (f.sentences.length + 1 >= anchors.length) return leave(f);
      f.sentences = back ? [i, ...f.sentences] : [...f.sentences, i];
      stretch(f, i, back);
    };
    // кусок открывает рассказ фразой-связкой: взять с собой нечего
    const names = namesIn(input.text);
    if (anchors.length && leansOnPrevious(anchors[0]!.text, names)) for (const f of plain().filter((x) => x.sentences.includes(0))) leave(f);
    for (let b = 1; b < anchors.length; b++) {
      if (!leansOnPrevious(anchors[b]!.text, names)) continue;
      const a = b - 1;
      const [ma, mb] = [marks(a), marks(b)];
      if (!ma.length && !mb.length) continue;
      const holders = (i: number) => plain().filter((f) => f.sentences.includes(i));
      if (ma.length && mb.length) {
        // оба размечены: в одну главу — вместе и так; в разные — пара остаётся на месте
        if (new Set([...ma, ...mb]).size > 1) for (const f of [...holders(a), ...holders(b)]) leave(f);
        continue;
      }
      // размечено одно: соседнее — о пункте своей главы (stay) — пара остаётся; иначе уходит вместе. F2 (#790 п. 4):
      // предыдущая фраза несёт обязательный пункт своей главы — пара тоже остаётся (кусок без неё открывался бы связкой)
      const [marked, other, back] = mb.length ? [b, a, true] : [a, b, false];
      for (const f of holders(marked)) {
        if (stay.has(other)) leave(f);
        else if (back && carriesHomeMust(other)) leave(f, HOME_PAIR);
        else take(f, other, back);
      }
    }
  }
  // пересечения: куски в одну главу сливаются; кусок в другую главу, задевший уже взятые предложения, остаётся
  found.sort((x, y) => x.sentences[0]! - y.sentences[0]! || x.item.localeCompare(y.item));
  const owner = new Map<number, LifeBlock>();
  const fragments: Fragment[] = [];
  for (const f of found) {
    if (f.sentences.some((i) => owner.has(i) && owner.get(i) !== f.block)) {
      kept.push({ item: f.item, reason: "кусок пересекается с куском в другую главу" });
      continue;
    }
    for (const i of f.sentences) owner.set(i, f.block);
    fragments.push(f);
  }
  // все куски вместе не должны унести весь рассказ
  if (fragments.length && owner.size >= anchors.length) {
    const last = fragments.pop()!;
    kept.push({ item: last.item, reason: "куски вместе — весь рассказ: последний остаётся в своей главе" });
  }
  return { fragments, kept };
}

// ---------------- текст частей ----------------

/** Текст истории без предложений из drop — абзацы и разделители как были; абзац без предложений исчезает. */
export function textWithout(text: string, drop: ReadonlySet<number>): string {
  let n = 0;
  const out: string[] = [];
  for (const p of parasOf(text)) {
    const keep = p.sentences.filter(() => !drop.has(n++));
    if (!keep.length) continue;
    out.push(keep.length === p.sentences.length ? p.raw.trim() : keep.join(" "));
    out.push(p.sep || "\n\n");
  }
  out.pop();
  return out.join("").trim();
}

/** Текст только из предложений take (по абзацам, как в истории). */
export function textOnly(text: string, take: ReadonlySet<number>): string {
  const total = parasOf(text).reduce((n, p) => n + p.sentences.length, 0);
  return textWithout(text, new Set(Array.from({ length: total }, (_, i) => i).filter((i) => !take.has(i))));
}

/** Все предложения текста по порядку — те же, что у textWithout / textOnly. */
export function sentencesOf(text: string): string[] {
  return parasOf(text).flatMap((p) => p.sentences);
}

/** Куски ответов, слитые по ответу: пересекающиеся и соседние — в один (два пункта на одни слова). */
export function mergeSpans(spans: readonly Fragment["answer"][], answers: readonly string[]): Fragment["answer"][] {
  const out: Fragment["answer"][] = [];
  for (const c of [...spans].sort((a, b) => a.index - b.index || a.from - b.from)) {
    const last = out[out.length - 1];
    if (last && last.index === c.index && c.from <= last.to + 1) {
      last.to = Math.max(last.to, c.to);
      last.text = answers[c.index]!.slice(last.from, last.to).trim();
    } else out.push({ ...c });
  }
  return out;
}

/** Ответ без вырезанных кусков (эталон «Голоса» исходной главы). */
export function answersWithout(answers: readonly string[], cuts: readonly Fragment["answer"][]): string[] {
  const merged = mergeSpans(cuts, answers);
  return answers.map((text, i) => {
    const mine = merged.filter((c) => c.index === i).sort((a, b) => b.from - a.from);
    let out = text;
    for (const c of mine) out = `${out.slice(0, c.from)} ${out.slice(c.to)}`;
    return out.replace(/[ \t]{2,}/g, " ").trim();
  });
}

const valueIn = (f: StoryFact, text: string) => {
  const words = (f.value.match(/[\p{L}][\p{L}-]*/gu) ?? []).filter((w) => w.length >= 3).map((w) => stem(fold(w)));
  if (!words.length) return false;
  const have = new Set(tokens(text).map(stem));
  return words.some((w) => have.has(w));
};

/**
 * Части текста, к которым относится факт: год факта звучит в части — по году (год точнее имени: «из-под Посьета» есть и
 * в «Родители мои из-под Посьета», а 1937 — только в куске о переезде); года нигде нет — по имени / месту (основа
 * слова). Пусто — факт нигде не звучит (модель edit вывела его сама): он остаётся у своей истории.
 */
export function factPlaces(f: StoryFact, texts: readonly string[]): number[] {
  if (f.year) {
    const byYear = texts.map((t, i) => (exactYearsRu(t).has(f.year!) ? i : -1)).filter((i) => i >= 0);
    if (byYear.length) return byYear;
  }
  return texts.map((t, i) => (valueIn(f, t) ? i : -1)).filter((i) => i >= 0);
}
