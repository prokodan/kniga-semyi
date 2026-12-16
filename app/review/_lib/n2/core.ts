// Л2e (#1306, флаг review_v2): Н2 — три новых типа задания носителю. Чистая логика без server-only и node:* — её читают
// страница носителя (клиент), админка «Языки», разбор и тесты.
//
//   book_compare — «Книга: сравнение»: две версии одной главы вслепую (сборка двумя путями Л2b-1: на языке рассказа и через
//                  русский; только вымышленные персонажи). Карточка = глава: source_text — версия «А», model_text — «Б»,
//                  prompt_version = «cmp:<путь А>|<путь Б>» (какой путь где — знает только сервер, носителю не уходит).
//                  Ответ: какая «звучит как живой человек» (a | b | same) + отметки ошибок (фрагмент текста и сторона).
//   asr          — «Нас понимают?»: 5 коротких подсказок на языке носителя; он наговаривает ответ → видит расшифровку →
//                  правит. Кейс (что услышали / что сказано) — в eval/asr-cases; только с галочкой согласия (решение 16.12),
//                  без неё запись не начинается. Аудио не храним.
//   dialog       — «Живой диалог»: смоделированное интервью вымышленного персонажа на языке (мостики и уточнения Л2a);
//                  каждая реплика ведущего — «естественно / понятно / уважительно» (да / нет).
// Ответ — review_feedback.terms.n2 (paragraph = -1), как у v2 (terms.v2).
import type { ReviewTaskLang } from "@/lib/types";

export const N2_KINDS = ["book_compare", "asr", "dialog"] as const;
export type N2Kind = (typeof N2_KINDS)[number];
export const isN2Kind = (v: unknown): v is N2Kind => typeof v === "string" && (N2_KINDS as readonly string[]).includes(v);

export const N2_KIND_RU: Readonly<Record<N2Kind, string>> = {
  book_compare: "Книга: сравнение",
  asr: "Нас понимают?",
  dialog: "Живой диалог",
};

export const N2_ANSWER_KEY = "n2";
export const N2_PERSONA_PREFIX = "n2:";
export const n2Persona = (ref: string) => `${N2_PERSONA_PREFIX}${ref}`.slice(0, 300);
export const refOfN2Persona = (p: string | null | undefined): string | null => (p?.startsWith(N2_PERSONA_PREFIX) ? p.slice(N2_PERSONA_PREFIX.length) : null);

export class N2AnswerError extends Error {}

const clean = (s: string) => s.replace(/\s+/g, " ").trim();
const UUID = /^[0-9a-f-]{36}$/i;

// ---------------- «Книга: сравнение» ----------------

/** Пути сборки Л2b-1: story — на языке рассказа (без русского черновика), via_ru — через русский. */
export const ASSEMBLE_PATHS = ["story", "via_ru"] as const;
export type AssemblePath = (typeof ASSEMBLE_PATHS)[number];
export const PATH_RU: Readonly<Record<AssemblePath, string>> = { story: "на языке рассказа", via_ru: "через русский" };

/** Порядок вслепую: какой путь стал «А». Зерно — чтобы у разных глав и носителей «живой» путь не стоял всегда слева. */
export function blindOrder(seed: number): [AssemblePath, AssemblePath] {
  return seed % 2 === 0 ? ["story", "via_ru"] : ["via_ru", "story"];
}
export const cmpTag = (order: readonly [AssemblePath, AssemblePath]) => `cmp:${order[0]}|${order[1]}`;
export function orderOfTag(tag: string | null | undefined): [AssemblePath, AssemblePath] | null {
  const m = /^cmp:(story|via_ru)\|(story|via_ru)$/.exec(tag ?? "");
  return m && m[1] !== m[2] ? [m[1] as AssemblePath, m[2] as AssemblePath] : null;
}

export type ComparePick = "a" | "b" | "same";
export interface CompareMark {
  side: "a" | "b";
  /** Фрагмент текста с ошибкой (как выделил носитель) */
  text: string;
  /** Что не так — по желанию */
  note?: string;
}
export interface CompareAnswer {
  kind: "book_compare";
  pick: ComparePick;
  marks: CompareMark[];
}

export const MARKS_MAX = 12;
export const MARK_TEXT_MAX = 300;

// ---------------- «Нас понимают?» ----------------

