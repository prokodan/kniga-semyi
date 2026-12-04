// U5: кабинет центра АКНЦ и архив киоска на общем книжном модуле (loadBookView + components/book). В обычном e2e book_nav
// окружением выключен (e2e/env.ts), поэтому здесь — своя семья киоска с labs = ["book_nav"] (остальные флаги, в том числе
// book_assembler и family_tree, включает окружение e2e): как выкатка семье.
//  1) /center — «Книга 2.0»; /center/families — строка «книга 2.0 · …» в карточке семьи;
//  2) /center/archive — главы из модели: раскрываются на месте (текст RU | KR), рассказы — ссылками кабинета; центр не правит;
//  3) /center/tree/<семья> — древо только для чтения;
//  4) /kiosk/archive и «▶ Показ» — связная глава из модели; ни токена семьи, ни ссылок на её страницы, ни голоса.
// Семья создаётся ТОЛЬКО в локальной базе e2e. Имя *.center.spec.ts — проект iphone.
import { expect, test, type Page } from "@playwright/test";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { E2E_ENV, adminLogin } from "./support";

const id = (n: number) => `00000000-0000-4000-8000-${(0x7750000 + n).toString(16).padStart(12, "0")}`;
const FAMILY = id(1);
const TELLER = id(2);
const TOKEN = "775a".repeat(16);
const S = { roots: id(11), father: id(12), youth: id(13) };
const CH = { roots: id(21), rootsKo: id(22) };
const ELDER = "Тен Вера Ивановна";
const FAMILY_NAME = "Книга семьи · Тен (модуль E2E)";
const CHAPTER_RU = ["Я родилась в Уштобе, в саманном доме у арыка.", "Аппади был бригадиром на рисе, а омани держала дом."].join("\n\n");
const CHAPTER_KO = ["나는 우슈토베의 흙집에서 태어났다.", "아버지는 벼농사 작업반장이셨고, 어머니는 집안을 돌보셨다."].join("\n\n");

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

test.describe.configure({ mode: "serial" });

test.beforeAll(async () => {
  const d = db();
  const story = (sid: string, block: string, title: string, text: string, min: number) => ({
    id: sid,
    family_id: FAMILY,
    storyteller_id: TELLER,
    block,
    question_id: `${block}-01`,
    transcript: text,
    text_ru: text,
    title,
    status: "ready",
    duration_sec: 60,
    created_at: new Date(Date.now() - min * 60_000).toISOString(),
  });
  const chapter = (cid: string, lang: string, text: string, o: Record<string, unknown>) => ({
    id: cid,
    family_id: FAMILY,
    storyteller_id: TELLER,
    block: "roots",
    lang,
    status: "ready",
    text,
    story_order: [S.roots, S.father],
    captions: [],
    source_hash: "e2e-775-roots",
    scores: {},
    checks: [],
    gaps: [],
    attempts: 1,
    error: null,
    ...o,
  });
  await must("удалить семью", d.from("families").delete().eq("id", FAMILY));
  await must(
    "семья",
    d.from("families").insert({
      id: FAMILY,
      name: FAMILY_NAME,
      access_token: TOKEN,
      source: "kiosk",
      archive_consent: true,
      book_langs: ["ru", "ko"],
      culture_packs: ["general", "koryo"],
      labs: ["book_nav"],
    }),
  );
  await must("рассказчик", d.from("storytellers").insert({ id: TELLER, family_id: FAMILY, name: ELDER, gender: "f", birth_year: 1941, birth_place: "Уштобе", consent_at: "2026-12-01T10:00:00+05:00" }));
  await must(
    "истории",
    d.from("stories").insert([
      story(S.roots, "roots", "Дом у арыка", "Я родилась в Уштобе, в саманном доме у арыка.", 60),
      story(S.father, "roots", "Аппади на рисе", "Аппади был бригадиром на рисе, а омани держала дом.", 50),
      story(S.youth, "youth", "Техникум", "Учились мы в Талдыкоргане, в техникуме.", 40),
    ]),
  );
  await must(
    "главы",
    d.from("book_chapters").insert([
      chapter(CH.roots, "ru", CHAPTER_RU, { title: "Дом у арыка", epigraph: "Рис сажали всей семьёй" }),
      chapter(CH.rootsKo, "ko", CHAPTER_KO, { title: "아릭 옆의 집", epigraph: "온 가족이 벼를 심었다" }),
    ]),
  );
});

