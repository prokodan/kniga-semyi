// Ц2 (флаг centers_v1, docs/v3/CENTERS.md §12.4): у одного человека — свои книги и центры. Переключатель в меню аккаунта.
//   1) центр есть, своих книг нет — вход сразу ведёт в кабинет центра;
//   2) из центра — «Мои книги», обратно — «Центр: …»; центров два — выбирает человек, где он — видно всегда;
//   3) центра нет — меню как раньше, ни слова о центрах.
import { expect, test, type Page } from "@playwright/test";
import { addMember, CENTERS_ON, enterByEmail, newCenter, tidy } from "./centers-support";

test.use({ viewport: { width: 390, height: 844 } });
test.beforeEach(() => test.skip(!CENTERS_ON, "centers_v1 выключен"));

const menu = async (page: Page) => {
  await page.getByTestId("account-nav-avatar").first().click();
  return page.getByTestId("account-nav-menu").first();
};

test("мои книги ↔ центр: переключатель в меню", async ({ page }) => {
  test.setTimeout(150_000);
  const run = `${test.info().project.name}-${Date.now().toString(36)}`;
  const email = `switch-${run}@e2e.test`;
  const [first, second] = [`Дом культуры ${run}`, `Клуб ${run}`];

  await page.setExtraHTTPHeaders({ "x-forwarded-for": test.info().project.name === "pixel" ? "198.51.100.65" : "198.51.100.64" });
  await page.goto("/login");
  await enterByEmail(page, email);
  await expect(page).toHaveURL(/\/account$/);
  await expect((await menu(page)).getByTestId("account-nav-center")).toHaveCount(0);

  await addMember(await newCenter(first), email, "manager");
  // сюда ведёт форма входа без «куда дальше»; второй код на ту же почту за минуту не отправить, поэтому адрес — напрямую
  await page.goto("/account/enter");
  await expect(page).toHaveURL(/\/center$/); // один центр и ни одной своей книги
  await expect(page.getByTestId("center-where")).toContainText(`Центр: ${first}`);

  await addMember(await newCenter(second), email, "staff");
  await page.goto("/center");
  let m = await menu(page);
  await expect(m.getByTestId("account-nav-center")).toHaveCount(2);
  await tidy(page, "10-switch");
  await m.getByTestId("account-nav-center").filter({ hasText: second }).click();
  await expect(page.getByTestId("center-where")).toContainText(`Центр: ${second}`);
  await expect(page.getByTestId("center-role")).toContainText("Сотрудник");

  m = await menu(page);
  await m.getByTestId("account-nav-books").click();
  await expect(page).toHaveURL(/\/account$/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

  m = await menu(page);
  await m.getByTestId("account-nav-center").filter({ hasText: first }).click();
  await expect(page).toHaveURL(/\/center$/);
  await expect(page.getByTestId("center-where")).toContainText(`Центр: ${first}`);
  await expect(page.getByTestId("center-role")).toContainText("Руководитель");
});
