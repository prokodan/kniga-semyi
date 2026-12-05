// #587 «Киоск на v2» (чат N4) + часть #710: киоск АКНЦ и кабинет центра «как в проде» — сайт БЕЗ флагов (FLAGS_ON=none).
// 1. Переключатель «Киоск на v2» не задан → окружение его выключает: семья киоска без labs, голосовое согласие,
//    интервью v1, кабинет центра — прежняя витрина (глава = рассказ, «Глава RU · KR»).
// 2. Переключатель включён в /admin/families → новая семья киоска получает labs = KIOSK_LABS (lib/flags/kiosk.ts):
//    согласие галочкой, интервью по костяку — проходит первый вопрос. U5: кабинет центра на книжном модуле — только с
//    book_nav у семьи. #792: KIOSK_LABS его дают — новая семья сразу «книга 2.0»; сняли флаг кнопкой в /admin/families —
//    прежняя витрина, вернули — снова книга 2.0.
// Переключатель общий на сайт, поэтому тесты идут по порядку в одном файле и в конце возвращают «Как в окружении».
// Запуск: E2E_MODE=prod npm run e2e (job e2e-prod). Имя *.prod.spec.ts — только проект prod.
import { expect, test, type Browser, type Page } from "@playwright/test";
import { DEMO_KIOSK_STORYTELLER } from "@/fixtures/demo/family";
import { kioskLabs } from "@/lib/flags/kiosk";
import { kioskModeLabs } from "@/lib/flags/presets";
import { adminLogin, E2E_ENV, fakeMicrophone, recordWithMic } from "./support";

test.describe.configure({ mode: "serial" });

test.beforeAll(async ({ request }) => {
  // Не тот режим — тест ничего не доказывает: падаем сразу, а не «зелёным по ошибке».
  const health = await (await request.get("/api/health")).json();
  expect(health.flags_on, "сайт должен быть запущен с FLAGS_ON=none (E2E_MODE=prod)").toEqual([]);
});

/** «Киоск на v2» в /admin/families: on / off / env (как в окружении). */
async function setKioskV2(page: Page, value: "Включить" | "Выключить" | "Как в окружении") {
  await adminLogin(page, "/admin");
  await page.goto("/admin/families?source=kiosk");
  const section = page.getByRole("region", { name: "Киоск на v2" });
  await section.getByRole("button", { name: new RegExp(`^(✓ )?${value}`) }).click();
  await expect(page.locator("[data-kiosk-v2]")).toBeVisible();
}

/** Чат P4: режим новых семей киоска — кнопки в том же блоке «Киоск на v2». */
async function setKioskMode(page: Page, value: "v2" | "новая v2" | "Не выбирать") {
  const group = page.getByRole("group", { name: "Режим новых семей киоска" });
  await group.getByRole("button", { name: new RegExp(`^(✓ )?${value}( |$)`) }).click();
  await expect(page.locator("[data-kiosk-mode]")).toBeVisible();
}

async function resetSwitch(browser: Browser) {
  const page = await browser.newPage();
  try {
    await setKioskV2(page, "Как в окружении");
    await setKioskMode(page, "Не выбирать");
  } finally {
    await page.close();
  }
}

