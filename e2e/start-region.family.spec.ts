// Чат 2C-1 (флаг family_region; в e2e FLAGS_ON не задан → включён): на /start «Где живёт рассказчик?» — предзаполнено
// страной по заголовку x-vercel-ip-country (локально и без заголовка — KZ), человек меняет; значение уходит в POST /api/families.
import { expect, test } from "@playwright/test";
import { agreeConsent } from "./support";

test("/start: регион — KZ без заголовка, из заголовка страны, можно сменить; уходит в запрос создания книги", async ({ page, browser }) => {
  await page.goto("/start");
  const region = page.getByTestId("start-region");
  await expect(page.getByLabel("Где живёт рассказчик?")).toBeVisible();
  await expect(region).toHaveValue("KZ");
  expect((await region.boundingBox())!.height).toBeGreaterThanOrEqual(47.5);

  // заголовок Vercel: Корея — предзаполнено «Республика Корея»; страна вне списка — «Другая страна»
  for (const [header, want] of [
    ["KR", "KR"],
    ["DE", "ZZ"],
  ] as const) {
    const ctx = await browser.newContext({ extraHTTPHeaders: { "x-vercel-ip-country": header } });
    const p = await ctx.newPage();
    await p.goto("/start");
    await expect(p.getByTestId("start-region")).toHaveValue(want);
    await ctx.close();
  }

  // человек меняет страну, создаёт книгу — выбранное уходит в запрос
  await region.selectOption("RU");
  await page.getByLabel("Имя, как зовут в семье").fill("Пётр Сидоров");
  await agreeConsent(page);
  const req = page.waitForRequest((r) => r.url().endsWith("/api/families") && r.method() === "POST");
  await page.getByRole("button", { name: "Создать книгу" }).click();
  const body = (await req).postData() ?? "";
  expect(body).toMatch(/name="region"\r?\n\r?\nRU/);
  await expect(page.getByRole("heading", { name: "Книга создана ✓" })).toBeVisible();
});
