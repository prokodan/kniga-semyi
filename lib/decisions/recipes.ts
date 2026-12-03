import "server-only";
// #452 (флаг book_assembler + подфлаг family_recipe): перевод «Рецепта семьи» на языки книги — на сервере.
// Перевод делает перевод главы с теми же проверками (lib/book/level/recipe-run.ts): имена по словарю семьи, обратный
// перевод другой моделью. Годен — хранится рядом с решением семьи о рецепте (family_decisions, kind = recipe, payload);
// не годен — язык помечается «пробовали», рецепт на нём печатается только по-русски (решение Данила 02.12). Рецепт
// изменился (семья поправила рассказ) — подпись другая, перевод делается заново.
// Запуск: страница семьи после ответа толкает POST /f/<токен>/recipe (своя функция со своим временем), по одному
// «рецепт × язык» за заход, пока есть время. ИИ недоступен — язык не помечается, попробуем при следующем открытии.
import { ai } from "@/lib/ai";
import { AiUnavailableError } from "@/lib/ai/types";
import { readStoredRecipe, recipeHash, recipesToTranslate, type FamilyRecipe, type StoredRecipe } from "@/lib/book/level/recipe";
import { translateRecipe } from "@/lib/book/level/recipe-run";
import { getDbOrNull } from "@/lib/db";
import { namesForTranslate } from "@/lib/pipeline/entities";
import { namesForTranslateKk, requiredSpellingsKk } from "@/lib/pipeline/kk";
import { requiredSpellings } from "@/lib/pipeline/names";
import type { BookLang, FamilyEntity } from "@/lib/types";
import { loadDecisions, saveDecision } from "./store";

async function loadEntities(familyId: string): Promise<FamilyEntity[]> {
  const db = getDbOrNull();
  if (!db) return [];
  const { data, error } = await db.from("family_entities").select("*").eq("family_id", familyId);
  return error ? [] : ((data ?? []) as FamilyEntity[]);
}

export interface RecipeTranslateRun {
  /** Сколько «рецепт × язык» обработали за заход */
  done: number;
  /** Сколько годных переводов получилось */
  translated: number;
  /** Сколько ещё ждут (время вышло или ИИ недоступен) */
  left: number;
  notes: string[];
}

/**
 * Перевести рецепты семьи на языки книги, чего ещё не пробовали. deadline — время (мс от эпохи), после которого новый
 * перевод не начинаем.
 */
export async function translateFamilyRecipes(o: { familyId: string; recipes: readonly FamilyRecipe[]; langs: readonly BookLang[]; deadline?: number }): Promise<RecipeTranslateRun> {
  const run: RecipeTranslateRun = { done: 0, translated: 0, left: 0, notes: [] };
  const stored = await loadDecisions(o.familyId);
  const todo = recipesToTranslate(o.recipes, stored, o.langs);
  if (!todo.length) return run;
  const entities = await loadEntities(o.familyId);
  for (const [i, { recipe, lang }] of todo.entries()) {
    if (o.deadline && Date.now() > o.deadline) {
      run.left = todo.length - i;
      break;
    }
    const hash = recipeHash(recipe);
    try {
      const t = await translateRecipe(
        ai,
        { recipe, lang, names: lang === "ko" ? namesForTranslate(entities) : namesForTranslateKk(entities), required: lang === "ko" ? requiredSpellings(entities) : requiredSpellingsKk(entities) },
        { familyId: o.familyId },
      );
      // читаем строку заново: за время перевода семья могла ответить в «Решениях», а соседний язык — дописаться
      const row = (await loadDecisions(o.familyId)).find((d) => d.kind === "recipe" && d.key === recipe.storyId);
      const prev = readStoredRecipe(row?.payload);
      const base: StoredRecipe = prev?.hash === hash ? prev : { hash, tr: {}, tried: [] };
      const next: StoredRecipe = {
        hash,
        tr: t.tr ? { ...base.tr, [lang]: t.tr } : base.tr,
        tried: [...new Set([...base.tried, lang])],
        ...(t.reason || base.reasons ? { reasons: { ...(base.reasons ?? {}), ...(t.reason ? { [lang]: t.reason } : {}) } } : {}),
      };
      await saveDecision(o.familyId, "recipe", recipe.storyId, { payload: next as unknown as Record<string, unknown> });
      run.done += 1;
      if (t.tr) run.translated += 1;
      else run.notes.push(`${recipe.dish ?? "рецепт"} → ${lang}: ${t.reason}`);
    } catch (e) {
      if (e instanceof AiUnavailableError) {
        run.left = todo.length - i;
        run.notes.push(`ИИ недоступен — ${e.message.slice(0, 120)}`);
        break;
      }
      console.warn(`[recipe] ${o.familyId.slice(0, 8)}: ${recipe.dish ?? recipe.storyId} → ${lang} — ${e instanceof Error ? e.message : e}`);
      run.left += 1;
    }
  }
  return run;
}
