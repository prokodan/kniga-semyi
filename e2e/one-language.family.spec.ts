// П3 № 6: браузер качает словарь только того языка, на котором страница; смена языка на лету докачивает новый и не
// перезагружает страницу.
import { expect, test, type Page } from "@playwright/test";
import { dictOf } from "../lib/i18n/dicts";
import { LOCALES, type Locale } from "../lib/i18n/locales";
import { openSiteMenu, startFormReady } from "./support";

/** Длинная строка каждого языка из раздела главной — примета его словаря в файле JS. */
const mark = (l: Locale) => dictOf(l)!["meta.description"]!;

/** Языки словарей в скачанных файлах JS и жалобы загрузчика в консоль. */
function watch(page: Page) {
  const seen = new Set<Locale>();
  const complaints: string[] = [];
  const reading: Promise<void>[] = [];
  const files = new Set<string>();
  page.on("response", (r) => {
    if (!/\/_next\/static\/.*\.js/.test(r.url())) return;
    reading.push(
      r.text().then(
        (js) => {
          for (const l of LOCALES) if (js.includes(mark(l))) {
            seen.add(l);
            files.add(r.url());
          }
        },
        () => {}, // страница ушла раньше, чем файл дочитан
      ),
    );
  });
  page.on("console", (m) => {
    if (m.text().includes("[i18n]")) complaints.push(m.text());
  });
  return { complaints, files, langs: async () => (await Promise.all(reading), [...seen].sort()) };
}

/** Сколько раз файл пришёл по сети (из кэша — transferSize 0): ссылка preload и сам загрузчик не должны качать словарь дважды. */
const downloads = (page: Page, urls: string[]) =>
  page.evaluate(
    (all) => (performance.getEntriesByType("resource") as PerformanceResourceTiming[]).filter((e) => all.includes(e.name) && e.transferSize > 0).length,
    urls,
  );

test("каждый из шести языков: страница на своём языке, а из словарей скачан только свой", async ({ browser, baseURL }) => {
  for (const l of LOCALES) {
    const ctx = await browser.newContext();
    await ctx.addCookies([{ name: "ui_locale", value: l, url: baseURL! }]);
    const page = await ctx.newPage();
    const js = watch(page);
    await page.goto("/start?country=KZ"); // страна известна — сразу форма, без шага страны
    await expect(page.locator("html")).toHaveAttribute("lang", l);
    await expect(page.getByRole("heading", { name: dictOf(l)!["start.title"]! })).toBeVisible();
    await expect.poll(js.langs, { message: l }).toEqual([l]);
    await startFormReady(page); // форма ожила — словарь уже подключён загрузчиком
    expect(js.files.size, l).toBe(1);
    expect(await downloads(page, [...js.files]), `${l}: словарь скачан один раз`).toBe(1);
    expect(js.complaints, l).toEqual([]);
    await ctx.close();
  }
});

test("смена языка на лету докачивает один словарь и не перезагружает страницу", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  const js = watch(page);
  await page.goto("/");
  await expect.poll(js.langs).toEqual(["ru"]);
  await page.evaluate(() => ((window as unknown as { __noReload: number }).__noReload = 1));
  await openMenuAndPick(page, "kk");
  await expect(page.locator("html")).toHaveAttribute("lang", "kk");
  await expect.poll(js.langs).toEqual(["kk", "ru"]);
  expect(await page.evaluate(() => (window as unknown as { __noReload?: number }).__noReload)).toBe(1);
  expect(js.complaints).toEqual([]);
});

async function openMenuAndPick(page: Page, l: Locale) {
  await openSiteMenu(page);
  await page.getByTestId("locale-switcher").filter({ visible: true }).click();
  await page.locator('[data-testid="sheet-site-lang"][data-open="true"]').getByTestId(`sheet-site-lang-list-${l}`).click();
}
