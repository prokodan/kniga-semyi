// А2 (#1553, флаг audiobook_v1): план дорожки A «Книга вслух» — чистая функция (без базы, без звука).
// Источник — текст книги на языке дорожки (lib/audiobook/text-source.ts): готовая глава сборщика раздела, иначе рассказы
// раздела (как печатает книга, когда глава не готова). Главы — по версии книги строки (content/editions.ts).
//
//   главы      главы версии по порядку; глава без текста на языке дорожки в аудиокнигу не входит, номера — подряд среди
//              вошедших (как у дорожки B и в книге)
//   заставка   в начале дорожки — «Текст читает диктор» на языке дорожки (решение Данила, этика: голос не рассказчика),
//              у каждой главы — «Глава N.» и название главы версии; всё читает тот же диктор (не клипы библиотеки:
//              у мужского диктора библиотека звучала бы другим голосом)
//   абзацы     как в тексте книги: подзаголовок — отдельной фразой, «лесенка» — строки одной фразой; длинный абзац
//              делится по предложениям (вход шага tts — до 1500 символов). Числа и годы — как в тексте (модель читает их сама)
import type { EditionChapter } from "@/content/editions";
import { chapterLabel, chapterNumberText, chapterTitleText } from "./intro";
import { narratorNote } from "./narrator";

/** Наибольший кусок текста на один вызов синтеза (вход tts — до 1500 символов, запас на правку произношения). */
export const MAX_PARA_CHARS = 1300;

export type TextPiece = { kind: "caption"; text: string } | { kind: "para"; text: string } | { kind: "ladder"; lines: string[] };

/** Текст раздела книги на языке дорожки: подзаголовок главы (может не быть) и куски по порядку чтения. */
export interface SourceSection {
  title: string | null;
  pieces: TextPiece[];
}

export interface TrackAChapter {
  n: number;
  id: string;
  blocks: string[];
  /** «Глава N. Название» — метка .m4b и тег MP3 */
  label: string;
  /** Фразы по порядку чтения: сначала заставка (intro штук), потом текст главы */
  paras: string[];
  intro: number;
  /** Х1 (#1574): живые записи главы (ответ рассказчика, голос родного) — звучат перед фразой с индексом at */
  live?: { key: string; part: number; path: string; durationSec: number | null; at: number }[];
}

export interface TrackAPlan {
  lang: string;
  chapters: TrackAChapter[];
  /** Символов текста к синтезу (для оценки денег и времени) */
  chars: number;
}

const SENTENCE = /[^.!?…。！？]+(?:[.!?…。！？]+["»”’)]*|$)\s*/gu;

/** Кусок текста → куски не длиннее max: по предложениям, слишком длинное предложение — по запятым, затем по словам. */
export function splitLong(text: string, max = MAX_PARA_CHARS): string[] {
  const t = text.replace(/\s+/g, " ").trim();
  if (!t) return [];
  if (t.length <= max) return [t];
  const units = (t.match(SENTENCE) ?? [t]).map((s) => s.trim()).filter(Boolean).flatMap((s) => (s.length <= max ? [s] : splitHard(s, max)));
  const out: string[] = [];
  let cur = "";
  for (const u of units) {
    if (cur && cur.length + 1 + u.length > max) {
      out.push(cur);
      cur = u;
    } else cur = cur ? `${cur} ${u}` : u;
  }
  if (cur) out.push(cur);
  return out;
}

function splitHard(s: string, max: number): string[] {
  const parts = s.split(/(?<=[,;:])\s+|\s+/u);
  const out: string[] = [];
  let cur = "";
  for (const p of parts) {
    if (p.length > max) {
      if (cur) out.push(cur);
      cur = "";
      for (let i = 0; i < p.length; i += max) out.push(p.slice(i, i + max));
      continue;
    }
    if (cur && cur.length + 1 + p.length > max) {
      out.push(cur);
      cur = p;
    } else cur = cur ? `${cur} ${p}` : p;
  }
  if (cur) out.push(cur);
  return out;
}

/** Фраза с точкой на конце (подзаголовок читается отдельным предложением). */
const sentence = (t: string) => {
  const s = t.replace(/\s+/g, " ").trim();
  return !s ? "" : /[.!?…。！？]["»”’)]*$/u.test(s) ? s : `${s}.`;
};

/** Куски раздела → фразы для синтеза. */
export function sectionParas(sec: SourceSection, max = MAX_PARA_CHARS): string[] {
  const out: string[] = [];
  if (sec.title?.trim()) out.push(...splitLong(sentence(sec.title), max));
  for (const p of sec.pieces) {
    if (p.kind === "caption") out.push(...splitLong(sentence(p.text), max));
    else if (p.kind === "para") out.push(...splitLong(p.text, max));
    else out.push(...splitLong(p.lines.map(sentence).filter(Boolean).join(" "), max));
  }
  return out.filter((s) => /[\p{L}\p{N}]/u.test(s));
}

/**
 * План дорожки A: главы версии по порядку; byBlock — текст разделов на языке дорожки (раздел без текста — нет ключа).
 * В главе из нескольких разделов (Короткая) — разделы по порядку главы.
 */
export function planTrackA(chapters: readonly EditionChapter[], byBlock: ReadonlyMap<string, readonly SourceSection[]>, lang: string): TrackAPlan {
  const out: TrackAChapter[] = [];
  let n = 0;
  let chars = 0;
  for (const ch of chapters) {
    const body = ch.blocks.flatMap((b) => byBlock.get(b) ?? []).flatMap((s) => sectionParas(s));
    if (!body.length) continue;
    n += 1;
    const intro = [n === 1 ? narratorNote(lang) : null, chapterNumberText(lang, n), chapterTitleText(ch, lang)].filter((t): t is string => Boolean(t));
    const paras = [...intro, ...body];
    chars += paras.reduce((a, p) => a + p.length, 0);
    out.push({ n, id: ch.id, blocks: [...ch.blocks], label: chapterLabel(ch, lang, n), paras, intro: intro.length });
  }
  return { lang, chapters: out, chars };
}
