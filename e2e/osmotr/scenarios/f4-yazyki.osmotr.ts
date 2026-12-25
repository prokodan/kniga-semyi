// Ф4: снимки главной «было — стало» (блок «Языки»). Ветка только для запуска стенда, в main не сливается.
import { expect, osmotr } from "../stand";

osmotr("Главная: блок языков", { role: "гость", places: ["mock"] }, async ({ page, osm }) => {
  const base = page.viewportSize()!;
  await page.emulateMedia({ reducedMotion: "reduce" });
  await osm.step("Главная, первый экран", async () => {
    await page.goto("/");
    await expect(page.getByTestId("home-v3")).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
  });
  const toBlock = async () => {
    await page.locator("section#langs").evaluate((el) => window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY, behavior: "instant" }));
    await expect(page.locator("section#langs h2")).toBeInViewport();
  };
  // весь блок целиком: окно по его высоте
  await osm.step("Блок языков целиком", async () => {
    const h = await page.locator("section#langs").evaluate((el) => Math.ceil(el.getBoundingClientRect().height));
    await page.setViewportSize({ width: base.width, height: Math.max(400, h) });
    await toBlock();
    osm.note(`высота блока ${h} px при ширине ${base.width}`);
  });
  await page.setViewportSize(base);
  await osm.step("Блок языков на экране", toBlock);
  if (base.width < 500) {
    await page.setViewportSize({ width: 360, height: 640 });
    await osm.step("Блок языков на 360 px", async () => {
      await toBlock();
      const h = await page.locator("section#langs").evaluate((el) => Math.ceil(el.getBoundingClientRect().height));
      osm.note(`высота блока ${h} px при ширине 360`);
    });
    await page.setViewportSize(base);
  }
  await osm.step("Цены", async () => {
    await page.goto("/pricing");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });
});
