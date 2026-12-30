// Ц3 (флаг centers_v1, docs/v3/CENTERS.md §12.5): новый центр — от /centers до «Работает» и первых шагов, на телефоне.
//   1) /centers и главная: «Подключить центр»; цен и процентов на странице нет;
//   2) почта и код → страна: Россия закрыта и на экране; Казахстан → форма; ошибка оставляет написанное;
//   3) на проверке: оформление и пример открыты, а книги, планшеты и сотрудники — нет;
//   4) логотип: SVG под именем .png не проходит, настоящий PNG виден в предпросмотре;
//   5) команда: почта маской, Россию не подтвердить, «Подтвердить» — центр работает, вторую заявку «Отклонить» с причиной;
//   6) первые шаги: пропустить сотрудников, дальше — планшет.
import { expect, test, type Page } from "@playwright/test";
import { CENTERS_ON, db, enterByEmail, must, tidy } from "./centers-support";
import { adminLogin } from "./support";

test.describe.configure({ mode: "serial" });
test.use({ viewport: { width: 390, height: 844 } });
test.beforeEach(() => test.skip(!CENTERS_ON, "centers_v1 выключен"));

// 1×1 PNG: сервер перекодирует его сам
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");
const MONEY = /[₸₩$€]|\d\s*%/;

const sel = (page: Page) => page.getByTestId("center-start-country").locator("select[name=country]");
async function country(page: Page, id: string) {
  await sel(page).selectOption(id);
  await page.getByTestId("center-start-country").getByRole("button").click();
  // страна подключения другая — один раз переспрашиваем
  const sure = page.getByTestId("center-start-sure");
  await expect(sure.or(page.getByTestId("center-apply")).or(page.getByTestId("center-start-closed"))).toBeVisible();
  if (await sure.isVisible()) await sure.getByRole("button").click();
}

