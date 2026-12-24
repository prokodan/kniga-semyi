// Б7: что видит человек, пока сервер думает, и когда он не ответил: переходы, кнопки, ошибки.
import { audioFile, adminLogin } from "../../support";
import { bookFromTablet, center, LATER, ready, tablet } from "../b33";
import { newBook, pay, readyStories, signedIn } from "../b31";
import { type Act, knopka, oshibka, perehod } from "../b7";
import { osmotr, type Osm } from "../stand";
import type { Page } from "@playwright/test";

const idle = (p: Page) => p.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => undefined);
async function vse(osm: Osm, page: Page, acts: Act[], silent: string[] = []) {
  for (const a of acts) await knopka(osm, page, a);
  for (const a of acts) {
    await oshibka(osm, page, a, "abort");
    await oshibka(osm, page, a, "500");
    if (silent.includes(a.name)) await oshibka(osm, page, a, "молчит", 1);
  }
}

osmotr("Переходы семьи", { role: "семья", timeoutMin: 14 }, async ({ osm }) => {
  const page = await signedIn(osm);
  const f = await newBook(osm, page, { what: "переходы" });
  await readyStories(f, 14);
  const T = f.token;
  await perehod(osm, page, "Главная → Начать книгу", "/", 'main a[href^="/start"]', { shot: true });
  await perehod(osm, page, "Книга → Запись", `/f/${T}`, 'main a[href*="/record/"]', { shot: true });
  await perehod(osm, page, "Книга → Раздел", `/f/${T}`, 'main a[href*="/chapter/"]', { shot: true });
  await perehod(osm, page, "Книга → Моя книга", `/f/${T}`, 'a[href*="/book/"]');
  await perehod(osm, page, "Раздел → назад к книге", `/f/${T}/chapter/roots`, `main a[href^="/f/${T}"]`);
  await perehod(osm, page, "Тарифы → Оплата", `/checkout/${T}/plan`, 'main a[href*="/checkout/"]');
  await perehod(osm, page, "Мои книги → Настройки книги", "/account", 'main a[href^="/account/books/"]', { shot: true });
});

osmotr("Кнопки семьи: вход, старт, оплата", { role: "семья", timeoutMin: 16 }, async ({ page, osm }) => {
  const f = await newBook(osm, page, { what: "кнопки" });
  await readyStories(f, 6);
  const start = async () => {
    await page.goto("/start?country=KZ");
    await page.locator("form[data-ready]").waitFor();
    await page.getByLabel("Имя, как зовут в семье").fill("Б7 Вымышленная Мария");
    await page.getByLabel("Как назовём книгу?").fill(osm.bookName("ответ"));
    await page.getByRole("checkbox", { name: /знает, что (его|её|его \(её\)) рассказ записывается/ }).check();
    const later = page.getByTestId("start-email-later");
    if (await later.isVisible().catch(() => false)) await later.click();
  };
  await vse(osm, page, [
    { name: "Вход: получить код", open: async () => { await page.goto("/login"); await idle(page); await page.getByTestId("auth-email").fill(osm.email(`k${Math.random().toString(36).slice(2, 6)}`)); }, button: () => page.getByTestId("auth-send"), shot: true },
    { name: "Создать книгу", open: start, button: () => page.getByRole("button", { name: /Создать книгу|Создаём книгу/ }), shot: true },
    { name: "Оплатить", open: async () => { await page.goto(`/checkout/${f.token}?plan=digital-1`); await idle(page); }, button: () => page.locator('main button:has-text("демо"), main button:has-text("Оформляем")'), shot: true },
  ], ["Вход: получить код", "Создать книгу", "Оплатить"]);
});

osmotr("Кнопки семьи: запись и правки", { role: "рассказчик", timeoutMin: 16 }, async ({ page, osm }) => {
  let n = 0;
  const f0 = await newBook(osm, page, { what: "запись" });
  const fresh = async () => (await newBook(osm, page, { what: `запись ${++n}` })).token; // после ответа вопрос другой: каждому разу своя книга
  await vse(osm, page, [
    {
      name: "Отправить рассказ",
      open: async () => { await page.goto(`/record/${await fresh()}`); const i = page.locator('input[type="file"]'); await i.waitFor({ state: "attached", timeout: 40_000 }); await i.setInputFiles(audioFile("rasskaz.wav", 8)); await page.getByRole("button", { name: "Отправить рассказ" }).waitFor(); },
      button: () => page.locator('[data-testid="record-send"], main button:has-text("Отправ")'), shot: true,
    },
    { name: "Рецепт: начать", open: async () => { await page.goto(`/record/${await fresh()}/recipe`); await idle(page); }, button: () => page.getByTestId("recipe-begin") },
    { name: "Имена: добавить", open: async () => { await page.goto(`/f/${f0.token}/names`); await idle(page); await page.locator('main input[name="name_ru"]').last().fill("Вымышлёнок"); }, button: () => page.locator('main button.self-start:not([type="submit"])').last() },
  ], ["Отправить рассказ"]);
});

