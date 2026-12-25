// 2А: экран оплаты на телефоне 390 px (#1909, #1961, #1943 и решение 25.12 «После оплаты — сразу в книгу»). Оплата — демо, семьи вымышленные.
// Без сети: причина видна у кнопки, страница на месте, повтор — тот же заказ, одно списание. Код общины рядом с большей скидкой:
// «оставили её» видно, цена прежняя. После оплаты — страница книги со «Спасибо» и дополнениями; купленное второй раз не продаём.
import { expect, test, type Page } from "@playwright/test";
import { openFold } from "./plan-shop";

test.use({ viewport: { width: 390, height: 844 } });
const kzt = (n: number) => new RegExp(`(^|[^\\d])${String(n).replace(/(\d)(?=(\d{3})+$)/g, "$1\\s")}\\s₸`);

async function newBook(page: Page, who: string, payer?: string): Promise<string> {
  const res = await page.request.post("/api/families", {
    multipart: { region: "KZ", name: `Книга семьи E2E 2А ${who} ${Date.now().toString(36)}`, storytellerName: "Бабушка Мария", packs: "kz", spoken: "ru", book: "ru", consent: "1", ...(payer ? { payer } : {}) },
  });
  expect(res.status(), await res.text()).toBe(201);
  return ((await res.json()) as { token: string }).token;
}

test("оплата без сети и с кодом общины; после оплаты — сразу в книгу", async ({ page, context }) => {
  await context.setExtraHTTPHeaders({ "x-forwarded-for": `198.51.100.${test.info().project.name === "pixel" ? 122 : 121}` });
  const first = await newBook(page, "А");
  const pay = page.getByTestId("checkout-pay");

  await test.step("без сети: причина у кнопки, экран на месте", async () => {
    await page.goto(`/checkout/${first}?plan=digital-2`);
    await expect(page.getByTestId("checkout-total")).toHaveText(kzt(14_900));
    await page.waitForLoadState("networkidle"); // гидрация: до неё кнопка не отвечает
    await context.setOffline(true);
    await pay.click();
    const alert = page.getByRole("alert").filter({ hasText: "Нет связи" });
    await expect(alert).toBeInViewport();
    await expect(pay).toBeEnabled();
    await expect(page).toHaveURL(/\/checkout\//);
    await page.screenshot({ path: `e2e-screens/oplata-ekran/${test.info().project.name}-offline.jpg`, type: "jpeg", quality: 60 });
    await context.setOffline(false);
  });

  await test.step("сеть вернулась: одно списание и сразу страница книги с дополнениями", async () => {
    await pay.click();
    await page.waitForURL(new RegExp(`/f/${first}\\?paid=1$`));
    const card = page.getByTestId("hub-paid");
    await expect(card).toHaveAttribute("data-state", "paid");
    await expect(card).toBeInViewport();
    await expect(card).toContainText(kzt(14_900));
    expect((await page.getByTestId("hub-paid-more").boundingBox())!.height).toBeGreaterThanOrEqual(47.5);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), "прокрутка вбок").toBeLessThanOrEqual(0);
    await page.screenshot({ path: `e2e-screens/oplata-ekran/${test.info().project.name}-book.jpg`, type: "jpeg", quality: 60 });
    await page.getByTestId("hub-paid-more").click();
    await page.waitForURL(new RegExp(`/checkout/${first}/plan$`));
  });

  await test.step("та же версия второй раз не продаётся", async () => {
    await page.goto(`/checkout/${first}?plan=digital-2`);
    await expect(page.getByTestId("checkout-owned")).toBeVisible();
    await expect(pay).toHaveCount(0);
  });

  await test.step("код общины слабее скидки на вторую книгу: сказали и цену не тронули", async () => {
    const second = await newBook(page, "Б", first);
    await page.goto(`/checkout/${second}?plan=digital-2`);
    await expect(page.getByTestId("checkout-total")).toHaveText(kzt(11_920));
    await page.waitForLoadState("networkidle");
    await openFold(page, "codes");
    await page.locator("#community-code").fill("АКНЦ");
    await page.locator("#community-code + button").click();
    await expect(page.getByTestId("community-status")).toHaveText("У вас уже скидка больше — оставили её");
    await expect(page.getByTestId("community-status")).toBeInViewport();
    await expect(page.getByTestId("checkout-total")).toHaveText(kzt(11_920));
  });
});
