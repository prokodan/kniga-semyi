// Д1a (#1196, флаг design_v3): «как в проде» (FLAGS_ON=none) флаг выключен — ни одного видимого изменения: на <html> нет
// data-design, в <head> нет иконок и manifest бренда, шрифты v3 не скачиваются, шрифт страницы прежний; /design-v3 — 404.
import { expect, test } from "@playwright/test";

test("без design_v3: главная как раньше, /design-v3 — 404", async ({ page, request }) => {
  const fontRequests: string[] = [];
  page.on("request", (r) => {
    if (r.url().includes("/fonts/v3/")) fontRequests.push(r.url());
  });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "Книга семьи" })).toBeVisible();
  expect(await page.locator("html").getAttribute("data-design")).toBeNull();
  await expect(page.locator('link[rel="manifest"]')).toHaveCount(0);
  await expect(page.locator('link[href^="/brand/"]')).toHaveCount(0);
  const font = await page.evaluate(async () => {
    await document.fonts.ready;
    return getComputedStyle(document.body).fontFamily;
  });
  expect(font).not.toContain("v3");
  expect(fontRequests).toEqual([]);

  expect((await request.get("/design-v3")).status()).toBe(404);
});
