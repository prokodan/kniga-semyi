// #587 «Киоск на v2» → чат 2A (07.12): киоск АКНЦ и кабинет центра «v2+ как в проде» — сайт «как в проде» (FLAGS_ON=none).
// Было: переключатель «Киоск на v2» и режим новых семей киоска в /admin/families (app_settings kiosk_v2 / kiosk_v2_mode);
// без него — семья киоска v1. Теперь переключателей нет: новая семья киоска всегда получает снимок «новой v2+» киоска
// (newFamilyLabs("kiosk") — KIOSK_LABS + флаги v2+, без казахского, смены языков и «Сказки 2.0»): пол рассказчика на
// карточке, согласие галочкой, интервью по костяку, кабинет центра на книжном модуле. U5: выключили book_nav семье
// («!book_nav» — исключение) — прежняя витрина; сняли запрет — снова книга 2.0.
// Запуск: E2E_MODE=prod npm run e2e (job e2e-prod). Имя *.prod.spec.ts — только проект prod.
import { expect, test, type Page } from "@playwright/test";
import { newFamilyLabs } from "@/lib/flags/presets";
import { alwaysOnFlags } from "./env";
import { adminLogin, E2E_ENV, fakeMicrophone, recordWithMic } from "./support";

test.describe.configure({ mode: "serial" });

test.beforeAll(async ({ request }) => {
  // Не тот режим — тест ничего не доказывает: «как в проде» после 2A = окружением включены ровно флаги v2+.
  const health = await (await request.get("/api/health")).json();
  expect(health.flags_on, "сайт должен быть запущен с FLAGS_ON=none (E2E_MODE=prod)").toEqual(alwaysOnFlags());
});

/** PIN → «+ Новый старейшина» → карточка → /kiosk/session/<id>. gender — #728: поле есть только у v2. */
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

/** Строка семьи в /admin/families (киоск): labs там же, где их видит команда. */
async function adminRow(page: Page, elder: string) {
  await adminLogin(page, "/admin");
  await page.goto("/admin/families?source=kiosk");
  return page.locator("li[data-family]").filter({ hasText: `Книга семьи · ${elder}` });
}

test("киоск — всегда v2+: снимок labs, пол на карточке, согласие галочкой, первый вопрос по костяку, книга 2.0 в кабинете", async ({ page }) => {
  const elder = `Ли Пётр v2+ ${Date.now().toString(36)}`;
  await fakeMicrophone(page);

  await test.step("/admin/families: переключателей киоска нет, флаги новой семьи киоска — снимок v2+", async () => {
    await adminLogin(page, "/admin");
    await page.goto("/admin/families?source=kiosk");
    await expect(page.getByRole("region", { name: "Киоск на v2" })).toHaveCount(0);
    await expect(page.getByRole("group", { name: "Режим новых семей киоска" })).toHaveCount(0);
    await expect(page.locator("[data-kiosk-labs]")).toHaveText(newFamilyLabs("kiosk").join(", "));
    for (const n of ["!lang_kk", "!tales_v2", "record_loop", "multi_topic"]) await expect(page.locator("[data-kiosk-labs]")).toContainText(n);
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

  await test.step("семья получила labs = снимок v2+ киоска; версия — «v2+»", async () => {
    const row = await adminRow(page, elder);
    await expect(row).toContainText(`labs: ${newFamilyLabs("kiosk").join(", ")}`);
    await expect(row.locator("[data-version]")).toHaveAttribute("data-version", "v2plus");
  });

  const centerV2 = async () => {
    await adminLogin(page, "/center");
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

  await test.step("#792: book_nav в снимке v2+ киоска — новая семья киоска сразу на книжном модуле: книга 2.0", async () => {
    expect(newFamilyLabs("kiosk")).toContain("book_nav");
    await centerV2();
  });

  await test.step("U5: без book_nav (выключили семье — «!book_nav», исключение) — кабинет центра как раньше (v1)", async () => {
    const row = await adminRow(page, elder);
    await row.getByRole("button", { name: "✓ book_nav — выключить семье" }).click();
    const after = await adminRow(page, elder);
    await expect(after.getByRole("button", { name: "⊘ book_nav — выключен семье, снять запрет" })).toBeVisible();
    await expect(after.locator("[data-version]")).toContainText("исключение: book_nav");
    await adminLogin(page, "/center/families");
    const card = page.getByRole("listitem").filter({ hasText: `Книга семьи · ${elder}` });
    await expect(card).toContainText("✓ согласие");
    await expect(card.locator("[data-v2-family]")).toHaveCount(0);
    await page.goto("/center/archive");
    const article = page.locator("article").filter({ hasText: elder });
    await expect(article).toBeVisible();
    await expect(article.locator("[data-v2-chapter]")).toHaveCount(0);
  });

  await test.step("U5: запрет снят — снова v2+ и книга 2.0", async () => {
    const row = await adminRow(page, elder);
    await row.getByRole("button", { name: "⊘ book_nav — выключен семье, снять запрет" }).click();
    await expect((await adminRow(page, elder)).getByRole("button", { name: "✓ book_nav — выключить семье" })).toBeVisible();
    await centerV2();
  });
});
