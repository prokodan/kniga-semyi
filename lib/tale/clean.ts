// Подстраховка кодом после модели (#523, флаги little_story / tales_v2). Чистые функции — их видят тесты и eval.
//   • fixMixedScript — латинская буква-двойник внутри русского слова («мечтa» с латинской a) → кириллица: иначе в PDF
//     другой шрифт и перевод спотыкается;
//   • latinPrompt — промпт картинки только латиницей: русские имена героев («Птичка-Иволга») → их английская внешность
//     из heroes[].look, остальные русские слова убираем. Художник может нарисовать кириллицу буквами, а на картинках
//     текста быть не должно: они общие для всех языков книги.

/** Латинские буквы, которые выглядят как кириллические (и наоборот) */
const LAT_TO_CYR: Record<string, string> = {
  a: "а", c: "с", e: "е", o: "о", p: "р", x: "х", y: "у", k: "к", m: "м",
  A: "А", B: "В", C: "С", E: "Е", H: "Н", K: "К", M: "М", O: "О", P: "Р", T: "Т", X: "Х", Y: "У",
};
const CYR = /[а-яёәғқңөұүһі]/i;
const LAT = /[a-z]/i;

/** «мечтa» → «мечта»: слово с кириллицей и латинскими двойниками — двойники в кириллицу. Чисто латинские слова не трогаем. */
export function fixMixedScript(text: string): string {
  return text.replace(/[\p{L}]+/gu, (w) => {
    if (!CYR.test(w) || !LAT.test(w)) return w;
    const latins = [...w].filter((ch) => LAT.test(ch));
    if (!latins.every((ch) => LAT_TO_CYR[ch])) return w; // настоящее смешанное слово — не угадываем
    return [...w].map((ch) => LAT_TO_CYR[ch] ?? ch).join("");
  });
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Основа русского слова для поиска с окончаниями: «Ежонок» → «Ежон» (найдёт «Ежонка»), ё = е. */
function stemPattern(word: string): string {
  const keep = word.length <= 4 ? Math.max(3, word.length - 1) : word.length - 2;
  return `${escape(word.slice(0, keep)).replace(/[её]/gi, "[её]")}\\p{L}*`;
}

export interface PromptHero {
  name: string;
  look: string;
}

/**
 * Промпт картинки только латиницей. Имя героя по-русски (в любом падеже) → его внешность из look (по-английски);
 * прочие русские слова и пустые после этого кавычки и скобки убираются. Ничего не осталось — нейтральная сцена.
 */
export function latinPrompt(prompt: string, heroes: readonly PromptHero[] = []): string {
  if (!CYR.test(prompt)) return prompt;
  let out = prompt;
  const named = heroes
    .map((h) => ({ words: h.name.trim().split(/[\s-]+/).filter((w) => CYR.test(w)), look: h.look.trim().replace(/[.;\s]+$/, "") }))
    .filter((h) => h.words.length > 0 && h.look && !CYR.test(h.look))
    .sort((a, b) => b.words.join(" ").length - a.words.join(" ").length);
  for (const h of named) {
    const re = new RegExp(`[«"„]?${h.words.map(stemPattern).join("[\\s-]+")}[»"“]?`, "giu");
    out = out.replace(re, h.look);
  }
  out = out
    .replace(/[«"„]?[\p{Script=Cyrillic}][\p{Script=Cyrillic}'’-]*[»"“]?/gu, "")
    .replace(/\(\s*[,;]*\s*\)|«\s*»|"\s*"/g, "")
    .replace(/\s+([,.;:!?])/g, "$1")
    .replace(/([,;:])(?:\s*[,;:])+/g, "$1")
    .replace(/\s{2,}/g, " ")
    .replace(/^[\s,;:.]+/, "")
    .trim();
  return out || "a gentle fairy-tale scene";
}
