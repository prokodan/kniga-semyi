// Б5: руководитель центра — заявка, первые шаги, волонтёр, планшет; потом волонтёр открывает день на планшете.
import { addMember, db, enterByEmail, must, newCenter } from "../../centers-support";
import { Schet } from "../schet";
import { expect, osmotr } from "../stand";

osmotr("Центр подключается", { role: "руководитель центра", places: ["mock"], timeoutMin: 10 }, async ({ page, osm }) => {
  page.setDefaultTimeout(30_000);
  const s = new Schet(osm, "Руководитель", page);
  await s.ekran("Страница для центров", async () => {
    await page.goto("/centers");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });
  await s.ekran("Вход по почте", async () => {
    await s.tap(page.locator("main").getByRole("link", { name: "Подключить центр" }));
    await expect(page.getByTestId("auth-email")).toBeVisible();
  });
  await s.fill(page.getByTestId("auth-email"), osm.email("centr"), "почта");
  await s.tap(page.getByTestId("auth-send"));
  await s.ekran("Код из письма", async () => expect(page.getByTestId("dev-code")).toBeVisible());
  await s.code();
  const c = page.getByTestId("center-start-country");
  await s.ekran("Страна центра", async () => expect(c).toBeVisible(), ["страна"]);
  await c.locator("select[name=country]").selectOption("KZ");
  await s.tap(c.getByRole("button"));
  const sure = page.getByTestId("center-start-sure");
  const form = page.getByTestId("center-apply");
  await expect(sure.or(form).first()).toBeVisible();
  if (await sure.isVisible()) {
    await s.ekran("Точно эта страна?", async () => undefined, ["точно ли эта страна"]);
    await s.tap(sure.getByRole("button"));
  }
  await s.ekran("Заявка", async () => expect(form).toBeVisible());
  const name = `Б5 Дом культуры ${Date.now().toString(36)}`;
  await s.fill(form.locator("[name=name]"), name, "название");
  await s.fill(form.locator("[name=city]"), "Алматы", "город");
  await s.fill(form.locator("[name=contact]"), "Б5 Вымышленная Айгуль", "кто на связи");
  await s.fill(form.locator("[name=phone]"), "+7 700 000 00 00", "телефон");
  await s.tap(form.locator("button[type=submit]"));
  await s.ekran("Заявка на проверке", async () => expect(page).toHaveURL(/\/center$/), ["что можно делать, пока ждёшь"]);
  const [org] = await must<{ id: string }[]>("центр", db().from("orgs").select("id").eq("name", name));
  await must("подтвердить", db().from("orgs").update({ status: "active", active_at: new Date().toISOString() }).eq("id", org!.id));
  await s.ekran("Кабинет: центр работает", async () => page.goto("/center"), ["с чего начать"]);
  await s.ekran("Первые шаги", async () => {
    await page.goto("/center/setup");
    await expect(page.locator("[data-step=look]")).toBeVisible();
  }, ["сделать или пропустить каждый из пяти шагов"]);
  await s.ekran("Оформление", async () => {
    await s.tap(page.locator("[data-step=look]").getByTestId("setup-open"));
    await expect(page.getByTestId("center-brand-form")).toBeVisible();
  }, ["цвет", "логотип", "приветствие", "языки"]);
  await s.ekran("Первые шаги после оформления", async () => {
    await s.tap(page.getByTestId("center-brand-save"));
    await expect(page).toHaveURL(/\/center\/setup/);
  });
  const look = page.locator("[data-step=look]");
  osm.note(`шаг «Название и логотип» после сохранения без логотипа: ${await look.getAttribute("data-state")}`);
  if ((await look.getAttribute("data-state")) === "todo")
    await s.ekran("Первые шаги: логотип пропустили", async () => {
      await s.tap(look.getByRole("button"));
      await expect(look).toHaveAttribute("data-state", "skipped");
    });
  const people = page.locator("[data-step=people]");
  await s.ekran("Первые шаги: сотрудников пропустили", async () => {
    await s.tap(people.getByRole("button"));
    await expect(people).toHaveAttribute("data-state", "skipped");
  }, ["звать сотрудников или пропустить"]);
  await s.ekran("Планшеты", async () => {
    await s.tap(page.locator("[data-step=tablet]").getByTestId("setup-open"));
    await expect(page.getByLabel("Название, чтобы не спутать")).toBeVisible();
  });
  await s.fill(page.getByLabel("Название, чтобы не спутать"), "Зал", "название планшета");
  await s.ekran("Код планшета", async () => {
    await s.tap(page.getByRole("button", { name: "Добавить планшет" }));
    await expect(page.getByTestId("tablet-code")).toBeVisible();
  });
  const tabletCode = ((await page.getByTestId("tablet-code").textContent()) ?? "").trim();
  osm.secret(tabletCode);
  const vol = page.locator('a[href*="/center/volunteers"]');
  osm.note(`ссылка на волонтёров с экрана планшетов: ${await vol.count()}`);
  await s.ekran("Волонтёры", async () => {
    await page.goto("/center/volunteers");
    s.rows.at(-1)!.nazhatiya.push("меню → Волонтёры");
    await expect(page.getByLabel("Имя и фамилия")).toBeVisible();
  });
  await s.fill(page.getByLabel("Имя и фамилия"), "Б5 Вымышленный Волонтёр", "имя волонтёра");
  await s.ekran("Код волонтёра", async () => {
    await s.tap(page.getByRole("button", { name: "Добавить волонтёра" }));
    await expect(page.getByTestId("volunteer-code").first()).toBeVisible();
  });
  const code = ((await page.getByTestId("volunteer-code").first().textContent()) ?? "").trim();
  osm.secret(code);
  s.itog();

  const tab = await osm.person();
  const t = new Schet(osm, "Планшет: первый раз", tab);
  await t.ekran("Киоск не подключён", async () => {
    await tab.goto("/kiosk");
    await expect(tab.getByTestId("kiosk-connect")).toBeVisible();
  }, ["ввести код или подключить к центру"]);
  await t.ekran("Код планшета на планшете", async () => {
    await t.tap(tab.getByTestId("kiosk-connect"));
    await expect(tab.getByTestId("kiosk-connect-input")).toBeVisible();
  });
  await t.fill(tab.getByTestId("kiosk-connect-input"), tabletCode, "код планшета");
  await t.ekran("Планшет подключён", async () => {
    await t.tap(tab.getByRole("button", { name: "Подключить" }));
    await expect(tab.getByTestId("kiosk-connected")).toBeVisible();
  });
  await t.ekran("Главный экран планшета", async () => {
    await t.tap(tab.getByRole("button", { name: "Начать" }));
    await expect(tab.getByTestId("kiosk-home")).toBeVisible();
  }, ["записать, читать или показывать"]);
  t.itog();
  const d = new Schet(osm, "Планшет: начало дня", tab);
  await d.ekran("Главный экран", async () => undefined, ["записать, читать или показывать"]);
  await d.ekran("Личный код волонтёра", async () => {
    await d.tap(tab.getByTestId("kiosk-home-record"));
    await expect(tab.getByTestId("kiosk-code-input")).toBeVisible();
  });
  await d.fill(tab.getByTestId("kiosk-code-input"), code, "личный код");
  await d.ekran("Кого записываем", async () => {
    await d.tap(tab.getByTestId("kiosk-code-go"));
    await expect(tab.getByTestId("kiosk-today")).toBeVisible();
  }, ["новый человек или кто уже был"]);
  d.itog();
  const e = new Schet(osm, "Планшет: конец дня", tab);
  await e.ekran("Главный экран вечером", async () => {
    await tab.goto("/kiosk");
    await expect(tab.getByTestId("kiosk-end-day")).toBeVisible();
  });
  await e.tap(tab.getByTestId("kiosk-end-day"));
  await e.ekran("Завершить день?", async () => expect(tab.getByTestId("kiosk-end-day-yes")).toBeVisible());
  await e.tap(tab.getByTestId("kiosk-end-day-yes"));
  e.itog();
});

osmotr("Сотрудник в кабинете", { role: "сотрудник центра", places: ["mock"], timeoutMin: 6 }, async ({ page, osm }) => {
  const mail = osm.email("sotrudnik");
  const org = await newCenter(`Б5 Клуб ${Date.now().toString(36)}`);
  await osm.step("Подготовка: сотрудник", async () => {
    await page.goto("/center");
    await enterByEmail(page, mail);
    await expect(page.getByTestId("center-none")).toBeVisible();
    await addMember(org, mail, "staff");
  });
  const s = new Schet(osm, "Кабинет сотрудника", page);
  for (const [n, p] of [["Главная кабинета", "/center"], ["Рассказчики", "/center/elders"], ["Книги", "/center/books"], ["Ссылки", "/center/links"], ["Волонтёры", "/center/volunteers"], ["Планшеты", "/center/tablets"], ["Дерево", "/center/tree"], ["Помощь", "/center/help"]] as const)
    await s.ekran(n, async () => page.goto(p));
  s.itog();
});
