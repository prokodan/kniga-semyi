// #452 #548 #428 (волна 5, чат E; флаг book_assembler + подфлаг family_recipe; в e2e FLAGS_ON не задан → флаги включены):
// блок «Решения» на странице семьи и «Рецепт семьи».
//  1) семья RU + KR (создаётся ТОЛЬКО в локальной базе e2e): противоречие года между главами, расхождение с анкетой,
//     неразборчивое место в записи, рассказ с рецептом (кукси) и его корейский перевод, готовая глава «Корни»;
//  2) /f: «Решения» со счётчиком, «Оставить как есть» → «Решённые вопросы», «Рецепт семьи» — «Не печатать в книге»,
//     «Как показывать главы»; /book: карточка рецепта на двух языках; PDF собирается с рецептом.
// Снимки 390×844 — e2e-screens/book-plus/ (артефакт CI). Имя *.family.spec.ts — проекты iphone и pixel.
import { mkdirSync, writeFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import { recipeHash, recipeOf } from "../lib/book/level/recipe";

const DIR = "e2e-screens/book-plus";
const SIZE = { width: 390, height: 844 } as const;
/** Своя семья на каждый проект (iphone и pixel идут одновременно): id и токен не пересекаются. */
function keys() {
  const pixel = test.info().project.name === "pixel";
  const id = (n: number) => `00000000-0000-4000-8000-${(0x452000 + (pixel ? 0x100 : 0) + n).toString(16).padStart(12, "0")}`;
  return { FAMILY: id(1), TELLER: id(2), TOKEN: (pixel ? "452b" : "452a").repeat(16), S: { home: id(11), road: id(12), kuksi: id(13), move: id(14) }, CHAPTER: id(21) };
}

const KUKSI = "Лучше всех кукси делала омани. Лапшу сама тянула, бульон холодный с уксусом и соевым соусом, сверху яйцо и огурчик.\nЛапшу промывать ледяной водой из арыка, так она говорила.";
const KUKSI_KO = { dish: "국수", cook: "어머니", ingredients: ["국수", "육수", "식초", "간장", "달걀", "오이", "물"], steps: ["국수는 손수 뽑으셨고, 차가운 육수에 식초와 간장을 넣고 위에 달걀과 오이를 올리셨다.", "국수는 도랑의 얼음물에 헹궈야 한다고 어머니는 말씀하셨다."] };
const ROOTS = ["Я родилась в Уштобе, в доме у самой реки. Нас у родителей было четверо, я — младшая.", "Аппади работал на рисовых чеках, а омани держала дом и огород."].join("\n\n");

async function seed() {
  const { FAMILY, TELLER, TOKEN, S, CHAPTER } = keys();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  test.skip(!url || !key, "нужна локальная база e2e (supabase start)");
  const db = createClient(url!, key!, { auth: { persistSession: false } });
  const must = async (what: string, p: PromiseLike<{ error: { message: string } | null }>) => {
    const { error } = await p;
    if (error) throw new Error(`${what}: ${error.message}`);
  };
  const story = (sid: string, block: string, question_id: string, title: string, text: string, min: number, extra: Record<string, unknown> = {}) => ({
    id: sid,
    family_id: FAMILY,
    storyteller_id: TELLER,
    block,
    question_id,
    transcript: text,
    text_ru: text,
    title,
    quote: null,
    facts: [] as unknown[],
    status: "ready",
    duration_sec: 60,
    created_at: new Date(Date.now() - min * 60_000).toISOString(),
    ...extra,
  });
  await must("удалить семью", db.from("families").delete().eq("id", FAMILY));
  await must("семья", db.from("families").insert({ id: FAMILY, name: `Книга+ E2E · Ким · ${test.info().project.name}`, access_token: TOKEN, book_langs: ["ru", "ko"], culture_packs: ["general", "koryo"] }));
  // анкета: 1948, Уштобе — в рассказе «родилась» стоит 1949 (#548)
  await must("рассказчица", db.from("storytellers").insert({ id: TELLER, family_id: FAMILY, name: "Ким Вера", gender: "f", birth_year: 1948, birth_place: "Уштобе", consent_at: "2026-11-20T10:00:00+05:00" }));
  await must(
    "истории",
    db.from("stories").insert([
      story(S.home, "roots", "roots-01", "Дом у реки", "Я родилась в Уштобе, в доме у самой реки. Нас у родителей было четверо, я — младшая.", 50, {
        facts: [{ type: "date", value: "родилась в Уштобе", year: 1949 }, { type: "event", value: "переселение в Казахстан", year: 1937 }],
      }),
      // #428: в записи было неразборчивое место — предложения с ним нет в тексте
      story(S.road, "childhood", "childhood-02", "Дорога к деду", "Каждое лето мы ездили к деду. Там была бахча и арык.", 40, {
        transcript: "Каждое лето мы ездили к деду. Запрягали лошадь и ехали в [неразборчиво] целый день. Там была бахча и арык.",
      }),
      story(S.kuksi, "traditions", "traditions-02", "Кукси по-нашему", KUKSI, 30),
      // тот же переезд — другой год: противоречие между главами (сверка 3a)
      story(S.move, "hardship", "hardship-01", "Вагоны", "Старшие рассказывали про переселение. Везли в товарных вагонах целый месяц.", 20, {
        facts: [{ type: "event", value: "переселение в Казахстан", year: 1938 }],
      }),
    ]),
  );
  await must(
    "глава",
    db.from("book_chapters").insert({
      id: CHAPTER,
      family_id: FAMILY,
      storyteller_id: TELLER,
      block: "roots",
      lang: "ru",
      status: "ready",
      title: "Дом у самой реки",
      epigraph: null,
      text: ROOTS,
      story_order: [S.home],
      captions: [],
      source_hash: "e2e-452",
      scores: {},
      checks: [],
      gaps: [],
      attempts: 1,
      error: null,
    }),
  );
  // корейский перевод рецепта уже сделан и годен (в e2e ИИ — заглушка): подпись — тем же кодом, что в продукте
  const recipe = recipeOf({ id: S.kuksi, block: "traditions", questionId: "traditions-02", title: "Кукси по-нашему", text: KUKSI });
  if (!recipe) throw new Error("рецепт не найден в тексте e2e");
  await must("перевод рецепта", db.from("family_decisions").insert({ family_id: FAMILY, kind: "recipe", key: S.kuksi, payload: { hash: recipeHash(recipe), tr: { ko: KUKSI_KO }, tried: ["ko"] } }));
}

/**
 * Агенту без доступа к артефактам CI — снимки iPhone base64 в лог (только ветки z3/book-plus*), как в chapter-section.
 * В контейнер e2e (ci.yml, docker run) GITHUB_HEAD_REF сейчас не передаётся — снимки PR #642 сняты отдельным коммитом
 * и лежат в docs/screens/452/.
 */
const LOG = /^z3\/book-plus/.test(process.env.GITHUB_HEAD_REF ?? "");

async function shot(page: Page, name: string, o: { full?: boolean; locator?: string } = {}) {
  mkdirSync(DIR, { recursive: true });
  const path = `${DIR}/${test.info().project.name}-${name}.jpg`;
  const jpg = o.locator
    ? await page.locator(o.locator).screenshot({ path, type: "jpeg", quality: 60, scale: "css" })
    : await page.screenshot({ path, type: "jpeg", quality: 60, fullPage: o.full ?? true, scale: "css" });
  if (LOG && test.info().project.name === "iphone" && test.info().retry === 0) console.log(`SCREEN452 ${name} ${jpg.toString("base64")} END`);
  const { scroll, width } = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, width: window.innerWidth }));
  expect.soft(scroll, `${name}: горизонтальная прокрутка (${scroll} > ${width})`).toBeLessThanOrEqual(width);
}

