// Д3c (флаг design_v3 — в обычном e2e включены все флаги): оплата, «Тариф и покупки», допы и /listen в v3 — на 390 / 768 /
// 1440 (проект iphone — WebKit, iPhone Safari). Кнопки ≥ 48 px, кнопка голоса ≥ 72 px, без прокрутки вбок, текст на телефоне
// ≥ 17 px. Сами действия (оплата, зачёт, коды, сказка, запись) проверяют прежние спеки и опись e2e/ui-inventory — здесь только
// смотрим, ничего не покупая: семья фикстуры общая. Для /listen — своя книга с записью (у демо-историй голоса нет). Снимки — e2e-screens/checkout-v3/ (артефакт CI kiosk-screens).
import { expect, test, type Page } from "@playwright/test";
import { FIXTURE_FAMILY } from "@/fixtures/sample/family";
import { agreeConsent, audioFile, firstStoryLink, reloadUntil, SAVED_ANY, SAVED_WAIT, skipWelcome, startFormReady } from "./support";

const T = FIXTURE_FAMILY.access_token;
const WIDTHS = [
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1440, height: 900 },
] as const;
const DEEP = "rgb(33, 27, 24)";
const COPPER = "rgb(156, 85, 48)";
const DIR = "e2e-screens/checkout-v3";

async function shot(page: Page, name: string) {
  const w = page.viewportSize()?.width ?? 0;
  await page.screenshot({ path: `${DIR}/${test.info().project.name}-${w}-${name}.jpg`, type: "jpeg", quality: 60, fullPage: true });
}

/** Кнопки и ссылки экрана не ниже 48 px, прокрутки вбок нет, основной текст на телефоне не меньше 17 px. */
async function fits(page: Page, where: string) {
  const m = await page.evaluate(() => {
    const main = document.querySelector("main")!;
    const low = [...document.querySelectorAll<HTMLElement>("main button, main a, [data-testid=family-v3-hero] a")]
      .filter((e) => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== "hidden")
      .map((e) => ({ what: e.dataset.testid || (e.getAttribute("aria-label") ?? e.textContent ?? "").trim().slice(0, 30), h: e.getBoundingClientRect().height }))
      .filter((x) => x.h < 47.5);
    return { low, font: parseFloat(getComputedStyle(main).fontSize), overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth };
  });
  expect(m.low, `${where}: ниже 48 px`).toEqual([]);
  expect(m.overflow, `${where}: прокрутка вбок`).toBeLessThanOrEqual(0);
  if ((page.viewportSize()?.width ?? 0) <= 430) expect(m.font, `${where}: текст на телефоне`).toBeGreaterThanOrEqual(17);
}

test("покупки v3: выбор книги, «Тариф и покупки», допы — 390 / 768 / 1440", async ({ page }) => {
  await page.goto(`/checkout/${T}`);
  test.skip((await page.locator("html").getAttribute("data-design")) !== "v3", "design_v3 выключен — экраны прежние");
  for (const size of WIDTHS) {
    await page.setViewportSize(size);
    for (const [name, path] of [
      ["checkout", `/checkout/${T}`],
      ["plan", `/checkout/${T}/plan`],
      ["extras", `/extras/${T}`],
    ] as const) {
      await page.goto(path);
      await expect(page.getByTestId("family-v3")).toBeVisible();
      await expect(page.getByTestId("family-v3-hero")).toHaveCSS("background-color", DEEP);
      await expect(page.getByTestId("site-header-v3")).toHaveAttribute("data-variant", "family");
      expect(await page.locator("h1").evaluate((h) => getComputedStyle(h).fontFamily)).toContain("Cormorant v3");
      if (name === "checkout") await expect(page.getByTestId("checkout-pay")).toHaveCSS("background-color", COPPER);
      await fits(page, `${name} ${size.width}`);
      await shot(page, name);
    }
  }
});

test("/listen v3: тёмный экран, кнопка голоса ≥ 72 px, без шрифта интерфейса — 390 / 768 / 1440", async ({ page }) => {
  test.setTimeout(3 * 60_000);
  await page.goto("/start?country=KZ");
  test.skip((await page.locator("html").getAttribute("data-design")) !== "v3", "design_v3 выключен — страница прежняя");
  await startFormReady(page);
  await page.getByLabel("Имя, как зовут в семье").fill("Бабушка Вера");
  await page.getByLabel("Как назовём книгу?").fill(`Книга семьи v3 ${test.info().project.name} ${Date.now().toString(36)}`);
  await agreeConsent(page);
  await page.getByRole("button", { name: "Создать книгу" }).click();
  await expect(page.getByRole("heading", { name: "Книга создана ✓" })).toBeVisible();
  const token = new URL(page.url()).pathname.split("/").pop()!;

  await skipWelcome(page, token);
  await page.goto(`/record/${token}`);
  await page.locator('input[type="file"]').setInputFiles(audioFile("golos.wav", 8));
  await page.getByRole("button", { name: "Отправить рассказ" }).click();
  await expect(page.getByText(SAVED_ANY)).toBeVisible(SAVED_WAIT);

  await page.goto(`/f/${token}/chapter/roots`);
  const story = firstStoryLink(page);
  await reloadUntil(page, () => expect(story).toContainText("читать →", { timeout: 2000 }));
  await story.click();
  const href = (await page.getByRole("link", { name: "Открыть страницу голоса" }).getAttribute("href"))!;

  const fonts: string[] = [];
  page.on("request", (r) => {
    if (r.url().endsWith(".woff2")) fonts.push(new URL(r.url()).pathname);
  });
  for (const size of WIDTHS) {
    await page.setViewportSize(size);
    await page.goto(href);
    await expect(page.getByTestId("listen-v3")).toHaveCSS("background-color", DEEP);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.locator("audio")).toHaveCount(1);
    const play = page.getByRole("button", { name: "Слушать голос" });
    await expect(play).toHaveCSS("background-color", COPPER);
    const box = (await play.boundingBox())!;
    expect(Math.min(box.width, box.height), "кнопка голоса").toBeGreaterThanOrEqual(72);
    // скрипты ожили — запасных ссылок нет
    await expect(page.getByTestId("listen-direct")).toHaveCount(0);
    await fits(page, `listen ${size.width}`);
    await shot(page, "listen");
  }
  expect(fonts.filter((f) => f.includes("Inter")), "Inter на странице голоса не скачивается").toEqual([]);
});
