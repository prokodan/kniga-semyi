// #876: киоск АКНЦ и кабинет центра на планшете — iPad (WebKit) и Android-планшет (Chromium), портрет и ландшафт.
//   iPad 820×1180 и 1180×820 → проект tablet-ipad;  Android 800×1280 и 1280×800 → проект tablet-android.
// На каждом экране (вход по PIN, очередь, архив, «▶ Показ», новый старейшина, согласие, вопрос, запись — до / во время /
// после, уточнение, «Спасибо», выход; кабинет — вход, сводка, семьи, архив, волонтёры) проверяем:
//   • нет горизонтальной прокрутки, ничего не выходит за край экрана и не обрезано (overflow: hidden, «…»);
//   • элементы не перекрывают друг друга;
//   • все кнопки и вкладки ≥ 64 px по высоте (правило киоска, #872 / #876);
//   • на экране записи главная кнопка («Начать запись» / «Готово» / «Сохранить рассказ») видна без прокрутки;
//   • текст вопроса ≥ 28 px.
// Снимки каждого экрана — docs/screens/kiosk-tablet/<вьюпорт>/ (CI выкладывает их артефактом kiosk-tablet-screens).
// Проверки мягкие (expect.soft): за один прогон видно ВСЕ нарушения, а не только первое.
// Д4a (флаг design_v3, в обычном e2e включён): на экранах киоска ещё текст ≥ 22 px (кроме страниц книги — кегль от её
// размера) и тёмный фон v3; кабинет центра — прежние проверки.
// Локально без WebKit: E2E_TABLET_ALL=1 npx playwright test --project=tablet-android e2e/kiosk-tablet.spec.ts
import { mkdirSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { centerLogin, E2E_ENV, fakeMicrophone, kioskCountry } from "./support";

const SHOTS = "docs/screens/kiosk-tablet";
const MIN_TAP = 64;
const MIN_QUESTION_PX = 28;
/** Д4a: киоск v3 — текст не мельче 22 px */
const V3 = E2E_ENV.FLAGS_ON.split(",").includes("design_v3");
const MIN_TEXT_V3 = 22;

const VIEWPORTS = [
  { name: "ipad-820x1180", project: "tablet-ipad", width: 820, height: 1180 },
  { name: "ipad-1180x820", project: "tablet-ipad", width: 1180, height: 820 },
  { name: "android-800x1280", project: "tablet-android", width: 800, height: 1280 },
  { name: "android-1280x800", project: "tablet-android", width: 1280, height: 800 },
] as const;

interface AuditOptions {
  /** Кнопки, которые должны быть целиком в экране без прокрутки (accessible name кнопки) */
  inView?: string[];
  /** Заголовок h1 — текст вопроса: не меньше 28 px */
  question?: boolean;
}

/** Всё, что проверяется внутри страницы. Возвращает список нарушений (пусто — ок). */
async function inPage(page: Page, o: { minTap: number; minQuestionPx: number; question: boolean; minText: number }): Promise<string[]> {
  return page.evaluate(({ minTap, minQuestionPx, question, minText }) => {
    const issues: string[] = [];
    const W = window.innerWidth;
    const round = (n: number) => Math.round(n);
    const rectOf = (el: Element) => el.getBoundingClientRect();
    const shown = (el: Element) => {
      const r = rectOf(el);
      const cs = getComputedStyle(el);
      return r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && cs.display !== "none" && Number(cs.opacity) > 0;
    };
    /** Декор и свёрнутое: aria-hidden предок, закрытый <details> (кроме его summary), предок нулевой высоты с overflow hidden (Disclosure) */
    const decor = (el: Element) => {
      for (let a: Element | null = el; a && a !== document.body; a = a.parentElement) {
        if (a.getAttribute("aria-hidden") === "true") return true;
        if (a instanceof HTMLDetailsElement && !a.open && !el.closest("summary")) return true;
        const cs = getComputedStyle(a);
        if ((cs.overflowY === "hidden" || cs.overflowY === "clip") && rectOf(a).height < 1) return true;
      }
      return false;
    };
    const label = (el: Element) => {
      const t = (el.getAttribute("aria-label") || (el as HTMLElement).innerText || el.textContent || el.getAttribute("placeholder") || el.getAttribute("name") || el.tagName).replace(/\s+/g, " ").trim();
      return `«${t.slice(0, 32)}»`;
    };
    const box = (r: DOMRect) => `${round(r.left)}…${round(r.right)} × ${round(r.top)}…${round(r.bottom)}`;

    // 1. горизонтальная прокрутка
    const sw = Math.max(document.documentElement.scrollWidth, document.body.scrollWidth);
    if (sw > W + 0.5) issues.push(`горизонтальная прокрутка: ширина контента ${sw} > экрана ${W}`);

    const controls = [...document.querySelectorAll<HTMLElement>('button, [role="button"], [role="tab"], a[href], input:not([type="hidden"]):not([type="file"]), select, textarea')].filter((el) => {
      const r = rectOf(el);
      return shown(el) && r.width >= 8 && r.height >= 8 && !decor(el);
    });
    const texts = [...document.querySelectorAll<HTMLElement>("h1, h2, h3, p, blockquote, label, summary")].filter((el) => {
      if (!shown(el) || decor(el)) return false;
      // только те, что сами несут текст (не обёртки вокруг абзацев и кнопок)
      return [...el.childNodes].some((n) => n.nodeType === 3 && (n.textContent ?? "").trim().length > 0);
    });
    const seen = [...controls, ...texts];

    // 2. за краем экрана по горизонтали (кроме строк, которые листаются вбок намеренно)
    const scrollsX = (el: Element) => {
      for (let a: Element | null = el.parentElement; a && a !== document.body; a = a.parentElement) {
        const ox = getComputedStyle(a).overflowX;
        if (ox === "auto" || ox === "scroll") return true;
      }
      return false;
    };
    for (const el of seen) {
      const r = rectOf(el);
      if ((r.right > W + 1 || r.left < -1) && !scrollsX(el)) issues.push(`за краем экрана: ${label(el)} ${box(r)} (ширина экрана ${W})`);
    }

    // 3. обрезано: предок с overflow hidden / clip, из которого элемент торчит; текст с «…»
    for (const el of seen) {
      const r = rectOf(el);
      for (let a: Element | null = el.parentElement; a && a !== document.documentElement; a = a.parentElement) {
        const cs = getComputedStyle(a);
        const ar = rectOf(a);
        const hx = cs.overflowX === "hidden" || cs.overflowX === "clip";
        const hy = cs.overflowY === "hidden" || cs.overflowY === "clip";
        if (a === document.body && !hx && !hy) continue;
        if (hx && (r.right > ar.right + 1 || r.left < ar.left - 1)) issues.push(`обрезано по ширине: ${label(el)} ${box(r)} вне ${a.tagName.toLowerCase()} ${box(ar)}`);
        if (hy && (r.bottom > ar.bottom + 1 || r.top < ar.top - 1)) issues.push(`обрезано по высоте: ${label(el)} ${box(r)} вне ${a.tagName.toLowerCase()} ${box(ar)}`);
      }
      const cs = getComputedStyle(el);
      if (cs.textOverflow === "ellipsis" && el.scrollWidth > el.clientWidth + 1) issues.push(`текст обрезан «…»: ${label(el)}`);
    }

    // 4. перекрытия (один не лежит внутри другого)
    for (let i = 0; i < seen.length; i++) {
      for (let j = i + 1; j < seen.length; j++) {
        const a = seen[i]!;
        const b = seen[j]!;
        if (a.contains(b) || b.contains(a)) continue;
        // подпись-label и её поле — одно целое
        if ((a instanceof HTMLLabelElement && a.control === b) || (b instanceof HTMLLabelElement && b.control === a)) continue;
        const ra = rectOf(a);
        const rb = rectOf(b);
        const w = Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left);
        const h = Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top);
        if (w > 2 && h > 2) issues.push(`перекрываются: ${label(a)} ${box(ra)} и ${label(b)} ${box(rb)}`);
      }
    }

    // 5. кнопки и вкладки ≥ 64 px: <button>, role=button / tab, ссылки-кнопки, вкладки в <nav>, галочки-карточки
    const taps = new Set<HTMLElement>();
    for (const el of controls) {
      if (el.matches('button, [role="button"], [role="tab"]')) taps.add(el);
      else if (el.matches('a[href]') && (el.className.toString().includes("rounded-button") || el.closest("nav"))) taps.add(el);
    }
    for (const l of document.querySelectorAll<HTMLElement>("label")) {
      if (l.querySelector('input[type="checkbox"], input[type="radio"]') && shown(l) && !decor(l)) taps.add(l);
    }
    for (const el of taps) {
      const h = rectOf(el).height;
      if (h < minTap - 0.5) issues.push(`ниже ${minTap} px: ${label(el)} — ${round(h * 10) / 10} px`);
    }

    // 6. текст вопроса
    if (question) {
      const h1 = document.querySelector("main h1");
      const px = h1 ? parseFloat(getComputedStyle(h1).fontSize) : 0;
      if (!h1) issues.push("нет заголовка вопроса (h1)");
      else if (px < minQuestionPx) issues.push(`текст вопроса ${px} px < ${minQuestionPx} px`);
    }

    // 7. Д4a (design_v3): текст киоска ≥ minText px — всё, что несёт свой текст, кроме книги (обложки и страницы) и QR
    if (minText > 0) {
      for (const el of document.querySelectorAll<HTMLElement>("body *")) {
        if (!shown(el) || decor(el) || el.closest("[data-cover], [data-page], [data-pages], [data-book], [data-reader-book], svg, [data-testid=kiosk-family-qr]")) continue;
        if (![...el.childNodes].some((n) => n.nodeType === 3 && (n.textContent ?? "").trim().length > 0)) continue;
        const px = parseFloat(getComputedStyle(el).fontSize);
        if (px < minText - 0.5) issues.push(`текст ${px} px < ${minText} px: ${label(el)}`);
      }
    }
    return issues;
  }, o);
}

