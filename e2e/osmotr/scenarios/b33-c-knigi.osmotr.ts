// Б3-3, область 7: книги центра, согласия, передача, удаление, уход — 7-28, 7-29, 7-57…7-75, 7-95, 7-98, 7-100, 7-101, 7-105, 10-67, 10-68.
import type { Page } from "@playwright/test";
import { accountId, ago, bookFromTablet, bookRow, center, confirm, DAY, db, enter, expect, grant, join, LATER, letterKinds, must, ready, runJob, stale, tablet, takeUrl, team, where, type Plan, settle } from "../b33";
import { osmotr, type Osm } from "../stand";

const CLOSED: Plan = { plan: "center", staff: false, screen: false };
const text = async (p: Page, sel = "main", n = 350) => (await p.locator(sel).first().innerText()).replace(/\s+/g, " ").slice(0, n);
const set = (family: string, v: Record<string, unknown>) => must("книга", db().from("org_books").update(v).eq("family_id", family));

/** Передать книгу кодом с планшета: семья забирает сразу. */
async function give(osm: Osm, page: Page, org: string, family: string, who = "owner"): Promise<{ page: Page; mail: string; at: string }> {
  await page.goto(`/center/books/${family}/handover`);
  await page.getByTestId("hand-make-tablet").click();
  await expect(page.getByTestId("hand-live")).toBeVisible();
  const at = await takeUrl(osm, org);
  const o = await osm.person();
  const mail = osm.email(who);
  await o.goto(at);
  await enter(osm, o, mail);
  await o.getByTestId("take-go").click();
  await expect(o.getByTestId("take-show").or(o.getByTestId("take-open")).first()).toBeVisible();
  return { page: o, mail, at };
}

osmotr("7-57…7-61 Список, фильтры, решение, показ", { role: "руководитель, сотрудник", timeoutMin: 12 }, async ({ page, osm }) => {
  const c = await center(osm, page, "Книги", { billing: "free" });
  await osm.check("Пустой список с подсказкой", () => page.goto("/center/books"));
  const t = await tablet(osm, c.org);
  const wait = await bookFromTablet(t.ctx.request, "Пример Ждущий", LATER);
  const going = await bookFromTablet(t.ctx.request, "Пример Пишущий", LATER);
  const done = await bookFromTablet(t.ctx.request, "Пример Готовый", LATER);
  const now = await bookFromTablet(t.ctx.request, "Пример Передаваемый", { ...LATER, plan: "now" });
  const shut = await bookFromTablet(t.ctx.request, "Пример Закрытый", CLOSED);
  await ready(going, ["roots", "childhood"]);
  await ready(done);
  await ready(now);
  await osm.check("7-57 Все книги", async () => {
    await page.goto("/center/books");
    await expect(page.getByTestId("book-row")).toHaveCount(5);
    osm.note(await text(page, "[data-testid=books-list]"));
  });
  const filters = await page.locator("[data-testid^=books-filter-]").evaluateAll((l) => l.map((e) => (e as HTMLElement).dataset.testid!));
  for (const f of filters)
    await osm.check(`7-57 Фильтр ${f.replace("books-filter-", "")}`, async () => {
      await page.getByTestId(f).click();
      await settle(page);
      osm.note(`«${(await page.getByTestId(f).innerText()).trim()}»: ${(await page.getByTestId("book-row").allInnerTexts()).map((x) => x.replace(/\s+/g, " ")).join(" / ") || (await text(page))}`);
    });
  await osm.check("7-58 «Открыть книгу», пока книга у центра", async () => {
    await page.goto(`/center/books/${done}`);
    await page.getByTestId("book-open").click();
    await settle(page);
    osm.note(await text(page, "body"));
  });
  await osm.check("7-58 «Древо»", async () => {
    await page.goto(`/center/books/${done}`);
    await page.getByTestId("book-tree").click();
    await expect(page).toHaveURL(new RegExp(`/center/tree/${done}`));
    await settle(page);
  });
  await osm.check("7-59 Закрытая книга и её древо по адресу", async () => {
    await page.goto(`/center/books/${shut}`);
    await expect(page.getByTestId("book-closed")).toBeVisible();
    await expect(page.getByTestId("book-open")).toHaveCount(0);
    osm.note(`древо по адресу: ${await where(page, `/center/tree/${shut}`)}`);
    await page.goto(`/center/books/${shut}`);
  });
  for (const plan of ["now", "center", "later"] as const)
    await osm.check(`7-60 «Изменить решение»: ${plan}`, async () => {
      await page.goto(`/center/books/${wait}`);
      await page.locator("details", { has: page.getByTestId("book-plan-form") }).locator("summary").click();
      await page.getByTestId("book-plan-form").locator(`input[value=${plan}]`).check();
      await page.getByTestId("book-plan-form").getByRole("button").click();
      await expect(page.getByTestId("book-plan")).toHaveAttribute("data-plan", plan);
      expect((await bookRow(wait))!.custody).toBe("center");
    });
  const show = await t.ctx.newPage();
  await osm.check("7-61 До отзыва книга видна на экране «Показ»", async () => {
    await show.goto("/kiosk/read");
    osm.note(`книг на полке: ${await show.locator("[data-shelf-book]").count()}`);
  }, { page: show, shot: false });
  for (const w of ["screen", "staff"] as const)
    await osm.check(`7-61 «Убрать показ»: ${w}`, async () => {
      await page.goto(`/center/books/${done}`);
      const f = page.getByTestId(`show-stop-${w}`);
      await page.locator("details", { has: f }).locator("summary").click();
      await osm.step(`Вопрос перед отзывом: ${w}`, async () => undefined);
      await f.getByRole("button").click();
      await expect(page.getByTestId("book-note")).toHaveAttribute("data-note", "stopped");
      await expect(page.getByTestId(`show-stop-${w}`)).toHaveCount(0);
      osm.note(await text(page, "[data-testid=book-show]"));
    });
  await osm.check("7-61 На полке показа книги больше нет", async () => {
    await show.goto("/kiosk/read");
    await expect(show.locator(`[data-shelf-book="${done}"]`)).toHaveCount(0);
    osm.note(`книг на полке: ${await show.locator("[data-shelf-book]").count()}`);
  }, { page: show, shot: false });
  await osm.check("7-61 Чтение центру закрылось", async () => {
    await page.goto(`/center/books/${done}`);
    await expect(page.getByTestId("book-open")).toHaveCount(0);
  });
  await osm.check("7-61 Вернуть показ центр не может (запрос руками)", async () => {
    expect((await bookRow(done))!.show_staff).toBe(false);
  }, { shot: false });
});

