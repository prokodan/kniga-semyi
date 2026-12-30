// U1 (#770): книжный модуль на странице семьи. Чат 2C-7 (#922): флага book_nav и прежней страницы /f больше нет — хаб у всех.
//  1) хаб короткий: оглавление со статусами и плитки, текстов глав нет; глава → своя страница → «← Оглавление» — к
//     прежнему месту прокрутки; «Следующая глава →»;
//  2) раздел из одних перенесённых кусков показывает ТЕКСТ куска с пометкой «Из рассказа «…» (глава «…»)», «Послушать
//     главу» считает рассказ-источник (не «0»);
//  3) /f/<токен>/decisions: анкета 1940, в рассказе «Уштобе, сорок первый.» — «Факты»: 1940 → 1941, «Как в рассказе» →
//     «Готово — книга пересоберётся», анкета стала 1941; «Как показывать главы» — превью обоих вариантов;
//  4) старая запись «!book_nav» в labs ничего не меняет — хаб, страницы раздела и «Решений» открываются.
// Семья создаётся ТОЛЬКО в локальной базе e2e. Снимки 390×844 — e2e-screens/book-nav/ (артефакт CI).
// Имя *.family.spec.ts — проекты iphone (WebKit) и pixel (Chromium).
import { mkdirSync } from "node:fs";
import { expect, test, type APIRequestContext, type Page } from "@playwright/test";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const DIR = "e2e-screens/book-nav";
const SIZE = { width: 390, height: 844 } as const;

function keys() {
  const pixel = test.info().project.name === "pixel";
  const id = (n: number) => `00000000-0000-4000-8000-${(0x770000 + (pixel ? 0x100 : 0) + n).toString(16).padStart(12, "0")}`;
  return {
    FAMILY: id(1),
    TELLER: id(2),
    TOKEN: (pixel ? "770b" : "770a").repeat(16),
    S: { roots: id(11), father: id(12), youth: id(13), love: id(14) },
    CH: { roots: id(21), rootsKo: id(22), work: id(23) },
  };
}

const ROOTS_TEXT = "Уштобе, сорок первый. Родители из Посьета, в тридцать седьмом их привезли сюда в товарных вагонах.";
const CHAPTER_RU = ["Я родился в Уштобе, в саманном доме у арыка. Родителей привезли сюда из Посьета в тридцать седьмом.", "Аппади был бригадиром на рисе, а омани держала дом."].join("\n\n");
const CHAPTER_KO = ["나는 우슈토베의 흙집에서 태어났다. 부모님은 1937년에 포시예트에서 이곳으로 오셨다.", "아버지는 벼농사 작업반장이셨고, 어머니는 집안을 돌보셨다."].join("\n\n");
const PIECE = "После техникума меня послали агрономом в совхоз.";
const YOUTH_TEXT = `Учился я в Талдыкоргане, в техникуме. ${PIECE} Там я и остался на всю жизнь.`;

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
  const { FAMILY, TELLER, TOKEN, S, CH } = keys();
  const d = db();
  const story = (sid: string, block: string, question_id: string, title: string, text: string, min: number, facts: unknown[] = []) => ({
    id: sid,
    family_id: FAMILY,
    storyteller_id: TELLER,
    block,
    question_id,
    transcript: text,
    text_ru: text,
    title,
    quote: null,
    facts,
    status: "ready",
    duration_sec: 60,
    created_at: new Date(Date.now() - min * 60_000).toISOString(),
  });
  const chapter = (id: string, block: string, lang: string, text: string, o: Record<string, unknown> = {}) => ({
    id,
    family_id: FAMILY,
    storyteller_id: TELLER,
    block,
    lang,
    status: "ready",
    title: null,
    epigraph: null,
    text,
    story_order: [],
    captions: [],
    source_hash: `e2e-770-${block}`,
    scores: {},
    checks: [],
    gaps: [],
    attempts: 1,
    error: null,
    ...o,
  });
  await must("удалить семью", d.from("families").delete().eq("id", FAMILY));
  await must("семья", d.from("families").insert({ id: FAMILY, name: `Книжный модуль E2E · ${test.info().project.name}`, access_token: TOKEN, book_langs: ["ru", "ko"], culture_packs: ["general", "koryo"] }));
  // анкета: 1940; в «Корнях» — голый год «сорок первый» (как на staging: факт без слова «родился»)
  await must("рассказчик", d.from("storytellers").insert({ id: TELLER, family_id: FAMILY, name: "Ким Чер Су", gender: "m", birth_year: 1940, birth_place: "Уштобе", consent_at: "2026-11-20T10:00:00+05:00" }));
  await must(
    "истории",
    d.from("stories").insert([
      story(S.roots, "roots", "roots-01", "Уштобе, сорок первый", ROOTS_TEXT, 60, [
        { type: "place", value: "Уштобе" },
        { type: "date", year: 1941, value: "сорок первый" },
        { type: "place", value: "Посьет" },
        { type: "date", year: 1937, value: "тридцать седьмом" },
      ]),
      story(S.father, "roots", "roots-02", "Аппади на рисе", "Аппади был бригадиром на рисе, а омани держала дом.", 50),
      story(S.youth, "youth", "youth-01", "Техникум", YOUTH_TEXT, 40),
      story(S.love, "love", "love-01", "Свадьба", "Поженились мы осенью, гуляли всем колхозом.", 30),
    ]),
  );
  await must(
    "главы",
    d.from("book_chapters").insert([
      chapter(CH.roots, "roots", "ru", CHAPTER_RU, { title: "Дом у арыка", epigraph: "Рис сажали всей семьёй", story_order: [S.roots, S.father] }),
      chapter(CH.rootsKo, "roots", "ko", CHAPTER_KO, { title: "아릭 옆의 집", epigraph: "온 가족이 벼를 심었다", story_order: [S.roots, S.father] }),
      // «Работа» — глава из одного куска рассказа «Техникум» (своих рассказов у раздела нет)
      chapter(CH.work, "work", "ru", PIECE, { scores: { fragments: { in: [{ storyId: S.youth, block: "youth", items: [], sentences: [1] }], out: [], kept: [] } } }),
    ]),
  );
}

