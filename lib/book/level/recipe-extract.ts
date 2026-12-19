// Д8b (#1263, флаг family_recipe_v2): карточка рецепта из ответов блока «Рецепт семьи» — шаг ИИ recipe_extract и
// проверки кодом. Решение Данила 14.12: рецепт не угадываем из историй, а записываем отдельным блоком; ИИ только
// раскладывает слова рассказчика по полям. После ИИ — две проверки, каждая сама по себе закрывает карточку:
//   • слово не из рассказа (recipeOutsideWords: блюдо, кто готовил, продукты, каждое слово шага) → карточки нет;
//   • уверенность модели < RECIPE_CONFIDENCE_MIN → карточки нет.
// Лучше без карточки, чем с выдумкой: рецепт остаётся в голосе (QR) и в «Решениях» с причиной.
// Без server-only: роутер ИИ передаётся снаружи (тесты — заглушка, сервер — lib/ai).
import { RECIPE_QUESTIONS, type RecipeItem } from "@/content/questions/recipe";
import type { AiRouter } from "@/lib/ai/router";
import { AiUnavailableError } from "@/lib/ai/types";
import { ASSEMBLE_LANGS, type AssembleLang } from "../assemble/lang-rules";
import { RECIPE_V2_MAX_INGREDIENTS, RECIPE_V2_MAX_STEPS, recipeOutsideWords, type FamilyRecipe } from "./recipe";

/** Ниже этой уверенности модели карточки нет (промпт Д8b). */
export const RECIPE_CONFIDENCE_MIN = 0.8;

/** Ответ блока по вопросу: текст рассказчика (основной ответ и уточнение — одним текстом). */
export interface RecipeAnswer {
  item: RecipeItem;
  text: string;
}

export interface RecipeSource {
  /** Номер рецепта рассказчика (1…3) */
  n: number;
  /** id истории-ответа «блюдо» (или первого ответа) — ключ рецепта в «Решениях» и переводе */
  keyStoryId: string;
  /** История, чей голос звучит по QR (ответ «как готовили»; нет — первый ответ) */
  voiceStoryId: string;
  answers: RecipeAnswer[];
  /** Л2b-2 (#1305, флаг book_any_lang): язык рассказа — кроме kk ещё ko / en / uk (карточка словами рассказчика, без перевода) */
  lang?: "ru" | AssembleLang;
}

export type ExtractReason = "ok" | "empty" | "outside" | "confidence" | "unavailable";

export interface Extracted {
  recipe: FamilyRecipe | null;
  reason: ExtractReason;
  confidence: number;
  /** Слова карточки не из рассказа (reason = outside) — для /admin, без текста рассказа */
  outside?: number;
}

/** Текст, с которым сверяем карточку: все ответы рецепта. */
export const recipeSourceText = (answers: readonly RecipeAnswer[]): string => answers.map((a) => a.text.trim()).filter(Boolean).join("\n\n");

/** Проверить ответ модели: слово не из рассказа или низкая уверенность → карточки нет. */
export function checkExtracted(
  out: { dish: string | null; cook: string | null; ingredients: readonly string[]; steps: readonly string[]; confidence: number },
  src: Pick<RecipeSource, "keyStoryId" | "answers">,
): Extracted {
  const card = {
    dish: out.dish?.trim() || null,
    cook: out.cook?.trim() || null,
    ingredients: out.ingredients.map((x) => x.trim()).filter(Boolean).slice(0, RECIPE_V2_MAX_INGREDIENTS),
    steps: out.steps.map((x) => x.trim()).filter(Boolean).slice(0, RECIPE_V2_MAX_STEPS),
  };
  const confidence = Number.isFinite(out.confidence) ? out.confidence : 0;
  if (!card.steps.length || !card.ingredients.length) return { recipe: null, reason: "empty", confidence };
  const outside = recipeOutsideWords(card, recipeSourceText(src.answers));
  if (outside.length) return { recipe: null, reason: "outside", confidence, outside: outside.length };
  if (confidence < RECIPE_CONFIDENCE_MIN) return { recipe: null, reason: "confidence", confidence };
  return { recipe: { storyId: src.keyStoryId, block: "traditions", storyTitle: null, ...card }, reason: "ok", confidence };
}

/**
 * Карточка рецепта: шаг ИИ recipe_extract (кэш ai_cache по хэшу входа — повтор не стоит денег) и проверки кодом.
 * ИИ недоступен — reason = unavailable (попробуем позже), карточки нет.
 */
export async function extractRecipe(ai: Pick<AiRouter, "run">, src: RecipeSource, opts: { familyId?: string } = {}): Promise<Extracted> {
  const answers = src.answers.filter((a) => a.text.trim());
  if (!answers.length) return { recipe: null, reason: "empty", confidence: 0 };
  try {
    const output = await ai.run(
      "recipe_extract",
      { answers: answers.map((a) => ({ item: a.item, question: RECIPE_QUESTIONS[a.item].text.ru, text: a.text.slice(0, 12_000) })), ...(src.lang && src.lang !== "ru" ? { lang: src.lang } : {}) },
      opts.familyId ? { familyId: opts.familyId } : {},
    );
    return checkExtracted(output, src);
  } catch (e) {
    if (e instanceof AiUnavailableError) return { recipe: null, reason: "unavailable", confidence: 0 };
    throw e;
  }
}

/**
 * Л3a (#1334, флаг book_any_lang): язык рецепта по языкам рассказа рассказчика — русский в рассказе (или не задан) —
 * русский, как всегда (undefined: вход шага и ключ кэша прежние); иначе первый язык рассказа, для которого есть правила
 * сборки (kk / ko / en / uk). Без флага — всегда undefined.
 */
export function recipeLangOf(spoken: readonly string[] | null | undefined, anyOn: boolean): AssembleLang | undefined {
  if (!anyOn || !spoken?.length || spoken.includes("ru")) return undefined;
  return spoken.find((l): l is AssembleLang => (ASSEMBLE_LANGS as readonly string[]).includes(l));
}

/**
 * П3 (#1474): язык карточки для показа и для создания. `lang` — новая карточка (флагом, как recipeLangOf); `keptLang` —
 * язык уже сохранённой карточки, которую показываем и после отката book_any_lang (есть kk-карточка — она, без нового
 * разбора). Без флага у ru-рассказчика оба пусты; у рассказчика не по-русски, у которого карточки на его языке нет,
 * сохранённая — русская, и всё идёт как раньше (ru-путь и ключ кэша прежние).
 */
export function recipeLangs(spoken: readonly string[] | null | undefined, anyOn: boolean): { lang?: AssembleLang; keptLang?: AssembleLang } {
  const lang = recipeLangOf(spoken, anyOn);
  const keptLang = lang ? undefined : recipeLangOf(spoken, true);
  return { ...(lang ? { lang } : {}), ...(keptLang ? { keptLang } : {}) };
}
