// Д8b (#1263, флаг family_recipe_v2 — в обычном e2e включены все флаги): блок «Рецепт семьи». Приглашение → вопросы
// голосом (файл записи; расшифровка-заглушка — один и тот же рассказ, поэтому на «Что нужно» и «Как готовили» звучит
// уточнение) → карточка (заглушка ИИ: fixtures/ai/recipe_extract.json — все её слова есть в рассказе) → пункт оглавления
// «Рецепты нашей семьи» на странице семьи → страница рецептов и «Не печатать этот рецепт». Ширины 390 / 768; проект
// iphone — WebKit (iPhone Safari), pixel — Chromium. Вид v3 — как у остального экрана записи (флаг design_v3).
// Сквозной путь до страницы PDF — lib/book/pdf/recipe-v2.test.ts (mock, без браузера).
import { expect, test, type Page } from "@playwright/test";
import { audioFile } from "./support";

const SIZES = [
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
] as const;

/** Без прокрутки вбок; видимые кнопки и ссылки-кнопки — не ниже 48 px. */
async function fits(page: Page) {
  const m = await page.evaluate(() => {
    const small = [...document.querySelectorAll('[data-testid^="recipe-"] button, [data-testid^="recipe-"] a.button, [data-testid="recipe-flow"] button')]
      .filter((e) => e.getClientRects().length > 0)
      .map((e) => ({ name: (e.textContent ?? "").trim().slice(0, 40), h: e.getBoundingClientRect().height }))
      .filter((x) => x.h < 47.5);
    return { scroll: document.documentElement.scrollWidth - window.innerWidth, small };
  });
  expect(m.scroll, "прокрутка вбок").toBeLessThanOrEqual(1);
  expect(m.small, "кнопки ниже 48 px").toEqual([]);
}

test("«Рецепт семьи»: приглашение → вопросы голосом → карточка → пункт оглавления (390 / 768)", async ({ page }) => {
  test.setTimeout(4 * 60_000);
  const res = await page.request.post("/api/families", {
    multipart: { region: "KZ", name: `Книга семьи E2E рецепт ${Date.now().toString(36)}`, storytellerName: "Бабушка Рецепт", consent: "1" },
  });
  expect(res.status()).toBe(201);
  const { token } = (await res.json()) as { token: string };
  await page.addInitScript(() => {
    try {
      localStorage.setItem("ks:mic-hint-hidden", "1");
    } catch {
      /* нет localStorage — подсказка покажется, тесту не мешает */
    }
  });
  await page.setViewportSize(SIZES[0]);
  const first = await page.goto(`/record/${token}/recipe`);
  test.skip(first?.status() === 404, "family_recipe_v2 выключен");

  await test.step("приглашение: «Запишите рецепт семьи?» — крупная кнопка и «Не сейчас»", async () => {
    await expect(page.getByTestId("recipe-start")).toBeVisible({ timeout: 30_000 });
    await expect(page.getByRole("heading", { level: 1, name: "Запишите рецепт семьи?" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Не сейчас" })).toBeVisible();
    for (const size of SIZES) {
      await page.setViewportSize(size);
      await fits(page);
    }
    await page.setViewportSize(SIZES[0]);
    await page.getByTestId("recipe-begin").click();
  });

  await test.step("вопросы по очереди: блюдо → что нужно → как готовили → когда; уточнение — по недостающему", async () => {
    const question = page.getByTestId("recipe-question");
    const done = page.getByTestId("recipe-done");
    // одним чтением DOM: вопрос может исчезнуть между двумя запросами локатора (после последнего ответа — навсегда)
    const current = (): Promise<string> =>
      page.evaluate(() => {
        if (document.querySelector('[data-testid="recipe-done"]')) return "done";
        const q = document.querySelector('[data-testid="recipe-question"]');
        return q ? `${q.getAttribute("data-item")}${q.hasAttribute("data-more") ? "+" : ""}` : "wait";
      });
    const seen: string[] = [];
    for (let n = 0; n < 9; n++) {
      await expect(question.or(done).first()).toBeVisible({ timeout: 90_000 });
      const item = await current();
      if (item === "done") break;
      seen.push(item);
      if (n === 0) {
        for (const size of SIZES) {
          await page.setViewportSize(size);
          await fits(page);
        }
        await page.setViewportSize(SIZES[0]);
      }
      await page.locator('input[type="file"]').setInputFiles(audioFile("recipe.wav", 6));
      await page.getByRole("button", { name: "Отправить ответ" }).click();
      // следующий вопрос, уточнение или конец рецепта
      await expect.poll(current, { timeout: 90_000 }).not.toMatch(new RegExp(`^(${item.replace("+", "\\+")}|wait)$`));
    }
    expect(seen[0]).toBe("dish");
    expect(seen).toContain("when");
    await expect(done).toBeVisible();
  });

  await test.step("карточка — словами рассказчика; «Записать ещё рецепт» и «К книге»", async () => {
    const card = page.getByTestId("recipe-card");
    await expect(card).toBeVisible({ timeout: 60_000 });
    await expect(card).toContainText("кукси");
    await expect(card).toContainText("омани");
    await expect(page.getByTestId("recipe-more")).toBeVisible();
    for (const size of SIZES) {
      await page.setViewportSize(size);
      await fits(page);
    }
    await page.setViewportSize(SIZES[0]);
    await page.getByTestId("recipe-to-book").click();
    await page.waitForURL(new RegExp(`/f/${token}`));
  });

  await test.step("страница семьи: пункт оглавления «Рецепты нашей семьи» → страница рецептов → «Не печатать»", async () => {
    const toc = page.getByTestId("toc-recipes");
    await expect(toc).toBeVisible({ timeout: 30_000 });
    await expect(toc).toContainText("Рецепты нашей семьи");
    await toc.click();
    await page.waitForURL(/\/recipes$/);
    await expect(page.getByTestId("family-recipe")).toHaveCount(1);
    await expect(page.getByRole("link", { name: "Послушать рецепт" })).toBeVisible();
    for (const size of SIZES) {
      await page.setViewportSize(size);
      const scroll = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(scroll).toBeLessThanOrEqual(1);
    }
    await page.getByTestId("recipe-hide").click();
    await page.waitForURL(/\/decisions\?decided=/);
    await page.goto(`/f/${token}/recipes`);
    await expect(page.getByTestId("family-recipe")).toHaveAttribute("data-hidden", "");
    await expect(page.getByTestId("recipe-show")).toBeVisible();
  });
});
