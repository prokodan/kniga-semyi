// #2020: цитата «Вы рассказывали: «…»» — только из чистой расшифровки. Интервью слышит черновую (transcribe), а книжная
// (transcribe_book, сильнее) готова через несколько секунд: пока её нет — вопрос звучит без цитаты («Вы уже вспоминали о
// маме.»), есть — цитату берём из неё. Рассказ текстом, частями и на других языках расшифрован один раз — цитата как была.
// Здесь же — «не спрашивать уже сказанное»: имя супруга и «кто готовил» прозвучали в той же цитате.
// Чистые функции без базы и ИИ.
import type { Story } from "@/lib/types";
import { namesFromWords, nameKnown } from "./multi";
import { cueOf, isNameNeed, NAME_ITEMS, primaryItem, type HeardTopic, type SpineCtx } from "./spine";

export type CueStory = Pick<Story, "transcript"> & Partial<Pick<Story, "audio_url" | "audio_parts" | "transcript_live" | "asr_unsure" | "status">>;

/** ok — цитата проверена; wait — книжной расшифровки ещё нет; none — в чистом тексте таких слов нет, цитаты не будет. */
export type QuoteState = "ok" | "wait" | "none";

const words = (t: string) => t.toLowerCase().replace(/ё/g, "е").match(/[\p{L}\p{N}]+/gu) ?? [];
const flat = (t: string) => words(t).join(" ");

/** Слова похожи: то же слово, та же основа или одна-две буквы разницы («нрисовом» — «рисовом»). */
function alike(a: string, b: string): boolean {
  if (a === b) return true;
  const n = Math.max(a.length, b.length);
  if (Math.min(a.length, b.length) < 4 || Math.abs(a.length - b.length) > 3) return false;
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) row[j] = Math.min(prev[j]! + 1, row[j - 1]! + 1, prev[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = row;
  }
  return prev[b.length]! <= (n >= 7 ? 2 : 1);
}

/** Предложение чистого текста с теми же словами, что в черновой цитате (не меньше 60 % её слов); нет — null. */
export function sameInClean(cue: string, clean: string): string | null {
  const own = words(cue).filter((w) => w.length >= 3);
  if (own.length === 0) return null;
  let best: { sentence: string; score: number; at: number } | null = null;
  for (const sentence of clean.replace(/\s+/g, " ").split(/(?<=[.!?…])\s+/u)) {
    const there = [...sentence.matchAll(/[\p{L}\p{N}]+/gu)].map((m) => ({ w: m[0].toLowerCase().replace(/ё/g, "е"), at: m.index ?? 0 }));
    const hits = own.map((w) => there.find((x) => alike(w, x.w))).filter((x) => x !== undefined);
    const score = hits.length / own.length;
    if (!best || score > best.score) best = { sentence, score, at: Math.min(...hits.map((h) => h.at), sentence.length) };
  }
  if (!best || best.score < 0.6) return null;
  const out = cueOf(best.sentence, best.at);
  return out.length >= 8 ? out : null;
}

/** Книжная расшифровка этой записи ещё впереди: запись голосом одним файлом, шаг ещё не шёл (needsBookAsr конвейера). */
const waitsClean = (s: CueStory) => Boolean(s.audio_url) && !s.audio_parts?.length && s.transcript_live == null && (s.status === "uploaded" || s.status === "transcribing");

/** Можно ли произнести цитату и какими словами. */
export function cleanCue(cue: string, story: CueStory | null | undefined): { cue: string; quote: QuoteState } {
  if (!story) return { cue, quote: "ok" };
  if (waitsClean(story)) return { cue, quote: "wait" };
  // второй расшифровки не было и не будет (текст, запись частями, старый рассказ) — других слов нет
  if (story.transcript_live == null) return { cue, quote: "ok" };
  const clean = story.transcript ?? "";
  const doubt = (t: string) => (story.asr_unsure ?? []).some((u) => u.heard.trim() && flat(t).includes(flat(u.heard)));
  const same = flat(clean).includes(flat(cue)) ? cue : sameInClean(cue, clean);
  return same && !doubt(same) ? { cue: same, quote: "ok" } : { cue, quote: "none" };
}

