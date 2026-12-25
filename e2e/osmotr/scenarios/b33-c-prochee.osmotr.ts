// Б3-3, область 7: вторая книга, старейшины, печать, помощь, планшеты, волонтёры, статистика, журнал, оформление — 7-30…7-33, 7-77, 7-78, 7-82…7-94, 7-102, 7-106, 10-72…10-74.
import type { Page } from "@playwright/test";
import { ago, bookFromTablet, bookRow, center, DAY, db, E2E_ENV, expect, grant, join, LATER, letterKinds, must, ready, runJob, tablet, team, units, where, settle } from "../b33";
import { osmotr } from "../stand";
import { centerLogin } from "../../support";

const text = async (p: Page, sel = "main", n = 350) => (await p.locator(sel).first().innerText()).replace(/\s+/g, " ").slice(0, n);
// день центра — по Алматы (UTC+5): ночью по UTC ещё «вчера», и сайт такой день не берёт
const ymd = (d: number) => new Date(Date.now() + 5 * 3_600_000 + d * DAY).toISOString().slice(0, 10);

osmotr("7-78 Вторая книга: причины отказа", { role: "руководитель", timeoutMin: 12 }, async ({ page, osm }) => {
  const c = await center(osm, page, "Вторая");
  await grant(c.org, "book", 9);
  const t = await tablet(osm, c.org, "balance");
  const id = await bookFromTablet(t.ctx.request, "Пример Первов", LATER);
  const shut = await bookFromTablet(t.ctx.request, "Пример Запертый", { plan: "later", staff: false, screen: false });
  const theirs = await bookFromTablet(t.ctx.request, "Пример Отданный", LATER);
  await must("у семьи", db().from("org_books").update({ custody: "family", handed_at: new Date().toISOString() }).eq("family_id", theirs));
  const person = async (family: string, name: string) => (await must<{ id: string }>("человек", db().from("family_entities").insert({ family_id: family, kind: "person", name_ru: name, story_ids: [], source: "family", birth_year: 1938, gender: "m" }).select("id").single())).id;
  await osm.check("В книге ещё нет людей", () => page.goto(`/center/books/${id}/second`));
  await person(id, "Пример Братов");
  await osm.check("Без отметки о согласии не идёт", async () => {
    await page.goto(`/center/books/${id}/second`);
    await page.getByTestId("second-pick").first().click();
    await page.getByTestId("second-go").click();
    await page.waitForTimeout(800);
    expect((await must<unknown[]>("ждут", db().from("org_elders").select("id").eq("org_id", c.org))).length).toBe(0);
  });
  await osm.check("С отметкой: человек ждёт", async () => {
    await page.locator("[name=agreed]").check();
    await page.getByTestId("second-go").click();
    await expect(page.getByTestId("second-note")).toHaveAttribute("data-note", "ok");
  });
  await osm.check("Человек уже ждёт: второй записи нет", async () => {
    await page.goto(`/center/books/${id}/second`);
    osm.note(`состояние человека: ${await page.getByTestId("second-person").first().getAttribute("data-state")}; ${await text(page)}`);
    await expect(page.getByTestId("second-pick")).toHaveCount(0);
  });
  await osm.check("Человек уже с книгой", async () => {
    const [w] = await must<{ id: string }[]>("ждёт", db().from("org_elders").select("id").eq("org_id", c.org));
    const r = await t.ctx.request.post("/api/kiosk/families", { multipart: { name: "Пример Братов", region: "kz", consent: "yes", plan: "later", showStaff: "yes", showScreen: "no", elderId: w!.id } });
    expect(r.status()).toBe(201);
    await page.goto(`/center/books/${id}/second`);
    osm.note(`состояние человека: ${await page.getByTestId("second-person").first().getAttribute("data-state")}; ${await text(page)}`);
  });
  for (const [what, f] of [["закрыта для сотрудников", shut], ["уже у семьи", theirs]] as const)
    await osm.check(`Первая книга ${what}`, async () => {
      osm.note(await where(page, `/center/books/${f}/second`).then((s) => s.replace(f, "книга")));
      osm.note(await text(page, "body"));
      await expect(page.getByTestId("second-form")).toHaveCount(0);
    });
});

