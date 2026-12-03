// #677 C.5 (флаг multi_topic, вторая очередь): секунды перенесённого куска в исходном аудио — чтобы плеер главы играл
// кусок с секунды начала до секунды конца, без перекодирования. Чистые функции без базы и ИИ: слова с метками даёт шаг
// align (whisper-1), а здесь — где в них начало и конец куска. Кусок задан позициями в тексте ответа (расшифровке,
// stories.transcript); слова меток — другая расшифровка того же аудио, поэтому ищем неточно, по основам слов, и
// рядом с ожидаемым местом (доля пути по ответу). Не нашли надёжно — секунд нет: плеер играет весь рассказ.
import { sameWord, streamOf } from "./fragments";
import { fold } from "./metrics";

export interface TimedWord {
  word: string;
  start: number;
  end: number;
}

/** Слов с каждого края куска для поиска. */
const EDGE = 5;
/** Совпало хотя бы столько слов края (из EDGE; у короткого края — все). */
const need = (n: number) => (n <= 2 ? n : Math.ceil(n * 0.6));
/** Запас по краям, с: начало слова модель ставит чуть позже, конец — чуть раньше. */
const PAD_START = 0.15;
const PAD_END = 0.35;

/** Где в словах меток последовательность края: позиции первого и последнего совпавшего слова, число совпадений. */
function find(words: readonly string[], edge: readonly string[]): { at: number; last: number; score: number }[] {
  const out: { at: number; last: number; score: number }[] = [];
  for (let i = 0; i < words.length; i++) {
    let p = i;
    let score = 0;
    let first = -1;
    let last = i;
    for (const w of edge) {
      for (let k = p; k < Math.min(words.length, p + 3); k++) {
        if (sameWord(words[k]!, w)) {
          if (first < 0) first = k;
          score += 1;
          last = k;
          p = k + 1;
          break;
        }
      }
    }
    if (first === i && score >= need(edge.length)) out.push({ at: i, last, score });
  }
  return out;
}

/** Лучшее вхождение: больше совпадений, потом ближе к ожидаемому месту. */
const pick = (xs: { at: number; last: number; score: number }[], expect: number) =>
  xs.sort((a, b) => b.score - a.score || Math.abs(a.at - expect) - Math.abs(b.at - expect))[0];

/** Края куска в аудио по отдельности: секунда начала (по первым словам) и конца (по последним); не нашли — null. */
function pieceEdges(answer: string, span: { from: number; to: number }, timed: readonly TimedWord[]): { start: number | null; end: number | null } {
  if (!timed.length) return { start: null, end: null };
  const toks = streamOf([answer]);
  const inside = toks.filter((t) => t.from >= span.from && t.to <= span.to);
  if (!inside.length) return { start: null, end: null };
  const words = timed.map((w) => fold(w.word).replace(/[^\p{L}\p{N}]+/gu, ""));
  const head = inside.slice(0, EDGE).map((t) => t.t);
  const tail = inside.slice(-EDGE).map((t) => t.t);
  // ожидаемое место — доля пути по ответу (метки и расшифровка — одна и та же речь)
  const share = (i: number) => Math.round((i / Math.max(1, toks.length)) * words.length);
  const s = pick(find(words, head), share(toks.indexOf(inside[0]!)));
  const ends = find(words, tail).filter((e) => !s || e.last >= s.at);
  const e = pick(ends, share(toks.indexOf(inside[inside.length - 1]!)) - tail.length + 1);
  return { start: s ? Math.max(0, timed[s.at]!.start - PAD_START) : null, end: e ? timed[e.last]!.end + PAD_END : null };
}

const round = (x: number) => Math.round(x * 100) / 100;

/**
 * Секунды куска ответа answer[from, to) в аудио этой записи. words — слова с метками (шаг align). null — не нашли
 * надёжно (нет слов, края не нашлись, конец раньше начала, кусок короче секунды).
 */
export function pieceSeconds(answer: string, span: { from: number; to: number }, timed: readonly TimedWord[]): { startSec: number; endSec: number } | null {
  const { start, end } = pieceEdges(answer, span, timed);
  if (start == null || end == null) return null;
  if (!(end - start >= 1)) return null;
  return { startSec: round(start), endSec: round(end) };
}

// ---------------- #691 (флаг long_record): запись частями ----------------

/** Кусок ответа в одной части записи: текст части (срез ответа), позиции куска в нём, начинается / кончается ли кусок здесь. */
export interface PartSlice {
  part: number;
  text: string;
  from: number;
  to: number;
  head: boolean;
  tail: boolean;
}