osmotr("7-62, 7-64, 7-65, 7-98 Просьба о доступе и показ в центре", { role: "руководитель, владелец, соавтор, читатель", timeoutMin: 12 }, async ({ page, osm }) => {
  const c = await center(osm, page, "Просьба", { billing: "free" });
  const t = await tablet(osm, c.org);
  const id = await bookFromTablet(t.ctx.request, "Пример Просимый", CLOSED);
  await ready(id);
  const o = await give(osm, page, c.org, id);
  const card = `/center/books/${id}`;
  await osm.check("7-62 Центр просит доступ: сотрудникам и экрану", async () => {
    await page.goto(card);
    await osm.step("Блок «Попросить доступ»", async () => undefined);
    for (const w of ["staff", "screen"]) await page.getByTestId("book-ask").locator(`[name=${w}]`).check();
    await page.getByTestId("book-ask").getByRole("button").click();
    await expect(page.getByTestId("book-note")).toBeVisible();
    osm.note(`ответ ${await page.getByTestId("book-note").getAttribute("data-note")}; письма владельцу: ${letterKinds(o.mail).join(" | ") || "нет"}`);
    await expect(page.getByTestId("book-open")).toHaveCount(0);
  });
  await osm.check("7-62 Владелец видит вопрос и отвечает «Не сейчас»", async () => {
    await o.page.goto(`/account/books/${id}`);
    await expect(o.page.getByTestId("center-ask")).toBeVisible();
    await osm.step("Вопрос у владельца", async () => undefined, { page: o.page });
    await o.page.getByTestId("center-ask-no").click();
    await expect(o.page.getByTestId("center-ask")).toHaveCount(0);
  }, { page: o.page });
  await osm.check("7-62 Раньше 30 дней снова попросить нельзя", async () => {
    await page.goto(card);
    await expect(page.getByTestId("book-ask-wait")).toBeVisible();
    osm.note(await text(page, "[data-testid=book-ask]"));
  });
  await osm.check("7-62 Через 30 дней просят снова, владелец разрешает", async () => {
    await must("давно", db().from("org_access_requests").update({ asked_at: ago(31 * DAY), answered_at: ago(31 * DAY) }).eq("org_book_id", String((await bookRow(id))!.id)));
    await must("давно", db().from("org_books").update({ asked_at: ago(31 * DAY) }).eq("family_id", id));
    await page.goto(card);
    const b = page.getByTestId("book-ask");
    await b.locator("[name=staff]").check();
    await b.locator("[name=screen]").setChecked(false);
    await b.getByRole("button").click();
    await expect(page.getByTestId("book-note")).toHaveAttribute("data-note", /asked/);
    await o.page.goto(`/account/books/${id}`);
    await o.page.getByTestId("center-ask-yes").click();
    await expect(o.page.getByTestId("center-show")).toHaveAttribute("data-staff", "true");
    await expect(o.page.getByTestId("center-show")).toHaveAttribute("data-screen", "false");
    await osm.step("Показ в центре у владельца", async () => undefined, { page: o.page });
    await page.goto(card);
    await expect(page.getByTestId("book-open")).toBeVisible();
  });
  await osm.check("7-58 Книга семьи у центра: только читать", async () => {
    await page.getByTestId("book-open").click();
    await settle(page);
    osm.note(await text(page, "body"));
    osm.note(`кнопок правки: ${await page.getByRole("button", { name: /справить|равить|зменить/ }).count()}`);
  });
  const toggle = async (w: "staff" | "screen") => {
    const f = o.page.getByTestId(`center-show-${w}`);
    await f.getByRole("button").click();
    await settle(o.page);
  };
  await osm.check("7-64 Владелец включает экран и выключает сотрудникам", async () => {
    await o.page.goto(`/account/books/${id}`);
    await toggle("screen");
    await expect(o.page.getByTestId("center-show")).toHaveAttribute("data-screen", "true");
    const kiosk = await t.ctx.newPage();
    await kiosk.goto("/kiosk/read");
    osm.note(`на полке показа есть книга: ${await kiosk.locator(`[data-shelf-book="${id}"]`).count()}`);
    await toggle("staff");
    await expect(o.page.getByTestId("center-show")).toHaveAttribute("data-staff", "false");
    await page.goto(card);
    await expect(page.getByTestId("book-open")).toHaveCount(0);
    await toggle("screen");
    await kiosk.goto("/kiosk/read");
    await expect(kiosk.locator(`[data-shelf-book="${id}"]`)).toHaveCount(0);
  }, { page: o.page });
  for (const role of ["editor", "viewer"] as const) {
    const m = await osm.person();
    const mail = osm.email(role);
    await osm.login(mail, m);
    await must("участник", db().from("family_members").insert({ family_id: id, account_id: await accountId(mail), role }));
    await osm.check(`7-65 ${role === "editor" ? "Соавтор" : "Читатель"}: решать за показ нельзя`, async () => {
      await m.goto(`/account/books/${id}`);
      osm.note(await text(m));
      await expect(m.getByTestId("center-show-staff")).toHaveCount(0);
      await expect(m.getByTestId("center-detach")).toHaveCount(0);
    }, { page: m });
  }
});

