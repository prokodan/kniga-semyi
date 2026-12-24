// Б5: путь семьи и рассказчика 75 лет — от главной до PDF; рассказчик записывает «Корни» на своём телефоне настоящими нажатиями.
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
  await s.ekran("Форма книги", async () => expect(form).toHaveCount(1), ["кто рассказчик и как его назвать", "язык рассказа", "язык книги", "традиции семьи", "название книги", "почта сейчас или позже"]);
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
  await s.tap(page.getByRole("button", { name: /Отправить/ }));
  await osm.step("Семья: ссылка отправлена", async () => undefined);

  // ── рассказчик: своё окно, без входа
  const phone = await osm.person();
  await mikrofon(phone, 8);
  const r = new Schet(osm, "Рассказчик", phone);
  await r.ekran("Ссылка от дочери: страница книги", async () => {
    await phone.goto(`/f/${token}`);
    await expect(phone.getByRole("link", { name: "Записать первый рассказ" })).toBeVisible({ timeout: 30_000 });
  }, ["что здесь нажать"]);
  await r.tap(phone.getByRole("link", { name: "Записать первый рассказ" }));
  const go = phone.getByTestId("welcome-go");
  const rec = phone.getByRole("button", { name: "Начать запись" });
  await r.ekran("Приветствие", async () => expect(go.or(rec).first()).toBeVisible({ timeout: 60_000 }));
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
  if (await wall.isVisible()) await r.ekran("Стена оплаты у рассказчика", async () => undefined, ["выбрать книгу за деньги или вернуться"]);
  else await r.ekran("Конец пути рассказчика", async () => undefined);
  await osm.check("Рассказчик: кнопка «Выбрать книгу» ведёт…", async () => {
    await r.tap(phone.getByRole("link", { name: "Выбрать книгу" }));
    await phone.waitForURL(/checkout/);
    await phone.waitForLoadState("networkidle").catch(() => undefined);
  }, { page: phone });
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
  });
  const story = page.locator('main a[href^="/chapter/"]').first();
  await reloadUntil(page, () => expect(story).toContainText("читать →", { timeout: 2000 }), 120_000);
  await s.ekran("Глава", async () => {
    await s.tap(story, "читать →");
    await page.waitForURL(/\/chapter\//);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  }, ["одобрить, поправить или оставить"]);
  await s.ekran("Снова раздел", async () => s.tap(page.locator('main a[href*="/chapter/"]').first(), "← Глава «Корни»"));
  await s.ekran("Снова страница книги", async () => {
    await s.tap(page.getByRole("link", { name: "← Оглавление" }).first());
    await expect(page.getByTestId("toc")).toBeVisible();
    const pay = page.locator('main a[href*="/checkout/"]');
    osm.note(`ссылок на оплату на странице книги: ${await pay.count()}: ${(await pay.allInnerTexts()).join(" | ").replace(/\s+/g, " ").slice(0, 300)}`);
  }, ["что делать дальше"]);
  await s.ekran("Тариф и покупки", async () => {
    await s.tap(page.locator('main a[href$="/plan"]').filter({ hasText: "Тариф и покупки" }));
    await expect(page.getByTestId("shop-row").first()).toBeVisible();
  }, ["версия книги", "цифра или печать", "что из дополнений"]);
  await s.ekran("Оплата", async () => {
    await s.tap(page.locator("main").getByRole("link", { name: /Выбрать «Стандарт»/ }).first());
    await expect(page.getByTestId("checkout-pay")).toBeVisible();
  }, ["версия книги (ещё раз)", "печать", "есть ли код"]);
  await s.ekran("После оплаты: дополнения", async () => {
    await s.tap(page.getByTestId("checkout-pay"));
    await page.waitForURL(/\/extras\/|paid/, { timeout: 60_000 });
    await expect(page.getByRole("link", { name: "← К книге" }).first()).toBeVisible();
  }, ["какие дополнения взять"]);
  await s.ekran("Страница книги после оплаты", async () => {
    await s.tap(page.getByRole("link", { name: "← К книге" }).first());
    await expect(page.getByTestId("toc")).toBeVisible();
  }, ["что делать дальше"]);
  await s.ekran("Книга и PDF", async () => {
    await s.tap(page.locator('main a[href*="/book/"]').first(), "Книга PDF");
    await page.waitForURL(/\/book\//);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  }, ["собирать сейчас или ждать"]);
  const open = page.getByRole("link", { name: "Открыть книгу (PDF)" });
  const build = page.getByRole("button", { name: /^Собрать/ });
  if (!(await open.isVisible())) await s.tap(build);
  await expect(async () => {
    if (!(await open.isVisible()) && (await build.isEnabled({ timeout: 1000 }).catch(() => false))) await build.click();
    await expect(open).toBeVisible({ timeout: 20_000 });
  }).toPass({ timeout: 120_000 });
  await s.ekran("PDF готов", async () => undefined);
  s.rows.at(-1)!.nazhatiya.push("Открыть книгу (PDF)");
  s.itog();

  // ── рассказчик вернулся на другой день
  const back = new Schet(osm, "Рассказчик вернулся", phone);
  await back.ekran("Ссылка второй раз", async () => {
    await phone.goto(`/f/${token}`);
    await expect(phone.getByTestId("continue-record")).toBeVisible();
  }, ["что здесь нажать"]);
  await back.tap(phone.getByTestId("continue-record"));
  await back.ekran("Снова вопрос", async () => expect(rec).toBeVisible({ timeout: 60_000 }), ["ответить, пропустить или позже"]);
  back.itog();
});
