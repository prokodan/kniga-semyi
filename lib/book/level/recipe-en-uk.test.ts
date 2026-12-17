import { describe, expect, it } from "vitest";
import { RECIPE_PHRASES, RECIPE_QUESTIONS, RECIPE_CLARIFY } from "@/content/questions/recipe";
import { readStoredRecipe, recipeCards, recipeHash, recipesToTranslate, type FamilyRecipe } from "./recipe";

const recipe: FamilyRecipe = { storyId: "s1", block: "traditions", storyTitle: null, dish: "пигоди", cook: "омани", ingredients: ["мука", "капуста"], steps: ["Месили тесто.", "Лепили пигоди."] };
const tr = { dish: "pigodi", cook: "mother", ingredients: ["flour", "cabbage"], steps: ["Kneaded the dough.", "Shaped the pigodi."] };

describe("Л4b #1353: «Рецепт семьи» на en / uk", () => {
  it("перевод на en / uk ставится в очередь и читается из сохранённого, как ko / kk", () => {
    expect(recipesToTranslate([recipe], [], ["en", "uk"]).map((x) => x.lang)).toEqual(["en", "uk"]);
    expect(recipesToTranslate([recipe], [], ["ru", "ko"]).map((x) => x.lang)).toEqual(["ko"]);
    const payload = { hash: recipeHash(recipe), tr: { en: tr }, tried: ["en"] };
    expect(readStoredRecipe(payload)?.tr.en).toEqual(tr);
    const [card] = recipeCards([recipe], [{ kind: "recipe", key: "s1", choice: null, payload }], ["en", "ru"]);
    expect(card!.tr.en?.steps).toHaveLength(2);
  });

  it("у каждой фразы блока есть en и uk; en — без кириллицы, uk — без ы э ъ ё", () => {
    const lines = [...Object.values(RECIPE_QUESTIONS).map((q) => q.text), ...Object.values(RECIPE_CLARIFY), ...Object.values(RECIPE_PHRASES)];
    for (const l of lines) {
      expect(l.en, l.ru).toBeTruthy();
      expect(l.uk, l.ru).toBeTruthy();
      expect(l.en!).not.toMatch(/[а-яё]/i);
      expect(l.uk!).not.toMatch(/[ыэъё]/i);
    }
  });
});
