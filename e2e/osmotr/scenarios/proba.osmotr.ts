// Б1 (#1877): пробный сценарий стенда и образец для новых. Короткий путь семьи: главная → книга → один рассказ → глава →
// демо-оплата → PDF. Только на моках: на staging-live он бы тратил деньги.
import { continueAfterChapter, openFirstSection, reloadUntil, SAVED_ANY, SAVED_WAIT, startFirstStory } from "../../support";
import { expect, osmotr } from "../stand";

osmotr("Путь семьи: главная, рассказ, глава, оплата, PDF", { role: "семья", places: ["mock"] }, async ({ page, osm }) => {
  await osm.step("Открыть главную", async () => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("link", { name: "Создать книгу семьи" })).toBeVisible();
  });

  const { token } = await osm.step("Создать книгу", () => osm.start({ what: "проба" }));

  await osm.step("Открыть первый вопрос", async () => {
    await startFirstStory(page);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible({ timeout: 60_000 });
  });

  await osm.step("Отправить рассказ", async () => {
    await page.locator('input[type="file"]').setInputFiles(osm.voice(8));
    await page.getByRole("button", { name: "Отправить рассказ" }).click();
    await expect(page.getByText(SAVED_ANY)).toBeVisible(SAVED_WAIT);
  });

  await osm.step("Дождаться следующего вопроса", async () => {
    await continueAfterChapter(page);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  await osm.step("Открыть раздел с рассказом", async () => {
    await page.goto(`/f/${token}`);
    await openFirstSection(page);
  });

  await osm.step("Прочитать рассказ, рядом QR голоса", async () => {
    const story = page.locator('main a[href^="/chapter/"]').first();
    await reloadUntil(page, () => expect(story).toContainText("читать →", { timeout: 2000 }), 90_000);
    await story.click();
    await expect(page.getByText("Наведите камеру — и услышите голос")).toBeVisible();
  });

  await osm.step("Выбрать тариф", async () => {
    await page.goto(`/checkout/${token}`);
    await expect(page.getByText("Итого", { exact: true })).toBeVisible();
  });

  await osm.step("Оплатить (демо)", async () => {
    await page.getByRole("button", { name: "Оплатить (демо)" }).click();
    await page.waitForURL(/\/extras\/[^?]+\?paid=1/);
    await expect(page.getByRole("heading", { level: 1, name: "Дополнения" })).toBeVisible();
  });

  await osm.step("Собрать и открыть PDF", async () => {
    await page.goto(`/book/${token}`);
    const open = page.getByRole("link", { name: "Открыть книгу (PDF)" });
    await expect(async () => {
      const build = page.getByRole("button", { name: /^Собрать/ });
      if (!(await open.isVisible()) && (await build.isEnabled({ timeout: 1000 }).catch(() => false))) await build.click();
      await expect(open).toBeVisible({ timeout: 20_000 });
    }).toPass({ timeout: 120_000 });
    await osm.pdf((await open.getAttribute("href"))!);
  });
});
