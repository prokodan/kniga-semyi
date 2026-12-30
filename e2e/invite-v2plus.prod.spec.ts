// Чат 2A (07.12): «v2+ как в проде» — семья по ссылке команды /start?invite=… и семья обычного /start на сайте «как в
// проде» (FLAGS_ON=none). Было (чат D3): «Режим семьи по приглашению» в /admin/families (app_settings, invite_mode).
// Чат 2C-7: снимков labs нет — обе семьи без labs, у обеих включены флаги «всем по умолчанию» (языки).
// Запуск: E2E_MODE=prod npm run e2e (job e2e-prod). Имя *.prod.spec.ts — только проект prod.
import { expect, test, type Locator, type Page } from "@playwright/test";
import { E2E_ENV, alwaysOnFlags } from "./env";
import { adminLogin, agreeConsent, familyIdByName } from "./support";

test.beforeAll(async ({ request }) => {
  // Не тот режим — тест ничего не доказывает: «как в проде» = окружением включены ровно флаги «всем по умолчанию».
  const health = await (await request.get("/api/health")).json();
  expect(health.flags_on, "сайт должен быть запущен с FLAGS_ON=none (E2E_MODE=prod)").toEqual(alwaysOnFlags());
});

/** Семья по приглашению команды: форма v2 и в проде. */
async function createInvited(page: Page, book: string) {
  await page.goto(`/start?invite=${E2E_ENV.TEAM_INVITE_SECRET}`);
  await expect(page.getByText("По приглашению команды")).toBeVisible();
  await page.getByLabel("Имя, как зовут в семье").fill("Дедушка Виктор");
  await page.getByLabel("Как назовём книгу?").fill(book);
  await agreeConsent(page);
  await page.getByRole("button", { name: "Создать книгу" }).click();
  await expect(page.getByRole("heading", { name: "Книга создана ✓" })).toBeVisible();
}

/** Карточка семьи в /admin/families: labs и действующие флаги. А1е: по id — имени в админке нет (псевдоним). */
async function adminRow(page: Page, book: string): Promise<Locator> {
  const id = await familyIdByName(book);
  await adminLogin(page, "/admin");
  await page.goto("/admin/families?source=family");
  const row = page.locator(`li[data-family="${id}"]`);
  await expect(row).toBeVisible();
  return row;
}

async function flagsOn(row: Locator): Promise<string[]> {
  return ((await row.getAttribute("data-flags-on")) ?? "").split(" ").filter(Boolean);
}

const uniq = () => Date.now().toString(36);

test("семья по приглашению — без labs (чат 2C-7), выбора режима в админке нет", async ({ page }) => {
  const book = `Книга семьи E2E приглашение v2+ ${uniq()}`;
  await createInvited(page, book);
  const row = await adminRow(page, book);
  await expect(page.getByRole("region", { name: "Режим семьи по приглашению" })).toHaveCount(0);
  await expect(row).not.toContainText("Свои настройки функций:");
  expect((await flagsOn(row)).sort()).toEqual(alwaysOnFlags().sort());
});

test("семья обычного /start прода — без labs, флаги «всем по умолчанию» включены", async ({ page }) => {
  const plain = `Книга семьи E2E без приглашения ${uniq()}`;
  const res = await page.request.post("/api/families", { multipart: { name: plain, storytellerName: "Бабушка Анна" } });
  expect(res.status()).toBe(201);
  const row = await adminRow(page, plain);
  await expect(row).not.toContainText("Свои настройки функций:");
  expect((await flagsOn(row)).sort()).toEqual(alwaysOnFlags().sort());
});
