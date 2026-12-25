// Ц2 (флаг centers_v1, docs/v3/CENTERS.md §5, §6): кабинет центра с личными входами — телефон (iphone).
//   1) руководитель входит почтой: видит «Центр: …» и свою роль, каждый раздел меню открывается; приглашает сотрудника;
//   2) сотрудник принимает приглашение своей почтой: книги — да, деньги и сотрудники — нет, чужой центр подменой cookie не открыть;
//   3) сотрудника убрали — следующий же переход его не пускает;
//   4) команда открывает кабинет с причиной: полоса на экране, вместо почты «Сотрудник N», вход и выход — в журнале центра;
//   5) прежний общий PIN АКНЦ рядом работает как раньше.
// Флаг выключен (e2e «как в проде») — спек пропускается: там кабинет прежний, его держит center.spec.ts.
import { expect, test, type Page } from "@playwright/test";
import { addMember, CENTERS_ON, db, enterByEmail, must, newCenter, tidy } from "./centers-support";
import { adminLogin, centerLogin } from "./support";

const SECTIONS = ["/center", "/center/books", "/center/elders", "/center/archive", "/center/volunteers", "/center/tablets", "/center/links", "/center/balance", "/center/print", "/center/stats", "/center/help", "/center/settings"];
const STAFF_CLOSED = ["/center/balance", "/center/print", "/center/links", "/center/settings", "/center/settings/people", "/center/settings/log"];

test.describe.configure({ mode: "serial" });
test.use({ viewport: { width: 390, height: 844 }, extraHTTPHeaders: { "x-forwarded-for": "198.51.100.61" } });
test.beforeEach(() => test.skip(!CENTERS_ON, "centers_v1 выключен"));

const run = Date.now().toString(36);
const NAME = `Музей ${run}`;
const FOREIGN = `Библиотека ${run}`;
const mail = { boss: `boss-${run}@e2e.test`, staff: `staff-${run}@e2e.test` };

const where = (page: Page) => page.getByTestId("center-where");

