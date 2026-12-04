// U2 (флаг voice_sync, вместе с question_voice) — «экран появляется под голос, без наложений». В e2e флаги включены все
// (FLAGS_ON не задан), AI_MODE=mock. Живой синтез семьи задерживается меткой в названии книги «[голос N мс]»
// (lib/voice/testing.ts): 0,5 с — звук готов быстро; 2 с — экран ждёт звук; 5 с — страховка (3 с после текста: экран без
// мостика, затем вопрос). Ещё — текст долго не приходит: не больше двух фраз-ожиданий, потом тихое «Слушаю…».
// Только проект iphone (WebKit, 390×844). Звук — заглушка как в iPhone Safari (play() без жеста → NotAllowedError), но
// клип «играет» 1 с (как настоящие отклик и фраза-ожидание), и у каждого проигрывания — время начала и конца.
// Снимки — e2e-screens/voice-sync/ (артефакт CI).
import { expect, test, type Page } from "@playwright/test";
import { adminLogin, agreeConsent, audioFile } from "./support";

const SIZE = { width: 390, height: 844 } as const;
const CLIP_MS = 1000;
const WAITING = "Слушаем ваш рассказ и готовим следующий вопрос…";

async function shot(page: Page, name: string, fullPage = true) {
  await page.screenshot({ path: `e2e-screens/voice-sync/${test.info().project.name}-${name}.jpg`, type: "jpeg", quality: 60, fullPage });
}

interface Timeline {
  plays: { src: string; at: number; end: number | null }[];
  /** экран ожидания закрылся (следующий вопрос на экране) */
  screens: number[];
  /** ответ ручки answer / skip пришёл — текст следующего вопроса */
  texts: number[];
  sends: number[];
  spoken: number;
}

/** Звук как в iPhone Safari + журнал времени (performance.now): проигрывания, смена экрана, приход текста, «Отправить». */
async function recordTimeline(page: Page) {
  await page.addInitScript(
    ({ clipMs, waiting }) => {
      const tl = { plays: [] as { src: string; at: number; end: number | null }[], screens: [] as number[], texts: [] as number[], sends: [] as number[], spoken: 0 };
      (window as unknown as { __tl: typeof tl }).__tl = tl;
      let gesture = false;
      let unlocked = false;
      const mark = () => {
        gesture = true;
        setTimeout(() => (gesture = false), 0);
      };
      for (const g of ["pointerdown", "click", "touchend"]) window.addEventListener(g, mark, true);
      window.addEventListener(
        "pointerdown",
        (e) => {
          const b = (e.target as Element | null)?.closest?.("button");
          if (b?.textContent?.includes("Отправить")) tl.sends.push(performance.now());
        },
        true,
      );
      type S = { paused: boolean; ended: boolean; t?: ReturnType<typeof setTimeout>; i?: number };
      const st = new WeakMap<HTMLMediaElement, S>();
      Object.defineProperty(HTMLMediaElement.prototype, "paused", { configurable: true, get: function (this: HTMLMediaElement) { return st.get(this)?.paused ?? true; } });
      Object.defineProperty(HTMLMediaElement.prototype, "ended", { configurable: true, get: function (this: HTMLMediaElement) { return st.get(this)?.ended ?? false; } });
      HTMLMediaElement.prototype.play = function (this: HTMLMediaElement) {
        if (gesture) unlocked = true;
        if (!unlocked) return Promise.reject(new DOMException("play() без жеста", "NotAllowedError"));
        const old = st.get(this);
        if (old?.t) clearTimeout(old.t);
        if (old?.i !== undefined && tl.plays[old.i] && tl.plays[old.i]!.end === null) tl.plays[old.i]!.end = performance.now();
        const s: S = { paused: false, ended: false };
        st.set(this, s);
        const silent = this.src.startsWith("data:") && this.src.length < 2000;
        if (!silent) s.i = tl.plays.push({ src: this.src, at: performance.now(), end: null }) - 1;
        setTimeout(() => !s.paused && this.dispatchEvent(new Event("playing")), 10);
        s.t = setTimeout(() => {
          if (s.paused) return;
          s.paused = true;
          s.ended = true;
          if (s.i !== undefined) tl.plays[s.i]!.end = performance.now();
          this.dispatchEvent(new Event("ended"));
        }, silent ? 50 : clipMs);
        return Promise.resolve();
      };
      HTMLMediaElement.prototype.pause = function (this: HTMLMediaElement) {
        const s = st.get(this);
        if (!s || s.paused) return;
        s.paused = true;
        if (s.t) clearTimeout(s.t);
        if (s.i !== undefined && tl.plays[s.i]!.end === null) tl.plays[s.i]!.end = performance.now();
        this.dispatchEvent(new Event("pause"));
      };
      // голос браузера — только считаем: при хорошем голосе он молчит
      const synth = {
        speaking: false,
        pending: false,
        paused: false,
        getVoices: () => [],
        cancel() {
          this.speaking = false;
        },
        resume() {},
        pause() {},
        addEventListener() {},
        removeEventListener() {},
        speak(u: { onstart?: () => void }) {
          tl.spoken += 1;
          this.speaking = true;
          setTimeout(() => u.onstart?.(), 10);
        },
      };
      Object.defineProperty(window, "speechSynthesis", { configurable: true, value: synth });
      // текст следующего вопроса пришёл — ответ ручки интервью
      const f = window.fetch.bind(window);
      window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
        const res = await f(input, init);
        const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
        if (/\/api\/sessions\/[^/]+\/(answer|skip)$/.test(url) && res.ok) tl.texts.push(performance.now());
        return res;
      };
      // экран ожидания закрылся
      let waitingShown = false;
      new MutationObserver(() => {
        const now = document.body?.innerText.includes(waiting) ?? false;
        if (waitingShown && !now) tl.screens.push(performance.now());
        waitingShown = now;
      }).observe(document, { subtree: true, childList: true, characterData: true });
    },
    { clipMs: CLIP_MS, waiting: WAITING },
  );
}