osmotr("7-63 Вопрос центра в книге без аккаунта", { role: "ссылка" }, async ({ page, osm }) => {
  const c = await center(osm, page, "Старая", { billing: "free" });
  const p = await osm.person();
  const res = await p.request.post("/api/families", { multipart: { region: "KZ", name: osm.bookName("Старая"), storytellerName: "Пример Старый", packs: "kz", spoken: "ru", book: "ru", consent: "1" } });
  osm.note(`создание книги: ${res.status()}`);
  const token = ((await res.json()) as { token: string }).token;
  osm.secret(token);
  const { familyIdByToken } = await import("../../support");
  const id = await familyIdByToken(token);
  await must("книга центра", db().from("org_books").insert({ org_id: c.org, number: 1, family_id: id, origin: "legacy", custody: "family", paid: "legacy", link_open: true }));
  await must("семья центра", db().from("org_families").insert({ family_id: id, org_ref: c.org }));
  await osm.check("Центр просит доступ", async () => {
    await page.goto(`/center/books/${id}`);
    for (const w of ["staff", "screen"]) await page.getByTestId("book-ask").locator(`[name=${w}]`).check();
    await page.getByTestId("book-ask").getByRole("button").click();
    osm.note(`ответ ${await page.getByTestId("book-note").getAttribute("data-note")}`);
  });
  const two = await osm.person();
  await osm.check("Вопрос в книге по семейной ссылке", async () => {
    await p.goto(`/f/${token}`);
    await two.goto(`/f/${token}`);
    await expect(p.getByTestId("access-question")).toBeVisible();
  }, { page: p });
  await osm.check("Ответ «да» сохранён", async () => {
    await p.getByTestId("access-yes").click();
    await expect(p.getByTestId("access-note")).toBeVisible();
    osm.note(`заметка ${await p.getByTestId("access-note").getAttribute("data-note")}`);
    expect((await bookRow(id))!.show_staff).toBe(true);
  }, { page: p });
  await osm.check("Второй ответ со старой вкладки: уже ответили", async () => {
    await two.getByTestId("access-no").click();
    await expect(two.getByTestId("access-note")).toHaveAttribute("data-note", "gone");
    expect((await bookRow(id))!.show_staff).toBe(true);
  }, { page: two });
});

