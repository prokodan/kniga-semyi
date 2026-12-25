// Б3-3, область 10: вход, меню, доступ, сотрудники, ИИ, провайдеры — 10-02…10-04, 10-08…10-11, 10-13…10-25, 10-27, А-1…А-5.
// Сотрудники общие на базу задания, поэтому файл идёт по одному тесту и в своём прогоне.
import { test, type Page } from "@playwright/test";
import { ago, byPin, db, expect, must, press, pressAsked, says, seen, staffRow, stale, team, where, settle } from "../b33";
import { adminLogin } from "../../support";
import { osmotr } from "../stand";

test.describe.configure({ mode: "default" });
const noStaff = async () => {
  await must("доступы", db().from("break_glass_grants").delete().not("id", "is", null).select("id"));
  await must("сотрудники", db().from("staff").delete().not("id", "is", null).select("id"));
};
const form = (p: Page) => p.locator('form:has(input[name="email"])');
const row = (p: Page, id: string) => p.locator("[data-staff]").filter({ has: p.locator(`input[name=id][value="${id}"]`) });
/** 3А: меню — 8 разделов над каждой страницей; ссылки всех разделов лежат в раскрывающемся «Меню» и на компьютере. */
const MENU = "[data-testid=admin-menu] a[href^='/admin']";
const SECTIONS = { superadmin: ["Сегодня", "Семьи", "Деньги", "Печать", "Центры", "Книги", "Языки", "Настройки"], support: ["Сегодня", "Семьи", "Деньги", "Печать", "Центры", "Настройки"], lab: ["Сегодня", "Книги", "Языки", "Настройки"] } as const;
const DOORS = ["/admin/families", "/admin/centers", "/admin/quality", "/admin/access", "/admin/staff", "/admin/providers", "/admin/promo", "/admin/feedback", "/admin/regions", "/admin/mail-preview", "/admin/rod-requests", "/admin/chapters", "/admin/reviews", "/admin/ai", "/admin/voice", "/admin/tales"];

osmotr("10-02…10-04 PIN, чужая почта, выход", { role: "PIN-админки, гость" }, async ({ page, osm }) => {
  await noStaff();
  await osm.step("10-02 Форма входа", () => page.goto("/admin"));
  await osm.check("10-02 Неверный PIN", async () => {
    await page.locator("input[name=pin]").fill("0001");
    osm.note(await press(page, page.getByRole("button", { name: "Войти", exact: true })));
    await expect(page.getByText("Неверный PIN.")).toBeVisible();
  });
  await osm.check("10-02 Верный PIN: пульт", async () => {
    await adminLogin(page, "/admin");
    await expect(page.getByTestId("admin-who")).toContainText("по запасному PIN");
  });
  await osm.check("10-04 «Выйти» после PIN", async () => {
    await page.getByRole("button", { name: "Выйти" }).click();
    await expect(page.getByTestId("admin-staff-login")).toBeVisible();
    osm.note(`/admin/families: ${await where(page, "/admin/families")}`);
    expect(new URL(page.url()).pathname).toBe("/admin");
  });
  await osm.check("10-03 Почта не из команды", async () => {
    await osm.login(osm.email("chuzhoy"), page, "/admin");
    await page.goto("/admin");
    await expect(page.getByText("этой почты нет среди сотрудников")).toBeVisible();
    await expect(page.getByTestId("admin-who")).toHaveCount(0);
    for (const d of DOORS) {
      const r = await where(page, d);
      if (!r.includes("→ /admin") && d !== "/admin/ai") osm.note(`${d}: ${r}`);
    }
    await page.goto("/admin");
  });
  const s = await team(osm, "superadmin");
  await osm.check("10-04 «Выйти» после входа кодом", async () => {
    await expect(s.page.getByTestId("admin-who")).toContainText("суперадмин");
    await s.page.getByRole("button", { name: "Выйти" }).click();
    await expect(s.page.getByTestId("admin-staff-login")).toBeVisible();
    osm.note(`/admin/families: ${await where(s.page, "/admin/families")}; /account: ${await where(s.page, "/account")}`);
    await s.page.goto("/admin");
  }, { page: s.page });
});