osmotr("7-82, 7-83 Старейшины: ошибки, перенос, удаление, статусы", { role: "руководитель, сотрудник, система" }, async ({ page, osm }) => {
  const c = await center(osm, page, "Старейшины", { billing: "free" });
  const t = await tablet(osm, c.org);
  const s = await osm.person();
  await join(osm, s, c.org, "staff");
  await osm.check("Пустой список", () => s.goto("/center/elders"), { page: s });
  const add = async (name: string, phone: string, day: string, agreed: boolean) => {
    await s.goto("/center/elders");
    const f = s.getByTestId("elder-form");
    await f.evaluate((el: HTMLFormElement) => (el.noValidate = true));
    await f.locator("[name=name]").fill(name);
    await f.locator("[name=phone]").fill(phone);
    await f.locator("[name=day]").evaluate((el: HTMLInputElement, v) => { el.removeAttribute("min"); el.value = v; }, day);
    await f.locator("[name=agreed]").setChecked(agreed);
    await f.getByRole("button").click();
    await expect(s.getByTestId("elder-note")).toBeVisible();
    const n = await s.getByTestId("elder-note").getAttribute("data-note");
    osm.note(`заметка ${n}: «${(await s.getByTestId("elder-note").innerText()).trim()}»; имя осталось в поле: ${Boolean(await s.getByTestId("elder-form").locator("[name=name]").inputValue())}`);
    return n;
  };
  await osm.check("7-82 Без отметки о согласии", async () => expect(await add("Пример Безсогласия", "+7 700 111 22 33", ymd(0), false)).toBe("need_yes"), { page: s });
  await osm.check("7-82 Неверный телефон", async () => expect(await add("Пример Бестелефона", "12", ymd(0), true)).toBe("bad_phone"), { page: s });
  await osm.check("7-82 Прошедший день", async () => expect(await add("Пример Вчерашний", "+7 700 111 22 33", ymd(-3), true)).toBe("bad_day"), { page: s });
  await osm.check("7-82 Верная запись", async () => {
    expect(await add("Пример Гостев", "+7 700 111 22 33", ymd(0), true)).toBe("added");
    await expect(s.getByTestId("elder-row")).toHaveCount(1);
    osm.note(await text(s, "[data-testid=elders-list]"));
  }, { page: s });
  await osm.check("7-82 Планшет видит только имя", async () => {
    await t.page.goto("/kiosk/queue");
    await expect(t.page.getByTestId("kiosk-expected")).toContainText("Гостев");
    expect(await t.page.content()).not.toContain("111 22 33");
  }, { page: t.page });
  await osm.check("7-83 «Перенести» на другой день", async () => {
    await s.goto("/center/elders");
    const d = s.getByTestId("elder-row").locator("details").first();
    await d.locator("summary").click();
    await d.locator("[name=day]").fill(ymd(3));
    await d.getByRole("button").click();
    await expect(s.getByTestId("elder-note")).toHaveAttribute("data-note", "moved");
    await t.page.goto("/kiosk/queue");
    osm.note(`на планшете сегодня: ${await t.page.getByTestId("kiosk-expected").count()}`);
  }, { page: s });
  await osm.check("7-83 «Не пришёл» и «Записан»", async () => {
    await add("Пример Записанный", "", ymd(0), true);
    const rows = await must<{ id: string }[]>("старейшины", db().from("org_elders").select("id").eq("org_id", c.org).order("created_at"));
    const r = await t.ctx.request.post("/api/kiosk/families", { multipart: { name: "Пример Записанный", region: "kz", consent: "yes", plan: "later", showStaff: "yes", showScreen: "no", elderId: rows[1]!.id } });
    osm.note(`книга ждавшего: ${r.status()}`);
    await must("не пришёл", db().from("org_elders").update({ visit_on: ymd(-5) }).eq("id", rows[0]!.id));
    await runJob(page, "centers.elders");
    await s.goto("/center/elders");
    osm.note(await text(s, "main", 600));
  }, { page: s });
  await osm.check("7-83 «Удалить» → «Да, удалить»", async () => {
    const row = s.getByTestId("elder-row").filter({ hasText: "Гостев" });
    await row.locator("details").last().locator("summary").click();
    await osm.step("Вопрос перед удалением", async () => undefined, { page: s });
    await row.locator("details").last().getByRole("button").click();
    await expect(s.getByTestId("elder-note")).toHaveAttribute("data-note", "removed");
    await expect(s.locator("main")).not.toContainText("Гостев");
  }, { page: s });
});

