// S2d (флаг accounts_v1): кабинет книги — оплата (демо-заказ, демо-чек, заявка на возврат), экспорт, удаление с отменой
// (ссылка семьи на это время показывает «Книга удаляется»), журнал доступа. Письма — адаптер dev (код на экране).
import { expect, test, type Page } from "@playwright/test";

const email = (tag: string) => `${tag}-${test.info().project.name}-${Date.now().toString(36)}@e2e.test`;

async function enterDevCode(page: Page) {
  const hint = page.getByTestId("dev-code");
  await expect(hint).toBeVisible();
  const code = ((await hint.locator("strong").textContent()) ?? "").trim();
  expect(code).toMatch(/^\d{6}$/);
  await page.getByTestId("auth-code").fill(code);
  await page.getByTestId("auth-verify").click();
}

async function createOwnedBook(page: Page, title: string, me: string): Promise<string> {
  await page.goto("/start?country=KZ");
  await page.getByLabel("Имя, как зовут в семье").fill("Анна");
  await page.getByLabel("Как назовём книгу?").fill(title);
  await page.getByRole("checkbox", { name: /знает, что (его|её|его \(её\)) рассказ записывается/ }).check();
  await page.getByTestId("start-email").fill(me);
  await page.getByRole("button", { name: "Создать книгу" }).click();
  await expect(page.getByTestId("start-owner-code")).toBeVisible();
  await enterDevCode(page);
  await expect(page).toHaveURL(/\/f\/[0-9a-f]+\?new=1/);
  return new URL(page.url()).pathname.split("/").pop()!;
}

test("кабинет книги: оплата и заявка на возврат, экспорт, удаление с отменой, журнал", async ({ page, browser }) => {
  const me = email("cabinet");
  const title = `Книга кабинета ${Date.now().toString(36)}`;
  const token = await createOwnedBook(page, title, me);

  await test.step("демо-оплата книги", async () => {
    await page.goto(`/checkout/${token}`);
    await page.getByRole("button", { name: /Оплатить.*\(демо\)/ }).first().click();
    await expect(page.getByRole("heading", { name: /Спасибо!/ })).toBeVisible();
  });

  await test.step("кабинет → книга: заказ, демо-чек, правило возврата, журнал пуст", async () => {
    await page.goto("/account");
    await page.getByTestId("account-books").locator("li", { hasText: title }).getByTestId("account-book-settings").click();
    await expect(page).toHaveURL(/\/account\/books\/[0-9a-f-]{36}$/);
    await expect(page.getByRole("heading", { name: title })).toBeVisible();
    const order = page.getByTestId("order").first();
    await expect(order).toContainText("оплачен");
    await order.getByTestId("receipt").locator("summary").click();
    await expect(order.getByText("Демо-оплата: деньги не списывались.")).toBeVisible();
    await expect(page.getByTestId("refund-rule")).toContainText("14 дней");
    await expect(page.getByTestId("log-empty")).toBeVisible();
    // почта целиком на странице не показывается
    expect(await page.content()).not.toContain(me);
  });

  await test.step("«Запросить возврат» → заявка отправлена", async () => {
    await page.getByTestId("refund-open").first().click();
    await page.getByTestId("refund-reason").first().selectOption("changed_mind");
    await page.getByTestId("refund-send").first().click();
    await expect(page.getByTestId("cabinet-ok")).toContainText("Заявка на возврат по заказу №");
    await expect(page.getByTestId("refund-requested").first()).toBeVisible();
  });

  await test.step("экспорт (код свежий): архив собирается", async () => {
    await page.getByTestId("export-request").click();
    await expect(page.getByTestId("cabinet-ok")).toContainText("Собираем архив");
  });

  await test.step("удаление: 7 дней на отмену; ссылка семьи — «Книга удаляется»", async () => {
    await page.getByTestId("deletion-confirm").check();
    await page.getByTestId("deletion-request").click();
    await expect(page.getByTestId("cabinet-ok")).toContainText("Удаление запланировано");
    await expect(page.getByTestId("deletion-scheduled")).toBeVisible();

    const guest = await browser.newContext();
    const g = await guest.newPage();
    await g.goto(`/f/${token}`);
    await expect(g.getByRole("heading", { name: "Книга удаляется" })).toBeVisible();
    await expect(g.getByRole("heading", { name: title })).toHaveCount(0);
    await guest.close();
  });

  await test.step("«Отменить удаление» → книга снова открывается по ссылке", async () => {
    await page.getByTestId("deletion-cancel").click();
    await expect(page.getByTestId("cabinet-ok")).toContainText("Удаление отменено");
    await expect(page.getByTestId("deletion-request")).toBeVisible();
    await page.goto(`/f/${token}`);
    await expect(page.getByRole("heading", { name: title })).toBeVisible();
  });
});

test("Т7а (#1037): владелец выпускает новую ссылку — прежняя «устарела», новая открывает книгу", async ({ page, browser }) => {
  const me = email("relink");
  const title = `Книга новой ссылки ${Date.now().toString(36)}`;
  const oldToken = await createOwnedBook(page, title, me);

  await page.goto("/account");
  await page.getByTestId("account-books").locator("li", { hasText: title }).getByTestId("account-book-settings").click();
  const section = page.getByTestId("cabinet-link");
  await expect(section).toBeVisible();
  // без галочки — не выпускаем
  await expect(page.getByTestId("owner-link-confirm")).toBeVisible();
  await page.getByTestId("owner-link-confirm").check();
  const btn = page.getByTestId("owner-link-reissue");
  expect((await btn.boundingBox())!.height).toBeGreaterThanOrEqual(48);
  await btn.click(); // код свежий: только что вошли на /start
  await expect(page.getByTestId("owner-link-new")).toBeVisible();
  const link = await page.getByTestId("owner-link-value").inputValue();
  const newToken = new URL(link).pathname.split("/").pop()!;
  expect(newToken).toMatch(/^[0-9a-f]+$/);
  expect(newToken).not.toBe(oldToken);
  // новой ссылки нет ни в адресе страницы
  expect(page.url()).not.toContain(newToken);

  const guest = await browser.newContext();
  const g = await guest.newPage();
  await g.goto(`/f/${oldToken}`);
  await expect(g.getByRole("heading", { name: "Эта ссылка устарела" })).toBeVisible();
  await g.goto(`/f/${newToken}`);
  await expect(g.getByRole("heading", { name: title })).toBeVisible();
  await guest.close();

  // «Мои книги» → «Открыть книгу» открывает книгу действующей ссылкой (ссылка для повторного показа — своя, не прежняя)
  await page.goto("/account");
  await page.getByTestId("account-books").locator("li", { hasText: title }).getByRole("link", { name: "Открыть книгу" }).click();
  await expect(page).toHaveURL(/\/f\/[0-9a-f]+/);
  expect(page.url()).not.toContain(oldToken);
  await expect(page.getByRole("heading", { name: title })).toBeVisible();
});

test("кабинет книги: гость без входа — на /login; не участник — 404", async ({ page }) => {
  await page.goto("/account/books/00000000-0000-4000-8000-000000000000");
  await expect(page).toHaveURL(/\/login\?next=/);

  // вошли другим аккаунтом без книг — чужая книга не открывается
  await page.getByTestId("auth-email").fill(email("stranger"));
  await page.getByTestId("auth-send").click();
  await enterDevCode(page);
  // после входа форма сама ведёт на next — дождаться её навигации, потом перезагрузить и проверить код ответа
  await expect(page).toHaveURL(/\/account\/books\/00000000-0000-4000-8000-000000000000$/);
  const res = await page.reload();
  expect(res?.status()).toBe(404);
});