osmotr("10-08 Все ссылки пульта, А-2, А-4", { role: "суперадмин, оператор, лаборатория", timeoutMin: 14 }, async ({ page, osm }) => {
  await noStaff();
  await page.goto("/admin");
  for (const role of ["superadmin", "support", "lab"] as const) {
    const s = await team(osm, role);
    await osm.check(`Меню: ${role}`, async () => {
      osm.note(await seen(s.page, "main", 1500));
      const got = await s.page.locator("[data-testid=admin-nav] > div > ul > li").evaluateAll((l) => l.map((x) => x.textContent!.trim()));
      osm.note(`разделы: ${got.join(" · ")}`);
      expect(got).toEqual([...SECTIONS[role]]);
    }, { page: s.page });
    const links = await s.page.locator(`${MENU}, main section ul a[href^='/admin']`).evaluateAll((l) => [...new Set(l.map((a) => (a as HTMLAnchorElement).getAttribute("href")!))]);
    const menu = links.filter((h) => h.startsWith("/admin"));
    await osm.check(`Каждая ссылка открывается: ${role}`, async () => {
      const bad: string[] = [];
      for (const h of menu) {
        const r = await where(s.page, h.split("#")[0]!);
        const back = await s.page.locator("main a[href='/admin'], header a[href='/admin'], nav a[href='/admin']").count();
        const anchor = h.includes("#") ? await s.page.locator(`[id="${h.split("#")[1]}"]`).count() : 1;
        if (r !== "200" || !back || !anchor) bad.push(`${h}: ${r}${back ? "" : ", нет меню"}${anchor ? "" : ", якоря на странице нет"}`);
      }
      osm.note(`ссылок ${menu.length}: ${bad.join("; ") || "все открылись, на каждой есть меню"}`);
      expect(bad.filter((b) => !b.includes(": 200"))).toEqual([]);
    }, { page: s.page, shot: false });
    await osm.check(`Закрытое по адресу: ${role}`, async () => {
      const out: string[] = [];
      for (const d of [...DOORS, "/admin/languages/sandbox"]) if (!menu.some((h) => h.split("#")[0] === d)) out.push(`${d}: ${await where(s.page, d)}`);
      osm.note(out.join("; ") || "всё в меню");
    }, { page: s.page, shot: false });
    for (const p of ["/admin/regions", "/admin/tales", "/admin/feedback", "/admin/rod-requests", "/admin/reviews", "/admin/quality", "/admin/chapters", "/admin/voice", "/admin/languages"])
      if (role === "superadmin") await osm.check(`Страница ${p}`, () => s.page.goto(p), { page: s.page });
  }
});

osmotr("10-09, 10-10 Фикстура и голос", { role: "PIN-админки", timeoutMin: 12 }, async ({ page, osm }) => {
  await noStaff();
  const p = await byPin(osm);
  await page.goto("/admin");
  await osm.check("10-09 «Настройки → Тестовые инструменты» → «Собрать заново»", async () => {
    await p.goto("/admin?view=tools");
    const box = p.getByTestId("tools-reset");
    await box.locator("summary").click();
    await box.getByRole("button", { name: "Да, собрать заново" }).click();
    await expect(p.getByText(/Тестовая семья собрана заново за/)).toBeVisible({ timeout: 180_000 });
    osm.note(await says(p));
  }, { page: p });
  await osm.check("10-09 Ссылки тестовой семьи открываются", async () => {
    const links = await p.locator("section", { has: p.getByText("Ссылки тестовой семьи") }).last().locator("a").evaluateAll((l) => l.map((a) => ({ h: (a as HTMLAnchorElement).href, t: a.textContent?.trim() ?? "" })));
    const bad: string[] = [];
    for (const l of links) {
      const r = await p.request.get(l.h);
      osm.note(`${l.t}: ${r.status()} ${r.headers()["content-type"] ?? ""}`);
      if (r.status() >= 400) bad.push(l.t);
    }
    expect(bad, "ссылки с ошибкой").toEqual([]);
    expect(links.length).toBeGreaterThan(3);
  }, { page: p, shot: false });
  const send = async (o: { key?: boolean; file?: { name: string; mimeType: string; buffer: Buffer }; consent?: boolean; force?: boolean }, w = p) => {
    await w.goto("/admin?view=tools");
    const f = w.locator("form", { has: w.locator("select[name=key]") });
    if (o.key) await f.locator("select[name=key]").selectOption({ index: 1 });
    if (o.file) await f.locator("input[name=file]").setInputFiles(o.file);
    if (o.consent) await f.locator("input[name=consent]").check();
    if (o.force) await f.evaluate((e: HTMLFormElement) => (e.noValidate = true));
    return press(w, f.getByRole("button", { name: "Загрузить голос" }));
  };
  const small = await osm.voice(3);
  await osm.check("10-10 Без галочки согласия", async () => osm.note(await send({ key: true, file: small, force: true })), { page: p });
  await osm.check("10-10 Без файла", async () => osm.note(await send({ key: true, consent: true, force: true })), { page: p });
  await osm.check("10-10 Файл больше 1 МБ", async () => osm.note(await send({ key: true, consent: true, file: { name: "bolshoy.wav", mimeType: "audio/wav", buffer: Buffer.alloc(1_300_000, 1) } })), { page: p });
  await osm.check("10-10 Файл больше 2 МБ", async () => osm.note(await send({ key: true, consent: true, file: { name: "ogromny.wav", mimeType: "audio/wav", buffer: Buffer.alloc(3_000_000, 1) } })), { page: p });
  // отдельная вкладка: прежняя после файла больше предела (2 МБ) остаётся на странице сбоя с незаконченной отправкой
  const w = await p.context().newPage();
  await osm.check("10-10 Голос загружен", async () => {
    const t = await send({ key: true, consent: true, file: small }, w);
    osm.note(t);
    expect(t).toContain("загружен");
  }, { page: w });
});