/** Кнопки и ссылки внутри блока не ниже 48 px (старшие, телефон). */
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

test.describe("#452 «Решения» на странице семьи и «Рецепт семьи»", () => {
  test.describe.configure({ mode: "serial" });
  test.beforeAll(seed);

  test("/f: «Решения» — три вопроса со счётчиком, рецепт словами рассказчика, «Как показывать главы»", async ({ page }) => {
    const { TOKEN, S } = keys();
    await page.setViewportSize(SIZE);
    await page.goto(`/f/${TOKEN}`);
    // над главами — короткая строка со счётчиком, сам блок — под главами (первая ссылка на рассказ остаётся ссылкой главы)
    await expect(page.getByTestId("decisions-pointer")).toContainText("Решения · 3 вопроса ждут вас");
    await expect(page.getByTestId("decisions-pointer")).toHaveAttribute("href", "#decisions");
    const block = page.getByTestId("decisions");
    await expect(block).toBeVisible();
    await expect(block.getByRole("heading", { name: /Решения/ })).toBeVisible();
    await expect(page.getByTestId("decisions-count")).toHaveText("3");
    await expect(block.getByText("3 вопроса ждут вас.", { exact: false })).toBeVisible();
    await expect(block.getByText("В PDF этот блок не попадает.", { exact: false })).toBeVisible();

    await test.step("противоречие между главами: что расходится и ссылки на оба рассказа", async () => {
      const item = block.getByTestId("decision-conflict");
      await expect(item).toContainText("«переселение в Казахстан»: в главе «Корни» — 1937 год, а в главе «Трудные времена» — 1938.");
      await expect(item.getByRole("link", { name: /Дом у реки/ })).toHaveAttribute("href", `/chapter/${S.home}?token=${TOKEN}`);
      await expect(item.getByRole("link", { name: /Вагоны/ })).toHaveAttribute("href", `/chapter/${S.move}?token=${TOKEN}`);
      await expect(item.getByRole("button", { name: "Оставить как есть" })).toBeVisible();
    });

    await test.step("сверка с анкетой (#548) и неразборчивое место (#428)", async () => {
      await expect(block.getByTestId("decision-profile")).toContainText("Год рождения: в анкете — 1948 год, а в рассказе «Дом у реки» (глава «Корни») — 1949 год.");
      const unclear = block.getByTestId("decision-unclear");
      await expect(unclear).toContainText("В рассказе «Дорога к деду» одно место в записи мы не расслышали — этих слов нет в тексте.");
      await expect(unclear).toContainText("Расслышали так: «…Запрягали лошадь и ехали в … целый день…».");
      await expect(unclear.getByRole("link", { name: "Открыть «Дорога к деду»" })).toHaveAttribute("href", `/chapter/${S.road}?token=${TOKEN}`);
    });

    await test.step("«Рецепт семьи»: блюдо, кто готовил, продукты, шаги дословно", async () => {
      const recipe = block.getByTestId("decision-recipe");
      await expect(recipe).toContainText("Рецепт семьи: Кукси");
      const card = recipe.getByTestId("recipe-card");
      await expect(card.getByRole("heading", { name: "Кукси" })).toBeVisible();
      await expect(card).toContainText("Кто готовил: омани");
      await expect(card).toContainText("Что нужно: лапша, бульон, уксус, соевый соус, яйцо, огурчик, вода");
      await expect(card.locator("ol > li")).toHaveText([
        "Лапшу сама тянула, бульон холодный с уксусом и соевым соусом, сверху яйцо и огурчик.",
        "Лапшу промывать ледяной водой из арыка, так она говорила.",
      ]);
      await expect(recipe.getByRole("button", { name: "Не печатать в книге" })).toBeVisible();
    });

    await expectTouchTargets(page, '[data-testid="decisions"]', "Решения");
    await shot(page, "f-decisions", { locator: '[data-testid="decisions"]' });
    await shot(page, "f-page");

    await test.step("«Как показывать главы»: готовая глава «Корни» — можно показывать рассказами", async () => {
      const views = page.getByTestId("decisions-views");
      await views.locator("summary").click();
      await expect(views.getByTestId("decision-chapter")).toContainText("Глава 1 · Корни");
      await expect(views.getByRole("button", { name: "Показывать рассказами" })).toBeVisible();
      await shot(page, "f-decisions-views", { locator: '[data-testid="decisions"]' });
    });
  });

  test("/f: «Оставить как есть» закрывает вопрос, «Вернуть вопрос» — возвращает", async ({ page }) => {
    const { TOKEN } = keys();
    await page.setViewportSize(SIZE);
    await page.goto(`/f/${TOKEN}`);
    await page.getByTestId("decision-conflict").getByRole("button", { name: "Оставить как есть" }).click();
    await expect(page).toHaveURL(/decided=/);
    const block = page.getByTestId("decisions");
    await expect(block.getByRole("status")).toHaveText("Оставили как есть.");
    await expect(page.getByTestId("decisions-count")).toHaveText("2");
    const done = page.getByTestId("decisions-done");
    await expect(done.locator("summary")).toHaveText("Решённые вопросы — 1");
    await shot(page, "f-decisions-kept", { locator: '[data-testid="decisions"]' });
    // на странице книги это противоречие больше не показываем
    await page.goto(`/book/${TOKEN}`);
    await expect(page.getByText("Проверьте, пожалуйста")).toHaveCount(0);
    // вернуть вопрос
    await page.goto(`/f/${TOKEN}`);
    await page.getByTestId("decisions-done").locator("summary").click();
    await page.getByTestId("decisions-done").getByRole("button", { name: "Вернуть вопрос" }).click();
    await expect(page.getByTestId("decisions").getByRole("status")).toHaveText("Вернули вопрос.");
    await expect(page.getByTestId("decisions-count")).toHaveText("3");
    await page.goto(`/book/${TOKEN}`);
    await expect(page.getByText("Проверьте, пожалуйста")).toBeVisible();
    await expect(page.getByTestId("book-decisions")).toHaveAttribute("href", `/f/${TOKEN}#decisions`);
  });

  test("/book и PDF: рецепт на двух языках; «Не печатать в книге» убирает его, «Печатать в книге» — возвращает", async ({ page }) => {
    const { FAMILY, TOKEN } = keys();
    await page.setViewportSize(SIZE);
    await page.goto(`/book/${TOKEN}`);
    const cards = page.getByTestId("recipe-card");
    await expect(cards).toHaveCount(2);
    await expect(cards.nth(0)).toContainText("Что нужно: лапша, бульон, уксус, соевый соус, яйцо, огурчик, вода");
    await expect(cards.nth(1)).toHaveAttribute("lang", "ko");
    await expect(cards.nth(1)).toContainText("재료: 국수, 육수, 식초, 간장, 달걀, 오이, 물");
    await shot(page, "book-recipe");

    await test.step("PDF собирается с рецептом", async () => {
      const res = await page.request.post(`/api/books/${FAMILY}/build?token=${TOKEN}`, { data: {} });
      expect(res.ok(), await res.text()).toBe(true);
      expect((await res.json()).status).toBe("ready");
      const pdf = await page.request.get(`/api/books/${FAMILY}/pdf?token=${TOKEN}`);
      expect(pdf.status()).toBe(200);
      const body = await pdf.body();
      expect(body.subarray(0, 5).toString()).toBe("%PDF-");
      mkdirSync(DIR, { recursive: true });
      writeFileSync(`${DIR}/${test.info().project.name}-book.pdf`, body);
    });

    await test.step("семья решила не печатать рецепт", async () => {
      await page.goto(`/f/${TOKEN}`);
      await page.getByTestId("decision-recipe").getByRole("button", { name: "Не печатать в книге" }).click();
      await expect(page.getByTestId("decisions").getByRole("status")).toContainText("Рецепт в книгу не пойдёт");
      await expect(page.getByTestId("decision-recipe")).toContainText("Вы решили не печатать этот рецепт в книге.");
      await page.goto(`/book/${TOKEN}`);
      await expect(page.getByTestId("recipe-card")).toHaveCount(0);
    });

    await test.step("и вернула его", async () => {
      await page.goto(`/f/${TOKEN}`);
      await page.getByTestId("decision-recipe").getByRole("button", { name: "Печатать в книге" }).click();
      await expect(page.getByTestId("decisions").getByRole("status")).toContainText("Рецепт будет в книге");
      await page.goto(`/book/${TOKEN}`);
      await expect(page.getByTestId("recipe-card")).toHaveCount(2);
    });
  });
});
