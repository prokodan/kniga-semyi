// Л2e (#1306, флаг review_v2 — в e2e включены все): «Языки» и задания Н2.
//   /admin/languages: матрица «5 языков × слои», «Ждут вашего решения», клетка → слой с воротами «Книга · <язык>»;
//   песочница → «Отправить носителям на сравнение» → /review/<токен> с телефона (390 px): две версии вслепую, отметка, выбор → итог;
//   «Живой диалог» — реплики ведущего по одной (естественно / понятно / уважительно);
//   «Нас понимают?» — без галочки согласия запись не начать.
// data-testid: languages-matrix, languages-waiting, gate-card, sandbox-send, new-task-url, n2-start, n2-version-a, n2-pick-*,
// n2-finish, n2-*-yes, n2-next, n2-consent, n2-record (app/admin/languages/**, app/review/[token]/N2App.tsx).
import { expect, test, type Page } from "@playwright/test";
import { adminLogin } from "./support";

async function newTaskUrl(page: Page, button: string): Promise<string> {
  await page.waitForLoadState("networkidle").catch(() => undefined); // клиентская форма гидратирована
  await page.getByTestId(button).click();
  const a = page.getByTestId("new-task-url");
  await expect(a).toBeVisible({ timeout: 30_000 });
  const path = new URL((await a.getAttribute("href")) ?? "", page.url()).pathname;
  expect(path).toMatch(/^\/review\/[A-Za-z0-9_-]{16,}$/);
  return path;
}

async function start(page: Page, path: string) {
  await page.goto(path);
  const btn = page.getByTestId("n2-start");
  await expect(btn).toBeVisible();
  await page.waitForLoadState("networkidle").catch(() => undefined);
  await expect(async () => {
    await btn.click();
    await expect(btn).toBeHidden({ timeout: 2000 });
  }).toPass({ timeout: 20_000 });
}

test("«Языки»: матрица, слой с воротами, «Решения»", async ({ page }) => {
  await adminLogin(page, "/admin/languages");
  await page.goto("/admin/languages");
  await expect(page.getByTestId("languages-matrix")).toBeVisible();
  await expect(page.getByTestId("languages-waiting")).toContainText("Ждут вашего решения");
  // ru: книги ru → ru нет — клетка «—»; ko: книга на языке рассказа — ссылка на слой
  await expect(page.locator('[data-cell="ru-story_book"]')).toHaveCount(0);
  await page.locator('[data-cell="ko-story_book"]').click();
  await expect(page).toHaveURL(/\/admin\/languages\/ko\/story_book/);
  await expect(page.getByTestId("gate-card")).toContainText("проверки");
  await expect(page.getByTestId("stage-ladder")).toBeVisible();

  await page.goto("/admin/languages/decisions");
  await expect(page.getByTestId("accept-safe")).toContainText("Принять все безопасные");
});

test("«Книга: сравнение»: песочница → носитель с телефона выбирает версию → итог", async ({ page }) => {
  await adminLogin(page, "/admin/languages");
  await page.goto("/admin/languages/sandbox?lang=en"); // 3А: старый адрес ведёт на слой «Книга» → «Сравнение»
  await expect(page).toHaveURL(/\/admin\/languages\/en\/story_book\?.*view=compare/);
  await expect(page.getByTestId("sandbox-chapters").locator("[data-path]")).toHaveCount(2);
  const path = await newTaskUrl(page, "sandbox-send");

  await page.setViewportSize({ width: 390, height: 844 });
  await start(page, path);
  await expect(page.getByTestId("n2-version-a")).toBeVisible();
  await expect(page.getByTestId("n2-version-b")).toBeVisible();
  // путь сборки в странице не виден (вслепую)
  expect(await page.content()).not.toMatch(/via_ru|cmp:/);
  for (const id of ["n2-pick-a", "n2-pick-b", "n2-pick-same"]) {
    const box = await page.getByTestId(id).boundingBox();
    expect(box?.height ?? 0, `${id} ≥ 48 px`).toBeGreaterThanOrEqual(47.5);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.getByTestId("n2-pick-a").click();
  await expect(page.getByTestId("n2-finish")).toBeVisible({ timeout: 20_000 });
});

test("«Живой диалог» и «Нас понимают?»: оценки реплик; запись — только с согласием", async ({ page }) => {
  await adminLogin(page, "/admin/languages/en/phrases");
  await page.goto("/admin/languages/en/phrases");
  const dialog = await newTaskUrl(page, "new-task-dialog-en");
  await page.goto("/admin/languages/en/asr");
  const asr = await newTaskUrl(page, "new-task-asr-en");

  await page.setViewportSize({ width: 390, height: 844 });
  await start(page, dialog);
  const card = page.getByTestId("n2-card");
  const finish = page.getByTestId("n2-finish");
  for (let i = 0; i < 12; i++) {
    if (await finish.isVisible()) break;
    const before = await card.getAttribute("data-card");
    for (const ax of ["natural", "clear", "respectful"]) await page.getByTestId(`n2-${ax}-yes`).click();
    await page.getByTestId("n2-next").click();
    // следующая реплика (или итог) — только потом отвечаем снова
    await expect(async () => {
      if (await finish.isVisible()) return;
      expect(await card.getAttribute("data-card", { timeout: 1000 })).not.toBe(before);
    }).toPass({ timeout: 20_000 });
  }
  await expect(page.getByTestId("n2-finish")).toBeVisible({ timeout: 20_000 });

  await start(page, asr);
  const consent = page.getByTestId("n2-consent");
  await expect(consent).not.toBeChecked();
  const record = page.getByTestId("n2-record");
  if (await record.isVisible()) {
    await expect(record).toBeDisabled();
    await consent.check();
    await expect(record).toBeEnabled();
  }
  await expect(page.getByTestId("n2-next")).toBeDisabled();
});