osmotr("7-66…7-73, 7-100, 7-105 Передача: карточка, ссылка, отказ, сроки", { role: "руководитель, ссылка, владелец, система", timeoutMin: 14 }, async ({ page, osm }) => {
  const c = await center(osm, page, "Передача", { billing: "free" });
  const t = await tablet(osm, c.org);
  const book = (n: string) => bookFromTablet(t.ctx.request, n, LATER);
  const [card, no, link, late, silent, home] = [await book("Пример Карточкин"), await book("Пример Отказов"), await book("Пример Ссылкин"), await book("Пример Опоздавший"), await book("Пример Молчанов"), await book("Пример Домашний")];
  await osm.check("7-68 Карточка: PDF A6", async () => {
    await page.goto(`/center/books/${card}/handover`);
    await osm.step("Три способа передачи", async () => undefined);
    await page.getByTestId("hand-make-card").click();
    await osm.pdf((await page.getByTestId("hand-print").getAttribute("href"))!);
  });
  const at = await takeUrl(osm, c.org);
  const a = await osm.person();
  await osm.check("7-68 Семья открывает карточку через 5 дней", async () => {
    await must("5 дней", db().from("org_handovers").update({ created_at: ago(5 * DAY) }).eq("org_id", c.org));
    await a.goto(at);
    await expect(a.getByRole("heading", { level: 1 })).toBeVisible();
    osm.note(await text(a));
  }, { page: a });
  await osm.check("7-68 Имя и «Отправить в центр»", async () => {
    await enter(osm, a, osm.email("vnuk"));
    await osm.step("Форма «Забрать книгу»", async () => undefined, { page: a });
    await a.getByTestId("take-name").fill("Пример Внук");
    await a.getByTestId("take-go").click();
    await expect(a.getByTestId("take-waiting")).toBeVisible();
    expect((await bookRow(card))!.custody).toBe("center");
    osm.note(`письма руководителю: ${letterKinds(c.mail).join(" | ") || "нет"}`);
  }, { page: a });
  await osm.check("7-72 Чужой человек с той же карточкой: «уже забирают»", async () => {
    const x = await osm.person();
    await x.goto(at);
    if (await x.getByTestId("auth-email").count()) await enter(osm, x, osm.email("chuzhoy"));
    await expect(x.getByTestId("take-busy")).toBeVisible();
    await osm.step("Экран «Книгу уже забирают»", async () => undefined, { page: x });
  }, { shot: false });
  await osm.check("7-69 «Да, это семья»", async () => {
    await page.goto(`/center/books/${card}`);
    await osm.step("Просьба семьи в карточке книги", async () => undefined);
    await page.getByTestId("hand-yes").click();
    await expect(page.getByTestId("hand-note")).toHaveAttribute("data-note", "handed");
    osm.note(`письма семье: ${letterKinds(osm.email("vnuk")).join(" | ") || "нет"}`);
    await a.goto(at);
    await osm.step("У семьи после «Да»", async () => undefined, { page: a });
  });
  await osm.check("7-72 Уже забранная книга у чужого", async () => {
    const x = await osm.person();
    await x.goto(at);
    await osm.step("Экран «Книгу уже забрали»", async () => osm.note(await text(x)), { page: x });
  }, { shot: false });
  await osm.check("7-69 «Нет, это не семья»", async () => {
    await page.goto(`/center/books/${no}/handover`);
    await page.getByTestId("hand-make-card").click();
    await expect(page.getByTestId("hand-live")).toBeVisible();
    const u = await takeUrl(osm, c.org);
    const x = await osm.person();
    await x.goto(u);
    await enter(osm, x, osm.email("nesemya"));
    await x.getByTestId("take-name").fill("Пример Незнакомец");
    await x.getByTestId("take-go").click();
    await settle(x);
    await osm.step("Что видит семья после заявки", async () => undefined, { page: x });
    await expect(x.getByTestId("take-waiting")).toBeVisible();
    await page.goto(`/center/books/${no}`);
    await page.getByTestId("hand-no").click();
    await expect(page.getByTestId("hand-note")).toBeVisible();
    osm.note(`заметка центру: ${await page.getByTestId("hand-note").getAttribute("data-note")}`);
    expect((await bookRow(no))!.custody).toBe("center");
    await x.goto(u);
    await osm.step("Человек после «Нет»", async () => osm.note(await text(x)), { page: x });
  });
  await osm.check("7-70 Ссылка: WhatsApp, скопировать, письма", async () => {
    await page.goto(`/center/books/${link}/handover`);
    await page.getByTestId("hand-make-link").click();
    await expect(page.getByTestId("hand-wa")).toBeVisible();
    const wa = (await page.getByTestId("hand-wa").getAttribute("href")) ?? "";
    osm.note(`WhatsApp: ${wa.split("?")[0]}; текст с именем рассказчика: ${decodeURIComponent(wa).includes("Ссылкин")}`);
    await page.getByTestId("hand-copy").click();
    osm.note(`кнопка после «Скопировать»: «${await page.getByTestId("hand-copy").innerText()}»`);
  });
  for (let i = 1; i <= 4; i++)
    await osm.check(`7-70 Письмо № ${i}`, async () => {
      const f = page.getByTestId("hand-mail");
      if (i === 4 && !(await f.locator("[name=email]").count())) return osm.note("формы письма больше нет");
      await settle(page);
      await f.locator("[name=email]").fill(osm.email(`pismo${i}`));
      await f.getByRole("button").click();
      if (i < 4) await expect.poll(() => letterKinds(osm.email(`pismo${i}`)).length).toBe(1);
      await settle(page);
      await expect(page.getByTestId("hand-note")).toBeVisible();
      osm.note(`заметка ${await page.getByTestId("hand-note").getAttribute("data-note")}; писем: ${letterKinds(osm.email(`pismo${i}`)).length}`);
    }, { shot: i > 2 });
  await osm.check("7-70 «Отозвать»: код не действует", async () => {
    const u = await takeUrl(osm, c.org);
    await page.goto(`/center/books/${link}/handover`);
    await confirm(page, "hand-revoke");
    await expect(page.getByTestId("hand-note")).toHaveAttribute("data-note", "revoked");
    const x = await osm.person();
    await x.goto(u);
    await expect(x.getByTestId("take-gone")).toBeVisible();
    await osm.step("Экран «Этот код не действует»", async () => osm.note(await text(x)), { page: x });
    await x.goto("/take/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA");
    await osm.step("7-72 Неверный адрес", async () => osm.note(await text(x, "body")), { page: x });
  }, { shot: false });
  await osm.check("7-72 Срок кода с планшета вышел через 15 минут", async () => {
    await page.goto(`/center/books/${late}/handover`);
    await page.getByTestId("hand-make-tablet").click();
    await expect(page.getByTestId("hand-qr").or(page.getByTestId("hand-live")).first()).toBeVisible();
    const u = await takeUrl(osm, c.org);
    const [h] = await must<{ expires_at: string; created_at: string }[]>("срок", db().from("org_handovers").select("expires_at, created_at").eq("org_id", c.org).order("created_at", { ascending: false }).limit(1));
    osm.note(`срок кода, минут: ${Math.round((Date.parse(h!.expires_at) - Date.parse(h!.created_at)) / 60_000)}`);
    await must("вышел", db().from("org_handovers").update({ expires_at: ago(60_000) }).eq("org_id", c.org).eq("status", "open"));
    const x = await osm.person();
    await x.goto(u);
    await osm.step("Экран «Срок кода вышел»", async () => osm.note(await text(x)), { page: x });
    await page.goto(`/center/books/${late}/handover`);
  });
  await osm.check("7-105, 7-100 Центр молчит: напоминание через 7 дней, отмена через 30", async () => {
    await page.goto(`/center/books/${silent}/handover`);
    await page.getByTestId("hand-make-card").click();
    await expect(page.getByTestId("hand-live")).toBeVisible();
    const u = await takeUrl(osm, c.org);
    const x = await osm.person();
    const mail = osm.email("zhdet");
    await x.goto(u);
    await enter(osm, x, mail);
    await x.getByTestId("take-name").fill("Пример Ждущий внук");
    await x.getByTestId("take-go").click();
    await settle(x);
    await osm.step("Что видит семья после заявки", async () => undefined, { page: x });
    await expect(x.getByTestId("take-waiting")).toBeVisible();
    const before = letterKinds(c.mail).length;
    const q = () => db().from("org_handovers").update({ claimed_at: ago(8 * DAY), created_at: ago(9 * DAY) }).eq("org_id", c.org).eq("status", "waiting");
    await must("8 дней", q());
    await runJob(page, "centers.handover");
    await runJob(page, "centers.handover");
    osm.note(`новых писем руководителю на 8-й день после двух заданий: ${letterKinds(c.mail).length - before}`);
    await must("31 день", db().from("org_handovers").update({ claimed_at: ago(31 * DAY), created_at: ago(32 * DAY) }).eq("org_id", c.org).eq("status", "waiting"));
    await runJob(page, "centers.handover");
    await x.goto(u);
    await osm.step("Семья: срок ответа вышел", async () => osm.note(`${await text(x)} · письма семье: ${letterKinds(mail).join(" | ")}`), { page: x });
    expect((await bookRow(silent))!.custody).toBe("center");
    await page.goto(`/center/books/${silent}`);
  });
  await osm.check("7-67, 7-66 Забрал с планшета, решил за показ, отвязал навсегда", async () => {
    const o = await give(osm, page, c.org, home, "dom");
    await osm.step("«Книга теперь ваша» и вопрос о показе", async () => undefined, { page: o.page });
    const s = o.page.getByTestId("take-show");
    await s.locator("input[name=staff][value=yes]").check();
    await s.locator("input[name=screen][value=yes]").check();
    await s.getByRole("button").click();
    await expect(s).toHaveCount(0);
    await page.goto(`/center/books/${home}`);
    await osm.step("Карточка книги, которая у семьи", async () => undefined);
    await o.page.goto(`/account/books/${home}`);
    await o.page.getByTestId("center-detach").locator("summary").click();
    await osm.step("«Отвязать навсегда»: вопрос", async () => undefined, { page: o.page });
    await o.page.getByTestId("center-detach-yes").click();
    await expect(o.page.getByTestId("center-detach")).toHaveCount(0);
    osm.note(`карточка у центра: ${await where(page, `/center/books/${home}`)}`);
    await page.goto("/center/books");
    await expect(page.getByTestId("books-gone")).toBeVisible();
    await expect(page.locator("main")).not.toContainText("Домашний");
    const kiosk = await t.ctx.newPage();
    await kiosk.goto("/kiosk/read");
    await expect(kiosk.locator(`[data-shelf-book="${home}"]`)).toHaveCount(0);
  });
});

