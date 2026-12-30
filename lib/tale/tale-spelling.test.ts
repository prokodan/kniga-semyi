// #2046: новая сказка пишется уже исправленными именами (правки «было → стало» семьи), а готовые сказки и книги без правок
// идут прежним входом: другой вход = другой ключ ai_cache = сказка пересоберётся за деньги.
import { afterEach, describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { getFamilyStore, MemoryFamilyStore } from "@/lib/db/access";
import { ai } from "@/lib/ai";
import { LIFE_BLOCKS, type Story } from "@/lib/types";
import { saveSpelling } from "@/lib/spelling/store";
import { grantTaleAccess } from "./access";
import { continueTale2, getTaleView, translateTale, writeTale, writeTaleSteps } from "./index";
import { taleInputStories } from "./pick";

const TEXT = "Мы с Галей Тэнг пасли телят у арыка. Күлшат приносила нам лепёшки, а Галя Тэнг пела песни.";
const FIXED = "Мы с Галей Тен пасли телят у арыка. Күләш приносила нам лепёшки, а Галя Тен пела песни.";

async function family(chapters = 3) {
  const store = getFamilyStore() as MemoryFamilyStore;
  const { family, storyteller } = await store.createFamily({
    name: "Семья Проверка",
    gift_date: null,
    contact: null,
    storyteller: { name: "Тэнг Ольга", name_ko: null, birth_year: 1940, birth_place: "Уштобе" },
    photo: null,
  });
  for (let i = 0; i < chapters; i++) {
    const story: Story = {
      id: crypto.randomUUID(),
      family_id: family.id,
      storyteller_id: storyteller.id,
      session_id: null,
      question_id: null,
      parent_story_id: null,
      block: LIFE_BLOCKS[i % LIFE_BLOCKS.length]!,
      status: "ready",
      audio_url: null,
      duration_sec: 300,
      transcript: TEXT,
      text_ru: TEXT,
      text_ko: null,
      title: "Песни Гали Тэнг",
      title_ko: null,
      quote: null,
      quote_ko: null,
      facts: [],
      followups: [],
      error: null,
      sort_order: i,
      created_at: new Date(Date.UTC(2026, 10, 20, 10, i)).toISOString(),
      updated_at: new Date(Date.UTC(2026, 10, 20, 10, i)).toISOString(),
    } as unknown as Story;
    store.stories.set(story.id, story);
  }
  await grantTaleAccess(family.id, "little", "gift");
  return { id: family.id, store };
}

const fix = async (id: string) => {
  await saveSpelling(id, { entity_id: null, source: "tree", from_ru: "Галя Тэнг", to_ru: "Галя Тен" });
  await saveSpelling(id, { entity_id: null, source: "names", from_ru: "Күлшат", to_ru: "Күләш" });
  await saveSpelling(id, { entity_id: null, source: "tree", from_ru: "Тэнг Ольга", to_ru: "Тен Ольга" });
};
const inputs = (spy: { mock: { calls: unknown[][] } }, step: string) => spy.mock.calls.filter((c) => c[0] === step).map((c) => c[1]);

afterEach(() => vi.restoreAllMocks());

describe("#2046: имена новой сказки", () => {
  it("«История для маленьких»: на вход ИИ идёт новое написание, база не меняется", async () => {
    const { id, store } = await family();
    await fix(id);
    const spy = vi.spyOn(ai, "run");
    const view = await writeTale(id);
    const [input] = inputs(spy, "tale") as { stories: { title: string; text_ru: string }[] }[];
    expect(input!.stories.map((s) => s.text_ru)).toEqual([FIXED, FIXED, FIXED]);
    expect(input!.stories[0]!.title).toBe("Песни Гали Тен");
    expect(JSON.stringify(input)).not.toMatch(/Тэнг|Күлшат/);
    expect(view.storytellerName).toBe("Тен Ольга");
    expect([...store.stories.values()].filter((s) => s.family_id === id).map((s) => s.text_ru)).toEqual([TEXT, TEXT, TEXT]);
  });

  it("«Сказка 2.0»: и план, и текст — с новым написанием, в том числе когда сказку дописывает сервер", async () => {
    const { id } = await family(12);
    await grantTaleAccess(id, "tale2", "order");
    await fix(id);
    const spy = vi.spyOn(ai, "run");
    let view = await writeTale(id, { kind: "tale2" });
    for (let i = 0; i < 5 && view.status === "writing"; i++) {
      await continueTale2(id);
      view = await getTaleView(id, "tale2");
    }
    expect(view.status).toBe("ready");
    for (const step of ["tale_plan", "tale_v2"]) {
      const sent = inputs(spy, step);
      expect(sent.length, step).toBeGreaterThan(0);
      expect(JSON.stringify(sent), step).toContain("Галя Тен");
      expect(JSON.stringify(sent), step).not.toMatch(/Тэнг|Күлшат/);
    }
  });
});

describe("#2046: готовые сказки не пересобираются за деньги", () => {
  it("книга без правок имён: вход шага прежний до буквы — ключ ai_cache тот же", async () => {
    const { id, store } = await family();
    const spy = vi.spyOn(ai, "run");
    await writeTale(id);
    const stories = [...store.stories.values()].filter((s) => s.family_id === id);
    const [input] = inputs(spy, "tale") as { stories: unknown }[];
    expect(input!.stories).toEqual(taleInputStories(stories));
  });

  it("правка имени после готовой сказки: показ и повторный запрос ИИ не зовут, перевод идёт с того же текста", async () => {
    const { id, store } = await family();
    store.families.get(id)!.book_langs = ["ru", "ko"];
    await writeTale(id);
    const before = vi.spyOn(ai, "run");
    await translateTale(id, "ko");
    const was = inputs(before, "translate");
    before.mockRestore();
    // перевод забыли (как у сказки, которую на корейский ещё не открывали) и поправили имя
    const mem = (globalThis as unknown as { __taleMemory: Map<string, { extra: { data: Record<string, unknown> } }> }).__taleMemory.get(id)!;
    mem.extra.data = { ...mem.extra.data, texts: {} };
    await fix(id);
    const spy = vi.spyOn(ai, "run");
    expect((await getTaleView(id)).status).toBe("ready");
    expect((await writeTale(id)).status).toBe("ready");
    expect(spy).not.toHaveBeenCalled();
    await translateTale(id, "ko");
    expect(inputs(spy, "translate")).toEqual(was);
  });

  it("готовая «Сказка 2.0» после правки имени тоже не пишется заново", async () => {
    const { id } = await family(12);
    await grantTaleAccess(id, "tale2", "order");
    expect((await writeTaleSteps(id, { kind: "tale2" })).status).toBe("ready");
    await fix(id);
    const spy = vi.spyOn(ai, "run");
    expect((await writeTale(id, { kind: "tale2" })).status).toBe("ready");
    expect(await continueTale2(id)).toMatchObject({ step: null });
    expect(spy).not.toHaveBeenCalled();
  });
});
