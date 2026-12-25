// Д3a (флаг design_v3 — в обычном e2e включены все флаги): экран записи v3 (макет docs/design/v3/source/Product.html, левый
// телефон). Тёмный экран, шапка семьи, прогресс по вопросам темы, крупный вопрос (Cormorant 700, ≥ 34 px на телефоне), большая
// круглая медная кнопка записи (≥ 96 px) внизу — в зоне большого пальца, пульс и волна во время записи, при «уменьшить
// движение» — без них. Для пожилых: текст ≥ 18 px, кнопки ≥ 56 px, контраст текста ≥ 4,5:1. Ширины 390 / 768; проект iphone —
// WebKit (iPhone Safari), pixel — Chromium. Логику записи (состояния, черновик, «Пропустить», отправку, уточнения) проверяют
// прежние спеки (recorder, family, long-record, question-voice, voice-sync, interview-walk) — с флагом они идут на этом экране.
// Снимки — e2e-screens/record-v3/ (артефакт CI kiosk-screens).
import { expect, test, type Page } from "@playwright/test";
import { agreeConsent, fakeMicrophone, holdAutoSend, startFirstStory } from "./support";

const PHONE = { width: 390, height: 844 } as const;
const SIZES = [PHONE, { width: 768, height: 1024 }] as const;
const COPPER = "rgb(156, 85, 48)";
const WALNUT_DEEP = "rgb(33, 27, 24)";
const DIR = "e2e-screens/record-v3";

async function shot(page: Page, name: string) {
  const w = page.viewportSize()?.width ?? 0;
  const project = test.info().project.name;
  const jpg = await page.screenshot({ path: `${DIR}/${project}-${w}-${name}.jpg`, type: "jpeg", quality: 60, fullPage: true });
  // как в d2-screens: base64 в лог — для агентов без доступа к артефактам (только iPhone 390 — одного набора хватает)
  if (project === "iphone" && w === PHONE.width) console.log(`RECV3-JPG ${name} ${jpg.toString("base64")}`);
}

/** Вид v3: тёмный экран, шапка семьи, вопрос Cormorant, кнопки ≥ 56 px, текст ≥ 18 px, контраст ≥ 4,5, без прокрутки вбок. */
async function looksV3(page: Page) {
  await expect(page.locator("html")).toHaveAttribute("data-design", "v3");
  await expect(page.getByTestId("record-v3")).toHaveCSS("background-color", WALNUT_DEEP);
  const header = page.getByTestId("site-header-v3");
  await expect(header).toHaveAttribute("data-variant", "family");
  await expect(header.getByRole("navigation")).toHaveCount(0);

  const phone = (page.viewportSize()?.width ?? 0) <= 430;
  const h1 = page.getByRole("heading", { level: 1 });
  if (await h1.count()) {
    const f = await h1.evaluate((e) => ({ family: getComputedStyle(e).fontFamily, size: parseFloat(getComputedStyle(e).fontSize), weight: getComputedStyle(e).fontWeight }));
    expect(f.family).toContain("Cormorant v3");
    expect(Number(f.weight)).toBeGreaterThanOrEqual(700);
    if (phone) expect(f.size, "вопрос на телефоне").toBeGreaterThanOrEqual(34);
  }

  const m = await page.evaluate(() => {
    const main = document.querySelector('[data-testid="record-v3"] main')!;
    const rgb = (c: string): [number, number, number, number] | null => {
      const x = /^rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)$/.exec(c);
      return x ? [Number(x[1]), Number(x[2]), Number(x[3]), x[4] === undefined ? 1 : Number(x[4])] : null;
    };
    const lum = ([r, g, b]: [number, number, number, number]) => {
      const f = (v: number) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
      return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
    };
    const shown = (e: Element) => {
      if (e.getClientRects().length === 0 || e.closest("[aria-hidden=true], audio, :disabled")) return false;
      for (let x: Element | null = e; x; x = x.parentElement) {
        const s = getComputedStyle(x);
        if (s.visibility === "hidden" || Number(s.opacity) < 0.99) return false;
      }
      return true;
    };
    const bgOf = (e: Element) => {
      for (let x: Element | null = e; x; x = x.parentElement) {
        const c = rgb(getComputedStyle(x).backgroundColor);
        if (c && c[3] > 0.99) return c;
      }
      return null;
    };
    const texts = [...main.querySelectorAll<HTMLElement>("*")].filter(
      (e) => shown(e) && [...e.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && (n.textContent ?? "").trim()),
    );
    const label = (e: HTMLElement) => e.dataset.testid || (e.textContent ?? "").trim().slice(0, 30);
    const small = texts.filter((e) => parseFloat(getComputedStyle(e).fontSize) < 17.5).map((e) => `${label(e)}: ${getComputedStyle(e).fontSize}`);
    const contrast = texts.flatMap((e) => {
      const fg = rgb(getComputedStyle(e).color);
      const bg = bgOf(e);
      if (!fg || !bg || fg[3] < 0.99) return [];
      const [a, b] = [lum(fg), lum(bg)].sort((p, q) => q - p);
      const ratio = (a! + 0.05) / (b! + 0.05);
      return ratio < 4.5 ? [`${label(e)}: ${ratio.toFixed(2)}`] : [];
    });
    const low = [...main.querySelectorAll<HTMLElement>("button, a")]
      .filter((e) => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== "hidden")
      .filter((e) => e.getBoundingClientRect().height < 55.5)
      .map((e) => `${label(e)}: ${e.getBoundingClientRect().height}`);
    return { small, contrast, low, overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth };
  });
  expect(m.low, "кнопки ниже 56 px").toEqual([]);
  expect(m.small, "текст мельче 18 px").toEqual([]);
  expect(m.contrast, "контраст текста ниже 4,5").toEqual([]);
  expect(m.overflow, "прокрутка вбок").toBeLessThanOrEqual(0);
}

