// #851 п. 3 (чат V; флаг touch_name_guard вместе с multi_topic — в e2e FLAGS_ON не задан → включены): живой поток записи.
// После ответа на вопрос агент задаёт уточнение — плашка перед ним «Записали.» (не «Спасибо! Рассказ сохранён.»), плашка не
// перекрывает текст. З1 (решение Данила 20.12): связки «Это уточнение к вопросу «<вопрос>».» над уточнением больше нет —
// только цитата рассказчика (углубление) или ничего; плашка — поверх экрана и исчезает сама через 2,5 с. Ответ на уточнение →
// новый вопрос — полная плашка «Спасибо! Дополнение сохранено.». iPhone 390×844, mock ИИ. Снимки — e2e-screens/followup-line/.
import { expect, test, type Page } from "@playwright/test";
import { agreeConsent, audioFile, continueAfterChapter, startFormReady, startFirstStory } from "./support";

const SIZE = { width: 390, height: 844 } as const;

async function shot(page: Page, name: string) {
  await page.screenshot({ path: `e2e-screens/followup-line/${test.info().project.name}-${name}.jpg`, type: "jpeg", quality: 60, fullPage: true });
}

test("уточнение: «Записали.» вместо «Спасибо! Рассказ сохранён.», без служебной связки, плашка исчезает сама", async ({ page }) => {
  await page.setViewportSize(SIZE);
  await page.goto("/start?country=KZ");
  await startFormReady(page);
  await page.getByLabel("Как назовём книгу?").fill(`Книга семьи E2E уточнение ${Date.now().toString(36)}`);
  await page.getByLabel("Имя, как зовут в семье").fill("Дедушка Николай");
  await agreeConsent(page);
  await page.getByRole("button", { name: "Создать книгу" }).click();
  await expect(page.getByRole("heading", { name: "Книга создана ✓" })).toBeVisible();
  await startFirstStory(page);
  await page.waitForURL(/\/record\//);

  const h1 = page.getByRole("heading", { level: 1 });
  await expect(h1).toBeVisible({ timeout: 30_000 });
  expect((await h1.textContent())?.trim(), "вопрос на экране").toBeTruthy();

  await test.step("ответ → уточнение: плашка «Записали.», без связки «Это уточнение к вопросу «…».»", async () => {
    await page.locator('input[type="file"]').setInputFiles(audioFile("otvet.wav", 1));
    await page.getByRole("button", { name: "Отправить рассказ" }).click();
    const saved = page.getByText("Записали.", { exact: true });
    await expect(saved).toBeVisible({ timeout: 60_000 });
    await expect(page.getByText(/· уточнение/)).toBeVisible();
    await expect(page.getByText("Спасибо! Рассказ сохранён.")).toHaveCount(0);
    await expect(page.getByText(/Это уточнение к вопросу/)).toHaveCount(0); // З1 (#4)
    await expect(page.getByText("Продолжим с того места", { exact: false })).toHaveCount(0);
    // плашка не перекрывает текст уточнения: она выше, без пересечения
    const a = (await saved.boundingBox())!;
    const b = (await h1.boundingBox())!;
    expect(a.y + a.height).toBeLessThanOrEqual(b.y);
    await shot(page, "01-followup");
    await expect(saved).toBeHidden({ timeout: 6_000 }); // З1 (#2): 2,5 с + запас
  });

  await test.step("ответ на уточнение → новый вопрос: полная плашка", async () => {
    await page.locator('input[type="file"]').setInputFiles(audioFile("utochnenie.wav", 8));
    await page.getByRole("button", { name: "Отправить рассказ" }).click();
    await expect(page.getByText(/^(Спасибо! Дополнение сохранено\.|Записали\.)$/)).toBeVisible({ timeout: 60_000 });
    await continueAfterChapter(page);
    await expect(page.getByText(/· уточнение/)).toBeHidden({ timeout: 60_000 });
    await expect(page.getByText(/Это уточнение к вопросу/)).toHaveCount(0);
    await shot(page, "02-next");
  });
});
