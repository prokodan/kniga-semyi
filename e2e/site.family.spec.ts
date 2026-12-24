// S2е (флаг landing_v3, в e2e включён): сайт — главная, цены, центры, контакты, оферта и возврат (черновики), robots и sitemap.
// Проверяем: нет горизонтальной прокрутки на телефоне, кнопки ≥ 48 px, «Создать книгу» → /start, «Войти» → /login (accounts_v1 включён),
// нет корейской привязки в главном сообщении, цены читаются из каталога, юридические страницы помечены «ждёт юриста» и не индексируются.
import { expect, test, type Page } from "@playwright/test";
import { CENTERS_ON } from "./centers-support";
import { openSiteMenu } from "./support";

async function noHScroll(page: Page) {
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(over).toBeLessThanOrEqual(1);
}

async function tapTargetsOk(page: Page) {
  const small = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>("a.button, header a, footer a, main a[class*='min-h'], summary")]
      .map((el) => ({ t: el.textContent?.trim().slice(0, 30), h: el.getBoundingClientRect().height }))
      .filter((x) => x.h > 0 && x.h < 47.5),
  );
  expect(small).toEqual([]);
}

test("главная: что это, три шага, цены, вопросы; кнопки ведут на /start и /login", async ({ page }) => {
  await page.goto("/");
  // Д2a: с design_v3 (обычный e2e — все флаги) — главная v3, свои заголовки; кнопки и ссылки те же (e2e/home-v3.family.spec.ts)
  const v3 = (await page.locator("html").getAttribute("data-design")) === "v3";
  if (v3) {
    await expect(page.getByRole("heading", { level: 1, name: /Голос старших/ })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Из голоса — в главу, из главы — в книгу" })).toBeVisible();
  } else {
    await expect(page.getByRole("heading", { level: 1, name: "Книга семьи" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Как это работает" })).toBeVisible();
  }
  await expect(page.getByRole("link", { name: "Создать книгу семьи" })).toHaveAttribute("href", "/start");
  await openSiteMenu(page); // design_v3 на телефоне: «Создать книгу» и «Войти» — в меню
  await expect(page.getByRole("banner").getByRole("link", { name: "Создать книгу" })).toHaveAttribute("href", "/start");
  await expect(page.getByRole("banner").getByRole("link", { name: "Войти" })).toHaveAttribute("href", "/login");
  // Ц3 (centers_v1): у блока центров свой вход — в кабинет центра, а не в книги семьи
  if (CENTERS_ON) await expect(page.getByTestId("home-v3-centers").getByRole("link", { name: "Войти" })).toHaveAttribute("href", "/center");
  await expect(page.getByText(/корейск|우리/)).toHaveCount(0);
  if (!v3) await expect(page.getByText("корё-сарам")).toBeVisible();
  await expect(page.getByRole("link", { name: "Смотреть цены" })).toHaveAttribute("href", "/pricing");
  // вопрос раскрывается без JS-обработчиков (details)
  await page.getByText("Нужно ли регистрироваться?").click();
  await expect(page.getByText("Вы создаёте книгу, и в конце получаете ссылку")).toBeVisible();
  await noHScroll(page);
  await tapTargetsOk(page);
  await page.screenshot({ path: `e2e-screens/site/${test.info().project.name}-home.jpg`, type: "jpeg", quality: 60, fullPage: true });
});

test("главная: голос по QR — ссылка на публичную страницу /listen без токена семьи (если задан пример)", async ({ page }) => {
  await page.goto("/");
  const demo = page.getByTestId("demo-listen");
  if ((await demo.count()) === 0) {
    await expect(page.getByText("Пример голоса из демо-книги скоро появится здесь.")).toBeVisible();
    return;
  }
  const href = await demo.getAttribute("href");
  expect(href).toMatch(/^\/listen\/[0-9a-f-]{36}\?s=[\w-]+$/);
});

test("вход от АКНЦ (?pack=koryo) остаётся прежним первым экраном", async ({ page }) => {
  await page.goto("/?pack=koryo");
  await expect(page.getByText("우리 이야기")).toBeVisible();
  await expect(page.getByRole("link", { name: "Создать книгу семьи" })).toHaveAttribute("href", "/start?pack=koryo");
  await expect(page.getByRole("heading", { name: "Как это работает" })).toHaveCount(0);
});

// Д2б (флаг design_v3, в этом прогоне включён): /pricing в дизайне v3. «Скоро» на странице v3 нет (макет).
test("цены v3: тарифы из каталога, кнопки выбора ведут на /start; 390 / 768 / 1440 — без прокрутки вбок, цены в одну строку", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/pricing");
  await expect(page.getByRole("heading", { level: 1, name: "Платите один раз — книга остаётся навсегда" })).toBeVisible();
  for (const id of ["digital-1", "digital-2", "digital-3", "print-1", "print-2"]) {
    await expect(page.locator(`[data-offer="${id}"]`)).toBeVisible();
  }
  for (const name of ["Короткая", "Стандарт", "Полная"]) {
    await expect(page.getByRole("link", { name: `Выбрать «${name}»` })).toHaveAttribute("href", "/start");
  }
  await expect(page.getByRole("link", { name: "Создать книгу семьи" })).toHaveAttribute("href", "/start");
  await page.getByText("Что бесплатно?").click();
  await expect(page.getByText("Глава «Корни» целиком")).toBeVisible();

  for (const width of [390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await noHScroll(page);
    await tapTargetsOk(page);
    const wrapped = await page.getByTestId("pricing-price").evaluateAll((els) =>
      els
        .filter((el) => {
          const range = document.createRange();
          range.selectNodeContents(el);
          return new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size > 1;
        })
        .map((el) => el.textContent),
    );
    expect(wrapped, `${width}: цены перенеслись`).toEqual([]);
    await page.screenshot({ path: `e2e-screens/site/${test.info().project.name}-pricing-${width}.jpg`, type: "jpeg", quality: 60, fullPage: true });
  }
});

// Д2c (флаг design_v3, в обычном e2e включён): новая /centers. Прежняя страница (без флага) — components/site/centers/centers.test.ts.
test("центры (design_v3): разделы, призыв, без цен центров; 390 / 768 / 1440", async ({ page }) => {
  await page.goto("/centers");
  await expect(page.getByRole("heading", { level: 1, name: "Живой архив голосов вашей общины" })).toBeVisible();
  for (const h of ["Что получает центр", "Кабинет центра", CENTERS_ON ? "Ссылка для семей" : "Ссылка и код для семей", "Киоск-полка", "Архив только с согласия", "Запуск за три шага"]) {
    await expect(page.getByRole("heading", { name: h })).toBeVisible();
  }
  // Ц3 (centers_v1): «цен на публичных страницах нет» — ни суммы, ни процента; вместо них «Подключить центр» и «Войти»
  if (CENTERS_ON) {
    await expect(page.getByText(/\d\s*%/)).toHaveCount(0);
    await expect(page.getByTestId("centers-connect").getByRole("link", { name: "Подключить центр" })).toHaveAttribute("href", "/centers/start");
    await expect(page.getByTestId("centers-connect").getByRole("link", { name: "Войти" })).toHaveAttribute("href", "/center");
  } else await expect(page.getByText(/скидка 15\s%/)).toBeVisible();
  await expect(page.getByText(/27\s?900/)).toHaveCount(0);
  await expect(page.getByRole("link", { name: "help@memoroots.com" })).toHaveAttribute("href", "mailto:help@memoroots.com");
  await expect(page.getByRole("link", { name: "Связаться с нами" })).toHaveAttribute("href", "/contacts");
  await expect(page.getByRole("link", { name: "Обсудить подключение" })).toHaveAttribute("href", "#contact");
  // без анимаций: блоки видны сразу (и на снимке всей страницы), книги на полке стоят
  await page.emulateMedia({ reducedMotion: "reduce" });
  const animated = await page.getByTestId("centers-v3").evaluate((root) =>
    [...root.querySelectorAll("*")].filter((el) => getComputedStyle(el).animationName !== "none" && el.tagName !== "MAIN").length,
  );
  expect(animated).toBe(0);
  for (const width of [390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await noHScroll(page);
    await tapTargetsOk(page);
    await page.screenshot({ path: `e2e-screens/site/${test.info().project.name}-centers-${width}.jpg`, type: "jpeg", quality: 60, fullPage: true });
  }
});

test("контакты: почта поддержки и реквизиты — пометка «ждут»", async ({ page }) => {
  await page.goto("/contacts");
  await expect(page.getByRole("link", { name: "help@memoroots.com" })).toHaveAttribute("href", "mailto:help@memoroots.com");
  await expect(page.locator("[data-placeholder='operator']")).toContainText("ОПЕРАТОР");
  await noHScroll(page);
});

test("оферта и возврат — черновики: пометка «ждёт юриста», noindex, ссылки из подвала", async ({ page }) => {
  for (const [path, h] of [
    ["/legal/offer", "Публичная оферта"],
    ["/legal/refund", "Условия возврата"],
  ] as const) {
    await page.goto(path);
    await expect(page.getByTestId("legal-draft")).toContainText("ждёт юриста");
    await expect(page.getByRole("heading", { name: h })).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    await noHScroll(page);
  }
  await page.goto("/");
  await expect(page.getByRole("contentinfo").getByRole("link", { name: "Политика конфиденциальности" })).toHaveAttribute("href", "/legal/privacy");
});

test("robots.txt и sitemap.xml", async ({ request }) => {
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Disallow: /f/");
  expect(robots).toContain("Disallow: /login");
  expect(robots).toMatch(/Sitemap: .*\/sitemap\.xml/);
  const map = await (await request.get("/sitemap.xml")).text();
  for (const p of ["/pricing", "/centers", "/contacts"]) expect(map).toContain(p);
  expect(map).not.toContain("/legal/");
});

test("метаданные: canonical и Open Graph на главной и на ценах", async ({ page }) => {
  for (const [path, canon] of [
    ["/", "/"],
    ["/pricing", "/pricing"],
  ] as const) {
    await page.goto(path);
    const href = await page.locator('link[rel="canonical"]').getAttribute("href");
    expect(new URL(href!).pathname).toBe(canon);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /og-kniga-semyi\.png$/);
    await expect(page.locator('meta[property="og:site_name"]')).toHaveAttribute("content", "Книга семьи");
  }
});