/**
 * Кнопка записи в зоне большого пальца: низ экрана записи совмещён с низом окна (как его видит рассказчик, когда вопрос
 * длинный; под экраном — только «Сообщить о проблеме») — круг целиком виден и стоит в нижней части окна.
 */
async function inThumbZone(page: Page, testId: string) {
  await page.evaluate(() => {
    const b = document.querySelector('[data-testid="record-v3"]')!.getBoundingClientRect();
    window.scrollBy(0, b.bottom - window.innerHeight);
  });
  const circle = page.getByTestId(testId).locator("[data-rec-circle]");
  await expect(circle).toHaveCSS("background-color", COPPER);
  const r = await circle.evaluate((e) => {
    const b = e.getBoundingClientRect();
    // экран записи — на всю высоту окна (dvh): тёмный фон не кончается выше нижнего края
    const page = document.querySelector('[data-testid="record-v3"]')!.getBoundingClientRect();
    return { top: b.top, bottom: b.bottom, width: b.width, h: window.innerHeight, pageH: page.height };
  });
  expect(r.width, "круг кнопки ≥ 96 px").toBeGreaterThanOrEqual(95.5);
  expect(r.bottom, "кнопка не уходит под нижний край").toBeLessThanOrEqual(r.h);
  expect(r.top + (r.bottom - r.top) / 2, "кнопка — в нижней части экрана").toBeGreaterThanOrEqual(r.h * 0.45);
  expect(r.pageH, "экран записи на всю высоту").toBeGreaterThanOrEqual(r.h - 1);
}

