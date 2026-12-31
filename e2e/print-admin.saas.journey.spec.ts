// П3 (#2163, docs/v3/PRINT.md §5–§7, флаг print_partners_v1): админка печати целиком — партнёр от черновика до паузы, заказ по шагам, поддержка без
// цен, кабинет партнёра глазами команды. Телефон 390 px (проект saas) и компьютер (saas-supabase-js): у каждого шарда своя локальная база.
// Снимки экранов — e2e-screens/print-admin/ (артефакт прогона). Почты и типография выдуманные, спек убирает за собой.
import { mkdirSync } from "node:fs";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { enterCode } from "./auth-code";
import { pgQuery } from "./plain-db";
import { adminLogin } from "./support";

const started = Date.now();
const run = started.toString(36);
const BOSS = `print-boss-${run}@e2e.test`;
const HELP = `print-help-${run}@e2e.test`;
const NAME = `Тестовая типография ${run}`;

const cleanStaff = async () => {
  await pgQuery("delete from public.break_glass_grants");
  await pgQuery("delete from public.support_email_changes");
  await pgQuery("delete from public.staff");
};
test.beforeAll(cleanStaff);
test.afterAll(async () => {
  await cleanStaff();
  // Своё убираем целиком: живой тариф и чужая цена сбили бы спеки семьи и типографии на той же базе.
  const mine = `(select id from public.print_partners where name = $1)`;
  for (const t of ["print_order_events", "print_messages", "print_access", "print_warnings", "print_surcharges"]) await pgQuery(`delete from public.${t} where print_order_id in (select id from public.print_orders where partner_id in ${mine})`, [NAME]);
  await pgQuery(`update public.print_tariffs set reply_to = null where partner_id in ${mine}`, [NAME]);
  for (const t of ["print_orders", "print_payouts", "print_tariffs", "print_invites", "print_partner_countries", "print_log"]) await pgQuery(`delete from public.${t} where partner_id in ${mine}`, [NAME]);
  await pgQuery("delete from public.print_partners where name = $1", [NAME]);
  for (const t of ["refunds", "payment_events"]) await pgQuery(`delete from public.${t} where order_id in (select id from public.orders where idempotency_key like $1)`, [`print-admin-${run}-%`]);
  await pgQuery("delete from public.orders where idempotency_key like $1", [`print-admin-${run}-%`]);
  await pgQuery("delete from public.print_log where at >= to_timestamp($1)", [started / 1000]);
  await pgQuery("update public.print_price_rules set reverts = null where created_at >= to_timestamp($1)", [started / 1000]);
  await pgQuery("delete from public.print_price_rules where created_at >= to_timestamp($1)", [started / 1000]);
});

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
  // таблица шире своей карточки прокрутки не даёт, а рамку перечёркивает
  const tables = await page.evaluate(() => [...document.querySelectorAll("table")].filter((t) => t.parentElement && t.offsetParent && t.getBoundingClientRect().right > t.parentElement.getBoundingClientRect().right + 1).length);
  expect(tables, `${name}: таблица вылезла за карточку`).toBe(0);
  // раскрытие «Согласиться», «Пауза» (240 мс) доигрывает: иначе на снимке половина блока. Конца анимаций не ждём: полоса загрузки может не кончиться
  await page.waitForTimeout(400);
  mkdirSync("e2e-screens/print-admin", { recursive: true });
  await page.screenshot({ path: `e2e-screens/print-admin/${phone ? "390" : "1280"}-${name}.jpg`, type: "jpeg", quality: 60, fullPage: true, animations: "disabled" });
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
  // «В печати» возможно, только пока деньги семьи у нас: нужен оплаченный заказ
  const line = { sku: "book.print.standard", title: "Печатная книга", unitKzt: 33_900, discountKzt: 0, totalKzt: 33_900, rule: null, meta: { copies: "2" } };
  const [paid] = await pgQuery<{ id: string }>(
    `insert into public.orders (family_id, status, items, amount_kzt, price_version, provider, idempotency_key, paid_at) values (gen_random_uuid(), 'paid', $2::jsonb, 33900, 'e2e', 'demo', $1, now()) returning id`,
    [`print-admin-${run}-${late}`, JSON.stringify([line])],
  );
  const rows = await pgQuery<{ id: string; number: string }>(
    `insert into public.print_orders (source, order_id, demo, country, kind, copies, pages, pages_bw, pages_color, pages_photo, partner_id, partner_sum, partner_currency, lead_days, status, assigned_at, created_at)
     values ('family', $3, true, 'KZ', 'standard', 2, 132, 92, 24, 16, $1, 27400, 'KZT', 7, 'new', $2, $2) returning id, number`,
    [partnerId, at, paid!.id],
  );
  return { id: rows[0]!.id, number: Number(rows[0]!.number) };
}

