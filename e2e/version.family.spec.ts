// Чат 2A (07.12): «новая v2+» — единственная версия. А1е (09.12): в /admin/families не осталось и следов режимов — ни блока
// «Версия», ни «Версия: v2+ / исключение» в карточке; только флаги семьи. Сайт — со всеми флагами (как staging).
// «Выключить семье» флаг, включённый всем (чат 2C-7: остались только языки), — запись «!имя» (флаг у семьи выключен);
// «снять запрет» — снова включён. Кнопок удалённых флагов v2+ в карточке нет.
// Карточку ищем по id семьи (А1е: имени в админке нет — псевдоним).
// Имя *.family.spec.ts — проекты iphone (WebKit) и pixel (Chromium).
import { expect, test, type Locator, type Page } from "@playwright/test";
import { adminLogin, agreeConsent, familyIdByName, startFormReady } from "./support";

/** /start со всеми флагами (как на staging): книга создана, согласие галочкой. */
async function createFamily(page: Page, book: string) {
  await page.goto("/start?country=KZ&pack=koryo");
  await startFormReady(page); // #819
  await page.getByLabel("Как назовём книгу?").fill(book);
  await page.getByLabel("Имя, как зовут в семье").fill("Бабушка Мария");
  await page.getByLabel("Год рождения").fill("1941");
  await page.getByLabel("Где родились").fill("Уштобе");
  await agreeConsent(page);
  await page.getByRole("button", { name: "Создать книгу" }).click();
  await expect(page.getByRole("heading", { name: "Книга создана ✓" })).toBeVisible();
}

/** Карточка семьи в /admin/families — по id (имени там нет). */
async function adminRow(page: Page, book: string): Promise<Locator> {
  const id = await familyIdByName(book);
  await adminLogin(page, "/admin");
  await page.goto("/admin/families?source=family");
  const row = page.locator(`li[data-family="${id}"]`);
  await expect(row).toBeVisible();
  await expect(row).not.toContainText(book);
  return row;
}

/** Нажать кнопку действия в карточке и дождаться ответа (?ok= / ?err=). #834: на pixel нажатие иногда без ответа 15 с. */
async function press(page: Page, row: Locator, name: string) {
  // #871: кнопки флагов — в закрытом блоке «Флаги семьи» (после действия он остаётся открытым — тогда не закрываем)
  const flags = row.locator("[data-labs]");
  if ((await flags.count()) > 0 && (await flags.getAttribute("open")) === null) await flags.locator("> summary").click();
  await expect(async () => {
    if (!/[?&](ok|err)=/.test(page.url())) await row.getByRole("button", { name }).click();
    await page.waitForURL(/[?&](ok|err)=/, { timeout: 5_000 });
  }).toPass({ timeout: 30_000 });
}

test("/admin/families: режимов версий нет; флаг «всем» выключается семье записью «!имя», «снять запрет» — снова включён", async ({ page }) => {
  const book = `Книга семьи E2E версия ${test.info().project.name} ${Date.now().toString(36)}`;
  await createFamily(page, book);

  await test.step("ни блока «Версия», ни переключателей режима, ни строки версии в карточке", async () => {
    const row = await adminRow(page, book);
    await expect(page.getByRole("region", { name: "Версия" })).toHaveCount(0);
    await expect(page.locator("[data-version], [data-invite-labs], [data-kiosk-labs]")).toHaveCount(0);
    await expect(page.getByRole("group", { name: /Режим/ })).toHaveCount(0);
    await expect(row).not.toContainText("Версия:");
    await expect(row.getByRole("button", { name: /^(✓ )?(v1|v2|новая v2|новая v2\+)$/ })).toHaveCount(0);
    await expect(row).not.toContainText("Свои настройки функций:");
    expect(((await row.getAttribute("data-flags-on")) ?? "").split(" ")).toEqual(expect.arrayContaining(["lang_kk", "spoken_kk", "lang_change", "tales_v2"]));
    // чат 2C-7: кнопки только у живых флагов семьи
    for (const gone of ["record_loop", "book_nav", "book_assembler", "demo_flag"]) await expect(row.getByRole("button", { name: new RegExp(`\\b${gone}\\b`) })).toHaveCount(0);
  });

  await test.step("«выключить семье» lang_change — запись «!lang_change», флаг у семьи выключен", async () => {
    await press(page, await adminRow(page, book), "✓ lang_change — выключить семье");
    const row = await adminRow(page, book);
    await expect(row).toContainText("Свои настройки функций: !lang_change");
    expect(((await row.getAttribute("data-flags-on")) ?? "").split(" ")).not.toContain("lang_change");
  });

  await test.step("«снять запрет» — снова включён", async () => {
    await press(page, await adminRow(page, book), "⊘ lang_change — выключен семье, снять запрет");
    const row = await adminRow(page, book);
    expect(((await row.getAttribute("data-flags-on")) ?? "").split(" ")).toContain("lang_change");
  });
});
