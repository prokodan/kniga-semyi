// А5-2 (#1119, флаг staff_v1): суперадминка сквозным путём — вход сотрудника кодом на почту, «Сотрудники и роли», break-glass
// (запрос → подтверждение другим суперадмином → данные семьи → запись «просмотрел» → закрытие → журнал владельца в кабинете),
// «Лаборатория» только с правом lab, провайдеры «задано / не задано» без значений.
//
// Идёт отдельным проектом `staff` ПОСЛЕ `admin` (playwright.config.ts): пока в staff есть активный суперадмин, запасной PIN данные
// семей не открывает (А5-1), а сценарии admin.spec.ts «Показать данные семьи по PIN» рассчитаны на PIN. База e2e — локальная
// (service-ключ), поэтому спек сам чистит staff и break_glass_grants до и после себя; почты — выдуманные, своя на каждый прогон.
// Письма — адаптер dev: код виден на экране входа (data-testid="dev-code"). Свой x-forwarded-for — лимит «20 кодов на IP в час».
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { expect, test, type Browser, type BrowserContext, type Page } from "@playwright/test";
import { adminLogin, adminMenu, familyIdByToken } from "./support";
import { enterCode } from "./auth-code";

const IP = "198.51.100.33";
test.use({ extraHTTPHeaders: { "x-forwarded-for": IP } });
test.describe.configure({ mode: "serial" });

const run = Date.now().toString(36);
const mail = (tag: string) => `${tag}-${run}@e2e.test`;
const EMAILS = { a: mail("sa-a"), b: mail("sa-b"), support: mail("support"), lab: mail("lab"), owner: mail("owner"), fresh: mail("fresh") };

function db(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("e2e: нужны NEXT_PUBLIC_SUPABASE_URL и SUPABASE_SERVICE_ROLE_KEY (локальный supabase)");
  return createClient(url, key, { auth: { persistSession: false } });
}

/** База e2e локальная: убираем всех сотрудников и их запросы доступа (на общих базах спек не запускают). */
async function cleanStaff() {
  const d = db();
  const g = await d.from("break_glass_grants").delete().not("id", "is", null);
  if (g.error) throw new Error(`e2e: break_glass_grants: ${g.error.message}`);
  // Ф9 (#2042): заявки на смену почты ссылаются на сотрудника, который их начал
  const c = await d.from("support_email_changes").delete().not("id", "is", null);
  if (c.error) throw new Error(`e2e: support_email_changes: ${c.error.message}`);
  const s = await d.from("staff").delete().not("id", "is", null);
  if (s.error) throw new Error(`e2e: staff: ${s.error.message}`);
}

/** Экран кода: взять код из подсказки тестового сайта и войти. */
async function enterDevCode(page: Page) {
  const hint = page.getByTestId("dev-code");
  await expect(hint).toBeVisible();
  const code = ((await hint.locator("strong").textContent()) ?? "").trim();
  expect(code).toMatch(/^\d{6}$/);
  await enterCode(page, code);
}

/** Вход сотрудника кодом на почту, как в /admin → «Войти кодом на почту». */
async function staffLogin(page: Page, email: string, next: string) {
  // вошедшего /login сразу уводит дальше, а свежий код нужен заново — начинаем с чистых cookie (PIN-сессия и сессия аккаунта)
  await page.context().clearCookies();
  await page.goto(`/login?next=${encodeURIComponent(next)}`);
  await page.getByTestId("auth-email").fill(email);
  await page.getByTestId("auth-send").click();
  await enterDevCode(page);
  await expect(page).not.toHaveURL(/\/login/);
}

async function newContext(browser: Browser, baseURL: string | undefined): Promise<{ ctx: BrowserContext; page: Page }> {
  const ctx = await browser.newContext({ baseURL, extraHTTPHeaders: { "x-forwarded-for": IP } });
  return { ctx, page: await ctx.newPage() };
}

async function addStaff(page: Page, email: string, roleLabel: string) {
  await page.goto("/admin/staff");
  const form = page.locator('form:has(input[name="email"])');
  await form.locator('input[name="email"]').fill(email);
  await form.locator('select[name="role"]').selectOption({ label: roleLabel });
  await form.getByRole("button", { name: "Сохранить" }).click();
  await expect(page.getByText(`Сотрудник с ролью «${roleLabel}» сохранён`)).toBeVisible();
}

test.beforeAll(cleanStaff);
test.afterAll(cleanStaff);