osmotr("10-11 Предпросмотр v3", { role: "оператор" }, async ({ page, osm }) => {
  await noStaff();
  const s = await team(osm, "support");
  const text = () => s.page.getByText("Предпросмотр v3").first();
  await osm.check("«Смотреть сайт в v3»", async () => {
    await s.page.getByTestId("admin-preview-toggle").click();
    await expect(s.page.getByTestId("admin-preview-toggle")).toContainText("Выключить предпросмотр");
  }, { page: s.page });
  await osm.check("Главная с плашкой", async () => {
    await s.page.goto("/");
    osm.note(`плашка: ${await text().count()}`);
    await expect(text()).toBeVisible();
  }, { page: s.page });
  await osm.check("У других плашки нет", async () => {
    await page.goto("/");
    await expect(page.getByText("Предпросмотр v3")).toHaveCount(0);
  });
  await osm.check("«Выключить» на плашке", async () => {
    await s.page.getByRole("button", { name: /^Выключить/ }).or(s.page.getByRole("link", { name: /^Выключить/ })).first().click();
    await settle(s.page);
    await expect(text()).toHaveCount(0);
  }, { page: s.page });
});

osmotr("10-13…10-17 Доступ к семье", { role: "суперадмин ×2, PIN-админки", timeoutMin: 14 }, async ({ page, osm }) => {
  await noStaff();
  const b = await osm.start({ what: "Доступ", narrator: "Пример Доступов", page });
  const a = await team(osm, "superadmin", "/admin/access", "sa1");
  const z = await team(osm, "superadmin", "/admin/access", "sa2");
  const ask = async (p: Page) => {
    await p.goto(`/admin/access?family=${b.id}`);
    await p.locator("select[name=reason]").selectOption("support_request");
    await p.locator("input[name=ticket]").fill("#B33");
    return press(p, p.getByRole("button", { name: "Запросить доступ" }));
  };
  const pending = (p: Page) => p.locator('[data-grants="pending"] [data-grant]');
  const open = (p: Page) => p.locator('[data-grants="open"] [data-grant]');
  await osm.check("10-13 Запрос с причиной", async () => osm.note(await ask(a.page)), { page: a.page });
  await osm.check("10-13 Свой запрос подтвердить нельзя", async () => {
    osm.note(await press(a.page, pending(a.page).getByRole("button", { name: "Подтвердить" })));
    await expect(open(a.page)).toHaveCount(0);
  }, { page: a.page });
  await osm.check("10-14 «Отменить запрос»", async () => {
    osm.note(await press(a.page, pending(a.page).getByRole("button", { name: "Отменить запрос" })));
    await expect(pending(a.page)).toHaveCount(0);
  }, { page: a.page });
  await osm.check("10-14 Чужой запрос «Отклонить»", async () => {
    await ask(a.page);
    await z.page.goto("/admin/access");
    osm.note(await press(z.page, pending(z.page).getByRole("button", { name: "Отклонить" })));
    await expect(pending(z.page)).toHaveCount(0);
  }, { page: z.page });
  await osm.check("10-13 Второй подтвердил", async () => {
    await ask(a.page);
    await z.page.goto("/admin/access");
    osm.note(await press(z.page, pending(z.page).getByRole("button", { name: "Подтвердить" })));
    await expect(open(z.page)).toHaveCount(1);
  }, { page: z.page });
  const card = (p: Page) => p.locator(`[data-family="${b.id}"]`);
  await osm.check("10-17 «Открыть в «Семьи» →»: видна только эта семья", async () => {
    await a.page.goto("/admin/access");
    await open(a.page).getByRole("link", { name: /Открыть в/ }).click();
    await expect(card(a.page)).toHaveAttribute("data-open", "1");
    osm.note(`карточка: ${await seen(a.page, `[data-family="${b.id}"]`, 300)}`);
    await z.page.goto("/admin/families");
    await expect(card(z.page)).toHaveAttribute("data-open", "0");
  }, { page: a.page });
  await osm.check("10-17 «Скрыть сейчас»", async () => {
    osm.note(await press(a.page, a.page.getByRole("button", { name: "Скрыть сейчас" })));
    await a.page.goto("/admin/families");
    osm.note(`после «Скрыть сейчас» и обновления карточка открыта: ${await card(a.page).getAttribute("data-open")}`);
    const [g] = await must<{ closed_at: string | null }[]>("доступ", db().from("break_glass_grants").select("closed_at").eq("family_id", b.id).not("opened_at", "is", null));
    osm.note(`доступ закрыт в базе: ${Boolean(g?.closed_at)}`);
    await expect(card(a.page)).toHaveAttribute("data-open", "0");
  }, { page: a.page });
  await osm.check("10-14 «Закрыть сейчас» и «Недавно закрытые»", async () => {
    await a.page.goto("/admin/access");
    if (!(await open(a.page).count())) {
      await ask(a.page);
      await z.page.goto("/admin/access");
      await press(z.page, pending(z.page).getByRole("button", { name: "Подтвердить" }));
      await a.page.goto("/admin/access");
    }
    osm.note(await press(a.page, open(a.page).first().getByRole("button", { name: "Закрыть сейчас" })));
    await expect(open(a.page)).toHaveCount(0);
    osm.note(`недавно закрытых: ${await a.page.locator("section", { has: a.page.getByText("Недавно закрытые") }).last().locator("li").count()}`);
  }, { page: a.page });
  await osm.check("10-17 Срок 60 минут вышел", async () => {
    await ask(a.page);
    await z.page.goto("/admin/access");
    await press(z.page, pending(z.page).getByRole("button", { name: "Подтвердить" }));
    await must("срок", db().from("break_glass_grants").update({ requested_at: ago(62 * 60_000), not_before: ago(62 * 60_000), opened_at: ago(61 * 60_000), expires_at: ago(60_000) }).eq("family_id", b.id).is("closed_at", null));
    await a.page.goto("/admin/families");
    await expect(card(a.page)).toHaveAttribute("data-open", "0");
  }, { page: a.page });
  await osm.check("10-15 Суперадмин один: раньше 10 минут нельзя", async () => {
    await must("второй выключен", db().from("staff").update({ active: false }).eq("id", (await staffRow(z.mail))!.id));
    osm.note(await ask(a.page));
    osm.note(await press(a.page, pending(a.page).getByRole("button", { name: "Подтвердить" })));
    await expect(open(a.page)).toHaveCount(0);
  }, { page: a.page });
  await osm.check("10-15 Через 10 минут сам", async () => {
    await must("запрошен раньше", db().from("break_glass_grants").update({ requested_at: ago(11 * 60_000), not_before: ago(60_000) }).eq("family_id", b.id).is("opened_at", null).is("closed_at", null));
    await a.page.goto("/admin/access");
    osm.note(await press(a.page, pending(a.page).getByRole("button", { name: "Подтвердить" })));
    await expect(open(a.page)).toContainText("сам (суперадмин один)");
  }, { page: a.page });
  await osm.check("10-19 Выключенный сотрудник: его доступ не действует", async () => osm.note(`вошедший выключенный: /admin/families → ${await where(z.page, "/admin/families")}`), { page: z.page });
  const pin = await byPin(osm, "/admin/access");
  await osm.check("10-16 По запасному PIN кнопки неактивны", async () => {
    await expect(pin.getByText("Вы вошли по запасному PIN. Доступ")).toBeVisible();
    await expect(pin.getByRole("button", { name: "Запросить доступ" })).toBeDisabled();
    for (const n of await pin.locator("[data-grant] button").all()) await expect(n).toBeDisabled();
  }, { page: pin });
  await osm.check("10-16 PIN и данные семей", async () => {
    await pin.goto("/admin/families");
    await expect(card(pin)).toHaveAttribute("data-open", "0");
    osm.note(`«Показать данные семьи»: ${await card(pin).locator("[data-reveal]").count()}, break-glass: ${await card(pin).locator("[data-break-glass]").count()}`);
  }, { page: pin });
});