test.afterAll(async () => {
  await must("убрать семью", db().from("families").delete().eq("id", FAMILY));
});

async function kioskLogin(page: Page) {
  await page.goto("/kiosk");
  const pin = page.getByLabel("PIN волонтёра");
  if (await pin.isVisible().catch(() => false)) {
    await pin.fill(E2E_ENV.KIOSK_PIN);
    await page.getByRole("button", { name: "Войти" }).click();
  }
  await expect(page.getByRole("heading", { name: "Очередь дня" })).toBeVisible();
}

test("центр: сводка и карточка семьи — «книга 2.0» из модели книги", async ({ page }) => {
  await adminLogin(page, "/center");
  await expect(page.locator("[data-v2-totals]")).toBeVisible();
  await page.goto("/center/families");
  const card = page.getByRole("listitem").filter({ hasText: FAMILY_NAME });
  await expect(card.locator("[data-book-module]")).toContainText("книга 2.0");
  await expect(card.locator("[data-book-module]")).toContainText("1 связная глава");
  await expect(card.locator("[data-book-module]")).toContainText("1 рассказами");
});

test("центр: архив — главы из модели раскрываются на месте, рассказы ссылками кабинета; центр не правит", async ({ page }) => {
  await adminLogin(page, "/center"); // вход по PIN — на /center, затем в архив
  await page.goto("/center/archive");
  const article = page.locator("article").filter({ hasText: ELDER });
  await expect(article.getByTestId("book-shelf")).toBeVisible();
  await expect(article).toContainText("книга 2.0");
  const roots = article.locator('[data-v2-chapter="roots"]');
  await expect(roots).toHaveAttribute("data-status", "chapter");
  await roots.locator("summary").click();
  await expect(roots.getByTestId("chapter-text-ru")).toContainText("саманном доме");
  await expect(roots.getByTestId("chapter-langs")).toBeVisible();
  await expect(roots.locator('a[href^="/chapter/"]').first()).toHaveAttribute("href", /^\/chapter\/.+\?token=/);
  await expect(roots).not.toContainText("поправить имена и даты");
  await expect(article.locator('[data-v2-chapter="youth"]')).toHaveAttribute("data-status", "stories");
  await expect(article.getByRole("link", { name: "Глава RU · KR" })).toHaveCount(0);
  // древо — у себя в кабинете, только чтение
  await article.getByTestId("shelf-tree").click();
  await page.waitForURL(new RegExp(`/center/tree/${FAMILY}`));
  await expect(page.getByRole("heading", { name: "Древо семьи" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Добавить человека" })).toHaveCount(0);
  await expect(page.getByTestId("photo-input")).toHaveCount(0);
  await expect(page.getByTestId("record-story")).toHaveCount(0);
});

test("киоск: архив и «▶ Показ» — связная глава из модели, без токена, ссылок на семью и голоса", async ({ page }) => {
  await kioskLogin(page);
  await page.goto("/kiosk/archive");
  await expect(page.getByRole("heading", { name: "Архив", exact: true })).toBeVisible();
  const family = page.getByRole("listitem").filter({ hasText: ELDER }).first();
  await expect(family).toContainText("Корни · связная глава");
  await expect(family).toContainText("Дом у арыка");
  await expect(family).toContainText("Техникум");
  expect(await page.content()).not.toContain(TOKEN);
  const hrefs = await page.locator("a[href]").evaluateAll((as) => as.map((a) => a.getAttribute("href") ?? ""));
  for (const h of hrefs) expect(h, h).not.toMatch(/token=|\/listen\/|^\/f\/|^\/book\/|^\/chapter\//);
  await expect(page.locator("audio")).toHaveCount(0);

  await family.getByRole("link").filter({ hasText: "связная глава" }).click();
  await page.waitForURL(/\/kiosk\/archive\/show/);
  await expect(page.getByRole("heading", { level: 1, name: "Дом у арыка" })).toBeVisible();
  await expect(page.getByText("나는 우슈토베의 흙집에서 태어났다.", { exact: false })).toBeVisible();
  expect(await page.content()).not.toContain(TOKEN);
  await expect(page.locator("audio")).toHaveCount(0);
});