osmotr("Кнопки кабинета семьи", { role: "владелец", timeoutMin: 16 }, async ({ osm }) => {
  const page = await signedIn(osm);
  const f = await newBook(osm, page, { what: "кабинет" });
  await readyStories(f, 3);
  await pay(page, f, "digital-1");
  await vse(osm, page, [
    { name: "Настройки: сохранить имя", open: async () => { await page.goto("/account/settings"); await idle(page); await page.getByTestId("settings-name-input").fill("Вымышленный Пётр"); }, button: () => page.getByTestId("settings-name-save"), shot: true },
    { name: "Настройки: напоминания", open: async () => { await page.goto("/account/settings"); await idle(page); }, button: () => page.getByTestId("account-reminders-toggle") },
    { name: "Книга: пригласить", open: async () => { await page.goto(`/account/books/${f.familyId}`); await idle(page); await page.getByTestId("invite-email").fill(osm.email(`i${Math.random().toString(36).slice(2, 6)}`)); }, button: () => page.getByTestId("invite-send"), shot: true },
    { name: "Книга: скачать всё", open: async () => { await page.goto(`/account/books/${f.familyId}`); await idle(page); }, button: () => page.getByTestId("export-request") },
  ], ["Настройки: сохранить имя"]);
});

osmotr("Кабинет центра: переходы и кнопки", { role: "руководитель центра", timeoutMin: 16 }, async ({ page, osm }) => {
  const c = await center(osm, page, "Ответ центра", { billing: "free" });
  const { page: k } = await tablet(osm, c.org);
  await ready(await bookFromTablet(k.request, "Б7 Вымышленная Вера", LATER));
  await perehod(osm, page, "Кабинет → Книги", "/center", 'a[href="/center/books"]', { shot: true });
  await perehod(osm, page, "Книги → Карточка", "/center/books", '[data-testid="books-list"] a[href*="/center/books/"]');
  const form = (id: string) => page.getByTestId(id).locator('button[type="submit"], button:not([type])').last();
  await vse(osm, page, [
    { name: "Центр: подарочная ссылка", open: async () => { await page.goto("/center/links"); await idle(page); const i = page.getByTestId("gift-form").locator("input[type=text]:visible, input[type=number]:visible"); for (let n = 0; n < (await i.count()); n++) await i.nth(n).fill((await i.nth(n).getAttribute("type")) === "number" ? "1" : "Б7 проба").catch(() => undefined); }, button: () => form("gift-form"), shot: true },
    { name: "Центр: помощь", open: async () => { await page.goto("/center/help"); await idle(page); const s = page.getByTestId("help-form"); await s.locator("textarea").first().fill("Б7 проба, отвечать не нужно"); const t = s.locator("input[type=text]:visible, input:not([type]):visible"); if (await t.count()) await t.first().fill("Б7 проба"); const o = s.locator("select:visible"); if (await o.count()) await o.first().selectOption({ index: 1 }); }, button: () => form("help-form"), shot: true },
    { name: "Центр: пригласить сотрудника", open: async () => { await page.goto("/center/settings/people"); await idle(page); await page.getByTestId("people-invite").locator('input[type="email"]').fill(osm.email(`c${Math.random().toString(36).slice(2, 6)}`)); }, button: () => form("people-invite") },
    { name: "Центр: волонтёр", open: async () => { await page.goto("/center/volunteers"); await idle(page); await page.locator("main input:visible").first().fill("Б7 Вымышленный Волонтёр"); }, button: () => page.locator('main button:has-text("Доб")').first() },
  ], ["Центр: помощь"]);
});

osmotr("Планшет: переходы и кнопки", { role: "волонтёр", timeoutMin: 14 }, async ({ page, osm }) => {
  const c = await center(osm, page, "Ответ планшета");
  const { page: k } = await tablet(osm, c.org);
  await ready(await bookFromTablet(k.request, "Б7 Вымышленная Анна", LATER));
  await perehod(osm, k, "Планшет: главный → Записать", "/kiosk", '[data-testid="kiosk-home-record"]', { shot: true });
  await perehod(osm, k, "Планшет: главный → Показ", "/kiosk", '[data-testid="kiosk-home-show"]', { shot: true });
  await perehod(osm, k, "Планшет: главный → Чтение", "/kiosk", '[data-testid="kiosk-home-read"]');
  const toScreen = async () => {
    await k.goto("/kiosk/queue");
    await k.getByTestId("kiosk-new-person").click();
    await k.getByTestId("kiosk-country-next").click();
    await k.locator('input[name="name"]').fill("Б7 Вымышленный Николай");
    await k.locator('main form button[type="submit"]').last().click();
    await k.getByTestId("start-plan-later").click();
    await k.getByTestId("start-record").getByTestId("start-yes").click();
    await k.getByTestId("start-staff").getByTestId("start-yes").click();
    await k.getByTestId("start-screen").waitFor();
  };
  await vse(osm, k, [{ name: "Планшет: завести книгу", open: toScreen, button: () => k.locator('[data-testid="start-yes"], [data-testid="start-retry"]'), shot: true }], ["Планшет: завести книгу"]);
});

osmotr("Админка: переходы и кнопки", { role: "команда", timeoutMin: 14 }, async ({ page, osm }) => {
  await adminLogin(page, "/admin");
  await perehod(osm, page, "Админка → Семьи", "/admin", 'a[href^="/admin/families"]', { shot: true });
  await vse(osm, page, [
    { name: "Админка: промокод", open: async () => { await page.goto("/admin/promo"); await idle(page); const f = page.getByTestId("promo-create"); await f.locator('input[name="title"]').fill("Б7 проба"); await f.locator('input[name="value"]').fill("5"); }, button: () => page.getByTestId("promo-create").locator('button[type="submit"]'), shot: true },
  ]);
});