osmotr("7-71 Связанная книга при передаче", { role: "руководитель, ссылка" }, async ({ page, osm }) => {
  const c = await center(osm, page, "Связанные", { billing: "free" });
  const t = await tablet(osm, c.org);
  for (const both of [true, false])
    await osm.check(`7-71 ${both ? "С отметкой уходят обе" : "Без отметки уходит одна"}`, async () => {
      const first = await bookFromTablet(t.ctx.request, `Пример Первый ${both ? "А" : "Б"}`, LATER);
      const second = await bookFromTablet(t.ctx.request, `Пример Второй ${both ? "А" : "Б"}`, LATER);
      await set(second, { parent_id: (await bookRow(first))!.id, origin: "second" });
      await page.goto(`/center/books/${first}/handover`);
      const box = page.getByTestId("hand-linked").locator("input[type=checkbox]");
      osm.note(`отметка при открытии: ${(await box.count()) ? await box.first().isChecked() : "нет блока"}`);
      await osm.step("Блок связанных книг", async () => undefined);
      if (await box.count()) await box.first().setChecked(both);
      await page.getByTestId("hand-make-tablet").click();
      await expect(page.getByTestId("hand-live")).toBeVisible();
      const o = await osm.person();
      await o.goto(await takeUrl(osm, c.org));
      osm.note(await text(o));
      await enter(osm, o, osm.email(both ? "obe" : "odna"));
      await o.getByTestId("take-go").click();
      await expect(o.getByTestId("take-show").or(o.getByTestId("take-open")).first()).toBeVisible();
      await osm.step("Семья забрала", async () => undefined, { page: o });
      expect([(await bookRow(first))!.custody, (await bookRow(second))!.custody]).toEqual(["family", both ? "family" : "center"]);
      await o.goto("/account");
      await osm.step("«Мои книги» семьи", async () => undefined, { page: o });
    });
});

osmotr("7-73 Старая семейная ссылка после передачи", { role: "ссылка" }, async ({ page, osm }) => {
  const c = await center(osm, page, "Ссылка", { billing: "free" });
  const p = await osm.person();
  const res = await p.request.post("/api/families", { multipart: { region: "KZ", name: osm.bookName("Прежняя"), storytellerName: "Пример Прежний", packs: "kz", spoken: "ru", book: "ru", consent: "1" } });
  const token = ((await res.json()) as { token: string }).token;
  osm.secret(token);
  const { familyIdByToken } = await import("../../support");
  const id = await familyIdByToken(token);
  await must("книга центра", db().from("org_books").insert({ org_id: c.org, number: 1, family_id: id, origin: "legacy", custody: "center", paid: "legacy", link_open: true }));
  await must("семья центра", db().from("org_families").insert({ family_id: id, org_ref: c.org }));
  await osm.check("До передачи ссылка открывает книгу", () => p.goto(`/f/${token}`), { page: p });
  await give(osm, page, c.org, id);
  for (const path of [`/f/${token}`, `/book/${token}`, `/answer/${token}`])
    await osm.check(`После передачи: ${path.split("/")[1]}`, async () => {
      osm.note(`код ${(await p.goto(path))?.status()}: ${await text(p, "body")}`);
    }, { page: p });
  await osm.check("После передачи: правка по ссылке запрещена", async () => {
    const r = await p.request.post("/api/welcome", { headers: { "x-family-token": token }, data: { action: "done" } });
    osm.note(`ответ ${r.status()}`);
    expect(r.status()).toBeGreaterThanOrEqual(400);
  }, { shot: false });
});