export const ASR_PROMPTS = 5;
export const ASR_MAX_SEC = 30;
export interface AsrAnswer {
  kind: "asr";
  /** Как расшифровали (шаг transcribe) */
  heard: string;
  /** Как сказано на самом деле — расшифровка после правки носителя */
  said: string;
  /** Галочка «Можно использовать мой голос для проверки распознавания» — без неё ответа нет */
  consent: true;
}

// ---------------- «Живой диалог» ----------------

export const DIALOG_AXES = ["natural", "clear", "respectful"] as const;
export type DialogAxis = (typeof DIALOG_AXES)[number];
export const DIALOG_AXIS_RU: Readonly<Record<DialogAxis, string>> = { natural: "естественно", clear: "понятно", respectful: "уважительно" };
export interface DialogAnswer {
  kind: "dialog";
  natural: boolean;
  clear: boolean;
  respectful: boolean;
  /** Как сказать лучше — по желанию */
  better?: string;
}

export type N2Answer = CompareAnswer | AsrAnswer | DialogAnswer;

/** Тело сохранения ответа на карточку задания Н2 → ответ. Тип задания — с сервера (не из тела). */
export function parseN2Answer(kind: N2Kind, body: unknown): { itemId: string; answer: N2Answer } {
  if (!body || typeof body !== "object") throw new N2AnswerError("тело");
  const b = body as Record<string, unknown>;
  const itemId = typeof b.item_id === "string" ? b.item_id : "";
  if (!UUID.test(itemId)) throw new N2AnswerError("item_id");
  if (kind === "book_compare") {
    if (b.pick !== "a" && b.pick !== "b" && b.pick !== "same") throw new N2AnswerError("pick");
    const raw = b.marks === undefined ? [] : b.marks;
    if (!Array.isArray(raw) || raw.length > MARKS_MAX) throw new N2AnswerError("marks");
    const marks: CompareMark[] = [];
    for (const m of raw) {
      const x = (m ?? {}) as Record<string, unknown>;
      if ((x.side !== "a" && x.side !== "b") || typeof x.text !== "string") throw new N2AnswerError("marks");
      const text = clean(x.text).slice(0, MARK_TEXT_MAX);
      if (!text) continue;
      const note = typeof x.note === "string" ? clean(x.note).slice(0, MARK_TEXT_MAX) : "";
      marks.push({ side: x.side, text, ...(note ? { note } : {}) });
    }
    return { itemId, answer: { kind, pick: b.pick, marks } };
  }
  if (kind === "asr") {
    if (b.consent !== true) throw new N2AnswerError("consent");
    const heard = typeof b.heard === "string" ? clean(b.heard).slice(0, 600) : "";
    const said = typeof b.said === "string" ? clean(b.said).slice(0, 600) : "";
    if (!said) throw new N2AnswerError("said");
    return { itemId, answer: { kind, heard, said, consent: true } };
  }
  const flags = DIALOG_AXES.map((a) => b[a]);
  if (!flags.every((v) => typeof v === "boolean")) throw new N2AnswerError("axes");
  const better = typeof b.better === "string" ? clean(b.better).slice(0, 600) : "";
  return {
    itemId,
    answer: { kind, natural: b.natural as boolean, clear: b.clear as boolean, respectful: b.respectful as boolean, ...(better ? { better } : {}) },
  };
}

/** Ответ из review_feedback.terms; нет / битый — null. */
export function readN2Answer(terms: unknown): N2Answer | null {
  const raw = terms && typeof terms === "object" ? (terms as Record<string, unknown>)[N2_ANSWER_KEY] : undefined;
  if (!raw || typeof raw !== "object") return null;
  const a = raw as Record<string, unknown>;
  if (a.kind === "book_compare" && (a.pick === "a" || a.pick === "b" || a.pick === "same"))
    return { kind: "book_compare", pick: a.pick, marks: Array.isArray(a.marks) ? (a.marks as CompareMark[]) : [] };
  if (a.kind === "asr" && a.consent === true && typeof a.said === "string")
    return { kind: "asr", heard: typeof a.heard === "string" ? a.heard : "", said: a.said, consent: true };
  if (a.kind === "dialog" && DIALOG_AXES.every((x) => typeof a[x] === "boolean"))
    return {
      kind: "dialog",
      natural: a.natural as boolean,
      clear: a.clear as boolean,
      respectful: a.respectful as boolean,
      ...(typeof a.better === "string" && a.better ? { better: a.better } : {}),
    };
  return null;
}

// ---------------- итоги для админки ----------------

