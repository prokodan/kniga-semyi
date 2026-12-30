// Д2a (#1196, #1197, флаг design_v3; обычный e2e — все флаги): главная v3 на 390 / 768 / 1440 — ничего не шире экрана,
// текст на телефоне ≥ 17 px (кроме надзаголовков 13 px — так в спецификации §2, §4), кнопки ≥ 48 px,
// «Языки» (Ф4) — языки, где включены рассказ и книга, на телефоне видны все сразу; цена — одна строка из каталога со ссылкой на /pricing, при prefers-reduced-motion
// ничего не движется. Снимки — e2e-screens/site/home-v3-<проект>-<ширина>.jpg (артефакт CI).
import { expect, test, type Page } from "@playwright/test";
import { homeLangs } from "../components/site/v3/home-v3";
import { E2E_FLAGS_ON } from "./env";
import { headerStart } from "./support";

const WIDTHS = [390, 768, 1440] as const;

async function layout(page: Page) {
  return page.evaluate(() => {
    const over = document.documentElement.scrollWidth - document.documentElement.clientWidth;
    // закрытое меню шапки не показано, но прямоугольники у его ссылок есть — открытое проверяет site-header.family.spec.ts
    const inClosedMenu = (e: Element) => e.closest("[data-testid=site-menu]:not([open]) > :not(summary)") !== null;
    // что вылезает за край (кроме декоративного — aria-hidden)
    const wide = [...document.querySelectorAll<HTMLElement>("[data-testid=home-v3] *")]
      .filter((e) => !e.closest("[aria-hidden=true]") && !inClosedMenu(e))
      .filter((e) => {
        const r = e.getBoundingClientRect();
        return r.width > 0 && (r.right > window.innerWidth + 1 || r.left < -1);
      })
      .slice(0, 5)
      .map((e) => `${e.tagName.toLowerCase()} «${(e.textContent ?? "").trim().slice(0, 30)}»`);
    // текст меньше 17 px (надзаголовки — прописные: мелкие по спецификации)
    const small = [...document.querySelectorAll<HTMLElement>("main p, main li, main h3, main summary, main a, main span, main blockquote")]
      .filter((e) => !e.closest("[aria-hidden=true]"))
      .filter((e) => [...e.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && (n.textContent ?? "").trim()))
      .map((e) => ({ e, cs: getComputedStyle(e) }))
      .filter(({ cs }) => parseFloat(cs.fontSize) < 16.5 && cs.textTransform !== "uppercase")
      .map(({ e, cs }) => `${cs.fontSize} «${(e.textContent ?? "").trim().slice(0, 30)}»`);
    // кнопки и ссылки-кнопки ≥ 48 px (ссылки в тексте ответов не в счёт)
    const low = [...document.querySelectorAll<HTMLElement>("[data-testid=home-v3] a, [data-testid=home-v3] summary, [data-testid=home-v3] select")]
      .filter((e) => e.getBoundingClientRect().height > 0 && !inClosedMenu(e))
      .filter((e) => e.getBoundingClientRect().height < 47.5)
      .map((e) => `${Math.round(e.getBoundingClientRect().height)} «${(e.textContent ?? "").trim().slice(0, 30)}»`);
    return { over, wide, small, low };
  });
}

for (const width of WIDTHS) {
  test(`главная v3 @${width}: не шире экрана, текст ≥ 17 px на телефоне, кнопки ≥ 48 px`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await expect(page.getByTestId("home-v3")).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    const r = await layout(page);
    expect(r.over, "горизонтальная прокрутка").toBeLessThanOrEqual(0);
    expect(r.wide, "шире экрана").toEqual([]);
    if (width === 390) expect(r.small, "текст меньше 17 px").toEqual([]);
    expect(r.low, "ниже 48 px").toEqual([]);
    await page.screenshot({ path: `e2e-screens/site/home-v3-${test.info().project.name}-${width}.jpg`, type: "jpeg", quality: 60, fullPage: true });
  });
}

