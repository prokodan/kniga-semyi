// E1 (#815): снимки «до / после» экранов, которые увидит комиссия, — глава демо-семьи, страница голоса по QR, страница
// книги (PDF) и оплата. Без проверок поведения: только снимки (e2e-screens/e1/, артефакт CI kiosk-screens) и base64 в лог
// (строки «E1-JPG <имя> <base64>» — для агентов без доступа к артефактам). Только проект iphone: одного набора хватает.
import { expect, test, type Page } from "@playwright/test";
import { FIXTURE_FAMILY, FIXTURE_STORY_SEEDS } from "@/fixtures/sample/family";

const DIR = "e2e-screens/e1";
const PHONE = { width: 390, height: 844 };

async function snap(page: Page, name: string, fullPage = true) {
  await page.setViewportSize(PHONE);
  await page.waitForTimeout(500); // появление страницы (180 мс) и раскрытия (240 мс) — до конца
  const jpg = await page.screenshot({ path: `${DIR}/${name}.jpg`, type: "jpeg", quality: 60, fullPage });
  console.log(`E1-JPG ${name} ${jpg.toString("base64")}`);
}

test.describe("E1 снимки", () => {
  test.beforeEach(() => {
    test.skip(test.info().project.name !== "iphone", "один набор снимков");
  });

  test("глава и голос по QR", async ({ page }) => {
    const roots = FIXTURE_STORY_SEEDS.find((s) => s.key === "roots")!;
    await page.setViewportSize(PHONE);
    await page.goto(`/chapter/${roots.id}?token=${FIXTURE_FAMILY.access_token}`);
    await expect(page.getByRole("button", { name: "Отправить семье" })).toBeVisible({ timeout: 30_000 });
    await snap(page, "1-chapter");

    const listen = page.getByRole("link", { name: "Открыть страницу голоса" });
    await page.goto((await listen.getAttribute("href"))!);
    await snap(page, "2-listen");
  });

  test("книга и оплата", async ({ page }) => {
    await page.setViewportSize(PHONE);
    await page.goto(`/book/${FIXTURE_FAMILY.access_token}`);
    await snap(page, "3-book");
    await page.goto(`/checkout/${FIXTURE_FAMILY.access_token}`);
    await snap(page, "4-checkout");
  });
});
