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

/**
 * Секунды куска ответа answer[from, to) в аудио этой записи. words — слова с метками (шаг align). null — не нашли
 * надёжно (нет слов, края не нашлись, конец раньше начала, кусок короче секунды).
 */
export function pieceSeconds(answer: string, span: { from: number; to: number }, timed: readonly TimedWord[]): { startSec: number; endSec: number } | null {
  if (!timed.length) return null;
  const toks = streamOf([answer]);
  const inside = toks.filter((t) => t.from >= span.from && t.to <= span.to);
  if (!inside.length) return null;
  const words = timed.map((w) => fold(w.word).replace(/[^\p{L}\p{N}]+/gu, ""));
  const head = inside.slice(0, EDGE).map((t) => t.t);
  const tail = inside.slice(-EDGE).map((t) => t.t);
  // ожидаемое место — доля пути по ответу (метки и расшифровка — одна и та же речь)
  const share = (i: number) => Math.round((i / Math.max(1, toks.length)) * words.length);
  const s = pick(find(words, head), share(toks.indexOf(inside[0]!)));
  if (!s) return null;
  const ends = find(words, tail).filter((e) => e.last >= s.at);
  const e = pick(ends, share(toks.indexOf(inside[inside.length - 1]!)) - tail.length + 1);
  if (!e) return null;
  const startSec = Math.max(0, timed[s.at]!.start - PAD_START);
  const endSec = timed[e.last]!.end + PAD_END;
  if (!(endSec - startSec >= 1)) return null;
  return { startSec: Math.round(startSec * 100) / 100, endSec: Math.round(endSec * 100) / 100 };
}

/** Секунды одного куска ответа в своей записи (audio — путь файла в бакете audio); null — не нашли, играем весь рассказ. */
export type PieceSeconds = { index: number; audio: string; startSec: number; endSec: number } | null;

const EXT_MIME: Record<string, string> = { webm: "audio/webm", ogg: "audio/ogg", oga: "audio/ogg", m4a: "audio/mp4", mp4: "audio/mp4", aac: "audio/aac", mp3: "audio/mpeg", wav: "audio/wav", amr: "audio/amr" };

/** Тип аудио: из ответа хранилища, иначе по расширению файла. */
export function audioMimeOf(type: string | null | undefined, path: string): string {
  const base = (type ?? "").split(";")[0]!.trim().toLowerCase();
  if (base.startsWith("audio/") || base === "video/mp4" || base === "video/webm") return base.replace("video/", "audio/");
  const ext = path.split("?")[0]!.split(".").pop()?.toLowerCase() ?? "";
  return EXT_MIME[ext] ?? "audio/webm";
}
