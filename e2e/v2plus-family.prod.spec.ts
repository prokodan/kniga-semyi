// Чат 2A (07.12): путь семьи «v2+ как в проде» — сайт как Production (FLAGS_ON=none; /api/health → flags_on = флаги v2+).
// Вместо v1-family.prod.spec.ts (#518, «v1 как в проде»): v1 больше ни у кого нет, «как в проде» — это v2+.
//  1) /start → согласие галочкой (голосового шага нет) → хаб книги (book_nav) → приветствие рассказчика (welcome_intro) →
//     вопрос по костяку → короткий ответ → уточнение → следующий вопрос → раздел в оглавлении → рассказ RU | KR → голос по QR;
//  2) исключение одной семье (labs: «!book_nav» — как «выключить семье» в /admin/families): прежняя страница /f,
//     страниц раздела нет; запрет сняли — снова хаб (бывший тест «флаг одной семье через labs»);
//  3) демо: книга PDF — открыть и пересобрать; оплата (демо) → допы v2+: «Сказка 2.0» и подарок «История для самых маленьких».
// Запуск: E2E_MODE=prod npm run e2e (job e2e-prod в .github/workflows/ci.yml). Имя *.prod.spec.ts — только проект prod.
import { createClient } from "@supabase/supabase-js";
import { expect, test, type APIRequestContext, type Page } from "@playwright/test";
import editFixture from "@/fixtures/ai/edit.json";
import taleFixture from "@/fixtures/ai/tale.json";
import translateFixture from "@/fixtures/ai/translate.json";
import { DEMO_FAMILY, DEMO_TALE } from "@/fixtures/demo/family";
import { v2plusFlags } from "@/lib/flags/presets";
import { agreeConsent, audioFile, continueAfterChapter, firstStoryLink, reloadUntil, SAVED, SAVED_ADD, SAVED_WAIT, startFormReady } from "./support";

const T = DEMO_FAMILY.access_token;

test.beforeAll(async ({ request }) => {
  // Не тот режим — тест ничего не доказывает: «как в проде» после 2A = окружением включены ровно флаги v2+.
  const health = await (await request.get("/api/health")).json();
  expect(health.flags_on, "сайт должен быть запущен с FLAGS_ON=none (E2E_MODE=prod)").toEqual(v2plusFlags());
});

/** /start прода (раскладка без start_v2, поля v2+) → галочка согласия → книга создана. Возвращает токен и есть ли KR-имя. */
async function createFamily(page: Page, book: string, storyteller: string): Promise<{ token: string; ko: boolean }> {
  await page.goto("/start?pack=koryo");
  await startFormReady(page);
  await page.getByLabel("Как назовём книгу?").fill(book);
  await page.getByLabel("Имя, как зовут в семье").fill(storyteller);
  await page.getByLabel("Год рождения").fill("1941");
  await page.getByLabel("Где родились").fill("Уштобе");
  const koName = page.getByLabel(/Имя по-корейски/);
  const ko = (await koName.count()) > 0;
  if (ko) await koName.fill("김마리아");
  await agreeConsent(page); // consent_v2: без галочки книгу не создать
  await page.getByRole("button", { name: "Создать книгу" }).click();
  await expect(page.getByRole("heading", { name: "Книга создана ✓" })).toBeVisible();
  const token = new URL(page.url()).pathname.split("/").pop()!;
  expect(token).toMatch(/^[0-9a-f]{64}$/);
  return { token, ko };
}

async function mainHtml(request: APIRequestContext, token: string): Promise<string> {
  const res = await request.get(`/f/${token}`);
  expect(res.status()).toBe(200);
  return res.text();
}

