// Д8b (#1263, флаг family_recipe_v2): сквозной mock без ключей — книга записана → приглашение → ответы блока «Рецепт
// семьи» → шаг ИИ recipe_extract (заглушка роутера) → проверки кодом → карточка → страница «Рецепты нашей семьи» в PDF
// после «Наказа внукам» и до выходных данных. Плюс: ИИ вернул слово не из рассказа или низкую уверенность — карточки нет.
import * as mupdf from "mupdf";
import { describe, expect, it } from "vitest";
import { RECIPE_PHRASES } from "@/content/questions/recipe";
import { createRouter } from "@/lib/ai/router";
import { MemoryStore } from "@/lib/ai/store";
import { recipeFlow, type RecipeAnswerRow } from "@/lib/interview/recipe";
import { libraryKeySet } from "@/lib/voice/library-texts";
import { normalizeText, textKey } from "@/lib/voice/text";
import { checkExtracted, extractRecipe, RECIPE_CONFIDENCE_MIN, type RecipeSource } from "../level/recipe-extract";
import { recipeOutsideWords } from "../level/recipe";
import { DEMO_KIOSK_BOOK } from "./demo";
import { composeBook, type BookInput, type FamilyRecipePage } from "./model";
import { renderBook } from "./render";

const ANSWERS = {
  dish: "Кукси. Омани делала, мама моя.",
  need: "Ну, муки два стакана, яйцо одно, соли щепотку. Огурчик, капуста квашеная.",
  steps: "Тесто месили крутое. Потом раскатывали тонко-тонко и резали лапшу. Лапшу варили и промывали холодной водой.",
  when: "На Новый год всегда, и когда гости приезжали.",
};
const voiceUrl = (id: string) => `https://kniga.example/listen/${id}?s=AAAAAAAAAAAAAAAAAAAAAA`;
const base: BookInput = {
  ...DEMO_KIOSK_BOOK,
  voiceUrl,
  builtAt: new Date("2026-12-14T00:00:00Z"),
  inserts: { behest: { phrases: ["Берегите друг друга и не забывайте, откуда вы."], voiceUrl: voiceUrl("behest") } },
};

function pagesText(pdf: Buffer): string[] {
  const doc = mupdf.Document.openDocument(pdf, "application/pdf");
  const out: string[] = [];
  for (let i = 0; i < doc.countPages(); i++) out.push(doc.loadPage(i).toStructuredText("preserve-whitespace").asText().replace(/[-­]\n/g, "").replace(/\s+/g, " "));
  return out;
}

const rows: RecipeAnswerRow[] = Object.entries(ANSWERS).map(([item, text], i) => ({
  id: `story-${item}`,
  question_id: `recipe-1-${item}`,
  transcript: text,
  status: "ready",
  created_at: `2026-12-14T10:00:0${i}Z`,
}));

/** Источник карточки — тем же путём, что на сервере (recipe-server.ts → recipeSource). */
function sourceOf(list: readonly RecipeAnswerRow[]): RecipeSource {
  const p = recipeFlow(list, {}).recipes[0]!;
  expect(p).toMatchObject({ done: true, answered: true });
  const answers = p.items.filter((i) => i.status === "answered").map((i) => ({ item: i.item, text: i.text }));
  return { n: 1, keyStoryId: p.items[0]!.storyIds[0]!, voiceStoryId: p.items[2]!.storyIds[0]!, answers };
}

const stub = (out: Record<string, unknown>) => ({ run: async () => out }) as never;