const timeline = (page: Page) => page.evaluate(() => (window as unknown as { __tl: Timeline }).__tl);

test.beforeAll(async ({ request }) => {
  const health = await (await request.get("/api/health")).json();
  for (const n of ["question_voice", "voice_sync"]) expect(health.flags_on, "сайт должен быть запущен со всеми флагами").toContain(n);
});

test.describe.configure({ mode: "serial" });

test("библиотека с откликами и новыми фразами-ожидания (заглушка tts)", async ({ page }) => {
  test.skip(test.info().project.name !== "iphone", "проверка для iPhone");
  test.setTimeout(240_000);
  await adminLogin(page, "/admin");
  await page.goto("/admin/voice");
  await page.getByText("Запасной способ: генерировать из этой вкладки").click();
  await page.getByRole("button", { name: /Сгенерировать библиотеку/ }).click();
  await expect(page.getByText(/Библиотека готова/)).toBeVisible({ timeout: 180_000 });
});

/** Новая семья с задержкой живого синтеза → первый вопрос прозвучал (жест разблокировал звук) → «Отправить рассказ». */
async function answerOnce(page: Page, delayMs: number): Promise<Timeline> {
  await page.setViewportSize(SIZE);
  await recordTimeline(page);
  await page.goto("/start?pack=koryo");
  await page.getByLabel("Как назовём книгу?").fill(`Книга E2E [голос ${delayMs} мс] ${Date.now().toString(36)}`);
  await page.getByLabel("Имя, как зовут в семье").fill("Бабушка Сәуле");
  await agreeConsent(page);
  await page.getByRole("button", { name: "Создать книгу" }).click();
  await expect(page.getByRole("heading", { name: "Книга создана ✓" })).toBeVisible({ timeout: 30_000 });
  await page.getByRole("link", { name: "Записать первый рассказ" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible({ timeout: 60_000 });
  const btn = page.getByRole("button", { name: /голос готовится|Прослушать вопрос/ });
  await expect(btn).toBeVisible({ timeout: 15_000 });
  await btn.click(); // жест: дальше звук идёт сам
  await expect.poll(async () => (await timeline(page)).plays.length, { timeout: 30_000 }).toBeGreaterThan(0);
  await page.waitForTimeout(4_000); // вопрос отзвучал, предзагрузка (отклики, фразы-ожидания) — в памяти
  const before = (await timeline(page)).plays.length;

  await page.locator('input[type="file"]').setInputFiles(audioFile("otvet.wav", 1));
  await page.getByRole("button", { name: "Отправить рассказ" }).click();
  await expect(page.getByText(WAITING)).toBeVisible({ timeout: 60_000 });
  await expect.poll(async () => (await timeline(page)).screens.length, { timeout: 60_000 }).toBeGreaterThan(0);
  // после смены экрана — голос следующего вопроса
  await expect
    .poll(async () => {
      const t = await timeline(page);
      return t.plays.filter((p) => p.at > t.screens[0]!).length;
    }, { timeout: 30_000 })
    .toBeGreaterThan(0);
  await page.waitForTimeout(1_500);
  const t = await timeline(page);
  return { ...t, plays: t.plays.slice(before) };
}

/** Общие правила очереди: голос — после экрана (≈ 0,4 с), без наложений, не больше двух фраз-ожиданий, браузер молчит. */
function expectNoOverlap(t: Timeline) {
  const screen = t.screens[0]!;
  const send = t.sends.at(-1)!;
  const during = t.plays.filter((p) => p.at >= send - 50 && p.at < screen);
  expect(during.length, "отклик + не больше двух фраз-ожиданий").toBeLessThanOrEqual(3);
  for (const p of during) expect(p.end, "звук до смены экрана дозвучал").not.toBeNull();
  for (const p of during) expect(p.end! - screen, "экран не появился посреди фразы").toBeLessThanOrEqual(30);
  const voice = t.plays.find((p) => p.at > screen)!;
  expect(voice.at - screen, "экран раньше голоса на ≈ 0,4 с").toBeGreaterThanOrEqual(350);
  expect(t.spoken, "голос браузера молчит").toBe(0);
  // фразы-ожидания между собой — с паузой не меньше 1,5 с (первая — после отклика)
  for (let i = 2; i < during.length; i++) expect(during[i]!.at - during[i - 1]!.end!).toBeGreaterThanOrEqual(1400);
}

for (const delay of [500, 2000, 5000] as const) {
  test(`синтез готовится ${delay / 1000} с: экран меняется под голос, без наложений${delay > 3000 ? "; страховка 3 с" : ""}`, async ({ page }) => {
    test.skip(test.info().project.name !== "iphone", "проверка для iPhone");
    test.setTimeout(180_000);
    const t = await answerOnce(page, delay);
    expectNoOverlap(t);
    const text = t.texts.at(-1)!;
    const screen = t.screens[0]!;
    // последняя фраза до экрана — дослушана: экран не раньше её конца
    const tail = Math.max(0, ...t.plays.filter((p) => p.at < screen).map((p) => p.end ?? 0)) - text;
    if (delay === 500) {
      expect(screen - text, "звук готов быстро — экран без страховки").toBeLessThan(3000);
    } else if (delay === 2000) {
      // экран ждал звук (≈ 2 с), а не показался сразу с текстом; страховка не нужна
      expect(screen - text).toBeGreaterThanOrEqual(Math.min(1500, tail));
      expect(screen - text).toBeLessThan(Math.max(3000, tail) + 200);
    } else {
      // звук не готов за 3 с — экран по страховке (не позже конца звучащей фразы), голос — когда готов вопрос
      expect(screen - text).toBeGreaterThanOrEqual(2900);
      expect(screen - text).toBeLessThan(Math.max(3000, tail) + 300);
    }
    await shot(page, `${delay}-question`);
  });
}

test("текст долго не приходит: не больше двух фраз-ожиданий с паузой, потом тишина и «Слушаю…»", async ({ page }) => {
  test.skip(test.info().project.name !== "iphone", "проверка для iPhone");
  test.setTimeout(180_000);
  await page.setViewportSize(SIZE);
  await recordTimeline(page);
  await page.goto("/start?pack=koryo");
  await page.getByLabel("Как назовём книгу?").fill(`Книга E2E [голос 500 мс] долго ${Date.now().toString(36)}`);
  await page.getByLabel("Имя, как зовут в семье").fill("Бабушка Роза");
  await agreeConsent(page);
  await page.getByRole("button", { name: "Создать книгу" }).click();
  await expect(page.getByRole("heading", { name: "Книга создана ✓" })).toBeVisible({ timeout: 30_000 });
  await page.getByRole("link", { name: "Записать первый рассказ" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible({ timeout: 60_000 });
  const btn = page.getByRole("button", { name: /голос готовится|Прослушать вопрос/ });
  await expect(btn).toBeVisible({ timeout: 15_000 });
  await btn.click();
  await page.waitForTimeout(4_000);
  const before = (await timeline(page)).plays.length;

  // «расшифровка зависла»: ответ ручки answer придерживаем на 14 с
  await page.route(/\/api\/sessions\/[^/]+\/answer/, async (route) => {
    await new Promise((r) => setTimeout(r, 14_000));
    await route.continue().catch(() => {});
  });
  await page.locator('input[type="file"]').setInputFiles(audioFile("otvet.wav", 1));
  await page.getByRole("button", { name: "Отправить рассказ" }).click();
  await expect(page.getByText(WAITING)).toBeVisible({ timeout: 60_000 });
  await expect(page.locator("[data-voice-listening]")).toBeVisible({ timeout: 15_000 });
  await shot(page, "listening");
  await page.waitForTimeout(3_000);
  const t = await timeline(page);
  const plays = t.plays.slice(before);
  expect(plays.length, "отклик + две фразы-ожидания, третьей нет").toBe(3);
  expect(plays[2]!.at - plays[1]!.end!).toBeGreaterThanOrEqual(1400);
  expect(plays[2]!.at - plays[1]!.end!).toBeLessThanOrEqual(2300);
  expect(plays[1]!.src).not.toBe(plays[2]!.src);
  await expect(page.getByText(WAITING)).toHaveCount(0, { timeout: 60_000 });
  await expect(page.locator("[data-voice-listening]")).toHaveCount(0);
  await page.unroute(/\/api\/sessions\/[^/]+\/answer/);
});

test("журнал: /admin/voice — «Отправить → первый звук», «текст → звук мостика», страховка", async ({ page }) => {
  test.skip(test.info().project.name !== "iphone", "проверка для iPhone");
  await adminLogin(page, "/admin");
  await page.goto("/admin/voice");
  const line = page.locator('[data-sync="7"]');
  await expect(line).toBeVisible({ timeout: 30_000 });
  await expect(line).toContainText(/«Отправить → первый звук» \d+\.\d с · p95 \d+\.\d с/);
  await expect(line).toContainText(/страховка — \d+ % ходов/);
  await expect(page.locator('[data-stage="voice"]').first()).toContainText(/\d+\.\d с · \d+\.\d с/);
  await line.scrollIntoViewIfNeeded();
  await shot(page, "admin-journal", false);
});