osmotr("7-84…7-86, 7-102, 10-72, 10-73 Печать для центра", { role: "руководитель, оператор", timeoutMin: 14 }, async ({ page, osm }) => {
  const c = await center(osm, page, "Печать");
  await grant(c.org, "book", 6);
  const t = await tablet(osm, c.org, "balance");
  await osm.check("Заявок ещё нет", () => page.goto("/center/print"));
  await osm.check("Готовых книг нет", () => page.goto("/center/print/new"));
  const id = await bookFromTablet(t.ctx.request, "Пример Печатов", LATER);
  const gone = await bookFromTablet(t.ctx.request, "Пример Исчезнувший", LATER);
  await ready(id);
  await ready(gone);
  const [row, goneRow] = [String((await bookRow(id))!.id), String((await bookRow(gone))!.id)];
  await osm.check("Печати на балансе нет", () => page.goto(`/center/print/new?book=${row}`));
  await grant(c.org, "print", 30);
  const order = async (book: string, copies: string, address = "Алматы, улица Примерная, 1", name = "Пример Адресат") => {
    await page.goto(`/center/print/new?book=${book}`);
    const f = page.getByTestId("print-form");
    await f.evaluate((el: HTMLFormElement) => (el.noValidate = true));
    await f.locator("[name=copies]").fill(copies);
    await f.locator("[name=name]").fill(name);
    await f.locator("[name=address]").fill(address);
    await f.getByRole("button").click();
    await page.waitForURL(/[?&]r=/);
    return new URL(page.url()).searchParams.get("r");
  };
  for (const [what, n, addr] of [["0 экземпляров", "0", "Алматы, 1"], ["21 экземпляр", "21", "Алматы, 1"], ["без адреса", "1", ""]] as const)
    await osm.check(`7-84 ${what}: не принимают`, async () => {
      const r = await order(row, n, addr);
      osm.note(`ответ ${r}`);
      expect(r).not.toBe("ordered");
      expect(await units(c.org, "print")).toEqual([30, 0]);
    });
  await osm.check("7-84 Заявка на 2 экземпляра", async () => {
    expect(await order(row, "2")).toBe("ordered");
    expect(await units(c.org, "print")).toEqual([28, 2]);
  });
  await osm.check("7-86 «Отменить заявку», пока «Новая»", async () => {
    const d = page.locator("[data-print=new] details").first();
    await d.locator("summary").click();
    await osm.step("Вопрос перед отменой", async () => undefined);
    await d.getByRole("button").click();
    await expect(page.locator("[data-print=cancelled]")).toHaveCount(1);
    expect(await units(c.org, "print")).toEqual([30, 0]);
    const [p] = await must<{ delivery_enc: string }[]>("адрес", db().from("org_prints").select("delivery_enc").eq("org_id", c.org));
    expect(p!.delivery_enc).toBe("");
  });
  const s = await team(osm, "support", "/admin/centers/print");
  const a = s.page;
  const mine = (st: string) => a.locator(`[data-print=${st}]`, { hasText: c.name });
  await osm.check("10-72 «Отдать в печать»: старая вкладка центра отменить не может", async () => {
    await order(row, "1");
    const old = await page.context().newPage();
    await old.goto("/center/print");
    await a.goto("/admin/centers/print");
    await osm.step("Заявка у оператора", async () => undefined, { page: a });
    await mine("new").getByRole("button", { name: "Отдать в печать" }).click();
    await expect(mine("printing")).toHaveCount(1);
    const d = old.locator("[data-print=new] details").first();
    await d.locator("summary").click();
    await d.getByRole("button").click();
    await old.waitForURL(/[?&]r=/);
    osm.note(`поздняя отмена: ${new URL(old.url()).search}`);
    await expect(old.locator("[data-print=printing]")).toHaveCount(1);
    await expect(old.locator("[data-print=printing] details")).toHaveCount(0);
    await osm.step("Центр видит «В печати»", async () => undefined, { page: old });
    await old.close();
  }, { page: a });
  for (const [b, st] of [["Отметить «Отправлена»", "sent"], ["Отметить «Вручена»", "handed"]] as const)
    await osm.check(`10-72 ${b}`, async () => {
      await a.locator("[data-print]", { hasText: c.name }).getByRole("button", { name: b }).click();
      await expect(mine(st)).toHaveCount(1);
      await page.goto("/center/print");
      await expect(page.locator(`[data-print=${st}]`)).toHaveCount(1);
      osm.note(`письма руководителю: ${letterKinds(c.mail).join(" | ")}`);
    });
  await osm.check("10-72 После «Вручена» адрес стёрт", async () => {
    await expect(mine("handed")).not.toContainText("Примерная");
  }, { page: a });
  await osm.check("10-73 «Отменить заявку» оператором", async () => {
    await order(row, "3");
    const was = await units(c.org, "print");
    await a.goto("/admin/centers/print");
    const d = mine("new").locator("details");
    await d.locator("summary").click();
    await osm.step("Вопрос оператору", async () => undefined, { page: a });
    await d.getByRole("button").click();
    await settle(a);
    osm.note(`баланс печати было ${was.join("/")}, стало ${(await units(c.org, "print")).join("/")}; письма: ${letterKinds(c.mail).join(" | ")}`);
    expect((await units(c.org, "print"))[0]).toBe(was[0]! + 3);
  }, { page: a });
  await osm.check("10-73 Заявка, у которой книгу забрали: только отмена", async () => {
    await order(goneRow, "1");
    await must("отвязана", db().from("org_books").update({ custody: "detached", detached_at: new Date().toISOString(), show_staff: false, show_screen: false, family_id: null }).eq("family_id", gone));
    await a.goto("/admin/centers/print");
    await expect(mine("new").getByRole("button", { name: "Отдать в печать" })).toHaveCount(0);
  }, { page: a });
  await osm.check("10-73, А-5 «Печать для семей (не центры)»", async () => {
    const l = a.getByRole("link", { name: /семей|семьи/i });
    osm.note(`ссылки: ${(await l.evaluateAll((x) => x.map((e) => `${e.textContent?.trim()}→${e.getAttribute("href")}`))).join("; ")}`);
    osm.note(await text(a, "main", 700));
  }, { page: a });
  await osm.check("7-85 Доплата за печать: книга без печати", async () => {
    await must("печать кончилась", db().from("org_balance").update({ available: 0, held: 0 }).eq("org_id", c.org).eq("unit", "print"));
    await must("куплена", db().from("org_books").update({ paid: "spent" }).eq("family_id", id));
    await page.goto(`/center/print/new?book=${row}`);
    osm.note(await text(page, "[data-testid=print-none]", 600));
    const add = page.getByTestId("print-add");
    if (await add.count()) {
      await add.getByRole("button").dblclick();
      await settle(page);
      osm.note(`после «Получить счёт»: ${new URL(page.url()).pathname}${new URL(page.url()).search}`);
      osm.note(`счетов: ${(await must<unknown[]>("счета", db().from("org_invoices").select("id").eq("org_id", c.org))).length}`);
      await page.goto(`/center/print/new?book=${row}`);
      await expect(page.getByTestId("print-add-wait")).toBeVisible();
    }
  });
});

