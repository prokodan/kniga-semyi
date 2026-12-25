// Правка черновика главы (I6): поля, лимиты и проверка «цитата — фраза из текста».
// Без server-only: тот же код проверяет форму в браузере и тело PATCH на сервере.
import { z } from "zod";
import { paraHash } from "@/lib/book/assemble/manual";
import { RU_T } from "@/lib/i18n/ru-t";
import type { T } from "@/lib/i18n/translate";

export const DRAFT_LIMITS = { title: 120, quote: 400, text_ru: 20000 } as const;

/** Л9c (#1177): сообщения проверки полей — на языке интерфейса; без `t` — русские, как было. */
export const draftSchema = (t: T = RU_T) =>
  z.object({
    title: z.string().trim().min(1, t("dr.v.title")).max(DRAFT_LIMITS.title, t("dr.v.titleMax", { n: DRAFT_LIMITS.title })),
    quote: z.string().trim().max(DRAFT_LIMITS.quote, t("dr.v.quoteMax", { n: DRAFT_LIMITS.quote })),
    text_ru: z.string().trim().min(1, t("dr.v.textMin")).max(DRAFT_LIMITS.text_ru, t("dr.v.textMax")),
  });

export const DraftSchema = draftSchema();

export type DraftFields = z.infer<typeof DraftSchema>;

