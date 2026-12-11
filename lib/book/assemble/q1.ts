// Чат Q1 (#1083 #1085, флаг assembler_q1): правки главы кодом после модели — те же абзацы, слова рассказчика, без ИИ.
//
//   splitGlued    — #1083: абзац, где за хвостом одного рассказа без границы идёт ответ на следующий вопрос, делится на
//                   границе рассказов (кроме двух коротких ответов подряд: их сводит mergeShort);
//   dropAdjacent  — #1083: фраза, почти целиком сказанная в соседнем абзаце (ответ на уточнение пересказывает основной
//                   ответ), выпадает — если в ней нет нового имени или числа и следующая фраза на неё не опирается;
//                   остаток абзаца того же рассказа дополняет предыдущий абзац («уточнение дополняет свой абзац»);
//   mergeShort    — #1085: короткие ответы подряд (рассказ в одну-две фразы, SHORT_STORY_WORDS) — одним абзацем, а не
//                   «лесенкой» по абзацу на ответ; через подзаголовок главы (другой пункт костяка в длинной главе) не сводим.
// Метрики для eval (те же правила, без правки): adjacentRepeats, shortRuns.
import { splitSentences, tokens } from "./metrics";
import type { ChapterParagraph } from "./checks";

/** Абзац короче — короткий (метрика «лесенки» коротких абзацев, #1085). */
export const SHORT_PARAGRAPH_WORDS = 25;
/** Рассказ короче — «короткий ответ» (одна-две фразы с уточнением): такие ответы подряд сводятся в один абзац. */
export const SHORT_STORY_WORDS = 35;
/** Сведённый абзац коротких ответов — не длиннее. */
export const MERGED_MAX_WORDS = 90;
/** Доля слов фразы, уже сказанных в соседнем абзаце, — повтор. */
export const REPEAT_SHARE = 0.8;
/** Фраза короче (знаменательных слов) — не проверяем на повтор: «Жили бедно.» могла прозвучать и дважды. */
const REPEAT_MIN_WORDS = 3;

const words = (t: string) => tokens(t).length;
/** Основа слова: падежи и окончания отрезаем грубо («школа» / «школу», «реку» / «рекой»). */
export const stemQ1 = (t: string) => t.slice(0, Math.min(5, Math.max(3, t.length - 2)));
const contentOf = (t: string) => new Set(tokens(t).filter((w) => w.length >= 4 || /^\d+$/.test(w)).map(stemQ1));
/** Имена и числа фразы: слова с заглавной не в начале фразы и цифры. */
function anchorsOf(sentence: string): Set<string> {
  const out = new Set<string>();
  const ws = sentence.match(/[\p{L}\p{N}-]+/gu) ?? [];
  ws.forEach((w, i) => {
    if (/^\d+$/.test(w) || (i > 0 && /^\p{Lu}/u.test(w))) out.add(stemQ1(tokens(w)[0] ?? w));
  });
  return out;
}

// ---------------- #1083: ответ на следующий вопрос — своим абзацем ----------------

/** Чей рассказ эта фраза: доля её слов в тексте рассказа ≥ 0,6 и больше, чем у других. Связка «А…» не мешает. */
function ownerOf(sentence: string, stories: readonly { id: string; stems: Set<string> }[]): string | null {
  const c = contentOf(sentence);
  if (c.size < 2) return null;
  const scored = stories.map((s) => ({ id: s.id, share: [...c].filter((w) => s.stems.has(w)).length / c.size })).sort((a, b) => b.share - a.share);
  const [best, second] = scored;
  if (!best || best.share < 0.6 || (second && second.share >= best.share)) return null;
  return best.id;
}

export function splitGlued(paragraphs: readonly ChapterParagraph[], stories: readonly { id: string; text: string }[]): { paragraphs: ChapterParagraph[]; split: number } {
  const shortStory = new Set(stories.filter((s) => words(s.text) < SHORT_STORY_WORDS).map((s) => s.id));
  const known = stories.map((s) => ({ id: s.id, stems: contentOf(s.text) }));
  const place = new Map(stories.map((s, i) => [s.id, i]));
  const out: ChapterParagraph[] = [];
  let split = 0;
  for (const p of paragraphs) {
    if (p.ladder) {
      out.push(p);
      continue;
    }
    const sentences = splitSentences(p.text);
    let owner: string | null = null;
    const owners = sentences.map((s) => (owner = ownerOf(s, known) ?? owner));
    // граница — первая фраза ДРУГОГО (следующего по главе) рассказа после фраз одного рассказа
    const first = owners.find(Boolean) ?? null;
    const at = first ? owners.findIndex((o) => o && o !== first && (place.get(o) ?? -1) > (place.get(first) ?? -1)) : -1;
    if (at <= 0) {
      out.push(p);
      continue;
    }
    const head = sentences.slice(0, at).join(" ");
    const tail = sentences.slice(at).join(" ");
    const next = owners[at]!;
    if (shortStory.has(first!) && shortStory.has(next)) {
      out.push(p);
      continue;
    }
    out.push({ ...p, text: head, stories: p.stories.filter((id) => id !== next).length ? p.stories.filter((id) => id !== next) : [first!] });
    out.push({ ...p, text: tail, stories: [next, ...p.stories.filter((id) => id !== next && (place.get(id) ?? -1) > (place.get(next) ?? -1))] });
    split += 1;
  }
  return { paragraphs: out, split };
}

