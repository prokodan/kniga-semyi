// П3 (#2163, docs/v3/PRINT.md §5–§7, флаг print_partners_v1): админка печати целиком — партнёр от черновика до паузы, заказ по шагам, поддержка без
// цен, кабинет партнёра глазами команды. Телефон 390 px (проект saas) и компьютер (saas-supabase-js): у каждого шарда своя локальная база.
// Снимки экранов — e2e-screens/print-admin/ (артефакт прогона). Почты и типография выдуманные, спек убирает за собой.
import { mkdirSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { enterCode } from "./auth-code";
import { pgQuery } from "./plain-db";
import { adminLogin } from "./support";

const run = Date.now().toString(36);
const BOSS = `print-boss-${run}@e2e.test`;
const HELP = `print-help-${run}@e2e.test`;
const NAME = `Тестовая типография ${run}`;

test.describe.configure({ mode: "serial" });

const cleanStaff = async () => {
  await pgQuery("delete from public.break_glass_grants");
  await pgQuery("delete from public.support_email_changes");
  await pgQuery("delete from public.staff");
};
test.beforeAll(cleanStaff);
test.afterAll(cleanStaff);

let phone = true;
test.beforeEach(async ({ page }, info) => {
  phone = info.project.name === "saas";
  await page.setViewportSize(phone ? { width: 390, height: 844 } : { width: 1280, height: 900 });
  // свой адрес: лимит «20 кодов на IP в час» у спеков общий
  await page.context().setExtraHTTPHeaders({ "x-forwarded-for": phone ? "198.51.100.63" : "198.51.100.64" });
});

/** Снимок на просмотр и заодно: ничего не вылезает за ширину экрана. */
async function shot(page: Page, name: string) {
  const wide = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(wide, `${name}: горизонтальная прокрутка`).toBeLessThanOrEqual(0);
  mkdirSync("e2e-screens/print-admin", { recursive: true });
  await page.screenshot({ path: `e2e-screens/print-admin/${phone ? "390" : "1280"}-${name}.jpg`, type: "jpeg", quality: 60, fullPage: true });
}

async function staffLogin(page: Page, email: string, next: string) {
  await page.context().clearCookies();
  await page.goto(`/login?next=${encodeURIComponent(next)}`);
  await page.getByTestId("auth-email").fill(email);
  await page.getByTestId("auth-send").click();
  const code = ((await page.getByTestId("dev-code").locator("strong").textContent()) ?? "").trim();
  await enterCode(page, code);
  await expect(page).not.toHaveURL(/\/login/);
}

async function addStaff(page: Page, email: string, role: string) {
  await page.goto("/admin/staff");
  const form = page.locator('form:has(input[name="email"])');
  await form.locator('input[name="email"]').fill(email);
  await form.locator('select[name="role"]').selectOption({ label: role });
  await form.getByRole("button", { name: "Сохранить" }).click();
  await expect(page.getByText(`Сотрудник с ролью «${role}» сохранён`)).toBeVisible();
}

/** Заказ у партнёра — как после оплаты семьи. Просрочен: партнёр не принял его за 24 рабочих часа. */
async function newOrder(partnerId: string, late = false): Promise<{ id: string; number: number }> {
  const at = new Date(Date.now() - (late ? 30 : 0) * 86_400_000).toISOString();
  const rows = await pgQuery<{ id: string; number: string }>(
    `insert into public.print_orders (source, order_id, demo, country, kind, copies, pages, pages_bw, pages_color, pages_photo, partner_id, partner_sum, partner_currency, lead_days, status, assigned_at, created_at)
     values ('family', gen_random_uuid(), true, 'KZ', 'standard', 2, 132, 92, 24, 16, $1, 27400, 'KZT', 7, 'new', $2, $2) returning id, number`,
    [partnerId, at],
  );
  return { id: rows[0]!.id, number: Number(rows[0]!.number) };
}

const status = (page: Page) => page.getByTestId("order-state");
/** «Отметить за партнёра»: раскрыть и нажать шаг (опасный — через вопрос). */
async function markFor(page: Page, move: string, o: { reason?: string; fill?: Record<string, string> } = {}) {
  await page.getByTestId("partner-steps").locator("> summary").click();
  const step = page.getByTestId(`move-${move}`);
  if (await step.locator("summary").count()) await step.locator("summary").click();
  if (o.reason) await step.getByLabel("Причина").fill(o.reason);
  for (const [name, value] of Object.entries(o.fill ?? {})) await step.locator(`[name="${name}"]`).fill(value);
  await step.locator('button[type="submit"]').click();
}

test("админка печати: партнёр, цены, заказ по шагам, поддержка без цен", async ({ page }) => {
  test.setTimeout(300_000);
  let partnerId = "";

  await test.step("сотрудники: суперадмин и поддержка", async () => {
    await adminLogin(page, "/admin/staff");
    await addStaff(page, BOSS, "суперадмин");
    await staffLogin(page, BOSS, "/admin/staff");
    await addStaff(page, HELP, "поддержка");
  });

  await test.step("пустые экраны говорят, что делать дальше", async () => {
    await page.goto("/admin/print");
    await expect(page.getByTestId("print-tabs")).toBeVisible();
    await shot(page, "01-zakazy-pusto");
    await page.goto("/admin/print/partners");
    await shot(page, "02-partnery-pusto");
  });

  await test.step("партнёр заводится черновиком, карточка ведёт по шагам", async () => {
    await page.getByTestId("partner-name").fill(NAME);
    await page.getByTestId("partner-create").click();
    await expect(page.getByRole("heading", { name: NAME, level: 1 })).toBeVisible();
    partnerId = new URL(page.url()).pathname.split("/").pop()!;
    await expect(page.getByTestId("partner-state")).toHaveAttribute("data-status", "draft");
    const add = page.getByTestId("country-add");
    await add.locator('[name="priority"]').fill("10");
    await add.getByRole("button", { name: "Добавить страну" }).click();
    await expect(page.locator('[data-country="KZ"][data-kind="standard"]')).toBeVisible();
    await add.locator('[name="country"]').fill("KG");
    await add.locator('[name="kind"]').selectOption("standard");
    await add.locator('[name="priority"]').fill("20");
    await add.getByRole("button", { name: "Добавить страну" }).click();
    await expect(page.locator('[data-country="KG"][data-kind="standard"]')).toBeVisible();
    await page.getByTestId("partner-activate").click();
    await expect(page.getByTestId("partner-state")).toHaveAttribute("data-status", "active");
    await shot(page, "03-partner");
  });

  await test.step("пауза спрашивает причину и показывает её; снять можно сразу", async () => {
    await page.getByTestId("partner-pause").locator("summary").click();
    await page.getByTestId("partner-pause").getByLabel("Причина").fill("Меняют станок");
    await shot(page, "04-pauza");
    await page.getByRole("button", { name: "Да, на паузу" }).click();
    await expect(page.getByTestId("partner-state")).toHaveAttribute("data-status", "paused");
    await expect(page.getByTestId("partner-state")).toContainText("Меняют станок");
    await page.getByTestId("partner-activate").click();
    await expect(page.getByTestId("partner-state")).toHaveAttribute("data-status", "active");
    await page.goto("/admin/print/partners");
    await expect(page.locator(`[data-partner="${partnerId}"]`)).toContainText("Кыргызстан");
    await shot(page, "05-partnery");
  });

  const late = await newOrder(partnerId, true);
  const order = await newOrder(partnerId);

  await test.step("очередь открывается на просрочках, номер ищется", async () => {
    await page.goto("/admin/print");
    await expect(page.locator(`[data-order="${late.number}"]`)).toContainText("Не принят");
    await expect(page.locator(`[data-order="${order.number}"]`)).toHaveCount(0);
    await shot(page, "06-prosrocheny");
    await page.getByTestId("print-tabs").getByRole("link", { name: /Новые/ }).click();
    await expect(page.locator(`[data-order="${order.number}"]`)).toBeVisible();
    await shot(page, "07-novye");
    await page.getByTestId("print-search").fill(String(order.number));
    await page.getByRole("button", { name: "Показать" }).click();
    await expect(page).toHaveURL(new RegExp(order.id));
    await expect(status(page)).toHaveAttribute("data-status", "new");
    await expect(page.getByTestId("order-money")).toContainText("27");
    await shot(page, "08-zakaz");
  });

  await test.step("партнёр нашёл ошибку в файле, мы вернули на проверку, книга ушла в печать", async () => {
    await markFor(page, "accept");
    await expect(status(page)).toHaveAttribute("data-status", "accepted");
    await markFor(page, "file_problem", { reason: "Не хватает вылетов" });
    await expect(status(page)).toHaveAttribute("data-status", "file_problem");
    await expect(status(page)).toContainText("Не хватает вылетов");
    await shot(page, "09-problema");
    await page.getByTestId("move-file_fixed").getByRole("button").click();
    await expect(status(page)).toHaveAttribute("data-status", "accepted");
    await markFor(page, "file_ok");
    await markFor(page, "start_print");
    await expect(status(page)).toHaveAttribute("data-status", "printing");
    await expect(page.getByTestId("order-cancel")).toHaveCount(0);
    await markFor(page, "ready");
    await markFor(page, "send", { fill: { tracking: "KZ000", carrier: "Почта" } });
    await expect(status(page)).toHaveAttribute("data-status", "sent");
    await expect(page.getByText("KZ000")).toBeVisible();
    await shot(page, "10-otpravlen");
  });

  await test.step("старая вкладка не проводит шаг второй раз", async () => {
    const old = await page.context().newPage();
    await old.setViewportSize(page.viewportSize()!);
    await old.goto(`/admin/print/orders/${late.id}`);
    await page.goto(`/admin/print/orders/${late.id}`);
    await markFor(page, "accept");
    await expect(status(page)).toHaveAttribute("data-status", "accepted");
    await markFor(old, "decline", { reason: "Нет бумаги" });
    await expect(status(old)).toHaveAttribute("data-status", "accepted");
    await expect(old.getByRole("alert").first()).toBeVisible();
    await old.close();
  });

  await test.step("цены: раздел открыт суперадмину", async () => {
    await page.goto("/admin/print/prices");
    await expect(page.getByRole("heading", { name: "Цены печати", level: 1 })).toBeVisible();
    await shot(page, "11-ceny");
  });

  await test.step("кабинет партнёра глазами команды: смотрим и выходим", async () => {
    await page.goto(`/admin/print/partners/${partnerId}`);
    await page.getByTestId("open-cabinet").click();
    await expect(page).toHaveURL(/\/print$/);
    await shot(page, "12-kabinet");
    await page.goto(`/admin/print/partners/${partnerId}`);
    await expect(page.getByTestId("print-viewing")).toBeVisible();
    await page.getByRole("button", { name: "Выйти из просмотра" }).click();
    await expect(page.getByTestId("print-viewing")).toHaveCount(0);
  });

  await test.step("поддержка видит заказы без цен, а партнёров и цены — нет", async () => {
    await staffLogin(page, HELP, "/admin/print");
    await page.goto(`/admin/print/orders/${order.id}`);
    await expect(status(page)).toBeVisible();
    await expect(page.getByTestId("order-money")).toHaveCount(0);
    expect((await page.content()).replace(/\s/g, "")).not.toContain("27400");
    await shot(page, "13-zakaz-podderzhka");
    for (const path of ["/admin/print/partners", `/admin/print/partners/${partnerId}`, "/admin/print/prices"]) expect((await page.goto(path))?.status(), path).toBe(404);
  });
});
