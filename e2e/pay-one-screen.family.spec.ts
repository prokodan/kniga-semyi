// П1 (#2064, флаг pay_one_screen): версия книги выбирается один раз. Книга не куплена — на экране оплаты карточки версий, итог и
// «Оплатить»; печать, коды и «скоро» свёрнуты и работают. Книга куплена — с книги попадаем в «Тариф и покупки», оплата прежняя.
// Книга своя и вымышленная, оплата — демо. С выключенным флагом — pay-one-screen.prod.spec.ts.
import { expect, test } from "@playwright/test";
import { openFold } from "./plan-shop";
import { PRINT_STANDARD } from "./print-book";

const kzt = (n: number) => new RegExp(`(^|[^\\d])${String(n).replace(/(\d)(?=(\d{3})+$)/g, "$1\\s")}\\s₸`);

for (const width of [390, 1280]) {
  test(`версия и оплата на одном экране, ${width} px`, async ({ page, context }) => {
    await page.setViewportSize({ width, height: 844 });
    await context.setExtraHTTPHeaders({ "x-forwarded-for": `198.51.100.${(test.info().project.name === "pixel" ? 131 : 133) + (width === 390 ? 0 : 1)}` });
    const res = await page.request.post("/api/families", {
      multipart: { region: "KZ", name: `Книга семьи E2E П1 оплата ${Date.now().toString(36)}`, storytellerName: "Бабушка Мария", packs: "kz", spoken: "ru", book: "ru", consent: "1" },
    });
    expect(res.status(), await res.text()).toBe(201);
    const { token } = (await res.json()) as { token: string };
    const total = page.getByTestId("checkout-total");

    await test.step("ничего не куплено: версии, итог и «Оплатить», остальное свёрнуто", async () => {
      await page.goto(`/checkout/${token}?from=book`);
      await expect(page.locator('input[name="plan"][value="digital-2"]')).toBeChecked();
      await expect(total).toHaveText(kzt(14_900));
      await expect(page.getByTestId("checkout-pay")).toBeInViewport();
      for (const id of ["codes", "more"]) {
        const summary = page.getByTestId(`checkout-fold-${id}`).locator("summary");
        await expect(summary).toBeVisible();
        expect((await summary.boundingBox())!.height, id).toBeGreaterThanOrEqual(47.5);
      }
      await expect(page.locator('input[name="plan"][value^="print-"]')).toHaveCount(0); // П4 (флаг print_partners_v1): печать — на своём экране
      await expect(page.locator("#community-code")).toBeHidden();
      await expect(page.locator(`a[href="/f/${token}"]`).filter({ hasText: "К книге" })).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), "прокрутка вбок").toBeLessThanOrEqual(0);
      await page.screenshot({ path: `e2e-screens/p1-oplata/${test.info().project.name}-${width}.jpg`, type: "jpeg", quality: 60, fullPage: true });
    });

    await test.step("печать не потерялась: «от N ₸» и вход на её экран; выбор версии меняет итог", async () => {
      const entry = page.getByTestId("print-entry");
      await expect(entry).toContainText(kzt(PRINT_STANDARD.first));
      await expect(entry).toHaveAttribute("href", new RegExp(`^/print-book/${token}`));
      await page.locator('input[name="plan"][value="digital-1"]').check();
      await expect(total).toHaveText(kzt(12_900));
      await expect(page.getByTestId("delivery")).toHaveCount(0);
    });

    await test.step("код: ответ виден, экран на месте", async () => {
      await openFold(page, "codes");
      await page.locator("#community-code").fill("НЕТ-ТАКОГО");
      await page.locator("#community-code + button").click();
      await expect(page.getByTestId("community-status")).toBeInViewport();
      await expect(total).toHaveText(kzt(12_900));
    });

    await test.step("оплатили — книга; с книги дальше — «Тариф и покупки», оплата без свёрнутых блоков", async () => {
      await page.getByTestId("checkout-pay").click();
      await page.waitForURL(new RegExp(`/f/${token}\\?paid=1$`));
      await page.goto(`/checkout/${token}?from=book`);
      await expect(page).toHaveURL(new RegExp(`/checkout/${token}/plan$`));
      await page.goto(`/checkout/${token}`);
      await expect(page.getByTestId("checkout-pay")).toBeVisible();
      await expect(page.locator('[data-testid^="checkout-fold-"]')).toHaveCount(0);
      await expect(page.getByTestId("print-entry")).toBeVisible();
    });
  });
}

test("прежняя ссылка на печать ведёт на экран «Печатная книга»", async ({ page, context }) => {
  await context.setExtraHTTPHeaders({ "x-forwarded-for": `198.51.100.${test.info().project.name === "pixel" ? 135 : 136}` });
  const res = await page.request.post("/api/families", {
    multipart: { region: "KZ", name: `Книга семьи E2E П1 печать ${Date.now().toString(36)}`, storytellerName: "Дедушка Иван", packs: "kz", spoken: "ru", book: "ru", consent: "1" },
  });
  expect(res.status(), await res.text()).toBe(201);
  const { token } = (await res.json()) as { token: string };
  await page.goto(`/checkout/${token}?plan=print-1`);
  await expect(page).toHaveURL(new RegExp(`/print-book/${token}\\?kind=standard$`));
  await expect(page.getByTestId("print-price")).toHaveText(kzt(PRINT_STANDARD.first));
});
