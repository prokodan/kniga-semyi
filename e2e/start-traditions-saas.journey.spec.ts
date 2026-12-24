// А5: традиции на /start (start_v3, второй сайт e2e). Язык рассказа и традиции — разные выборы: рассказ по-турецки или страна
// Турция — строка «Семья из Турции? Добавьте традиции», рассказ по-украински — такая же строка про украинские; сами по себе
// традиции не включаются. Снимки телефона и планшета — e2e-screens/start-traditions/.
import { expect, test, type Page } from "@playwright/test";

const SIZES = [
  { name: "390", width: 390, height: 844 },
  { name: "820", width: 820, height: 1180 },
] as const;

const SHOTS = process.env.A5_SHOTS ?? "before";

async function shot(page: Page, name: string) {
  await page.screenshot({ path: `e2e-screens/start-traditions/a5-${SHOTS}-${name}.jpg`, type: "jpeg", quality: 70, fullPage: false });
}

test("А5: традиции предлагаем по языку рассказа и стране, но не включаем сами", async ({ page }) => {
  const h = (await (await page.request.get("/api/health")).json()) as { flags_on?: string[] };
  test.skip(!(h.flags_on?.includes("start_v3") && h.flags_on.includes("design_v3")), "start_v3 выключен на этом сайте — путь гоняет второй сайт");
  for (const s of SIZES) {
    await page.setViewportSize(s);
    for (const [name, url] of [["tr-country", "/start?country=TR"], ["tr-story", "/start?country=KZ&spoken=tr"], ["uk-story", "/start?country=KZ&spoken=uk"]] as const) {
      await page.goto(url);
      const card = page.getByTestId("start-card");
      await expect(card).toBeVisible();
      await card.scrollIntoViewIfNeeded();
      await shot(page, `${name}-${s.name}`);
    }
    await page.goto("/start?country=TR");
    await page.getByTestId("start-row-packs-change").click();
    await expect(page.getByTestId("sheet-packs")).toHaveAttribute("data-open", "true");
    await page.waitForTimeout(400); // лист выезжает
    await shot(page, `sheet-${s.name}`);
  }
});