async function shot(page: Page, name: string) {
  mkdirSync(DIR, { recursive: true });
  await page.screenshot({ path: `${DIR}/${test.info().project.name}-${name}.jpg`, type: "jpeg", quality: 60, fullPage: true, scale: "css" });
  const { scroll, width } = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, width: window.innerWidth }));
  expect.soft(scroll, `${name}: горизонтальная прокрутка (${scroll} > ${width})`).toBeLessThanOrEqual(width);
}

/** Кнопки и ссылки не ниже 48 px (старшие, телефон). */
async function expectTouchTargets(page: Page, selector: string, name: string) {
  const small = await page.evaluate(
    (sel) =>
      [...document.querySelectorAll(`${sel} button, ${sel} a, ${sel} summary`)]
        .map((b) => ({ t: (b.textContent ?? "").trim().slice(0, 30), r: b.getBoundingClientRect() }))
        .filter(({ r }) => r.width > 0 && r.height > 0 && r.height < 47.5)
        .map(({ t, r }) => `«${t}» ${Math.round(r.height)} px`),
    selector,
  );
  expect.soft(small, `${name}: кнопки и ссылки ниже 48 px`).toEqual([]);
}

/** Разметка <main> страницы семьи — то, что видит семья (без служебных скриптов Next). */
async function mainHtml(request: APIRequestContext, token: string): Promise<string> {
  const html = await (await request.get(`/f/${token}`)).text();
  const m = /<main[\s\S]*<\/main>/.exec(html);
  expect(m, "на странице семьи нет <main>").not.toBeNull();
  return m![0];
}

