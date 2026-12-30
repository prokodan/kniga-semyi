// #415 / #414 п. 1–2 (в e2e все флаги включены): на /start — «Укажите пол рассказчика»; на странице семьи фото
// рассказчика нажимается (тот же выбор фото, что на древе), и фото с древа видно на странице семьи.
import { expect, test, type Page } from "@playwright/test";
import { agreeConsent, openStartMore } from "./support";

/** JPEG 640 × 480 из canvas браузера (как в tree-screens) */
async function testPhoto(page: Page): Promise<Buffer> {
  const b64 = await page.evaluate(() => {
    const c = document.createElement("canvas");
    c.width = 640;
    c.height = 480;
    const g = c.getContext("2d")!;
    g.fillStyle = "#b5432f";
    g.fillRect(0, 0, 640, 480);
    return c.toDataURL("image/jpeg", 0.8).split(",")[1]!;
  });
  return Buffer.from(b64, "base64");
}

test("пол рассказчика на /start, фото рассказчика на странице семьи → и на древе", async ({ page }) => {
  const familyName = `Книга семьи Фото ${Date.now().toString(36)}`;
  await page.goto("/start?country=KZ");
  await page.getByLabel("Как назовём книгу?").fill(familyName);
  await page.getByLabel("Имя, как зовут в семье").fill("Сәуле Ахметқызы");
  const woman = page.locator("label", { hasText: "Женщина" });
  await expect(woman).toBeVisible();
  expect((await woman.boundingBox())!.height).toBeGreaterThanOrEqual(47.5); // кнопки ≥ 48 px
  await woman.click();
  await expect(page.locator('input[name="storytellerGender"][value="f"]')).toBeChecked();
  await openStartMore(page); // короткая форма (start_v3 + start_short, стенд осмотра): фото под «Подробнее»
  // #1966: файл с расширением картинки, который не открывается, не принимаем: просим другой
  await page.locator('input[name="photoFile"]').setInputFiles({ name: "babushka.jpg", mimeType: "image/jpeg", buffer: Buffer.from("это не снимок") });
  await expect(page.getByText("Это фото не получилось открыть")).toBeVisible();
  await expect(page.locator('img[src^="blob:"]')).toHaveCount(0);
  await agreeConsent(page);
  await page.getByRole("button", { name: "Создать книгу" }).click();
  await expect(page.getByRole("heading", { name: "Книга создана ✓" })).toBeVisible();
  const token = new URL(page.url()).pathname.split("/").pop()!;

  // заглушка фото нажимается — выбор фото, как на древе (постоянного поля файла на странице нет)
  await expect(page.locator('input[type="file"]')).toHaveCount(0);
  const photo = await testPhoto(page);
  const [chooser] = await Promise.all([page.waitForEvent("filechooser"), page.getByRole("button", { name: "Добавить фото рассказчика" }).click()]);
  await chooser.setFiles({ name: "saule.jpg", mimeType: "image/jpeg", buffer: photo });
  await expect(page.getByRole("img", { name: "Сәуле Ахметқызы" })).toBeVisible({ timeout: 15_000 });
  await expect(page.getByRole("button", { name: "Другое фото рассказчика" })).toBeVisible();

  // то же фото — у рассказчицы на древе
  await page.goto(`/f/${token}/tree`);
  await expect(page.getByRole("button", { name: /Сәуле Ахметқызы/ }).first().locator("img")).toBeVisible();
});