osmotr("7-87, 7-102, 10-74 Помощь", { role: "руководитель, сотрудник, оператор", timeoutMin: 12 }, async ({ page, osm }) => {
  const c = await center(osm, page, "Помощь");
  const a = (await team(osm, "support", "/admin/centers/help")).page;
  await osm.check("Помощь: пустой список", () => page.goto("/center/help"));
  const send = async (topic: number, body: string) => {
    await page.goto("/center/help");
    const f = page.getByTestId("help-form");
    await f.locator("[name=topic]").selectOption({ index: topic });
    await f.locator("[name=text]").fill(body);
    await f.getByRole("button").click();
    await expect(page.getByTestId("ticket-status")).toHaveAttribute("data-status", "new");
    return new URL(page.url()).pathname;
  };
  let first = "";
  await osm.check("7-87 Вопрос отправлен", async () => {
    first = await send(1, "Как подключить второй планшет?");
    osm.note(`письма: ${letterKinds(c.mail).join(" | ") || "нет"}`);
  });
  await osm.check("10-74 Список обращений", () => a.goto("/admin/centers/help"), { page: a });
  await osm.check("10-74 «Отправить ответ»", async () => {
    await a.getByTestId("tickets-waiting").locator("li", { hasText: c.name }).getByRole("link").first().click();
    await a.getByTestId("ticket-answer").locator("[name=text]").fill("Кабинет → Планшеты → «Добавить планшет».");
    await a.getByTestId("ticket-answer").getByRole("button").click();
    await expect(a).toHaveURL(/\/admin\/centers\/help\?ok=/);
    osm.note(`письма: ${letterKinds(c.mail).join(" | ")}`);
  }, { page: a });
  await osm.check("7-87 Ответ виден, «Дописать»", async () => {
    await page.goto(first);
    await expect(page.getByTestId("ticket-status")).toHaveAttribute("data-status", "answered");
    await osm.step("Ответ команды", async () => undefined);
    await page.getByTestId("ticket-reply").locator("[name=text]").fill("Спасибо, а код действует сколько?");
    await page.getByTestId("ticket-reply").getByRole("button").first().click();
    await settle(page);
    osm.note(`статус после «Дописать»: ${await page.getByTestId("ticket-status").getAttribute("data-status")}`);
    await expect(page.getByTestId("ticket-messages")).toContainText("код действует");
  });
  await osm.check("7-87 «Вопрос решён, закрыть»", async () => {
    await page.getByTestId("ticket-close").click();
    await settle(page);
    await page.goto(first);
    osm.note(`статус: ${await page.getByTestId("ticket-status").getAttribute("data-status")}`);
    await page.goto("/center/help");
  });
  await osm.check("10-74 Просрочено и «Закрыть без ответа»", async () => {
    await send(2, "Второй вопрос проверки");
    await must("давно", db().from("org_tickets").update({ created_at: ago(9 * DAY) }).eq("org_id", c.org));
    await a.goto("/admin/centers/help");
    const li = a.getByTestId("tickets-waiting").locator("li", { hasText: c.name });
    osm.note(await text(a));
    await osm.step("Просроченное обращение", async () => undefined, { page: a });
    await li.getByRole("link").first().click();
    await osm.step("Обращение: «Закрыть без ответа»", async () => undefined, { page: a });
    await a.getByRole("button", { name: /Закрыть/ }).click();
    await settle(a);
    await a.goto("/admin/centers/help");
    await expect(a.getByTestId("tickets-done").locator("li", { hasText: c.name })).toHaveCount(2);
  }, { page: a });
});