test("v2+ как в проде: /start → галочка → хаб → приветствие → ответ → уточнение → следующий вопрос → рассказ RU | KR → голос по QR", async ({ page }) => {
  const { token, ko } = await createFamily(page, `Книга семьи E2E v2+ ${Date.now().toString(36)}`, "Бабушка Мария");

  await test.step("страница семьи — хаб книги (book_nav), голосового согласия нет", async () => {
    await expect(page.getByTestId("book-hub")).toBeVisible();
    await expect(page.getByTestId("toc")).toBeVisible();
    await expect(page.getByRole("link", { name: "Начать: согласие на запись" })).toHaveCount(0);
  });

  await test.step("«Записать первый рассказ» → приветствие рассказчика (welcome_intro) → первый вопрос", async () => {
    await page.getByTestId("continue-record").click();
    await expect(page.getByRole("heading", { level: 1, name: /^Здравствуйте/ })).toBeVisible({ timeout: 30_000 });
    await page.getByRole("button", { name: "К первому вопросу" }).click();
    await expect(page.getByRole("button", { name: "Начать запись" })).toBeVisible({ timeout: 30_000 });
  });

  const h1 = page.getByRole("heading", { level: 1 });
  let question = "";
  let followup = "";
  await test.step("короткий ответ → уточнение", async () => {
    question = (await h1.textContent())!.trim();
    await page.locator('input[type="file"]').setInputFiles(audioFile("otvet.wav", 1));
    await page.getByRole("button", { name: "Отправить рассказ" }).click();
    await expect(page.getByText(SAVED)).toBeVisible(SAVED_WAIT);
    await expect(page.getByText(/· уточнение/)).toBeVisible({ timeout: 60_000 });
    await expect(h1).not.toHaveText(question);
    followup = (await h1.textContent())!.trim();
  });

  await test.step("ответ на уточнение → следующий вопрос (через «Посмотреть главу», если он есть — interview_ux)", async () => {
    await page.locator('input[type="file"]').setInputFiles(audioFile("utochnenie.wav", 8));
    await page.getByRole("button", { name: "Отправить рассказ" }).click();
    await expect(page.getByText(SAVED_ADD)).toBeVisible(SAVED_WAIT);
    await continueAfterChapter(page, { not: followup });
    await expect(h1).not.toHaveText(followup, { timeout: 60_000 });
    await expect(h1).not.toHaveText(question);
    await expect(page.getByText(/· уточнение/)).toBeHidden();
  });

  await test.step("хаб → раздел из оглавления → рассказ RU | KR", async () => {
    await page.goto(`/f/${token}`);
    const section = page.getByTestId("toc").locator('li:not([data-status="none"]) a').first();
    await reloadUntil(page, () => expect(section).toBeVisible({ timeout: 2000 }));
    await section.click();
    await expect(page.getByTestId("section-page")).toBeVisible();
    const story = firstStoryLink(page);
    await reloadUntil(page, () => expect(story).toContainText("читать →", { timeout: 2000 }));
    await story.click();
    await expect(page.getByRole("heading", { name: editFixture.title })).toBeVisible();
    await page.getByRole("tab", { name: "한국어" }).click();
    await expect(page.getByRole("heading", { name: translateFixture.title_ko })).toBeVisible();
    await page.getByRole("tab", { name: "Русский" }).click();
    await expect(page.getByText("Наведите камеру — и услышите голос")).toBeVisible();
  });

  await test.step("QR → страница голоса без токена", async () => {
    const href = await page.getByRole("link", { name: "Открыть страницу голоса" }).getAttribute("href");
    expect(href).toMatch(/\/listen\/[0-9a-f-]{36}\?s=/);
    expect(href).not.toContain(token);
    await page.goto(href!);
    await expect(page.getByRole("heading", { level: 1, name: "Бабушка Мария" })).toBeVisible();
    if (ko) await expect(page.getByText("김마리아")).toBeVisible();
    await expect(page.locator("audio")).toHaveCount(1);
  });
});

