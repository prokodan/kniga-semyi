// Л5a (#1362): «Рецепт семьи» на языке рассказа — строка каталога Л4b.
import { describe, expect, it } from "vitest";
import { RECIPE_CLARIFY, RECIPE_PHRASES, RECIPE_QUESTIONS } from "@/content/questions/recipe";
import { isRecipeAskLang, recipeLineByRu, recipeSay, recipeText } from "./recipe-lang";
import { recipeFlow } from "./recipe";

describe("recipe-lang", () => {
  it("каждая строка блока есть на en, uk и tr (ТР4) и не совпадает с русской", () => {
    const lines = [...Object.values(RECIPE_QUESTIONS).map((q) => q.text), ...Object.values(RECIPE_CLARIFY), ...Object.values(RECIPE_PHRASES)];
    for (const l of lines)
      for (const lang of ["en", "uk", "tr"] as const) {
        expect(l[lang].trim(), l.ru).not.toBe("");
        expect(recipeText(l, lang)).not.toBe(l.ru);
      }
  });
  it("ru и неизвестный язык — русская строка", () => {
    expect(recipeText(RECIPE_PHRASES.invite, "ru")).toBe(RECIPE_PHRASES.invite.ru);
    expect(recipeText(RECIPE_PHRASES.invite, null)).toBe(RECIPE_PHRASES.invite.ru);
    expect(recipeText(RECIPE_PHRASES.invite, "de")).toBe(RECIPE_PHRASES.invite.ru);
  });
  it("мостик /api/recipe (по-русски) → на языке рассказа; чужая фраза — как есть", () => {
    expect(recipeSay(RECIPE_PHRASES.skip.ru, "en")).toBe(RECIPE_PHRASES.skip.en);
    expect(recipeSay(RECIPE_PHRASES.refused.ru, "uk")).toBe(RECIPE_PHRASES.refused.uk);
    expect(recipeSay(RECIPE_PHRASES.invite.ru, "tr")).toBe(RECIPE_PHRASES.invite.tr);
    expect(recipeSay("Что-то своё", "en")).toBe("Что-то своё");
    expect(recipeLineByRu(RECIPE_CLARIFY.cook.ru)).toBe(RECIPE_CLARIFY.cook);
  });
  it("вопрос и уточнение движка → en / uk", () => {
    const st = recipeFlow([], { 1: { started: true } });
    expect(recipeText(st.ask!.text, "en")).toBe(RECIPE_QUESTIONS.dish.text.en);
    const more = recipeFlow([{ id: "s1", question_id: "recipe-1-dish", transcript: "плов" }], { 1: { started: true } });
    expect(more.ask?.more).toBe(true);
    expect(recipeText(more.ask!.text, "uk")).toBe(RECIPE_CLARIFY[more.ask!.text === RECIPE_CLARIFY.cook ? "cook" : "dishName"].uk);
  });
  it("языки экрана — en / uk / tr (ko — своими клипами, kk — как было)", () => {
    expect(isRecipeAskLang("en")).toBe(true);
    expect(isRecipeAskLang("uk")).toBe(true);
    expect(isRecipeAskLang("tr")).toBe(true); // ТР4 (#1544): экран рецепта по-турецки — текстом и голосом
    expect(isRecipeAskLang("ko")).toBe(false);
    expect(isRecipeAskLang("ru")).toBe(false);
  });
});
