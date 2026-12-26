// Киоск АКНЦ (I13) на планшете: PIN → новый старейшина → согласие + архив → запись → очередь дня.
// На киоске нет «загрузить файл», поэтому микрофон — заглушка MediaRecorder (см. fakeMicrophone).
import { expect, test } from "@playwright/test";
import { E2E_ENV, fakeMicrophone, recordWithMic, kioskCountry } from "./support";

test("киоск: PIN → старейшина → согласие → запись → очередь", async ({ page }) => {
  const elder = `Пак Анна E2E ${Date.now().toString(36)}`;
  await fakeMicrophone(page);

  await test.step("вход волонтёра по PIN", async () => {
    await page.goto("/kiosk");
    await page.getByLabel("PIN волонтёра").fill(E2E_ENV.KIOSK_PIN);
    await page.getByRole("button", { name: "Войти" }).click();
    await expect(page.getByRole("heading", { name: "Очередь дня" })).toBeVisible();
  });

  await test.step("карточка старейшины", async () => {
    await page.getByRole("link", { name: "+ Новый старейшина" }).click();
    await kioskCountry(page);
    await expect(page.getByRole("heading", { name: "Новый старейшина" })).toBeVisible();
    await page.getByLabel("Как зовут старейшину").fill(elder);
    await page.getByLabel("Год рождения").fill("1938");
    await page.getByLabel("Где родились").fill("Ташкент");
    const newVolunteer = page.getByRole("button", { name: "+ Я новый волонтёр" });
    if (await newVolunteer.isVisible()) await newVolunteer.click();
    await page.getByPlaceholder("Ваше имя").fill("Волонтёр E2E");
    await page.getByRole("button", { name: "Дальше — согласие и запись" }).click();
    await page.waitForURL(/\/kiosk\/session\//);
  });

  // #587: в этом прогоне включены все флаги — согласие галочкой (consent_v2), как на /start v2. Чат 2A: так и в проде
  // (e2e/kiosk-v2plus.prod.spec.ts); голосовое согласие киоска v1 — в архиве (тег archive/v1-v2).
  await test.step("согласие галочкой и галочка архива АКНЦ", async () => {
    await expect(page.getByRole("heading", { name: "Согласие на запись" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Записать согласие" })).toHaveCount(0);
    const archive = page.getByRole("checkbox", { name: /передать записи в архив АКНЦ/ });
    await archive.check();
    await expect(archive).toBeChecked();
    const next = page.getByRole("button", { name: "Дальше — к вопросам" });
    await expect(next).toBeDisabled();
    await page.getByRole("checkbox", { name: /знает, что (его|её|его \(её\)) рассказ записывается/ }).check();
    await next.click();
    await expect(page.getByText(/Записано рассказов сегодня: 0/)).toBeVisible({ timeout: 30_000 });
  });

  await test.step("запись рассказа", async () => {
    await expect(page.getByRole("button", { name: "Начать запись" })).toBeVisible({ timeout: 30_000 });
    await recordWithMic(page, "Начать запись", 1200);
    await page.getByRole("button", { name: "Сохранить рассказ" }).click();
    await expect(page.getByText(/Записано рассказов сегодня: 1/)).toBeVisible({ timeout: 30_000 });
    // Короткий ответ → агент киоска просит уточнить (та же логика, что у семьи)
    await expect(page.getByText(/· уточнение/)).toBeVisible({ timeout: 60_000 });
  });

  await test.step("завершить → очередь дня", async () => {
    await page.getByRole("button", { name: "Завершить" }).click();
    await expect(page.getByRole("heading", { name: new RegExp(`Спасибо, ${elder}`) })).toBeVisible();
    await page.getByRole("link", { name: "Очередь дня" }).click();
    const row = page.getByRole("listitem").filter({ hasText: elder });
    await expect(row).toContainText("✓ согласие");
    await expect(row).toContainText("✓ в архив АКНЦ");
    await expect(row).toContainText("рассказов: 1");
    await expect(row).toContainText("волонтёр: Волонтёр E2E");
  });
});

// #2147: рассказ сохранён, следующий вопрос ещё подбирается, а волонтёр уже нажал «Завершить».
// Раньше опоздавший ответ убирал «Спасибо» с кодом для семьи и снова показывал вопрос.
test("киоск: «Завершить» сразу после рассказа — «Спасибо» и код для семьи не пропадают", async ({ page }) => {
  const elder = `Пак Вера E2E ${Date.now().toString(36)}`;
  await fakeMicrophone(page);
  await page.goto("/kiosk");
  await page.getByLabel("PIN волонтёра").fill(E2E_ENV.KIOSK_PIN);
  await page.getByRole("button", { name: "Войти" }).click();
  await page.getByRole("link", { name: "+ Новый старейшина" }).click();
  await kioskCountry(page);
  await page.getByLabel("Как зовут старейшину").fill(elder);
  await page.getByLabel("Год рождения").fill("1938");
  await page.getByLabel("Где родились").fill("Ташкент");
  const newVolunteer = page.getByRole("button", { name: "+ Я новый волонтёр" });
  if (await newVolunteer.isVisible()) await newVolunteer.click();
  await page.getByPlaceholder("Ваше имя").fill("Волонтёр E2E");
  await page.getByRole("button", { name: "Дальше — согласие и запись" }).click();
  await page.waitForURL(/\/kiosk\/session\//);
  await page.getByRole("checkbox", { name: /знает, что (его|её|его \(её\)) рассказ записывается/ }).check();
  await page.getByRole("button", { name: "Дальше — к вопросам" }).click();
  await expect(page.getByRole("button", { name: "Начать запись" })).toBeVisible({ timeout: 30_000 });

  // ответ «какой вопрос следующий» держим, пока не нажмём «Завершить»
  let release = () => {};
  const held = new Promise<void>((ok) => (release = ok));
  await page.route(/\/api\/sessions\/[^/]+\/answer/, async (route) => {
    await held;
    await route.continue();
  });
  await recordWithMic(page, "Начать запись", 1200);
  await page.getByRole("button", { name: "Сохранить рассказ" }).click();
  await expect(page.getByText(/Записано рассказов сегодня: 1/)).toBeVisible({ timeout: 30_000 });
  await page.getByRole("button", { name: "Завершить" }).click();
  const thanks = page.getByRole("heading", { name: new RegExp(`Спасибо, ${elder}`) });
  await expect(thanks).toBeVisible();
  const late = page.waitForResponse((r) => /\/api\/sessions\/[^/]+\/answer/.test(r.url()) && r.ok(), { timeout: 60_000 });
  release();
  await late;
  await page.waitForTimeout(3_000); // опоздавший вопрос успел бы показаться
  await expect(thanks).toBeVisible();
  await expect(page.getByTestId("kiosk-family-qr")).toBeVisible();
});
