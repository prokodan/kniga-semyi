// Чат 2A (07.12): «v2+ как в проде» — семья по ссылке команды /start?invite=… и семья обычного /start на сайте «как в
// проде» (FLAGS_ON=none). Было (чат D3): «Режим семьи по приглашению» в /admin/families (app_settings, invite_mode). Теперь
// режима нет: семья по приглашению всегда получает снимок «новой v2+» (newFamilyLabs("family")), семья без приглашения —
// без labs, но флаги v2+ у неё включены по умолчанию (lib/flags/core.ts). Строка invite_mode не читается.
// Запуск: E2E_MODE=prod npm run e2e (job e2e-prod). Имя *.prod.spec.ts — только проект prod.
import { expect, test, type Locator, type Page } from "@playwright/test";
import { newFamilyLabs } from "@/lib/flags/presets";
import { E2E_ENV, alwaysOnFlags } from "./env";
import { adminLogin, agreeConsent } from "./support";

test.beforeAll(async ({ request }) => {
  // Не тот режим — тест ничего не доказывает: «как в проде» после 2A = окружением включены ровно флаги v2+.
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

/** Карточка семьи в /admin/families: labs, версия и действующие флаги там же, где их видит команда. */
async function adminRow(page: Page, book: string): Promise<Locator> {
  await adminLogin(page, "/admin");
  await page.goto("/admin/families?source=family");
  const row = page.locator("li[data-family]").filter({ hasText: book });
  await expect(row).toBeVisible();
  return row;
}

async function flagsOn(row: Locator): Promise<string[]> {
  return ((await row.getAttribute("data-flags-on")) ?? "").split(" ").filter(Boolean);
}

const uniq = () => Date.now().toString(36);

test("семья по приглашению — снимок «новой v2+», выбора режима в админке нет", async ({ page }) => {
  const book = `Книга семьи E2E приглашение v2+ ${uniq()}`;
  await createInvited(page, book);
  const row = await adminRow(page, book);
  await expect(page.getByRole("region", { name: "Режим семьи по приглашению" })).toHaveCount(0);
  await expect(page.locator("[data-invite-labs]")).toHaveText(newFamilyLabs("family").join(", "));
  await expect(row).toContainText(`labs: ${newFamilyLabs("family").join(", ")}`);
  await expect(row.locator("[data-version]")).toHaveAttribute("data-version", "v2plus");
  expect((await flagsOn(row)).sort()).toEqual(alwaysOnFlags().sort());
});

test("семья обычного /start прода — без labs, но флаги v2+ включены (по умолчанию)", async ({ page }) => {
  const plain = `Книга семьи E2E без приглашения ${uniq()}`;
  const res = await page.request.post("/api/families", { multipart: { name: plain, storytellerName: "Бабушка Анна" } });
  expect(res.status()).toBe(201);
  const row = await adminRow(page, plain);
  await expect(row).not.toContainText("labs:");
  await expect(row.locator("[data-version]")).toHaveAttribute("data-version", "v2plus");
  expect((await flagsOn(row)).sort()).toEqual(alwaysOnFlags().sort());
});
