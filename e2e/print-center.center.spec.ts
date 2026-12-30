// П6 (#2167, флаг print_partners_v1, docs/v3/PRINT.md §7): печать центров в общей очереди.
//   1) цены пакета на экране «Купить»; 2) прежняя заявка и новая — обе в /admin/print, по одному заказу; 3) книга длиннее пакета: центр видит
//   «доплачивать не нужно» и больше ничего; 4) отмена центром закрывает заказ и возвращает единицы; 5) руководитель центра в /admin не попадает.
// Весь путь до «вручена» — centers-desk.center.spec.ts. Правила единиц и файла — lib/db/centers/care/print-orders.test.ts, lib/centers/print-orders.test.ts.
import { randomUUID } from "node:crypto";
import { expect, test } from "@playwright/test";
import { LIFE_BLOCKS } from "../lib/types";
import { bookFromTablet, pairTablet } from "./centers-books-support";
import { addMember, CENTERS_ON, db, enterByEmail, must, newCenter, tidy } from "./centers-support";
import { adminLogin, E2E_ENV } from "./support";

const PRINT_ON = E2E_ENV.FLAGS_ON.split(",").includes("print_partners_v1");
test.use({ viewport: { width: 390, height: 844 }, extraHTTPHeaders: { "x-forwarded-for": "198.51.100.171" } });
test.beforeEach(() => test.skip(!CENTERS_ON || !PRINT_ON, "print_partners_v1 выключен"));

const num = (s: string) => Number(s.replace(/\D/g, ""));

