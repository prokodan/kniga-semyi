// Б3-3, область 7: люди и роли центра — 7-18, 7-19, 7-20…7-26, 7-34…7-37, 7-76, 7-96.
import { randomUUID } from "node:crypto";
import { adminLogin, centerLogin } from "../../support";
import { ago, bookFromTablet, center, confirm, DAY, db, E2E_ENV, enter, expect, grant, join, LATER, letterKinds, must, ready, stale, tablet, team, where, settle } from "../b33";
import { osmotr } from "../stand";

const PAGES = ["/center", "/center/books", "/center/elders", "/center/archive", "/center/volunteers", "/center/tablets", "/center/links", "/center/balance", "/center/print", "/center/stats", "/center/help", "/center/settings", "/center/settings/brand", "/center/settings/people", "/center/settings/log", "/center/settings/leave"];

osmotr("7-18, 7-76 Сотрудник: что открыто и что закрыто", { role: "сотрудник" }, async ({ page, osm }) => {
  const c = await center(osm, page, "Сотрудник");
  const t = await tablet(osm, c.org);
  const book = await bookFromTablet(t.ctx.request, `Пример Сотрудников`, LATER);
  const p = await osm.person();
  await join(osm, p, c.org, "staff");
  await osm.step("Сводка глазами сотрудника", () => p.goto("/center"), { page: p });
  await osm.check("Закрытые разделы по прямому адресу", async () => {
    const seen: Record<string, string> = {};
    for (const at of [...PAGES, `/center/books/${book}/erase`]) seen[at] = await where(p, at);
    osm.note(Object.entries(seen).map(([k, v]) => `${k}: ${v}`).join("; "));
    for (const at of ["/center/tablets", "/center/links", "/center/balance", "/center/print", "/center/settings", "/center/settings/people", "/center/settings/log", "/center/settings/leave", `/center/books/${book}/erase`]) expect.soft(seen[at], at).toMatch(/^404/);
    for (const at of ["/center", "/center/books", "/center/elders", "/center/archive", "/center/volunteers", "/center/stats", "/center/help"]) expect.soft(seen[at], at).toBe("200");
  }, { page: p });
  for (const [title, at] of [["Книги", "/center/books"], ["Старейшины", "/center/elders"], ["Архив", "/center/archive"], ["Волонтёры", "/center/volunteers"], ["Статистика", "/center/stats"], ["Помощь", "/center/help"]] as const) await osm.check(`Сотрудник: ${title}`, () => p.goto(at), { page: p });
  await osm.check("Карточка книги у сотрудника: удаления нет", async () => {
    await p.goto(`/center/books/${book}`);
    await expect(p.getByTestId("book-erase")).toHaveCount(0);
  }, { page: p });
});

