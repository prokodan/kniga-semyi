// Д8a (решение Данила 14.12): «Рецепт семьи» скрыт за флагом family_recipe (по умолчанию выключен в Production).
// Выключен — рецепта нет нигде: уровень книги (экран книги и главы), вставки PDF-модели, «Решения», очередь перевода.
// Включён — как раньше. Сохранённые решения и переводы флаг не трогает.
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({})); // в тестах нет сборки Next с условием react-server
import { bookHead, composeInput, getBookLevel, loadSource, spelled } from "@/lib/book/build";
import { DEMO_KIOSK_STORIES } from "@/lib/book/pdf/demo";
import { recipesToTranslate } from "@/lib/book/level/recipe";
import { getFamilyStore, type MemoryFamilyStore } from "@/lib/db/access";
import { decisionsView } from "@/lib/decisions/items";
import { loadDecisions, saveDecision } from "@/lib/decisions/store";
import type { Story } from "@/lib/types";

afterEach(() => vi.unstubAllEnvs());

/** Семья с рассказом о блюде (чимчи из книги киоска — рецепт находится тем же кодом, что в продукте). labs — выкатка по семье. */
async function familyWithRecipe(labs?: string[]) {
  const store = getFamilyStore() as MemoryFamilyStore;
  const { family, storyteller } = await store.createFamily({
    name: "Д8a e2e",
    gift_date: null,
    contact: null,
    storyteller: { name: "Тест Рассказчик", name_ko: null, birth_year: 1940, birth_place: "Уштобе" },
    photo: null,
    ...(labs ? { labs } : {}),
  });
  for (const d of DEMO_KIOSK_STORIES) {
    const story: Story = {
      ...d,
      id: crypto.randomUUID(),
      family_id: family.id,
      storyteller_id: storyteller.id,
      session_id: null,
      question_id: null,
      audio_url: null,
      duration_sec: 300,
      transcript: d.text_ru,
      facts: [],
      followups: [],
      error: null,
      updated_at: d.created_at,
    };
    store.stories.set(story.id, story);
  }
  return family;
}

/** То, что собирают экран книги, PDF-модель, «Решения» и очередь перевода — одним проходом по одной семье. */
async function surfaces(familyId: string) {
  const level = await getBookLevel(familyId);
  if (!level) throw new Error("уровень книги не собрался — тест не проверяет флаг");
  const src = (await loadSource(familyId))!;
  const { src: spelledSrc, spell } = await spelled(src);
  const { title, elder } = bookHead(spelledSrc, null);
  const { input } = await composeInput(spelledSrc, spell, familyId, { origin: "https://kniga.example", title, elder });
  const stored = await loadDecisions(familyId);
  const decisions = decisionsView({ token: "t", level, rows: [], storytellerId: src.storyteller?.id, blocks: [], stored });
  return {
    found: level.recipes.length,
    screenCards: level.recipeCards.length,
    pdfRecipes: input.inserts?.recipes?.length ?? 0,
    decisionItems: decisions.recipes.length,
    toTranslate: recipesToTranslate(level.recipes, stored, ["ru", "ko"]).length,
  };
}

describe("флаг family_recipe (Д8a)", () => {
  it("выключен (Production, FLAGS_ON=none) — рецепта нет ни на экране, ни в PDF-модели, ни в «Решениях», ни в очереди перевода", async () => {
    vi.stubEnv("FLAGS_ON", "none");
    const family = await familyWithRecipe();
    expect(await surfaces(family.id)).toEqual({ found: 0, screenCards: 0, pdfRecipes: 0, decisionItems: 0, toTranslate: 0 });
  });

  it("включён (FLAGS_ON=family_recipe) — как раньше: карточка на экране, во вставках PDF, в «Решениях», перевод в очереди", async () => {
    vi.stubEnv("FLAGS_ON", "family_recipe");
    const family = await familyWithRecipe();
    expect(await surfaces(family.id)).toEqual({ found: 1, screenCards: 1, pdfRecipes: 1, decisionItems: 1, toTranslate: 1 });
  });

  it("выкатка по семье: флаг выключен окружением, но стоит в families.labs — рецепт у этой семьи есть, у соседней нет", async () => {
    vi.stubEnv("FLAGS_ON", "none");
    const on = await familyWithRecipe(["family_recipe"]);
    const off = await familyWithRecipe();
    expect((await surfaces(on.id)).screenCards).toBe(1);
    expect((await surfaces(off.id)).screenCards).toBe(0);
  });

  it("сохранённые решения и переводы флаг не удаляет: выключили — скрыто, включили — вернулось с прежним выбором", async () => {
    vi.stubEnv("FLAGS_ON", "family_recipe");
    const family = await familyWithRecipe();
    const level = (await getBookLevel(family.id))!;
    const storyId = level.recipes[0]!.storyId;
    expect(await saveDecision(family.id, "recipe", storyId, { choice: "hide" })).toBe(true);

    vi.stubEnv("FLAGS_ON", "none");
    expect((await surfaces(family.id)).decisionItems).toBe(0);
    expect((await loadDecisions(family.id)).find((d) => d.kind === "recipe" && d.key === storyId)?.choice).toBe("hide");

    vi.stubEnv("FLAGS_ON", "family_recipe");
    const back = await surfaces(family.id);
    expect(back.decisionItems).toBe(1);
    expect(back.screenCards).toBe(0); // выбор «Не печатать в книге» сохранился
  });
});