test.describe("U1 книжный модуль", () => {
  test.describe.configure({ mode: "serial" });
  test.beforeAll(seed);

  test("хаб короткий: оглавление со статусами и плитки, текстов глав нет", async ({ page }) => {
    const { TOKEN } = keys();
    await page.setViewportSize(SIZE);
    await page.goto(`/f/${TOKEN}`);
    const hub = page.getByTestId("book-hub");
    await expect(hub).toBeVisible();
    const toc = page.getByTestId("toc");
    await expect(toc.locator("li")).toHaveCount(8);
    const status = (key: string) => toc.locator(`li[data-section="${key}"]`);
    await expect(status("roots")).toHaveAttribute("data-status", "chapter");
    await expect(status("roots")).toContainText("Корни");
    await expect(status("roots")).toContainText("뿌리");
    await expect(status("roots")).toContainText("1");
    await expect(status("youth")).toHaveAttribute("data-status", "stories");
    await expect(status("work")).toHaveAttribute("data-status", "chapter");
    await expect(status("hardship")).toHaveAttribute("data-status", "none");
    // 1B (флаг record_loop, в этом прогоне включён): до вехи пустая глава — «ещё не начато» вместо «пока нет»
    await expect(status("hardship")).toHaveAttribute("data-record", "not_started");
    await expect(status("hardship")).toContainText("ещё не начато");
    // текстов глав на хабе нет — ни русского, ни корейского
    await expect(page.getByText("бригадиром на рисе")).toHaveCount(0);
    await expect(page.getByText("흙집")).toHaveCount(0);
    await expect(page.getByTestId("section-chapter")).toHaveCount(0);
    // плитки
    for (const t of ["decisions", "names", "tree", "book", "voices", "tales", "extras", "invite"]) await expect(page.getByTestId(`tile-${t}`)).toBeVisible();
    await expect(page.getByTestId("tile-decisions")).toContainText(/вопрос/);
    await expect(page.getByTestId("continue-record")).toHaveText("Продолжить запись");
    await expectTouchTargets(page, '[data-testid="book-hub"]', "хаб");
    await shot(page, "1-hub");
  });

  test("#2004: сервер отвечает 3 секунды — полоска сверху видна сразу, на новой странице её нет", async ({ page }) => {
    const { TOKEN } = keys();
    await page.goto(`/f/${TOKEN}`);
    await expect(page.getByTestId("nav-bar")).toHaveCount(0);
    // только сам переход: заранее загруженное Next оставляем быстрым
    await page.route(/\/record\//, async (route) => {
      const prefetch = route.request().headers()["next-router-prefetch"];
      if (!prefetch) await new Promise((ok) => setTimeout(ok, 3000));
      await route.continue().catch(() => {});
    });
    await page.getByTestId("continue-record").click();
    await expect(page.getByTestId("nav-bar")).toBeVisible({ timeout: 2000 });
    await expect(page).toHaveURL(new RegExp(`/f/${TOKEN}`));
    await expect(page).toHaveURL(/\/record\//);
    await expect(page.getByTestId("nav-bar")).toHaveCount(0);
    await page.unrouteAll({ behavior: "ignoreErrors" });
  });

  test("глава: текст, языки, эпиграф, «Послушать главу», рассказы; «← Оглавление» — к прежнему месту; «Следующая глава →»", async ({ page }) => {
    const { TOKEN, S } = keys();
    await page.setViewportSize(SIZE);
    await page.goto(`/f/${TOKEN}`);
    const roots = page.locator('#toc-roots a');
    await roots.scrollIntoViewIfNeeded();
    const before = await page.evaluate(() => window.scrollY);
    await roots.click();
    await expect(page).toHaveURL(new RegExp(`/f/${TOKEN}/chapter/roots$`));
    const sec = page.getByTestId("section-page");
    await expect(sec).toHaveAttribute("data-status", "chapter");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Корни");
    // #873: над заголовком готовой главы — «Глава 1», без «· глава»
    await expect(sec.locator("header p").first()).toHaveText("Глава 1");
    await expect(page.getByTestId("chapter-text-ru")).toContainText("бригадиром на рисе");
    await expect(page.getByTestId("chapter-text-ru")).toContainText("Рис сажали всей семьёй");
    await expect(page.getByTestId("chapter-text-ko")).toBeHidden();
    await page.getByTestId("chapter-langs").getByRole("tab", { name: "한국어" }).click();
    await expect(page.getByTestId("chapter-text-ko")).toBeVisible();
    await expect(page.getByTestId("chapter-text-ko")).toContainText("흙집");
    await expect(page.getByTestId("listen-chapter")).toContainText("2 рассказа");
    await expect(page.getByTestId("stories-list").first().locator("a")).toHaveCount(2);
    await expect(page.getByTestId("stories-list").first().locator(`a[href^="/chapter/${S.roots}"]`)).toBeVisible();
    await expectTouchTargets(page, '[data-testid="section-page"]', "глава");
    await shot(page, "2-chapter");

    // рассказ → «назад» ведёт в раздел, а не на хаб
    await page.getByTestId("stories-list").first().locator(`a[href^="/chapter/${S.roots}"]`).click();
    await expect(page.getByTestId("back-to-section")).toHaveText("← Глава «Корни»");
    await page.getByTestId("back-to-section").click();
    await expect(page).toHaveURL(new RegExp(`/f/${TOKEN}/chapter/roots$`));

    // следующая — «Юность» (раздел «Детство» пуст и пропущен)
    await expect(page.getByTestId("next-chapter")).toHaveAttribute("href", `/f/${TOKEN}/chapter/youth`);

    await page.getByTestId("back-to-toc").click();
    await expect(page.getByTestId("book-hub")).toBeVisible();
    await expect(page).toHaveURL(new RegExp(`/f/${TOKEN}(#toc-roots)?$`));
    if (before > 0) await expect.poll(() => page.evaluate(() => window.scrollY), { message: "оглавление — на прежнем месте прокрутки" }).toBeGreaterThan(0);
    await expect(page.locator("#toc-roots")).toBeInViewport();
  });

  test("раздел из одних перенесённых кусков: текст куска с пометкой, «Послушать главу» — не «0»", async ({ page }) => {
    const { TOKEN, S } = keys();
    await page.setViewportSize(SIZE);
    await page.goto(`/f/${TOKEN}/chapter/work`);
    await expect(page.getByTestId("section-page")).toHaveAttribute("data-status", "chapter");
    const piece = page.getByTestId("fragment");
    await expect(piece).toHaveCount(1);
    await expect(piece).toContainText(PIECE);
    await expect(piece.getByTestId("fragment-caption")).toHaveText("Из рассказа «Техникум» (глава «Юность и учёба»)");
    await expect(piece.locator(`a[href^="/chapter/${S.youth}"]`)).toBeVisible();
    await expect(page.getByTestId("listen-chapter")).toContainText("1 рассказ");
    await expect(page.getByTestId("listen-chapter")).not.toContainText(" 0 ");
    await shot(page, "3-pieces");
  });

  test("«Решения»: расхождение года 1940 → 1941, «Как в рассказе» — анкета по рассказу; «Как показывать главы»", async ({ page }) => {
    const { TOKEN, TELLER } = keys();
    await page.setViewportSize(SIZE);
    await page.goto(`/f/${TOKEN}`);
    await page.getByTestId("tile-decisions").click();
    await expect(page).toHaveURL(new RegExp(`/f/${TOKEN}/decisions$`));
    await expect(page.getByTestId("decisions-page")).toBeVisible();
    const fact = page.getByTestId("fact-profile");
    await expect(fact).toHaveCount(1);
    await expect(fact.locator("summary")).toContainText("Год рождения: 1940 год → 1941 год");
    await fact.locator("summary").click();
    await expect(fact.getByTestId("change-was")).toHaveText("1940 год");
    await expect(fact.getByTestId("change-now")).toHaveText("1941 год");
    await expect(fact.getByRole("button", { name: "Как в анкете" })).toBeVisible();
    await expect(fact.getByRole("link", { name: /^Исправить/ })).toBeVisible();
    // «Как показывать главы»: превью обоих вариантов у «Корней»
    const roots = page.locator('[data-testid="view-choice"][data-block="roots"]');
    await roots.locator("summary").click();
    await expect(roots.getByTestId("preview-chapter")).toContainText("саманном доме");
    await expect(roots.getByTestId("preview-stories")).toContainText("Аппади на рисе");
    await expectTouchTargets(page, '[data-testid="decisions-page"]', "решения");
    await shot(page, "4-decisions");

    await fact.getByRole("button", { name: "Как в рассказе" }).click();
    await expect(page.getByTestId("decisions-message")).toHaveText("Готово — книга пересоберётся.");
    await expect(page.getByTestId("fact-profile")).toHaveCount(0);
    const { data } = await db().from("storytellers").select("birth_year").eq("id", TELLER).single();
    expect((data as { birth_year: number }).birth_year).toBe(1941);
    await shot(page, "5-decided");
  });

  test("чат 2C-7: «!book_nav» в labs ничего не меняет — хаб и страницы модуля у всех", async ({ request }) => {
    const { FAMILY, TOKEN } = keys();
    const d = db();
    expect(await mainHtml(request, TOKEN)).toContain('data-testid="book-hub"');
    await must("старая запись", d.from("families").update({ labs: ["!book_nav"] }).eq("id", FAMILY));
    expect(await mainHtml(request, TOKEN)).toContain('data-testid="book-hub"');
    expect((await request.get(`/f/${TOKEN}/chapter/roots`)).status()).toBe(200);
    expect((await request.get(`/f/${TOKEN}/decisions`)).status()).toBe(200);
    await must("labs обратно", d.from("families").update({ labs: [] }).eq("id", FAMILY));
  });
});
