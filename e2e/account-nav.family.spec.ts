// А-шапка (#1663, флаг account_nav; в e2e включены все флаги, в т. ч. design_v3 и accounts_v1): дверь в аккаунт из книги.
//   1) гость по ссылке → «Сохранить книгу» в шапке → пояснение → почта и код → книга в «Мои книги», в шапке — кружок;
//      на экране записи (приветствие, интервью) двери нет;
//   2) вошедший владелец → кружок → меню → «Покупки» → заказ книги → «Отправить чек на почту» → «Чек отправлен»;
//      «Настройки» → имя → буква в кружке;
//   3) флаг выключен этой семье («!account_nav» в labs) — шапка книги как раньше: без кружка и «Сохранить книгу».
// Письма — адаптер dev (код на экране входа, data-testid="dev-code"). Почты и книги — выдуманные, свои на прогон и проект.
// Заказ «живыми деньгами» вставляется в локальную базу e2e напрямую: демо-оплата чеком не является, а боевого провайдера в e2e нет.
import { randomUUID } from "node:crypto";
import { expect, test, type Page } from "@playwright/test";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { familyIdByToken, skipOwnerEmail } from "./support";

const SIZE = { width: 390, height: 844 } as const;
const tag = () => `${test.info().project.name}-${Date.now().toString(36)}`;
const email = (what: string) => `nav-${what}-${tag()}@e2e.test`;

function db(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  test.skip(!url || !key, "нужна локальная база e2e (supabase start)");
  return createClient(url!, key!, { auth: { persistSession: false } });
}

async function must(what: string, p: PromiseLike<{ error: { message: string } | null }>) {
  const { error } = await p;
  if (error) throw new Error(`${what}: ${error.message}`);
}

async function enterDevCode(page: Page) {
  const hint = page.getByTestId("dev-code");
  await expect(hint).toBeVisible();
  const code = ((await hint.locator("strong").textContent()) ?? "").trim();
  expect(code).toMatch(/^\d{6}$/);
  await page.getByTestId("auth-code").fill(code);
  await page.getByTestId("auth-verify").click();
}

/** Новая книга; ownerEmail — сразу владелец по коду, null — «Позже» (гость по ссылке). Возвращает ссылку книги. */
async function createBook(page: Page, title: string, ownerEmail: string | null): Promise<string> {
  await page.goto("/start?country=KZ");
  await page.getByLabel("Имя, как зовут в семье").fill("Анна");
  await page.getByLabel("Как назовём книгу?").fill(title);
  await page.getByRole("checkbox", { name: /знает, что (его|её|его \(её\)) рассказ записывается/ }).check();
  if (ownerEmail) await page.getByTestId("start-email").fill(ownerEmail);
  else await skipOwnerEmail(page);
  await page.getByRole("button", { name: "Создать книгу" }).click();
  if (ownerEmail) {
    await expect(page.getByTestId("start-owner-code")).toBeVisible();
    await enterDevCode(page);
  }
  await expect(page).toHaveURL(/\/f\/[0-9a-f]+/);
  return new URL(page.url()).pathname.split("/").pop()!;
}

/** Шапка книги v3 (если design_v3 выключен — шапки нет вовсе, тест про неё не нужен). */
async function bookHeader(page: Page) {
  const header = page.getByTestId("site-header-v3");
  test.skip((await header.count()) === 0, "design_v3 выключен — шапки книги нет");
  await expect(header).toHaveAttribute("data-variant", "family");
  return header;
}

test.use({ viewport: SIZE });

test("гость → «Сохранить книгу» → почта и код → книга в «Мои книги»; на экране записи двери нет", async ({ page }) => {
  const title = `Шапка гостя ${tag()}`;
  const token = await createBook(page, title, null);
  const header = await bookHeader(page);

  const nav = header.getByTestId("account-nav");
  await expect(nav).toHaveAttribute("data-state", "save");
  const save = header.getByTestId("account-nav-save");
  await expect(save).toHaveText("Сохранить книгу");
  expect((await save.boundingBox())!.height).toBeGreaterThanOrEqual(48);
  // шапка на телефоне — одна строка
  expect((await header.boundingBox())!.height).toBeLessThanOrEqual(80);

  // рассказчику на экране записи (приветствие → интервью) двери в аккаунт нет
  await page.goto(`/record/${token}`);
  await expect(page.getByTestId("site-header-v3")).toBeVisible();
  await expect(page.getByTestId("account-nav")).toHaveCount(0);

  await page.goto(`/f/${token}`);
  await page.getByTestId("account-nav-save").click();
  await expect(page.getByTestId("account-nav-save-why")).toContainText("чтобы не потерять книгу, если потеряется ссылка", { ignoreCase: true });
  await page.getByTestId("account-nav-save-cta").click();
  await expect(page).toHaveURL(new RegExp(`/account/claim/${token}$`));
  await page.getByTestId("auth-email").fill(email("guest"));
  await page.getByTestId("auth-send").click();
  await enterDevCode(page);

  await expect(page).toHaveURL(/\/account$/);
  const books = page.getByTestId("account-books");
  await expect(books.getByText(title)).toBeVisible();
  await expect(books.getByText("Вы — владелец")).toBeVisible();

  // в книге — уже кружок с буквой почты, «Сохранить книгу» больше нет
  await page.goto(`/f/${token}`);
  await expect(page.getByTestId("account-nav")).toHaveAttribute("data-state", "menu");
  await expect(page.getByTestId("account-nav-avatar")).toHaveText("N");
  await expect(page.getByTestId("account-nav-save")).toHaveCount(0);
});

