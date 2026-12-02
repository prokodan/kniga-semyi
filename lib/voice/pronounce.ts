// #572: произношение имён и мест для русского голоса. На экране — исходное написание («Үштөбе»), в синтез — форма для
// произношения («Уштобе́»). Сначала правило по буквам (бесплатно, сразу), потом ударение шагом ИИ pronounce (в фоне, с
// кэшем), правка руками — в /admin/voice. Чистые функции: их зовут сервер и тесты.

/** Казахские буквы → русские (решение #572): ү→у, ө→о, қ→к, ғ→г, ұ→у, і→и, ә→э, ң→н, һ→х. Регистр сохраняем. */
export const KK_TO_RU: Readonly<Record<string, string>> = {
  ү: "у", ө: "о", қ: "к", ғ: "г", ұ: "у", і: "и", ә: "э", ң: "н", һ: "х",
  Ү: "У", Ө: "О", Қ: "К", Ғ: "Г", Ұ: "У", І: "И", Ә: "Э", Ң: "Н", Һ: "Х",
};

const KK_RE = /[үөқғұіәңһҮӨҚҒҰІӘҢҺ]/g;

/** Знак ударения (combining acute, U+0301) — ставится после ударной гласной. */
export const STRESS = "́";

/** Правило по буквам: слово или целый текст русскими буквами. */
export function ruRule(text: string): string {
  return text.replace(KK_RE, (c) => KK_TO_RU[c] ?? c);
}

export function hasKazakhLetters(text: string): boolean {
  return /[үөқғұіәңһҮӨҚҒҰІӘҢҺ]/.test(text);
}

/** Ввод в админке: «Уштобе+» или «Уштобе'» → знак ударения после гласной (набрать U+0301 на телефоне трудно). */
export function plusToStress(text: string): string {
  return text.replace(/([аеёиоуыэюяАЕЁИОУЫЭЮЯ])[+'’]/g, `$1${STRESS}`);
}

export function stripStress(text: string): string {
  return text.replace(/[́̀]/g, "").normalize("NFC");
}

const VOWELS = "аеёиоуыэюяАЕЁИОУЫЭЮЯ";

/**
 * Форма от модели допустима, если это та же форма по правилу, только с ударением: буквы те же (е ↔ э и е ↔ ё — можно,
 * так звучат казахские и корейские имена), знак ударения — только после гласной и не больше одного на слово.
 * Иначе — null, берём форму по правилу. Модель не может «переименовать» человека.
 */
export function acceptSay(hint: string, say: string): string | null {
  const fold = (t: string) => stripStress(t).toLowerCase().replace(/[эё]/g, "е").replace(/\s+/g, " ").trim();
  const clean = say.replace(/\s+/g, " ").trim();
  if (!clean || fold(clean) !== fold(hint)) return null;
  for (const w of clean.split(/[\s-]+/)) {
    const marks = [...w.matchAll(/\u0301/g)];
    if (marks.length > 1) return null;
    for (const m of marks) if (!VOWELS.includes(w[m.index! - 1] ?? "")) return null;
  }
  return clean;
}

/** Слово словаря семьи и его форма для голоса. */
export interface WordSay {
  word: string;
  say: string;
}

const LETTER = "\\p{L}";
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Окончание падежа, которое допускаем после имени: «Уштобе» → «в Уштобе», «Айгуль» → «Айгуль-апа», «Бибигуль» → «Бибигулью». */
const SUFFIX = "[а-яё]{0,3}";

/**
 * Текст для синтеза: слова словаря семьи → их форма произношения (с коротким окончанием, если оно есть), затем правило
 * букв для всего, что осталось.
 * Регистр первой буквы — как в тексте. Длинные слова и фразы — первыми («Анна Петровна» раньше «Анна»).
 */
export function pronounceText(text: string, words: readonly WordSay[]): string {
  let out = text;
  const list = [...words].filter((w) => w.word.trim() && w.say.trim()).sort((a, b) => b.word.length - a.word.length);
  for (const { word, say } of list) {
    const re = new RegExp(`(?<!${LETTER})(${esc(word.trim())})(${SUFFIX})(?!${LETTER})`, "giu");
    out = out.replace(re, (_m, base: string, suffix: string) => {
      // окончание дописываем как есть («Уштобе́» + «»; «Бибигу́л» + «ге»): форму со сменой основы («Петровной») не ловим —
      // она уйдёт в синтез по правилу букв, без ударения
      const first = base[0]!;
      const s = say.trim();
      const cased = first === first.toUpperCase() ? s[0]!.toUpperCase() + s.slice(1) : s[0]!.toLowerCase() + s.slice(1);
      return cased + suffix;
    });
  }
  return ruRule(out);
}

/** Слова словаря семьи, которые встречаются в тексте (точно или с окончанием до 3 букв). */
export function wordsInText(text: string, words: readonly string[]): string[] {
  return words.filter((w) => w.trim() && new RegExp(`(?<!${LETTER})${esc(w.trim())}${SUFFIX}(?!${LETTER})`, "iu").test(text));
}

/** Ключ слова в family_word_voice: нижний регистр без лишних пробелов. */
export function wordKey(word: string): string {
  return word.replace(/\s+/g, " ").trim().toLowerCase();
}