/**
 * Запись длиннее 5:00 — несколько файлов; расшифровка истории — склейка расшифровок частей (до сверки со словарём,
 * поэтому посимвольно не совпадает). Где в ответе начинается каждая часть: по первым словам её расшифровки рядом с
 * ожидаемым местом (доля длины), не нашли — по доле длины. Возвращает позиции начала частей в тексте ответа.
 */
export function partStarts(answer: string, transcripts: readonly string[]): number[] {
  const toks = streamOf([answer]);
  const words = toks.map((t) => t.t);
  const lens = transcripts.map((t) => streamOf([t]).length);
  const total = Math.max(1, lens.reduce((a, b) => a + b, 0));
  const out = [0];
  let before = 0;
  for (let i = 1; i < transcripts.length; i++) {
    before += lens[i - 1]!;
    const expect = Math.min(toks.length, Math.round((before / total) * toks.length));
    const head = streamOf([transcripts[i]!]).slice(0, EDGE).map((t) => t.t);
    // рядом с ожидаемым местом: слова могли повториться в другой части рассказа
    const near = find(words, head).filter((x) => Math.abs(x.at - expect) <= Math.max(12, Math.round(toks.length * 0.1)));
    const at = head.length ? pick(near, expect)?.at : undefined;
    const tok = toks[Math.max(at ?? expect, 0)];
    out.push(Math.max(out[out.length - 1]!, tok ? tok.from : answer.length));
  }
  return out;
}

/** Части записи, которые задевает кусок ответа [from, to), по порядку. */
export function spanParts(answer: string, span: { from: number; to: number }, transcripts: readonly string[]): PartSlice[] {
  const starts = partStarts(answer, transcripts);
  const out: PartSlice[] = [];
  starts.forEach((start, part) => {
    const end = starts[part + 1] ?? answer.length;
    const from = Math.max(span.from, start);
    const to = Math.min(span.to, end);
    if (to <= from || !/[\p{L}\p{N}]/u.test(answer.slice(from, to))) return;
    out.push({ part, text: answer.slice(start, end), from: from - start, to: to - start, head: false, tail: false });
  });
  if (out.length) {
    out[0]!.head = true;
    out[out.length - 1]!.tail = true;
  }
  return out;
}

/**
 * Секунды куска в записи частями — с учётом номера части: кусок в одной части — её секунды; кусок переходит из части в
 * часть — от начала куска до конца первой части, средние части целиком, последняя — от нуля до конца куска. timedOf —
 * слова с метками части (шаг align по её файлу), durationOf — её длительность. Хоть один край не нашли — null.
 */
export function partSeconds(
  slices: readonly PartSlice[],
  timedOf: (part: number) => readonly TimedWord[],
  durationOf: (part: number) => number | null,
): { part: number; startSec: number; endSec: number }[] | null {
  if (!slices.length) return null;
  const out: { part: number; startSec: number; endSec: number }[] = [];
  for (const s of slices) {
    const timed = timedOf(s.part);
    const edges = pieceEdges(s.text, s, timed);
    const whole = durationOf(s.part) ?? (timed.length ? timed[timed.length - 1]!.end + PAD_END : null);
    const start = s.head ? edges.start : 0;
    const end = s.tail ? edges.end : whole;
    if (start == null || end == null) return null;
    // хвост в секунду у стыка частей не играем отдельной записью
    if (end - start >= (s.head && s.tail ? 1 : 0.5)) out.push({ part: s.part, startSec: round(start), endSec: round(end) });
  }
  return out.length ? out : null;
}

/**
 * Секунды одного куска ответа в своей записи (audio — путь файла в бакете audio); null — не нашли, играем весь рассказ.
 * #691: у записи частями audio — файл части, part — её номер; кусок через стык частей — несколько записей подряд.
 */
export type PieceSeconds = { index: number; audio: string; startSec: number; endSec: number; part?: number } | null;

const EXT_MIME: Record<string, string> = { webm: "audio/webm", ogg: "audio/ogg", oga: "audio/ogg", m4a: "audio/mp4", mp4: "audio/mp4", aac: "audio/aac", mp3: "audio/mpeg", wav: "audio/wav", amr: "audio/amr" };

/** Тип аудио: из ответа хранилища, иначе по расширению файла. */
export function audioMimeOf(type: string | null | undefined, path: string): string {
  const base = (type ?? "").split(";")[0]!.trim().toLowerCase();
  if (base.startsWith("audio/") || base === "video/mp4" || base === "video/webm") return base.replace("video/", "audio/");
  const ext = path.split("?")[0]!.split(".").pop()?.toLowerCase() ?? "";
  return EXT_MIME[ext] ?? "audio/webm";
}