/** Кнопка с именем name целиком в экране при прокрутке в самом верху. */
async function inView(page: Page, name: string): Promise<string[]> {
  const btn = page.getByRole("button", { name, exact: true });
  if ((await btn.count()) === 0) return [`нет кнопки «${name}»`];
  await page.evaluate(() => window.scrollTo(0, 0));
  const r = await btn.first().evaluate((el) => {
    const b = el.getBoundingClientRect();
    return { top: b.top, bottom: b.bottom, left: b.left, right: b.right, H: window.innerHeight, W: window.innerWidth };
  });
  const ok = r.top >= -0.5 && r.bottom <= r.H + 0.5 && r.left >= -0.5 && r.right <= r.W + 0.5;
  return ok ? [] : [`«${name}» не видна без прокрутки: ${Math.round(r.top)}…${Math.round(r.bottom)} при высоте экрана ${r.H}`];
}

for (const vp of VIEWPORTS) {
  test.describe(`планшет ${vp.name}`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height }, isMobile: true, hasTouch: true, deviceScaleFactor: 1, reducedMotion: "reduce" });
    test.beforeEach(({}, info) => {
      test.skip(process.env.E2E_TABLET_ALL !== "1" && info.project.name !== vp.project, `${vp.name} идёт в проекте ${vp.project}`);
    });

    /** Снимок + все проверки экрана. screen — имя файла: <NN>-<экран>. */
    async function screen(page: Page, screenName: string, o: AuditOptions = {}) {
      await page.waitForLoadState("networkidle").catch(() => undefined);
      await page.waitForTimeout(250);
      mkdirSync(`${SHOTS}/${vp.name}`, { recursive: true });
      await page.screenshot({ path: `${SHOTS}/${vp.name}/${screenName}.jpg`, type: "jpeg", quality: 50, fullPage: true });
      const kiosk = new URL(page.url()).pathname.startsWith("/kiosk");
      const issues = await inPage(page, { minTap: MIN_TAP, minQuestionPx: MIN_QUESTION_PX, question: Boolean(o.question), minText: V3 && kiosk ? MIN_TEXT_V3 : 0 });
      for (const name of o.inView ?? []) issues.push(...(await inView(page, name)));
      console.log(`AUDIT ${vp.name} · ${screenName}: ${issues.length ? `${issues.length} нарушений` : "ок"}${issues.map((i) => `\n    - ${i}`).join("")}`);
      expect.soft(issues, `${vp.name} · ${screenName}`).toEqual([]);
    }

    test("киоск: все экраны", async ({ page }) => {
      test.setTimeout(240_000);
      const elder = `Тен Вера ${vp.name.slice(0, 4)}${vp.width} ${Date.now().toString(36)}`;
      await fakeMicrophone(page);

      await test.step("вход по PIN", async () => {
        await page.goto("/kiosk");
        await expect(page.getByLabel("PIN волонтёра")).toBeVisible();
        await screen(page, "01-pin");
        await page.getByLabel("PIN волонтёра").fill(E2E_ENV.KIOSK_PIN);
        await page.getByRole("button", { name: "Войти" }).click();
        await expect(page.getByRole("heading", { name: "Очередь дня" })).toBeVisible();
      });

      await test.step("очередь дня", async () => {
        // Д4a: при design_v3 — тёмный орех v3
        if (V3) await expect(page.locator("[data-kiosk-v3]")).toHaveCSS("background-color", "rgb(33, 27, 24)");
        await screen(page, "02-queue");
      });

      await test.step("архив и «▶ Показ»", async () => {
        await page.getByRole("link", { name: "Архив", exact: true }).click();
        await expect(page.getByRole("heading", { name: "Архив", exact: true })).toBeVisible();
        await screen(page, "03-archive");
        // «▶ Показ» есть, когда в архиве есть главы (демо «Ли Нина» из seed:fixture). Локально без базы — E2E_TABLET_NO_DEMO=1
        if (process.env.E2E_TABLET_NO_DEMO !== "1") {
          await page.getByRole("link", { name: "▶ Показ" }).click();
          await page.waitForURL(/\/kiosk\/archive\/show/);
          await expect(page.getByText(/^1 из \d+$/)).toBeVisible();
          await screen(page, "04-archive-show");
          await page.getByRole("link", { name: "✕ Выйти" }).click();
        }
        await page.getByRole("link", { name: "Очередь дня", exact: true }).click();
        await expect(page.getByRole("heading", { name: "Очередь дня" })).toBeVisible();
      });

      await test.step("новый старейшина", async () => {
        await page.getByRole("link", { name: "+ Новый старейшина" }).click();
        await kioskCountry(page);
        await expect(page.getByRole("heading", { name: "Новый старейшина" })).toBeVisible();
        await page.getByLabel("Как зовут старейшину").fill(elder);
        await page.getByLabel("Год рождения").fill("1940");
        await page.getByLabel("Где родились").fill("Уштобе");
        const newVolunteer = page.getByRole("button", { name: "+ Я новый волонтёр" });
        if (await newVolunteer.isVisible()) await newVolunteer.click();
        await page.getByPlaceholder("Ваше имя").fill("Волонтёр планшета");
        await screen(page, "05-new-elder");
        await page.getByRole("button", { name: "Дальше — согласие и запись" }).click();
        await page.waitForURL(/\/kiosk\/session\//);
      });

      await test.step("согласие", async () => {
        await expect(page.getByRole("heading", { name: "Согласие на запись" })).toBeVisible();
        await screen(page, "06-consent");
        await page.getByRole("checkbox", { name: /передать записи в архив АКНЦ/ }).check();
        await page.getByRole("checkbox", { name: /знает, что (его|её|его \(её\)) рассказ записывается/ }).check();
        await screen(page, "07-consent-checked");
        await page.getByRole("button", { name: "Дальше — к вопросам" }).click();
      });

      await test.step("вопрос → запись: до, во время, после", async () => {
        await expect(page.getByRole("button", { name: "Начать запись" })).toBeVisible({ timeout: 30_000 });
        await screen(page, "08-question", { question: true, inView: ["Начать запись"] });

        await page.getByRole("button", { name: "Начать запись" }).click();
        await expect(page.getByRole("button", { name: "Готово" })).toBeVisible();
        await page.waitForTimeout(1200);
        await screen(page, "09-recording", { inView: ["Готово", "Пауза"] });

        await page.getByRole("button", { name: "Готово" }).click();
        await expect(page.getByRole("button", { name: "Сохранить рассказ" })).toBeVisible();
        await screen(page, "10-recorded", { inView: ["Сохранить рассказ"] });
      });

      await test.step("уточнение после сохранения", async () => {
        await page.getByRole("button", { name: "Сохранить рассказ" }).click();
        await expect(page.getByText(/Записано рассказов сегодня: 1/)).toBeVisible({ timeout: 30_000 });
        await expect(page.getByRole("button", { name: "Начать запись" })).toBeVisible({ timeout: 60_000 });
        await screen(page, "11-followup", { question: true, inView: ["Начать запись"] });
      });

      await test.step("«Спасибо» и очередь", async () => {
        await page.getByRole("button", { name: "Завершить" }).click();
        await expect(page.getByRole("heading", { name: new RegExp(`Спасибо, ${elder}`) })).toBeVisible();
        await screen(page, "12-finished");
        await page.getByRole("link", { name: "Очередь дня" }).click();
        await expect(page.getByRole("listitem").filter({ hasText: elder })).toBeVisible();
        await screen(page, "13-queue-row");
      });

      await test.step("выход", async () => {
        await page.getByRole("button", { name: "Выйти" }).click();
        await page.waitForURL(/\/kiosk$/);
        await expect(page.getByLabel("PIN волонтёра")).toBeVisible();
        await screen(page, "14-logout");
      });
    });

    test("кабинет центра: все экраны", async ({ page }) => {
      test.setTimeout(120_000);
      await page.goto("/center/aknc"); // А2: форма общего кода АКНЦ; флаг centers_v1 выключен — адрес ведёт на /center
      await expect(page.getByLabel("PIN центра")).toBeVisible();
      await screen(page, "c01-pin");
      await centerLogin(page);
      await expect(page.getByText("Минут голоса сохранено", { exact: true })).toBeVisible();
      await screen(page, "c02-home");

      await page.goto("/center/families");
      await expect(page.getByRole("heading", { name: "Семьи и истории" })).toBeVisible();
      await screen(page, "c03-families");

      await page.goto("/center/families?view=archive");
      await expect(page.getByText("Здесь только семьи, которые дали согласие на хранение записей в архиве АКНЦ.")).toBeVisible();
      await screen(page, "c04-families-archive");

      await page.goto("/center/archive");
      await expect(page.getByRole("link", { name: "Сводка" })).toBeVisible();
      await screen(page, "c05-archive");

      await page.goto("/center/volunteers");
      await expect(page.getByRole("heading", { name: "Волонтёры киоска" })).toBeVisible();
      await screen(page, "c06-volunteers");
    });
  });
}
