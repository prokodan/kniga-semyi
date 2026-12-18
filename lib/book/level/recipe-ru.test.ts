// Л8b (#1386): «Рецепт семьи» из истории на языке рассказа → перевод на языки книги, и на русский тоже: одним переводом
// с оригинала (kk → ru, kk → en), без цепочки через русский. Русский рецепт — как раньше (на ru не переводится).
import { describe, expect, it } from "vitest";
import { readStoredRecipe, recipeCards, recipeHash, recipesToTranslate, type FamilyRecipe } from "./recipe";
import { translateRecipe } from "./recipe-run";

const kk: FamilyRecipe = { storyId: "s1", block: "traditions", storyTitle: null, dish: "бауырсақ", cook: "әжем", ingredients: ["ұн", "айран"], steps: ["Қамырды кешке қойдық.", "Майда пісірдік."], lang: "kk" };
const ruTr = { dish: "баурсак", cook: "бабушка", ingredients: ["мука", "айран"], steps: ["Тесто ставили с вечера.", "Жарили в масле."] };
const ru: FamilyRecipe = { storyId: "s2", block: "traditions", storyTitle: null, dish: "кукси", cook: "омани", ingredients: ["лапша", "бульон"], steps: ["Тянула лапшу.", "Заливала бульоном."] };

describe("Л8b #1386: рецепт на языке рассказа — перевод на русский книги", () => {
  it("книга kk, ru: рецепт kk встаёт в очередь на ru; книга kk | en — на en; на свой язык — нет", () => {
    expect(recipesToTranslate([kk], [], ["kk", "ru"]).map((x) => x.lang)).toEqual(["ru"]);
    expect(recipesToTranslate([kk], [], ["kk", "en"]).map((x) => x.lang)).toEqual(["en"]);
    expect(recipesToTranslate([kk], [], ["kk"])).toEqual([]);
  });

  it("русский рецепт на ru не переводится — как раньше (ru | ko → только ko)", () => {
    expect(recipesToTranslate([ru], [], ["ru", "ko"]).map((x) => x.lang)).toEqual(["ko"]);
    expect(recipeCards([ru], [], ["ru", "ko"])).toEqual([{ ...ru, tr: {} }]);
  });

  it("сохранённый перевод на ru читается и идёт в карточку книги", () => {
    const payload = { hash: recipeHash(kk), tr: { ru: ruTr }, tried: ["ru"] };
    expect(readStoredRecipe(payload)?.tr.ru).toEqual(ruTr);
    expect(recipeCards([kk], [{ kind: "recipe", key: "s1", choice: null, payload }], ["kk", "ru"])[0]!.tr).toEqual({ ru: ruTr });
    expect(recipesToTranslate([kk], [{ kind: "recipe", key: "s1", choice: null, payload }], ["kk", "ru"])).toEqual([]);
  });

  it("перевод — с оригинала (from kk, to ru), обратного перевода нет", async () => {
    const seen: { from?: string; to?: string }[] = [];
    const ai = {
      run: async (_step: string, input: { from?: string; to?: string }) => (seen.push({ from: input.from, to: input.to }), { text_ko: "Баурсак", title_ko: "", quote_ko: "", names: [] }),
      runWithMeta: async () => {
        throw new Error("обратный перевод не должен вызываться");
      },
    } as never;
    await translateRecipe(ai, { recipe: kk, lang: "ru", names: [], required: [] });
    expect(seen.length).toBeGreaterThan(0);
    expect(seen.every((x) => (x.from ?? "kk") === "kk")).toBe(true);
  });
});
