// #354 (v2 Q3): ссылка проверяющему → правка абзаца → «Готово» → разбор (mock quality_analyze) → «Решить» списком (3А; были вкладки «Находки» и «Сейчас»):
// находка компонента «Промпт перевода» с примером «было → правка носителя», кнопка «Собрать правку».
// В CI нет GITHUB_TOKEN — кнопка честно говорит, что сборка с этого сайта не запускается. Флаги в CI включены все.
import { expect, test, type Page } from "@playwright/test";
import { adminLogin } from "./support";

const LIST = "/admin/languages/decisions?view=list&pair=ru-kk";

async function ready(page: Page) {
  await page.waitForLoadState("networkidle").catch(() => undefined);
}

async function createTextLink(page: Page, reviewer: string): Promise<string> {
  await adminLogin(page, "/admin/reviews");
  await page.goto("/admin/quality/checks"); // 3А: старый адрес ведёт на «Задания носителям»
  await expect(page).toHaveURL(/\/admin\/reviews/);
  await expect(page.getByRole("heading", { name: "Проверка перевода: своя ссылка" })).toBeVisible();
  await ready(page);
  await page.locator('input[name=pair][value="ru-kk"]').check();
  await page.locator("form").filter({ has: page.locator("input[name=pair]") }).getByLabel(/Имя/).fill(reviewer);
  await page.locator('input[name=kind][value="text"]').check();
  const boxes = page.locator("[data-material] input[type=checkbox]:not([disabled])");
  await expect(boxes.first()).toBeVisible();
  await boxes.first().check();
  await page.getByRole("button", { name: /Создать ссылку/ }).click();
  const url = (await page.getByTestId("check-url").textContent())?.trim() ?? "";
  expect(url).toMatch(/\/review\/[A-Za-z0-9_-]{32}$/);
  return new URL(url).pathname;
}

test("Находки: правка носителя → разбор → находка по промпту → «Собрать правку»", async ({ page }, info) => {
  const tag = `түзету-${info.project.name}-${Date.now() % 100000}`;
  const path = await createTextLink(page, info.project.name === "pixel" ? "Сәуле Ж" : "Ерлан Б");

  await page.goto(path);
  await ready(page);
  await page.getByTestId("review2-start").click();
  // #465: правка слова с причиной
  await page.getByTestId("para-error-0").click();
  await page.locator('[data-paragraph="0"] [data-word]').first().click();
  await page.getByTestId("fix-text").fill(tag);
  await page.getByTestId("reason-natural").click();
  await page.getByTestId("fix-add").click();
  await expect(page.getByTestId("review2-status")).toContainText("✓");
  await page.getByTestId("review2-finish").click();
  await expect(page.getByTestId("review2-done")).toBeVisible();

  // разбор идёт сам после «Готово» (after()); «Разобрать сейчас» — на случай, если он ещё не дошёл
  await page.goto(LIST);
  await expect(page.getByTestId("quality-findings")).toBeVisible();
  await ready(page);
  await page.getByTestId("digest-now").click();
  await expect(page.getByRole("status").or(page.getByRole("alert")).first()).toBeVisible();

  const row = page.locator('[data-finding="prompt"]').filter({ hasText: tag });
  await expect
    .poll(
      async () => {
        if (await row.count()) return true;
        await page.goto(LIST);
        return (await row.count()) > 0;
      },
      { timeout: 30_000, intervals: [1_000, 2_000, 3_000] },
    )
    .toBe(true);
  await expect(row.first().getByTestId("finding-example")).toContainText(tag);
  await expect(page.locator('[data-component="prompt"]').getByTestId("component-counters")).toContainText("новых");

  await page.getByTestId("propose-prompt").click();
  await expect(page.getByRole("alert").or(page.getByRole("status")).filter({ hasText: /Правка не собралась|Правка собирается/ }).first()).toBeVisible();

  // #465: сверху списка — карточка «было / стало» → «Принять» → в «Принято», кнопка «Собрать правку»
  await page.goto(LIST);
  const card = page.locator("[data-finding-card]").filter({ hasText: tag }).first();
  await expect(card.getByTestId("card-diff")).toContainText(tag);
  await card.getByTestId("decide-accept").click();
  await expect(page.getByText(/Принято — войдёт/).first()).toBeVisible();
  await expect(page.locator('[data-accepted-pair="ru-kk"]')).toContainText(tag);
  await page.getByTestId("propose-ru-kk").click();
  await expect(page.getByRole("alert").or(page.getByRole("status")).filter({ hasText: /Правка не собралась|Правка собирается/ }).first()).toBeVisible();
});
