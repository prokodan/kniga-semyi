// Чат C (флаг asr_review): «Проверьте слово» на странице «Решения» /f/<токен>/decisions.
// В рассказе книжная расшифровка (stories.asr_unsure) сомневается в двух местах: «Софрос» (место, вариант «совхоз») и
// «омани» (слово семьи, без варианта). Карточка → выбор → слово в тексте рассказа поменялось, решение записано, слово —
// в словаре семьи (family_entities — подсказка следующим расшифровкам), карточка ушла. Своё слово — так же.
// Правка руками в /draft: вписали новое имя — оно в словаре.
// Флаги: asr_review включён окружением e2e, book_nav — семье через families.labs (как выкатка; e2e/env.ts).
// Семья создаётся ТОЛЬКО в локальной базе e2e. Снимки 390×844 — e2e-screens/word-check/ (артефакт CI).
import { mkdirSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const DIR = "e2e-screens/word-check";
const SIZE = { width: 390, height: 844 } as const;

function keys() {
  const pixel = test.info().project.name === "pixel";
  const id = (n: number) => `00000000-0000-4000-8000-${(0x8c0000 + (pixel ? 0x100 : 0) + n).toString(16).padStart(12, "0")}`;
  return { FAMILY: id(1), TELLER: id(2), STORY: id(11), TOKEN: (pixel ? "8c0b" : "8c0a").repeat(16) };
}

const TEXT = "После войны отца послали в Софрос под Уштобе. Там он и встретил маму. А омани держала дом и сад.";
const UNSURE = [
  { heard: "омани", suggestion: "", reason: "Слово семьи, расслышали неуверенно", sentence: "а омани держала дом и сад" },
  { heard: "Софрос", suggestion: "совхоз", reason: "Похоже на название места", sentence: "после войны отца послали в софрос под уштобе" },
];

function db(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  test.skip(!url || !key, "нужна локальная база e2e (supabase start)");
  return createClient(url!, key!, { auth: { persistSession: false } });
}

async function must(what: string, p: PromiseLike<{ error: { message: string } | null }>) {
  const { error } = await p;
  if (error) throw new Error(`${what}: ${error.message}`);
}

async function seed() {
  const { FAMILY, TELLER, STORY, TOKEN } = keys();
  const d = db();
  await must("удалить семью", d.from("families").delete().eq("id", FAMILY));
  await must("семья", d.from("families").insert({ id: FAMILY, name: `Проверьте слово E2E · ${test.info().project.name}`, access_token: TOKEN, book_langs: ["ru"], culture_packs: ["general", "koryo"], labs: ["book_nav"] }));
  await must("рассказчик", d.from("storytellers").insert({ id: TELLER, family_id: FAMILY, name: "Ким Чер Су", gender: "m", birth_year: 1941, birth_place: "Уштобе", consent_at: "2026-11-20T10:00:00+05:00" }));
  await must(
    "рассказ",
    d.from("stories").insert({
      id: STORY,
      family_id: FAMILY,
      storyteller_id: TELLER,
      block: "roots",
      question_id: "roots-01",
      transcript: TEXT,
      text_ru: TEXT,
      title: "После войны",
      quote: null,
      facts: [],
      status: "ready",
      duration_sec: 60,
      asr_unsure: UNSURE,
    }),
  );
}

async function shot(page: Page, name: string) {
  mkdirSync(DIR, { recursive: true });
  await page.screenshot({ path: `${DIR}/${test.info().project.name}-${name}.jpg`, type: "jpeg", quality: 60, fullPage: true, scale: "css" });
  const { scroll, width } = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, width: window.innerWidth }));
  expect.soft(scroll, `${name}: горизонтальная прокрутка (${scroll} > ${width})`).toBeLessThanOrEqual(width);
}

async function entities(): Promise<string[]> {
  const { data } = await db().from("family_entities").select("name_ru, source").eq("family_id", keys().FAMILY);
  return ((data ?? []) as { name_ru: string; source: string }[]).filter((e) => e.source === "family").map((e) => e.name_ru);
}