osmotr("7-34 Пригласить сотрудника и роль меняется", { role: "руководитель" }, async ({ page, osm }) => {
  const c = await center(osm, page, "Приглашение");
  const p = await osm.person();
  const mail = osm.email("guest");
  let path = "";
  const invite = async (to: string, role: "staff" | "manager" = "staff") => {
    await page.goto("/center/settings/people");
    const f = page.getByTestId("people-invite");
    await f.locator("[name=email]").fill(to);
    await f.locator("[name=role]").selectOption(role);
    await f.getByRole("button").click();
    await expect(page.getByTestId("people-note")).toHaveAttribute("data-note", /sent|untold/);
    const href = (await page.getByTestId("people-dev-link").first().getAttribute("href"))!;
    const at = new URL(href, page.url()).pathname;
    osm.secret(at.split("/").pop()!);
    return at;
  };
  await osm.step("Пригласить сотрудника по почте", async () => {
    path = await invite(mail);
    osm.note(`письма: ${letterKinds(mail).join(" | ") || "нет"}`);
  });
  await osm.step("Открыть приглашение без входа", () => p.goto(path), { page: p });
  await osm.step("Войти под той же почтой", async () => {
    await p.getByTestId("join-login").click();
    await enter(osm, p, mail);
    await expect(p.getByTestId("join-accept")).toBeVisible();
  }, { page: p });
  await osm.step("Присоединиться", async () => {
    await p.getByTestId("join-accept").click();
    await expect(p.getByTestId("center-role").first()).toBeVisible();
  }, { page: p });
  await osm.check("7-35 Приглашение второй раз", async () => {
    await p.goto(path);
    await expect(p.getByTestId("join-gone")).toBeVisible();
  }, { page: p });
  await osm.check("7-35 Приглашение под другой почтой", async () => {
    const other = await invite(osm.email("someone"));
    await p.goto(other);
    await expect(p.getByTestId("join-other")).toBeVisible();
  }, { page: p });
  await osm.check("7-35 Просроченное приглашение", async () => {
    const old = await invite(osm.email("late"));
    await must("срок", db().from("org_invites").update({ expires_at: ago(DAY) }).eq("org_id", c.org).is("accepted_at", null));
    await p.goto(old);
    await expect(p.getByTestId("join-gone")).toBeVisible();
  }, { page: p });
  await osm.check("7-36 Отозвать приглашение", async () => {
    const at = await invite(osm.email("revoked"));
    await page.getByTestId("people-invites").getByRole("button").first().click();
    await expect(page.getByTestId("people-note")).toHaveAttribute("data-note", "revoked");
    await p.goto(at);
    await expect(p.getByTestId("join-gone")).toBeVisible();
  });
  await osm.check("7-36 Единственного руководителя не понизить", async () => {
    await page.goto("/center/settings/people");
    await page.locator("[data-testid=people-list] [data-role=manager] form button").first().click();
    await expect(page.getByTestId("people-note")).toHaveAttribute("data-note", "last");
  });
  await osm.check("7-36 Единственного руководителя не убрать", async () => {
    await page.goto("/center/settings/people");
    const row = page.locator("[data-testid=people-list] [data-role=manager]").first();
    await row.locator("summary").click();
    await row.locator("details form button").click();
    await expect(page.getByTestId("people-note")).toHaveAttribute("data-note", "last");
  });
  await osm.check("7-36 Сделать сотрудника руководителем и обратно", async () => {
    await page.goto("/center/settings/people");
    await page.locator("[data-testid=people-list] [data-role=staff] form button").first().click();
    await expect(page.getByTestId("people-note")).toHaveAttribute("data-note", "role");
    await expect(page.locator("[data-testid=people-list] [data-role=manager]")).toHaveCount(2);
    expect(await where(p, "/center/balance")).toBe("200");
    await page.goto("/center/settings/people");
    await page.locator("[data-testid=people-list] [data-role=manager]").nth(1).locator("form button").first().click();
    await expect(page.getByTestId("people-note")).toHaveAttribute("data-note", "role");
    expect(await where(p, "/center/balance")).toMatch(/^404/);
  });
  await osm.check("7-36 Убрать сотрудника: кабинет закрылся сразу", async () => {
    await page.goto("/center/settings/people");
    const row = page.locator("[data-testid=people-list] [data-role=staff]").first();
    await row.locator("summary").click();
    await row.locator("details form button").click();
    await expect(page.getByTestId("people-note")).toHaveAttribute("data-note", "removed");
    await p.goto("/center/books");
    await expect(p.locator("body")).not.toContainText(c.name);
  });
  await osm.check("Человек без центра видит, что делать", () => p.goto("/center"), { page: p });
});

