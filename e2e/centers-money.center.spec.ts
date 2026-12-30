// Ц7 (флаг centers_v1, docs/v3/CENTERS.md §8, §14.3): деньги центра и две ссылки, на телефоне.
//   1) пустой баланс → «Купить книги»: 30 штук дешевле, сумма до нажатия → демо-счёт и PDF; команда видит счёт, но по PIN не оплатит;
//   2) книги пришли → подарок: ссылка, страница получателя (кто платит — сразу), вход, книга семьи; второй раз ссылка не работает;
//   3) отзыв возвращает книгу на баланс, у получателя — «ссылка больше не работает»;
//   4) ссылка общины: −15 % видно до нажатия, книга начинается, центр видит только число.
// «Оплачено» со свежим кодом — app/center/balance/flow.test.ts: сотрудников команды заводит только проект staff. Здесь баланс пополняет база.
import { expect, test, type Page } from "@playwright/test";
import { CENTERS_ON, addMember, db, enterByEmail, must, newCenter, tidy } from "./centers-support";
import { adminLogin, agreeConsent, typedEarly } from "./support";

test.describe.configure({ mode: "serial" });
test.use({ viewport: { width: 390, height: 844 }, extraHTTPHeaders: { "x-forwarded-for": "198.51.100.77" } });
test.beforeEach(() => test.skip(!CENTERS_ON, "centers_v1 выключен"));

/** С1: страна — до имён; у книги по ссылке уже стоит страна центра. */
async function country(p: Page) {
  await expect(p.getByTestId("start-country")).toHaveValue("KZ");
  await p.getByTestId("start-country-next").click();
}

const num = (s: string) => Number(s.replace(/\D/g, ""));

