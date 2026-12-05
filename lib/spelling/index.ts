import "server-only";
// Флаг name_spelling: слой написания имён семьи при показе (глава, рассказ, разворот RU | KR, PDF, сказки) — без ИИ и без
// пересборки. Правка в древе / словаре пишет «было → стало» (saveSpelling), показ берёт все правки семьи (familySpeller).
// Флаг выключен — NO_SPELLING: всё показывается байт в байт как раньше, в базу ничего не пишется.
import { flag, type FlagCtx } from "@/lib/flags";
import { createSpeller, NO_SPELLING, spellingRules, type Speller } from "./match";
import { loadSpellings, saveSpelling, type NewSpelling } from "./store";

export { NO_SPELLING, type Speller } from "./match";
export { grandchildrenChanged, NAMES_CHANGED_NOTE, spellChapterRow, spellingEditOf, spellStory, spellStoryText, spellTaleText, spellTaleView } from "./apply";

/** Слой включён семье. */
export function spellingOn(ctx: FlagCtx): boolean {
  return flag("name_spelling", ctx);
}

/** Замены написания семьи для показа; флаг выключен, правок нет или сбой чтения — тексты как есть. */
export async function familySpeller(ctx: FlagCtx): Promise<Speller> {
  if (!ctx.familyId || !spellingOn(ctx)) return NO_SPELLING;
  try {
    return createSpeller(spellingRules(await loadSpellings(ctx.familyId)));
  } catch (e) {
    console.warn(`[spelling] ${ctx.familyId.slice(0, 8)}: ${e instanceof Error ? e.message : e}`);
    return NO_SPELLING;
  }
}

/** Последняя правка написания (ISO) — для «Есть правки имён — соберите книгу заново»; нет / флаг выключен — null. */
export async function lastSpellingAt(ctx: FlagCtx): Promise<string | null> {
  if (!ctx.familyId || !spellingOn(ctx)) return null;
  const list = await loadSpellings(ctx.familyId).catch(() => []);
  return list.at(-1)?.created_at ?? null;
}

/** Записать правку (без флага не пишем ничего). true — замена появится при показе. */
export async function recordSpelling(ctx: FlagCtx, row: NewSpelling): Promise<boolean> {
  if (!ctx.familyId || !spellingOn(ctx)) return false;
  return saveSpelling(ctx.familyId, row);
}

/** Ответ семье после сохранения правки имени (древо / словарь). */
export const SPELLING_SAVED = "Сохранили — имя обновится во всех главах, рассказах, книге и сказках";