const COOK = "(?:при)?готовил\\p{L}*|делал\\p{L}*|варил\\p{L}*|пекл?\\p{L}*|стряпал\\p{L}*|лепил\\p{L}*|солил\\p{L}*|жарил\\p{L}*";
const COOK_WHO =
  "я|мы|мам\\p{L}*|мать|пап[аы]|отец|бабушк[аи]|баб[аы]|дедушк[аи]|дед|т[её]т[яи]|сестр[аы]|жена|муж|свекровь|т[её]ща|хальмони|омани|омони|аммони|аммай|амай|омай|аппади|апа|әже|аже|невестк[аи]|соседк[аи]";
const COOKED = new RegExp(`(?<!\\p{L})(?:${COOK_WHO})(?!\\p{L})(?:\\s+\\p{L}+){0,4}?\\s+(?:${COOK})(?!\\p{L})|(?<!\\p{L})(?:${COOK})(?!\\p{L})(?:\\s+\\p{L}+){0,3}?\\s+(?:${COOK_WHO})(?!\\p{L})`, "iu");
/** Кто готовил, уже сказано: «Аммай делала её летом», «готовила бабушка». */
export const saysCook = (text: string): boolean => COOKED.test(text);
/** Уточнение спрашивает, кто готовил: «А кто именно из близких готовил это любимое кукси?». */
export const asksCook = (text: string): boolean => /(?<!\p{L})кто(?!\p{L})[^?]{0,60}(?:готовил|делал|варил|пек|пёк|стряпал|лепил|солил)/iu.test(text);

/**
 * Перед выбором вопроса: проверить цитаты ждущих углублений и прозвучавших тем по чистой расшифровке и убрать из
 * «недостающего» то, что уже сказано. `load` — рассказ по id (история этого хода — её свежая строка). Проверенное второй
 * раз не читаем. Сбой чтения — цитаты нет.
 */
export async function refreshCues(sp: SpineCtx, load: (storyId: string) => Promise<CueStory | null>, find: (id: string) => { id: string } | undefined | null): Promise<void> {
  const s = sp.spine;
  const seen = new Map<string, Promise<CueStory | null | "error">>();
  const story = (id: string) => {
    if (!seen.has(id)) seen.set(id, load(id).catch(() => "error" as const));
    return seen.get(id)!;
  };
  const check = async (cue: string, id: string) => {
    const st = await story(id);
    return st === "error" ? { cue, quote: "wait" as const } : cleanCue(cue, st);
  };
  for (const [key, d] of Object.entries(s.deepen ?? {})) {
    const next = { ...d };
    if (d.quote !== "ok" && d.quote !== "none" && d.storyId) Object.assign(next, await check(d.cue, d.storyId));
    const q = find(key);
    const item = q ? primaryItem(q.id, sp.packs)?.id : undefined;
    if (item && NAME_ITEMS.includes(item) && next.missing.some(isNameNeed)) {
      namesFromWords(s, [next.cue], [item]);
      if (nameKnown(item, s)) next.missing = next.missing.filter((m) => !isNameNeed(m));
    }
    if (saysCook(next.cue)) next.missing = next.missing.filter((m) => !/^кто\s+(?:готовил|делал)/iu.test(m.trim()));
    s.deepen = { ...s.deepen, [key]: next };
  }
  for (const [topic, src] of Object.entries(s.heard_from ?? {}) as [HeardTopic, { storyId: string; quote?: QuoteState }][]) {
    const cue = s.heard_cue?.[topic];
    if (!cue || src.quote === "ok" || src.quote === "none") continue;
    const r = await check(cue, src.storyId);
    s.heard_cue = { ...s.heard_cue, [topic]: r.cue };
    s.heard_from = { ...s.heard_from, [topic]: { ...src, quote: r.quote } };
  }
}
