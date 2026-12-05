// Чат D3 «Режим семьи по приглашению»: семья по ссылке команды /start?invite=… «как в проде» — сайт БЕЗ флагов
// (FLAGS_ON=none). Набор labs новой семьи переключается в /admin/families без выкладки (app_settings, invite_mode):
// 1. Режим не выбран → как раньше: labs = TEAM_INVITE_LABS, без book_nav и multi_topic.
// 2. «новая v2» → labs = modeLabs("v2new", "family"): у семьи действуют multi_topic, long_record, book_nav, voice_sync.
// 3. «v2» → book_nav и voice_sync есть, multi_topic и long_record выключены записью «!».
// 4. Чат M: «новая v2+» → labs = modeLabs("v2plus", "family"): «новая v2» + пять флагов правок 05.12 (PLUS_FLAGS).
// Переключатель общий на сайт, поэтому тесты идут по порядку в одном файле и в конце возвращают «Не выбран».
// Запуск: E2E_MODE=prod npm run e2e (job e2e-prod). Имя *.prod.spec.ts — только проект prod.
import { expect, test, type Browser, type Locator, type Page } from "@playwright/test";
import { inviteLabs } from "@/lib/flags/invite";
import { modeLabs, PLUS_FLAGS } from "@/lib/flags/presets";
import { E2E_ENV } from "./env";
import { adminLogin, agreeConsent } from "./support";

test.describe.configure({ mode: "serial" });

test.beforeAll(async ({ request }) => {
  // Не тот режим — тест ничего не доказывает: падаем сразу, а не «зелёным по ошибке».
  const health = await (await request.get("/api/health")).json();
  expect(health.flags_on, "сайт должен быть запущен с FLAGS_ON=none (E2E_MODE=prod)").toEqual([]);
});

/** «Режим семьи по приглашению» в /admin/families. */
async function setInviteMode(page: Page, value: "v2" | "новая v2" | "новая v2+" | "Не выбран") {
  await adminLogin(page, "/admin");
  await page.goto("/admin/families?source=family");
  const section = page.getByRole("region", { name: "Режим семьи по приглашению" });
  await section.getByRole("button", { name: new RegExp(`^(✓ )?${value.replace("+", "\\+")}( |$)`) }).click();
  await expect(page.getByText(/^Режим семьи по приглашению: /)).toBeVisible();
}

test.afterAll(async ({ browser }: { browser: Browser }) => {
  const page = await browser.newPage(); // переключатель общий — не оставляем режим другим прогонам
  try {
    await setInviteMode(page, "Не выбран");
  } finally {
    await page.close();
  }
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

/** Карточка семьи в /admin/families: labs и действующие флаги там же, где их видит команда. */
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

test("режим не выбран: семья по приглашению получает TEAM_INVITE_LABS, как раньше", async ({ page }) => {
  const book = `Книга семьи E2E приглашение ${uniq()}`;
  await setInviteMode(page, "Не выбран");
  await expect(page.locator("[data-invite-mode]")).toHaveAttribute("data-invite-mode", "none");
  await expect(page.locator("[data-invite-labs]")).toHaveText(inviteLabs(true).join(", "));

  await createInvited(page, book);
  const row = await adminRow(page, book);
  await expect(row).toContainText(`labs: ${inviteLabs(true).join(", ")}`);
  const on = await flagsOn(row);
  expect(on).toEqual(expect.arrayContaining(["book_assembler", "consent_v2"]));
  for (const n of ["multi_topic", "long_record", "book_nav", "voice_sync"]) expect(on).not.toContain(n);
});

test("переключили «новая v2»: семья по приглашению получила multi_topic и book_nav; семья без приглашения — без labs", async ({ page }) => {
  const book = `Книга семьи E2E новая v2 ${uniq()}`;
  await test.step("«новая v2» в /admin/families — без выкладки", async () => {
    await setInviteMode(page, "новая v2");
    await expect(page.getByText("Режим семьи по приглашению: «новая v2»")).toBeVisible();
    await expect(page.locator("[data-invite-mode]")).toHaveAttribute("data-invite-mode", "v2new");
    await expect(page.locator("[data-invite-labs]")).toHaveText(modeLabs("v2new", "family").join(", "));
  });

  await test.step("семья по приглашению: labs режима, действуют multi_topic, long_record, book_nav, voice_sync", async () => {
    await createInvited(page, book);
    const row = await adminRow(page, book);
    await expect(row).toContainText(`labs: ${modeLabs("v2new", "family").join(", ")}`);
    await expect(row.getByRole("group", { name: "Режим семьи" })).toHaveAttribute("data-mode", "v2new");
    const on = await flagsOn(row);
    expect(on).toEqual(expect.arrayContaining(["multi_topic", "long_record", "book_nav", "voice_sync", "book_assembler", "consent_v2"]));
  });

  await test.step("семья без приглашения (обычный /start прода) — без labs: режим её не касается", async () => {
    const plain = `Книга семьи E2E без приглашения ${uniq()}`;
    const res = await page.request.post("/api/families", { multipart: { name: plain, storytellerName: "Бабушка Анна" } });
    expect(res.status()).toBe(201);
    const row = await adminRow(page, plain);
    await expect(row).not.toContainText("labs:");
    expect(await flagsOn(row)).not.toContain("multi_topic");
  });
});

test("«v2»: book_nav и voice_sync есть, multi_topic и long_record выключены", async ({ page }) => {
  const book = `Книга семьи E2E v2 ${uniq()}`;
  await setInviteMode(page, "v2");
  await expect(page.locator("[data-invite-mode]")).toHaveAttribute("data-invite-mode", "v2");

  await createInvited(page, book);
  const row = await adminRow(page, book);
  await expect(row).toContainText(`labs: ${modeLabs("v2", "family").join(", ")}`);
  await expect(row.getByRole("group", { name: "Режим семьи" })).toHaveAttribute("data-mode", "v2");
  const on = await flagsOn(row);
  expect(on).toEqual(expect.arrayContaining(["book_nav", "voice_sync", "book_assembler"]));
  for (const n of ["multi_topic", "long_record"]) expect(on).not.toContain(n);
});

test("чат M: переключили «новая v2+» — семья по приглашению получила все пять флагов правок 05.12 поверх «новой v2»", async ({ page }) => {
  const book = `Книга семьи E2E новая v2+ ${uniq()}`;
  await setInviteMode(page, "новая v2+");
  await expect(page.getByText("Режим семьи по приглашению: «новая v2+»")).toBeVisible();
  const section = page.locator("[data-invite-mode]");
  await expect(section).toHaveAttribute("data-invite-mode", "v2plus");
  await expect(section).toContainText("новая v2 + правки 05.12 (распознавание, литературная запись, имена)");
  await expect(page.locator("[data-invite-labs]")).toHaveText(modeLabs("v2plus", "family").join(", "));

  await createInvited(page, book);
  const row = await adminRow(page, book);
  await expect(row).toContainText(`labs: ${modeLabs("v2plus", "family").join(", ")}`);
  await expect(row.getByRole("group", { name: "Режим семьи" })).toHaveAttribute("data-mode", "v2plus");
  const on = await flagsOn(row);
  expect(on).toEqual(expect.arrayContaining([...PLUS_FLAGS]));
  expect(on).toEqual(expect.arrayContaining(["multi_topic", "long_record", "book_nav", "voice_sync", "book_assembler", "consent_v2"]));
});