osmotr("7-88, 7-89, 7-106 Планшеты, волонтёры, ночь", { role: "руководитель, сотрудник, система", timeoutMin: 12 }, async ({ page, osm }) => {
  const c = await center(osm, page, "Планшеты", { billing: "free" });
  await osm.check("7-88 Планшетов нет", () => page.goto("/center/tablets"));
  let code = "";
  await osm.check("7-88 «Добавить планшет»: код", async () => {
    await page.locator("[name=name]").fill("Планшет в холле");
    await page.getByRole("button", { name: /Добавить планшет/ }).click();
    code = (await page.getByTestId("tablet-code").innerText()).trim();
    osm.secret(code);
  });
  const k = await osm.person();
  const pair = async (v: string) => {
    await k.goto("/kiosk/connect");
    await k.getByTestId("kiosk-connect-input").fill(v);
    await k.getByRole("button", { name: "Подключить" }).click();
    await k.waitForTimeout(2500);
  };
  await osm.check("7-88 Код старше 10 минут не подходит", async () => {
    await must("11 минут", db().from("org_tablet_codes").update({ expires_at: ago(60_000) }).eq("org_id", c.org));
    await pair(code);
    osm.note(await text(k, "body"));
    await expect(k.getByTestId("kiosk-connected")).toHaveCount(0);
  }, { page: k });
  const t = await tablet(osm, c.org);
  const night = await bookFromTablet(t.ctx.request, "Пример Ночной", LATER);
  await must("планшет свободен", db().from("org_tablets").update({ family_id: null }).eq("id", t.id));
  await osm.check("7-88 Планшет подключён", async () => {
    await page.goto("/center/tablets");
    await expect(page.getByTestId("tablet-list")).toBeVisible();
    osm.note(await text(page, "[data-testid=tablet-list]"));
  });
  const s = await osm.person();
  await join(osm, s, c.org, "staff");
  await osm.check("7-88 Планшеты сотруднику", async () => osm.note(`${await where(s, "/center/tablets")}: ${await text(s, "body", 200)}`), { page: s });
  const list = s.getByTestId("volunteer-list");
  const vol = async () => (await list.locator("li", { hasText: "Пример Помощник" }).locator("p").allInnerTexts()).join(" ").match(/\b\d{4}\b/)?.[0] ?? "";
  let one = "";
  await osm.check("7-89 «Добавить волонтёра»: код один раз", async () => {
    await s.goto("/center/volunteers");
    await s.locator("[name=name]").fill("Пример Помощник");
    await s.getByRole("button", { name: /Добавить волонтёра/ }).click();
    await expect(list.locator("li", { hasText: "Пример Помощник" })).toBeVisible();
    one = (await s.locator("main").innerText()).match(/(?<!\d)\d{4}(?!\d)/)?.[0] ?? "";
    osm.secret(one);
    expect(one).toMatch(/^\d{4}$/);
  }, { page: s });
  await osm.check("7-89 После обновления кода не видно", async () => {
    await s.reload();
    osm.note(`четыре цифры подряд в списке: ${await vol() ? "есть" : "нет"}`);
    osm.note(await text(s, "[data-testid=volunteer-list]"));
  }, { page: s });
  const row = () => list.locator("li", { hasText: "Пример Помощник" });
  const enterCode = async (v: string) => {
    await must("день закрыт", db().from("org_days").update({ closed_at: new Date().toISOString(), closed_by: "volunteer" }).eq("tablet_id", t.id).is("closed_at", null));
    await must("день закрыт", db().from("org_tablets").update({ day_id: null, bad_codes: 0, paused_until: null, mode: null }).eq("id", t.id)).catch(() => undefined);
    await t.page.goto("/kiosk");
    const b = t.page.getByTestId("kiosk-home-record");
    if (await b.count()) await b.click();
    await t.page.getByTestId("kiosk-code-input").fill(v);
    if (await t.page.getByTestId("kiosk-code-go").count()) await t.page.getByTestId("kiosk-code-go").click().catch(() => undefined);
    await t.page.waitForTimeout(2500);
    return (await t.page.getByTestId("kiosk-code-input").count()) ? "не пустил" : "пустил";
  };
  await osm.check("7-89 Код волонтёра на планшете", async () => osm.note(`код: ${await enterCode(one)}`), { page: t.page });
  await osm.check("7-89 «Сменить код»: старый не подходит", async () => {
    await row().locator("form").first().getByRole("button").click();
    await s.waitForTimeout(1500);
    const two = (await row().innerText()).match(/(?<!\d)\d{4}(?!\d)/)?.[0] ?? "";
    osm.secret(two);
    expect(two).toMatch(/^\d{4}$/);
    const old = await enterCode(one);
    const fresh = await enterCode(two);
    osm.note(`старый код: ${old}; новый: ${fresh}`);
    expect([old, fresh]).toEqual(["не пустил", "пустил"]);
    one = two;
  }, { page: s });
  await osm.check("7-89 «Выключить»: код не подходит", async () => {
    await s.goto("/center/volunteers");
    await row().locator("summary").click();
    await osm.step("Вопрос перед выключением", async () => undefined, { page: s });
    await row().locator("details").getByRole("button").click();
    await expect(row()).toHaveAttribute("data-active", "false");
    expect(await enterCode(one)).toBe("не пустил");
  }, { page: s });
  await osm.check("7-89 «Включить и выдать код»", async () => {
    await s.goto("/center/volunteers");
    await row().getByRole("button").first().click();
    await expect(row()).toHaveAttribute("data-active", "true");
  }, { page: s });
  const who = (await must<{ volunteer_id: string }[]>("волонтёр", db().from("org_days").select("volunteer_id").eq("tablet_id", t.id).not("volunteer_id", "is", null).limit(1)))[0]!.volunteer_id;
  await osm.check("7-106 Ночь: забытый день закрыт", async () => {
    const [d] = await must<{ id: string }[]>("день", db().from("org_days").insert({ org_id: c.org, tablet_id: t.id, volunteer_id: who, closes_at: ago(60_000) }).select("id"));
    await must("день на планшете", db().from("org_tablets").update({ day_id: d!.id, family_id: null, last_seen_at: ago(3 * 3_600_000) }).eq("id", t.id));
    osm.note(JSON.stringify(await runJob(page, "centers.night")));
    const [x] = await must<{ closed_at: string | null; closed_by: string | null }[]>("день", db().from("org_days").select("closed_at, closed_by").eq("id", d!.id));
    expect(x!.closed_at).toBeTruthy();
    osm.note(`закрыл: ${x!.closed_by}`);
  }, { shot: false });
  await osm.check("7-106 Ночью идёт запись: день не прерван", async () => {
    const [d] = await must<{ id: string }[]>("день", db().from("org_days").insert({ org_id: c.org, tablet_id: t.id, volunteer_id: who, closes_at: ago(60_000) }).select("id"));
    await must("запись идёт", db().from("org_tablets").update({ day_id: d!.id, mode: "work", family_id: night, last_seen_at: new Date().toISOString() }).eq("id", t.id));
    osm.note(JSON.stringify(await runJob(page, "centers.night")));
    const [x] = await must<{ closed_at: string | null }[]>("день", db().from("org_days").select("closed_at").eq("id", d!.id));
    osm.note(`день закрыт: ${Boolean(x!.closed_at)}`);
    expect(x!.closed_at).toBeNull();
  }, { shot: false });
  await osm.check("7-88 «Отключить» → «Да, отключить»", async () => {
    await page.goto("/center/tablets");
    const li = page.locator(`[data-tablet="${t.id}"]`);
    await li.locator("summary").click();
    await osm.step("Вопрос перед отключением", async () => undefined);
    await li.locator("form button[type=submit]").click();
    await expect(page.locator(`[data-tablet="${t.id}"]`)).toHaveCount(0);
    await t.page.goto("/kiosk");
    await osm.step("Отключённый планшет", async () => undefined, { page: t.page });
  });
});

