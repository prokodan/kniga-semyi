// #587 «Киоск на v2» → чат 2A (07.12): киоск АКНЦ и кабинет центра «v2+ как в проде» — сайт «как в проде» (FLAGS_ON=none).
// Было: переключатель «Киоск на v2» и режим новых семей киоска в /admin/families (app_settings kiosk_v2 / kiosk_v2_mode);
// без него — семья киоска v1. Чат 2C-7: флагов v2+ и снимков labs нет — новая семья киоска без labs, казахский, смену
// языков и «Сказку 2.0» закрывает правило по источнику (lib/source-rules.ts); пол рассказчика на карточке, согласие
// галочкой, интервью по костяку, кабинет центра на книжном модуле — у всех.
// Запуск: E2E_MODE=prod npm run e2e (job e2e-prod). Имя *.prod.spec.ts — только проект prod.
import { expect, test, type Page } from "@playwright/test";
import { alwaysOnFlags } from "./env";
import { adminLogin, centerLogin, E2E_ENV, familyIdByName, fakeMicrophone, recordWithMic } from "./support";

test.describe.configure({ mode: "serial" });

test.beforeAll(async ({ request }) => {
  // Не тот режим — тест ничего не доказывает: «как в проде» = окружением включены ровно флаги «всем по умолчанию».
  const health = await (await request.get("/api/health")).json();
  expect(health.flags_on, "сайт должен быть запущен с FLAGS_ON=none (E2E_MODE=prod)").toEqual(alwaysOnFlags());
});

/** PIN → «+ Новый старейшина» → карточка → /kiosk/session/<id>. gender — #728 (поле у всех, чат 2C-7). */
async function newElder(page: Page, elder: string, gender?: "Женщина" | "Мужчина") {
  await page.goto("/kiosk");
  const pin = page.getByLabel("PIN волонтёра");
  if (await pin.isVisible().catch(() => false)) {
    await pin.fill(E2E_ENV.KIOSK_PIN);
    await page.getByRole("button", { name: "Войти" }).click();
  }
  await expect(page.getByRole("heading", { name: "Очередь дня" })).toBeVisible();
  await page.getByRole("link", { name: "+ Новый старейшина" }).click();
  await page.getByLabel("Как зовут старейшину").fill(elder);
  await page.getByLabel("Год рождения").fill("1939");
  await page.getByLabel("Где родились").fill("Уштобе");
  const genderField = page.getByRole("group", { name: "Пол рассказчика" });
  if (gender) {
    await genderField.getByText(gender, { exact: true }).click();
    await expect(genderField.getByRole("radio", { name: new RegExp(gender) })).toBeChecked();
  } else {
    await expect(genderField).toHaveCount(0);
  }
  const newVolunteer = page.getByRole("button", { name: "+ Я новый волонтёр" });
  if (await newVolunteer.isVisible()) await newVolunteer.click();
  await page.getByPlaceholder("Ваше имя").fill("Волонтёр prod");
  await page.getByRole("button", { name: "Дальше — согласие и запись" }).click();
  await page.waitForURL(/\/kiosk\/session\//);
  await expect(page.getByRole("heading", { name: "Согласие на запись" })).toBeVisible();
}

/** Первый вопрос: запись → «Записано рассказов сегодня: 1» → следующий шаг интервью (уточнение или вопрос). */
async function firstQuestion(page: Page) {
  await expect(page.getByRole("button", { name: "Начать запись" })).toBeVisible({ timeout: 30_000 });
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await recordWithMic(page, "Начать запись", 1200);
  await page.getByRole("button", { name: "Сохранить рассказ" }).click();
  await expect(page.getByText(/Записано рассказов сегодня: 1/)).toBeVisible({ timeout: 30_000 });
  await expect(page.getByRole("button", { name: "Начать запись" })).toBeVisible({ timeout: 60_000 });
  await expect(page.getByText("Не получилось получить следующий вопрос")).toHaveCount(0);
}

/** Строка семьи в /admin/families (киоск): labs там же, где их видит команда. А1е: по id — имени в админке нет. */
async function adminRow(page: Page, elder: string) {
  const id = await familyIdByName(`Книга семьи · ${elder}`);
  await adminLogin(page, "/admin");
  await page.goto("/admin/families?source=kiosk");
  return page.locator(`li[data-family="${id}"]`);
}

test("киоск — всегда v2+: без labs, пол на карточке, согласие галочкой, первый вопрос по костяку, книга 2.0 в кабинете", async ({ page }) => {
  const elder = `Ли Пётр v2+ ${Date.now().toString(36)}`;
  await fakeMicrophone(page);

  await test.step("/admin/families: переключателей киоска и режимов нет", async () => {
    await adminLogin(page, "/admin");
    await page.goto("/admin/families?source=kiosk");
    await expect(page.getByRole("region", { name: "Киоск на v2" })).toHaveCount(0);
    await expect(page.getByRole("group", { name: "Режим новых семей киоска" })).toHaveCount(0);
    await expect(page.locator("[data-version], [data-kiosk-labs]")).toHaveCount(0);
  });

  await test.step("карточка с полом рассказчика (#728), согласие галочкой (consent_v2) + архив", async () => {
    await newElder(page, elder, "Мужчина");
    await expect(page.getByRole("button", { name: "Записать согласие" })).toHaveCount(0);
    await page.getByRole("checkbox", { name: /передать записи в архив АКНЦ/ }).check();
    const next = page.getByRole("button", { name: "Дальше — к вопросам" });
    await expect(next).toBeDisabled();
    await page.getByRole("checkbox", { name: /знает, что (его|её|его \(её\)) рассказ записывается/ }).check();
    await next.click();
    await expect(page.getByText(/Записано рассказов сегодня: 0/)).toBeVisible({ timeout: 30_000 });
  });

  await test.step("первый вопрос по костяку пройден", async () => {
    await firstQuestion(page);
  });

  await test.step("очередь дня: согласие галочкой засчитано", async () => {
    await page.getByRole("button", { name: "Завершить" }).click();
    await page.getByRole("link", { name: "Очередь дня" }).click();
    const row = page.getByRole("listitem").filter({ hasText: elder });
    await expect(row).toContainText("✓ согласие");
    await expect(row).toContainText("✓ в архив АКНЦ");
  });

  await test.step("чат 2C-7: семья киоска без labs (языки закрывает правило по источнику, не labs)", async () => {
    const row = await adminRow(page, elder);
    await expect(row).toBeVisible();
    await expect(row).not.toContainText("Свои настройки функций:");
  });

  const centerV2 = async () => {
    await centerLogin(page);
    await expect(page.locator("[data-v2-totals]")).toBeVisible();
    await page.goto("/center/families");
    const card = page.getByRole("listitem").filter({ hasText: `Книга семьи · ${elder}` });
    await expect(card).toContainText("✓ согласие");
    await expect(card.locator("[data-v2-family]")).toContainText("книга 2.0");
    await page.goto("/center/archive");
    const article = page.locator("article").filter({ hasText: elder });
    await expect(article).toContainText("книга 2.0");
    await expect(article.locator("[data-v2-chapter]").first()).toBeVisible();
  };

  await test.step("#792: новая семья киоска сразу на книжном модуле: книга 2.0", async () => {
    await centerV2();
  });
});
