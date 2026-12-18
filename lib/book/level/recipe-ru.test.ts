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

// Л9a (#1432): рецепт из истории на языке рассказа — обратный перевод на язык оригинала (правила пар Л6b) и сверка кодом
describe("#1432 обратный перевод рецепта для пар не с русского", () => {
  const withNums: FamilyRecipe = { ...kk, ingredients: ["2 стақан ұн", "айран"], steps: ["Қамырды 3 сағат қойдық.", "Майда пісірдік."] };
  const fwd = "баурсак\n\nбабушка\n\n2 стакана муки, айран\n\nТесто ставили на 3 часа.\n\nЖарили в масле.";
  function stub(back: string) {
    const seen: string[] = [];
    const ai = {
      run: async (_step: string, input: { from?: string; to?: string }) => {
        seen.push(`${input.from}→${input.to}`);
        return { text_ko: input.from === "kk" ? fwd : back, title_ko: "", quote_ko: "", names: [] };
      },
      runWithMeta: async () => {
        throw new Error("back_translate (сверка с русским) для такой пары не зовётся");
      },
    } as never;
    return { ai, seen };
  }

  it("kk → ru: обратный перевод ru → kk сошёлся (абзацы, продукты, числа) — перевод годен", async () => {
    const { ai, seen } = stub("бауырсақ\n\nәжем\n\n2 стақан ұн, айран\n\nҚамырды 3 сағат қойдық.\n\nМайда пісірдік.");
    const t = await translateRecipe(ai, { recipe: withNums, lang: "ru", names: [], required: [] });
    expect(t.reason).toBeNull();
    expect(t.tr?.ingredients).toEqual(["2 стакана муки", "айран"]);
    expect(seen).toEqual(["kk→ru", "ru→kk"]);
  });

  it("число потерялось в переводе — рецепт без перевода, причина в reasons", async () => {
    const { ai } = stub("бауырсақ\n\nәжем\n\n2 стақан ұн, айран\n\nҚамырды кешке қойдық.\n\nМайда пісірдік.");
    const t = await translateRecipe(ai, { recipe: withNums, lang: "ru", names: [], required: [] });
    expect(t.tr).toBeNull();
    expect(t.reason).toContain("обратный перевод: числа оригинала потерялись: 3");
  });

  it("продуктов в обратном переводе меньше — рецепт без перевода", async () => {
    const { ai } = stub("бауырсақ\n\nәжем\n\n2 стақан ұн\n\nҚамырды 3 сағат қойдық.\n\nМайда пісірдік.");
    expect((await translateRecipe(ai, { recipe: withNums, lang: "ru", names: [], required: [] })).reason).toContain("продуктов");
  });

  it("русский рецепт → en: как раньше, без обратного перевода", async () => {
    const seen: string[] = [];
    const ai = {
      run: async (_s: string, input: { from?: string; to?: string }) => (seen.push(`${input.from}→${input.to}`), { text_ko: "kuksi\n\nomani\n\nnoodles, broth\n\nPulled noodles.\n\nPoured broth.", title_ko: "", quote_ko: "", names: [] }),
      runWithMeta: async () => {
        throw new Error("не ждали");
      },
    } as never;
    const t = await translateRecipe(ai, { recipe: ru, lang: "en", names: [], required: [] });
    expect(t.reason).toBeNull();
    expect(seen.every((x) => x.startsWith("ru→"))).toBe(true);
  });
});
