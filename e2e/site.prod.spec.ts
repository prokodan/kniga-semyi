// S2е: «как в проде» (FLAGS_ON=none) — landing_v3 выключен: страниц сайта нет, на «/» прежний нейтральный первый экран,
// sitemap пуст, в robots нет ссылки на карту. Политика (/legal/privacy) работает, как раньше.
import { expect, test } from "@playwright/test";

test("без landing_v3: прежняя главная, страниц сайта нет", async ({ page, request }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "Книга семьи" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Создать книгу семьи" })).toHaveAttribute("href", "/start");
  await expect(page.getByRole("heading", { name: "Как это работает" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Войти" })).toHaveCount(0);
  for (const p of ["/pricing", "/centers", "/contacts", "/legal/offer", "/legal/refund"]) {
    expect((await request.get(p)).status(), p).toBe(404);
  }
  expect((await request.get("/legal/privacy")).status()).toBe(200);
  expect(await (await request.get("/sitemap.xml")).text()).not.toContain("<url>");
  expect(await (await request.get("/robots.txt")).text()).not.toContain("Sitemap:");
});
