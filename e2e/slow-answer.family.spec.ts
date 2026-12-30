// #2007, #2011: сервер молчит — «Дольше обычного», потом причина и живая кнопка; отказ помечен для диктора и стоит над кнопкой, почта на месте.
import { expect, test, type Page } from "@playwright/test";

const MAIL = "p2-molchit@example.test";

async function ask(page: Page) {
  await page.goto("/login");
  await page.getByTestId("auth-email").fill(MAIL);
  await page.getByTestId("auth-send").click();
}

test("код на почту: сервер молчит — говорим об этом и даём выход", async ({ page }) => {
  // предел 45 секунд ждать не будем: просим страницу прерывать через 15 — «Дольше обычного» (12 секунд) успевает показаться
  await page.addInitScript(() => {
    const real = AbortSignal.timeout.bind(AbortSignal);
    AbortSignal.timeout = (ms) => real(Math.min(ms, 15_000));
  });
  await page.route("**/api/auth/code", () => {}); // запрос принят, ответа нет
  await ask(page);

  const button = page.getByTestId("auth-send");
  await expect(button).toBeDisabled();
  await expect(button).toHaveAttribute("aria-busy", "true");
  await expect(page.getByTestId("slow-note")).toHaveText("Дольше обычного. Не закрывайте страницу.", { timeout: 14_000 });

  await expect(page.locator("form").getByRole("alert")).toHaveText("Сервер долго не отвечает. Попробуйте ещё раз.", { timeout: 10_000 });
  await expect(page.getByTestId("slow-note")).toHaveCount(0);
  await expect(button).toBeEnabled();
  await expect(page.getByTestId("auth-email")).toHaveValue(MAIL);
});

test("код на почту: отказ сервера слышит диктор, текст стоит над кнопкой", async ({ page }) => {
  await page.route("**/api/auth/code", (r) => r.fulfill({ status: 500, json: {} }));
  await ask(page);
  const alert = page.locator("form").getByRole("alert");
  await expect(alert).toHaveText("Не получилось отправить код. Попробуйте ещё раз.");
  const [a, b] = [(await alert.boundingBox())!, (await page.getByTestId("auth-send").boundingBox())!];
  expect(a.y + a.height).toBeLessThanOrEqual(b.y);
  expect(b.y - a.y - a.height).toBeLessThan(40);
});
