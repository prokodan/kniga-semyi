// Т7а (#1040, флаг accounts_v1): /account/security на телефоне — вход по коду (dev-код на экране) → «Мои сессии» → вторая
// сессия в другом браузере → «Выйти на этом устройстве» → смена почты двумя кодами (devCodes) → «Выйти везде» → /login.
// Почты — выдуманные, своя на прогон и проект; у проекта свой адрес x-forwarded-for — лимит «20 кодов на IP в час» общий у
// всех спеков (сайт за localhost видит один IP «unknown»).
import { expect, test, type BrowserContext, type Page } from "@playwright/test";

const stamp = () => `${test.info().project.name}-${Date.now().toString(36)}`;
const IP = () => `198.51.100.${test.info().project.name === "pixel" ? 42 : 41}`;

async function onIp(ctx: BrowserContext) {
  await ctx.setExtraHTTPHeaders({ "x-forwarded-for": IP() });
}

async function login(page: Page, email: string) {
  await page.getByTestId("auth-email").fill(email);
  await page.getByTestId("auth-send").click();
  const hint = page.getByTestId("dev-code");
  await expect(hint).toBeVisible();
  const code = ((await hint.locator("strong").textContent()) ?? "").trim();
  expect(code).toMatch(/^\d{6}$/);
  await page.getByTestId("auth-code").fill(code);
  await page.getByTestId("auth-verify").click();
}

/** Кнопки и поля на телефоне — не ниже 48 px. */
async function tall(page: Page, testIds: string[]) {
  for (const id of testIds) {
    const box = await page.getByTestId(id).first().boundingBox();
    expect(box, id).not.toBeNull();
    expect(box!.height, `${id}: высота`).toBeGreaterThanOrEqual(48);
  }
}

test("безопасность аккаунта: сессии, выйти на устройстве, смена почты двумя кодами, выйти везде", async ({ page, browser }) => {
  const s = stamp();
  const me = `sec-${s}@e2e.test`;
  const next = `nsec-${s}@e2e.test`;
  await onIp(page.context());

  await test.step("вход по коду → /account/security: одна сессия — это устройство", async () => {
    await page.goto("/account/security");
    await expect(page).toHaveURL(/\/login\?next=%2Faccount%2Fsecurity/);
    await login(page, me);
    await expect(page).toHaveURL(/\/account\/security$/);
    await expect(page.getByRole("heading", { name: "Безопасность" })).toBeVisible();
    await expect(page.getByTestId("security-email")).toContainText("s•••@e•••.test");
    await expect(page.getByTestId("session-current")).toHaveCount(1);
    await expect(page.getByTestId("session")).toHaveCount(0);
    await expect(page.getByTestId("reauth-state")).toContainText("Вы только что подтвердили вход кодом");
    // предупреждения «почта не принимает письма» нет
    await expect(page.getByTestId("email-bounced")).toHaveCount(0);
    // #1057: прежний ящик не открывается — в кабинете прямо сказано, что смена через поддержку
    await expect(page.getByTestId("email-lost")).toContainText("Напишите в поддержку");
    await expect(page.getByTestId("email-lost").getByRole("link")).toHaveAttribute("href", /^mailto:/);
    expect(await page.content()).not.toContain(me);
  });

  const other = await browser.newContext();
  await onIp(other);
  const p2 = await other.newPage();

  await test.step("вторая сессия в другом браузере видна в списке; «Выйти на этом устройстве» её завершает", async () => {
    await p2.goto("/login?next=%2Faccount");
    await login(p2, me);
    await expect(p2).toHaveURL(/\/account$/);

    await page.reload();
    await expect(page.getByTestId("session")).toHaveCount(1);
    await tall(page, ["session-revoke", "logout-all", "change-email-open"]);
    await page.getByTestId("session-revoke").click();
    await expect(page.getByTestId("session")).toHaveCount(0);
    await expect(page.getByTestId("session-current")).toHaveCount(1);

    await p2.goto("/account");
    await expect(p2).toHaveURL(/\/login/);
  });

  await test.step("смена почты: два кода (на прежний и новый адрес) → новая почта", async () => {
    await page.getByTestId("change-email-open").click();
    await page.getByTestId("change-email-input").fill(next);
    await tall(page, ["change-email-input", "change-email-send"]);
    await page.getByTestId("change-email-send").click();
    const dev = page.getByTestId("dev-change-codes");
    await expect(dev).toBeVisible();
    const [oldCode, newCode] = (await dev.locator("strong").allTextContents()).map((t) => t.trim());
    expect(oldCode).toMatch(/^\d{6}$/);
    expect(newCode).toMatch(/^\d{6}$/);
    await page.getByTestId("change-email-old-code").fill(oldCode!);
    await page.getByTestId("change-email-new-code").fill(newCode!);
    await tall(page, ["change-email-old-code", "change-email-new-code", "change-email-confirm"]);
    await page.getByTestId("change-email-confirm").click();
    await expect(page.getByTestId("change-email-done")).toContainText("n•••@e•••.test");
    await page.reload();
    await expect(page.getByTestId("security-email")).toContainText("n•••@e•••.test");
    expect(await page.content()).not.toContain(next);
  });

  await test.step("«Выйти везде» → /login; кабинет снова просит вход; вход новой почтой — тот же аккаунт", async () => {
    await page.getByTestId("logout-all").click();
    await expect(page.getByTestId("logout-all-confirm")).toBeVisible();
    await tall(page, ["logout-all-yes"]);
    await page.getByTestId("logout-all-yes").click();
    await expect(page).toHaveURL(/\/login/);
    await page.goto("/account/security");
    await expect(page).toHaveURL(/\/login\?next=%2Faccount%2Fsecurity/);
    await login(page, next);
    await expect(page).toHaveURL(/\/account\/security$/);
    await expect(page.getByTestId("session-current")).toHaveCount(1);
  });

  // нет горизонтальной прокрутки на телефоне
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
  await other.close();
});