osmotr("7-37 Код старше 10 минут: сотрудники, удаление, закрытие", { role: "руководитель" }, async ({ page, osm }) => {
  const c = await center(osm, page, "Свежий код");
  const t = await tablet(osm, c.org);
  const book = await bookFromTablet(t.ctx.request, "Пример Кодов", LATER);
  await stale(c.mail);
  await osm.check("Сотрудники просят код", async () => {
    await page.goto("/center/settings/people");
    await expect(page.getByTestId("people-reauth")).toBeVisible();
    await expect(page.getByTestId("people-invite")).toHaveCount(0);
  });
  await osm.check("Удаление книги просит код", async () => {
    await page.goto(`/center/books/${book}/erase`);
    await expect(page.getByTestId("erase-yes")).toHaveCount(0);
  });
  await osm.check("Закрытие центра просит код", async () => {
    await page.goto("/center/settings/leave");
    await expect(page.getByTestId("leave-form")).toHaveCount(0);
    await expect(page.getByTestId("leave-reauth")).toBeVisible();
  });
  await osm.check("Ввести код: открылась та же страница", async () => {
    await page.goto("/center/settings/people");
    const box = page.getByTestId("people-reauth");
    const mail = box.getByTestId("auth-email");
    if (await mail.count()) await mail.fill(c.mail);
    if (await box.getByTestId("auth-send").count()) await box.getByTestId("auth-send").click();
    await osm.code(page);
    await expect(page.getByTestId("people-invite")).toBeVisible();
    await expect(page).toHaveURL(/\/center\/settings\/people/);
  });
});

osmotr("7-19 Общий PIN АКНЦ: новые разделы закрыты", { role: "PIN-центр" }, async ({ page, osm }) => {
  await osm.step("Войти по общему PIN", async () => {
    await centerLogin(page, "/center/aknc");
    await page.goto("/center");
  });
  await osm.check("Прямые адреса новых разделов", async () => {
    const seen: Record<string, string> = {};
    for (const at of [...PAGES, "/center/families", "/center/setup"]) seen[at] = await where(page, at);
    osm.note(Object.entries(seen).map(([k, v]) => `${k}: ${v}`).join("; "));
    for (const at of ["/center/elders", "/center/tablets", "/center/links", "/center/balance", "/center/print", "/center/stats", "/center/help", "/center/settings", "/center/settings/people", "/center/settings/log", "/center/settings/leave"]) expect.soft(seen[at], at).toMatch(/^404|→/);
    for (const at of ["/center", "/center/families", "/center/archive", "/center/volunteers"]) expect.soft(seen[at], at).toBe("200");
  });
  for (const [title, at] of [["Сводка", "/center"], ["Семьи", "/center/families"], ["Архив", "/center/archive"], ["Волонтёры", "/center/volunteers"]] as const) await osm.check(`PIN: ${title}`, () => page.goto(at));
});

