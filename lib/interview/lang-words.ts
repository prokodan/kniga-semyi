// [Л8c] A-12 (#1404): пороги в словах (короткий ответ 15, длинный рассказ 25, оригинал главы 12) откалиброваны на русском.
// Один и тот же рассказ на пяти языках — разное число слов (образцы матрицы eval/parity/dims.ts SAMPLES: ru 29, uk 28,
// kk 23, ko 19, en 37): казахский агглютинативный, в корейском слово — 어절 с частицами, в английском много служебных слов.
// Поэтому слова приводим к «русским» коэффициентом языка и сравниваем с прежними порогами. Одна функция для интервью
// (policy.ts, multi.ts) и сборки (lib/book/assemble/origin.ts — подключает Л8d). Русский — коэффициент 1: ru-путь байт в байт.

export type WordLang = "ru" | "kk" | "ko" | "en" | "uk";

/**
 * Сколько «русских слов» в одном слове языка. Откалибровано на параллельных образцах матрицы (ru 29 / слов языка):
 * kk 29/23 ≈ 1.26, ko 29/19 ≈ 1.53, en 29/37 ≈ 0.78, uk 29/28 ≈ 1.04 — округлено до 0.05, uk = ru (разница в одно слово —
 * в пределах шума, а украинский текст без і / ї / є / ґ от русского не отличить). Пересчитать — при новых образцах.
 */
export const WORD_RATIO: Readonly<Record<WordLang, number>> = { ru: 1, uk: 1, kk: 1.25, ko: 1.5, en: 0.8 };

/** Число слов языка `lang` → в «русских словах» для порогов. Русский и неизвестный язык — как есть. */
export function wordsFor(count: number, lang: string | null | undefined): number {
  const r = WORD_RATIO[(lang ?? "ru") as WordLang] ?? 1;
  return r === 1 ? count : Math.round(count * r);
}

const HANGUL = /[가-힣ᄀ-ᇿ㄰-㆏]/gu;
const LATIN = /\p{Script=Latin}/gu;
const CYR = /\p{Script=Cyrillic}/gu;
const KK_LETTERS = /[әғқңөұүһ]/iu;
const UK_LETTERS = /[іїєґ]/iu;
const RU_LETTERS = /[ыэёъ]/iu;
/** Служебные слова, которые бывают только в русской речи (в казахской их нет): по ним русская фраза с казахским словом — ru. */
const RU_FUNC = new Set(
  ("и в во на что это был была было были мы я он она они а но не с со к по из у за от как так же ещё еще уже тоже очень " +
    "наш наша наше наши мой моя моё мое мои его её ее их там тут когда где потом тогда все всё вот бы ли для про при").split(" "),
);

/**
 * Язык текста по буквам — без ИИ: хангыль → ko; латиницы больше кириллицы → en; кириллица — kk, если слов с ә ғ қ ң ө ұ ү һ
 * не меньше, чем русских служебных слов; uk, если слов с і ї є ґ больше, чем слов с ы э ё ъ; иначе ru. Грубо, но русский
 * текст (русские буквы, а казахское слово — среди русских служебных) — всегда ru: правила других языков его не трогают.
 */
export function textLang(text: string): WordLang {
  const ko = (text.match(HANGUL) ?? []).length;
  const lat = (text.match(LATIN) ?? []).length;
  const cyr = (text.match(CYR) ?? []).length;
  if (ko > 0 && ko >= lat && ko >= cyr) return "ko";
  if (lat > cyr) return "en";
  if (cyr === 0) return "ru";
  const words = text.toLowerCase().match(/\p{Script=Cyrillic}[\p{Script=Cyrillic}'’ʼ-]*/gu) ?? [];
  const kk = words.filter((w) => KK_LETTERS.test(w)).length;
  if (kk > 0 && kk >= words.filter((w) => RU_FUNC.has(w)).length) return "kk";
  const uk = words.filter((w) => UK_LETTERS.test(w)).length;
  if (uk > 0 && uk > words.filter((w) => RU_LETTERS.test(w)).length) return "uk";
  return "ru";
}
