// Б5: путь семьи и рассказчика 75 лет — от главной до PDF; рассказчик записывает «Корни» на своём телефоне настоящими нажатиями.
// П1 (#2064): путь после упрощений — нужны флаги steps_forward, narrator_link, pay_one_screen, start_short (на mock включены все).
// Цифры «было» — docs/status/П1.md.
import { reloadUntil, SAVED_ANY, SAVED_WAIT } from "../../support";
import { mikrofon, Schet } from "../schet";
import { expect, osmotr } from "../stand";

osmotr("Семья и рассказчик", { role: "семья", places: ["mock"], timeoutMin: 14 }, async ({ page, osm }) => {
  const s = new Schet(osm, "Семья", page);
  await s.ekran("Главная", async () => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });
  const form = page.locator("form[data-ready]");
  const country = page.getByTestId("start-country-next");
  await s.ekran("Страна рассказчика", async () => {
    await s.tap(page.getByRole("link", { name: /Создать книгу семьи|Начать/ }));
    await expect(country.or(form).first()).toBeVisible({ timeout: 30_000 });
  }, ["где живёт рассказчик"]);
  if (await country.isVisible()) {
    await page.getByTestId("start-country").selectOption("KZ");
    osm.note(`страна по умолчанию оставлена KZ`);
    await s.tap(country);
    const yes = page.getByTestId("start-country-yes");
    await expect(yes.or(form).first()).toBeVisible();
    if (await yes.isVisible()) {
      await s.ekran("Подтверждение страны", async () => undefined, ["точно ли эта страна"]);
      await s.tap(yes);
    }
  }
  await s.ekran("Форма книги", async () => {
    await expect(form).toHaveCount(1);
    await expect(page.getByTestId("start-more")).toBeVisible();
    await expect(page.getByTestId("start-fit")).toBeVisible();
  }, ["кто рассказчик", "подходит ли подбор языков и традиций", "почта сейчас или позже"]);
  await s.fill(page.getByLabel("Имя, как зовут в семье"), "Б5 Вымышленная Мария", "имя рассказчика");
  await page.getByLabel("Как назовём книгу?").fill(osm.bookName("простота")); // метка прогона: человек название не трогает, оно подставлено
  await s.check(page.getByRole("checkbox", { name: /знает, что (его|её|его \(её\)) рассказ записывается/ }), "рассказчик знает о записи");
  const mail = page.getByTestId("start-email");
  const owner = osm.email("mama");
  const hasMail = await mail.isVisible();
  if (hasMail) await s.fill(mail, owner, "почта");
  await osm.step("Семья: форма заполнена", async () => undefined);
  const hub = page.getByRole("heading", { name: "Книга создана ✓" });
  if (hasMail) {
    await s.ekran("Код из письма", async () => {
      await s.tap(page.getByRole("button", { name: "Создать книгу" }));
      await expect(page.getByTestId("dev-code")).toBeVisible({ timeout: 60_000 });
    });
    await s.code();
  } else await s.tap(page.getByRole("button", { name: "Создать книгу" }));
  await s.ekran("Книга создана", async () => expect(hub).toBeVisible({ timeout: 60_000 }), ["записывать самой или отправить ссылку"]);
  const token = /\/f\/([^/?#]+)/.exec(page.url())![1]!;
  await osm.book(token);
  await s.tap(page.getByRole("button", { name: "Отправить рассказчику" }), "Отправить рассказчику");
  await osm.step("Семья: ссылка отправлена", async () => undefined);

  // ── рассказчик: своё окно, без входа
  const phone = await osm.person();
  await mikrofon(phone, 8);
  const r = new Schet(osm, "Рассказчик", phone);
  const go = phone.getByTestId("welcome-go");
  const rec = phone.getByRole("button", { name: "Начать запись" });
  await r.ekran("Ссылка от дочери: приветствие", async () => {
    await phone.goto(`/record/${token}`); // адрес из кнопки «Рассказчику»
    await expect(go.or(rec).first()).toBeVisible({ timeout: 60_000 });
  });
  if (await go.isVisible()) await r.tap(go);

  const next = phone.getByTestId("chapter-next");
  const wall = phone.locator("#paywall-title");
  const thanks = phone.getByText(/^Спасибо, .+!$/);
  for (let i = 1; i <= 12; i++) {
    await expect(rec.or(wall).or(next).or(thanks).first()).toBeVisible({ timeout: 90_000 });
    if (!(await rec.isVisible())) break;
    const h1 = ((await phone.getByRole("heading", { level: 1 }).textContent()) ?? "").trim();
    const again = await phone.getByText(/· уточнение/).isVisible();
    await r.ekran(`${again ? "Уточнение" : "Вопрос"} ${i}`, async () => undefined, ["ответить, пропустить или позже"]);
    await r.tap(rec);
    const done = phone.getByRole("button", { name: "Готово" });
    await expect(done).toBeVisible();
    await phone.waitForTimeout(4200);
    if (i === 1) await osm.step("Рассказчик: идёт запись", async () => undefined, { page: phone });
    await r.tap(done);
    const send = phone.getByRole("button", { name: "Отправить рассказ" });
    await expect(send).toBeVisible();
    if (i === 1) await osm.step("Рассказчик: запись готова, проверить и отправить", async () => undefined, { page: phone });
    r.rows.at(-1)!.resheniya.push("отправить, послушать или записать заново");
    await r.tap(send);
    if (i === 1) await osm.step("Рассказчик: сразу после отправки", async () => undefined, { page: phone });
    await expect(phone.getByText(SAVED_ANY)).toBeVisible(SAVED_WAIT);
    await expect(next.or(wall).or(thanks).or(phone.getByRole("heading", { level: 1 }).filter({ hasNotText: h1 })).first()).toBeVisible({ timeout: 90_000 });
    if (await next.isVisible()) {
      await r.ekran(`После рассказа ${i}: глава записана`, async () => undefined, ["посмотреть главу или следующий вопрос"]);
      await r.tap(next);
    }
  }
  await r.ekran("Глава записана, на сегодня всё", async () => {
    await expect(phone.getByTestId("paywall-today")).toBeVisible();
    await expect(phone.locator('main a[href^="/checkout/"]')).toHaveCount(0);
    await expect(phone.locator("main")).not.toContainText("₸");
  }, ["закончить на сегодня или посмотреть главу"]);
  r.itog();

  // ── семья: главы, оплата, PDF
  await s.ekran("Книга после «Корней»", async () => {
    await page.goto(`/f/${token}`);
    await expect(page.getByTestId("toc")).toBeVisible();
  }, ["что делать дальше"]);
  const section = page.getByTestId("toc").locator('li:not([data-status="none"]) a').first();
  await reloadUntil(page, () => expect(section).toBeVisible({ timeout: 2000 }), 90_000);
  await s.ekran("Раздел «Корни»", async () => {
    await s.tap(section);
    await expect(page.getByTestId("section-page")).toBeVisible();
  }, ["продолжать ли"]);
  await s.ekran("Версия и оплата", async () => {
    await s.tap(page.getByTestId("choose-book"));
    await expect(page.getByTestId("checkout-pay")).toBeVisible();
  }, ["версия книги", "цифра или печать"]);
  await s.ekran("Книга после оплаты", async () => {
    await s.tap(page.getByTestId("checkout-pay"));
    await page.waitForURL(/\/f\/[^/]+\?paid=1/, { timeout: 60_000 });
    await expect(page.getByTestId("toc")).toBeVisible();
  }, ["что делать дальше"]);
  const open = page.getByRole("link", { name: "Открыть книгу (PDF)" });
  await s.tap(page.locator('main a[href*="/book/"]').first(), "Книга PDF");
  await page.waitForURL(/\/book\//);
  await osm.step("Семья: PDF собирается сам", async () => undefined);
  await s.ekran("PDF собрался сам", async () => expect(open).toBeVisible({ timeout: 120_000 }));
  s.rows.at(-1)!.nazhatiya.push("Открыть книгу (PDF)");
  s.itog();

  // ── рассказчик вернулся на другой день
  const back = new Schet(osm, "Рассказчик вернулся", phone);
  await back.ekran("Ссылка второй раз: сразу вопрос", async () => {
    await phone.goto(`/record/${token}`);
    await expect(rec).toBeVisible({ timeout: 60_000 });
  }, ["ответить, пропустить или позже"]);
  await back.tap(rec);
  back.itog();
});