osmotr("7-20…7-23 Команда в кабинете центра", { role: "админ-режим", timeoutMin: 12 }, async ({ page, osm }) => {
  const c = await center(osm, page, "Поддержка");
  const t = await tablet(osm, c.org);
  const secretName = "Пример Скрытов";
  const book = await bookFromTablet(t.ctx.request, secretName, LATER);
  await ready(book, ["childhood"]);
  await must("старейшина", db().from("org_elders").select("id").eq("org_id", c.org));
  const boss = await team(osm, "superadmin");
  const a = boss.page;
  await osm.step("Суперадмин открывает центр в админке", () => a.goto(`/admin/centers/${c.org}`), { page: a });
  await osm.step("«Открыть кабинет центра»", async () => {
    const f = a.getByTestId("admin-center-open");
    await f.locator("select").selectOption("support_request");
    await f.getByRole("button").click();
    await expect(a.getByTestId("center-support-band")).toBeVisible();
  }, { page: a });
  await osm.check("7-21 Что открыто команде", async () => {
    const seen: Record<string, string> = {};
    const leaks: string[] = [];
    for (const at of [...PAGES, "/center/families", `/center/books/${book}`, `/center/tree/${book}`, `/center/books/${book}/handover`, `/center/books/${book}/erase`]) {
      seen[at] = await where(a, at);
      const body = await a.locator("body").innerText();
      if (body.includes(secretName) || body.includes(c.mail)) leaks.push(at);
    }
    osm.note(Object.entries(seen).map(([k, v]) => `${k.replace(book, "<книга>")}: ${v}`).join("; "));
    osm.note(`имя рассказчика или почта видны на: ${leaks.join(", ") || "нигде"}`);
    expect.soft(leaks).toEqual([]);
    for (const at of ["/center/books", "/center/elders", "/center/archive", "/center/balance", "/center/links", "/center/print", "/center/help", "/center/settings/leave", `/center/books/${book}`]) expect.soft(seen[at], at).toMatch(/^404|→/);
  }, { page: a });
  for (const [title, at] of [["семьи", "/center/families"], ["сотрудники", "/center/settings/people"], ["журнал", "/center/settings/log"]] as const) await osm.check(`Команда: ${title}`, () => a.goto(at), { page: a });
  await osm.check("7-23 Суперадмин приглашает руководителя: письмо прежнему", async () => {
    await a.goto("/center/settings/people");
    const f = a.getByTestId("people-invite");
    await f.locator("[name=email]").fill(osm.email("newboss"));
    await f.locator("[name=role]").selectOption("manager");
    await f.getByRole("button").click();
    await expect(a.getByTestId("people-note")).toBeVisible();
    osm.note(`ответ: ${await a.getByTestId("people-note").getAttribute("data-note")}; письма прежнему руководителю: ${letterKinds(c.mail).join(" | ") || "нет"}; приглашённому: ${letterKinds(osm.email("newboss")).join(" | ") || "нет"}`);
  }, { page: a });
  await osm.check("7-23 Код старше 10 минут: форма просит код", async () => {
    await stale(boss.mail);
    await a.goto("/center/settings/people");
    await expect(a.getByTestId("people-invite")).toHaveCount(0);
  }, { page: a });
  await osm.check("7-20 «Выйти» возвращает в админку", async () => {
    await a.goto("/center");
    await a.getByTestId("center-support-exit").click();
    await expect(a).toHaveURL(/\/admin/);
  }, { page: a });
  await osm.check("7-20 Вход и выход видны центру в журнале", async () => {
    await page.goto("/center/settings/log");
    osm.note((await page.getByTestId("center-log").innerText()).replace(/\s+/g, " ").slice(0, 300));
    await expect(page.getByTestId("center-log")).toContainText(/команд/i);
  });
  const op = await team(osm, "support");
  await osm.check("7-22 Оператор: сотрудники и журнал закрыты", async () => {
    await op.page.goto(`/admin/centers/${c.org}`);
    const f = op.page.getByTestId("admin-center-open");
    await f.locator("select").selectOption("support_request");
    await f.getByRole("button").click();
    await expect(op.page.getByTestId("center-support-band")).toBeVisible();
    const got = [await where(op.page, "/center/settings/people"), await where(op.page, "/center/settings/log")];
    osm.note(`сотрудники ${got[0]}, журнал ${got[1]}`);
    for (const g of got) expect.soft(g).toMatch(/^404/);
  }, { page: op.page });
  const lab = await team(osm, "lab");
  await osm.check("7-22, 10-60 Лаборатория центры не открывает", async () => {
    const got = [];
    for (const at of ["/admin/centers", "/admin/centers/requests", "/admin/centers/invoices", "/admin/centers/print", "/admin/centers/help", `/admin/centers/${c.org}`]) got.push(await where(lab.page, at));
    osm.note(got.join("; "));
    for (const g of got) expect.soft(g).toMatch(/→ \/admin$|^404/);
  }, { page: lab.page });
});

