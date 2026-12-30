// Ц8 (флаг centers_v1, docs/v3/CENTERS.md §8.6, §12.2, §12.5): обращения, печать и статистика центра, на телефоне и планшете.
//   1) «Написать нам» → ответ из админки → центр читает ответ; сотрудник тему «Оплата» не видит;
//   2) готовая книга → «Заказать печать» → в печати → отправлена → вручена, единицы списаны один раз;
//   3) статистика: числа как в базе, файл для Excel.
// Почта, имена и адрес выдуманы. Расчёт месяцев, отмена и отказы — app/center/help/flow.test.ts и lib/db/centers/care/care.test.ts.
import { expect, test, type Page } from "@playwright/test";
import { LIFE_BLOCKS } from "../lib/types";
import { bookFromTablet, pairTablet } from "./centers-books-support";
import { addMember, CENTERS_ON, db, enterByEmail, must, newCenter, tidy } from "./centers-support";
import { printOurselves } from "./print-center-support";
import { adminLogin } from "./support";

test.use({ viewport: { width: 390, height: 844 }, extraHTTPHeaders: { "x-forwarded-for": "198.51.100.93" } });
test.beforeEach(() => test.skip(!CENTERS_ON, "centers_v1 выключен"));

test("центр: обращение, заявка на печать, статистика", async ({ page, browser, baseURL }) => {
  test.setTimeout(300_000);
  const run = `${test.info().project.name}-${Date.now().toString(36)}`;
  const name = `Музей примеров ${run}`;
  const elder = `Пример Печатный ${run}`;
  const mail = `desk-${run}@e2e.test`;
  const context = (ip: string) => browser.newContext({ baseURL: baseURL!, extraHTTPHeaders: { "x-forwarded-for": ip }, viewport: { width: 390, height: 844 } });

  await page.goto("/center");
  await enterByEmail(page, mail);
  await expect(page.getByTestId("center-none")).toBeVisible();
  const org = await newCenter(name);
  await addMember(org, mail, "manager");
  const adminCtx = await context("198.51.100.94");
  const admin = await adminCtx.newPage();
  await adminLogin(admin, "/admin");

  await test.step("статистика пустого центра объясняет первый шаг", async () => {
    await page.goto("/center/stats");
    await expect(page.getByTestId("stats-empty")).toBeVisible();
    await tidy(page, "85-stats-empty");
  });

  await test.step("«Написать нам» → ответ → центр читает", async () => {
    await page.goto("/center/help");
    const form = page.getByTestId("help-form");
    await form.locator("[name=topic]").selectOption("pay");
    await form.locator("[name=text]").fill("Можно ли оплатить счёт частями?");
    await tidy(page, "86-help");
    await form.locator("button[type=submit]").click();
    await expect(page.getByTestId("ticket-status")).toHaveAttribute("data-status", "new");

    await admin.goto("/admin/centers/help");
    const row = admin.getByTestId("tickets-waiting").locator("li", { hasText: name });
    await expect(row).toHaveAttribute("data-ticket", "new");
    await expect(row).not.toContainText("частями");
    await tidy(admin, "87-admin-help");
    await row.getByRole("link").first().click();
    await admin.getByTestId("ticket-answer").locator("[name=text]").fill("Да, выставим два счёта.");
    await tidy(admin, "88-admin-ticket");
    await admin.getByRole("button", { name: "Отправить ответ" }).click();
    await expect(admin).toHaveURL(/\/admin\/centers\/help\?ok=/);

    await page.reload();
    await expect(page.getByTestId("ticket-status")).toHaveAttribute("data-status", "answered");
    await expect(page.getByTestId("ticket-messages").locator("[data-from=team]")).toContainText("два счёта");
    await tidy(page, "89-ticket");
  });

  await test.step("сотрудник тему «Оплата» не видит", async () => {
    const ctx = await context("198.51.100.95");
    const p = await ctx.newPage();
    const staff = `desk-staff-${run}@e2e.test`;
    await p.goto("/center");
    await enterByEmail(p, staff);
    await expect(p.getByTestId("center-none")).toBeVisible();
    await addMember(org, staff, "staff");
    await p.goto("/center/help");
    await expect(p.getByTestId("help-form").locator("option[value=pay]")).toHaveCount(0);
    await expect(p.locator("[data-ticket]")).toHaveCount(0);
    expect((await p.goto(new URL(page.url()).pathname))!.status()).toBe(404);
    await ctx.close();
  });

  // готовая книга и печатные книги на балансе — прямо в локальной базе: запись и покупка — чужие сценарии (Ц5, Ц7)
  const kiosk = await context("198.51.100.96");
  await pairTablet(kiosk, baseURL!, org);
  const family = await bookFromTablet(kiosk.request, elder, { plan: "center", staff: true, screen: false });
  await kiosk.close();
  const teller = await must<{ id: string }>("рассказчик", db().from("storytellers").select("id").eq("family_id", family).single());
  await must("рассказы", db().from("stories").insert(LIFE_BLOCKS.map((block) => ({ family_id: family, storyteller_id: teller.id, block, title: "Пример главы", text_ru: "Пример.", status: "ready" }))));
  await must("баланс центра", db().from("orgs").update({ billing: "balance" }).eq("id", org));
  await must("печатные книги", db().from("org_balance").upsert({ org_id: org, unit: "print", available: 3, held: 0 }));
  await must("журнал", db().from("org_balance_log").insert({ org_id: org, unit: "print", kind: "grant", d_available: 3, d_held: 0, after_available: 3, after_held: 0, idem: `e2e:print:${org}`, actor: "e2e", reason: "проверка" }));
  const units = async () => {
    const b = await must<{ available: number; held: number }>("баланс", db().from("org_balance").select("available, held").eq("org_id", org).eq("unit", "print").single());
    return [b.available, b.held];
  };

  await test.step("готовая книга → «Заказать печать»", async () => {
    await page.goto(`/center/books/${family}`);
    await expect(page.getByTestId("book-print")).toBeVisible();
    await tidy(page, "90-book-print");
    await page.getByTestId("print-go").click();
    const form = page.getByTestId("print-form");
    await form.locator("[name=copies]").fill("2");
    await form.locator("[name=name]").fill("Лим Тестовый");
    await form.locator("[name=phone]").fill("+7 700 000 00 00");
    await form.locator("[name=address]").fill("Алматы, улица Примерная, 1");
    await tidy(page, "91-print-form");
    await form.locator("button[type=submit]").click();
    await expect(page).toHaveURL(/\/center\/print\?r=ordered/);
    await expect(page.locator("[data-print=new]")).toHaveCount(1);
    expect(await units()).toEqual([1, 2]);
    await tidy(page, "92-prints");
  });

  await test.step("админка ведёт заявку до «вручена»", async () => {
    const card = (p: Page) => p.locator("[data-print]", { hasText: name });
    await admin.goto("/admin/centers/print");
    await expect(card(admin)).toContainText("Примерная");
    await expect(card(admin)).not.toContainText(elder);
    await tidy(admin, "93-admin-print");
    // П6: шаги заявки — в заказе общей очереди, заявка идёт за ним
    await card(admin).getByRole("link", { name: /Открыть заказ №/ }).click();
    await printOurselves(admin);
    await admin.goto("/admin/centers/print");
    await expect(card(admin)).toHaveAttribute("data-print", "handed");
    await expect(card(admin)).not.toContainText("Примерная"); // адрес стёрт
    expect(await units()).toEqual([1, 0]);
    await page.goto("/center/print");
    await expect(page.locator("[data-print=handed]")).toHaveCount(1);
  });

  await test.step("статистика и файл", async () => {
    await page.goto("/center/stats");
    for (const [stat, n] of [["recorded", "1"], ["ready", "1"], ["handed", "0"], ["gifts", "0"]] as const) await expect(page.locator(`[data-stat=${stat}]`)).toHaveAttribute("data-n", n);
    await expect(page.locator("main")).not.toContainText(elder);
    await tidy(page, "94-stats");
    const file = await page.request.get((await page.getByTestId("stats-download").getAttribute("href"))!);
    expect(file.headers()["content-type"]).toContain("text/csv");
    const body = await file.body();
    expect([...body.subarray(0, 3)]).toEqual([0xef, 0xbb, 0xbf]);
    expect(body.toString("utf8")).not.toContain(elder);
  });
  await adminCtx.close();
});
