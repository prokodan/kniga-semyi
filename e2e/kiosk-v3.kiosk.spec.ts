// Д4a (флаг design_v3): киоск АКНЦ v3 — то, чего нет в e2e/kiosk-tablet.spec.ts (там при design_v3 все шаги киоска на
// четырёх планшетах: тёмный фон, кнопки ≥ 64 px, текст ≥ 22 px): архив полками с панелью «Расскажите свою историю» → «Начать
// запись», читалка, список, «Показ 2.0» на тёмном орехе; заставка простоя (?idle=) — memoroots, выход касанием (экран тот же),
// только на входе, в очереди и в архиве, при «уменьшить движение» — без анимации. Проект ipad (*.kiosk.spec.ts, WebKit),
// iPad в альбоме 1180×820. Снимки — e2e-screens/kiosk-v3/ (в ветках z5/kiosk-* — и base64 в лог).
// Флаг выключен (e2e «как в проде») — спек пропускается: вид без флага сторожат прежние спеки киоска.
import { mkdirSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { E2E_ENV } from "./support";

const ON = E2E_ENV.FLAGS_ON.split(",").includes("design_v3");
const WALNUT_DEEP = "rgb(33, 27, 24)";
const COPPER = "rgb(156, 85, 48)";

async function login(page: Page) {
  await page.goto("/kiosk");
  const pin = page.getByLabel("PIN волонтёра");
  if (await pin.isVisible().catch(() => false)) {
    await pin.fill(E2E_ENV.KIOSK_PIN);
    await page.getByRole("button", { name: "Войти" }).click();
  }
  await expect(page.getByRole("heading", { name: "Очередь дня" })).toBeVisible();
}

/** Нарушения правила киоска на экране: прокрутка вбок, кнопки ниже 64 px, текст мельче 22 px. Пусто — ок. */
async function audit(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const out: string[] = [];
    const W = window.innerWidth;
    const sw = Math.max(document.documentElement.scrollWidth, document.body.scrollWidth);
    if (sw > W + 0.5) out.push(`прокрутка вбок: ${sw} > ${W}`);
    // книга (обложки, страницы) — кегль от размера книги; QR — картинка; декор — aria-hidden
    const skip = (el: Element) =>
      Boolean(el.closest('[aria-hidden="true"], [data-cover], [data-page], [data-pages], [data-reader-book], [data-book], svg, [data-testid="kiosk-family-qr"], nextjs-portal'));
    const shown = (el: Element) => {
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      return r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && cs.display !== "none" && Number(cs.opacity) > 0;
    };
    const label = (el: Element) => `«${((el as HTMLElement).innerText || el.getAttribute("aria-label") || el.tagName).replace(/\s+/g, " ").trim().slice(0, 30)}»`;
    for (const el of document.querySelectorAll<HTMLElement>('button, a[href], [role="button"], input:not([type="hidden"]):not([type="file"]):not([type="checkbox"]):not([type="radio"])')) {
      if (!shown(el) || skip(el)) continue;
      // ссылка в строке текста — не кнопка
      if (el.tagName === "A" && !el.className.toString().includes("rounded-button") && !el.closest("nav")) continue;
      const h = el.getBoundingClientRect().height;
      if (h < 63.5) out.push(`ниже 64 px: ${label(el)} — ${Math.round(h)} px`);
    }
    for (const el of document.querySelectorAll<HTMLElement>("body *")) {
      if (!shown(el) || skip(el)) continue;
      if (![...el.childNodes].some((n) => n.nodeType === 3 && (n.textContent ?? "").trim().length > 0)) continue;
      const px = parseFloat(getComputedStyle(el).fontSize);
      if (px < 21.5) out.push(`текст ${px} px: ${label(el)}`);
    }
    return out;
  });
}