osmotr("10-18…10-21 Сотрудники", { role: "суперадмин, PIN-админки", timeoutMin: 14 }, async ({ page, osm }) => {
  await noStaff();
  await page.goto("/admin");
  const a = await team(osm, "superadmin", "/admin/staff");
  const add = async (p: Page, mail: string, role: string) => {
    await p.goto("/admin/staff");
    await form(p).locator("[name=email]").fill(mail);
    await form(p).locator("select[name=role]").selectOption(role);
    return press(p, form(p).getByRole("button", { name: "Сохранить" }));
  };
  await osm.check("10-18 Роль «центр» новому сотруднику не предлагается", async () => {
    await a.page.goto("/admin/staff");
    const roles = await form(a.page).locator("select[name=role] option").evaluateAll((o) => o.map((x) => (x as HTMLOptionElement).value));
    osm.note(roles.join(", "));
    expect(roles).toEqual(expect.arrayContaining(["support", "lab", "superadmin"]));
    expect(roles).not.toContain("center"); // центры входят в свой кабинет; роль осталась только у прежних записей
  }, { page: a.page });
  for (const role of ["support", "lab", "superadmin"] as const) {
    const mail = osm.email(`nov-${role}`);
    await osm.check(`10-18 Добавить: ${role}`, async () => {
      osm.note(await add(a.page, mail, role));
      expect((await staffRow(mail))?.role).toBe(role);
    }, { page: a.page });
    const p = await osm.person();
    await osm.check(`10-18 Вход: ${role}`, async () => {
      await osm.login(mail, p, "/admin");
      await settle(p);
      osm.note(`после входа: ${new URL(p.url()).pathname}; /admin: ${await where(p, "/admin")}; ${await seen(p, "main", 250)}`);
      osm.note(`/center: ${await where(p, "/center")}`);
      await p.goto("/admin");
    }, { page: p });
    if (role === "support") {
      const id = (await staffRow(mail))!.id;
      await osm.check("10-19 «Сменить роль», пока он в админке", async () => {
        await p.goto("/admin/families");
        await a.page.goto("/admin/staff");
        await row(a.page, id).locator("select[name=role]").selectOption("lab");
        osm.note(await press(a.page, row(a.page, id).getByRole("button", { name: "Сменить роль" })));
        osm.note(`у него: /admin/centers → ${await where(p, "/admin/centers")}, /admin/quality → ${await where(p, "/admin/quality")}`);
      }, { page: a.page });
      await osm.check("10-19 «Выключить»: больше ничего не открывает", async () => {
        await p.goto("/admin/quality");
        osm.note(await press(a.page, row(a.page, id).getByRole("button", { name: "Выключить" })));
        osm.note(`у него: ${await where(p, "/admin/quality")}`);
        expect(new URL(p.url()).pathname).toBe("/admin");
      }, { page: p });
      await osm.check("10-19 «Включить» возвращает вход", async () => {
        osm.note(await press(a.page, row(a.page, id).getByRole("button", { name: "Включить" })));
        osm.note(`у него: ${await where(p, "/admin/quality")}`);
      }, { page: p });
    }
    if (role === "superadmin") await must("второй суперадмин выключен", db().from("staff").update({ active: false }).eq("id", (await staffRow(mail))!.id));
  }
  const me = (await staffRow(a.mail))!.id;
  await osm.check("10-20 Выключить последнего суперадмина", async () => {
    await a.page.goto("/admin/staff");
    const t = await press(a.page, row(a.page, me).getByRole("button", { name: "Выключить" }));
    osm.note(t);
    expect(t).toContain("последний суперадмин");
  }, { page: a.page });
  await osm.check("10-20 Сменить ему роль", async () => {
    await row(a.page, me).locator("select[name=role]").selectOption("support");
    const t = await press(a.page, row(a.page, me).getByRole("button", { name: "Сменить роль" }));
    osm.note(t);
    expect(t).toContain("последний суперадмин");
  }, { page: a.page });
  await osm.check("10-20 Добавить свою же почту с ролью ниже", async () => {
    osm.note(`добавил себя как «поддержка»: ${await add(a.page, a.mail, "support")}`);
    const r = await staffRow(a.mail);
    osm.note(`роль в базе теперь: ${r?.role}; ссылок в меню: ${await a.page.goto("/admin").then(() => a.page.locator(MENU).count())}`);
    expect(r?.role, "последний суперадмин сам себя понизил через «Добавить»").toBe("superadmin");
  }, { page: a.page });
  await must("вернуть", db().from("staff").update({ role: "superadmin" }).eq("id", me));
  await osm.check("10-21 Код старше 10 минут", async () => {
    await stale(a.mail);
    osm.note(await add(a.page, osm.email("pozdno"), "lab"));
    expect(await staffRow(osm.email("pozdno"))).toBeUndefined();
  }, { page: a.page });
  await osm.check("10-21 По PIN, когда суперадмин есть", async () => {
    const pin = await byPin(osm, "/admin/staff");
    osm.note(await add(pin, osm.email("pin"), "lab"));
    expect(await staffRow(osm.email("pin"))).toBeUndefined();
    await osm.step("Список по PIN", async () => undefined, { page: pin });
  }, { shot: false });
});

