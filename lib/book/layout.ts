// Ф2 (UX после проверки staging, флаг accounts_v1): вёрстка историй в главе — «лесенка» подзаголовков и выноска-цитата.
// Правила показа (решение Данила 11.12), только вёрстка — текст главы, промпты и сборку не трогаем:
//   • у короткой истории (меньше двух предложений или меньше ~25 слов) выноски-цитаты нет: цитата повторяла бы весь текст;
//   • выноска никогда не дублирует первое предложение текста (и не равна ему в начале — «Саман үй…» дважды подряд);
//   • подряд идущие короткие истории одной темы (тот же подзаголовок пункта костяка) — одна карточка.
// Чистые функции без сервера и React: страница главы, страница рассказа, /listen, PDF и тесты.
import { englishWords, joinsApostrophe, ruWords, thresholdLang } from "./words";
import type { ChapterPiece } from "./chapters";

/** Порог «короткой истории»: меньше стольких слов… */
export const SHORT_WORDS = 25;
/** …или меньше стольких предложений. */
export const SHORT_SENTENCES = 2;

const plain = (s: string) => s.toLowerCase().replace(/i\u0307/g, "i").replace(/ё/g, "е").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const stripQuotes = (s: string) => s.replace(/^[\s«"“„]+|[\s»"”]+$/g, "").trim();

/** Предложения текста: конец — . ! ? … (с кавычкой или скобкой после), абзацы и строки — тоже граница. */
export function sentencesOf(text: string | null | undefined): string[] {
  return (text ?? "")
    .replace(/\r\n?/g, "\n")
    // новое предложение — с заглавной, цифры, кавычки или буквы без регистра (корейский); «— сказала» — продолжение
    .split(/\n+|(?<=[.!?…][»"”)]?)\s+(?=[«"“„(\p{Lu}\p{Lo}\d])/u)
    .map((s) => s.trim())
    .filter((s) => plain(s).length > 0);
}

export function wordCount(text: string | null | undefined): number {
  return (text ?? "").split(/\s+/).filter((w) => plain(w).length > 0).length;
}

/**
 * Короткая история: меньше двух предложений или меньше ~25 слов. Л11b (#1465): слова — «русские» по языку текста
 * (`lang` или по буквам: kk / ko / en — коэффициент WORD_RATIO), русский — как раньше.
 */
export function isShortText(text: string | null | undefined, lang?: string | null): boolean {
  const l = lang ?? (text ? thresholdLang(text) : "ru");
  const n = l === "ru" ? wordCount(text) : ruWords(wordCount(joinsApostrophe(l) && text ? englishWords(text) : text), l);
  return n < SHORT_WORDS || sentencesOf(text).length < SHORT_SENTENCES;
}

/** Текст кусков главы подряд (подзаголовки не считаем — это не слова истории). */
export function piecesBody(pieces: readonly ChapterPiece[]): string {
  return pieces
    .filter((p) => p.kind !== "caption")
    .map((p) => (p.kind === "ladder" ? p.lines.join("\n") : p.text))
    .join("\n\n");
}

/** Выноска повторяет первое предложение (целиком или его начало) — или первое предложение начинается выноской. */
export function repeatsFirstSentence(quote: string, text: string | null | undefined): boolean {
  const q = plain(stripQuotes(quote));
  const first = plain(sentencesOf(text)[0] ?? "");
  if (!q || !first) return false;
  return first === q || first.startsWith(`${q} `) || (first.length >= 8 && q.startsWith(first));
}

/**
 * Выноска-цитата для показа: null — не показываем (нет цитаты, история короткая, цитата повторяет первое предложение).
 * Возвращает цитату без кавычек по краям. base — текст, по которому судим «короткая» (у перевода — русский оригинал:
 * в корейском и казахском слов меньше, а история та же); нет — сам text.
 */
export function pullQuote(quote: string | null | undefined, text: string | null | undefined, base?: string | null): string | null {
  const q = quote?.trim() ? stripQuotes(quote) : "";
  if (!plain(q)) return null;
  if (isShortText(base === undefined ? text : base)) return null;
  if (repeatsFirstSentence(q, text)) return null;
  return q;
}

/** Карточка главы: подзаголовок пункта (может не быть — вступление) и его куски по порядку. */
export interface ChapterCard {
  caption: string | null;
  pieces: Exclude<ChapterPiece, { kind: "caption" }>[];
  /** Сколько историй (групп под подзаголовком) склеено в карточку: 1 — как было */
  merged: number;
}

/**
 * Куски главы → карточки «лесенки»: новая карточка с каждым подзаголовком. Подряд идущие короткие карточки одной темы
 * (тот же подзаголовок без учёта регистра и знаков) склеиваются в одну — подзаголовок показывается один раз.
 * Порядок и слова текста не меняются.
 */
export function chapterCards(pieces: readonly ChapterPiece[]): ChapterCard[] {
  const raw: ChapterCard[] = [];
  for (const p of pieces) {
    if (p.kind === "caption") {
      raw.push({ caption: p.text, pieces: [], merged: 1 });
      continue;
    }
    if (!raw.length) raw.push({ caption: null, pieces: [], merged: 1 });
    raw[raw.length - 1]!.pieces.push(p);
  }
  const cards = raw.filter((c) => c.pieces.length > 0);
  const out: ChapterCard[] = [];
  // карточка из одних коротких историй — к ней можно приклеить следующую короткую той же темы
  const allShort: boolean[] = [];
  for (const c of cards) {
    const short = isShortText(piecesBody(c.pieces));
    const i = out.length - 1;
    const prev = out[i];
    const sameTopic = Boolean(prev?.caption && c.caption && plain(prev.caption) === plain(c.caption));
    if (prev && sameTopic && allShort[i] && short) {
      prev.pieces.push(...c.pieces);
      prev.merged += c.merged;
      continue;
    }
    out.push({ caption: c.caption, pieces: [...c.pieces], merged: c.merged });
    allShort.push(short);
  }
  return out;
}
