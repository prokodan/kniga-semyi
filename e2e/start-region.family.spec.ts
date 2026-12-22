// С1 (флаг country_gate_v1; в e2e включены все флаги): «Где живёт рассказчик?» — первый шаг /start, до имён и почты.
// Страна по заголовку x-vercel-ip-country только подставлена; ответ с ней расходится — один мягкий вопрос; Россия — экран без
// полей, и сервер книгу не создаёт. Без флага список страны в форме — как раньше (чат 2C-1, family_region): его держат тесты ручек.
import { expect, test, type Browser, type Page } from "@playwright/test";
import { agreeConsent } from "./support";

const tall = async (page: Page, testid: string) => expect((await page.getByTestId(testid).boundingBox())!.height).toBeGreaterThanOrEqual(47.5);

async function from(browser: Browser, country: string): Promise<Page> {
  const ctx = await browser.newContext({ extraHTTPHeaders: { "x-vercel-ip-country": country } });
  return ctx.newPage();
}

test("страна — до имён; ответ виден в форме, меняется и уходит в запрос создания книги", async ({ page }) => {
  await page.goto("/start?pack=koryo");
  await expect(page.getByLabel("Где живёт рассказчик?")).toBeVisible();
  await expect(page.getByTestId("start-country")).toHaveValue("KZ"); // заголовка нет
  await expect(page.getByLabel("Имя, как зовут в семье")).toHaveCount(0);
  await expect(page.locator('input[type="email"]')).toHaveCount(0);
  await tall(page, "start-country");
  await tall(page, "start-country-next");

  await page.getByTestId("start-country").selectOption({ label: "Турция" });
  await page.getByTestId("start-country-next").click();
  await expect(page).toHaveURL(/country=TR/);
  await expect(page).toHaveURL(/pack=koryo/);
  await expect(page.getByTestId("start-region-value")).toHaveText("Турция");
  await tall(page, "start-region-change");

  // сменить страну — набранное на месте
  await page.getByLabel("Имя, как зовут в семье").fill("Пётр Сидоров");
  await page.waitForTimeout(500); // черновик пишется с задержкой
  await page.getByTestId("start-region-change").click();
  await page.getByTestId("start-country").selectOption({ label: "Другая страна ЕС" });
  await page.getByTestId("start-country-next").click();
  await expect(page.getByTestId("start-region-value")).toHaveText("Другая страна ЕС");
  await expect(page.getByLabel("Имя, как зовут в семье")).toHaveValue("Пётр Сидоров");

  await agreeConsent(page);
  const req = page.waitForRequest((r) => r.url().endsWith("/api/families") && r.method() === "POST");
  await page.getByRole("button", { name: "Создать книгу" }).click();
  expect((await req).postData() ?? "").toMatch(/name="region"\r?\n\r?\nEU/);
  await expect(page.getByRole("heading", { name: "Книга создана ✓" })).toBeVisible();
});

test("IP подставляет вариант; расхождение — один вопрос, дальше верим ответу (российский IP не блокирует)", async ({ browser }) => {
  for (const [header, want] of [
    ["KR", "KR"],
    ["DE", "DE"],
    ["FR", "EU"],
    ["GB", "ZZ"],
  ] as const) {
    const p = await from(browser, header);
    await p.goto("/start");
    await expect(p.getByTestId("start-country")).toHaveValue(want);
    await p.context().close();
  }

  const p = await from(browser, "RU");
  await p.goto("/start");
  await expect(p.getByTestId("start-country")).toHaveValue("RU");
  await p.getByTestId("start-country").selectOption("KZ");
  await p.getByTestId("start-country-next").click();
  await expect(p.getByTestId("start-country-confirm")).toBeVisible();
  await expect(p.getByRole("heading", { name: "Рассказчик живёт в стране «Казахстан»?" })).toBeVisible();
  await tall(p, "start-country-yes");
  await tall(p, "start-country-other");
  await p.getByTestId("start-country-yes").click();
  await expect(p.getByLabel("Имя, как зовут в семье")).toBeVisible();
  await expect(p.getByTestId("start-region-value")).toHaveText("Казахстан");
  expect(p.url()).not.toContain("RU"); // страны подключения в адресе нет
  await p.reload();
  await expect(p.getByTestId("start-country-confirm")).toHaveCount(0); // второй раз не спрашиваем
  await p.context().close();
});

test("Россия: экран «пока не открылись» без полей; сервер книгу не создаёт", async ({ page }) => {
  await page.goto("/start");
  await page.getByTestId("start-country").selectOption("RU");
  await page.getByTestId("start-country-next").click();
  await expect(page.getByRole("heading", { name: "В России мы пока не открылись" })).toBeVisible();
  await expect(page.getByText("Сначала разместим данные в стране, как требует закон.")).toBeVisible();
  await expect(page.locator("main input, main textarea, main select")).toHaveCount(0);
  await tall(page, "start-country-other");

  // прямой запрос в обход экрана
  const book = { name: "Книга", storytellerName: "Рассказчик" };
  const closed = await page.request.post("/api/families", { multipart: { ...book, region: "RU" } });
  expect(closed.status()).toBe(403);
  expect(((await closed.json()) as { error: string }).error).toBe("country_closed");
  expect((await page.request.post("/api/families", { multipart: book })).status()).toBe(400);

  await page.getByTestId("start-country-other").click();
  await expect(page.getByTestId("start-country")).toBeVisible();
});