test("личный вход, приглашение, снятый сотрудник, админский режим", async ({ page, browser, baseURL }) => {
  test.setTimeout(240_000);
  const org = await newCenter(NAME);
  const foreign = await newCenter(FOREIGN);

  await test.step("руководитель: почта и код — главный вход, меню целиком", async () => {
    await page.goto("/center");
    await expect(page.getByTestId("center-email-login")).toBeVisible();
    await expect(page.getByLabel("PIN центра")).toHaveCount(0); // А2: общий код АКНЦ — только на /center/aknc
    await expect(page.getByText("АКНЦ")).toHaveCount(0);
    await tidy(page, "01-login");
    await enterByEmail(page, mail.boss);
    await expect(page.getByTestId("center-none")).toBeVisible(); // почта пока ни в одном центре
    await expect(page.getByTestId("center-none").getByRole("link", { name: "Подключить центр" })).toHaveAttribute("href", "/centers/start");
    await tidy(page, "02-no-center");
    await addMember(org, mail.boss, "manager");
    await page.goto("/center");
    await expect(where(page)).toContainText(`Центр: ${NAME}`);
    await expect(page.getByTestId("center-role")).toContainText("Руководитель");
    await tidy(page, "03-home");
    // стенд гоняет этот же тест на компьютере: там меню сбоку, раскрывать нечего
    const side = page.getByTestId("center-nav");
    const menu = (await side.isVisible()) ? side : page.getByTestId("center-nav-phone");
    if (menu !== side) await menu.locator("summary").click();
    expect(await menu.locator("a").evaluateAll((as) => as.map((a) => a.getAttribute("href")))).toEqual(SECTIONS);
    await tidy(page, "04-menu");
    for (const path of SECTIONS) {
      const res = await page.goto(path);
      expect(res!.status(), path).toBe(200);
      await expect(page.getByRole("heading", { level: 1 }), path).toBeVisible();
      await expect(where(page), path).toContainText(NAME);
    }
  });

  let invite = "";
  await test.step("руководитель приглашает сотрудника", async () => {
    await page.goto("/center/settings/people");
    await page.getByLabel("Почта").fill(mail.staff);
    await page.getByTestId("people-invite").getByRole("button").click();
    await expect(page.getByTestId("people-note")).toHaveAttribute("data-note", "sent");
    invite = (await page.getByTestId("people-dev-link").getAttribute("href"))!;
    await tidy(page, "05-people");
  });

  const ctx = await browser.newContext({ baseURL, viewport: { width: 390, height: 844 }, extraHTTPHeaders: { "x-forwarded-for": "198.51.100.62" } });
  const staff = await ctx.newPage();
  await test.step("сотрудник принимает приглашение и видит только своё", async () => {
    await staff.goto(invite);
    await expect(staff.getByText(`Вас приглашают в центр «${NAME}».`)).toBeVisible();
    await tidy(staff, "06-join");
    await staff.getByTestId("join-login").click();
    await enterByEmail(staff, mail.staff);
    await staff.getByTestId("join-accept").click();
    await expect(staff).toHaveURL(/\/center$/);
    await expect(where(staff)).toContainText(`Центр: ${NAME}`);
    await expect(staff.getByTestId("center-role")).toContainText("Сотрудник");
    for (const path of STAFF_CLOSED) expect((await staff.goto(path))!.status(), path).toBe(404);
    // подмена выбранного центра на чужой: открывается свой, имени чужого на странице нет
    await ctx.addCookies([{ name: "ks_org", value: foreign, url: baseURL! }]);
    await staff.goto("/center");
    await expect(where(staff)).toContainText(NAME);
    await expect(staff.getByText(FOREIGN)).toHaveCount(0);
    // ссылка одноразовая
    await staff.goto(invite);
    await expect(staff.getByTestId("join-gone")).toBeVisible();
  });

  await test.step("сотрудника убрали — следующий переход не пускает", async () => {
    await page.goto("/center/settings/people");
    const row = page.getByTestId("people-list").locator("[data-role=staff]");
    await row.locator("summary").click();
    await row.locator("details form button").click();
    await expect(page.getByTestId("people-note")).toHaveAttribute("data-note", "removed");
    await staff.goto("/center/books");
    await expect(staff).toHaveURL(/\/center$/);
    await expect(staff.getByTestId("center-none")).toBeVisible();
    await ctx.close();
  });

  await test.step("команда: кабинет с причиной, люди центра закрыты, вход и выход в журнале", async () => {
    const team = await browser.newContext({ baseURL, viewport: { width: 390, height: 844 }, extraHTTPHeaders: { "x-forwarded-for": "198.51.100.63" } });
    const p = await team.newPage();
    await adminLogin(p, "/admin");
    await p.goto(`/admin/centers/${org}`);
    await tidy(p, "07-admin-center");
    await p.getByTestId("admin-center-open").locator("select").selectOption("support_request");
    await p.getByTestId("admin-center-open").getByRole("button").click();
    await expect(p.getByTestId("center-support-band")).toContainText(NAME);
    await tidy(p, "08-support");
    // А2 (#1870): люди центра в поддержке — только у суперадмина, вошедшего кодом с почты; запасному PIN страницы нет
    expect((await p.goto("/center/settings/people"))?.status()).toBe(404);
    await expect(p.getByTestId("people-list")).toHaveCount(0);
    await p.goto("/center");
    await p.getByTestId("center-support-exit").click();
    await expect(p).toHaveURL(new RegExp(`/admin/centers/${org}$`));
    await team.close();
    const log = await must<{ action: string }[]>("журнал", db().from("org_events").select("action").eq("org_id", org).eq("actor_kind", "support"));
    expect(log.map((e) => e.action).sort()).toEqual(["support_in", "support_out"]);
  });

  await test.step("общий PIN АКНЦ живёт рядом", async () => {
    await page.context().clearCookies();
    await centerLogin(page);
    await expect(where(page)).toContainText("Центр: АКНЦ");
    await expect(page.getByText("Минут голоса сохранено", { exact: true })).toBeVisible();
  });
});