// Остальные экраны киоска (вход, очередь, новый старейшина, согласие, вопрос, запись, «Спасибо», «▶ Показ») на четырёх
// планшетах проверяет e2e/kiosk-tablet.spec.ts — при design_v3 там же текст ≥ 22 px и тёмный фон. Здесь — то, чего там нет:
// архив полками с панелью, читалка, «Показ 2.0» и заставка простоя (iPad в альбоме).
test.describe("киоск v3: архив, читалка, «Показ 2.0»", () => {
  test.use({ viewport: { width: 1180, height: 820 }, hasTouch: true, reducedMotion: "reduce" });
  test.beforeEach(() => test.skip(!ON, "design_v3 выключен"));

  let n = 0;
  async function screen(page: Page, name: string) {
    await page.waitForLoadState("networkidle").catch(() => undefined);
    await page.waitForTimeout(200);
    n += 1;
    mkdirSync("e2e-screens/kiosk-v3", { recursive: true });
    await page.screenshot({ path: `e2e-screens/kiosk-v3/${String(n).padStart(2, "0")}-${name}.jpg`, type: "jpeg", quality: 50 });
    const issues = await audit(page);
    console.log(`KIOSK-V3 · ${name}: ${issues.length ? `${issues.length} нарушений` : "ок"}${issues.map((i) => `\n    - ${i}`).join("")}`);
    expect.soft(issues, name).toEqual([]);
  }

  test("полки с панелью «Расскажите свою историю» → читалка → список → «Показ 2.0»", async ({ page }) => {
    test.setTimeout(120_000);
    await login(page);
    await expect(page.locator("[data-kiosk-v3]")).toHaveCSS("background-color", WALNUT_DEEP);
    await expect(page.locator('[data-kiosk-brand] img[alt="memoroots"]')).toBeVisible();
    await expect(page.getByRole("link", { name: "+ Новый старейшина" })).toHaveCSS("background-color", COPPER);

    await page.getByRole("link", { name: "Архив", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Архив", exact: true })).toHaveCSS("font-family", /Cormorant/);
    await expect(page.locator("[data-archive2]")).toHaveAttribute("data-ready", "1");
    await expect(page.getByText("Истории нашей общины")).toBeVisible();
    // голос в архиве не играет — и не обещаем
    await expect(page.locator("main")).not.toContainText(/заговорит|голосом рассказчика/);
    const start = page.getByTestId("kiosk-story-start");
    await expect(start).toHaveAttribute("href", "/kiosk/new");
    await expect(start).toHaveText("Начать запись");
    // панель справа от полок: полки до неё не доходят
    const panel = (await page.getByRole("complementary", { name: "Расскажите свою историю" }).boundingBox())!;
    for (const b of await page.getByTestId("kiosk-shelf-book").all()) {
      const box = (await b.boundingBox())!;
      expect(box.x + box.width).toBeLessThanOrEqual(panel.x + 1);
    }
    // прежние кнопки архива — на месте и в прежнем порядке (по строкам: сверху вниз, слева направо)
    const names = ["▶ Показ", "📖 Показ 2.0", "Списком"];
    const at: number[] = [];
    for (const name of names) {
      const l = page.getByRole("link", { name, exact: true });
      await expect(l).toBeVisible();
      const b = (await l.boundingBox())!;
      at.push(Math.round(b.y) * 10_000 + b.x);
    }
    expect([...at].sort((a, b) => a - b)).toEqual(at);
    await screen(page, "archive");

    await page.goto("/kiosk/archive?tempo=0.1");
    await page.getByTestId("kiosk-shelf-book").first().click();
    await expect(page.locator("[data-reader]")).toHaveAttribute("data-phase", "read", { timeout: 15_000 });
    await expect(page.locator("[data-reader] > div").first()).toHaveCSS("background-color", WALNUT_DEEP);
    await screen(page, "reader");
    await page.getByRole("button", { name: /Назад к полкам/ }).click();
    await expect(page.locator("[data-reader]")).toHaveCount(0, { timeout: 15_000 });

    await page.goto("/kiosk/archive?classic=1");
    await expect(page.getByRole("link", { name: "Полками" })).toBeVisible();
    await screen(page, "archive-list");

    await page.goto("/kiosk/archive/show2?tempo=0.1");
    await expect(page.locator("[data-show2]")).toHaveCSS("background-color", WALNUT_DEEP);
    await expect(page.locator("[data-show2]")).toHaveAttribute("data-phase", "read", { timeout: 30_000 });
    await screen(page, "show2");
    await page.getByRole("button", { name: "✕ Выйти" }).click();
    await page.waitForURL(/\/kiosk\/archive$/);
  });
});

test.describe("заставка простоя v3", () => {
  test.use({ viewport: { width: 1180, height: 820 }, hasTouch: true });
  test.beforeEach(() => test.skip(!ON, "design_v3 выключен"));

  test("memoroots на тёмном, медленная анимация; касание — заставка уходит, экран тот же", async ({ page }) => {
    await login(page);
    await page.goto("/kiosk/queue?idle=2");
    const idle = page.getByTestId("kiosk-idle");
    await expect(idle).toBeVisible({ timeout: 10_000 });
    await expect(idle).toHaveCSS("background-color", WALNUT_DEEP);
    await expect(idle.locator('img[alt="memoroots"]')).toBeVisible();
    // движение — только transform (без «уменьшить движение» — идёт)
    await expect(idle.locator("[data-idle-float]")).not.toHaveCSS("animation-name", "none");
    mkdirSync("e2e-screens/kiosk-v3/idle", { recursive: true });
    await page.screenshot({ path: "e2e-screens/kiosk-v3/idle/01-idle.jpg", type: "jpeg", quality: 55 });
    await idle.click();
    await expect(idle).toHaveCount(0);
    await expect(page.getByRole("heading", { name: "Очередь дня" })).toBeVisible();
    expect(new URL(page.url()).pathname).toBe("/kiosk/queue");
  });

  // #1699: клавиша в тот же миг, как заставка появилась. Наблюдатель за DOM срабатывает сразу после отрисовки — раньше эффектов
  // React, поэтому слушатель, повешенный после показа, её не слышал: на медленном раннере так падал соседний тест.
  test("клавиша в самый миг появления заставки не теряется", async ({ page }) => {
    await login(page);
    await page.goto("/kiosk/archive?idle=3");
    await page.evaluate(() => {
      const w = window as unknown as { __idlePressed?: number };
      const seen = new MutationObserver(() => {
        if (!document.querySelector('[data-testid="kiosk-idle"]')) return;
        seen.disconnect();
        w.__idlePressed = 1;
        document.body.dispatchEvent(new KeyboardEvent("keydown", { key: " ", code: "Space", bubbles: true }));
      });
      seen.observe(document.body, { childList: true, subtree: true });
    });
    await page.waitForFunction(() => (window as unknown as { __idlePressed?: number }).__idlePressed === 1);
    await expect(page.getByTestId("kiosk-idle")).toHaveCount(0, { timeout: 2_000 });
  });

  test("в архиве — есть; на карточке старейшины и в «Показе 2.0» — нет", async ({ page }) => {
    await login(page);
    await page.goto("/kiosk/archive?idle=1");
    await expect(page.getByTestId("kiosk-idle")).toBeVisible({ timeout: 10_000 });
    await page.keyboard.press("Space");
    await expect(page.getByTestId("kiosk-idle")).toHaveCount(0);
    await page.goto("/kiosk/new?country=KZ&idle=1");
    await page.waitForTimeout(2500);
    await expect(page.getByTestId("kiosk-idle")).toHaveCount(0);
    await page.goto("/kiosk/archive/show2?idle=1&tempo=0.1");
    await page.waitForTimeout(2500);
    await expect(page.getByTestId("kiosk-idle")).toHaveCount(0);
  });

  test.describe("«уменьшить движение»", () => {
    test.use({ reducedMotion: "reduce" });
    test("заставка без анимации", async ({ page }) => {
      await login(page);
      await page.goto("/kiosk/queue?idle=1");
      const idle = page.getByTestId("kiosk-idle");
      await expect(idle).toBeVisible({ timeout: 10_000 });
      await expect(idle.locator("[data-idle-float]")).toHaveCSS("animation-name", "none");
    });
  });
});
