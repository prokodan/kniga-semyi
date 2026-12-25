import "server-only";
// Чат U (#875): слой написания имён семьи при показе (глава, рассказ, разворот RU | KR, PDF, сказки) — без ИИ и без
// пересборки. Правка в древе / словаре пишет «было → стало» (saveSpelling), показ берёт все правки семьи (familySpeller).
// Чат 2C-7: флага name_spelling больше нет — слой у всех.
import type { FlagCtx } from "@/lib/flags";
import { createSpeller, NO_SPELLING, spellingRules, type Speller } from "./match";
import { loadSpellings, saveSpelling, type NewSpelling } from "./store";

export { NO_SPELLING, type Speller } from "./match";
export { grandchildrenChanged, NAMES_CHANGED_NOTE, spellChapterRow, spellChapterVoices, spellingEditOf, spellStory, spellStoryText, spellTaleText, spellTaleView } from "./apply";

/** Замены написания семьи для показа; правок нет или сбой чтения — тексты как есть. */
export async function familySpeller(ctx: FlagCtx): Promise<Speller> {
  if (!ctx.familyId) return NO_SPELLING;
  try {
    // Л6a (#1382): оригиналы на языке рассказа — формами имени по правилам языка. П3 (#1474): без флага book_any_lang —
    // тоже: native трогает только строки-оригиналы не на русском (is_original / scores.origin), а их создаёт лишь
    // book_any_lang; после отката флага уже созданные оригиналы показываются (Л11a) — и правки имён в них применяются.
    // Перевод и русский текст — прежней заменой (text), ru-путь не меняется.
    return createSpeller(spellingRules(await loadSpellings(ctx.familyId)), { native: true });
  } catch (e) {
    console.warn(`[spelling] ${ctx.familyId.slice(0, 8)}: ${e instanceof Error ? e.message : e}`);
    return NO_SPELLING;
  }
}

/** Последняя правка написания (ISO) — для «Есть правки имён — соберите книгу заново»; нет — null. */
export async function lastSpellingAt(ctx: FlagCtx): Promise<string | null> {
  if (!ctx.familyId) return null;
  const list = await loadSpellings(ctx.familyId).catch(() => []);
  return list.at(-1)?.created_at ?? null;
}

/** Записать правку. true — замена появится при показе. */
export async function recordSpelling(ctx: FlagCtx, row: NewSpelling): Promise<boolean> {
  if (!ctx.familyId) return false;
  return saveSpelling(ctx.familyId, row);
}

/** Ответ семье после сохранения правки имени (древо / словарь). */
export const SPELLING_SAVED = "Сохранили — имя обновится во всех главах, рассказах, книге и сказках";
