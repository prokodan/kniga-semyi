// Слова семьи в тексте: сравнение форм слова («апам», «апе» ↔ «апа») и разметка текста главы. Вынесено из ./words.ts (Д3b),
// потому что разметку делает и клиентская глава v3 (components/book/v3/ChapterTextV3.tsx): этот модуль не тянет в браузер
// глоссарии культурных пакетов — только сравнение слов. Правила сравнения не менялись. Чистый модуль, без server-only.
import type { BookLang } from "@/lib/types";

/** Заголовок вставки на языках книги (ko / kk — на вычитку носителю, как остальные подписи книги). */
export const WORDS_TITLE: Readonly<Record<BookLang, string>> = { ru: "Слова нашей семьи", ko: "우리 가족의 말", kk: "Біздің отбасымыздың сөздері", en: "Our family words", uk: "Слова нашої родини", tr: "Ailemizin kelimeleri" };

// ---------------- сравнение форм ----------------

export const low = (s: string) => s.toLowerCase().replace(/ё/g, "е");
/**
 * Составное название через дефис, где обе части с заглавной («Алма-Ата», «Кзыл-Орда», «Усть-Каменогорск»), — одно
 * слово: иначе «Ата» из «Алма-Аты» находилась как «ата — дедушка». «корё-сарам», «Күләш-апа» — не трогаем.
 */
const joinPlaceNames = (s: string) => s.replace(/(\p{Lu}[\p{Ll}]*)-(?=\p{Lu})/gu, "$1");
export const wordsOf = (s: string) => low(joinPlaceNames(s)).match(/[\p{L}]+/gu) ?? [];
/** Окончания короткого слова (до трёх букв): казахские аффиксы («апам», «атама», «әжеге») и русский падеж. */
const SHORT_TAILS = new Set(["", "м", "ма", "ме", "мыз", "міз", "ға", "ге", "қа", "ке", "ны", "ні", "дан", "ден", "сы", "сі", "лар", "лер", "й", "ю"]);
const VOWEL_END = /[аеиоуыэюяіәөүұ]$/u;
const RU_VOWELS = "аеуыиоюя";

/** Слово текста — форма слова словаря: «апам», «апе» ↔ «апа»; «бесбармака» ↔ «бесбармак»; «атаку» ≠ «ата». */
export function isForm(token: string, word: string): boolean {
  if (token === word) return true;
  if (word.length <= 4) {
    if (token.startsWith(word) && SHORT_TAILS.has(token.slice(word.length))) return true;
    // русский падеж — только у слов из трёх букв: последняя гласная меняется («апа» → «апе», «апу», «апы»), «апой».
    // У слов из четырёх букв так нельзя: «мамо» (укр.) не должно находиться в русском «мама», «маму».
    if (word.length <= 3 && VOWEL_END.test(word)) {
      const stem = word.slice(0, -1);
      const tail = token.slice(stem.length);
      return token.startsWith(stem) && (tail === "ой" || tail === "ою" || (tail.length === 1 && RU_VOWELS.includes(tail)));
    }
    return false;
  }
  const stem = VOWEL_END.test(word) ? word.slice(0, -1) : word;
  return token.startsWith(stem) && token.length <= stem.length + 4;
}

// ---------------- слова семьи в тексте главы (Д3b) ----------------

/** Кусок текста главы: обычный текст или слово семьи (word — номер в списке слов главы). */
export interface WordSegment {
  text: string;
  word?: number;
}

interface TextToken {
  start: number;
  end: number;
  norm: string;
}

/** Слова текста с позициями — как wordsOf: «ё» как «е», «Алма-Ата» одним словом (обе части с заглавной). */
function tokensOf(text: string): TextToken[] {
  const raw = [...text.matchAll(/\p{L}+/gu)].map((m) => ({ start: m.index, end: m.index + m[0].length, s: m[0] }));
  const out: TextToken[] = [];
  for (let i = 0; i < raw.length; i++) {
    const t = raw[i]!;
    const next = raw[i + 1];
    if (next && text[t.end] === "-" && next.start === t.end + 1 && /^\p{Lu}/u.test(t.s) && /^\p{Lu}/u.test(next.s)) {
      out.push({ start: t.start, end: next.end, norm: low(t.s + next.s) });
      i++;
      continue;
    }
    out.push({ start: t.start, end: t.end, norm: low(t.s) });
  }
  return out;
}

/**
 * Д3b (флаг design_v3, страница раздела v3): где в тексте главы стоят слова семьи — тем же сравнением форм, что и вставка книги
 * («апам», «апе» ↔ «апа»; «нағашы ата» — одним куском, и «ата» внутри него отдельно не отмечается). Каждое слово отмечается
 * один раз — там, где оно встретилось впервые: `seen` — общий на всю главу (на один язык), его заполняет эта функция.
 * Текст не меняется: склеенные куски дают исходную строку.
 */
export function markFamilyWords(text: string, words: readonly string[], seen: Set<number>): WordSegment[] {
  if (!text || !words.length) return [{ text }];
  const tokens = tokensOf(text);
  const taken = new Set<number>();
  const spans: { from: number; to: number; word: number }[] = [];
  // длинные (многословные) — первыми, как в familyWords
  const order = words.map((w, i) => ({ i, parts: wordsOf(w) })).sort((a, b) => b.parts.length - a.parts.length);
  for (const { i: wi, parts } of order) {
    if (seen.has(wi) || !parts.length) continue;
    for (let i = 0; i + parts.length <= tokens.length; i++) {
      let ok = true;
      for (let j = 0; j < parts.length && ok; j++) ok = !taken.has(i + j) && isForm(tokens[i + j]!.norm, parts[j]!);
      if (!ok) continue;
      for (let j = 0; j < parts.length; j++) taken.add(i + j);
      spans.push({ from: tokens[i]!.start, to: tokens[i + parts.length - 1]!.end, word: wi });
      seen.add(wi);
      break;
    }
  }
  if (!spans.length) return [{ text }];
  spans.sort((a, b) => a.from - b.from);
  const out: WordSegment[] = [];
  let at = 0;
  for (const sp of spans) {
    if (sp.from > at) out.push({ text: text.slice(at, sp.from) });
    out.push({ text: text.slice(sp.from, sp.to), word: sp.word });
    at = sp.to;
  }
  if (at < text.length) out.push({ text: text.slice(at) });
  return out;
}

