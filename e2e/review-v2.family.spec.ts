// Л2f (#1285, флаг review_v2 — в e2e включены все): страница носителя v2 с телефона (iPhone, 390 px).
//   /admin/reviews → «Создать задание» (kk · Фразы · S) → /review/<токен>: старт → 👍 · ✏️ с отметкой голоса · ❓ ·
//   «Не уверен — пропустить» → остальные 👍 → итог «Сіздің арқаңызда не өзгереді» → почта сохранена.
// data-testid страницы: v2-start, v2-card, v2-ok, v2-fix, v2-fix-save, v2-unclear, v2-skip, v2-finish, v2-email (app/review/[token]/V2App.tsx).
import { expect, test, type Page } from "@playwright/test";
import { adminLogin } from "./support";

const ADMIN = "/admin/reviews";

/** Задание kk · Фразы · S → путь /review/<токен> (токен показывается один раз). */
async function createTask(page: Page): Promise<string> {
  await adminLogin(page, ADMIN);
  await page.goto(ADMIN);
  const form = page.getByTestId("review-task-form");
  await expect(form).toBeVisible();
  await page.waitForLoadState("networkidle").catch(() => undefined); // клиентская форма гидратирована
  await form.locator("select[name=lang]").selectOption("kk");
  await form.locator("select[name=type]").selectOption("phrases");
  await form.locator("select[name=size]").selectOption("S");
  await form.locator("input[name=reviewer]").fill("Тест Носитель"); // «Кому» обязательно
  await expect(form.locator("input[name=days]")).toHaveValue("14");
  const submit = form.getByRole("button", { name: "Создать задание" });
  await expect(submit).toBeEnabled();
  await submit.click();
  const made = page.getByTestId("review-new-task");
  await expect(made).toBeVisible({ timeout: 30_000 });
  const url = (await made.locator("a").first().getAttribute("href")) ?? "";
  const path = new URL(url, page.url()).pathname;
  expect(path).toMatch(/^\/review\/[A-Za-z0-9_-]{16,}$/);
  return path;
}

/** Нажать кнопку ответа и дождаться следующей карточки (или итога после последней). */
async function advance(page: Page, click: () => Promise<void>) {
  const card = page.getByTestId("v2-card");
  const finish = page.getByTestId("v2-finish");
  const before = await card.getAttribute("data-card");
  await click();
  await expect(async () => {
    if (await finish.isVisible()) return;
    expect(await card.getAttribute("data-card", { timeout: 1000 })).not.toBe(before);
  }).toPass({ timeout: 20_000 });
}

test("страница носителя v2: задание → карточки (👍 ✏️ ❓ пропуск) → итог → почта", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const path = await createTask(page);

  await page.goto(path);
  const start = page.getByTestId("v2-start");
  await expect(start).toBeVisible();
  await page.waitForLoadState("networkidle").catch(() => undefined);
  const card = page.getByTestId("v2-card");
  await expect(async () => {
    await start.click();
    await expect(card).toBeVisible({ timeout: 2000 });
  }).toPass({ timeout: 20_000 });

  // телефон: кнопки ответа ≥ 48 px, без горизонтальной прокрутки
  await expect(page.getByTestId("v2-progress")).toBeVisible();
  for (const id of ["v2-ok", "v2-fix", "v2-unclear", "v2-skip"]) {
    const box = await page.getByTestId(id).boundingBox();
    expect(box?.height ?? 0, `${id} ≥ 48 px`).toBeGreaterThanOrEqual(47.5);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

  // 1) 👍
  await advance(page, () => page.getByTestId("v2-ok").click());

  // 2) ✏️ правка с отметкой голоса
  await page.getByTestId("v2-fix").click();
  await expect(page.getByTestId("v2-fix-panel")).toBeVisible();
  await page.getByTestId("v2-fix-text").fill("правка носителя e2e");
  await page.locator('[data-testid^="v2-voice-"]').first().check();
  await advance(page, () => page.getByTestId("v2-fix-save").click());

  // 3) ❓   4) «Не уверен — пропустить»
  await advance(page, () => page.getByTestId("v2-unclear").click());
  await advance(page, () => page.getByTestId("v2-skip").click());

  // остальные карточки — 👍 (размер S — 10 карточек, с запасом)
  const finish = page.getByTestId("v2-finish");
  for (let i = 0; i < 12 && !(await finish.isVisible()); i++) await advance(page, () => page.getByTestId("v2-ok").click());

  // итог: заголовок на казахском и строки по ответам (👍, ✏️, ❓, пропуск, отметка голоса)
  await expect(finish).toBeVisible();
  await expect(finish.getByRole("heading", { name: "Сіздің арқаңызда не өзгереді" })).toBeVisible();
  expect(await finish.locator("ul li").count()).toBeGreaterThanOrEqual(4);

  // почта: сохранена
  await finish.getByTestId("v2-email").fill("reviewer-e2e@example.com");
  await finish.locator('form button[type="submit"]').click();
  await expect(page.getByTestId("v2-email-saved")).toBeVisible({ timeout: 20_000 });
});