osmotr("7-91, 7-92, 7-93, 7-94, 7-33 Статистика, пример, архив, журнал", { role: "руководитель, сотрудник", timeoutMin: 12 }, async ({ page, osm }) => {
  const c = await center(osm, page, "Числа", { billing: "free" });
  const t = await tablet(osm, c.org);
  const [a, b, d] = [await bookFromTablet(t.ctx.request, "Пример Архивный", LATER), await bookFromTablet(t.ctx.request, "Пример Экранный", { ...LATER, staff: false }), await bookFromTablet(t.ctx.request, "Пример Прошлогодний", LATER)];
  for (const f of [a, b, d]) await ready(f);
  await must("у семьи", db().from("org_books").update({ custody: "family", handed_at: new Date().toISOString() }).eq("family_id", b));
  await must("прошлый год", db().from("org_books").update({ created_at: ago(400 * DAY), first_chapter_at: ago(399 * DAY) }).eq("family_id", d));
  await osm.check("7-91 Статистика", async () => {
    await page.goto("/center/stats");
    osm.note((await page.locator("[data-stat]").evaluateAll((l) => l.map((e) => `${e.getAttribute("data-stat")}=${e.getAttribute("data-n")}`))).join(", "));
  });
  await osm.check("7-91 Другой год", async () => {
    const y = page.locator("nav a[href*='y=']");
    osm.note(`годы: ${(await y.allInnerTexts()).join(", ") || "нет выбора"}`);
    if (await y.count()) await y.last().click();
    osm.note(await text(page, "[data-testid=stats-months]"));
  });
  await osm.check("7-91 «Скачать таблицу»: без имён, кириллица", async () => {
    const r = await page.request.get((await page.getByTestId("stats-download").getAttribute("href"))!);
    const buf = await r.body();
    const s = buf.toString("utf8");
    osm.note(`тип ${r.headers()["content-type"]}, первые байты ${buf.subarray(0, 3).toString("hex")}, начало: ${s.slice(0, 200).replace(/\s+/g, " ")}`);
    expect(s).not.toMatch(/Архивный|Экранный|Прошлогодний/);
  }, { shot: false });
  await osm.check("7-92 Пример после подтверждения", async () => {
    await page.goto("/center/example");
    await expect(page.getByTestId("center-example-note")).toBeVisible();
    await expect(page.locator("main")).not.toContainText("Архивный");
  });
  await osm.check("7-93 Архив руководителя", async () => {
    await page.goto("/center/archive");
    osm.note(await text(page, "main", 500));
    await expect(page.locator("main")).not.toContainText("Экранный");
    expect(await page.locator("main a[href*='/f/']").count()).toBe(0);
    if (await page.locator("main summary").count()) await page.locator("main summary").first().click();
  });
  for (const role of ["руководитель", "сотрудник"] as const) {
    const p = role === "сотрудник" ? await osm.person() : page;
    if (role === "сотрудник") await join(osm, p, c.org, "staff");
    await osm.check(`7-94 «Семьи» по старому адресу: ${role}`, async () => osm.note(await where(p, "/center/families")), { page: p, shot: false });
  }
  await osm.check("7-33 Журнал: 50 записей и «Показать раньше»", async () => {
    await must("записи", db().from("org_events").insert(Array.from({ length: 70 }, (_, i) => ({ org_id: c.org, actor_kind: "manager", action: "plan_changed", at: ago((i + 1) * 3_600_000) }))));
    await page.goto("/center/settings/log");
    osm.note(`строк: ${await page.getByTestId("center-log").locator("li").count()}; ${await text(page, "[data-testid=center-log]", 500)}`);
    await expect(page.locator("main")).not.toContainText(/Архивный|Экранный/);
  });
  await osm.check("7-33 «Показать раньше»", async () => {
    await page.getByRole("link", { name: /раньше/ }).click();
    await page.waitForURL(/before=/);
    osm.note(`строк: ${await page.getByTestId("center-log").locator("li").count()}`);
  });
});

