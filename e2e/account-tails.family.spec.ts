// А2 (#1665, #1666, #1667; флаг account_nav; в e2e включены все флаги, в т. ч. design_v3 и accounts_v1): хвосты аккаунта.
//   1) «Покупки» → «Отправить чек на почту» → отправлен; сразу ещё раз — «Чек уже отправлен, проверьте почту и папку «Спам»»;
//   2) шапка экранов аккаунта: /account, «Покупки», «Настройки», «Безопасность», приглашение — кружок и меню, как в книге;
//   3) передача владения целиком: соавтор по приглашению → владелец в кабинете «Передать книгу» (свежий код) → ссылка из письма
//      → соавтор «Принять книгу» → роли поменялись; журнал книги — без почт;
//   4) удаление аккаунта: новому владельцу — отказ со ссылкой на передачу; прежний (теперь соавтор, книг во владении нет) — удаляется.
// Письма — адаптер dev (код и ссылка подтверждения на экране). Почты и книги — выдуманные, свои на прогон и проект.
import { randomUUID } from "node:crypto";
import { expect, test, type Browser, type Page } from "@playwright/test";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { familyIdByToken, skipOwnerEmail } from "./support";

const SIZE = { width: 390, height: 844 } as const;
const tag = () => `${test.info().project.name}-${Date.now().toString(36)}`;
const email = (what: string) => `a2-${what}-${tag()}@e2e.test`;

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

/** Новая книга, владелец — по коду на ownerEmail (вход только что — код свежий). Возвращает ссылку книги. */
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

/** Шапка v3 (без design_v3 двери в аккаунт нет вовсе — решение 20.12; тест про неё не нужен). */
async function v3Header(page: Page) {
  const header = page.getByTestId("site-header-v3");
  test.skip((await header.count()) === 0, "design_v3 выключен — шапки нет");
  return header;
}

async function newPhone(browser: Browser): Promise<Page> {
  const ctx = await browser.newContext({ viewport: SIZE });
  return ctx.newPage();
}

test.use({ viewport: SIZE });

test("«Покупки»: чек отправлен; повтор сразу — «Чек уже отправлен, проверьте почту и папку «Спам»»", async ({ page }) => {
  const title = `Чек дважды ${tag()}`;
  const token = await createBook(page, title, email("owner"));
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
        idempotency_key: `e2e-a2-${randomUUID()}`,
        paid_at: new Date().toISOString(),
      }),
  );
  await page.goto("/account/orders");
  const row = page.getByTestId("orders-row").filter({ hasText: title });
  await row.getByTestId("orders-receipt").click();
  await expect(page.getByTestId("orders-receipt-sent")).toHaveText("Чек отправлен на вашу почту.");
  await page.getByTestId("orders-row").filter({ hasText: title }).getByTestId("orders-receipt").click();
  await expect(page).toHaveURL(/\/account\/orders\?receipt=limit/);
  await expect(page.getByTestId("orders-receipt-limit")).toHaveText("Чек уже отправлен, проверьте почту и папку «Спам».");
  await expect(page.getByTestId("orders-receipt-sent")).toHaveCount(0);
});

test("шапка экранов аккаунта: кружок и меню на /account, «Покупках», «Настройках», «Безопасности» и в приглашении", async ({ page }) => {
  await createBook(page, `Шапка аккаунта ${tag()}`, email("hdr"));
  for (const path of ["/account", "/account/orders", "/account/settings", "/account/security", "/account/invite"]) {
    await page.goto(path);
    const header = await v3Header(page);
    const nav = header.getByTestId("account-nav");
    await expect(nav, path).toHaveAttribute("data-state", "menu");
    const avatar = header.getByTestId("account-nav-avatar");
    await expect(avatar, path).toHaveText("A");
    const box = (await avatar.boundingBox())!;
    expect(box.height, path).toBeGreaterThanOrEqual(48);
    // шапка на телефоне — одна строка
    expect((await header.boundingBox())!.height, path).toBeLessThanOrEqual(80);
  }
  // меню работает и здесь: «Покупки» из шапки «Настроек»
  await page.goto("/account/settings");
  await page.getByTestId("account-nav-avatar").click();
  await page.getByTestId("account-nav-orders").click();
  await expect(page).toHaveURL(/\/account\/orders$/);
});

