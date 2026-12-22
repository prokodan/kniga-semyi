// Первый экран (решение Данила 01.12): главная без «Startup-Nunchi» и корейского на общей ссылке; новый /start —
// три пронумерованных блока (чат 2C-1: форма одна, флага нет), строка-итог языков, название из имени;
// приглашение команды /start?invite=<TEAM_INVITE_SECRET> — в форме билет, не секрет. Снимки 390×844 — e2e-screens/start/.
import { expect, test, type Page } from "@playwright/test";
import { agreeConsent } from "./support";
import { E2E_ENV } from "./env";

const SIZE = { width: 390, height: 844 } as const;

async function shot(page: Page, name: string) {
  await page.screenshot({ path: `e2e-screens/start/${test.info().project.name}-${name}.jpg`, type: "jpeg", quality: 60, fullPage: true });
}

test("главная: нейтральная на общей ссылке, корейская — от АКНЦ", async ({ page }) => {
  await page.setViewportSize(SIZE);
  await page.goto("/");
  // Д2a: с design_v3 — главная v3 (свой первый экран); нейтральность и кнопка «Создать книгу семьи» — те же
  if ((await page.locator("html").getAttribute("data-design")) === "v3") {
    await expect(page.getByTestId("home-v3")).toBeVisible();
  } else {
    await expect(page.getByRole("heading", { name: "Книга семьи" })).toBeVisible();
    await expect(page.getByText("на языках вашей семьи")).toBeVisible();
  }
  await expect(page.getByText("Startup-Nunchi")).toHaveCount(0);
  await expect(page.getByText("우리 이야기")).toHaveCount(0);
  await expect(page.getByText(/корейск/)).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Создать книгу семьи" })).toHaveAttribute("href", "/start");
  await shot(page, "01-home");

  await page.goto("/?pack=koryo");
  await expect(page.getByText("우리 이야기")).toBeVisible();
  await expect(page.getByRole("link", { name: "Создать книгу семьи" })).toHaveAttribute("href", "/start?pack=koryo");
  await shot(page, "02-home-aknc");
});

test("новый /start: три блока, строка-итог, название из имени", async ({ page }) => {
  await page.setViewportSize(SIZE);
  await page.goto("/start?country=KZ");
  await expect(page.getByText("우리 이야기")).toHaveCount(0);
  await expect(page.getByRole("group", { name: "1. Кто будет рассказывать" })).toBeVisible();
  await expect(page.getByRole("group", { name: "2. Языки и традиции" })).toBeVisible();
  await expect(page.getByRole("group", { name: "3. Книга" })).toBeVisible();
  for (const ph of ["Как вы его или её называете", "Например, 1950", "Город или село"]) await expect(page.getByPlaceholder(ph)).toBeVisible();
  await shot(page, "03-start-v2");

  await page.getByLabel("Имя, как зовут в семье").fill("Мария Иванова");
  await expect(page.getByLabel("Как назовём книгу?")).toHaveValue("Книга семьи Ивановых");

  const summary = page.getByTestId("start-summary");
  await page.getByRole("checkbox", { name: "Казахская" }).check();
  await expect(summary).toHaveText("Рассказ: по-русски · Книга: русский и казахский");
  await page.getByRole("radio", { name: "По-русски, с казахскими словами" }).check();
  await expect(summary).toHaveText("Рассказ: по-русски, с казахскими словами · Книга: русский и казахский");
  await expect(page.getByRole("radio", { name: /корей/ })).toHaveCount(0); // без лишних вариантов
  await expect(page.getByLabel(/Имя по-корейски/)).toHaveCount(0);

  // кнопки ≥ 48 px
  for (const b of [page.getByRole("button", { name: "Создать книгу" }), page.locator("label", { hasText: "Добавить фото" })]) {
    expect((await b.boundingBox())!.height).toBeGreaterThanOrEqual(47.5);
  }

  await agreeConsent(page);
  await page.getByRole("button", { name: "Создать книгу" }).click();
  await expect(page.getByRole("heading", { name: "Книга создана ✓" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Книга семьи Ивановых" })).toBeVisible();
});

test("новый /start по ссылке АКНЦ: корё-сарам и RU + KR, имя по-корейски", async ({ page }) => {
  await page.setViewportSize(SIZE);
  await page.goto("/start?country=KZ&pack=koryo");
  await expect(page.getByText("Книга семьи · 우리 이야기")).toBeVisible();
  await expect(page.getByTestId("start-summary")).toHaveText("Рассказ: по-русски, иногда на корё мар · Книга: русский и корейский");
  await expect(page.getByLabel(/Имя по-корейски/)).toBeVisible();
  await shot(page, "04-start-aknc");
});

test("приглашение команды: билет вместо секрета; неверное — обычная форма без ошибки", async ({ page }) => {
  await page.setViewportSize(SIZE);
  await page.goto("/start?country=KZ&invite=wrong");
  await expect(page.getByRole("button", { name: "Создать книгу" })).toBeVisible();
  await expect(page.locator('input[name="invite"]')).toHaveCount(0);
  await expect(page.getByText("По приглашению команды")).toHaveCount(0);

  await page.goto(`/start?country=KZ&invite=${E2E_ENV.TEAM_INVITE_SECRET}`);
  await expect(page.getByText("По приглашению команды")).toBeVisible();
  const ticket = await page.locator('input[name="invite"]').getAttribute("value");
  expect(ticket).toMatch(/^\d+\.[\w-]+$/);
  expect(ticket).not.toContain(E2E_ENV.TEAM_INVITE_SECRET);
  await shot(page, "05-start-invite");

  await page.getByLabel("Имя, как зовут в семье").fill("Сәуле Ахметова");
  await page.getByRole("checkbox", { name: "Казахская" }).check();
  await agreeConsent(page);
  await page.getByRole("button", { name: "Создать книгу" }).click();
  await expect(page.getByRole("heading", { name: "Книга создана ✓" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Книга семьи Ахметовых" })).toBeVisible();
});
