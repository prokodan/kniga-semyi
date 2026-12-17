import "server-only";
// Д9: казахский голос вопросов для рассказчика «По-казахски» (флаг spoken_kk). Экрану отдаём только то, что уже есть
// готовым клипом библиотеки: нет клипа — как прежде, русский клип и казахская строка под вопросом.
import { RECIPE_CLARIFY, RECIPE_PHRASES, RECIPE_QUESTIONS } from "@/content/questions/recipe";
import { kkBankQuestions, kkSpeech } from "./library-texts";
import type { VoiceStore } from "./store-types";
import { libraryLinks } from "./synth";
import { segmentText, textKey } from "./text";

/** Рассказ целиком по-казахски. «По-русски, с казахскими словами» (ru, kk) — вопросы звучат по-русски. */
export const tellsInKkOnly = (spoken: readonly string[] | null | undefined) => Boolean(spoken?.includes("kk") && !spoken.includes("ru"));

/** Из пар «ключ → текст на языке рассказа» — только те, чей текст целиком есть готовыми клипами (Л4c: и для ko / en / uk). */
export async function ready(pairs: readonly (readonly [string, string])[], store?: VoiceStore): Promise<Record<string, string>> {
  const links = await libraryLinks(pairs.map(([, speech]) => speech), store);
  const have = new Set(links.map((l) => textKey(l.text)));
  return Object.fromEntries(pairs.filter(([, speech]) => segmentText(speech, (k) => have.has(k)).every((p) => p.kind === "library")));
}

/** Вопросы банка: казахский текст вопроса (QuestionView.kk) → что озвучить. */
export function kkQuestionVoice(store?: VoiceStore): Promise<Record<string, string>> {
  return ready(kkBankQuestions().map((q) => [q.kk, kkSpeech(q.id, q.kk)] as const), store);
}

/** Блок «Рецепт семьи»: русская фраза экрана → казахская. */
export function kkRecipeVoice(store?: VoiceStore): Promise<Record<string, string>> {
  const lines = [...Object.values(RECIPE_QUESTIONS).map((q) => q.text), ...Object.values(RECIPE_PHRASES), ...Object.values(RECIPE_CLARIFY)];
  return ready(lines.map((l) => [l.ru, l.kk] as const), store);
}