osmotr("7-74, 7-75 Удаление книги центра", { role: "руководитель, система", timeoutMin: 12 }, async ({ page, osm }) => {
  const c = await center(osm, page, "Удаление", { billing: "free" });
  const t = await tablet(osm, c.org);
  const id = await bookFromTablet(t.ctx.request, "Пример Удаляев", LATER);
  const printed = await bookFromTablet(t.ctx.request, "Пример Печатный", LATER);
  const theirs = await bookFromTablet(t.ctx.request, "Пример Семейный", LATER);
  await ready(id);
  await osm.check("7-74 Без отметки не удаляется", async () => {
    await page.goto(`/center/books/${id}/erase`);
    await page.getByTestId("erase-yes").click();
    await page.waitForTimeout(800);
    await expect(page.getByTestId("erase")).toHaveAttribute("data-on", "false");
  });
  await osm.check("7-74 Вход давно: просят код", async () => {
    await stale(c.mail);
    await page.goto(`/center/books/${id}/erase`);
    await expect(page.getByTestId("erase-yes")).toHaveCount(0);
    await osm.step("Просят код из письма", async () => undefined);
    await must("свежий вход", db().from("auth_sessions").update({ reauth_at: new Date().toISOString() }).eq("account_id", await accountId(c.mail)));
  }, { shot: false });
  const erase = async (book: string) => {
    await page.goto(`/center/books/${book}/erase`);
    await page.getByTestId("erase").locator("[name=asked]").check();
    await page.getByTestId("erase-yes").click();
    await settle(page);
  };
  await osm.check("7-74 «Удалить книгу»: скрыта, видна дата", async () => {
    await erase(id);
    await expect(page.getByTestId("erase")).toHaveAttribute("data-on", "true");
    await page.goto("/center/books");
    await osm.step("Список после удаления", async () => osm.note(await text(page)));
    await page.goto(`/center/books/${id}`);
    await osm.step("Карточка удаляемой книги", async () => undefined);
    const k = await t.ctx.newPage();
    await k.goto("/kiosk/read");
    await expect(k.locator(`[data-shelf-book="${id}"]`)).toHaveCount(0);
    osm.note(`чтение центру: ${await where(page, `/center/tree/${id}`)}`);
    await page.goto(`/center/books/${id}/erase`);
  });
  await osm.check("7-74 «Вернуть книгу»", async () => {
    await page.getByTestId("erase-keep").click();
    await expect(page.getByTestId("erase")).toHaveAttribute("data-on", "false");
    const b = await bookRow(id);
    osm.note(`после возврата показ сотрудникам ${String(b!.show_staff)}, экрану ${String(b!.show_screen)}`);
    await page.goto(`/center/books/${id}`);
    await expect(page.getByTestId("book-open")).toBeVisible();
  });
  await osm.check("7-75 Книга в печати: удалить нельзя, причина названа", async () => {
    await ready(printed);
    await page.goto(`/center/print/new?book=${String((await bookRow(printed))!.id)}`);
    osm.note((await text(page)).slice(0, 200));
    const f = page.getByTestId("print-form");
    await expect(f).toBeVisible();
    await f.locator("[name=name]").fill("Пример Адресат");
    await f.locator("[name=address]").fill("Алматы, улица Примерная, 1");
    await f.getByRole("button").click();
    await settle(page);
    osm.note(`заявка: ${new URL(page.url()).search}`);
    await must("в печати", db().from("org_prints").update({ status: "printing" }).eq("org_book_id", String((await bookRow(printed))!.id)));
    await osm.step("Заявка центра: «В печати»", () => page.goto("/center/print"));
    await erase(printed);
    await expect(page.getByTestId("erase-note")).toHaveAttribute("data-note", "erase_print");
  });
  await osm.check("7-75 Книга семьи: страница удаления закрыта", async () => {
    await give(osm, page, c.org, theirs);
    osm.note(`страница удаления: ${await where(page, `/center/books/${theirs}/erase`)}`);
    await page.goto(`/center/books/${theirs}`);
    await expect(page.getByTestId("book-erase")).toHaveCount(0);
  });
  await osm.check("7-75 Через 7 дней книга стёрта совсем", async () => {
    await erase(id);
    const cols = await must<Record<string, unknown>>("семья", db().from("families").select("*").eq("id", id).single());
    const due = Object.keys(cols).filter((k) => /delet/.test(k) && !Number.isNaN(Date.parse(String(cols[k]))) && /^\d{4}-/.test(String(cols[k])));
    osm.note(`поля удаления: ${due.join(", ")}`);
    await must("7 дней прошло", db().from("families").update(Object.fromEntries(due.map((k) => [k, ago(8 * DAY)]))).eq("id", id));
    osm.note(JSON.stringify(await runJob(page, "families.deletion_due")).slice(0, 200));
    await expect(async () => {
      await page.request.get("/api/health");
      expect((await must<unknown[]>("семья", db().from("families").select("id").eq("id", id))).length).toBe(0);
    }).toPass({ timeout: 60_000 });
    await page.goto("/center/books");
    await expect(page.locator("main")).not.toContainText("Удаляев");
    osm.note(await text(page));
  });
});