describe("Д8b: рецепт блока — от приглашения до страницы PDF (mock, без ключей)", () => {
  it("приглашение звучит голосом: фраза есть в библиотеке голоса, вопросы и уточнения — тоже", () => {
    const keys = libraryKeySet();
    for (const t of [RECIPE_PHRASES.invite.ru, RECIPE_PHRASES.refused.ru, RECIPE_PHRASES.done.ru]) expect(keys.has(textKey(normalizeText(t)))).toBe(true);
  });

  it("книга готова → приглашение → ответы → карточка (заглушка ИИ, проверки кодом) → страница после «Наказа»", async () => {
    // приглашение: рецептов нет — можно начать первый; начали — первый вопрос
    expect(recipeFlow([], {})).toMatchObject({ ask: null, canMore: true, nextN: 1 });
    expect(recipeFlow([], { 1: { started: true } }).ask?.item).toBe("dish");
    // три ответа по существу + отказ на «когда» — рецепт закрыт
    const answered = [...rows.slice(0, 3), { ...rows[3]!, transcript: "Не хочу об этом говорить." }];
    const src = sourceOf(answered);
    expect(src.answers.map((a) => a.item)).toEqual(["dish", "need", "steps"]);
    const ai = createRouter({ store: new MemoryStore(), mode: () => "mock" });
    const got = await extractRecipe(ai, src);
    expect(got.reason).toBe("ok");
    expect(got.confidence).toBeGreaterThanOrEqual(RECIPE_CONFIDENCE_MIN);
    const recipe = got.recipe!;
    expect(recipe).toMatchObject({ storyId: "story-dish", dish: "Кукси", cook: "омани" });
    expect(recipe.ingredients.length).toBeGreaterThanOrEqual(2);
    expect(recipe.steps).toContain("Тесто месили крутое.");
    // каждое слово карточки — из ответов рассказчика
    expect(recipeOutsideWords(recipe, Object.values(ANSWERS).join("\n\n"))).toEqual([]);

    // страница в PDF: раздел «Рецепты нашей семьи» после «Наказа внукам», до выходных данных; QR — голос рецепта
    const page: FamilyRecipePage = { ...recipe, tr: {}, voiceUrl: voiceUrl(src.voiceStoryId) };
    const plain = composeBook(base);
    expect(plain.inserts).not.toHaveProperty("familyRecipes");
    expect(composeBook({ ...base, inserts: { ...base.inserts, familyRecipes: [] } })).toEqual(plain);
    for (const design of [undefined, "v3"] as const) {
      const book = await renderBook({ ...base, inserts: { ...base.inserts, familyRecipes: [page] }, ...(design ? { design } : {}) });
      const pages = pagesText(book.pdf);
      const behest = pages.findIndex((t) => t.includes("Берегите друг друга"));
      const card = pages.findIndex((t) => t.includes("Тесто месили крутое"));
      const colophon = pages.length - 1;
      expect(behest, design ?? "v1").toBeGreaterThan(0);
      expect(card, design ?? "v1").toBeGreaterThan(behest);
      expect(card, design ?? "v1").toBeLessThan(colophon);
      expect(pages[card]).toContain("Рецепты нашей семьи");
      // в оглавлении — свой пункт
      expect(pages.slice(0, 4).some((t) => t.includes("Рецепты нашей семьи"))).toBe(true);
    }
  }, 120_000);

  it("ИИ вернул слово не из рассказа — карточки нет", () => {
    const src = sourceOf(rows);
    const out = { dish: "Кукси", cook: "омани", ingredients: ["мука — два стакана", "шафран"], steps: ["Тесто месили крутое."], confidence: 0.95 };
    expect(checkExtracted(out, src)).toMatchObject({ recipe: null, reason: "outside", outside: 1 });
    // новый глагол в шаге («перемешать») — тоже слово не из рассказа
    expect(checkExtracted({ ...out, ingredients: ["мука"], steps: ["Тесто перемешать и месили крутое."] }, src).reason).toBe("outside");
  });

  it("уверенность ниже 0.8 или пустая карточка — карточки нет; сокращённый шаг без новых слов — годится", async () => {
    const src = sourceOf(rows);
    const good = { dish: "Кукси", cook: "омани", ingredients: ["мука — два стакана", "яйцо одно"], steps: ["Раскатывали тонко-тонко и резали лапшу.", "Лапшу варили и промывали холодной водой."], confidence: 0.9 };
    expect(checkExtracted(good, src)).toMatchObject({ reason: "ok", recipe: { ingredients: ["мука — два стакана", "яйцо одно"] } });
    expect(checkExtracted({ ...good, confidence: 0.79 }, src)).toMatchObject({ recipe: null, reason: "confidence" });
    expect(checkExtracted({ ...good, steps: [] }, src)).toMatchObject({ recipe: null, reason: "empty" });
    // тот же ответ через «роутер»: модель придумала продукт — карточки нет
    expect((await extractRecipe(stub({ ...good, ingredients: ["сахар"] }), src)).reason).toBe("outside");
  });
});
