// #768: на iPhone (Safari с экрана «Домой», браузеры мессенджеров) ссылка на политику с target=_blank открывается
// в той же вкладке; после «Назад» форма /start была пустой. Теперь черновик в sessionStorage: поля, выборы и галочка
// на месте, после создания книги черновик стирается. Ссылку открываем в той же вкладке — снимаем target, как делает iPhone.
import { expect, test, type Locator, type Page } from "@playwright/test";
import { agreeConsent, skipOwnerEmail, startFormReady } from "./support";

const START = "/start?country=KZ&pack=koryo"; // С1: страна уже выбрана

async function sameTab(link: Locator) {
  await link.evaluate((a) => a.removeAttribute("target"));
  await link.click();
}

async function backFromLegal(page: Page, doc: "privacy" | "consent") {
  await expect(page).toHaveURL(new RegExp(`/legal/${doc}\\?from=`));
  await expect(page.getByTestId("legal-version")).toBeVisible();
  await page.getByRole("button", { name: "← Назад" }).first().click();
  await expect(page).toHaveURL(/\/start\?country=KZ&pack=koryo$/);
}

async function expectFilled(page: Page) {
  await expect(page.getByLabel("Имя, как зовут в семье")).toHaveValue("Анна Ким");
  await expect(page.getByLabel("Год рождения")).toHaveValue("1948");
  await expect(page.getByLabel("Где родились")).toHaveValue("Уштобе");
  await expect(page.getByLabel(/Имя по-корейски/)).toHaveValue("김안나");
  await expect(page.getByRole("checkbox", { name: "Казахская" })).toBeChecked();
  await expect(page.getByLabel("Как назовём книгу?")).toHaveValue("Наша книга");
  await expect(page.getByLabel(/Когда хотите подарить книгу/)).toHaveValue("2027-03-08");
  await expect(page.getByRole("checkbox", { name: /Рассказчи.* знает/ })).toBeChecked();
  await expect(page.getByRole("button", { name: "Создать книгу" })).toBeEnabled();
}

test("/start: политика в той же вкладке → «Назад» → поля на месте; после создания книги — чисто", async ({ page }) => {
  test.skip(test.info().project.name !== "iphone", "iPhone-профиль: там ссылка и открывается в той же вкладке");
  await page.goto(START);
  await page.getByLabel("Имя, как зовут в семье").fill("Анна Ким");
  await page.getByLabel("Год рождения").fill("1948");
  await page.getByLabel("Где родились").fill("Уштобе");
  await page.getByLabel(/Имя по-корейски/).fill("김안나");
  await page.getByRole("checkbox", { name: "Казахская" }).check();
  await page.getByLabel("Как назовём книгу?").fill("Наша книга");
  await page.getByLabel(/Когда хотите подарить книгу/).fill("2027-03-08");
  await page.getByRole("checkbox", { name: /Рассказчи.* знает/ }).check();

  // подвал «Политика конфиденциальности»
  await sameTab(page.locator("footer").getByRole("link", { name: "Политика конфиденциальности" }));
  await backFromLegal(page, "privacy");
  await expectFilled(page);

  // ссылка «обработкой данных» у галочки согласия
  await sameTab(page.getByTestId("consent-check").getByRole("link", { name: "обработкой данных" }));
  await backFromLegal(page, "consent");
  await expectFilled(page);

  // запасной путь ?from= — та же форма с параметрами, черновик восстанавливается и при новой загрузке
  const href = await page.locator("footer").getByRole("link", { name: "Политика конфиденциальности" }).getAttribute("href");
  const from = new URL(href!, "http://x").searchParams.get("from");
  expect(from).toBe(START);
  await page.goto(from!);
  await expectFilled(page);

  await skipOwnerEmail(page); // S1б: почта владельца — «Позже»
  await page.getByRole("button", { name: "Создать книгу" }).click();
  await expect(page.getByRole("heading", { name: "Книга создана ✓" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Наша книга" })).toBeVisible();

  await page.goto(START);
  await expect(page.getByLabel("Имя, как зовут в семье")).toHaveValue("");
  await expect(page.getByLabel("Год рождения")).toHaveValue("");
  await expect(page.getByRole("checkbox", { name: /Рассказчи.* знает/ })).not.toBeChecked();
});

test("#2076: ответ потерялся, страницу перезагрузили, нажали ещё раз — та же книга, а не вторая", async ({ page }) => {
  await page.goto(START);
  await startFormReady(page);
  await page.getByLabel("Имя, как зовут в семье").fill("Анна Ким");
  await agreeConsent(page);
  let first = "";
  await page.route(
    "**/api/families",
    async (route) => {
      first = ((await (await route.fetch()).json()) as { url: string }).url; // книга создана, а ответ до телефона не дошёл
      await route.abort();
    },
    { times: 1 },
  );
  const create = page.getByRole("button", { name: "Создать книгу" });
  await create.click();
  await expect(create).toBeEnabled();
  await expect.poll(() => first).toMatch(/^\/f\//);

  await page.reload();
  await startFormReady(page);
  await expect(page.getByLabel("Имя, как зовут в семье")).toHaveValue("Анна Ким");
  await skipOwnerEmail(page);
  const again = page.waitForResponse((r) => r.url().endsWith("/api/families") && r.request().method() === "POST");
  await create.click();
  expect(((await (await again).json()) as { url: string }).url === first, "повтор открыл другую книгу").toBe(true); // сами ссылки в лог не пишем
  await expect(page.getByRole("heading", { name: "Книга создана ✓" })).toBeVisible();
});