/** Победа пути: носитель выбрал версию этого пути. same — ничья. */
export function compareWinner(order: readonly [AssemblePath, AssemblePath] | null, a: CompareAnswer): AssemblePath | "tie" | null {
  if (!order) return null;
  if (a.pick === "same") return "tie";
  return a.pick === "a" ? order[0] : order[1];
}

export interface CompareTally {
  /** Сравнений с ответом */
  total: number;
  /** Победы «на языке рассказа» */
  story: number;
  via_ru: number;
  ties: number;
  /** Отметок ошибок у каждого пути */
  marks: Record<AssemblePath, number>;
}

export function compareTally(rows: readonly { tag: string | null; answer: N2Answer | null }[]): CompareTally {
  const t: CompareTally = { total: 0, story: 0, via_ru: 0, ties: 0, marks: { story: 0, via_ru: 0 } };
  for (const r of rows) {
    if (r.answer?.kind !== "book_compare") continue;
    const order = orderOfTag(r.tag);
    const w = compareWinner(order, r.answer);
    if (!w || !order) continue;
    t.total += 1;
    if (w === "tie") t.ties += 1;
    else t[w] += 1;
    for (const m of r.answer.marks) t.marks[m.side === "a" ? order[0] : order[1]] += 1;
  }
  return t;
}

export interface DialogTally {
  turns: number;
  /** Доля «да» по каждой оси, 0…1 (нет ответов — null) */
  share: Record<DialogAxis, number | null>;
}

export function dialogTally(answers: readonly (N2Answer | null)[]): DialogTally {
  const list = answers.filter((a): a is DialogAnswer => a?.kind === "dialog");
  const share = Object.fromEntries(
    DIALOG_AXES.map((ax) => [ax, list.length ? Number((list.filter((a) => a[ax]).length / list.length).toFixed(2)) : null]),
  ) as Record<DialogAxis, number | null>;
  return { turns: list.length, share };
}

/** Кейс распознавания для eval/asr-cases (формат AsrV2Case: said / heard / question). Совпало — кейс не нужен. */
export interface AsrCase {
  id: string;
  lang: ReviewTaskLang;
  question: string;
  heard: string;
  said: string;
}
export function asrCaseOf(o: { id: string; lang: ReviewTaskLang; question: string; answer: N2Answer | null }): AsrCase | null {
  const a = o.answer;
  if (a?.kind !== "asr" || !a.consent) return null;
  const norm = (s: string) => clean(s).toLowerCase().replace(/[.,!?;:«»"“”—–-]/g, "");
  if (norm(a.heard) === norm(a.said)) return null;
  return { id: o.id, lang: o.lang, question: o.question, heard: a.heard, said: a.said };
}

/** Доля слов, которые распознавание записало неверно (грубо: по множествам слов), 0…1. */
export function wordErrorShare(heard: string, said: string): number {
  const words = (s: string) => clean(s).toLowerCase().replace(/[.,!?;:«»"“”—–]/g, "").split(" ").filter(Boolean);
  const h = words(heard);
  const s = words(said);
  if (!s.length) return 0;
  const pool = new Map<string, number>();
  for (const w of h) pool.set(w, (pool.get(w) ?? 0) + 1);
  let hit = 0;
  for (const w of s) {
    const n = pool.get(w) ?? 0;
    if (n > 0) {
      hit += 1;
      pool.set(w, n - 1);
    }
  }
  return Number((1 - hit / s.length).toFixed(2));
}

// ---------------- метрики главы (песочница сборки) ----------------

export interface ChapterMetrics {
  words: number;
  sentences: number;
  /** Средняя длина предложения, слов */
  avgSentence: number;
  /** Числа и годы из текста (как написаны) */
  numbers: string[];
}

export function chapterMetrics(text: string): ChapterMetrics {
  const t = clean(text);
  const words = t ? t.split(" ").length : 0;
  const sentences = t ? Math.max(1, t.split(/(?<=[.!?。？！])\s+/).filter((x) => x.trim()).length) : 0;
  return {
    words,
    sentences,
    avgSentence: sentences ? Number((words / sentences).toFixed(1)) : 0,
    numbers: t.match(/\d+/g) ?? [],
  };
}

/** Числа, которые есть в одной версии и потерялись в другой (факты: 0 потерь). */
export function lostNumbers(a: ChapterMetrics, b: ChapterMetrics): { inA: string[]; inB: string[] } {
  const miss = (x: string[], y: string[]) => [...new Set(x.filter((n) => !y.includes(n)))];
  return { inA: miss(b.numbers, a.numbers), inB: miss(a.numbers, b.numbers) };
}
