// #2015: карточка рецепта — только из рассказа, где рассказывают, как готовили. Истории вымышленные.
import { describe, expect, it } from "vitest";
import type { BookLang } from "@/lib/types";
import { familyRecipes, recipeOf } from "./recipe";

const story = (text: string, o: { block?: "traditions" | "childhood" | "roots"; q?: string | null; lang?: BookLang } = {}) => ({ id: "s", block: o.block ?? ("childhood" as const), questionId: o.q ?? "childhood-02", title: null, text, ...(o.lang ? { lang: o.lang } : {}) });

const WINTER =
  "Первую зиму хлеба не было совсем. Вечером Аиша вернулась с мужем и принесла лепёшки, завёрнутые в платок, и кувшин молока. " +
  "Весной бабушка понесла соседям первую капусту и перец. Дедушка посеял рис, воды в арыке не хватало. Платок до сих пор лежит у меня, завёрнутый в бумагу.";
const POTATO = "Тётя Галя пришла с мужем и принесла картошку, завёрнутую в мешок, и бидон молока. Мама поставила на стол суп. Потом они уехали в Омск.";

describe("#2015: рецепт — только где готовят", () => {
  it("голодная зима и гости с картошкой — рецепта нет, в любом разделе", () => {
    for (const text of [WINTER, POTATO]) {
      for (const block of ["childhood", "roots", "traditions"] as const) {
        expect(recipeOf(story(text, { block }))).toBeNull();
        expect(familyRecipes([story(text, { block })])).toEqual([]);
      }
    }
  });

  it("огород и одно слово готовки — ещё не рецепт", () => {
    expect(recipeOf(story("Посеяли рис, посадили капусту и морковь. Мама варила суп. Вода шла по арыку."))).toBeNull();
    expect(recipeOf(story("Мама поставила молоко и хлеб на подоконник. Стулья мыли водой с солью."))).toBeNull();
  });

  it("готовка в рассказе другого раздела: рецепт есть, а чужие предложения в шаги не попадают", () => {
    const text = "Дедушка посеял рис, воды не было. Мы жили на станции. Школа была далеко. Мама варила борщ: свёклу отдельно тушила с уксусом. Капусту резала тонко, в конце клала чеснок и сало. Гости привезли картошку и молоко.";
    const r = recipeOf(story(text))!;
    expect(r.dish).toBe("Борщ");
    expect(r.steps).toEqual(["Мама варила борщ: свёклу отдельно тушила с уксусом.", "Капусту резала тонко, в конце клала чеснок и сало."]);
    expect(r.ingredients).toEqual(["свёкла", "уксус", "капуста", "чеснок", "сало"]);
  });

  it("ответ на вопрос о рецепте — как раньше, без «принесла» и «посеял»", () => {
    const text = "Шаньги. На сметане, сверху картошка с яйцом. Соседка принесла молоко и хлеб.";
    const r = recipeOf(story(text, { block: "traditions", q: "traditions-02" }))!;
    expect(r.steps).toEqual(["На сметане, сверху картошка с яйцом."]);
    expect(r.ingredients).toEqual(["сметана", "картошка", "яйцо"]);
  });

  it("перечень продуктов и одно слово готовки — рецепт (наурыз көже)", () => {
    const r = recipeOf(story("Әже варила наурыз көже из семи продуктов.\nВоду, мясо, соль, жир, пшено, рис, молоко. Семь, иначе не считается.", { block: "traditions", q: "traditions-03" }))!;
    expect(r.dish).toBe("Наурыз көже");
    expect(r.ingredients).toHaveLength(7);
  });

  it("другие языки: принесли, посеяли, купили — не рецепт", () => {
    const cases: [BookLang, string][] = [
      ["uk", "Хліба не було. Сусідка принесла картоплю, загорнуту в хустку, і молоко. Дід посіяв рис, води не було."],
      ["en", "There was no bread. Our neighbour brought milk and potatoes wrapped in a cloth. Grandpa planted rice and cabbage."],
      ["kk", "Нан болмады. Көршіміз орамалға орап нан мен сүт әкелді. Атам күріш екті, су жоқ еді."],
      ["tr", "Ekmek yoktu. Komşumuz beze sarılmış ekmek ve süt getirdi. Dedem pirinç ekti, su yoktu."],
      ["ko", "빵이 없었다. 이웃이 쌀과 우유를 보자기에 넣어 가져왔다. 할아버지가 배추와 무를 심었다."],
    ];
    for (const [lang, text] of cases) expect(recipeOf(story(text, { lang })), lang).toBeNull();
  });
});