test("суперадминка: сотрудники, break-glass до журнала владельца, роли и провайдеры", async ({ page, browser, baseURL }) => {
  test.setTimeout(240_000);
  const title = `Книга суперадминки ${run}`;
  let familyId = "";
  let ownerCtx: BrowserContext | undefined;
  let bCtx: BrowserContext | undefined;
  let supportCtx: BrowserContext | undefined;
  let labCtx: BrowserContext | undefined;

  try {
    await test.step("PIN заводит первого суперадмина; дальше правит только сотрудник кодом на почту", async () => {
      await adminLogin(page, "/admin/staff");
      await page.goto("/admin/staff"); // после входа по PIN админка возвращает на /admin
      await expect(page.getByRole("heading", { name: "Сотрудники", level: 1 })).toBeVisible();
      await expect(page.getByText("Суперадминов ещё нет")).toBeVisible();
      await addStaff(page, EMAILS.a, "суперадмин");
      // вышли из PIN-сессии: суперадмин есть — теперь PIN правку сотрудников не открывает
      await page.context().clearCookies();
    });

    await test.step("вход сотрудника кодом на почту → «Сотрудники и роли»; почты на экране нет, только маска", async () => {
      await staffLogin(page, EMAILS.a, "/admin");
      await expect(page.getByTestId("admin-who")).toContainText("роль: суперадмин");
      await adminMenu(page, "Настройки", "Сотрудники");
      await expect(page.getByRole("heading", { name: "Сотрудники", level: 1 })).toBeVisible();
      await addStaff(page, EMAILS.b, "суперадмин");
      await addStaff(page, EMAILS.support, "поддержка");
      await addStaff(page, EMAILS.lab, "лаборатория");
      await expect(page.locator("[data-staff]")).toHaveCount(4);
      await expect(page.locator('[data-staff="superadmin"]')).toHaveCount(2);
      await expect(page.locator('[data-staff="support"]')).toHaveCount(1);
      await expect(page.locator('[data-staff="lab"]')).toHaveCount(1);
      const html = await page.content();
      for (const e of Object.values(EMAILS)) expect(html).not.toContain(e);
    });

    await test.step("книга с владельцем: кабинет владельца для журнала доступа", async () => {
      ({ ctx: ownerCtx } = await newContext(browser, baseURL));
      const o = await ownerCtx.newPage();
      await o.goto("/start?country=KZ");
      await o.getByLabel("Имя, как зовут в семье").fill("Анна");
      await o.getByLabel("Как назовём книгу?").fill(title);
      await o.getByRole("checkbox", { name: /знает, что (его|её|его \(её\)) рассказ записывается/ }).check();
      await o.getByTestId("start-email").fill(EMAILS.owner);
      await o.getByRole("button", { name: "Создать книгу" }).click();
      await expect(o.getByTestId("start-owner-code")).toBeVisible();
      await enterDevCode(o);
      await expect(o).toHaveURL(/\/f\/[0-9a-f]+\?new=1/);
      const token = new URL(o.url()).pathname.split("/").pop()!;
      familyId = await familyIdByToken(token);
      await o.goto(`/account/books/${familyId}`);
      await expect(o.getByTestId("log-empty")).toBeVisible();
    });

    await test.step("без доступа карточка семьи — псевдоним, имени и ссылок нет; PIN их не открывает", async () => {
      await page.goto("/admin/families");
      const card = page.locator(`[data-family="${familyId}"]`);
      await expect(card).toHaveAttribute("data-open", "0");
      await expect(card.locator(`[data-break-glass="${familyId}"]`)).toHaveAttribute("href", `/admin/access?family=${familyId}`);
      expect(await page.content()).not.toContain(title);
      // PIN-сессия в другом браузере: суперадмин в staff есть — «Показать данные семьи» нет, только break-glass
      const pin = await newContext(browser, baseURL);
      try {
        await adminLogin(pin.page, "/admin/families");
        await pin.page.goto("/admin/families"); // после входа по PIN админка возвращает на /admin
        const pinCard = pin.page.locator(`[data-family="${familyId}"]`);
        await expect(pinCard.locator("[data-reveal]")).toHaveCount(0);
        await expect(pinCard.locator(`[data-break-glass="${familyId}"]`)).toBeVisible();
        expect(await pin.page.content()).not.toContain(title);
      } finally {
        await pin.ctx.close();
      }
    });

    let grantId = "";
    await test.step("запрос доступа: причина обязательна; свой запрос сам не подтвердить, пока суперадминов двое", async () => {
      await staffLogin(page, EMAILS.a, `/admin/access?family=${familyId}`);
      await expect(page.getByRole("heading", { name: "Открыть данные семьи", level: 1 })).toBeVisible();
      await expect(page.locator('input[name="family"]')).toHaveValue(familyId);
      await page.locator('select[name="reason"]').selectOption("support_request");
      await page.locator('input[name="ticket"]').fill("#E2E1");
      await page.getByRole("button", { name: "Запросить доступ" }).click();
      await expect(page.getByText("Запрос записан в журнал семьи")).toBeVisible();
      const pending = page.locator('[data-grants="pending"] [data-grant]');
      await expect(pending).toHaveCount(1);
      await expect(pending).toContainText("ждёт");
      grantId = (await pending.getAttribute("data-grant"))!;
      await expect(page.locator('[data-grants="open"] [data-grant]')).toHaveCount(0);
      // автор подтвердить сам не может — нужен другой суперадмин
      await pending.getByRole("button", { name: "Подтвердить" }).click();
      await expect(page).toHaveURL(/[?&]err=/);
      await expect(page.locator('[data-grants="pending"] [data-grant]')).toHaveCount(1);
      // данных всё ещё нет
      await page.goto("/admin/families");
      await expect(page.locator(`[data-family="${familyId}"]`)).toHaveAttribute("data-open", "0");
    });

    await test.step("второй суперадмин подтверждает → доступ открыт автору", async () => {
      let b: Page;
      ({ ctx: bCtx, page: b } = await newContext(browser, baseURL));
      await staffLogin(b, EMAILS.b, "/admin/access");
      const pending = b.locator(`[data-grants="pending"] [data-grant="${grantId}"]`);
      await expect(pending).toBeVisible();
      await pending.getByRole("button", { name: "Подтвердить" }).click();
      await expect(b.getByText("Доступ открыт автору запроса")).toBeVisible();
      await expect(b.locator(`[data-grants="open"] [data-grant="${grantId}"]`)).toBeVisible();
      // подтвердившему данные не открываются: доступ — у автора запроса
      await b.goto("/admin/families");
      await expect(b.locator(`[data-family="${familyId}"]`)).toHaveAttribute("data-open", "0");
      expect(await b.content()).not.toContain(title);
    });

    await test.step("автору запроса открыты данные семьи; показ раздела — запись «просмотрел» в журнале, повтор в течение 10 минут новой строки не даёт", async () => {
      const reads = async () => {
        const { data, error } = await db().from("access_log").select("resource, actor_kind").eq("family_id", familyId).eq("action", "read");
        expect(error).toBeNull();
        return data ?? [];
      };
      expect(await reads()).toHaveLength(0);
      await page.goto("/admin/families");
      const card = page.locator(`[data-family="${familyId}"]`);
      await expect(card).toHaveAttribute("data-open", "1");
      await expect(card).toContainText(title);
      await expect(card.locator('a[href^="/f/"]').first()).toBeVisible();
      await expect(card).toContainText("данные открыты");
      // одна страница — одна запись (не по числу запросов внутри страницы), без содержимого семьи
      expect(await reads()).toEqual([{ resource: "page:families", actor_kind: "superadmin" }]);
      // Т12: не чаще одной строки на (сотрудник, семья, раздел) за 10 минут — перезагрузка того же раздела шум не плодит
      await page.reload();
      await expect(card).toContainText("данные открыты");
      expect(await reads()).toEqual([{ resource: "page:families", actor_kind: "superadmin" }]);
    });

    await test.step("владелец видит в журнале кабинета: запрос, открытие, просмотр — по роли, без имён сотрудников", async () => {
      const o = ownerCtx!.pages()[0]!;
      await o.goto(`/account/books/${familyId}`);
      const log = o.getByTestId("cabinet-log");
      await expect(log).toContainText("запросил доступ к данным книги");
      await expect(log).toContainText("открыл данные книги (имена, ссылки, тексты) на 60 минут — с подтверждением");
      await expect(log).toContainText("просмотрел данные книги в админке при открытом доступе");
      await expect(log).toContainText("Администратор сервиса");
      await expect(log).toContainText("Причина: обращение семьи");
      const html = await o.content();
      for (const e of [EMAILS.a, EMAILS.b]) expect(html).not.toContain(e);
    });

    await test.step("«Скрыть сейчас» закрывает сам доступ (#1945): данные снова скрыты, в журнале — «закрыл доступ»", async () => {
      await page.goto("/admin/families");
      await page.getByRole("button", { name: "Скрыть сейчас" }).click();
      await expect(page.getByText("Данные семей снова скрыты")).toBeVisible();
      await page.goto("/admin/access");
      await expect(page.getByRole("heading", { name: "Открыто сейчас: 0" })).toBeVisible();
      await expect(page.locator(`[data-grant="${grantId}"]`)).toHaveCount(0);
      await page.goto("/admin/families");
      await expect(page.locator(`[data-family="${familyId}"]`)).toHaveAttribute("data-open", "0");
      expect(await page.content()).not.toContain(title);
      const o = ownerCtx!.pages()[0]!;
      await o.goto(`/account/books/${familyId}`);
      await expect(o.getByTestId("cabinet-log")).toContainText("закрыл доступ к данным книги");
    });

    await test.step("смена недоступной почты (#2042): код вводит сам человек, «Это не я» останавливает даже подтверждённую заявку", async () => {
      await staffLogin(page, EMAILS.a, "/admin/email-change");
      // #2142: сотрудников только что добавили — ни начать, ни подтвердить; дальше проверяем, как будто они в списке два дня
      await expect(page.getByText("Начать заявку пока нельзя")).toBeVisible();
      await expect(page.getByText("Подтвердить заявку некому")).toBeVisible();
      const ago = await db().from("staff").update({ updated_at: new Date(Date.now() - 48 * 3600_000).toISOString() }).not("id", "is", null);
      expect(ago.error).toBeNull();
      await page.reload();
      await expect(page.getByText("Подтвердить заявку некому")).toHaveCount(0);
      await page.getByTestId("email-change-find").locator('input[name="email"]').fill(EMAILS.owner);
      await page.getByTestId("email-change-find").getByRole("button").click();
      await expect(page.getByTestId("email-change-card")).toBeVisible();
      expect(page.url()).not.toContain("@");
      expect(await page.content()).not.toContain(EMAILS.owner);
      const start = page.getByTestId("email-change-start");
      await start.locator('input[name="email"]').fill(EMAILS.fresh);
      await start.locator('select[name="basis"]').selectOption({ index: 1 });
      await start.getByRole("button").click();
      const letters = page.getByTestId("email-change-dev").locator("[data-letter]");
      await expect(letters).toHaveCount(2);
      const text = (await letters.allTextContents()).join("\n");
      const confirmUrl = text.match(/\/email-change\/confirm\/[0-9a-f]{64}/)![0];
      const stopUrl = text.match(/\/email-change\/stop\/[0-9a-f]{64}/)![0];
      const code = text.match(/(?<![0-9a-f])\d{6}(?![0-9a-f])/)![0];

      const o = ownerCtx!.pages()[0]!;
      await o.goto(confirmUrl);
      await o.getByTestId("email-change-code").fill(code === "000000" ? "111111" : "000000");
      await o.getByTestId("email-change-submit").click();
      await expect(o.getByTestId("email-change-err")).toHaveAttribute("data-err", "wrong");
      await o.getByTestId("email-change-code").fill(code);
      await o.getByTestId("email-change-submit").click();
      await expect(o.getByTestId("email-change-state")).toHaveAttribute("data-state", "waiting");

      // тот, кто начал, подтвердить не может: кнопки нет (сервер проверяет ещё раз — lib/db/staff/email-change.test.ts)
      await page.goto("/admin/email-change");
      await expect(page.getByTestId("email-change-open").locator("[data-change]")).toHaveCount(1);
      await expect(page.locator('[data-step="approve"]')).toHaveCount(0);
      const b = bCtx!.pages()[0]!;
      await staffLogin(b, EMAILS.b, "/admin/email-change");
      await b.locator('[data-step="approve"]').getByRole("button").click();
      await expect(b.getByTestId("email-change-open")).toContainText("сменится после");

      // открыть ссылку мало — останавливает кнопка
      await o.goto(stopUrl);
      await o.getByTestId("email-change-stop-button").click();
      await expect(o.getByTestId("email-change-state")).toHaveAttribute("data-state", "stopped");
      await page.reload();
      await expect(page.getByTestId("email-change-open").locator("[data-change]")).toHaveCount(0);
      await expect(page.getByTestId("email-change-closed").locator("li")).toHaveCount(1);
    });

    await test.step("смена почты видна хозяину в кабинете, и он останавливает её оттуда, без письма (#2143)", async () => {
      const o = ownerCtx!.pages()[0]!;
      await o.goto("/account");
      await expect(o.getByTestId("account-email")).toBeVisible();
      await expect(o.getByTestId("support-email-notice")).toHaveCount(0);
      await staffLogin(page, EMAILS.a, "/admin/email-change");
      await page.getByTestId("email-change-find").locator('input[name="email"]').fill(EMAILS.owner);
      await page.getByTestId("email-change-find").getByRole("button").click();
      const start = page.getByTestId("email-change-start");
      await start.locator('input[name="email"]').fill(EMAILS.fresh);
      await start.locator('select[name="basis"]').selectOption({ index: 1 });
      await start.getByRole("button").click();
      await expect(page.getByTestId("email-change-open").locator("[data-change]")).toHaveCount(1);
      await o.reload();
      await expect(o.getByTestId("support-email-notice")).toContainText("Поддержка меняет почту аккаунта");
      await o.goto("/account/security");
      const stop = o.getByTestId("support-email-stop");
      expect((await stop.boundingBox())!.height).toBeGreaterThanOrEqual(48);
      await stop.click();
      await expect(o.getByTestId("support-email-done")).toHaveAttribute("data-state", "stopped");
      await expect(o.getByTestId("support-email-notice")).toHaveCount(0);
      await page.reload();
      await expect(page.getByTestId("email-change-open").locator("[data-change]")).toHaveCount(0);
      await expect(page.getByTestId("email-change-closed")).toContainText("остановлена хозяином аккаунта");
    });

    await test.step("провайдеры: «задано / не задано», значений секретов на экране нет", async () => {
      await page.goto("/admin/providers");
      await expect(page.getByRole("heading", { name: "Оплата и почта", level: 1 })).toBeVisible();
      const body = page.locator("main");
      await expect(body).toContainText(/задано|не задано/);
      await expect(body.getByText("не задано").first()).toBeVisible();
      const html = await page.content();
      for (const name of ["ADMIN_PIN", "AUTH_PEPPER", "ACCOUNT_KEY", "TOKEN_PEPPER", "SUPABASE_SERVICE_ROLE_KEY", "GEMINI_API_KEY", "OPENAI_API_KEY", "SMTP_URL"]) {
        const v = process.env[name]?.trim();
        // значения секретов (ключи длиннее 8 знаков) не должны попадать в HTML ни в каком виде
        if (v && v.length >= 8) expect(html, `значение ${name} на экране`).not.toContain(v);
      }
    });

    await test.step("«Поддержка» без права lab: «Лаборатория» и суперадминки нет, адреса лаборатории уводят на /admin", async () => {
      let s: Page;
      ({ ctx: supportCtx, page: s } = await newContext(browser, baseURL));
      await staffLogin(s, EMAILS.support, "/admin");
      await expect(s.getByTestId("admin-who")).toContainText("роль: поддержка");
      await expect(s.getByTestId("admin-menu")).toContainText("Все семьи");
      await expect(s.getByTestId("admin-menu")).not.toContainText("Проверка глав и сказок");
      await expect(s.getByTestId("admin-menu")).not.toContainText("Сотрудники");
      for (const path of ["/admin/chapters", "/admin/staff", "/admin/access", "/admin/providers", "/admin/show"]) {
        await s.goto(path);
        await expect(s).toHaveURL(/\/admin$/);
      }
    });

    await test.step("«Лаборатория» с правом lab: меню и главы сборщика открыты; семей, сотрудников и break-glass нет", async () => {
      let l: Page;
      ({ ctx: labCtx, page: l } = await newContext(browser, baseURL));
      await staffLogin(l, EMAILS.lab, "/admin");
      await expect(l.getByTestId("admin-who")).toContainText("роль: лаборатория");
      await expect(l.getByTestId("admin-menu")).toContainText("Проверка глав и сказок");
      await expect(l.getByTestId("admin-menu")).not.toContainText("Сотрудники");
      // #1948: сообщения семей лаборатория не видит — ни в меню, ни по адресу (ниже)
      await expect(l.getByText("Сообщения о проблемах")).toHaveCount(0);
      await l.goto("/admin/chapters");
      await expect(l).toHaveURL(/\/admin\/chapters$/);
      for (const path of ["/admin/staff", "/admin/access", "/admin/providers", "/admin/show", "/admin/feedback"]) {
        await l.goto(path);
        await expect(l).toHaveURL(/\/admin$/);
      }
    });
  } finally {
    await Promise.all([ownerCtx, bCtx, supportCtx, labCtx].map((c) => c?.close().catch(() => undefined)));
  }
});
