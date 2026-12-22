// Л3 (#1185): тест семей АКНЦ 13.12. iPhone 390×844, mock ИИ, все флаги (accounts_v1, payments_v2, test_banner).
// 1) Кабинет центра → ссылка-приглашение /start?center=akcc → книга (корё-сарам, RU | KR) → баннер «Тестовый запуск» →
//    код АКНЦ −15 % подставлен в «Тариф и покупки» → первый ответ записан → в кабинете центра книг по ссылке стало больше.
// 2) «Сообщить о проблеме» на книге: строка в feedback (видна в админке «Операции») и событие (feedback_sent).
// Без имён семей и текстов рассказов в отчёте; книги — новые, с меткой E2E.
import { expect, test, type Page } from "@playwright/test";
import { adminLogin, agreeConsent, audioFile, centerLogin, SAVED, SAVED_WAIT, startFirstStory, startFormReady } from "./support";

const SIZE = { width: 390, height: 844 } as const;

async function shot(page: Page, name: string) {
  await page.screenshot({ path: `e2e-screens/aknc/${test.info().project.name}-${name}.jpg`, type: "jpeg", quality: 60, fullPage: true });
}

async function orgBooksCount(page: Page): Promise<number> {
  await centerLogin(page, "/center");
  const count = page.getByTestId("center-invite-count");
  await expect(count).toHaveText(/Книг создано по ссылке: \d+/);
  return Number(/Книг создано по ссылке: (\d+)/.exec((await count.textContent()) ?? "")?.[1] ?? "-1");
}

test("ссылка центра АКНЦ: книга в центре, RU | KR, баннер, код −15 %, первый ответ записан", async ({ page }) => {
  await page.setViewportSize(SIZE);

  // кабинет центра: одна ссылка для семей и счётчик (только число)
  const before = await orgBooksCount(page);
  await expect(page.getByTestId("center-invite-url")).toHaveText(/\/start\?center=akcc$/);
  await shot(page, "01-center-invite");

  await page.goto("/start?country=KZ&center=akcc");
  await startFormReady(page);
  await expect(page.getByTestId("org-invite")).toBeVisible();
  await expect(page.getByText("Книга семьи · 우리 이야기")).toBeVisible();
  await expect(page.getByTestId("start-summary")).toHaveText("Рассказ: по-русски, иногда на корё мар · Книга: русский и корейский");
  await expect(page.locator('input[name="org"]')).toHaveValue("akcc");
  await page.getByLabel("Как назовём книгу?").fill(`Книга семьи E2E АКНЦ ${Date.now().toString(36)}`);
  await page.getByLabel("Имя, как зовут в семье").fill("Бабушка Ли");
  await agreeConsent(page);
  await shot(page, "02-start-aknc");
  await page.getByRole("button", { name: "Создать книгу" }).click();
  await expect(page.getByRole("heading", { name: "Книга создана ✓" })).toBeVisible();
  const token = decodeURIComponent(/^\/f\/([^/?#]+)/.exec(new URL(page.url()).pathname)![1]!);

  // первый экран тестовой семьи: баннер и кнопка обратной связи
  await expect(page.getByTestId("test-banner")).toContainText("Тестовый запуск: оплата демо, деньги не списываются");
  await expect(page.getByTestId("feedback-open")).toBeVisible();
  expect((await page.getByTestId("feedback-open").boundingBox())!.height).toBeGreaterThanOrEqual(47.5);
  await shot(page, "03-book-banner");

  // «Тариф и покупки» → оплата: код АКНЦ уже в поле и принят
  await page.goto(`/checkout/${token}/plan`);
  await expect(page.getByTestId("org-code-note")).toContainText("−15 %");
  await page.goto(`/checkout/${token}`);
  await expect(page.locator("#community-code")).toHaveValue("АКНЦ");
  await expect(page.getByText("Код АКНЦ подставлен: −15 %")).toBeVisible();
  await shot(page, "04-checkout-code");

  // первый ответ
  await page.goto(`/f/${token}`);
  await startFirstStory(page);
  await page.waitForURL(/\/record\//);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible({ timeout: 30_000 });
  await page.locator('input[type="file"]').setInputFiles(audioFile("otvet.wav", 6));
  await page.getByRole("button", { name: "Отправить рассказ" }).click();
  await expect(page.getByText(SAVED)).toBeVisible(SAVED_WAIT);
  await expect(page.getByTestId("feedback-open")).toBeVisible(); // и на записи

  // в кабинете центра книга посчитана (параллельные прогоны могут добавить ещё — поэтому «не меньше»)
  expect(await orgBooksCount(page)).toBeGreaterThanOrEqual(before + 1);
});

test("«Сообщить о проблеме»: строка в feedback (админка «Операции») и событие, без текста в боте", async ({ page }) => {
  await page.setViewportSize(SIZE);
  const res = await page.request.post("/api/families", {
    multipart: { region: "KZ", name: `Книга семьи E2E отзыв ${Date.now().toString(36)}`, storytellerName: "Дедушка Пак", consent: "1" },
  });
  expect(res.status()).toBe(201);
  const { token, familyId } = (await res.json()) as { token: string; familyId: string };
  const short = familyId.slice(0, 8).toLowerCase();

  await page.goto(`/f/${token}`);
  await page.getByTestId("feedback-open").click();
  await expect(page.getByTestId("feedback-form")).toBeVisible();
  await page.getByRole("radio", { name: "Не открывается или зависает" }).check();
  const note = `e2e-проверка ${Date.now().toString(36)}`;
  await page.getByTestId("feedback-message").fill(note);
  await shot(page, "05-feedback-form");
  const [answer] = await Promise.all([page.waitForResponse((r) => r.url().endsWith("/api/feedback")), page.getByTestId("feedback-send").click()]);
  expect(answer.status()).toBe(201);
  expect(await answer.json()).toMatchObject({ ok: true, saved: true, event: true });
  await expect(page.getByTestId("feedback-done")).toBeVisible();

  // без ссылки семьи и без участия — отказ
  const anon = await page.request.post("/api/feedback", { data: { page: "book", kind: "open" } });
  expect(anon.status()).toBe(403);

  await adminLogin(page, "/admin/feedback");
  await page.goto("/admin/feedback"); // после входа по PIN админка остаётся на пульте
  const row = page.getByTestId("feedback-row").filter({ hasText: note });
  await expect(row).toBeVisible();
  await expect(row).toContainText(short);
  await expect(row).toContainText("страница книги");
  await expect(row).toContainText("не открывается или зависает");
  await shot(page, "06-admin-feedback");
});
