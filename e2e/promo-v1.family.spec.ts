// Л2f (#1292, флаг promo_v1 — в обычном e2e включены все; в e2e-prod выключен — тест пропускается): промокоды сквозь два экрана.
// /admin/promo: кампания «один код на многих» −20 % со своим кодом → ссылка /checkout/promo/<код> кладёт код в cookie → на
// странице оплаты (семья фикстуры, ничего не покупаем) код подставлен и проверен сервером: строка «Промокод … → −…»;
// несуществующий код — понятная ошибка, без падения экрана. Сами расчёты и права — юнит-тесты lib/payments/promo.
import { expect, test } from "@playwright/test";
import { FIXTURE_FAMILY } from "@/fixtures/sample/family";
import { adminLogin } from "./support";

const T = FIXTURE_FAMILY.access_token;

test("промокоды: кампания в админке → ссылка → код подставлен на оплате; чужой код — ошибка", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const code = `E2E${Date.now().toString(36).toUpperCase()}`.slice(0, 24);

  await test.step("админка: создать кампанию −20 % с нашим кодом", async () => {
    await adminLogin(page, "/admin/promo");
    const form = page.getByTestId("promo-create");
    test.skip((await form.count()) === 0, "promo_v1 выключен — раздела /admin/promo нет");
    await form.locator('input[name="title"]').fill(`E2E ${code}`);
    await form.locator('input[name="value"]').fill("20");
    await form.locator('input[name="code"]').fill(code);
    await form.getByRole("button", { name: "Создать" }).click();
    const created = page.getByTestId("promo-created");
    await expect(created).toContainText("создана", { timeout: 20_000 });
    await expect(created).toContainText(code);
  });

  await test.step("ссылка кампании: код остаётся в браузере, оплата открывается с ним", async () => {
    await page.goto(`/checkout/promo/${code}`);
    await page.goto(`/checkout/${T}`);
    const row = page.getByTestId("promo-row");
    test.skip((await row.count()) === 0 && (await page.getByTestId("promo-open").count()) === 0, "на оплате нет блока промокода (promo_v1 выключен для семьи)");
    await expect(row).toBeVisible({ timeout: 20_000 });
    await expect(page.locator("#promo-code")).toHaveValue(code);
    await expect(page.getByTestId("promo-status").first()).toContainText("−", { timeout: 20_000 });
    await expect(page.getByTestId("promo-line")).toContainText("Промокод");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, "прокрутка вбок").toBeLessThanOrEqual(0);
  });

  await test.step("несуществующий код: ошибка, экран жив", async () => {
    const input = page.locator("#promo-code");
    await input.fill("NOPE0000");
    await page.getByTestId("promo-apply").click();
    await expect(page.getByRole("alert").filter({ hasText: /\S/ }).first()).toBeVisible({ timeout: 20_000 });
    await expect(page.getByTestId("promo-apply")).toBeVisible();
  });
});