osmotr("7-25, 7-26 Чужой центр и ручки без права", { role: "руководитель, сотрудник" }, async ({ page, osm }) => {
  const mine = await center(osm, page, "Центр А");
  const p = await osm.person();
  const theirs = await center(osm, p, "Центр Б", {}, "boss-b");
  const t = await tablet(osm, theirs.org, "balance");
  await grant(theirs.org, "book", 5);
  const book = await bookFromTablet(t.ctx.request, "Пример Чужаков", LATER);
  await ready(book, ["childhood"]);
  const ticket = await osm.step("В центре Б: вопрос, счёт и карточка", async () => {
    await p.goto("/center/help");
    await p.getByTestId("help-form").locator("[name=topic]").selectOption({ index: 1 });
    await p.getByTestId("help-form").locator("[name=text]").fill("Проверка чужого вопроса.");
    await p.getByTestId("help-form").locator("button[type=submit]").click();
    await expect(p.getByTestId("ticket-status")).toBeVisible();
    const at = new URL(p.url()).pathname;
    await p.goto(`/center/books/${book}/handover`);
    await p.getByTestId("hand-make-card").click();
    await expect(p.getByTestId("hand-live")).toBeVisible();
    await p.goto("/center/balance/buy");
    await settle(p); // набранное до загрузки скриптов — отдельный сценарий в b32-tsentr
    await p.locator("[data-item=book] input").fill("1");
    await p.getByTestId("buy-go").click();
    await expect(p.locator("[data-invoice=issued]")).toHaveCount(1);
    return at;
  }, { page: p });
  const pdf = (await p.getByTestId("invoice-pdf").first().getAttribute("href"))!;
  await osm.check("Руководителю А чужие адреса закрыты", async () => {
    const seen: Record<string, string> = {};
    for (const at of [`/center/books/${book}`, `/center/tree/${book}`, `/center/books/${book}/handover`, `/center/books/${book}/second`, `/center/books/${book}/extras/audio`, `/center/books/${book}/erase`, ticket, `/center/print/new?book=${book}`]) {
      seen[at] = await where(page, at);
      if ((await page.locator("body").innerText()).includes("Чужаков")) seen[at] += " ИМЯ ВИДНО";
    }
    for (const at of [pdf, `/api/center/handover/${book}`]) seen[at] = String((await page.request.get(at)).status());
    osm.note(Object.entries(seen).map(([k, v]) => `${k.replace(book, "<книга>").replace(/[0-9a-f-]{36}/, "<id>")}: ${v}`).join("; "));
    for (const [at, v] of Object.entries(seen)) expect.soft(v, at).toMatch(at.startsWith("/center/print") ? /^(200|404)/ : /^404/);
    expect.soft(JSON.stringify(seen)).not.toContain("ИМЯ");
  });
  await osm.check("Подставить чужой центр в cookie: остаётся свой", async () => {
    const cookies = await p.context().cookies();
    const org = cookies.filter((k) => k.value.includes(theirs.org) || /org|center/i.test(k.name));
    osm.note(`cookie с центром: ${org.map((k) => k.name).join(", ") || "нет"}`);
    for (const k of org) await page.context().addCookies([{ name: k.name, value: k.value, domain: k.domain, path: k.path }]);
    await page.goto("/center");
    await expect(page.locator("body")).not.toContainText(theirs.name);
    await expect(page.locator("body")).toContainText(mine.name);
  });
  await osm.check("Ручки: гость, сотрудник, руководитель", async () => {
    const g = await osm.person();
    const s = await osm.person();
    await join(osm, s, theirs.org, "staff");
    const row: string[] = [];
    for (const at of ["/api/center/summary", "/api/center/stats", "/api/center/volunteers", pdf, `/api/center/handover/${book}`, `/api/center/invoices/${randomUUID()}/pdf`]) {
      const [x, y, z] = await Promise.all([g, s, p].map(async (w) => (await w.request.get(at)).status()));
      row.push(`${at.replace(/[0-9a-f-]{36}/, "<id>")}: гость ${x}, сотрудник ${y}, руководитель ${z}`);
      expect.soft([401, 403, 404], `${at} гостю`).toContain(x);
    }
    osm.note(row.join("; "));
    const file = await s.request.get(pdf);
    expect.soft([403, 404], "счёт сотруднику").toContain(file.status());
  });
  await osm.check("7-24 Планшет центра кабинет не открывает", async () => {
    await t.page.goto("/center");
    await expect(t.page.locator("body")).not.toContainText(theirs.name);
    const got = [];
    for (const at of ["/api/center/summary", "/api/center/stats", "/api/center/volunteers"]) got.push((await t.ctx.request.get(at)).status());
    osm.note(`ручки с планшета: ${got.join(", ")}`);
    expect.soft(got.slice(0, 2)).toEqual([401, 401]);
  }, { page: t.page });
});