test("исключение одной семье (labs: «!book_nav»): прежняя страница /f, без страниц раздела; запрет сняли — снова хаб", async ({ request }) => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  test.skip(!url || !key, "нужна локальная база e2e (supabase start)");
  // семья обычного /start прода: без labs, согласие галочкой
  const res = await request.post("/api/families", { multipart: { name: `Книга семьи E2E исключение ${Date.now().toString(36)}`, storytellerName: "Дедушка Борис", consent: "1" } });
  expect(res.status()).toBe(201);
  const { familyId, token } = (await res.json()) as { familyId: string; token: string };
  const db = createClient(url!, key!, { auth: { persistSession: false } });
  const setLabs = async (labs: string[]) => {
    const { data, error } = await db.from("families").update({ labs }).eq("id", familyId).select("id");
    expect(error?.message).toBeUndefined();
    expect(data).toHaveLength(1);
  };

  expect(await mainHtml(request, token)).toContain('data-testid="book-hub"'); // без labs — v2+

  // как «✓ book_nav — выключить семье» в /admin/families (toggleLab пишет «!book_nav»)
  await setLabs(["!book_nav"]);
  const legacy = await mainHtml(request, token);
  expect(legacy).not.toContain('data-testid="book-hub"');
  expect(legacy).toContain("Записано рассказов: 0"); // прежняя страница семьи — та же семья, без хаба
  expect((await request.get(`/f/${token}/chapter/roots`)).status()).toBe(404);
  expect((await request.get(`/f/${token}/decisions`)).status()).toBe(404);

  // «⊘ book_nav — снять запрет»
  await setLabs([]);
  expect(await mainHtml(request, token)).toContain('data-testid="book-hub"');
});

test("демо: книга PDF — открыть и пересобрать", async ({ page }) => {
  await page.goto(`/book/${T}`);
  await expect(page.getByText(/Книга готова:/)).toBeVisible();
  const href = await page.getByRole("link", { name: "Открыть книгу (PDF)" }).getAttribute("href");
  const pdf = await page.request.get(href!);
  expect(pdf.status()).toBe(200);
  expect(pdf.headers()["content-type"]).toContain("application/pdf");
  expect((await pdf.body()).subarray(0, 5).toString()).toBe("%PDF-");

  await page.getByRole("button", { name: "Пересобрать с новыми главами" }).click();
  await expect(page.getByText(/Книга готова: \d+ стр\./)).toBeVisible({ timeout: 60_000 });
  await expect(page.getByRole("link", { name: "Скачать PDF" })).toBeVisible();
});

test("демо: оплата (демо) → допы v2+ — «Сказка 2.0» и подарок «История для самых маленьких»", async ({ page }) => {
  await test.step("выбор книги и допа, «Оплатить (демо)»", async () => {
    await page.goto(`/checkout/${T}`);
    const total = page.getByText("Итого").locator("..");
    await expect(page.getByRole("radio", { checked: true })).toHaveValue("digital-2");
    await expect(total).toContainText("14 900 ₸");
    await expect(page.getByRole("checkbox")).toHaveCount(1);
    await page.getByRole("checkbox").check();
    await expect(total).toContainText("21 800 ₸");
    await page.getByRole("button", { name: "Оплатить (демо)" }).click();
    await page.waitForURL(new RegExp(`/extras/${T}\\?paid=1`));
  });

  await test.step("допы: «Сказка 2.0» (tales_v2) и подарок (little_story) вместо сказки 1.0", async () => {
    await expect(page.getByRole("heading", { name: "Спасибо! Книга заказана" })).toBeVisible();
    await expect(page.getByText(/Цифровая · Стандарт · 21\s800/)).toBeVisible();
    await expect(page.getByRole("link", { name: "Подробнее о сказке" })).toHaveAttribute("href", `/extras/${T}/tale2`);
    await page.getByRole("link", { name: "Открыть подарок" }).click();
    await page.waitForURL(/\/little-story$/);
  });

  await test.step("подарок: листается, картинки на месте, «Написать заново» в mock", async () => {
    await expect(page.getByRole("heading", { level: 1, name: "История для самых маленьких" })).toBeVisible();
    const esc = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    // повтор теста (retries) видит сказку уже «написанной заново»
    const title = new RegExp(`^(${esc(DEMO_TALE.title)}|${esc(taleFixture.title)})$`);
    await expect(page.getByRole("heading", { level: 2, name: title })).toBeVisible();
    await page.getByRole("button", { name: "Следующая страница" }).click();
    await expect(page.getByAltText("Картинка к странице 1")).toBeVisible();
    await expect(page.getByText(`1 / ${DEMO_TALE.pages.length}`)).toBeVisible();

    await page.getByRole("button", { name: "Написать сказку заново" }).click();
    await expect(page.getByRole("heading", { level: 2, name: taleFixture.title })).toBeVisible({ timeout: 60_000 });
    await expect(page.getByText(/^для /)).toHaveCount(0);
  });
});
