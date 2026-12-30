// П2 (флаг print_partners_v1, docs/v3/PRINT.md §5–§6): кабинет типографии с телефона, 390 px; снимки ещё на 820 и 1280.
//   1) руководитель входит почтой, приглашает сотрудника; сотрудник входит кодом и видит только заказы;
//   2) вкладки, просроченный сверху, поиск, срок, «Принять выбранные»;
//   3) карточка: два человека сразу — один шаг; весь путь до доставки; переписка; причина у проблемы;
//   4) адрес — только с «Готов» и только по нажатию, каждый показ — строка журнала;
//   5) чужой заказ и чужой файл — 404, наших денег и ссылки на книгу нет ни в одном ответе;
//   6) тариф: предложение, отзыв, встречная цена, калькулятор;
//   7) сняли сотрудника — следующий запрос не пускает.
// Типографии, почты, семья и адрес выдуманные, свои на каждый прогон, база локальная.
import { randomUUID } from "node:crypto";
import { expect, test, type Page } from "@playwright/test";
import { emailHmac } from "../lib/auth/core";
import { encryptField, parseAccountKey } from "../lib/auth/crypto";
import { db, enterByEmail, must, tidy } from "./centers-support";
import { E2E_ENV } from "./support";

const ON = E2E_ENV.FLAGS_ON.split(",").includes("print_partners_v1");
const PHONE = { width: 390, height: 844 };
const ip = (n: number) => ({ "x-forwarded-for": `198.51.100.${n}` });
test.use({ viewport: PHONE, extraHTTPHeaders: ip(151) });
test.beforeEach(() => test.skip(!ON, "print_partners_v1 выключен"));

const run = Date.now().toString(36);
const mail = { boss: `print-boss-${run}@e2e.test`, staff: `print-staff-${run}@e2e.test` };
const TO = { name: "Получатель Тестовый", phone: "+7 700 000 00 00", address: "Город, улица Тестовая, 1" };
/** Наши деньги, каких больше нигде нет: увидели хоть одно число в ответе — утечка. */
const OURS = { price_kzt: 987_654, paid_kzt: 876_543, cost_kzt: 765_432, profit_kzt: 123_457 };
const TOKEN = `tok${randomUUID().replaceAll("-", "")}`;
const FAMILY = randomUUID();
const day = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString();

type Order = { id: string; number: number };
async function order(partner: string, status: string, o: Record<string, unknown> = {}): Promise<Order> {
  const row = await must<Order>(
    "заказ типографии",
    db()
      .from("print_orders")
      .insert({
        source: "family", order_id: randomUUID(), family_id: FAMILY, country: "KZ", kind: "standard", copies: 2, file_id: randomUUID(), pages: 120, pages_bw: 110,
        pages_color: 2, pages_photo: 8, partner_id: partner, partner_sum: 14_600, partner_currency: "KZT", lead_days: 7, status, assigned_at: day(0), ...o,
      })
      .select("id, number")
      .single(),
  );
  await must("наши деньги", db().from("print_order_money").insert({ print_order_id: row.id, ...OURS, snapshot: { settings: "наши настройки" } }));
  await must("история", db().from("print_order_events").insert({ print_order_id: row.id, action: "assign", from_status: "paid", to_status: "new", side: "system", partner_id: partner, key: "seed" }));
  return row;
}

const payment = () =>
  must<{ id: string }>(
    "оплата",
    db().from("orders").insert({ family_id: FAMILY, status: "paid", amount_kzt: OURS.price_kzt, price_version: "e2e", provider: "demo", idempotency_key: `print-${randomUUID()}` }).select("id").single(),
  );

/** Телефон и планшет проверяет tidy; компьютер — снимок и нет ли прокрутки вбок. */
async function look(page: Page, name: string) {
  await tidy(page, `print-${name}`);
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.waitForLoadState("networkidle").catch(() => undefined);
  await page.screenshot({ path: `e2e-screens/centers/1280-print-${name}.jpg`, type: "jpeg", quality: 60, fullPage: true });
  expect.soft(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), `1280 · ${name}`).toBeLessThanOrEqual(0);
  await page.setViewportSize(PHONE);
}