const status = (page: Page) => page.getByTestId("order-state");
/** После прошлого шага блок остаётся открытым: второе нажатие его бы закрыло. */
async function unfold(d: Locator) {
  if (!(await d.evaluate((el) => (el as HTMLDetailsElement).open))) await d.locator("> summary").click();
}
/** «Отметить за партнёра»: раскрыть и нажать шаг (опасный — через вопрос). */
async function markFor(page: Page, move: string, o: { reason?: string; fill?: Record<string, string> } = {}) {
  await unfold(page.getByTestId("partner-steps"));
  const step = page.getByTestId(`move-${move}`);
  await expect(step).toBeVisible();
  if (await step.locator("summary").count()) await unfold(step);
  if (o.reason) await step.getByLabel("Причина").fill(o.reason);
  for (const [name, value] of Object.entries(o.fill ?? {})) await step.locator(`[name="${name}"]`).fill(value);
  await step.locator('button[type="submit"]').click();
}

let partnerId = "";
let boss = false;

test("админка печати: партнёр, заказ по шагам, кабинет, поддержка без цен", async ({ page }) => {
  test.setTimeout(300_000);

  await test.step("сотрудники: суперадмин и поддержка", async () => {
    await adminLogin(page, "/admin/staff");
    await addStaff(page, BOSS, "суперадмин");
    boss = true;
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

  await test.step("руководителю уходит приглашение; с первого раза неверная почта — подсказка", async () => {
    await page.getByTestId("invite-email").fill("rukovoditel@tipografiya");
    await page.getByTestId("invite-send").click();
    await expect(page.getByText("Проверьте почту")).toBeVisible();
    await page.getByTestId("invite-email").fill(`print-lead-${run}@e2e.test`);
    await page.getByTestId("invite-send").click();
    await expect(page.getByText("Письмо со ссылкой ушло")).toBeVisible();
    await expect(page.getByTestId("partner-invites")).toHaveText("1");
    expect(await page.content()).not.toContain(`print-lead-${run}`);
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
    await expect(status(page)).toHaveAttribute("data-status", "file_ok");
    await markFor(page, "start_print");
    await expect(status(page)).toHaveAttribute("data-status", "printing");
    await expect(page.getByTestId("order-cancel")).toHaveCount(0);
    await markFor(page, "ready");
    await expect(status(page)).toHaveAttribute("data-status", "ready");
    await markFor(page, "send", { fill: { tracking: "KZ000", carrier: "Почта" } });
    await expect(status(page)).toHaveAttribute("data-status", "sent");
    await expect(page.getByText("KZ000")).toBeVisible();
    await shot(page, "10-otpravlen");
  });

  await test.step("переписка: партнёр написал, мы ответили", async () => {
    await pgQuery("insert into public.print_messages (id, print_order_id, partner_id, side, body) values (gen_random_uuid(), $1, $2, 'partner', $3)", [order.id, partnerId, "Отправили сегодня, трек в заказе."]);
    await page.reload();
    await expect(page.getByTestId("print-chat")).toContainText("Отправили сегодня");
    await page.getByLabel("Сообщение").fill("Спасибо, видим.");
    await page.getByRole("button", { name: "Отправить партнёру" }).click();
    await expect(page.getByTestId("print-chat").getByText("Спасибо, видим.")).toHaveCount(1);
    await expect(page.getByLabel("Сообщение")).toHaveValue("");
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

  // П7 (#2168): деньги меняет только сотрудник со свежим кодом — он вошёл в начале этого спека
  await test.step("доплата: отвечаем из карточки заказа, вопрос до нажатия", async () => {
    await pgQuery("insert into public.print_surcharges (print_order_id, partner_id, amount, currency, amount_kzt, reason) values ($1, $2, 3100, 'KZT', 3100, 'Срочная печать')", [late.id, partnerId]);
    await staffLogin(page, BOSS, `/admin/print/orders/${late.id}`); // код свежий, даже если машина шла медленно
    const card = page.getByTestId("order-surcharges").locator("[data-surcharge]");
    await expect(card).toHaveAttribute("data-surcharge", "asked");
    await unfold(page.getByTestId("surcharge-accept"));
    await shot(page, "10a-doplata");
    await page.getByRole("button", { name: "Да, согласиться" }).click();
    await expect(card).toHaveAttribute("data-surcharge", "accepted");
    await expect(page.getByTestId("surcharge-accept")).toHaveCount(0);
  });

  await test.step("отмена до печати: спросили, вернули деньги семье, второй раз отменить нечего", async () => {
    const cancel = page.getByTestId("order-cancel");
    await unfold(cancel);
    await cancel.getByLabel("Причина").fill("Семья передумала");
    await cancel.locator('button[type="submit"]').click();
    await expect(page.getByText(/Заказ отменён, семье возвращаем 33\s900/)).toBeVisible();
    await expect(status(page)).toHaveAttribute("data-status", "cancelled");
    await expect(cancel).toHaveCount(0);
    expect(await pgQuery("select o.status, o.refunded_kzt from public.orders o join public.print_orders p on p.order_id = o.id where p.id = $1", [late.id])).toEqual([{ status: "refunded", refunded_kzt: 33_900 }]);
    await shot(page, "10b-otmenen");
  });

  await test.step("«Оплачено»: месяц закончился, отметка одна", async () => {
    const now = new Date();
    const sent = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 10, 6)).toISOString();
    const [o] = await pgQuery<{ id: string }>(
      `insert into public.print_orders (source, order_id, country, kind, copies, pages, partner_id, partner_sum, partner_currency, lead_days, status, assigned_at, created_at, sent_at)
       values ('family', gen_random_uuid(), 'KZ', 'standard', 2, 132, $1, 31500, 'KZT', 7, 'sent', $2, $2, $2) returning id`,
      [partnerId, sent],
    );
    await pgQuery("insert into public.print_order_events (print_order_id, action, from_status, to_status, side, partner_id, key, at) values ($1, 'send', 'ready', 'sent', 'partner', $2, 'seed', $3)", [o!.id, partnerId, sent]);
    await page.goto("/admin/print/money");
    const month = page.getByTestId("print-due").locator(`li[data-month="${sent.slice(0, 7)}"]`, { hasText: NAME });
    await expect(month).toHaveAttribute("data-status", "closed");
    await expect(month).toContainText(/31\s500/);
    await unfold(month.getByTestId("mark-paid"));
    await shot(page, "10c-oplacheno");
    await month.getByRole("button", { name: "Да, оплачено" }).click();
    await expect(month).toHaveCount(0);
    const paid = await pgQuery<{ status: string; sum: string }>("select status, sum from public.print_payouts where partner_id = $1", [partnerId]);
    expect(paid.map((r) => [r.status, Number(r.sum)])).toEqual([["paid", 31500]]);
  });

  await test.step("кабинет партнёра глазами команды: смотрим и выходим", async () => {
    await page.goto(`/admin/print/partners/${partnerId}`);
    await page.getByTestId("open-cabinet").click();
    await expect(page).toHaveURL(/\/print$/);
    await expect(page.getByTestId("print-view-band")).toBeVisible();
    await shot(page, "11-kabinet");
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
    await shot(page, "12-zakaz-podderzhka");
    for (const path of ["/admin/print/partners", `/admin/print/partners/${partnerId}`, "/admin/print/prices"]) expect((await page.goto(path))?.status(), path).toBe(404);
  });
});

test("админка печати: тариф с партнёром, прибыль и цена, режим и возврат к прежнему", async ({ page }) => {
  test.setTimeout(240_000);
  // Первый тест упал — Playwright начинает файл заново: сотрудника и партнёра заводим сами, чтобы цены проверились в любом случае.
  if (!boss) {
    await adminLogin(page, "/admin/staff");
    await addStaff(page, BOSS, "суперадмин");
    boss = true;
  }
  if (!partnerId) {
    partnerId = (await pgQuery<{ id: string }>("insert into public.print_partners (name, status) values ($1, 'active') returning id", [NAME]))[0]!.id;
    await pgQuery("insert into public.print_partner_countries (partner_id, country, kind, priority) values ($1, 'KZ', 'standard', 10), ($1, 'KG', 'standard', 20)", [partnerId]);
  }
  await staffLogin(page, BOSS, "/admin/print/prices");
  // Цены меняем только у Кыргызстана: в Казахстане на той же базе в это время платит семья из соседнего спека.
  const home = page.locator('[data-rule="family-KZ-standard"]');
  const row = page.locator('[data-rule="family-KG-standard"]');
  const ruleOf = (country: string) => `/admin/print/prices/rule?scope=family&country=${country}&kind=standard`;

  await test.step("цены: «сейчас / станет» до согласия; «По тарифу» без тарифа не включить, экран ведёт к согласованию", async () => {
    await page.goto("/admin/print/prices");
    await expect(home).toContainText(/33\s900/);
    await expect(home).toContainText("Фиксированная");
    await expect(row).toContainText("Закрыта");
    await shot(page, "13-ceny");
    await home.getByRole("link").click();
    await expect(page.getByRole("radio", { name: /По тарифу партнёра/ })).toBeDisabled();
    await expect(page.getByTestId("tariff-missing")).toContainText("ещё не согласован тариф");
    await expect(page.getByTestId("price-by-tariff")).toContainText("По тарифу пока не посчитать");
    await page.locator('[name="fixedKzt"]').fill("35900");
    await expect(page.getByTestId("rule-check")).toBeEnabled();
    await page.getByTestId("rule-check").click();
    await expect(page.getByTestId("price-diff")).toContainText(/33\s900/);
    await expect(page.getByTestId("price-diff")).toContainText(/35\s900/);
    await expect(page.getByTestId("carts")).toBeVisible();
    await shot(page, "14-cena-bez-tarifa");
    await page.getByRole("button", { name: "Не менять" }).click();
    await expect(page.getByTestId("rule-confirm")).toHaveCount(0);
    await page.goto(ruleOf("KG"));
    await page.getByTestId("tariff-missing").getByRole("link", { name: "Открыть тариф" }).click();
    await expect(page.getByTestId("no-tariff")).toBeVisible();
  });

  await test.step("тариф: предложили своё, отозвали; на предложение партнёра видим цену семьи и соглашаемся", async () => {
    const form = page.getByTestId("tariff-form");
    await form.locator('[name="shape"]').selectOption("steps");
    for (const [name, value] of Object.entries({ "upTo-0": "100", "stepPrice-0": "9000", "upTo-1": "160", "stepPrice-1": "12000", "upTo-2": "400", "stepPrice-2": "19000", packaging: "1200", delivery: "2200" })) {
      await form.locator(`[name="${name}"]`).fill(value);
    }
    await expect(page.getByTestId("terms-preview")).toContainText(/33\s900/);
    await shot(page, "15-tarif-predlozhit");
    await page.getByTestId("tariff-send").click();
    await expect(page.getByRole("heading", { name: "Ждём ответа партнёра" })).toBeVisible();
    await page.getByTestId("tariff-withdraw").click();
    await expect(page.getByTestId("tariff-form")).toBeVisible();

    // те же цифры предлагает партнёр: свой экран у него делает П2
    await pgQuery(
      `insert into public.print_tariffs (partner_id, country, kind, version, proposed_by, author, lead_days, min_pages, max_pages, body)
       select partner_id, country, kind, version + 1, 'partner', 'Руководитель', lead_days, min_pages, max_pages, body from public.print_tariffs where partner_id = $1`,
      [partnerId],
    );
    await page.goto("/admin/print/prices");
    await page.getByTestId("tariffs-waiting").getByRole("link", { name: new RegExp(run) }).click();
    await expect(page.getByRole("heading", { name: "Партнёр предложил цену" })).toBeVisible();
    await expect(page.getByTestId("price-table")).toContainText(/33\s900/);
    await page.getByTestId("tariff-accept").locator("summary").click();
    await shot(page, "16-tarif-soglasie");
    await page.getByRole("button", { name: "Да, согласны" }).click();
    await expect(page.getByTestId("terms-live")).toBeVisible();
  });

  /** «Посмотреть» → «Да, включить» */
  const publish = async (tab: Page) => {
    await expect(tab.getByTestId("rule-check")).toBeEnabled();
    await tab.getByTestId("rule-check").click();
    await tab.getByTestId("rule-publish").click();
  };

  await test.step("прибыль ↔ цена, включить «По тарифу»; вторая вкладка не перезапишет", async () => {
    await page.goto(ruleOf("KG"));
    await expect(page.getByTestId("tariff-missing")).toHaveCount(0);
    const old = await page.context().newPage();
    await old.setViewportSize(page.viewportSize()!);
    await old.goto(ruleOf("KG"));

    await page.getByTestId("profit").fill("22000");
    await expect(page.getByTestId("profit-says")).toContainText(/41\s900/);
    await page.getByTestId("wish").fill("29900");
    await expect(page.getByTestId("wish-says")).toContainText(/11\s105/);
    await page.getByRole("button", { name: "Поставить эту прибыль" }).click();
    await expect(page.getByTestId("profit-says")).toContainText(/29\s900/);
    await page.getByTestId("profit").fill("22000");
    await page.getByRole("radio", { name: /По тарифу партнёра/ }).check();
    await expect(page.getByTestId("profit-says")).toContainText(/41\s900/);
    await page.getByTestId("rule-check").click();
    await expect(page.getByTestId("price-diff")).toContainText(/41\s900/);
    await shot(page, "17-seychas-stanet");
    await page.getByTestId("rule-publish").click();
    await expect(page.getByText("Режим «По тарифу партнёра» действует с этой минуты")).toBeVisible();

    await publish(old);
    await expect(old.getByText("настройку изменил кто-то ещё")).toBeVisible();
    await old.close();

    await page.getByTestId("profit").fill("14000");
    await expect(page.getByTestId("profit-says")).toContainText(/33\s900/);
    await publish(page);
    await expect(page.getByTestId("rule-history").locator("> li")).toHaveCount(2);
    await page.goto("/admin/print/prices");
    await expect(row).toContainText("По тарифу партнёра");
    await expect(row).toContainText(/14\s000/);
    await expect(page.getByTestId("print-journal").locator('[data-log="price_rule"]')).toHaveCount(2);
  });

  await test.step("партнёр на паузе — «Оплата закрыта» и почему; прежний режим возвращается с вопросом", async () => {
    await pgQuery("update public.print_partners set status = 'paused', pause_reason = 'Меняют станок' where id = $1", [partnerId]);
    await page.reload();
    await expect(row).toContainText("Оплата закрыта");
    await shot(page, "18-oplata-zakryta");
    await pgQuery("update public.print_partners set status = 'active', pause_reason = null where id = $1", [partnerId]);
    await page.goto(ruleOf("KG"));
    await page.getByTestId("rule-revert").click();
    await expect(page.getByTestId("profit")).toHaveValue("22000");
    await publish(page);
    await expect(page.getByTestId("rule-history").locator("> li")).toHaveCount(3);
    await expect(page.getByTestId("rule-history")).toContainText("возврат к прежней");
    await shot(page, "19-istoriya");
  });
});