test.describe("«Проверьте слово» (asr_review)", () => {
  test.describe.configure({ mode: "serial" });
  test.beforeAll(seed);

  test("карточка → вариант: слово в тексте рассказа и в словаре, карточка ушла", async ({ page }) => {
    const { TOKEN, STORY } = keys();
    await page.setViewportSize(SIZE);
    await page.goto(`/f/${TOKEN}/decisions`);
    const block = page.getByTestId("word-checks");
    await expect(block).toBeVisible();
    const cards = block.getByTestId("word-check");
    // место — первым, хотя в расшифровке оно второе
    await expect(cards).toHaveCount(2);
    const first = cards.first();
    await expect(first.getByTestId("word-heard")).toHaveText("Софрос");
    await expect(first.getByTestId("word-sentence")).toHaveText("После войны отца послали в Софрос под Уштобе.");
    await expect(first.getByTestId("word-suggestion")).toHaveText("совхоз");
    await expect(first.getByTestId("word-keep")).toHaveText("как услышали: Софрос");
    await expect(cards.nth(1).getByTestId("word-suggestion")).toHaveCount(0);
    await shot(page, "1-cards");

    await first.getByTestId("word-suggestion").click();
    await expect(page.getByTestId("decisions-message")).toContainText("Поправили в рассказе: «совхоз»");
    await expect(page.getByTestId("word-check")).toHaveCount(1);
    const { data } = await db().from("stories").select("text_ru").eq("id", STORY).single();
    expect((data as { text_ru: string }).text_ru).toBe(TEXT.replace("Софрос", "совхоз"));
    const { data: dec } = await db().from("family_decisions").select("kind, choice, payload").eq("family_id", keys().FAMILY).eq("kind", "asr");
    expect(dec).toEqual([{ kind: "asr", choice: "word", payload: expect.objectContaining({ word: "совхоз", heard: "Софрос", pick: "suggestion" }) }]);
    expect(await entities()).toContain("совхоз");
    await shot(page, "2-decided");
  });

  test("свой вариант: слово в тексте и в словаре; карточек больше нет", async ({ page }) => {
    const { TOKEN, STORY } = keys();
    await page.setViewportSize(SIZE);
    await page.goto(`/f/${TOKEN}/decisions`);
    const card = page.getByTestId("word-check");
    await expect(card).toHaveCount(1);
    await card.getByTestId("word-own").fill("омони");
    await card.getByTestId("word-own-save").click();
    await expect(page.getByTestId("decisions-message")).toContainText("Поправили в рассказе: «омони»");
    await expect(page.getByTestId("word-checks")).toHaveCount(0);
    const { data } = await db().from("stories").select("text_ru").eq("id", STORY).single();
    expect((data as { text_ru: string }).text_ru).toContain("А омони держала дом");
    expect(await entities()).toEqual(expect.arrayContaining(["совхоз", "омони"]));
  });

  test("правка руками: новое имя в тексте рассказа — в словаре", async ({ request }) => {
    const { TOKEN, STORY } = keys();
    const { data } = await db().from("stories").select("title, quote, text_ru").eq("id", STORY).single();
    const s = data as { title: string; quote: string | null; text_ru: string };
    // рассказ мог ещё переводиться после прошлого шага — правка ждёт готовности
    await expect
      .poll(async () => (await db().from("stories").select("status").eq("id", STORY).single()).data?.status, { timeout: 30_000 })
      .not.toMatch(/^(transcribing|editing)$/);
    const res = await request.patch(`/api/stories/${STORY}/edit`, {
      headers: { "x-family-token": TOKEN },
      data: { title: s.title, quote: s.quote ?? "", text_ru: s.text_ru.replace("встретил маму", "встретил Пак Ен Хи") },
    });
    expect(res.status(), await res.text()).toBeLessThan(300);
    await expect.poll(entities).toContain("Пак Ен Хи");
  });
});
