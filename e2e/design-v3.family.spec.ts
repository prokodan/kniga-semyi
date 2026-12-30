// Д1a (#1196, флаг design_v3): с флагом (обычный прогон e2e — все флаги включены) — <html data-design="v3">, иконки и manifest
// бренда, страница-образец /design-v3: токены v3 действуют (медная кнопка), свои шрифты грузятся, кнопки ≥ 48 px,
// на телефоне разделы шапки скрыты и нет горизонтальной прокрутки.
import { expect, test } from "@playwright/test";

test("главная: data-design=\"v3\", favicon / apple-touch-icon / manifest из public/brand", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-design", "v3");
  await expect(page.locator('link[rel="manifest"]')).toHaveAttribute("href", "/brand/site.webmanifest");
  await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveAttribute("href", "/brand/favicon-180.png");
  await expect(page.locator('link[rel="icon"][sizes="32x32"]')).toHaveAttribute("href", "/brand/favicon-32.png");
});

test("/design-v3: компоненты на тёмном и светлом, медная кнопка, свои шрифты, ≥ 48 px, без прокрутки вбок", async ({ page }) => {
  const res = await page.goto("/design-v3");
  expect(res?.status()).toBe(200);
  await expect(page.getByTestId("design-v3")).toBeVisible();
  for (const s of ["dark", "paper", "linen", "chrome-light"]) await expect(page.getByTestId(`design-v3-${s}`)).toBeVisible();

  const start = page.getByTestId("v3-start").filter({ visible: true }).first();
  await expect(start).toHaveAttribute("href", "/start");
  // токены v3 действуют только под data-design="v3": медь #9c5530 и белый текст
  await expect(start).toHaveCSS("background-color", "rgb(156, 85, 48)");
  await expect(start).toHaveCSS("color", "rgb(255, 255, 255)");
  await expect(page.getByTestId("design-v3-dark")).toHaveCSS("background-color", "rgb(33, 27, 24)");

  // телефон и планшет (≤ 820 px): разделы шапки скрыты; на компьютере — в строке
  await expect(page.getByTestId("site-header-v3").first().getByRole("navigation")).toBeVisible({ visible: page.viewportSize()!.width > 820 });

  // свои шрифты загрузились (Cormorant — заголовки, Inter — текст)
  const fonts = await page.evaluate(async () => {
    await document.fonts.ready;
    return {
      cormorant: document.fonts.check('700 40px "Cormorant v3"'),
      italic: document.fonts.check('italic 500 40px "Cormorant v3"'),
      inter: document.fonts.check('400 16px "Inter v3"'),
      body: getComputedStyle(document.body).fontFamily,
      nums: getComputedStyle(document.documentElement).fontVariantNumeric,
    };
  });
  expect(fonts).toMatchObject({ cormorant: true, italic: true, inter: true, nums: "lining-nums" });
  expect(fonts.body).toContain("Inter v3");

  // кнопки и ссылки-кнопки ≥ 48 px
  const heights = await page
    .locator('[data-testid="design-v3"] button, [data-testid="v3-start"]')
    .filter({ visible: true })
    .evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().height)));
  expect(heights.length).toBeGreaterThan(5);
  for (const hgt of heights) expect(hgt).toBeGreaterThanOrEqual(48);

  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});
