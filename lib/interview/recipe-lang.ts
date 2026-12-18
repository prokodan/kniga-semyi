// Л5a (#1362, флаг family_recipe_v2 + interview_lang_full / spoken_en / spoken_uk; ТР4 #1544 — spoken_tr): «Рецепт семьи» на языке рассказа.
// Тексты — из каталога content/questions/recipe.ts (Л4b); здесь только выбор строки по языку. Без сервера и ИИ — читает и
// экран записи (клиент), и библиотека голоса.
import { RECIPE_CLARIFY, RECIPE_PHRASES, RECIPE_QUESTIONS, type RecipeLine } from "@/content/questions/recipe";

/** Языки рассказа, на которых экран рецепта показывает и говорит свою строку (ko — своими клипами по русской фразе, Л4c). */
export type RecipeAskLang = "en" | "uk" | "tr";
export const RECIPE_ASK_LANGS: readonly RecipeAskLang[] = ["en", "uk", "tr"]; // ТР4 (#1544): tr — как en / uk
export const isRecipeAskLang = (l: string | null | undefined): l is RecipeAskLang => (RECIPE_ASK_LANGS as readonly string[]).includes(l ?? "");

/** Строка блока на языке рассказа; ru или пустой перевод — русская строка. */
export function recipeText(line: RecipeLine, lang: string | null | undefined): string {
  if (!lang || lang === "ru") return line.ru;
  const t = (line as unknown as Record<string, string | undefined>)[lang]?.trim();
  return t || line.ru;
}

let byRu: Map<string, RecipeLine> | null = null;
/** Все строки блока по русскому тексту: вопросы, уточнения, фразы (мостик ответа /api/recipe приходит по-русски). */
export function recipeLineByRu(ru: string): RecipeLine | null {
  byRu ??= new Map(
    [...Object.values(RECIPE_QUESTIONS).map((q) => q.text), ...Object.values(RECIPE_CLARIFY), ...Object.values(RECIPE_PHRASES)].map((l) => [l.ru, l] as const),
  );
  return byRu.get(ru) ?? null;
}

/** Русская фраза блока (мостик, приглашение) → на языке рассказа; чужая фраза — как есть. */
export function recipeSay(ru: string, lang: string | null | undefined): string {
  const line = recipeLineByRu(ru);
  return line ? recipeText(line, lang) : ru;
}