test("главная v3: разделы, цена — одна строка из каталога", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-design", "v3");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("передают дальше");
  for (const id of ["how", "langs"]) await expect(page.locator(`section#${id}`)).toBeVisible();

  // цена: одна строка «Первая глава — бесплатно, книга от … ₸» и ссылка на /pricing
  const price = page.getByTestId("home-v3-price");
  await expect(price).toHaveText(/^Первая глава — бесплатно(, книга от [\d\s ]+₸)?$/);
  // цифра цены на главной — одна (только в этой строке)
  expect(await page.locator("main").evaluate((m) => (m.textContent ?? "").split("₸").length - 1)).toBeLessThanOrEqual(1);
  await expect(page.getByRole("link", { name: "Смотреть цены" })).toHaveAttribute("href", "/pricing");

  // прежние кнопки и ссылки на месте (полная сверка — e2e/ui-inventory)
  await expect(page.getByRole("link", { name: "Создать книгу семьи" })).toHaveAttribute("href", "/start");
  await expect(page.getByRole("link", { name: "Начать книгу" })).toHaveAttribute("href", "/start");
  await expect(await headerStart(page)).toHaveAttribute("href", "/start");
  await expect(page.getByRole("link", { name: "Книга семьи", exact: true })).toHaveAttribute("href", "/");

  // вопросы — как раньше: раскрываются без JS, и JSON-LD для поиска на месте
  await page.getByText("Нужно ли регистрироваться?").click();
  await expect(page.getByText("Вы создаёте книгу, и в конце получаете ссылку")).toBeVisible();
  await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(1);
});

test("главная v3 (Ф4): «Языки» — шесть названий с «включён» и четыре карточки; на 360 и 390 все видны сразу, без прокрутки внутри блока", async ({ page }) => {
  const langs = homeLangs((f) => E2E_FLAGS_ON.split(",").includes(f));
  expect(langs).toHaveLength(6);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByTestId("home-v3")).toBeVisible();
  const block = page.locator("section#langs");
  await expect(block.getByRole("heading")).toHaveText(["Языки", "Обращения к родным", "Традиции в вопросах", "Слова нашей семьи", "Обратный перевод"]);
  await expect(block.locator("[data-lang]")).toHaveText(langs.map((l) => `${l.name} включён`));

  for (const [width, height] of [[360, 640], [390, 664], [1440, 900]] as const) {
    await page.setViewportSize({ width, height });
    await page.evaluate(() => document.fonts.ready);
    await block.evaluate((el) => window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY, behavior: "instant" }));
    for (const l of langs) await expect(block.locator(`[data-lang="${l.code}"]`), `${l.name} @${width}`).toBeInViewport({ ratio: 1 });
    // внутри блока ничего не прокручивается и не обрезано
    const inner = await block.evaluate((el) =>
      [el, ...el.querySelectorAll<HTMLElement>("ul, li")].filter((e) => e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1).map((e) => e.outerHTML.slice(0, 80)),
    );
    expect(inner, `@${width}`).toEqual([]);
    await page.screenshot({ path: `e2e-screens/site/home-langs-${test.info().project.name}-${width}.png` });
  }
});

test("главная v3: при prefers-reduced-motion ничего не движется, без него — волна и цикл идут", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 664 }); // окно iPhone 13: на экране выше оба раздела видны сразу и сцена идёт с начала
  await page.goto("/");
  await expect(page.getByTestId("home-v3")).toBeVisible();
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);

  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect.poll(() => page.evaluate(() => document.getAnimations().length)).toBeGreaterThan(10);

  // #2010: чего не видно, то стоит; доехали до раздела — сцена пошла, а волна первого экрана остановилась
  const states = (name: string) => page.evaluate((n) => [...new Set(document.getAnimations().filter((a) => (a as CSSAnimation).animationName?.includes(n)).map((a) => a.playState))], name);
  await expect.poll(() => states("scene1")).toEqual(["paused"]);
  await expect.poll(() => states("quote")).toEqual(["running"]);
  await page.locator("#how").evaluate((el) => window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + 80, behavior: "instant" }));
  await expect.poll(() => states("scene1")).toEqual(["running"]);
  await expect.poll(() => states("quote")).toEqual(["paused"]);
});