test("передача владения целиком: соавтор → «Передать книгу» → ссылка из письма → «Принять книгу» → роли поменялись; удаление аккаунта: владельцу отказ, прежнему — удалён", async ({ page, browser }) => {
  const title = `Передача ${tag()}`;
  const ownerMail = email("own");
  const coMail = email("co");
  const token = await createBook(page, title, ownerMail);
  const familyId = await familyIdByToken(token);
  const cabinet = `/account/books/${familyId}`;

  // соавторов ещё нет — подсказка вместо формы
  await page.goto(cabinet);
  await expect(page.getByTestId("transfer-none")).toHaveText("Пригласите соавтора, чтобы передать книгу, или удалите книгу.");

  // приглашение соавтора → он входит своей почтой и вводит код
  await page.getByTestId("invite-email").fill(coMail);
  await page.getByTestId("invite-send").click();
  await expect(page.getByTestId("invite-ok")).toBeVisible();
  const code = ((await page.getByTestId("dev-invite-code").locator("strong").textContent()) ?? "").trim();
  const co = await newPhone(browser);
  await co.goto("/account/invite");
  await co.getByTestId("auth-email").fill(coMail);
  await co.getByTestId("auth-send").click();
  await enterDevCode(co);
  await co.getByTestId("invite-code").fill(code);
  await co.getByTestId("invite-accept").click();
  await expect(co).toHaveURL(/\/account\?joined=1$/);

  // владелец (код свежий — только что вошёл): «Передать книгу» соавтору
  // полная загрузка кабинета (переход по одному #якорю страницу не перерисовал бы)
  await page.goto(cabinet);
  await page.reload();
  const form = page.getByTestId("transfer-form");
  await expect(form.getByTestId("transfer-to").locator("option")).toHaveCount(1);
  await form.getByTestId("transfer-confirm").check();
  // #1929: обрыв связи — причина над кнопкой, галочка на месте, повтор отправляет (раньше — экран «Что-то пошло не так»)
  const cut = (url: URL) => url.pathname === cabinet;
  await page.route(cut, (r) => (r.request().method() === "POST" ? r.abort("internetdisconnected") : r.fallback()));
  await form.getByTestId("transfer-submit").click();
  await expect(form.getByTestId("form-fail")).toHaveText("Нет связи. Проверьте интернет и попробуйте ещё раз.");
  await expect(form.getByTestId("transfer-confirm")).toBeChecked();
  await page.unroute(cut);
  await form.getByTestId("transfer-submit").click();
  await expect(page.getByTestId("transfer-ok")).toContainText("Письмо отправлено");
  const link = await page.getByTestId("dev-transfer-link").getAttribute("href");
  expect(link).toMatch(/\/account\/transfer\/[0-9a-f]{64}$/);
  const path = new URL(link!).pathname;
  // в кабинете — «ждём подтверждения» и «Отменить передачу»
  await page.goto(cabinet);
  await expect(page.getByTestId("transfer-pending")).toContainText("Ждём подтверждения");
  await expect(page.getByTestId("transfer-cancel")).toBeVisible();

  // #1927: ссылку открыл не тот аккаунт → «Войти другой почтой» выходит и открывает пустой вход, а не ту же страницу по кругу
  const stranger = await newPhone(browser);
  await stranger.context().setExtraHTTPHeaders({ "x-forwarded-for": test.info().project.name === "pixel" ? "198.51.100.104" : "198.51.100.103" }); // лимит кодов на адрес
  await stranger.goto(`/login?next=${encodeURIComponent(path)}`);
  await stranger.getByTestId("auth-email").fill(email("third"));
  await stranger.getByTestId("auth-send").click();
  await enterDevCode(stranger);
  await expect(stranger.getByTestId("transfer-err")).toHaveAttribute("data-err", "other_account");
  await stranger.getByTestId("transfer-switch").click();
  await expect(stranger).toHaveURL(/\/login\?next=/);
  await expect(stranger.getByTestId("auth-email")).toHaveValue("");
  await stranger.context().close();

  // получатель: страница из письма → «Принять книгу» → он владелец
  await co.goto(path);
  await expect(co.getByTestId("transfer-lead")).toContainText(title);
  await co.getByTestId("transfer-accept").click();
  await expect(co).toHaveURL(new RegExp(`/account/books/${familyId}\\?`));
  await expect(co.getByTestId("cabinet-ok")).toHaveText("Готово: теперь вы владелец книги.");
  await expect(co.getByTestId("cabinet-role")).toHaveAttribute("data-role", "owner");
  // журнал книги — у нового владельца: «принял книгу», без почт
  const log = co.getByTestId("log-rows");
  await expect(log).toContainText("принял книгу и стал владельцем");
  await expect(log).toContainText("начал передачу книги соавтору");
  expect(await log.textContent()).not.toContain("@");
  // ссылка второй раз уже не действует
  await co.goto(path);
  await expect(co.getByTestId("transfer-err")).toHaveAttribute("data-err", "done");

  // прежний владелец — теперь соавтор
  await page.goto(cabinet);
  await expect(page.getByTestId("cabinet-role")).toHaveAttribute("data-role", "editor");
  await expect(page.getByTestId("cabinet-transfer")).toHaveCount(0);

  // удаление: новому владельцу — отказ со ссылкой на передачу книги
  await co.goto("/account/settings");
  await expect(co.getByTestId("settings-delete-owner")).toContainText("Сначала передайте её соавтору или удалите");
  await expect(co.getByTestId("settings-delete-transfer")).toHaveAttribute("href", `${cabinet}#transfer`);
  await expect(co.getByTestId("settings-delete-btn")).toHaveCount(0);

  // прежний владелец книг во владении не имеет — удаляет аккаунт (код ещё свежий)
  await page.goto("/account/settings");
  await expect(page.getByTestId("settings-delete-owner")).toHaveCount(0);
  await page.getByTestId("settings-delete-confirm").check();
  await page.getByTestId("settings-delete-btn").click();
  await expect(page).toHaveURL(/\/$/);
  await page.goto("/account");
  await expect(page).toHaveURL(/\/login\?next=/);
  // книга на месте у нового владельца; в журнале — «вышел из книги»
  await co.goto(cabinet);
  await expect(co.getByTestId("cabinet-role")).toHaveAttribute("data-role", "owner");
  await expect(co.getByTestId("log-rows")).toContainText("вышел из книги");
  await expect(co.locator('[data-testid="member"][data-role="editor"]')).toHaveCount(0);
  await co.context().close();
});
