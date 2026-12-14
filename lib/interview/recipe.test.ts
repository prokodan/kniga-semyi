// Д8b (#1263, флаг family_recipe_v2): блок «Рецепт семьи» — состояние из ответов, уточнение только по недостающему
// минимуму, отказ (по-русски и по-казахски) и «Пропустить», до трёх рецептов.
import { describe, expect, it } from "vitest";
import { RECIPE_CLARIFY, RECIPE_QUESTIONS, RECIPES_MAX, isRecipeAnswer, parseRecipeQuestionId, recipeQuestionId } from "@/content/questions/recipe";
import { clarifyFor, recipeFlow, type RecipeAnswerRow } from "./recipe";

let seq = 0;
const row = (questionId: string, transcript: string | null): RecipeAnswerRow => {
  seq += 1;
  return { id: `s${seq}`, question_id: questionId, transcript, status: transcript == null ? "transcribing" : "ready", created_at: `2026-12-14T10:00:${String(seq).padStart(2, "0")}Z` };
};

const ANSWERS = {
  dish: "Кукси. Омани делала, мама моя.",
  need: "Ну, муки два стакана, яйцо одно, соли щепотку. Огурчик, капуста квашеная.",
  steps: "Тесто месили крутое. Потом раскатывали тонко-тонко и резали лапшу. Лапшу варили и промывали холодной водой.",
  when: "На Новый год всегда, и когда гости приезжали.",
};

describe("ид ответов блока", () => {
  it("recipe-<n>-<пункт>[-more]: разбирается, не путается с вопросами банка", () => {
    expect(recipeQuestionId(2, "steps", true)).toBe("recipe-2-steps-more");
    expect(parseRecipeQuestionId("recipe-2-steps-more")).toEqual({ n: 2, item: "steps", more: true });
    expect(isRecipeAnswer("recipe-1-dish")).toBe(true);
    for (const q of ["traditions-02", "recipe", "recipe-1-cake", null, undefined]) expect(isRecipeAnswer(q)).toBe(false);
  });
  it("вопросы и уточнения есть на ru, kk и ko", () => {
    for (const q of Object.values(RECIPE_QUESTIONS)) for (const l of ["ru", "kk", "ko"] as const) expect(q.text[l].trim()).not.toBe("");
    for (const c of Object.values(RECIPE_CLARIFY)) for (const l of ["ru", "kk", "ko"] as const) expect(c[l].trim()).not.toBe("");
  });
});

describe("уточнение — только по недостающему пункту минимума", () => {
  it("полные ответы — без уточнений", () => {
    for (const [item, text] of Object.entries(ANSWERS)) expect(clarifyFor(item as keyof typeof ANSWERS, text)).toBeNull();
  });
  it("нет того, кто готовил, — «кто готовил»; нет продуктов — «что ещё клали»; продукты без меры — «сколько»", () => {
    expect(clarifyFor("dish", "Пирожки с капустой пекли.")).toBe("cook");
    expect(clarifyFor("dish", "Бабушка пекла пирожки.")).toBeNull();
    expect(clarifyFor("dish", "Я сама всегда делала пельмени.")).toBeNull();
    expect(clarifyFor("need", "Мука.")).toBe("foods");
    expect(clarifyFor("need", "Мука, яйца, вода.")).toBe("amounts");
    expect(clarifyFor("need", "Мука, яйца, вода — на глаз.")).toBeNull();
  });
  it("один шаг — «что сначала, что потом»; нет случая — «по какому случаю»", () => {
    expect(clarifyFor("steps", "Варили.")).toBe("steps");
    expect(clarifyFor("when", "Ну, готовили.")).toBe("when");
    expect(clarifyFor("when", "На Наурыз.")).toBeNull();
  });
  it("ответ не по-русски: уточняем только совсем короткий", () => {
    expect(clarifyFor("need", "Ұн, жұмыртқа, тұз, су алатынбыз.", false)).toBeNull();
    expect(clarifyFor("need", "Ұн.", false)).toBe("foods");
    expect(clarifyFor("dish", "Бауырсақ.", false)).toBeNull();
  });
});