osmotr("7-28, 7-29, 7-95, 7-101, 7-105 Уход центра", { role: "руководитель, система", timeoutMin: 14 }, async ({ page, osm }) => {
  const c = await center(osm, page, "Уход");
  await grant(c.org, "book", 6);
  await grant(c.org, "print", 2);
  const t = await tablet(osm, c.org, "balance");
  const id = await bookFromTablet(t.ctx.request, "Пример Оставшийся", LATER);
  const theirs = await bookFromTablet(t.ctx.request, "Пример Ушедший", LATER);
  await ready(id);
  await ready(theirs);
  const o = await give(osm, page, c.org, theirs);
  const leave = async (name: string) => {
    await page.goto("/center/settings/leave");
    await page.getByTestId("leave-form").locator("[name=name]").fill(name);
    await page.getByTestId("leave-form").getByRole("button").click();
    await settle(page);
  };
  await osm.check("7-95 Неверное название: не начинается", async () => {
    await leave("Совсем другой центр");
    await expect(page.getByTestId("leave-note")).toHaveAttribute("data-note", "name");
  });
  await osm.check("7-95 «Начать закрытие»", async () => {
    await leave(c.name);
    await expect(page.getByTestId("leaving")).toBeVisible();
    osm.note(`письма: ${letterKinds(c.mail).join(" | ") || "нет"}`);
  });
  for (const [name, path] of [["сводка", "/center"], ["книги", "/center/books"], ["ссылки", "/center/links"], ["баланс", "/center/balance"], ["купить", "/center/balance/buy"], ["печать", "/center/print"], ["новая печать", "/center/print/new"], ["старейшины", "/center/elders"], ["планшеты", "/center/tablets"], ["архив", "/center/archive"], ["статистика", "/center/stats"], ["помощь", "/center/help"], ["передача", `/center/books/${id}/handover`]] as const)
    await osm.check(`7-28 Раздел «${name}» во время закрытия`, async () => {
      const code = await where(page, path);
      osm.note(`${code}: ${await text(page)}`);
    });
  await osm.check("7-28 Новая книга с планшета", async () => {
    const r = await t.ctx.request.post("/api/kiosk/families", { multipart: { name: "Пример Лишний", region: "kz", consent: "yes", plan: "later", showStaff: "yes", showScreen: "no" } });
    osm.note(`ответ ${r.status()}: ${(await r.text()).slice(0, 160)}`);
    expect(r.status()).not.toBe(201);
    await t.page.goto("/kiosk");
    await osm.step("Планшет закрывающегося центра", async () => undefined, { page: t.page });
  }, { shot: false });
  await osm.check("7-95 «Передумать» в первые 30 дней", async () => {
    await page.goto("/center/settings/leave");
    await page.getByTestId("leave-stay").click();
    await expect(page.getByTestId("leave-what")).toBeVisible();
    await runJob(page, "centers.leave");
    osm.note(`письма после «Передумать»: ${letterKinds(c.mail).join(" | ")}`);
  });
  const shift = (days: number) => must("срок", db().from("orgs").update({ leaving_at: ago(days * DAY) }).eq("id", c.org));
  await osm.check("7-101 Письма на 60-й и 83-й день — по одному", async () => {
    await leave(c.name);
    for (const d of [1, 60, 83]) {
      await shift(d);
      const was = letterKinds(c.mail).length;
      await runJob(page, "centers.leave");
      await runJob(page, "centers.leave");
      osm.note(`день ${d}: писем ${letterKinds(c.mail).length - was}`);
    }
  });
  await osm.check("7-95 После 30 дней «Передумать» нет", async () => {
    await page.goto("/center/settings/leave");
    osm.note(await text(page));
    await expect(page.getByTestId("leave-stay")).toHaveCount(0);
  });
  await osm.check("7-105 90 дней прошло: центр закрыт", async () => {
    await shift(91);
    await runJob(page, "centers.leave");
    const org = await must<{ status: string }>("центр", db().from("orgs").select("status").eq("id", c.org).single());
    expect(org.status).toBe("closed");
    osm.note(`книга у центра: ${String((await bookRow(id))!.custody)}, книга семьи: ${String((await bookRow(theirs))!.custody)}`);
    await page.goto("/center");
  });
  for (const path of ["/center/help", "/center/books", `/center/books/${id}`, "/center/archive", "/center/balance", "/center/stats", "/center/settings"])
    await osm.check(`7-29 Закрытый центр: ${path.replace(id, "книга")}`, async () => {
      const code = await where(page, path);
      osm.note(`${code.replace(id, "книга")}: ${await text(page, "body", 200)}`);
    });
  await osm.check("7-105 Книга семьи цела", async () => {
    await o.page.goto(`/account/books/${theirs}`);
    osm.note(await text(o.page));
  }, { page: o.page });
  await osm.check("7-105 Планшет закрытого центра", async () => {
    await t.page.goto("/kiosk");
    await expect(t.page.locator("body")).not.toContainText("Оставшийся");
  }, { page: t.page });
  // 10-68: семья пришла за книгой закрытого центра
  const a = await team(osm, "superadmin", `/admin/centers/${c.org}/leave`);
  const n = String((await bookRow(id))!.number);
  await osm.check("10-68 «Найти книгу» закрытого центра", async () => {
    await a.page.getByTestId("admin-closed-find").locator("[name=book]").fill(n);
    await a.page.getByTestId("admin-closed-find").getByRole("button").click();
    await expect(a.page.getByTestId("admin-closed-link")).toBeVisible();
    await expect(a.page.locator("main")).not.toContainText("Оставшийся");
  }, { page: a.page });
  const why = async (form: string, ticket = "CASE-1") => {
    const f = a.page.getByTestId(form);
    await f.locator("select[name=reason]").selectOption("support_request");
    await f.locator("[name=ticket]").fill(ticket);
    return f;
  };
  const closedLink = async () => {
    await (await why("admin-closed-link")).getByRole("button").click();
    await settle(a.page);
    if (!(await a.page.getByTestId("admin-closed-url").count())) await a.page.goto(`/admin/centers/${c.org}/leave?book=${n}`);
    const url = new URL(await a.page.getByTestId("admin-closed-url").inputValue());
    osm.secret(url.pathname.split("/").pop()!);
    return url.pathname;
  };
  await osm.check("10-68 «Сделать ссылку» → «Нет, это не семья»", async () => {
    const u = await closedLink();
    const x = await osm.person();
    await x.goto(u);
    await enter(osm, x, osm.email("zakryt1"));
    await x.getByTestId("take-name").fill("Пример Не тот");
    await x.getByTestId("take-go").click();
    await settle(x);
    await osm.step("Что видит семья после заявки", async () => undefined, { page: x });
    await a.page.goto(`/admin/centers/${c.org}/leave?book=${n}`);
    await osm.step("Ответ команды: да или нет", async () => undefined, { page: a.page });
    await (await why("admin-closed-answer")).locator("button[value=no]").click();
    await settle(a.page);
    expect((await bookRow(id))!.custody).toBe("closed");
  }, { page: a.page });
  await osm.check("10-68 «Да, это семья»: книга у семьи", async () => {
    await a.page.goto(`/admin/centers/${c.org}/leave?book=${n}`);
    const u = await closedLink();
    const x = await osm.person();
    await x.goto(u);
    await enter(osm, x, osm.email("zakryt2"));
    await x.getByTestId("take-name").fill("Пример Тот самый");
    await x.getByTestId("take-go").click();
    await settle(x);
    await osm.step("Что видит семья после заявки", async () => undefined, { page: x });
    await a.page.goto(`/admin/centers/${c.org}/leave?book=${n}`);
    const yes = await why("admin-closed-answer");
    await yes.locator('input[name="confirm"]').check();
    await yes.locator("button[value=yes]").click();
    await settle(a.page);
    await x.goto(`/account/books/${id}`);
    await osm.step("Книга у семьи после закрытого центра", async () => osm.note(await text(x)), { page: x });
  }, { page: a.page });
});