osmotr("10-22…10-25, 10-27 ИИ и провайдеры, А-5", { role: "лаборатория, PIN-админки, суперадмин", timeoutMin: 14 }, async ({ page, osm }) => {
  await noStaff();
  await page.goto("/admin");
  const s = (await team(osm, "superadmin", "/admin/ai")).page;
  await osm.check("10-22 Расход", async () => {
    osm.note(await seen(s, "main", 1200));
    // #2065 (PR #2088): адрес сводки в JSON никто не вызывал, его удалили; гость чисел не видит в любом случае
    const guest = await page.request.get("/api/admin/ai/summary");
    osm.note(`сводка в JSON: ${(await s.request.get("/api/admin/ai/summary")).status()}; гостю: ${guest.status()}`);
    expect([401, 404]).toContain(guest.status());
    expect(await s.content()).not.toMatch(/AIza|sk-[A-Za-z0-9]{10}/);
  }, { page: s });
  const prov = s.locator("#provider-openai");
  const act = (name: string, scope = prov) => press(s, scope.getByRole("button", { name, exact: true }));
  await osm.check("10-23 Поставщик: выключить и включить", async () => {
    osm.note(await pressAsked(s, prov, "Выключить", "Да, выключить"));
    await expect(prov).toContainText("выключен");
    osm.note(await act("Включить"));
  }, { page: s });
  await osm.check("10-23 Платный и бесплатный", async () => {
    const paid = await prov.getByRole("button", { name: "Сделать бесплатным" }).count();
    osm.note(await act(paid ? "Сделать бесплатным" : "Сделать платным"));
    osm.note(await act(paid ? "Сделать платным" : "Сделать бесплатным"));
  }, { page: s });
  await osm.check("10-23 Бюджеты сохранены", async () => {
    await prov.locator("[name=daily_budget_usd]").fill("1.5");
    await prov.locator("[name=monthly_budget_usd]").fill("20");
    await prov.locator("[name=cooldown_minutes]").fill("7");
    osm.note(await act("Сохранить лимиты"));
    await s.reload();
    await expect(prov.locator("[name=daily_budget_usd]")).toHaveValue("1.5");
    await expect(prov.locator("[name=cooldown_minutes]")).toHaveValue("7");
  }, { page: s });
  const step = s.locator("details[id^=step-]").filter({ has: s.locator("ol > li:nth-child(2)") }).first();
  const id = await step.getAttribute("id");
  const box = s.locator(`[id="${id}"]`);
  const openIt = async () => {
    if ((await box.getAttribute("open")) === null) await box.locator("summary").first().click();
  };
  await osm.check("10-24 Шаг: выключить и включить", async () => {
    await openIt();
    osm.note(await pressAsked(s, box, "Выключить шаг", "Да, выключить"));
    await openIt();
    osm.note(await act("Включить шаг", box));
  }, { page: s });
  await osm.check("10-24 Закрепить, порядок, квота", async () => {
    await openIt();
    await box.locator("select[name=pinned]").selectOption({ index: 1 });
    osm.note(await act("Применить", box));
    await openIt();
    await box.locator("select[name=pinned]").selectOption("");
    osm.note(await act("Применить", box));
    await openIt();
    const first = await box.locator("ol > li").first().innerText();
    osm.note(await press(s, box.locator("ol > li").first().getByRole("button", { name: "Ниже" })));
    await openIt();
    expect(await box.locator("ol > li").first().innerText()).not.toBe(first);
    osm.note(await press(s, box.locator("ol > li").nth(1).getByRole("button", { name: "Выше" })));
    await openIt();
    await box.locator("ol > li").first().locator("[name=daily_limit]").fill("55");
    osm.note(await press(s, box.locator("ol > li").first().getByRole("button", { name: "Сохранить квоту" })));
    await openIt();
    await expect(box.locator("ol > li").first().locator("[name=daily_limit]")).toHaveValue("55");
  }, { page: s });
  await osm.check("10-24 Плохие числа", async () => {
    await openIt();
    const li = box.locator("ol > li").first();
    await li.locator("form").last().evaluate((e: HTMLFormElement) => (e.noValidate = true));
    await li.locator("[name=threshold_pct]").fill("900");
    osm.note(await press(s, li.getByRole("button", { name: "Сохранить квоту" })));
  }, { page: s });
  await osm.check("10-25 На странице ИИ своего входа и выхода нет; «Выйти» на /admin после входа кодом", async () => {
    await s.goto("/admin/ai");
    await expect(s.getByRole("button", { name: "Выйти" })).toHaveCount(0);
    await s.goto("/admin");
    await s.getByRole("button", { name: "Выйти" }).click();
    await settle(s);
    await s.waitForTimeout(800);
    const inside = await s.getByRole("button", { name: "Выйти" }).count();
    osm.note(`после «Выйти» человек всё ещё внутри: ${inside > 0}`);
    expect(inside, "«Выйти» не выводит вошедшего кодом на почту").toBe(0);
  }, { page: s });
  const pin = await osm.person();
  await osm.check("10-25 Гость на странице ИИ попадает на /admin", async () => {
    await pin.goto("/admin/ai");
    await expect(pin).toHaveURL(/\/admin$/);
    await adminLogin(pin, "/admin");
    await pin.goto("/admin/ai");
    await expect(pin.getByRole("heading", { name: "ИИ: расход и модели" })).toBeVisible();
  }, { page: pin });
  const q = (await team(osm, "superadmin", "/admin/providers", "sa-prov")).page;
  await osm.check("10-27 Шаг ИИ в «Провайдерах»", async () => {
    const li = q.locator("[data-ai-step]").first();
    osm.note(await pressAsked(q, li, "Выключить шаг", "Да, выключить"));
    osm.note(await press(q, li.getByRole("button", { name: "Включить шаг" })));
    await li.locator("select[name=pinned]").selectOption({ index: 1 });
    osm.note(await press(q, li.getByRole("button", { name: "Сохранить" })));
    await li.locator("select[name=pinned]").selectOption("");
    osm.note(await press(q, li.getByRole("button", { name: "Сохранить" })));
  }, { page: q });
  await osm.check("10-27 Оплата: что можно выбрать", async () => {
    for (const l of await q.locator("[data-pay]").all()) osm.note(`${await l.getAttribute("data-pay")}: «${await l.getAttribute("data-pay-status")}», выбрать нельзя: ${await l.locator("input").isDisabled()}`);
    osm.note(await pressAsked(q, q.locator("#pay"), "Сохранить оплату", "Да, сменить оплату"));
  }, { page: q });
  await osm.check("10-27 Почта", async () => {
    await q.locator("[data-mail=smtp] input").check();
    osm.note(`smtp без ключей: ${await pressAsked(q, q.locator("#mail"), "Сохранить почту", "Да, сменить почту")}; ${await seen(q, "#mail", 400)}`);
    await q.locator("[data-mail=console] input").check();
    osm.note(await pressAsked(q, q.locator("#mail"), "Сохранить почту", "Да, сменить почту"));
  }, { page: q });
  await osm.check("10-27 Ссылка на порядок моделей", async () => {
    await q.getByRole("link", { name: /Порядок моделей/ }).click();
    await expect(q).toHaveURL(/\/admin\/ai/);
  }, { page: q });
});
