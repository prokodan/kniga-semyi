// #577: согласие галочкой вместо голосового. iPhone 390×844, mock ИИ.
// /start без галочки — «Создать книгу» недоступна с подсказкой; политика открывается в новой вкладке, введённое не
// теряется; с галочкой — книга создана, первая запись принимается без голосового согласия. Семья без согласия (создана
// не через /start) — запасной экран перед страницей семьи и записью. Снимки — e2e-screens/consent/ (артефакт CI).
// Имя *.family.spec.ts — проекты iphone (WebKit) и pixel (Chromium).
import { expect, test, type Page } from "@playwright/test";
import { agreeConsent, audioFile, startFormReady, SAVED_WAIT, SAVED, startFirstStory } from "./support";

const SIZE = { width: 390, height: 844 } as const;
const CHECKBOX = /знает, что (его|её|его \(её\)) рассказ записывается/;

async function shot(page: Page, name: string) {
  await page.screenshot({ path: `e2e-screens/consent/${test.info().project.name}-${name}.jpg`, type: "jpeg", quality: 60, fullPage: true });
}

/** Первая запись: короткий ответ файлом → «Спасибо! Рассказ сохранён.» (сервер принял запись — согласие есть). */
async function firstAnswer(page: Page) {
  await page.waitForURL(/\/record\//);
  const h1 = page.getByRole("heading", { level: 1 });
  await expect(h1).toBeVisible({ timeout: 30_000 });
  await page.locator('input[type="file"]').setInputFiles(audioFile("otvet.wav", 6));
  await page.getByRole("button", { name: "Отправить рассказ" }).click();
  await expect(page.getByText(SAVED)).toBeVisible(SAVED_WAIT);
}

test("/start: без галочки нельзя, политика поверх формы, с галочкой — книга и запись без голосового согласия", async ({ page }) => {
  await page.setViewportSize(SIZE);
  await page.goto("/start?country=KZ");
  await startFormReady(page); // #819: набранное до гидрации форма теперь сохраняет; здесь проверяем согласие, а не скорость JS
  const name = `Книга семьи E2E согласие ${Date.now().toString(36)}`;
  await page.getByLabel("Как назовём книгу?").fill(name);
  await page.getByLabel("Имя, как зовут в семье").fill("Бабушка Вера");

  const create = page.getByRole("button", { name: "Создать книгу" });
  const box = page.getByRole("checkbox", { name: CHECKBOX });
  await expect(box).not.toBeChecked();
  await expect(create).toBeDisabled();
  await expect(page.getByText("Поставьте галочку согласия — тогда можно будет создать книгу.")).toBeVisible();
  await expect(page.getByText(/Создавая книгу, вы соглашаетесь с/)).toBeVisible();
  // кнопки и галочка ≥ 48 px
  for (const b of [create, page.locator("label", { hasText: CHECKBOX })]) expect((await b.boundingBox())!.height).toBeGreaterThanOrEqual(47.5);
  await shot(page, "01-start-no-consent");

  await test.step("политика — в новой вкладке, версия и дата внизу, «Назад» закрывает", async () => {
    const [doc] = await Promise.all([page.waitForEvent("popup"), page.getByRole("link", { name: "Политикой конфиденциальности" }).click()]);
    await doc.setViewportSize(SIZE);
    await expect(doc).toHaveURL(/\/legal\/privacy\?from=%2Fstart%3Fcountry%3DKZ$/);
    await expect(doc.getByRole("heading", { level: 1, name: /Политика конфиденциальности/ })).toBeVisible();
    await expect(doc.getByTestId("legal-version")).toHaveText(/^Версия 1\.0 от \d{2}\.\d{2}\.\d{4}$/);
    await expect(doc.getByText("не используются для обучения моделей ИИ", { exact: false })).toBeVisible();
    expect((await doc.getByRole("button", { name: "← Назад" }).first().boundingBox())!.height).toBeGreaterThanOrEqual(47.5);
    await shot(doc, "02-privacy");
    await doc.getByRole("button", { name: "← Назад" }).first().click();
    await expect.poll(() => doc.isClosed()).toBe(true);
  });

  // введённое на /start не потерялось
  await expect(page.getByLabel("Как назовём книгу?")).toHaveValue(name);
  await expect(page.getByLabel("Имя, как зовут в семье")).toHaveValue("Бабушка Вера");

  await agreeConsent(page);
  await expect(create).toBeEnabled();
  await expect(page.getByText("Поставьте галочку согласия")).toHaveCount(0);
  await shot(page, "03-start-consent");
  await create.click();
  await expect(page.getByRole("heading", { name: "Книга создана ✓" })).toBeVisible();

  // голосового согласия нет — сразу запись; в подвале — политика
  await expect(page.getByRole("link", { name: "Начать: согласие на запись" })).toHaveCount(0);
  await expect(page.locator("footer").getByRole("link", { name: "Политика конфиденциальности" })).toBeVisible();
  await shot(page, "04-f-new");
  await startFirstStory(page);
  await firstAnswer(page);
});

test("семья без согласия (не через /start): запасной экран перед страницей семьи и записью", async ({ page }) => {
  await page.setViewportSize(SIZE);
  // как админка / кабинет АКНЦ / семья до флага: книга без согласия
  const res = await page.request.post("/api/families", { multipart: { region: "KZ", name: `Книга семьи E2E без согласия ${Date.now().toString(36)}`, storytellerName: "Дедушка Иван" } });
  expect(res.status()).toBe(201);
  const { token, storytellerId } = (await res.json()) as { token: string; storytellerId: string };

  // сервер не принимает запись без согласия
  const up = await (await page.request.post("/api/upload-url", { data: { token, storytellerId, kind: "story", mime: "audio/wav" } })).json();
  const early = await page.request.post("/api/stories", { data: { token, storytellerId, path: up.path, questionId: "roots-01", block: "roots", durationSec: 6 } });
  expect(early.status()).toBe(409);

  await page.goto(`/f/${token}`);
  await page.waitForURL(new RegExp(`/consent/${token}$`));
  await expect(page.getByRole("heading", { name: "Перед первым рассказом" })).toBeVisible();
  // #951 (чат Т1): согласие — первый экран и на /record: приветствие рассказчика после него, а не раньше
  await page.goto(`/record/${token}`);
  await page.waitForURL(new RegExp(`/consent/${token}\\?next=record$`));

  const go = page.getByRole("button", { name: "Продолжить к записи" });
  await expect(go).toBeDisabled();
  await expect(page.getByText("Поставьте галочку согласия — тогда можно будет продолжить.")).toBeVisible();
  expect((await go.boundingBox())!.height).toBeGreaterThanOrEqual(47.5);
  await expect(page.locator("footer").getByRole("link", { name: "Политика конфиденциальности" })).toBeVisible();
  await shot(page, "05-screen");
  await page.getByRole("checkbox", { name: CHECKBOX }).check();
  await go.click();
  // #951: после согласия — приветствие рассказчика, «К первому вопросу» → запись
  await page.getByRole("button", { name: "К первому вопросу" }).click();
  await firstAnswer(page);

  // дальше страница семьи открывается без экрана согласия
  await page.goto(`/f/${token}`);
  await expect(page).toHaveURL(new RegExp(`/f/${token}$`));
  await expect(page.getByTestId("continue-record")).toHaveText("Продолжить запись"); // чат 2C-7: хаб книги
});

test("/legal/consent: короткий текст, версия и «Назад» на страницу, откуда пришли", async ({ page }) => {
  await page.setViewportSize(SIZE);
  await page.goto("/start?country=KZ");
  await page.goto("/legal/consent?from=%2Fstart");
  await expect(page.getByRole("heading", { level: 1, name: "Согласие на обработку персональных данных" })).toBeVisible();
  await expect(page.getByTestId("legal-version")).toHaveText(/^Версия 1\.0 от/);
  await expect(page.locator("main").getByRole("link", { name: "Политике конфиденциальности" })).toHaveAttribute("href", "/legal/privacy");
  await shot(page, "06-consent-doc");
  await page.getByRole("button", { name: "← Назад" }).first().click();
  await page.waitForURL(/\/start\?country=KZ$/);
  // неизвестный документ — 404
  expect((await page.request.get("/legal/unknown")).status()).toBe(404);
});