// ---------------- #1083: повтор соседнего абзаца ----------------

interface Repeat {
  paragraph: number;
  sentence: string;
}

/** Фразы, почти целиком сказанные в соседнем абзаце (или раньше в том же), без новых имён и чисел. */
export function adjacentRepeats(paragraphs: readonly Pick<ChapterParagraph, "text" | "ladder">[]): Repeat[] {
  const out: Repeat[] = [];
  let prev: { content: Set<string>; anchors: Set<string> } | null = null;
  paragraphs.forEach((p, pi) => {
    if (p.ladder) {
      prev = null;
      return;
    }
    const earlier = { content: new Set(prev?.content ?? []), anchors: new Set(prev?.anchors ?? []) };
    const own = { content: new Set<string>(), anchors: new Set<string>() };
    for (const s of splitSentences(p.text)) {
      const c = contentOf(s);
      const a = anchorsOf(s);
      const seen = { content: new Set([...earlier.content, ...own.content]), anchors: new Set([...earlier.anchors, ...own.anchors]) };
      const share = c.size ? [...c].filter((w) => seen.content.has(w)).length / c.size : 0;
      if (c.size >= REPEAT_MIN_WORDS && share >= REPEAT_SHARE && [...a].every((w) => seen.anchors.has(w))) out.push({ paragraph: pi, sentence: s });
      c.forEach((w) => own.content.add(w));
      a.forEach((w) => own.anchors.add(w));
    }
    prev = own;
  });
  return out;
}

/** Убрать повторы соседнего абзаца. `leans(next)` — следующая фраза опирается на убираемую (без неё неясно, о ком речь). */
export function dropAdjacent(paragraphs: readonly ChapterParagraph[], leans: (next: string | undefined) => boolean): { paragraphs: ChapterParagraph[]; dropped: string[] } {
  const found = adjacentRepeats(paragraphs);
  if (!found.length) return { paragraphs: [...paragraphs], dropped: [] };
  const dropped: string[] = [];
  const out: ChapterParagraph[] = [];
  paragraphs.forEach((p, pi) => {
    const mine = found.filter((r) => r.paragraph === pi).map((r) => r.sentence);
    if (!mine.length) {
      out.push(p);
      return;
    }
    const sentences = splitSentences(p.text);
    const kept = sentences.filter((s, si) => {
      if (!mine.includes(s) || leans(sentences[si + 1])) return true;
      dropped.push(s);
      return false;
    });
    if (!kept.length) return;
    const text = kept.join(" ");
    const prev = out.at(-1);
    // ответ на уточнение без пересказа дополняет свой абзац — абзац того же рассказа перед ним
    if (kept.length < sentences.length && prev && !prev.ladder && prev.stories[0] === p.stories[0]) out[out.length - 1] = { ...prev, text: `${prev.text} ${text}` };
    else out.push({ ...p, text });
  });
  return { paragraphs: out, dropped };
}

// ---------------- #1085: короткие ответы — одним абзацем ----------------

/**
 * Короткие ответы подряд → один абзац (слова и порядок те же). `shortAnswer(p)` — абзац целиком из коротких ответов
 * (рассказов короче SHORT_STORY_WORDS); `sameSection(a, b)` — абзацы под одним подзаголовком главы (в длинной главе
 * подзаголовок ставится по пункту костяка — через него не сводим).
 */
export function mergeShort(
  paragraphs: readonly ChapterParagraph[],
  shortAnswer: (p: ChapterParagraph) => boolean,
  sameSection: (a: ChapterParagraph, b: ChapterParagraph) => boolean,
): { paragraphs: ChapterParagraph[]; merged: number } {
  const out: ChapterParagraph[] = [];
  let merged = 0;
  for (const p of paragraphs) {
    const prev = out.at(-1);
    const ok = (x: ChapterParagraph) => !x.ladder && shortAnswer(x) && !/[:：]$/.test(x.text.trim());
    if (prev && ok(prev) && ok(p) && words(prev.text) + words(p.text) <= MERGED_MAX_WORDS && sameSection(prev, p)) {
      out[out.length - 1] = { ...prev, text: `${prev.text} ${p.text}`, stories: [...prev.stories, ...p.stories.filter((id) => !prev.stories.includes(id))] };
      merged += 1;
    } else out.push({ ...p });
  }
  return { paragraphs: out, merged };
}

/** Метрика eval #1085: серии из ≥ 3 коротких абзацев подряд. */
export function shortRuns(paragraphs: readonly Pick<ChapterParagraph, "text" | "ladder">[], min = 3): number {
  let run = 0;
  let runs = 0;
  for (const p of paragraphs) {
    run = !p.ladder && words(p.text) < SHORT_PARAGRAPH_WORDS ? run + 1 : 0;
    if (run === min) runs += 1;
  }
  return runs;
}
