// Чат 2A (07.12): «новая v2+» — единственная версия. Было (чат P4): «Режим: v1 / v2 / новая v2 / новая v2+» в карточке семьи
// /admin/families. Теперь выбора режима нет — ни у семьи, ни у приглашения, ни у киоска; в карточке только чтение:
// «Версия: v2+» или «исключение: …» (флаги v2+, выключенные семье записью «!имя»). Сайт — со всеми флагами (как staging).
// «Выключить семье» флаг v2+ — запись «!имя» → «исключение»; «снять запрет» — снова v2+.
// Имя *.family.spec.ts — проекты iphone (WebKit) и pixel (Chromium).
import { expect, test, type Locator, type Page } from "@playwright/test";
import { newFamilyLabs } from "@/lib/flags/presets";
import { adminLogin, agreeConsent, startFormReady } from "./support";

/** /start со всеми флагами (как на staging): книга создана, согласие галочкой. */
async function createFamily(page: Page, book: string) {
  await page.goto("/start?pack=koryo");
  await startFormReady(page); // #819
  await page.getByLabel("Как назовём книгу?").fill(book);
  await page.getByLabel("Имя, как зовут в семье").fill("Бабушка Мария");
  await page.getByLabel("Год рождения").fill("1941");
  await page.getByLabel("Где родились").fill("Уштобе");
  await agreeConsent(page);
  await page.getByRole("button", { name: "Создать книгу" }).click();
  await expect(page.getByRole("heading", { name: "Книга создана ✓" })).toBeVisible();
}

/** Карточка семьи в /admin/families. */
async function adminRow(page: Page, book: string): Promise<Locator> {
  await adminLogin(page, "/admin");
  await page.goto("/admin/families?source=family");
  const row = page.locator("li[data-family]").filter({ hasText: book });
  await expect(row).toBeVisible();
  return row;
}

/** Нажать кнопку действия в карточке и дождаться ответа (?ok= / ?err=). #834: на pixel нажатие иногда без ответа 15 с. */
async function press(page: Page, row: Locator, name: string) {
  await expect(async () => {
    if (!/[?&](ok|err)=/.test(page.url())) await row.getByRole("button", { name }).click();
    await page.waitForURL(/[?&](ok|err)=/, { timeout: 5_000 });
  }).toPass({ timeout: 30_000 });
}

test("/admin/families: выбора режима нет; новая семья — «v2+»; «!имя» — исключение, снять запрет — снова v2+", async ({ page }) => {
  const book = `Книга семьи E2E версия ${test.info().project.name} ${Date.now().toString(36)}`;
  await createFamily(page, book);

  await test.step("вверху — блок «Версия»: v2+ у всех, флаги новой семьи по приглашению и киоска; переключателей нет", async () => {
    await adminRow(page, book);
    const version = page.getByRole("region", { name: "Версия" });
    await expect(version).toContainText("v2+ — у всех");
    await expect(page.locator("[data-invite-labs]")).toHaveText(newFamilyLabs("family").join(", "));
    await expect(page.locator("[data-kiosk-labs]")).toHaveText(newFamilyLabs("kiosk").join(", "));
    await expect(page.getByRole("region", { name: "Киоск на v2" })).toHaveCount(0);
    await expect(page.getByRole("region", { name: "Режим семьи по приглашению" })).toHaveCount(0);
    await expect(page.getByRole("group", { name: "Режим семьи" })).toHaveCount(0);
    await expect(page.getByRole("group", { name: "Режим новых семей киоска" })).toHaveCount(0);
  });

  await test.step("карточка семьи без labs — «Версия: v2+», только чтение", async () => {
    const row = await adminRow(page, book);
    await expect(row).not.toContainText("labs:");
    await expect(row.locator("[data-version]")).toHaveAttribute("data-version", "v2plus");
    await expect(row.locator("[data-version]")).toContainText("v2+");
    await expect(row.getByRole("button", { name: /^(✓ )?(v1|v2|новая v2|новая v2\+)$/ })).toHaveCount(0);
    expect(((await row.getAttribute("data-flags-on")) ?? "").split(" ")).toEqual(expect.arrayContaining(["record_loop", "asr_v2", "multi_topic", "book_assembler"]));
  });

  await test.step("«выключить семье» record_loop — запись «!record_loop»: «исключение: record_loop», флаг у семьи выключен", async () => {
    await press(page, await adminRow(page, book), "✓ record_loop — выключить семье");
    const row = await adminRow(page, book);
    await expect(row).toContainText("labs: !record_loop");
    await expect(row.locator("[data-version]")).toHaveAttribute("data-version", "exception");
    await expect(row.locator("[data-version]")).toContainText("исключение: record_loop");
    expect(((await row.getAttribute("data-flags-on")) ?? "").split(" ")).not.toContain("record_loop");
  });

  await test.step("«снять запрет» — снова v2+", async () => {
    await press(page, await adminRow(page, book), "⊘ record_loop — выключен семье, снять запрет");
    const row = await adminRow(page, book);
    await expect(row.locator("[data-version]")).toHaveAttribute("data-version", "v2plus");
    expect(((await row.getAttribute("data-flags-on")) ?? "").split(" ")).toContain("record_loop");
  });
});