osmotr("10-67 Закрытие центра командой", { role: "суперадмин, оператор" }, async ({ page, osm }) => {
  const c = await center(osm, page, "Админ закрывает");
  const s = await team(osm, "support", `/admin/centers/${c.org}/leave`);
  const fill = async (name: string) => {
    await s.page.goto(`/admin/centers/${c.org}/leave`);
    const f = s.page.getByTestId("admin-leave-form");
    await f.locator("select[name=reason]").selectOption("support_request");
    await f.locator("[name=ticket]").fill("CASE-2");
    await f.locator("[name=name]").fill(name);
    await f.getByRole("button").click();
    await settle(s.page);
  };
  await osm.check("Экран оператора", () => s.page.goto(`/admin/centers/${c.org}/leave`), { page: s.page });
  await osm.check("Неточное название не проходит", async () => {
    await fill(`${c.name} почти`);
    osm.note(decodeURIComponent(new URL(s.page.url()).search).slice(0, 200));
    expect((await must<{ status: string }>("центр", db().from("orgs").select("status").eq("id", c.org).single())).status).toBe("active");
  }, { page: s.page });
  await osm.check("Точное название, вход давно (больше 10 минут)", async () => {
    await stale(s.mail);
    await fill(c.name);
    const st = (await must<{ status: string }>("центр", db().from("orgs").select("status").eq("id", c.org).single())).status;
    osm.note(`статус центра после нажатия с давним входом: ${st}; ${decodeURIComponent(new URL(s.page.url()).search).slice(0, 200)}`);
  }, { page: s.page });
  await osm.check("Центр закрывается: экран оператора", async () => {
    if (await s.page.getByTestId("admin-leave-form").count()) await fill(c.name);
    await s.page.goto(`/admin/centers/${c.org}/leave`);
    await expect(s.page.getByTestId("admin-leave-undo")).toBeVisible();
    await page.goto("/center");
    await osm.step("Что видит руководитель", async () => osm.note(`письма: ${letterKinds(c.mail).join(" | ")}`));
  }, { page: s.page });
  await osm.check("«Отменить закрытие»", async () => {
    const f = s.page.getByTestId("admin-leave-undo");
    await f.locator("select[name=reason]").selectOption("support_request");
    await f.locator("[name=ticket]").fill("CASE-2");
    await f.getByRole("button").click();
    await settle(s.page);
    expect((await must<{ status: string }>("центр", db().from("orgs").select("status").eq("id", c.org).single())).status).toBe("active");
  }, { page: s.page });
});

osmotr("7-27 Сводка работающего центра", { role: "руководитель, сотрудник" }, async ({ page, osm }) => {
  const c = await center(osm, page, "Сводка");
  await grant(c.org, "book", 2);
  const t = await tablet(osm, c.org, "balance");
  const id = await bookFromTablet(t.ctx.request, "Пример Сводкин", { ...LATER, plan: "now" });
  await ready(id);
  await osm.check("Числа и «Что ждёт вас»", async () => {
    await page.goto("/center");
    osm.note(await text(page, "main", 700));
  });
  const links = await page.locator("main a[href^='/center']").evaluateAll((l) => [...new Set(l.map((a) => `${(a as HTMLElement).innerText.replace(/\s+/g, " ").trim()}→${a.getAttribute("href")}`))]);
  await osm.check("Кнопки сводки ведут куда надо", async () => {
    for (const l of links) {
      const [name, href] = l.split("→") as [string, string];
      osm.note(`«${name.slice(0, 60)}»: ${(await where(page, href)).replace(id, "книга")}`);
    }
  }, { shot: false });
  const s = await osm.person();
  await join(osm, s, c.org, "staff");
  await osm.check("Сводка сотрудника: без баланса", async () => {
    await s.goto("/center");
    osm.note(await text(s, "main", 500));
  }, { page: s });
});