const status = (page: Page) => page.getByTestId("order-step");
const note = (page: Page) => page.getByTestId("order-note");
const main = (page: Page) => page.getByTestId("order-main");

test("кабинет типографии: люди, список, карточка, адрес, чужое", async ({ page, browser, baseURL }) => {
  test.setTimeout(420_000);
  const partner = async (name: string) =>
    (await must<{ id: string }>("типография", db().from("print_partners").insert({ name, status: "active", file_note: "Шрифты в кривых, корешок считаем по бумаге 80 г." }).select("id").single())).id;
  const [mine, other] = [await partner(`Тестовая типография ${run}`), await partner(`Другая типография ${run}`)];
  await must("семья", db().from("families").insert({ id: FAMILY, name: `Семья ${run}`, access_token: TOKEN, book_langs: ["ru"] }));

  await test.step("вход: почта и код, без места в типографии — понятное слово", async () => {
    await page.goto("/print");
    await look(page, "01-door");
    await page.locator("main").getByRole("link", { name: "Войти" }).click();
    await enterByEmail(page, mail.boss);
    await expect(page.getByText("Этой почты нет среди сотрудников типографии")).toBeVisible();
    const [me] = await must<{ id: string }[]>("аккаунт", db().from("accounts").select("id").eq("email_hmac", emailHmac(E2E_ENV.AUTH_PEPPER, mail.boss)));
    await must("руководитель", db().from("print_members").insert({ partner_id: mine, account_id: me!.id, role: "manager" }));
    await page.goto("/print");
    await expect(page.getByTestId("print-where")).toContainText(`Тестовая типография ${run}`);
    await expect(page.getByTestId("print-empty")).toBeVisible();
    await look(page, "02-empty");
  });

  let invite = "";
  await test.step("руководитель приглашает сотрудника", async () => {
    await page.goto("/print/people");
    await page.getByLabel("Почта").fill(mail.staff);
    await page.getByTestId("people-invite").getByRole("button").click();
    await expect(page.getByTestId("people-note")).toHaveAttribute("data-note", "sent");
    invite = (await page.getByTestId("people-dev-link").getAttribute("href"))!;
    await look(page, "03-people");
  });

  const ctx = await browser.newContext({ baseURL, viewport: PHONE, extraHTTPHeaders: ip(152) });
  const staff = await ctx.newPage();
  await test.step("сотрудник: код с почты, тариф и люди закрыты, ссылка одноразовая", async () => {
    await staff.goto(invite);
    await look(staff, "04-join");
    await staff.getByTestId("print-join-login").click();
    await enterByEmail(staff, mail.staff);
    await staff.getByTestId("print-join-accept").click();
    await expect(staff).toHaveURL(/\/print$/);
    await expect(staff.getByTestId("print-where")).toContainText("Сотрудник");
    for (const path of ["/print/tariff", "/print/people", "/print/money"]) expect((await staff.goto(path))!.status(), path).toBe(404);
    await staff.goto(invite);
    await expect(staff.getByTestId("print-join-gone")).toBeVisible();
  });

  const late = await order(mine, "accepted", { due_at: day(-2), accepted_at: day(-9) });
  const soon = await order(mine, "printing", { due_at: day(1), accepted_at: day(-5), printing_at: day(-1), kind: "full" });
  const [first, paid] = [await payment(), await payment()]; // печатать можно, только пока деньги за заказ у нас
  const news = [await order(mine, "new", { order_id: first.id }), await order(mine, "new"), await order(mine, "new", { copies: 1, file_id: null, pages: null, pages_bw: null, pages_color: null, pages_photo: null })];
  const ready = await order(mine, "ready", { order_id: paid.id, due_at: day(2), ready_at: day(0) });
  const broken = await order(mine, "defect", { due_at: day(3), sent_at: day(-1) });
  const foreign = await order(other, "accepted");
  await must(
    "адрес",
    db().from("print_deliveries").insert({ order_id: paid.id, family_id: FAMILY, delivery_enc: encryptField(parseAccountKey(E2E_ENV.ACCOUNT_KEY)!, JSON.stringify(TO), `print:${FAMILY}:${paid.id}:delivery`) }),
  );
  const list = staff.getByTestId("print-orders").locator("[data-order]");

  await test.step("вкладки, просроченный сверху, поиск, срок", async () => {
    await staff.goto("/print?tab=work");
    await expect(list).toHaveCount(2);
    await expect(list.first()).toHaveAttribute("data-order", String(late.number));
    await expect(list.first()).toHaveAttribute("data-late", "");
    await look(staff, "05-work");
    await staff.getByTestId("print-due").getByRole("link", { name: "Просрочены" }).click();
    await expect(list).toHaveCount(1);
    for (const [tab, o] of [["ready", ready], ["problems", broken]] as const) {
      await staff.goto(`/print?tab=${tab}`);
      await expect(list, tab).toHaveCount(1);
      await expect(list).toHaveAttribute("data-order", String(o.number));
    }
    await staff.getByTestId("print-find").fill(String(soon.number));
    await staff.getByRole("button", { name: "Найти" }).click();
    await expect(list).toHaveAttribute("data-order", String(soon.number));
    await staff.goto(`/print?n=${foreign.number}`);
    await expect(staff.getByTestId("print-empty")).toContainText(String(foreign.number));
    await look(staff, "06-find-none");
  });

  await test.step("два человека сразу и двойное нажатие — один шаг", async () => {
    const card = `/print/orders/${news[0]!.id}`;
    await Promise.all([page.goto(card), staff.goto(card)]);
    await look(staff, "07-card-new");
    await main(page).dblclick();
    await expect(note(page)).toHaveAttribute("data-note", "ok");
    await expect(status(page)).toHaveAttribute("data-status", "accepted");
    await main(staff).click();
    await expect(note(staff)).toHaveAttribute("data-note", "stale");
    await expect(status(staff)).toHaveAttribute("data-status", "accepted");
    const done = await must<{ id: number }[]>("история", db().from("print_order_events").select("id").eq("print_order_id", news[0]!.id).eq("action", "accept"));
    expect(done).toHaveLength(1);
  });

  await test.step("принять выбранные", async () => {
    await staff.goto("/print");
    await expect(list).toHaveCount(2);
    await expect(staff.getByTestId("print-pick-go")).toBeDisabled();
    await staff.getByLabel("Выбрать все на странице").check();
    await look(staff, "08-pick");
    await staff.getByTestId("print-pick-go").click();
    await expect(staff.getByTestId("print-picked")).toContainText("2");
    await expect(staff.getByTestId("print-empty")).toBeVisible();
    await staff.goto(`/print/orders/${news[2]!.id}`);
    await expect(staff.getByTestId("order-wait")).toBeVisible(); // файл ещё собирается: проверять нечего
    await expect(main(staff)).toHaveCount(0);
  });

  await test.step("путь заказа до доставки, переписка", async () => {
    const o = news[0]!;
    await staff.goto(`/print/orders/${o.id}`);
    await expect(staff.getByTestId("order-files").locator("a")).toHaveCount(2);
    await expect(staff.getByTestId("print-address-show")).toHaveCount(0);
    await staff.getByLabel("Ваше сообщение").fill("Обложка матовая или глянцевая?");
    await staff.getByTestId("order-say").click();
    await expect(staff.getByTestId("order-chat").locator("li")).toHaveCount(1);
    await must("ответ команды", db().from("print_messages").insert({ print_order_id: o.id, partner_id: mine, side: "us", actor: "team", body: "Матовая, как в прошлый раз." }));
    await main(staff).click();
    await expect(status(staff)).toHaveAttribute("data-status", "file_ok");
    await look(staff, "09-card-work");
    await main(staff).click();
    await staff.getByTestId("order-yes").click();
    await expect(status(staff)).toHaveAttribute("data-status", "printing");
    await expect(staff.getByTestId("order-decline")).toHaveCount(0); // печать началась: отказаться нельзя
    await main(staff).click();
    await expect(status(staff)).toHaveAttribute("data-status", "ready");
    await staff.getByLabel("Трек-номер").fill("KZ-E2E-1");
    await main(staff).click();
    await expect(status(staff)).toHaveAttribute("data-status", "sent");
    await expect(staff.getByTestId("order-facts")).toContainText("KZ-E2E-1");
    await main(staff).click();
    await expect(status(staff)).toHaveAttribute("data-status", "delivered");
    await expect(staff.getByTestId("order-history").locator("li")).toHaveCount(7);
    await look(staff, "10-card-done");
  });

  await test.step("проблема с файлом: причина обязательна и видна", async () => {
    await staff.goto(`/print/orders/${late.id}`);
    const side = staff.getByTestId("order-file_problem");
    await side.locator("summary").click();
    await side.locator("textarea").fill("Не хватает двух страниц");
    await look(staff, "11-card-late");
    await side.getByRole("button").click();
    await expect(status(staff)).toHaveAttribute("data-status", "file_problem");
    await expect(staff.getByTestId("order-history")).toContainText("Не хватает двух страниц");
  });

  const shown = () => must<{ what: string; actor: string }[]>("журнал", db().from("print_access").select("what, actor").eq("print_order_id", ready.id));
  await test.step("адрес: с «Готов», по нажатию, строка в журнале", async () => {
    await staff.goto(`/print/orders/${ready.id}`);
    for (const v of Object.values(TO)) expect(await staff.content()).not.toContain(v);
    expect(await shown()).toHaveLength(0);
    await staff.getByTestId("print-address-show").click();
    for (const v of Object.values(TO)) await expect(staff.getByTestId("print-address")).toContainText(v);
    expect((await shown()).map((r) => r.what)).toEqual(["delivery"]);
    await look(staff, "12-card-ready");
  });

  await test.step("чужое — 404; наших денег, настроек и ссылки на книгу нет ни в одном ответе", async () => {
    for (const path of [`/print/orders/${foreign.id}`, `/api/print/orders/${foreign.id}/file/block`, "/print/orders/1", "/api/print/orders/1/file/cover"]) {
      for (const who of [page, staff]) expect((await who.request.get(path)).status(), path).toBe(404);
    }
    expect((await page.request.get(`/api/print/orders/${ready.id}/file/адрес`)).status()).toBe(404);
    const stranger = await browser.newContext({ baseURL, extraHTTPHeaders: ip(153) });
    expect((await stranger.request.get(`/api/print/orders/${ready.id}/file/block`)).status()).toBe(401);
    expect((await stranger.request.get(`/print/orders/${ready.id}`)).url()).toMatch(/\/print$/);
    await stranger.close();

    const never = [...Object.values(OURS).flatMap((n) => [String(n), n.toLocaleString("ru-RU"), n.toLocaleString("en-US")]), "наши настройки", TOKEN, FAMILY, paid.id, `Семья ${run}`, `Другая типография ${run}`];
    for (const path of ["/print", "/print?tab=work", "/print?tab=ready", "/print?tab=problems", `/print?n=${ready.number}`, "/print/tariff", "/print/people", ...[ready, late, soon, broken, news[0]!].map((o) => `/print/orders/${o.id}`)]) {
      const r = await page.request.get(path);
      expect(r.status(), path).toBe(200);
      const body = await r.text();
      for (const v of never) expect(body.includes(v), `${path}: ${v}`).toBe(false);
    }
  });

  await test.step("тариф: предложили, отозвали, ответили своей ценой, посчитали", async () => {
    const form = page.getByTestId("terms-form");
    const fill = async (o: Record<string, string>) => {
      for (const [name, v] of Object.entries(o)) await form.locator(`[name=${name}]`).fill(v);
    };
    const said = page.getByTestId("tariff-note");
    const offer = page.getByTestId("tariff-offer");
    await page.goto("/print/tariff");
    await fill({ included: "120", bw: "15", color: "40", photo: "60", packaging: "800", delivery: "2200", lead: "7", minPages: "24", maxPages: "300" });
    await page.getByTestId("terms-send").click();
    await expect(page.getByTestId("terms-fault")).toHaveAttribute("data-field", "base"); // ошибка у своего поля, остальное не стёрлось
    await expect(form.locator("[name=photo]")).toHaveValue("60");
    await look(page, "13-tariff-form");
    await fill({ base: "5 500" });
    await page.getByTestId("terms-send").click();
    await expect(said).toHaveAttribute("data-note", "sent");
    await expect(offer).toHaveAttribute("data-by", "partner");
    await page.getByTestId("tariff-withdraw").click();
    await expect(said).toHaveAttribute("data-note", "withdrawn");

    const body = { shape: "pages", base: 5_000, includedPages: 120, extraBw: 12, extraColor: 35, photoPage: 50, runDiscounts: [{ from: 10, bp: 500 }], packaging: 700, delivery: [{ zone: "main", price: 2_000 }] };
    await must("наше предложение", db().from("print_tariffs").insert({ partner_id: mine, country: "KZ", kind: "standard", version: 2, proposed_by: "us", author: "team", lead_days: 7, min_pages: 24, max_pages: 300, body, comment: "Так вышло бы и вам, и нам удобно." }));
    await page.goto("/print/tariff");
    await expect(offer).toHaveAttribute("data-by", "us");
    await look(page, "14-tariff-offer");
    await page.getByTestId("tariff-counter").locator("summary").click();
    await fill({ base: "5300", photo: "60", packaging: "800", delivery: "2200" });
    await page.getByTestId("terms-send").click();
    await expect(said).toHaveAttribute("data-note", "sent");
    await expect(offer).toHaveAttribute("data-by", "partner");
    await expect(page.getByTestId("tariff-history").locator("[data-status=countered]")).toHaveCount(1);

    await must("мы приняли", db().from("print_tariffs").update({ status: "accepted", valid_from: day(0), decided_at: day(0), decided_by: "team" }).eq("partner_id", mine).eq("status", "proposed"));
    await page.goto("/print/tariff");
    const calc = page.getByTestId("tariff-calc");
    for (const [name, v] of Object.entries({ bw: "110", color: "2", photo: "8", copies: "2" })) await calc.locator(`[name=${name}]`).fill(v);
    await calc.getByRole("button", { name: "Посчитать" }).click();
    await expect(page.getByTestId("calc-sum")).toContainText(/15\s360/); // (5300 + 8 × 60) × 2 + 800 × 2 + 2200
    await look(page, "15-tariff-live");
    const seen = await page.content();
    for (const n of Object.values(OURS)) expect(seen).not.toContain(String(n));
  });

  await test.step("сняли сотрудника — следующий запрос не пускает", async () => {
    await page.goto("/print/people");
    const row = page.getByTestId("people-list").locator("[data-role=staff]");
    await row.locator("summary").click();
    await row.locator("details form button").click();
    await expect(page.getByTestId("people-note")).toHaveAttribute("data-note", "removed");
    expect((await staff.request.get(`/api/print/orders/${ready.id}/file/block`)).status()).toBe(401);
    await staff.goto(`/print/orders/${ready.id}`);
    await expect(staff).toHaveURL(/\/print$/);
    await expect(staff.getByText("Этой почты нет среди сотрудников типографии")).toBeVisible();
    await ctx.close();
  });
});
