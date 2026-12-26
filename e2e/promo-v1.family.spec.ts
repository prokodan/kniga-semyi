// Л2f (#1292, флаги payments_v2 + promo_v1 — в обычном e2e включены все; e2e-prod гоняет только *.prod.spec.ts): промокоды сквозь два экрана.
// /admin/promo: кампания «один код на многих» −20 % со своим кодом → ссылка /checkout/promo/<код> кладёт код в cookie → на
// странице оплаты (своя свежая семья — без прежних покупок, ничего не покупаем) код подставлен и проверен сервером: строка «Промокод … → −…»;
// несуществующий код — понятная ошибка, без падения экрана. Сами расчёты и права — юнит-тесты lib/payments/promo.
import { expect, test } from "@playwright/test";
import { adminLogin } from "./support";

test("промокоды: кампания в админке → ссылка → код подставлен на оплате; чужой код — ошибка", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const code = `E2E${Date.now().toString(36).toUpperCase()}`.slice(0, 24);

  await test.step("админка: создать кампанию −20 % с нашим кодом", async () => {
    await adminLogin(page, "/admin"); // /admin/promo без входа отправляет на /admin — входим там и открываем раздел
    await page.goto("/admin/promo");
    const form = page.getByTestId("promo-create");
    await expect(form).toBeVisible({ timeout: 20_000 });
    await form.locator('input[name="title"]').fill(`E2E ${code}`);
    await form.locator('input[name="value"]').fill("20");
    await form.locator('input[name="code"]').fill(code);
    await form.getByRole("button", { name: "Создать" }).click();
    const created = page.getByTestId("promo-created");
    await expect(created).toContainText("создана", { timeout: 20_000 });
    await expect(created).toContainText(code);
  });

  // свежая семья: у общей семьи фикстуры уже есть покупки, и «20 %» может не к чему применяться
  const res = await page.request.post("/api/families", {
    multipart: { region: "KZ", name: `Книга семьи E2E promo ${Date.now().toString(36)}`, storytellerName: "Бабушка Мария", packs: "kz", spoken: "ru", book: "ru", consent: "1" },
  });
  expect(res.status(), `POST /api/families: ${await res.text()}`).toBe(201);
  const { token } = (await res.json()) as { token: string };

  await test.step("ссылка кампании: код остаётся в браузере, оплата открывается с ним", async () => {
    await page.goto(`/checkout/promo/${code}`);
    await page.goto(`/checkout/${token}`);
    const row = page.getByTestId("promo-row");
    await expect(row).toBeVisible({ timeout: 20_000 });
    await expect(page.locator("#promo-code")).toHaveValue(code);
    await expect(page.getByTestId("promo-status").first()).toContainText("−", { timeout: 20_000 });
    await expect(page.getByTestId("promo-line")).toContainText("Промокод");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, "прокрутка вбок").toBeLessThanOrEqual(0);
  });

  await test.step("#1913, #2149: лишний «%» и оборванная кодировка в ссылке — главная без кода, а не ошибка сервера", async () => {
    for (const bad of ["50%25", "%25E0%25A4%25A", "%E0%A4%A", "ZIMA%D0", "%FF", "%zz"]) {
      const res = await page.request.get(`/checkout/promo/${bad}`, { maxRedirects: 0 });
      expect(res.status(), bad).toBe(303);
      expect(res.headers()["set-cookie"] ?? "", bad).not.toContain("promo");
    }
  });

  await test.step("несуществующий код: ошибка, экран жив", async () => {
    const input = page.locator("#promo-code");
    await input.fill("NOPE0000");
    await page.getByTestId("promo-apply").click();
    await expect(page.getByRole("alert").filter({ hasText: /\S/ }).first()).toBeVisible({ timeout: 20_000 });
    await expect(page.getByTestId("promo-apply")).toBeVisible();
  });
});
