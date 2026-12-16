// Л1d (флаг lang_live, вместе с design_v3 — в обычном e2e включены оба): «Язык сайта» в шапке — лист вместо выпадающего списка.
// Выбор меняет язык сразу, без перезагрузки страницы (router.refresh): запоминается cookie ui_locale, лист остаётся открытым до «Готово».
import { expect, test } from "@playwright/test";
import { openSiteMenu } from "./support";

test("шапка: «Язык сайта» листом — язык меняется сразу, без перезагрузки; на книгу и голос вопросов не влияет", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "ru");
  await openSiteMenu(page);
  const sw = page.getByTestId("locale-switcher").filter({ visible: true });
  test.skip((await sw.evaluate((e) => e.tagName)) === "SELECT", "lang_live или design_v3 выключен — прежний выпадающий список");
  await expect(sw).toHaveText(/Язык сайта: Русский/);
  expect((await sw.boundingBox())!.height).toBeGreaterThanOrEqual(47.5);

  // переключателей в DOM два (шапка и меню) — у каждого свой лист; открытый — один
  const open = page.locator('[data-testid="sheet-site-lang"][data-open="true"]');
  await expect(open).toHaveCount(0);
  await sw.click();
  const sheet = open;
  await expect(sheet).toHaveCount(1);
  await expect(sheet.getByRole("heading", { name: "Язык сайта" })).toBeVisible();
  await expect(sheet).toContainText("Меняется сразу на этом устройстве. На книгу и голос вопросов не влияет.");
  for (const l of ["ru", "en", "kk", "ko", "uk"]) await expect(sheet.getByTestId(`sheet-site-lang-list-${l}`)).toBeVisible();
  // кнопки и строки листа ≥ 48 px
  const low = await sheet.locator("label, button").evaluateAll((els) => els.map((e) => e.getBoundingClientRect().height).filter((h) => h > 0 && h < 47.5));
  expect(low, "в листе ниже 48 px").toEqual([]);

  // страница не перезагружается: метка в window переживает смену языка
  await page.evaluate(() => ((window as unknown as { __noReload: number }).__noReload = 1));
  await sheet.getByTestId("sheet-site-lang-list-en").click();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByRole("link", { name: "Create a family book" }).first()).toBeVisible();
  expect(await page.evaluate(() => (window as unknown as { __noReload?: number }).__noReload)).toBe(1);
  expect((await page.context().cookies()).find((c) => c.name === "ui_locale")?.value).toBe("en");
  await expect(sheet).toHaveCount(1); // лист закрывает «Готово», а не выбор
  await expect(sheet.getByRole("heading", { name: "Site language" })).toBeVisible();
  await expect(sheet).toContainText("It changes right away on this device.");

  // Esc закрывает лист; на кнопке — новый язык
  await page.keyboard.press("Escape");
  await expect(open).toHaveCount(0);
  await openSiteMenu(page); // Esc закрывает и меню шапки на телефоне
  await expect(page.getByTestId("locale-switcher").filter({ visible: true })).toHaveText(/Site language: English/);

  // и обратно по-русски; «Готово» закрывает лист
  await page.getByTestId("locale-switcher").filter({ visible: true }).click();
  await sheet.getByTestId("sheet-site-lang-list-ru").click();
  await expect(page.locator("html")).toHaveAttribute("lang", "ru");
  await sheet.getByTestId("sheet-site-lang-done").click();
  await expect(open).toHaveCount(0);
  expect((await page.context().cookies()).find((c) => c.name === "ui_locale")?.value).toBe("ru");
});