test("вошедший → кружок → меню → «Покупки» → чек на почту; «Настройки» → имя → буква в кружке", async ({ page }) => {
  const title = `Шапка владельца ${tag()}`;
  const token = await createBook(page, title, email("owner"));
  // заказ книги «живыми деньгами» — у демо-оплаты чека нет
  const familyId = await familyIdByToken(token);
  await must(
    "заказ",
    db()
      .from("orders")
      .insert({
        family_id: familyId,
        mode: "live",
        status: "paid",
        items: [{ sku: "book.standard", title: "Книга «Стандарт»", qty: 1, unitKzt: 29900, totalKzt: 29900 }],
        amount_kzt: 29900,
        price_version: "e2e",
        provider: "halyk",
        idempotency_key: `e2e-nav-${randomUUID()}`,
        paid_at: new Date().toISOString(),
      }),
  );

  await page.goto(`/f/${token}`);
  const header = await bookHeader(page);
  const avatar = header.getByTestId("account-nav-avatar");
  await expect(avatar).toBeVisible();
  const box = (await avatar.boundingBox())!;
  expect(box.width).toBeGreaterThanOrEqual(48);
  expect(box.height).toBeGreaterThanOrEqual(48);

  await avatar.click();
  const menu = header.getByTestId("account-nav-menu");
  await expect(menu.getByTestId("account-nav-books")).toHaveAttribute("href", "/account");
  await expect(menu.getByTestId("account-nav-settings")).toHaveAttribute("href", "/account/settings");
  await expect(menu.getByTestId("account-nav-logout")).toBeVisible();
  await menu.getByTestId("account-nav-orders").click();

  await expect(page).toHaveURL(/\/account\/orders$/);
  await expect(page.getByRole("heading", { name: "Покупки" })).toBeVisible();
  const row = page.getByTestId("orders-row").filter({ hasText: title });
  await expect(row).toHaveCount(1);
  await expect(row).toHaveAttribute("data-status", "paid");
  await expect(row).toContainText("Книга «Стандарт»");
  await expect(row.getByTestId("orders-plan")).toHaveAttribute("href", /^\/checkout\/[0-9a-f]+\/plan$/);
  await row.getByTestId("orders-receipt").click();
  await expect(page).toHaveURL(/\/account\/orders\?receipt=sent/);
  await expect(page.getByTestId("orders-receipt-sent")).toHaveText("Чек отправлен на вашу почту.");
  // почта целиком на странице не показывается
  expect(await page.content()).not.toContain("@e2e.test");

  // «Настройки»: имя → буква в кружке шапки книги
  await page.goto("/account/settings");
  await page.getByTestId("settings-name-input").fill("Ақбота");
  await page.getByTestId("settings-name-save").click();
  await expect(page.getByTestId("settings-name-note")).toHaveAttribute("data-note", "ok");
  await expect(page.getByTestId("settings-security-link")).toHaveAttribute("href", "/account/security");
  // владелец книги аккаунт не удаляет — сначала книга
  await expect(page.getByTestId("settings-delete-owner")).toBeVisible();
  await page.goto(`/f/${token}`);
  await expect(page.getByTestId("account-nav-avatar")).toHaveText("А");

  // «Выйти» из меню — книга по ссылке остаётся открытой, в шапке — «Войти» (у книги есть владелец)
  await page.getByTestId("account-nav-avatar").click();
  // #1928: обрыв связи — слова в меню, человек всё ещё в аккаунте
  await page.route("**/api/auth/logout", (r) => r.abort("internetdisconnected"));
  await page.getByTestId("account-nav-logout").click();
  await expect(page.getByTestId("account-nav-menu").getByTestId("logout-fail")).toContainText("Выйти не получилось");
  await expect(page.getByTestId("account-nav")).toHaveAttribute("data-state", "menu");
  await page.unroute("**/api/auth/logout");
  await page.getByTestId("account-nav-logout").click();
  await expect(page.getByTestId("account-nav")).toHaveAttribute("data-state", "login");
  await expect(page.getByRole("heading", { name: title })).toBeVisible();
});

test("флаг выключен этой семье («!account_nav» в labs) — шапка книги как раньше", async ({ page }) => {
  const title = `Шапка без флага ${tag()}`;
  const token = await createBook(page, title, null);
  await bookHeader(page);
  await expect(page.getByTestId("account-nav")).toHaveCount(1);

  const familyId = await familyIdByToken(token);
  await must("labs", db().from("families").update({ labs: ["!account_nav"] }).eq("id", familyId));
  await page.goto(`/f/${token}`);
  const header = await bookHeader(page);
  await expect(header.getByTestId("account-nav")).toHaveCount(0);
  await expect(header.getByText("Сохранить книгу")).toHaveCount(0);
  // прежняя полоска «Сохраните книгу в аккаунт» на месте — путь claim не менялся
  await expect(page.getByTestId("owner-banner-claim")).toBeVisible();
  await must("labs обратно", db().from("families").update({ labs: [] }).eq("id", familyId));
});