osmotr("7-14, 7-15, 7-16 Кабинет АКНЦ по общему PIN", { role: "PIN-центр" }, async ({ page, osm }) => {
  await osm.step("Адрес АКНЦ без входа", () => page.goto("/center/aknc"));
  await osm.check("Пять неверных PIN подряд", async () => {
    const got = [];
    for (let i = 0; i < 6; i++) got.push((await page.request.post("/api/center/login", { data: { pin: `00${i}9` } })).status());
    osm.note(`ответы на неверный PIN: ${got.join(", ")}`);
    const right = await page.request.post("/api/center/login", { data: { pin: E2E_ENV.CENTER_PIN } });
    osm.note(`верный PIN во время паузы: ${right.status()}`);
    expect(right.status()).not.toBe(200);
    await page.goto("/center/aknc");
    await page.getByLabel(/PIN/).first().fill(E2E_ENV.CENTER_PIN);
    await page.keyboard.press("Enter");
    await page.waitForTimeout(2500);
  });
  const p = await osm.person();
  await osm.step("Верный PIN с другого места", async () => {
    await centerLogin(p, "/center/aknc");
    await p.goto("/center");
  }, { page: p });
  await osm.check("7-14 «Выйти» из кабинета АКНЦ", async () => {
    const out = p.getByRole("button", { name: /Выйти/ }).first();
    if (!(await out.isVisible())) await p.getByRole("button", { name: /меню|ещё/i }).first().click();
    await out.click();
    await p.waitForTimeout(1500);
    osm.note(`после выхода: ${new URL(p.url()).pathname}`);
    expect((await p.request.get("/api/center/summary")).status()).toBe(401);
    await p.goto("/center/families");
  }, { page: p });
});

osmotr("10-65, 10-71 Оператор и PIN: деньги центра", { role: "оператор" }, async ({ page, osm }) => {
  const c = await center(osm, page, "Оператор");
  await page.goto("/center/balance/buy");
  await settle(page); // набранное до загрузки скриптов — отдельный сценарий в b32-tsentr
  await page.locator("[data-item=book] input").fill("2");
  await page.getByTestId("buy-go").click();
  await expect(page.locator("[data-invoice=issued]")).toHaveCount(1);
  const op = await team(osm, "support");
  await osm.check("Оператор видит счёт без кнопки оплаты", async () => {
    await op.page.goto("/admin/centers/invoices");
    const li = op.page.getByTestId("invoices-waiting").locator("li", { hasText: c.name });
    await expect(li).toBeVisible();
    await expect(li.getByTestId("invoice-pay")).toHaveCount(0);
    await expect(op.page.getByTestId("balance-adjust")).toHaveCount(0);
  }, { page: op.page });
  await osm.check("Оператор: карточка АКНЦ, перевод на баланс", async () => {
    await op.page.goto("/admin/centers/aknc");
    const box = op.page.getByTestId("admin-center-balance");
    osm.note(`блок перевода у оператора: ${await box.count()}`);
    if (await box.count()) {
      await confirm(op.page, "admin-center-balance");
      await settle(op.page);
      osm.note(`ответ: ${decodeURIComponent(new URL(op.page.url()).search).slice(0, 200)}`);
    }
    const [o] = await must<{ billing: string }[]>("центр", db().from("orgs").select("billing").eq("id", "aknc"));
    expect(o?.billing).toBe("free");
  }, { page: op.page });
  const pin = await osm.person();
  await osm.check("По запасному PIN: «Оплачено» не проходит", async () => {
    await adminLogin(pin, "/admin");
    await pin.goto("/admin/centers/invoices");
    const li = pin.getByTestId("invoices-waiting").locator("li", { hasText: c.name });
    const pay = li.getByTestId("invoice-pay");
    osm.note(`кнопка оплаты по PIN видна: ${await pay.count()}`);
    if (await pay.count()) {
      await pay.locator("summary").click();
      await pay.getByRole("button").click();
      await settle(pin);
      osm.note(`ответ: ${decodeURIComponent(new URL(pin.url()).search).slice(0, 200)}`);
    }
    const [i] = await must<{ status: string }[]>("счёт", db().from("org_invoices").select("status").eq("org_id", c.org));
    expect(i?.status).toBe("issued");
  }, { page: pin });
});