test("центр: заявка, оформление, подтверждение, первые шаги", async ({ page, browser, baseURL }) => {
  test.setTimeout(240_000);
  const project = test.info().project.name;
  const run = `${project}-${Date.now().toString(36)}`;
  const ip = { "x-forwarded-for": project === "pixel" ? "198.51.100.67" : "198.51.100.66" };
  const name = `Дом культуры ${run}`;
  await page.setExtraHTTPHeaders(ip);

  await test.step("/centers и главная: «Подключить центр», цен нет", async () => {
    await page.goto("/");
    await expect(page.getByRole("link", { name: "Подключить центр" }).first()).toHaveAttribute("href", /\/centers/);
    await page.goto("/centers");
    expect(await page.locator("body").innerText()).not.toMatch(MONEY);
    await expect(page.locator("main").getByRole("link", { name: "Войти" }).first()).toHaveAttribute("href", "/center");
    await tidy(page, "20-centers");
    await page.locator("main").getByRole("link", { name: "Подключить центр" }).first().click();
    await expect(page).toHaveURL(/\/centers\/start$/);
  });

  await test.step("вход, страна: Россия закрыта", async () => {
    await tidy(page, "21-start-login");
    await enterByEmail(page, `apply-${run}@e2e.test`);
    await expect(page.getByTestId("center-start-country")).toBeVisible();
    await tidy(page, "22-start-country");
    await country(page, "RU");
    await expect(page.getByTestId("center-start-closed")).toBeVisible();
    await expect(page.getByTestId("center-apply")).toHaveCount(0);
    await tidy(page, "23-start-closed");
    await page.goto("/centers/start");
    await country(page, "KZ");
  });

  await test.step("форма: ошибка не стирает написанное; заявка ушла", async () => {
    const form = page.getByTestId("center-apply");
    await form.locator("[name=name]").fill(`${name} www.example.org`);
    await form.locator("[name=city]").fill("Алматы");
    await form.locator("[name=contact]").fill("Айгуль Примерова");
    await form.locator("[name=phone]").fill("+7 700 000 00 00");
    await form.locator("button[type=submit]").click();
    await expect(page.getByTestId("center-apply-error")).toHaveAttribute("data-error", "name");
    await expect(form.locator("[name=city]")).toHaveValue("Алматы");
    await tidy(page, "24-start-form");
    await form.locator("[name=name]").fill(name);
    await form.locator("button[type=submit]").click();
    await expect(page).toHaveURL(/\/center$/);
    await expect(page.getByTestId("center-where")).toContainText(name);
    await tidy(page, "25-review");
  });

  const [org] = await must<{ id: string; status: string }[]>("центр", db().from("orgs").select("id, status").eq("name", name));
  expect(org!.status).toBe("review");

  await test.step("на проверке: пример и первые шаги открыты, планшет, люди и книги — нет", async () => {
    await page.goto("/center/example");
    await expect(page.getByTestId("center-example-note")).toBeVisible();
    await tidy(page, "26-example");
    await page.goto("/center/setup");
    await expect(page.locator("[data-step=look]")).toHaveAttribute("aria-current", "step");
    for (const s of ["people", "tablet", "book"]) await expect(page.locator(`[data-step=${s}]`)).toContainText("Откроется после подтверждения");
    await tidy(page, "27-setup-review");
    for (const path of ["/center/tablets", "/center/settings/people", "/center/books"]) {
      await page.goto(path);
      await expect(page.locator("main form"), path).toHaveCount(0);
    }
    await page.goto("/centers/start");
    await expect(page.getByTestId("center-start-have")).toBeVisible(); // вторая заявка рядом не заводится
  });

  await test.step("оформление и логотип", async () => {
    await page.goto("/center/settings/brand?setup=1");
    // #1958: название цвета помещается в свою рамку
    const colors = page.locator("label:has(input[name=color])");
    await expect(colors.first()).toBeVisible();
    expect(await colors.evaluateAll((all) => all.filter((x) => x.scrollWidth > x.clientWidth).map((x) => x.textContent))).toEqual([]);
    const file = page.getByTestId("center-logo-form").locator("input[type=file]");
    const send = page.getByTestId("center-logo-form").locator("button[type=submit]");
    await file.setInputFiles({ name: "logo.png", mimeType: "image/png", buffer: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"/>') });
    await send.click();
    await expect(page.getByTestId("center-logo-error")).toBeVisible();
    await file.setInputFiles({ name: "logo.png", mimeType: "image/png", buffer: PNG });
    await send.click();
    await expect(page.getByTestId("center-brand-preview").getByTestId("center-brand-logo")).toBeVisible();
    await page.getByTestId("center-brand-form").locator("[name=greeting_ru]").fill("Здравствуйте! Рады вам");
    await expect(page.getByTestId("center-brand-preview")).toContainText("Рады вам");
    await tidy(page, "28-brand");
    await page.getByTestId("center-brand-save").click();
    await expect(page).toHaveURL(/\/center\/setup$/);
    await expect(page.locator("[data-step=look]")).toHaveAttribute("data-state", "done");
    await expect(page.locator("[data-step=langs]")).toHaveAttribute("data-state", "done");
  });

  await test.step("команда: Россию не подтвердить, эту заявку — да", async () => {
    const ctx = await browser.newContext({ baseURL: baseURL!, extraHTTPHeaders: ip, viewport: { width: 390, height: 844 } });
    const admin = await ctx.newPage();
    await adminLogin(admin, "/admin");
    await db().from("orgs").update({ country: "RU" }).eq("id", org!.id);
    await admin.goto("/admin/centers/requests");
    const card = admin.locator(`[data-org=${org!.id}]`);
    await expect(card).toContainText(name);
    await expect(card).not.toContainText(`apply-${run}@e2e.test`);
    await expect(card).not.toContainText("Примерова");
    const yes = card.getByRole("button", { name: "Подтвердить" });
    await expect(yes).toBeDisabled();
    await yes.evaluate((b: HTMLButtonElement) => (b.disabled = false)); // кнопку вернули руками — сервер отказывает
    await yes.click();
    await expect(admin.getByText("Центры в России пока не подтверждаем").first()).toBeVisible();
    const [still] = await must<{ status: string }[]>("центр", db().from("orgs").select("status").eq("id", org!.id));
    expect(still!.status).toBe("review");
    await db().from("orgs").update({ country: "KZ" }).eq("id", org!.id);
    await admin.goto("/admin/centers/requests");
    await tidy(admin, "29-admin-requests");
    await yes.click();
    await expect(admin.getByText("Центр подтверждён")).toBeVisible();
    await expect(card).toHaveCount(0);
    await ctx.close();
  });

  await test.step("работает: первые шаги, сотрудников пропустить", async () => {
    await page.goto("/center/setup");
    const people = page.locator("[data-step=people]");
    await expect(people).toHaveAttribute("aria-current", "step");
    await tidy(page, "30-setup");
    await people.getByRole("button").click();
    await expect(page.locator("[data-step=people]")).toHaveAttribute("data-state", "skipped");
    await expect(page.locator("[data-step=tablet]")).toHaveAttribute("aria-current", "step");
    await expect(page.locator("[data-step=tablet]").getByTestId("setup-open")).toHaveAttribute("href", /\/center\/tablets/);
  });
});

test("заявку отклонили: причина в кабинете, подать можно снова", async ({ page, browser, baseURL }) => {
  test.setTimeout(150_000);
  const project = test.info().project.name;
  const run = `${project}-n${Date.now().toString(36)}`;
  const ip = { "x-forwarded-for": project === "pixel" ? "198.51.100.69" : "198.51.100.68" };
  const name = `Клуб ${run}`;
  await page.setExtraHTTPHeaders(ip);
  await page.goto("/centers/start");
  await enterByEmail(page, `decline-${run}@e2e.test`);
  await country(page, "KZ");
  const form = page.getByTestId("center-apply");
  await form.locator("[name=name]").fill(name);
  await form.locator("[name=city]").fill("Астана");
  await form.locator("[name=contact]").fill("Марат Примеров");
  await form.locator("[name=phone]").fill("+7 700 000 00 01");
  await form.locator("button[type=submit]").click();
  await expect(page).toHaveURL(/\/center$/);

  const ctx = await browser.newContext({ baseURL: baseURL!, extraHTTPHeaders: ip });
  const admin = await ctx.newPage();
  await adminLogin(admin, "/admin");
  await admin.goto("/admin/centers/requests");
  const card = admin.locator("[data-org]").filter({ hasText: name });
  await card.locator("summary").click();
  await card.locator("[name=reason]").fill("Напишите полное название");
  await card.getByRole("button", { name: "Да, отклонить" }).click();
  await expect(admin.getByText("Заявка отклонена")).toBeVisible();
  await ctx.close();

  await page.goto("/center");
  await expect(page.locator("main")).toContainText("Напишите полное название");
  await tidy(page, "31-declined");
  await page.goto("/centers/start");
  await expect(page.getByTestId("center-start-country")).toBeVisible();
});
