// Ф0: названия центра нет ни на одной странице для посторонних, на всех языках (все флаги); внутри центра и по старым ссылкам — как раньше.
import { expect, test } from "@playwright/test";
import { insideKeepsTheName, oldLinksWork, publicPagesAreClean } from "./public-names";

test.use({ extraHTTPHeaders: { "x-forwarded-for": "198.51.100.90" } });

test("посторонний нигде не видит названия центра: все языки", async ({ request }) => {
  test.setTimeout(420_000); // 47 страниц × 6 языков
  await publicPagesAreClean(request);
});

test("/centers: партнёра нет, вместо примера — «Напишите — покажем киоск и кабинет»", async ({ page }) => {
  await page.goto("/centers");
  await expect(page.getByText("Напишите — покажем киоск и кабинет.")).toBeVisible();
  await expect(page.getByText(/партн[ёе]р|на примере/i)).toHaveCount(0);
});

test("внутри центра название на месте, старые ссылки работают", async ({ page, request }) => {
  await insideKeepsTheName(page);
  await oldLinksWork(request);
  await page.goto("/start?country=KZ&center=aknc"); // без страны сначала спросит её
  await expect(page.locator('input[name="org"]')).toHaveValue("akcc");
});