test("запись v3: тёмный экран, вопрос крупно, круглая кнопка внизу, пульс и волна — 390 / 768", async ({ page }) => {
  // подсказка про микрофон (iPhone) — один раз и скрывается «Понятно»; здесь проверяем экран без неё (сама она — interview-resume)
  await page.addInitScript(() => {
    try {
      localStorage.setItem("ks:mic-hint-hidden", "1");
    } catch {
      /* нет localStorage — подсказка покажется, проверка зоны пальца всё равно прокручивает экран */
    }
  });
  await fakeMicrophone(page);
  await holdAutoSend(page);
  await page.setViewportSize(PHONE);
  await page.goto("/start?country=KZ&pack=koryo"); // RU + KR: под вопросом — корейская строка (самый длинный экран)
  test.skip((await page.locator("html").getAttribute("data-design")) !== "v3", "design_v3 выключен — экран записи прежний");

  await page.getByLabel("Как назовём книгу?").fill(`Книга семьи E2E rec-v3 ${Date.now().toString(36)}`);
  await page.getByLabel("Имя, как зовут в семье").fill("Бабушка Мария");
  await agreeConsent(page);
  await page.getByRole("button", { name: "Создать книгу" }).click();
  await expect(page.getByRole("heading", { name: "Книга создана ✓" })).toBeVisible();
  await startFirstStory(page);
  await page.waitForURL(/\/record\//);

  const start = page.getByRole("button", { name: "Начать запись" });
  await expect(start).toBeVisible({ timeout: 30_000 });

  await test.step("готов к записи: 390 / 768 — вид v3, кнопка в зоне большого пальца", async () => {
    for (const size of SIZES) {
      await page.setViewportSize(size);
      await expect(start).toBeVisible();
      // прогресс по вопросам темы и прежняя строка «Вопрос N из M в разделе …»
      await expect(page.getByTestId("record-question-steps")).toBeVisible();
      await expect(page.getByText(/^Вопрос \d+ из \d+ в разделе «.+»/)).toBeVisible();
      await expect(page.getByRole("link", { name: "← К книге" })).toBeVisible();
      await looksV3(page);
      await inThumbZone(page, "record-start");
      await shot(page, "1-ready");
    }
  });

  await test.step("идёт запись: «Готово» — та же круглая кнопка с пульсом, волна, время; «Пропустить» недоступно", async () => {
    await page.setViewportSize(PHONE);
    await start.click();
    const done = page.getByRole("button", { name: "Готово" });
    await expect(done).toBeVisible();
    await expect(page.getByTestId("rec-timer")).toBeVisible();
    await expect(page.getByTestId("rec-timer")).toHaveCSS("font-family", /Inter v3/); // не Cormorant: «0:01» читалось как «0:0I»
    await expect(page.getByTestId("rec-wave-v3")).toHaveAttribute("data-paused", "false");
    await expect(page.getByRole("button", { name: "Пропустить" })).toBeDisabled();
    await expect(page.getByText("Идёт запись — чтобы перейти к другому вопросу, сначала нажмите «Готово».")).toBeVisible();
    await page.waitForTimeout(1200);
    await looksV3(page);
    await inThumbZone(page, "record-done");
    await shot(page, "2-recording");

    // движение: пульс и волна есть; при «уменьшить движение» — нет
    const anim = () =>
      page.evaluate(() => ({
        ring: getComputedStyle(document.querySelector('[data-testid="record-done"] [data-on]')!).animationName,
        bar: getComputedStyle(document.querySelector('[data-testid="rec-wave-v3"] > span')!).animationName,
      }));
    const moving = await anim();
    expect(moving.ring).not.toBe("none");
    expect(moving.bar).not.toBe("none");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect.poll(anim).toEqual({ ring: "none", bar: "none" }); // WebKit пересчитывает стили не мгновенно
    await page.emulateMedia({ reducedMotion: "no-preference" });
  });

  await test.step("пауза: волна и пульс стоят; «Продолжить» → «Готово» → запись готова к отправке", async () => {
    await page.getByRole("button", { name: "Пауза" }).click();
    await expect(page.getByTestId("rec-wave-v3")).toHaveAttribute("data-paused", "true");
    await expect(page.locator('[data-testid="record-done"] [data-on]')).toHaveAttribute("data-on", "false");
    await shot(page, "3-paused");
    await page.getByRole("button", { name: "Продолжить" }).click();
    await page.getByRole("button", { name: "Готово" }).click();
    await expect(page.getByText(/Запись готова/)).toBeVisible();
    await expect(page.getByRole("button", { name: "Отправить рассказ" })).toHaveCSS("background-color", COPPER);
    await expect(page.getByRole("button", { name: "Записать заново" })).toBeVisible();
    await looksV3(page);
    await shot(page, "4-review");
  });
});