/** Сравнение без регистра, ё/е, кавычек, тире и лишних пробелов: «Помню — как вчера!» ≈ «помню как вчера». */
export function normalizeForMatch(s: string): string {
  return s
    .toLowerCase()
    .replace(/ё/g, "е") // i18n-ok: разбор русского текста
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

/** Цитата должна оставаться фразой из текста. Пустая цитата — без предупреждения. */
export function quoteInText(quote: string, text: string): boolean {
  const q = normalizeForMatch(quote);
  if (!q) return true;
  return ` ${normalizeForMatch(text)} `.includes(` ${q} `);
}

/** Изменилось ли что-то по сравнению с сохранённым (после обрезки пробелов). */
export function draftChanged(saved: { title: string | null; quote: string | null; text_ru: string | null }, next: DraftFields): boolean {
  return (saved.title ?? "").trim() !== next.title || (saved.quote ?? "").trim() !== next.quote || (saved.text_ru ?? "").trim() !== next.text_ru;
}

/**
 * #1964: отметка «с какого текста начали править» — форма шлёт её с правкой (`base`). На сервере уже другой текст —
 * рассказ поправили на другом устройстве: 409, а не тихая перезапись.
 */
export function draftHash(f: { title: string | null; quote: string | null; text_ru: string | null }): string {
  return paraHash([f.title, f.quote, f.text_ru].map((v) => (v ?? "").trim()).join(" \u0001 "));
}

/** #1964: чужая правка? Нет отметки (старая страница) — не проверяем; на сервере уже то, что шлём (ответ не дошёл), — не чужая. */
export function editedElsewhere(current: { title: string | null; quote: string | null; text_ru: string | null }, next: DraftFields, base: string | null): boolean {
  return Boolean(base) && draftHash(current) !== base && draftChanged(current, next);
}

/** #1996: поздний ответ на уточнение вписан руками — в новом тексте не меньше половины его слов, которых раньше не было. */
export function additionWritten(answer: string, before: string, after: string): boolean {
  const had = new Set(words(before));
  const fresh = [...new Set(words(answer))].filter((w) => w.length > 2 && !had.has(w));
  if (!fresh.length) return false;
  const now = new Set(words(after));
  return fresh.filter((w) => now.has(w)).length * 2 >= fresh.length;
}

/** Ответ PATCH /api/stories/:id/edit */
export interface DraftSaveResult {
  storyId: string;
  /** false — правок не было, перевод не перезапускали */
  changed: boolean;
  /** Цитаты нет в тексте — сохранили, но предупреждаем */
  quoteWarning: boolean;
  /** Цитата отличается от текста только написанием — без предупреждения, «исправлено написание» */
  quoteSpelling?: boolean;
  status: string;
  /** Перевод уже обновлён */
  done: boolean;
  /** ИИ занят — перевод догонит экран главы */
  queued: boolean;
  retryInMinutes?: number;
  message: string;
  /** #412 (флаг family_review): какие записи словаря переименовала эта правка */
  names?: { id: string; from: string; to: string }[];
  /** #442: «В словаре имён тоже поправили: …» — DraftEditor передаёт его странице главы (?names=) */
  namesNote?: string;
}

// ---------------- исправление написания vs новое ----------------
// «У штабе» → «Уштобе», «Ким Чер су» → «Ким Чер Су» — это правка написания: нейтральное «исправлено написание».
// Предупреждаем только о новом: словах и числах, которых не было ни в главе, ни в расшифровке рассказчика.

/** Слова текста для сравнения: нижний регистр, ё → е, без знаков. */
export function words(s: string): string[] {
  return normalizeForMatch(s).split(" ").filter(Boolean);
}

const squash = (ws: string[]) => ws.join("");
const digits = (s: string) => s.replace(/\D+/g, "");

/** Расстояние Левенштейна (короткие строки). */
export function editDistance(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j]! + 1, cur[j - 1]! + 1, prev[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[b.length]!;
}

/** Допуск правки написания: ~1 буква на 4, но не меньше 1 и не больше 4; числа должны совпасть. */
function spellingLike(from: string, to: string): boolean {
  if (!from || !to) return false;
  if (digits(from) !== digits(to)) return false;
  const limit = Math.min(4, Math.max(1, Math.floor(Math.max(from.length, to.length) / 4)));
  return editDistance(from, to) <= limit;
}

/**
 * Лучшее совпадение фразы внутри текста с точностью до правки написания (без пробелов и знаков).
 * Возвращает число правок (0 — точное совпадение) — алгоритм Селлерса, приблизительный поиск подстроки.
 */
function approxFind(needle: string, hay: string): number {
  if (!needle) return 0;
  let prev = new Array<number>(hay.length + 1).fill(0);
  for (let i = 1; i <= needle.length; i++) {
    const cur = [i];
    for (let j = 1; j <= hay.length; j++) cur[j] = Math.min(prev[j]! + 1, cur[j - 1]! + 1, prev[j - 1]! + (needle[i - 1] === hay[j - 1] ? 0 : 1));
    prev = cur;
  }
  return Math.min(...prev);
}

export type QuoteMatch = "exact" | "spelling" | "missing";

/** Цитата — фраза из текста: точно, с точностью до написания (нейтрально) или её нет (предупреждение). */
export function quoteMatch(quote: string, text: string): QuoteMatch {
  if (quoteInText(quote, text)) return "exact";
  const q = squash(words(quote));
  const t = squash(words(text));
  const qDigits = digits(quote);
  if (qDigits && !digits(text).includes(qDigits)) return "missing";
  const limit = Math.min(6, Math.max(1, Math.floor(q.length / 8)));
  return approxFind(q, t) <= limit ? "spelling" : "missing";
}

export interface DraftDiff {
  /** Правки написания: «у штабе» → «уштобе» */
  spelling: { from: string; to: string }[];
  /** Новые слова и числа, которых не было ни в главе, ни в расшифровке */
  added: string[];
}

/** Общие начало и конец отбрасываем — обычно правка короткая; на середину — LCS по словам. */
export function hunks(a: string[], b: string[]): { removed: string[]; added: string[] }[] {
  let start = 0;
  while (start < a.length && start < b.length && a[start] === b[start]) start++;
  let endA = a.length;
  let endB = b.length;
  while (endA > start && endB > start && a[endA - 1] === b[endB - 1]) {
    endA--;
    endB--;
  }
  const x = a.slice(start, endA);
  const y = b.slice(start, endB);
  if (x.length * y.length > 4_000_000) return [{ removed: x, added: y }]; // переписан целиком — без LCS
  const dp = Array.from({ length: x.length + 1 }, () => new Uint16Array(y.length + 1));
  for (let i = x.length - 1; i >= 0; i--)
    for (let j = y.length - 1; j >= 0; j--) dp[i]![j] = x[i] === y[j] ? dp[i + 1]![j + 1]! + 1 : Math.max(dp[i + 1]![j]!, dp[i]![j + 1]!);
  const out: { removed: string[]; added: string[] }[] = [];
  let cur = { removed: [] as string[], added: [] as string[] };
  const flush = () => {
    if (cur.removed.length || cur.added.length) out.push(cur);
    cur = { removed: [], added: [] };
  };
  let i = 0;
  let j = 0;
  while (i < x.length || j < y.length) {
    if (i < x.length && j < y.length && x[i] === y[j]) {
      flush();
      i++;
      j++;
    } else if (j < y.length && (i >= x.length || dp[i]![j + 1]! >= dp[i + 1]![j]!)) cur.added.push(y[j++]!);
    else cur.removed.push(x[i++]!);
  }
  flush();
  return out;
}

/** Короткие служебные слова — их добавление не «новый факт». */
const FILLER = new Set("и а но да же ли бы не ни в во на с со к ко о об от до по за из у я он она мы они это то так вот уже ещё еще тоже".split(" ")); // i18n-ok: служебные слова русского текста — разбор, не интерфейс

/** Чем отличается новый текст главы от сохранённого: правки написания и действительно новое. */
export function diffDraft(before: string, after: string, sources: (string | null | undefined)[] = []): DraftDiff {
  const known = new Set(sources.flatMap((s) => words(s ?? "")).concat(words(before)));
  const knownSquashed = sources.map((s) => squash(words(s ?? ""))).join(" ");
  const isKnown = (w: string) =>
    known.has(w) || FILLER.has(w) || (w.length >= 4 && !/\d/.test(w) && approxFind(w, knownSquashed) <= Math.max(1, Math.floor(w.length / 5)));

  const diff: DraftDiff = { spelling: [], added: [] };
  for (const h of hunks(words(before), words(after))) {
    if (!h.added.length) continue; // удалили — не новое
    if (h.removed.length && spellingLike(squash(h.removed), squash(h.added))) {
      diff.spelling.push({ from: h.removed.join(" "), to: h.added.join(" ") });
      continue;
    }
    const fresh = h.added.filter((w) => !isKnown(w));
    if (fresh.length) diff.added.push(h.added.join(" "));
    else if (h.removed.length) diff.spelling.push({ from: h.removed.join(" "), to: h.added.join(" ") });
  }
  return diff;
}

// ---------------- #412: цитата и абзац — одно предложение (флаг family_review) ----------------
// Цитата главы — фраза из текста. Семья правит предложение в абзаце — цитата меняется так же; правит цитату — так же
// меняется абзац. Совпадение ищем по словам (без регистра, ё / е, знаков), правку переносим, только если она целиком
// внутри цитаты: правка на границе («…даёт. И ещё») — не переносим, остаётся предупреждение «цитаты нет в тексте».

interface Token {
  w: string;
  start: number;
  end: number;
}

function tokens(s: string): Token[] {
  const out: Token[] = [];
  for (const m of s.matchAll(/[\p{L}\p{N}]+/gu)) out.push({ w: m[0].toLowerCase().replace(/ё/g, "е"), start: m.index, end: m.index + m[0].length }); // i18n-ok: разбор русского текста
  return out;
}

/** Где в тексте фраза (по словам): [start, end) от первой буквы первого слова до последней буквы последнего; нет — null. */
export function findSpan(text: string, phrase: string): { start: number; end: number } | null {
  const p = tokens(phrase).map((t) => t.w);
  if (!p.length) return null;
  const t = tokens(text);
  for (let i = 0; i + p.length <= t.length; i++) {
    let k = 0;
    while (k < p.length && t[i + k]!.w === p[k]) k++;
    if (k === p.length) return { start: t[i]!.start, end: t[i + p.length - 1]!.end };
  }
  return null;
}

/** Общие начало и конец двух строк (конец не заходит в начало). */
function commonEnds(a: string, b: string): { p: number; s: number } {
  let p = 0;
  while (p < a.length && p < b.length && a[p] === b[p]) p++;
  let s = 0;
  while (s < a.length - p && s < b.length - p && a[a.length - 1 - s] === b[b.length - 1 - s]) s++;
  return { p, s };
}

/** Слова цитаты без её кавычек и точки: «…» → …; префикс и хвост цитаты сохраняем. */
function core(quote: string): { pre: string; body: string; post: string } | null {
  const t = tokens(quote);
  if (!t.length) return null;
  return { pre: quote.slice(0, t[0]!.start), body: quote.slice(t[0]!.start, t[t.length - 1]!.end), post: quote.slice(t[t.length - 1]!.end) };
}

/** Правили текст главы: если правка — внутри предложения цитаты, цитата меняется так же. Иначе цитата прежняя. */
export function syncQuoteFromText(prevText: string, nextText: string, quote: string): string {
  const q = core(quote);
  const span = q ? findSpan(prevText, quote) : null;
  if (!q || !span || prevText === nextText) return quote;
  const { p, s } = commonEnds(prevText, nextText);
  const endPrev = prevText.length - s;
  if (endPrev < span.start || p > span.end) return quote; // правка вне цитаты
  if (p < span.start || endPrev > span.end) return quote; // задела границу — не угадываем
  const body = nextText.slice(span.start, span.end + (nextText.length - prevText.length));
  return tokens(body).length ? `${q.pre}${body}${q.post}` : quote;
}

/** Правили цитату: если предложение цитаты в тексте написано так же, правка переносится в текст. Иначе текст прежний. */
export function syncTextFromQuote(prevQuote: string, nextQuote: string, text: string): string {
  const q = core(prevQuote);
  const span = q ? findSpan(text, prevQuote) : null;
  if (!q || !span || prevQuote === nextQuote || !tokens(nextQuote).length) return text;
  if (text.slice(span.start, span.end) !== q.body) return text; // в тексте написано иначе (знаки, регистр) — не трогаем
  const { p, s } = commonEnds(prevQuote, nextQuote);
  const from = q.pre.length;
  const to = q.pre.length + q.body.length;
  if (p < from || prevQuote.length - s > to) return text; // правили кавычки / хвост цитаты, не слова
  const body = nextQuote.slice(from, to + (nextQuote.length - prevQuote.length));
  return `${text.slice(0, span.start)}${body}${text.slice(span.end)}`;
}