osmotr("7-31, 7-32 Оформление и логотип", { role: "руководитель", timeoutMin: 12 }, async ({ page, osm }) => {
  const c = await center(osm, page, "Оформление", { billing: "free" });
  const t = await tablet(osm, c.org);
  const f = () => page.getByTestId("center-brand-form");
  await osm.check("7-31 Экран оформления", () => page.goto("/center/settings/brand"));
  await osm.check("7-31 Цвет, языки, наборы, приветствие: предпросмотр", async () => {
    await f().locator("[name=color]").nth(2).check();
    for (const l of ["ru", "kk", "ko"]) await f().locator(`[name=langs][value=${l}]`).check();
    await f().locator("[name=greeting_ru]").fill("Здравствуйте! Рады вам в нашем центре");
    await f().locator("[name=greeting_kk]").fill("Қош келдіңіз!");
    const packs = f().locator("[name=packs]");
    osm.note(`наборы: ${(await f().locator("label", { has: page.locator("[name=packs]") }).allInnerTexts()).join(", ")}`);
    await packs.last().check();
    await expect(page.getByTestId("center-brand-preview")).toContainText("Рады вам");
  });
  await osm.check("7-31 «Сохранить» и вид на планшете", async () => {
    await page.getByTestId("center-brand-save").click();
    await page.waitForURL(/r=/);
    osm.note(`ответ ${new URL(page.url()).search}`);
    await t.page.goto("/kiosk");
    await expect(t.page.locator("body")).toContainText("Рады вам");
    await osm.step("Планшет в новом оформлении", async () => undefined, { page: t.page });
  });
  await osm.check("7-31 Без единого языка сохранить нельзя", async () => {
    await page.goto("/center/settings/brand");
    while (await f().locator("[name=langs]:checked").count()) await f().locator("[name=langs]:checked").first().uncheck();
    await page.getByTestId("center-brand-save").click();
    await expect(page.getByTestId("center-brand-error")).toBeVisible();
    osm.note(`ошибка: «${await page.getByTestId("center-brand-error").innerText()}»; приветствие в поле: «${await f().locator("[name=greeting_ru]").inputValue()}»`);
  });
  const PNG = async (w: number, noise = false) => {
    const sharp = (await import("sharp")).default;
    const raw = Buffer.alloc(w * w * 3, 0);
    for (let i = 0; i < raw.length; i++) raw[i] = noise ? Math.floor(Math.random() * 256) : i % 3 === 0 ? 170 : 90;
    return sharp(raw, { raw: { width: w, height: w, channels: 3 } });
  };
  const logo = page.getByTestId("center-logo-form");
  const send = async (name: string, mimeType: string, buffer: Buffer) => {
    await page.goto("/center/settings/brand");
    await logo.locator("input[type=file]").setInputFiles({ name, mimeType, buffer });
    await page.waitForTimeout(300);
    const b = logo.locator("button[type=submit]");
    if (await b.isEnabled()) {
      await b.click();
      await page.waitForTimeout(3000);
    } else osm.note("кнопка неактивна");
    const e = page.getByTestId("center-logo-error");
    osm.note(`${name}, ${Math.round(buffer.length / 1024)} КБ: ${(await e.count()) ? `ошибка «${(await e.innerText()).trim()}»` : "без ошибки"}; логотип в предпросмотре: ${await page.getByTestId("center-brand-logo").count()}`);
  };
  await osm.check("7-32 PNG принят", async () => {
    await send("logo.png", "image/png", await (await PNG(300)).png().toBuffer());
    await expect(page.getByTestId("center-brand-logo").first()).toBeVisible();
    await t.page.goto("/kiosk");
    await osm.step("8-31 Логотип на планшете", async () => undefined, { page: t.page });
  });
  await osm.check("7-32 JPEG принят", async () => {
    await send("logo.jpg", "image/jpeg", await (await PNG(320)).jpeg().toBuffer());
    await expect(page.getByTestId("center-brand-logo").first()).toBeVisible();
  });
  await osm.check("7-32 SVG отклонён", () => send("logo.svg", "image/svg+xml", Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"/>')));
  await osm.check("7-32 Файл больше 1 МБ отклонён", async () => send("big.png", "image/png", await (await PNG(700, true)).png().toBuffer()));
  await osm.check("7-32 «Убрать» логотип", async () => {
    await page.goto("/center/settings/brand");
    const d = page.locator("details", { has: page.locator("button.text-danger") }).first();
    await d.locator("summary").click();
    await d.locator("button[type=submit]").click();
    await settle(page);
    await expect(page.getByTestId("center-brand-logo")).toHaveCount(0);
  });
});

osmotr("7-90, 10-64, 10-66, 7-15 АКНЦ: общий код, волонтёры, перевод на баланс", { role: "PIN-центр, суперадмин", timeoutMin: 12 }, async ({ page, osm }) => {
  await osm.check("7-90 АКНЦ по PIN: «Волонтёры киоска»", async () => {
    await centerLogin(page, "/center/volunteers");
    await page.goto("/center/volunteers");
  });
  const name = `Пример Волонтёр ${Date.now().toString(36)}`;
  await osm.check("7-90 Добавить имя сразу, не дожидаясь загрузки", async () => {
    await page.goto("/center/volunteers", { waitUntil: "commit" });
    await page.locator("form input:not([type=hidden])").first().fill(name);
    await page.getByRole("button", { name: /Добавить/ }).first().click();
    await expect(page.locator("main")).toContainText(name);
  });
  await osm.check("7-90 Имя на киоске, выключенного нет", async () => {
    const k = await osm.person();
    await k.goto("/kiosk");
    await k.getByLabel("PIN волонтёра").fill(E2E_ENV.KIOSK_PIN);
    await k.keyboard.press("Enter");
    await k.waitForTimeout(3000);
    await k.goto("/kiosk/new");
    await settle(k);
    await osm.step("Киоск АКНЦ: список волонтёров", async () => osm.note(`есть имя: ${(await k.content()).includes(name)}`), { page: k });
    const row = page.locator("li", { hasText: name });
    await row.getByRole("button").first().click();
    await page.waitForTimeout(1500);
    await k.reload();
    await k.waitForTimeout(2000);
    osm.note(`после выключения имя на киоске: ${(await k.content()).includes(name)}`);
  });
  const sa = await team(osm, "superadmin", "/admin/centers/aknc");
  const a = sa.page;
  const org = async () => must<Record<string, unknown>>("АКНЦ", db().from("orgs").select("*").eq("id", "aknc").single());
  await osm.check("10-65 Карточка АКНЦ в админке", async () => osm.note(await text(a, "main", 900)), { page: a });
  await osm.check("10-66 Без руководителя и планшета общий PIN не выключить", async () => {
    const box = a.locator("details", { hasText: "Выключить общий PIN" }).first();
    osm.note(`кнопка есть: ${await box.count()}`);
    osm.note(await text(a.locator("section", { hasText: "общий PIN" }).first().page(), "main", 300));
    if (await box.count()) {
      await box.locator("summary").click();
      await osm.step("Вопрос «Да, выключить»", async () => undefined, { page: a });
      await box.locator("button[type=submit]").click();
      await settle(a);
      osm.note(`ответ: ${decodeURIComponent(new URL(a.url()).search).slice(0, 200)}; pin_login=${String((await org()).pin_login)}`);
    }
  }, { page: a });
  await osm.check("10-66 С руководителем и планшетом: выключить", async () => {
    const m = await osm.person();
    await join(osm, m, "aknc", "manager", "aknc-boss");
    await must("код", db().from("org_tablets").insert({ org_id: "aknc", name: "Планшет АКНЦ", token_hash: `b33-${Date.now().toString(36)}`.padEnd(64, "0"), last_seen_at: new Date().toISOString() }));
    await a.goto("/admin/centers/aknc");
    const box = a.locator("details", { hasText: "Выключить общий PIN" }).first();
    await box.locator("summary").click();
    await box.locator("button[type=submit]").click();
    await settle(a);
    osm.note(`ответ: ${decodeURIComponent(new URL(a.url()).search).slice(0, 200)}; pin_login=${String((await org()).pin_login)}`);
    expect((await org()).pin_login).toBe(false);
    await m.goto("/center");
    await osm.step("Личный вход руководителя АКНЦ работает", async () => osm.note(await text(m, "body", 200)), { page: m });
  }, { page: a });
  await osm.check("7-15 Общий код отключён: адрес АКНЦ", async () => {
    const g = await osm.person();
    await g.goto("/center/aknc");
    osm.note(`адрес ${new URL(g.url()).pathname}; форма PIN: ${await g.getByLabel("PIN центра").count()}`);
    await expect(g.getByLabel("PIN центра")).toHaveCount(0);
    await osm.step("Адрес АКНЦ без общего кода", async () => undefined, { page: g });
    await page.goto("/center/families");
    await osm.step("Старая вкладка по PIN после отключения", async () => osm.note(`${new URL(page.url()).pathname}: ${await text(page, "body", 200)}`));
    const k = await osm.person();
    await k.goto("/kiosk");
    osm.note(`киоск: поле PIN волонтёра ${await k.getByLabel("PIN волонтёра").count()}`);
    await osm.step("Киоск без общего кода", async () => undefined, { page: k });
  }, { page: a });
  await osm.check("10-66 «Включить общий PIN»", async () => {
    await a.goto("/admin/centers/aknc");
    const box = a.locator("details", { hasText: "Включить общий PIN" }).first();
    await box.locator("summary").click();
    await box.locator("button[type=submit]").click();
    await settle(a);
    expect((await org()).pin_login).toBe(true);
  }, { page: a });
  await osm.check("10-64 «Перевести АКНЦ на баланс»", async () => {
    await a.goto("/admin/centers/aknc");
    const old = await a.context().newPage();
    await old.goto("/admin/centers/aknc");
    const press = async (p: Page) => {
      const box = p.locator("details", { hasText: "Перевести АКНЦ на баланс" }).first();
      await box.locator("summary").click();
      await box.locator("button[type=submit]").click();
      await settle(p);
    };
    const box = a.locator("details", { hasText: "Перевести АКНЦ на баланс" }).first();
    await box.locator("summary").click();
    await osm.step("Вопрос «Да, перевести и добавить 10 книг»", async () => undefined, { page: a });
    await box.locator("button[type=submit]").click();
    await settle(a);
    osm.note(`баланс: ${(await units("aknc")).join("/")}, billing=${String((await org()).billing)}`);
    await press(old);
    osm.note(`повтор со старой вкладки: ${(await units("aknc")).join("/")}; ${decodeURIComponent(new URL(old.url()).search).slice(0, 160)}`);
    expect((await units("aknc"))[0]).toBe(10);
    await a.goto("/admin/centers/aknc");
    await expect(a.getByText("Перевести АКНЦ на баланс")).toHaveCount(0);
  }, { page: a });
});

osmotr("7-85 Доплата за печать: купленная книга без печати", { role: "руководитель" }, async ({ page, osm }) => {
  const c = await center(osm, page, "Доплата");
  const bill = await must<{ id: string }>("счёт", db().from("org_invoices").insert({ org_id: c.org, lines: [{ sku: "center.book", title: "Книга", qty: 1, unitKzt: 11_920, totalKzt: 11_920 }], total_kzt: 11_920, status: "paid", paid_at: new Date().toISOString(), idem: `b33:bill:${c.org}` }).select("id").single());
  // журнал баланса только пополняется (стереть нельзя), поэтому книга покупается с самого начала, а откладывает и списывает её сам продукт
  await must("баланс", db().from("org_balance").upsert({ org_id: c.org, unit: "book", available: 1, held: 0 }));
  await must("покупка", db().from("org_balance_log").insert({ org_id: c.org, unit: "book", actor: "e2e", kind: "purchase", d_available: 1, d_held: 0, after_available: 1, after_held: 0, invoice_id: bill.id, idem: `b33:buy:${c.org}` }));
  const t = await tablet(osm, c.org, "balance");
  const id = await bookFromTablet(t.ctx.request, "Пример Доплатин", LATER);
  await ready(id);
  const row = String((await bookRow(id))!.id);
  if ((await bookRow(id))!.paid !== "spent") {
    await must("потрачена", db().from("org_books").update({ paid: "spent" }).eq("id", row));
    await must("баланс пуст", db().from("org_balance").update({ available: 0, held: 0 }).eq("org_id", c.org));
    await must("списали", db().from("org_balance_log").insert({ org_id: c.org, unit: "book", actor: "e2e", kind: "spend", d_available: 0, d_held: -1, after_available: 0, after_held: 0, org_book_id: row, idem: `b33:spend:${c.org}` }));
  }
  const bills = async () => must<{ total_kzt: number; status: string }[]>("счета", db().from("org_invoices").select("total_kzt, status").eq("org_id", c.org).eq("status", "issued"));
  await osm.check("7-85 Доплата 15 980 ₸ и откуда она", async () => {
    await page.goto(`/center/print/new?book=${row}`);
    await expect(page.getByTestId("print-add")).toBeVisible();
    osm.note(await text(page, "[data-testid=print-add]", 600));
  });
  await osm.check("7-85 «Получить счёт» дважды быстро: счёт один", async () => {
    await page.getByTestId("print-add").getByRole("button").dblclick();
    await settle(page);
    await page.waitForTimeout(1500);
    osm.note(`адрес: ${new URL(page.url()).pathname}${new URL(page.url()).search}; счета: ${JSON.stringify(await bills())}`);
    expect(await bills()).toEqual([{ total_kzt: 15_980, status: "issued" }]);
  });
  await osm.check("7-85 Повторно: счёт уже ждёт оплаты", async () => {
    await page.goto(`/center/print/new?book=${row}`);
    await expect(page.getByTestId("print-add-wait")).toBeVisible();
    osm.note(await text(page, "[data-testid=print-none]", 600));
  });
});
