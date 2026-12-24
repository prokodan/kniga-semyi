// Д3d (#1219, #1215, флаг design_v3 — в обычном e2e включён): одна шапка на главной, /pricing и /centers — одинаковые разделы;
// на 390 — одна строка «эмблема + знак, «Начать», меню», остальное в меню; нигде нет прокрутки вбок.
// Снимки — e2e-screens/site/header-*.jpg (артефакт CI).
import { expect, test, type Page } from "@playwright/test";
import { openSiteMenu } from "./support";

const SECTIONS = [
  ["Как это работает", "/#how"],
  ["Языки и культуры", "/#langs"],
  ["Для центров", "/centers"],
  ["Цены", "/pricing"],
] as const;
const PAGES = [
  ["home", "/"],
  ["pricing", "/pricing"],
  ["centers", "/centers"],
] as const;

const overflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const shot = (page: Page, name: string) =>
  page.screenshot({ path: `e2e-screens/site/header-${test.info().project.name}-${name}.jpg`, type: "jpeg", quality: 60 });

for (const [name, path] of PAGES) {
  test(`шапка ${path}: 390 — одна строка и меню; 821 и 1280 — разделы в шапке`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(path);
    const header = page.getByTestId("site-header-v3");
    test.skip((await header.count()) === 0, "design_v3 выключен — шапка прежняя");

    // одна строка: кнопка ≥ 48 px и поля py-3
    expect((await header.boundingBox())!.height).toBeLessThanOrEqual(80);
    await expect(header.getByRole("link", { name: "Начать" })).toHaveAttribute("href", "/start");
    await expect(header.getByRole("link", { name: "Войти" })).toHaveCount(0); // закрытое меню; на самой странице есть «Войти» центров (Ц3)
    expect(await overflow(page)).toBeLessThanOrEqual(0);
    await shot(page, `${name}-390`);

    await openSiteMenu(page);
    for (const [label, href] of SECTIONS) await expect(header.getByRole("link", { name: label })).toHaveAttribute("href", href);
    await expect(header.getByRole("link", { name: "Войти" })).toHaveAttribute("href", "/login");
    await expect(header.getByRole("link", { name: "Создать книгу" })).toHaveAttribute("href", "/start");
    await expect(header.getByTestId("locale-switcher").filter({ visible: true })).toHaveCount(1);
    const low = await header.locator("a, summary, select").evaluateAll((els) =>
      els.map((e) => e.getBoundingClientRect().height).filter((h) => h > 0 && h < 47.5),
    );
    expect(low, "в меню ниже 48 px").toEqual([]);
    expect(await overflow(page)).toBeLessThanOrEqual(0);
    await shot(page, `${name}-390-menu`);
    await page.keyboard.press("Escape");

    for (const width of [821, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      await expect(header.getByTestId("site-menu-button")).toBeHidden();
      for (const [label, href] of SECTIONS) await expect(header.getByRole("link", { name: label })).toHaveAttribute("href", href);
      await expect(header.getByRole("link", { name: "Начать" })).toHaveAttribute("href", "/start"); // #1228: «Начать» на всех ширинах
      expect(await overflow(page), `${width}`).toBeLessThanOrEqual(0);
      await shot(page, `${name}-${width}`);
    }
  });
}

test("шапка: раздел-якорь из меню ведёт на главную и закрывает меню", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  test.skip((await page.getByTestId("site-header-v3").count()) === 0, "design_v3 выключен — шапка прежняя");
  await page.waitForLoadState("networkidle"); // закрытие меню — обработчик после гидрации
  await openSiteMenu(page);
  await page.getByTestId("site-header-v3").getByRole("link", { name: "Языки и культуры" }).click();
  await expect(page).toHaveURL(/\/#langs$/);
  await expect(page.getByTestId("site-menu")).not.toHaveAttribute("open", "");
  await expect(page.locator("section#langs")).toBeInViewport();
});
