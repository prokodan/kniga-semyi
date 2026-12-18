// Л11b (#1465, C-08, остаток A-12): пороги в словах сборки и книги — в «русских словах», как у интервью (Л8c, wordsFor).
// Один и тот же рассказ — ru 29 слов, kk 23, ko 19, en 37, uk 28 (образцы матрицы eval/parity/dims.ts): порог, откалиброванный
// на русском, без коэффициента делал казахскую и корейскую главу «тонкой» и английскую — полной. Коэффициенты — те же
// WORD_RATIO (lib/interview/lang-words.ts), здесь только применяются. Русский — коэффициент 1: ru-путь байт в байт.
// Без округления (wordsFor округляет до целого — у порога 30 это решает: en 37 × 0,8 = 29,6 — «тоньше» 30, как ru 29).
import { WORD_RATIO, textLang, type WordLang } from "@/lib/interview/lang-words";

const CYR_WORD = /\p{Script=Cyrillic}[\p{Script=Cyrillic}'’ʼ-]*/gu;
const KK_LETTERS = /[әғқңөұүһі]/iu;
const LAT_WORD = /\p{Script=Latin}+/gu;
/** ТР3: турецкие буквы — в английском тексте их нет (кроме редкого имени или города). */
const TR_LETTERS = /[çğıöşüÇĞİÖŞÜ]/u;

/**
 * ТР3: латинский текст по-турецки — слов с ç ğ ı ö ş ü не меньше пятой части («Kızılorda'da doğdum…»). Английский рассказ
 * с одним турецким именем или городом остаётся английским.
 */
export function isTurkishText(text: string): boolean {
  const words = text.match(LAT_WORD) ?? [];
  return words.length > 0 && words.filter((w) => TR_LETTERS.test(w)).length * 5 >= words.length;
}

/**
 * Язык текста для порога, когда язык главы не передан. Хангыль → ko, латиница → en. Кириллица — kk, только если казахских
 * слов (с ә ғ қ ң ө ұ ү һ і) не меньше трети: русская речь с казахскими словами («апа пекла бауырсақ…», C-06) остаётся ru.
 * Украинский порогу не важен (коэффициент 1). Турецкий — свой коэффициент (ТР2, WORD_RATIO.tr = 1,25).
 */
export function thresholdLang(text: string): WordLang {
  const lang = textLang(text);
  // ТР3: турецкий (латиница) — не английский: коэффициент 0,8 сделал бы главу «тоньше»; textLang знает tr с ТР2,
  // латиница с турецкими буквами, которую он отдал en, — тоже tr
  if (lang === "en" && isTurkishText(text)) return "tr";
  if (lang !== "kk") return lang === "uk" ? "ru" : lang;
  const words = text.match(CYR_WORD) ?? [];
  const kk = words.filter((w) => KK_LETTERS.test(w)).length;
  return words.length && kk * 3 >= words.length ? "kk" : "ru";
}

/** Сколько «русских слов» в `count` словах языка `lang` (без округления). Русский и неизвестный язык — как есть. */
export function ruWords(count: number, lang: string | null | undefined): number {
  const r = WORD_RATIO[(lang ?? "ru") as WordLang] ?? 1;
  return r === 1 ? count : count * r;
}

/** «Полная фраза» рассказчика — от стольких слов; у корейского 어절 с частицами — полное предложение уже из трёх. */
export function fullSentenceWords(lang: string | null | undefined): number {
  return lang === "ko" ? 3 : 4;
}

/**
 * Слова для порога: у английского «father's», «didn't» — одно слово (tokens режет по апострофу, а коэффициент считали по
 * словам через пробел). ТР3: у турецкого «Ahmet'in», «Kızılorda'da» — тоже одно слово (суффикс после имени через апостроф).
 * Остальные языки — `count` как есть (ru — байт в байт).
 */
export function englishWords(text: string): string {
  return text.replace(/(\p{L})['’](\p{L})/gu, "$1$2");
}

/** ТР2 (#1540): апостроф склеивает слово и у турецкого («Uştobe'de», «Ahmet'in» — одно слово), как у английского. */
export function joinsApostrophe(lang: string | null | undefined): boolean {
  return lang === "en" || lang === "tr";
}
