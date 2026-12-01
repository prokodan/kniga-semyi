// Волна 3a (docs/v2/BOOK_ASSEMBLER.md §3.8, флаг book_assembler): вставка «Наказ внукам» — в конце книги.
// 1–5 фраз рассказчика из раздела «Слова внукам», ДОСЛОВНО: каждая фраза — подстрока текста своей истории (после
// редактора). Выбор — кодом, без ИИ: только фразы-обращения к детям и внукам («берегите друг друга», «родной язык не
// забывайте», «балаларым…»). Яркая фраза истории (quote) идёт первой, только если она сама — обращение: eval 3a показал,
// что quote раздела — чаще ответ о внуках («Максим весной на рыбалку со мной ездил»), а не наказ. Нет раздела или нет
// годных фраз — вставки нет. Голос вставки — QR на свои же истории (страница голосов главы «Слова внукам» или голос одной
// истории). Чистые функции.
import { splitParagraphs, splitSentences, tokens } from "../assemble/metrics";

export interface BehestStory {
  id: string;
  /** Текст истории после редактора (text_ru) */
  text: string;
  quote: string | null;
}

export interface BehestPhrase {
  text: string;
  storyId: string;
}

export const BEHEST_TITLE = "Наказ внукам";
export const BEHEST_MAX = 5;
/** Фраз из одной истории — не больше: наказ собирается из разных рассказов. */
const PER_STORY = 2;
const MIN_WORDS = 3;
const MAX_WORDS = 28;

const squeeze = (s: string) => s.replace(/\s+/g, " ").trim();
const unquote = (s: string) => squeeze(s).replace(/^[«"„“]+|[»"”]+$/g, "").trim();

/** Обращение к детям и внукам: повелительное «берегите», «не забывайте», «живите», «будьте», «учитесь» — или прямое «внуки», «дети мои». */
const DIRECT = /(?<![\p{L}])(внук[иа]?м?|внучк[иа]м?|правнук[иа]м?|дети мои|детки|балаларым|немерелерім|қарақтарым|қарағым)(?![\p{L}])/iu;
const IMPERATIVE = /(?<![\p{L}])[\p{L}]{2,}(?:йте|йтесь|ите|итесь|ьте|ьтесь)(?![\p{L}])/giu;
/** «…ите» бывает не только в обращении: «родители», «учителя», «жители» — такие слова обращением не считаем. */
const NOT_IMPERATIVE = /^(родител|учител|жител|строител|водител|зрител|любител|посетител|воспитател|председател|руководител)/i;

/** После предлога «…ите» — существительное («в защите», «на орбите»), а не обращение. */
const AFTER_PREPOSITION = /(?<![\p{L}])(в|во|на|о|об|при|по|к|у|от|из|для|без|с|со)\s+$/iu;

function isAddress(sentence: string): boolean {
  if (DIRECT.test(sentence)) return true;
  return [...sentence.matchAll(IMPERATIVE)].some((m) => !NOT_IMPERATIVE.test(m[0]) && !AFTER_PREPOSITION.test(sentence.slice(0, m.index)));
}

/** Годная фраза: целая, не вопрос, без «[неразборчиво]», 3–28 слов. */
function fits(phrase: string): boolean {
  const n = tokens(phrase).length;
  return n >= MIN_WORDS && n <= MAX_WORDS && !/[?]/.test(phrase) && !/\[\s*неразборчиво/i.test(phrase) && /^[\p{Lu}\d«"—–-]/u.test(phrase);
}

/** Дословность: фраза — подстрока текста истории (пробелы и переводы строк не различаем, остальное — знак в знак). */
export function isVerbatim(phrase: string, storyText: string): boolean {
  const p = squeeze(phrase);
  return p.length > 0 && squeeze(storyText).includes(p);
}

/**
 * Фразы наказа: истории раздела «Слова внукам» по порядку книги; из каждой — фразы-обращения по порядку текста (яркая
 * фраза истории — первой, если она сама обращение и дословно стоит в тексте), не больше двух из истории и пяти всего.
 * Одна фраза — один раз.
 */
export function legacyBehest(stories: readonly BehestStory[], max = BEHEST_MAX): BehestPhrase[] {
  const out: BehestPhrase[] = [];
  const has = (text: string) => out.some((x) => x.text.includes(text) || text.includes(x.text));
  for (const s of stories) {
    if (out.length >= max) break;
    const text = s.text ?? "";
    if (!text.trim()) continue;
    const mine: string[] = [];
    const quote = unquote(s.quote ?? "");
    if (quote && isAddress(quote) && fits(quote) && isVerbatim(quote, text)) mine.push(quote);
    for (const sentence of splitParagraphs(text).flatMap(splitSentences)) {
      const phrase = squeeze(sentence);
      if (mine.length >= PER_STORY) break;
      if (!isAddress(phrase) || !fits(phrase) || !isVerbatim(phrase, text)) continue;
      if (mine.some((x) => x.includes(phrase) || phrase.includes(x))) continue;
      mine.push(phrase);
    }
    for (const phrase of mine.slice(0, PER_STORY)) {
      if (out.length >= max) break;
      if (!has(phrase)) out.push({ text: phrase, storyId: s.id });
    }
  }
  return out;
}