test("печать центра: цена пакета, одна очередь, толстая книга, отмена", async ({ page, browser, baseURL }) => {
  test.setTimeout(240_000);
  const run = `${test.info().project.name}-${Date.now().toString(36)}`;
  const name = `Музей печати ${run}`;
  const mail = `print-center-${run}@e2e.test`;
  const context = (ip: string) => browser.newContext({ baseURL: baseURL!, extraHTTPHeaders: { "x-forwarded-for": ip }, viewport: { width: 390, height: 844 } });

  await page.goto("/center");
  await enterByEmail(page, mail);
  await expect(page.getByTestId("center-none")).toBeVisible();
  const org = await newCenter(name);
  await addMember(org, mail, "manager");
  const adminCtx = await context("198.51.100.172");
  const admin = await adminCtx.newPage();
  await adminLogin(admin, "/admin");

  const kiosk = await context("198.51.100.173");
  await pairTablet(kiosk, baseURL!, org);
  const families: string[] = [];
  for (const who of ["Первый", "Второй"]) {
    const family = await bookFromTablet(kiosk.request, `Пример ${who} ${run}`, { plan: "center", staff: true, screen: false });
    const teller = await must<{ id: string }>("рассказчик", db().from("storytellers").select("id").eq("family_id", family).single());
    await must("рассказы", db().from("stories").insert(LIFE_BLOCKS.map((block) => ({ family_id: family, storyteller_id: teller.id, block, title: "Пример главы", text_ru: "Пример.", status: "ready" }))));
    families.push(family);
  }
  await kiosk.close();
  await must("баланс центра", db().from("orgs").update({ billing: "balance" }).eq("id", org));
  // пять печатных, две уже потрачены на заявку, которую отдали в печать в прежней очереди
  await must("печатные книги", db().from("org_balance").upsert({ org_id: org, unit: "print", available: 3, held: 0 }));
  await must("журнал", db().from("org_balance_log").insert({ org_id: org, unit: "print", kind: "grant", d_available: 3, d_held: 0, after_available: 3, after_held: 0, idem: `e2e:print:${org}`, actor: "e2e", reason: "проверка" }));
  const units = async () => {
    const b = await must<{ available: number; held: number }>("баланс", db().from("org_balance").select("available, held").eq("org_id", org).eq("unit", "print").single());
    return [b.available, b.held];
  };
  const orders = () => must<{ id: string; number: number; status: string; over_package: boolean }[]>("заказы печати", db().from("print_orders").select("id, number, status, over_package").eq("org_ref", org).order("number"));
  const old = await must<{ id: string }>("книга", db().from("org_books").select("id").eq("family_id", families[1]!).single());
  await must("прежняя заявка", db().from("org_prints").insert({ id: randomUUID(), org_id: org, org_book_id: old.id, copies: 1, status: "printing", delivery_enc: "v1.e2e" }));

  await test.step("«Купить»: печатная и комплект — по цене пакета", async () => {
    await page.goto("/center/balance/buy");
    for (const [item, kzt] of [["print", 27_900], ["set", 32_900]] as const) {
      const row = page.locator(`[data-item=${item}]`);
      await expect(row.getByTestId("buy-each")).toBeVisible();
      expect(num(await row.getByTestId("buy-each").innerText())).toBe(kzt);
    }
    await tidy(page, "p6-1-buy");
  });

  await test.step("заявка с формы — сразу заказ печати", async () => {
    await page.goto(`/center/books/${families[0]}`);
    await page.getByTestId("print-go").click();
    const form = page.getByTestId("print-form");
    await form.locator("[name=copies]").fill("2");
    await form.locator("[name=name]").fill("Лим Тестовый");
    await form.locator("[name=phone]").fill("+7 700 000 00 00");
    await form.locator("[name=address]").fill("Алматы, улица Примерная, 1");
    await form.locator("button[type=submit]").click();
    await expect(page).toHaveURL(/\/center\/print\?r=ordered/);
    expect(await units()).toEqual([1, 2]);
    expect((await orders()).map((o) => o.status)).toEqual(["paid"]);
  });

  await test.step("прежняя и новая заявка — в одной очереди, по одному заказу", async () => {
    for (let i = 0; i < 2; i++) await admin.goto("/admin/centers/print");
    const cards = admin.locator("[data-print]", { hasText: name });
    await expect(cards).toHaveCount(2);
    await expect(cards.getByTestId("print-led")).toHaveCount(2);
    await expect(cards.getByRole("button", { name: /Отдать в печать|Отметить/ })).toHaveCount(0);
    await tidy(admin, "p6-2-admin-centers");
    const rows = await orders();
    expect(rows.map((o) => o.status).sort()).toEqual(["paid", "printing"]);
    expect(await units()).toEqual([1, 2]); // за прежнюю заявку второй раз не списали
    for (const o of rows) {
      await admin.goto(`/admin/print?n=${o.number}`);
      await expect(admin).toHaveURL(new RegExp(`/admin/print/orders/${o.id}`));
      await expect(admin.getByTestId("order-state")).toHaveAttribute("data-status", o.status);
      await expect(admin.locator("main")).not.toContainText(/Пример (Первый|Второй)|Примерная/); // ни имени, ни адреса
    }
    await tidy(admin, "p6-3-admin-order");
  });

  await test.step("книга длиннее пакета: центр не доплачивает, наше остаётся у нас", async () => {
    const [mine] = (await orders()).filter((o) => o.status === "paid");
    await must("отметка", db().from("print_orders").update({ over_package: true, pages: 200, pages_bw: 200, pages_color: 0, pages_photo: 0 }).eq("id", mine!.id));
    await page.goto("/center/print");
    await expect(page.getByTestId("print-long")).toHaveText("Книга длиннее пакета. Доплачивать не нужно.");
    await expect(page.locator("main")).not.toContainText(/партн|типограф|прибыл|200 стр/i);
    await tidy(page, "p6-4-center-long");
    await admin.goto("/admin/centers/print");
    await expect(admin.locator("[data-print=new]", { hasText: name })).toContainText("Дороже пакета: в книге 200 стр.");
  });

  await test.step("руководителю центра наша админка закрыта", async () => {
    const [o] = await orders();
    for (const path of ["/admin/print", `/admin/print/orders/${o!.id}`, "/admin/centers/print"]) {
      await page.goto(path);
      await expect(page.getByTestId("order-state")).toHaveCount(0);
      await expect(page.getByTestId("print-tabs")).toHaveCount(0);
      await expect(page.locator("[data-print]")).toHaveCount(0);
    }
  });

  await test.step("центр отменил — заказ закрыт, единицы вернулись один раз", async () => {
    await page.goto("/center/print");
    const card = page.locator("[data-print=new]");
    await card.locator("summary").click();
    await card.locator("button[type=submit]").click();
    await expect(page).toHaveURL(/\/center\/print\?r=cancelled/);
    expect(await units()).toEqual([3, 0]);
    await admin.goto("/admin/centers/print");
    expect((await orders()).map((o) => o.status).sort()).toEqual(["cancelled", "printing"]);
    expect(await units()).toEqual([3, 0]);
  });

  // заказы печати своего центра убираем: прочие спеки на той же базе считают очередь
  await pgClean(org);
  await adminCtx.close();
});

async function pgClean(org: string) {
  const rows = await must<{ id: string }[]>("заказы", db().from("print_orders").select("id").eq("org_ref", org));
  const ids = rows.map((r) => r.id);
  await must("история", db().from("print_order_events").delete().in("print_order_id", ids));
  await must("уборка", db().from("print_orders").delete().in("id", ids));
}