test("центр: счёт, баланс, подарок, отзыв и ссылка общины", async ({ page, browser, baseURL }) => {
  test.setTimeout(300_000);
  const run = `${test.info().project.name}-${Date.now().toString(36)}`;
  const mail = `money-${run}@e2e.test`;
  const name = `Дом культуры ${run}`;
  const visitor = async (ip: string) => {
    const ctx = await browser.newContext({ baseURL: baseURL!, extraHTTPHeaders: { "x-forwarded-for": ip }, viewport: { width: 390, height: 844 } });
    return { ctx, p: await ctx.newPage() };
  };

  await page.goto("/center");
  await enterByEmail(page, mail);
  await expect(page.getByTestId("auth-code")).toHaveCount(0);
  const org = await newCenter(name);
  await addMember(org, mail, "manager");

  await test.step("пустой баланс объясняет первый шаг", async () => {
    await page.goto("/center/balance");
    await expect(page.getByTestId("balance-now")).toHaveAttribute("data-left", "0");
    await tidy(page, "70-balance-empty");
    await page.goto("/center/links");
    await expect(page.getByTestId("gift-empty")).toBeVisible();
    await expect(page.getByTestId("gift-form")).toHaveCount(0);
  });

  await test.step("#2092: количество, набранное до загрузки скриптов, — сразу в сумме, счёт можно взять", async () => {
    const qty = page.locator("[data-item=book] input");
    await typedEarly(page, "/center/balance/buy", page.getByTestId("buy-go"), () => qty.fill("3"));
    await expect(qty).toHaveValue("3");
    await expect.poll(async () => num(await page.getByTestId("buy-total").innerText())).toBe(3 * 11_920);
  });

  await test.step("количество: от 30 книг дешевле, сумма до нажатия", async () => {
    await page.goto("/center/balance");
    await page.getByTestId("balance-buy").click();
    await expect(page.getByTestId("buy-form")).toBeVisible();
    await expect(page.getByTestId("buy-go")).toBeDisabled();
    const qty = page.locator("[data-item=book] input");
    await qty.fill("29");
    await expect.poll(async () => num(await page.getByTestId("buy-total").innerText())).toBe(29 * 11_920);
    await page.locator("[data-item=book] button").last().click();
    await expect.poll(async () => num(await page.getByTestId("buy-total").innerText())).toBe(30 * 10_430);
    await tidy(page, "71-buy");
    await page.getByTestId("buy-go").click();
    await expect(page).toHaveURL(/\/center\/balance\?/);
    await expect(page.locator("[data-invoice=issued]")).toHaveCount(1);
    await expect(page.getByTestId("balance-now")).toHaveAttribute("data-left", "0"); // счёт — ещё не книги
    await tidy(page, "72-invoice");
  });

  const [inv] = await must<{ id: string; total_kzt: number; demo: boolean }[]>("счёт", db().from("org_invoices").select("id, total_kzt, demo").eq("org_id", org));
  expect(inv).toMatchObject({ total_kzt: 312_900, demo: true });

  await test.step("PDF счёта — своему руководителю, чужому нет", async () => {
    const href = (await page.getByTestId("invoice-pdf").first().getAttribute("href"))!;
    const pdf = await page.request.get(href);
    expect(pdf.status()).toBe(200);
    expect(pdf.headers()["content-type"]).toContain("application/pdf");
    expect((await pdf.body()).subarray(0, 5).toString()).toBe("%PDF-");
    const { ctx, p } = await visitor("198.51.100.78");
    expect((await p.request.get(href)).status()).not.toBe(200);
    await ctx.close();
  });

  await test.step("команда видит счёт; по общему PIN не оплатить", async () => {
    const { ctx, p } = await visitor("198.51.100.79");
    await adminLogin(p, "/admin");
    await p.goto("/admin/centers/invoices");
    const card = p.getByTestId("invoices-waiting").locator("li", { hasText: name });
    await card.locator("summary").click();
    await tidy(p, "73-admin-invoices");
    await card.getByRole("button", { name: "Оплачено" }).click();
    await p.waitForLoadState("networkidle");
    const [still] = await must<{ status: string }[]>("счёт", db().from("org_invoices").select("status").eq("id", inv!.id));
    expect(still!.status).toBe("issued");
    await ctx.close();
  });

  await must("баланс", db().from("org_balance").upsert({ org_id: org, unit: "book", available: 4, held: 0 }));
  await must(
    "журнал",
    db().from("org_balance_log").insert({ org_id: org, unit: "book", kind: "grant", d_available: 4, d_held: 0, after_available: 4, after_held: 0, idem: `e2e:${org}`, actor: "e2e", reason: "проверка" }),
  );

  const gift = async (who: string) => {
    await page.goto("/center/links");
    await page.getByTestId("gift-form").locator("[name=name]").fill(who);
    await page.getByTestId("gift-form").locator("button[type=submit]").click();
    const card = page.getByTestId("gift-list").locator("li", { hasText: who });
    await expect(card).toHaveAttribute("data-gift", "created");
    return new URL((await card.getByTestId("gift-url").innerText()).trim()).pathname;
  };

  await test.step("подарок: ссылка → страница → вход → книга семьи", async () => {
    const who = `Роза Примерова ${run}`;
    const path = await gift(who);
    await tidy(page, "74-links-gift");
    const { ctx, p } = await visitor("198.51.100.80");
    await p.goto(path);
    await expect(p.getByTestId("link-gift")).toBeVisible();
    await expect(p.getByTestId("link-pays")).toContainText(name);
    await tidy(p, "75-gift-page");
    await p.getByTestId("link-start").click();
    await enterByEmail(p, `gift-${run}@e2e.test`);
    await expect(p).toHaveURL(/\/start/);
    await country(p);
    await expect(p.getByTestId("link-note")).toBeVisible();
    await page.goto("/center/links");
    await expect(page.locator("[data-gift=opened]", { hasText: who })).toHaveCount(1);
    await p.getByLabel(/Имя, как зовут в семье/).fill("Пример Рассказчиков");
    await agreeConsent(p);
    await p.getByRole("button", { name: "Создать книгу" }).click();
    await expect(p.getByRole("heading", { name: "Книга создана ✓" })).toBeVisible();
    await p.goto(path);
    await expect(p.getByTestId("link-used")).toBeVisible();
    await ctx.close();
    await page.goto("/center/links");
    await expect(page.locator("[data-gift=started]", { hasText: who })).toHaveCount(1);
  });

  await test.step("отзыв возвращает книгу на баланс", async () => {
    const who = `Виктор Примеров ${run}`;
    const path = await gift(who);
    await page.goto("/center/balance");
    await expect(page.getByTestId("balance-now")).toHaveAttribute("data-left", "2");
    await expect(page.getByTestId("balance-low")).toBeVisible();
    await tidy(page, "76-balance");
    await page.goto("/center/links");
    const card = page.getByTestId("gift-list").locator("li", { hasText: who });
    await card.locator("summary").click();
    await card.locator("form button[type=submit]").click();
    await expect(card).toHaveAttribute("data-gift", "revoked");
    await tidy(page, "77-links-statuses");
    const { ctx, p } = await visitor("198.51.100.81");
    await p.goto(path);
    await expect(p.getByTestId("link-gone")).toBeVisible();
    await tidy(p, "78-link-gone");
    await ctx.close();
    await page.goto("/center/balance");
    await expect(page.getByTestId("balance-now")).toHaveAttribute("data-left", "3");
  });

  await test.step("ссылка общины: скидка видна, книга семьи, центру — только число", async () => {
    await page.goto("/center/links?tab=community");
    await page.getByTestId("community-form").locator("button[type=submit]").click();
    const url = page.getByTestId("community-url");
    await expect(url).toBeVisible();
    const path = new URL((await url.innerText()).trim()).pathname;
    await tidy(page, "79-links-community");
    const { ctx, p } = await visitor("198.51.100.82");
    await p.goto(path);
    await expect(p.getByTestId("link-community")).toBeVisible();
    await expect(p.locator("body")).toContainText(/15\s*%/);
    await tidy(p, "80-community-page");
    await p.getByTestId("link-start").click();
    await expect(p).toHaveURL(/\/start/);
    await country(p);
    await expect(p.getByTestId("link-note")).toBeVisible();
    await p.getByLabel(/Имя, как зовут в семье/).fill("Пример Общинный");
    await agreeConsent(p);
    await p.getByRole("button", { name: "Создать книгу" }).click();
    await expect(p.getByRole("heading", { name: "Книга создана ✓" })).toBeVisible();
    await ctx.close();
    await page.goto("/center/links?tab=community");
    await expect(page.getByTestId("community-count")).toHaveAttribute("data-n", "1");
    await expect(page.locator("main")).not.toContainText("Общинный");
  });
});