test.afterAll(async ({ browser }) => {
  await resetSwitch(browser); // переключатель общий — не оставляем его включённым для других прогонов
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

test("без «Киоск на v2»: семья киоска без labs, голосовое согласие, интервью и кабинет v1", async ({ page }) => {
  const elder = `Ким Вера v1 ${Date.now().toString(36)}`;
  await fakeMicrophone(page);

  await test.step("переключатель — как в окружении: в проде выключен", async () => {
    await setKioskV2(page, "Как в окружении");
    await expect(page.locator("[data-kiosk-v2]")).toHaveAttribute("data-kiosk-v2", "off");
  });

  await test.step("карточка без поля пола, голосовое согласие, галочки согласия нет", async () => {
    await newElder(page, elder);
    await expect(page.getByRole("checkbox", { name: /Рассказчи.* знает/ })).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Дальше — к вопросам" })).toHaveCount(0);
    await page.getByRole("checkbox", { name: /передать записи в архив АКНЦ/ }).check();
    await recordWithMic(page, "Записать согласие", 800);
    await page.getByRole("button", { name: "Сохранить согласие" }).click();
    await expect(page.getByText(/Записано рассказов сегодня: 0/)).toBeVisible({ timeout: 30_000 });
  });

  await test.step("первый вопрос → уточнение, как в проде", async () => {
    await firstQuestion(page);
    await expect(page.getByText(/· уточнение/)).toBeVisible({ timeout: 30_000 });
  });

  await test.step("семья без labs", async () => {
    const row = await adminRow(page, elder);
    await expect(row).toBeVisible();
    await expect(row).toContainText("киоск АКНЦ");
    await expect(row).not.toContainText("labs:");
  });

  await test.step("кабинет центра — прежняя витрина: глава = рассказ, без книги 2.0", async () => {
    await adminLogin(page, "/center");
    await expect(page.locator("[data-v2-totals]")).toHaveCount(0);
    await expect(page.getByText(/^Голосовое согласие: \d+ из \d+/)).toBeVisible();
    await page.goto("/center/families");
    await expect(page.getByText(`Книга семьи · ${elder}`)).toBeVisible();
    await expect(page.locator("[data-v2-family]")).toHaveCount(0);
    await page.goto("/center/archive");
    const article = page.locator("article").filter({ hasText: elder });
    await expect(article).toBeVisible();
    await expect(page.locator("[data-v2-chapter]")).toHaveCount(0);
    await expect(article).toContainText(/глав: \d+/);
    // рассказ новой семьи ждёт ответа на уточнение (глава ещё не готова) — прежнюю витрину видно на примере киоска из seed:demo
    const demo = page.locator("article").filter({ hasText: DEMO_KIOSK_STORYTELLER.name });
    await expect(demo.getByRole("link", { name: "Глава RU · KR" }).first()).toHaveAttribute("href", /^\/chapter\/.+\?token=/);
    await expect(page.getByRole("link", { name: "Рассказ RU · KR" })).toHaveCount(0);
  });
});

test("«Киоск на v2» включён: labs новой семье, согласие галочкой, первый вопрос по костяку, книга 2.0 в кабинете", async ({ page }) => {
  const elder = `Ли Пётр v2 ${Date.now().toString(36)}`;
  await fakeMicrophone(page);

  await test.step("включить в /admin/families", async () => {
    await setKioskV2(page, "Включить");
    await expect(page.getByText("«Киоск на v2»: включён вручную")).toBeVisible();
    await expect(page.locator("[data-kiosk-v2]")).toHaveAttribute("data-kiosk-v2", "on");
    await expect(page.locator("[data-kiosk-labs]")).toHaveText(kioskLabs(true).join(", "));
  });

  await test.step("чат P4: режим новых семей киоска — «новая v2» / «v2» меняют набор labs, «Не выбирать» — как раньше", async () => {
    await expect(page.locator("[data-kiosk-mode]")).toHaveAttribute("data-kiosk-mode", "env");
    await setKioskMode(page, "новая v2");
    await expect(page.getByText("Режим новых семей киоска: «новая v2»")).toBeVisible();
    await expect(page.locator("[data-kiosk-labs]")).toHaveText(kioskModeLabs(true, "v2new").join(", "));
    for (const n of ["long_record", "multi_topic", "!demo_flag"]) await expect(page.locator("[data-kiosk-labs]")).toContainText(n);
    for (const n of ["!long_record", "!multi_topic"]) await expect(page.locator("[data-kiosk-labs]")).not.toContainText(n);
    await setKioskMode(page, "v2");
    await expect(page.locator("[data-kiosk-mode]")).toHaveAttribute("data-kiosk-mode", "v2");
    await expect(page.locator("[data-kiosk-labs]")).toHaveText(kioskModeLabs(true, "v2").join(", "));
    for (const n of ["!long_record", "!multi_topic", "!demo_flag"]) await expect(page.locator("[data-kiosk-labs]")).toContainText(n);
    await setKioskMode(page, "Не выбирать");
    await expect(page.locator("[data-kiosk-mode]")).toHaveAttribute("data-kiosk-mode", "env");
    await expect(page.locator("[data-kiosk-labs]")).toHaveText(kioskLabs(true).join(", "));
  });

  await test.step("карточка с полом рассказчика (#728), согласие галочкой (consent_v2 из labs) + архив", async () => {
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

  await test.step("семья получила labs = KIOSK_LABS", async () => {
    const row = await adminRow(page, elder);
    await expect(row).toContainText(`labs: ${kioskLabs(true).join(", ")}`);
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

  await test.step("#792: book_nav в KIOSK_LABS — новая семья киоска сразу на книжном модуле: книга 2.0", async () => {
    expect(kioskLabs(true)).toContain("book_nav");
    await centerV2();
  });

  await test.step("U5: без book_nav (сняли семье) — кабинет центра как раньше (v1)", async () => {
    const row = await adminRow(page, elder);
    await row.getByRole("button", { name: "✓ book_nav — выключить семье" }).click();
    await expect((await adminRow(page, elder)).getByRole("button", { name: "book_nav — включить семье" })).toBeVisible();
    await adminLogin(page, "/center/families");
    const card = page.getByRole("listitem").filter({ hasText: `Книга семьи · ${elder}` });
    await expect(card).toContainText("✓ согласие");
    await expect(card.locator("[data-v2-family]")).toHaveCount(0);
    await page.goto("/center/archive");
    const article = page.locator("article").filter({ hasText: elder });
    await expect(article).toBeVisible();
    await expect(article.locator("[data-v2-chapter]")).toHaveCount(0);
  });

  await test.step("U5: book_nav семье обратно — снова книга 2.0", async () => {
    const row = await adminRow(page, elder);
    await row.getByRole("button", { name: "book_nav — включить семье" }).click();
    await expect((await adminRow(page, elder)).getByRole("button", { name: "✓ book_nav — выключить семье" })).toBeVisible();
    await centerV2();
  });

  await test.step("выключить — следующая семья снова v1", async () => {
    await setKioskV2(page, "Выключить");
    await expect(page.locator("[data-kiosk-v2]")).toHaveAttribute("data-kiosk-v2", "off");
  });
});
