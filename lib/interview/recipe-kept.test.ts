// П3 (#1474): откат book_any_lang — карточка рецепта, сохранённая на языке рассказа, остаётся видна (PDF, страница
// рецептов, экран блока) и не разбирается заново по-русски; флаг решает только создание новой. Память, mock-ИИ.
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
import type { Story } from "@/lib/types";
import { getFamilyStore, MemoryFamilyStore } from "@/lib/db/access";
import { DEMO_STORIES } from "@/lib/book/pdf/demo";
import { recipeLangs, voiceRecipes } from "./recipe-server";

const ANSWERS = {
  dish: "Кукси. Омани делала, мама моя.",
  need: "Ну, муки два стакана, яйцо одно, соли щепотку. Огурчик, капуста квашеная.",
  steps: "Тесто месили крутое. Потом раскатывали тонко-тонко и резали лапшу. Лапшу варили и промывали холодной водой.",
  when: "На Новый год всегда, и когда гости приезжали.",
};

async function family() {
  const store = getFamilyStore() as MemoryFamilyStore;
  const { family, storyteller } = await store.createFamily({
    name: "Книга семьи П3",
    gift_date: null,
    contact: null,
    storyteller: { name: "Рассказчик", name_ko: null, birth_year: 1940, birth_place: null },
    photo: null,
  });
  const d = DEMO_STORIES[0]!;
  const refs = Object.entries(ANSWERS).map(([item, text], i) => {
    const story: Story = {
      ...d,
      id: crypto.randomUUID(),
      family_id: family.id,
      storyteller_id: storyteller.id,
      session_id: null,
      question_id: `recipe-1-${item}`,
      audio_url: null,
      duration_sec: 30,
      title: null,
      quote: null,
      text_ru: null,
      title_ko: null,
      quote_ko: null,
      text_ko: null,
      transcript: text,
      status: "ready",
      facts: [],
      followups: [],
      error: null,
      created_at: `2026-12-14T10:00:0${i}Z`,
      updated_at: `2026-12-14T10:00:0${i}Z`,
    } as Story;
    store.stories.set(story.id, story);
    return { id: story.id, storyteller_id: storyteller.id, question_id: story.question_id };
  });
  return { familyId: family.id, storytellerId: storyteller.id, refs };
}

afterEach(() => vi.unstubAllEnvs());

describe("П3 (#1474): карточка рецепта на языке рассказа после отката book_any_lang", () => {
  it("recipeLangs: с флагом — новая на языке рассказа; без флага — только показ сохранённой; русский рассказ — как всегда", () => {
    expect(recipeLangs(["kk"], true)).toEqual({ lang: "kk" });
    expect(recipeLangs(["kk"], false)).toEqual({ keptLang: "kk" });
    expect(recipeLangs(["ru", "kk"], false)).toEqual({});
    expect(recipeLangs(["ru", "kk"], true)).toEqual({});
    expect(recipeLangs(null, false)).toEqual({});
  });

  it("карточка kk, сделанная при флаге, видна после отката и не перезаписывается русской; без неё — русский путь", async () => {
    vi.stubEnv("AI_MODE", "mock");
    const { familyId, storytellerId, refs } = await family();
    // при флаге: карточка на языке рассказа
    const made = await voiceRecipes(familyId, refs, storytellerId, { run: true, ...recipeLangs(["kk"], true) });
    expect(made).toHaveLength(1);
    expect(made[0]!.lang).toBe("kk");
    // флаг сняли: прежний путь (без keptLang) карточку не видит — дыра из #1474
    expect(await voiceRecipes(familyId, refs, storytellerId, {})).toEqual([]);
    // П3: показ по сохранённой карточке
    const kept = await voiceRecipes(familyId, refs, storytellerId, recipeLangs(["kk"], false));
    expect(kept).toEqual(made);
    // и толчок страницы (run) не разбирает её заново по-русски
    const again = await voiceRecipes(familyId, refs, storytellerId, { run: true, ...recipeLangs(["kk"], false) });
    expect(again).toEqual(made);
  });

  it("без сохранённой карточки на языке рассказа — без флага русская карточка, как раньше", async () => {
    vi.stubEnv("AI_MODE", "mock");
    const { familyId, storytellerId, refs } = await family();
    const ru = await voiceRecipes(familyId, refs, storytellerId, { run: true, ...recipeLangs(["kk"], false) });
    expect(ru).toHaveLength(1);
    expect(ru[0]!.lang).toBeUndefined();
    expect(await voiceRecipes(familyId, refs, storytellerId, {})).toEqual(ru);
  });
});