describe("состояние блока", () => {
  it("не начат — вопроса нет, можно начать первый", () => {
    const s = recipeFlow([], {});
    expect(s).toMatchObject({ ask: null, canMore: true, nextN: 1, recipes: [] });
  });
  it("начат — первый вопрос «блюдо»; ответы по порядку; без уточнений — к следующему", () => {
    expect(recipeFlow([], { 1: { started: true } }).ask).toMatchObject({ n: 1, item: "dish", more: false, questionId: "recipe-1-dish" });
    const rows = [row("recipe-1-dish", ANSWERS.dish), row("recipe-1-need", ANSWERS.need)];
    expect(recipeFlow(rows, { 1: { started: true } }).ask).toMatchObject({ item: "steps", more: false });
  });
  it("короткий ответ — одно уточнение; после уточнения — дальше, второго нет", () => {
    const rows = [row("recipe-1-dish", "Пирожки пекли.")];
    const s1 = recipeFlow(rows, {});
    expect(s1.ask).toMatchObject({ item: "dish", more: true, questionId: "recipe-1-dish-more", text: RECIPE_CLARIFY.cook });
    const s2 = recipeFlow([...rows, row("recipe-1-dish-more", "Не помню уже.")], {});
    expect(s2.ask).toMatchObject({ item: "need", more: false });
  });
  it("расшифровки ещё нет — вопрос закрыт без уточнения (рассказчика не держим)", () => {
    expect(recipeFlow([row("recipe-1-dish", null)], {}).ask).toMatchObject({ item: "need" });
  });
  it("отказ на вопрос рецепта (по-русски) — без уточнения, дальше", () => {
    const rows = [row("recipe-1-dish", ANSWERS.dish), row("recipe-1-need", "Не хочу об этом говорить.")];
    const s = recipeFlow(rows, {});
    expect(s.ask).toMatchObject({ item: "steps", more: false });
    expect(s.recipes[0]!.items.find((i) => i.item === "need")!.status).toBe("refused");
  });
  it("отказ по-казахски — тоже отказ", () => {
    const s = recipeFlow([row("recipe-1-dish", "Бұл туралы айтқым келмейді.")], {});
    expect(s.recipes[0]!.items[0]!.status).toBe("refused");
    expect(s.ask).toMatchObject({ item: "need" });
  });
  it("«Пропустить» — вопрос закрыт; и основной, и уточнение", () => {
    expect(recipeFlow([], { 1: { started: true, skipped: ["dish"] } }).ask).toMatchObject({ item: "need" });
    expect(recipeFlow([row("recipe-1-dish", "Пирожки пекли.")], { 1: { skipped: ["dish"] } }).ask).toMatchObject({ item: "need" });
  });
  it("все вопросы закрыты — рецепт готов, можно ещё; отказ на всё — рецепт без ответов", () => {
    const rows = Object.entries(ANSWERS).map(([item, text]) => row(`recipe-1-${item}`, text));
    const s = recipeFlow(rows, {});
    expect(s.ask).toBeNull();
    expect(s.recipes[0]).toMatchObject({ n: 1, done: true, answered: true });
    expect(s).toMatchObject({ canMore: true, nextN: 2 });
    const none = recipeFlow([], { 1: { started: true, skipped: ["dish", "need", "steps", "when"] } });
    expect(none.recipes[0]).toMatchObject({ done: true, answered: false });
  });
  it("до трёх рецептов", () => {
    const rows = [1, 2, 3].flatMap((n) => Object.entries(ANSWERS).map(([item, text]) => row(`recipe-${n}-${item}`, text)));
    const s = recipeFlow(rows, {});
    expect(s.recipes).toHaveLength(RECIPES_MAX);
    expect(s).toMatchObject({ ask: null, canMore: false, nextN: null });
  });
});
