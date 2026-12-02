// #572 (флаг question_voice) — вопрос звучит хорошим голосом (аудио с сервера), а не голосом браузера. В e2e флаги включены
// все (FLAGS_ON не задан), AI_MODE=mock: синтез — короткий тихий WAV из заглушки tts, файлы — в бакете voice локального Supabase.
// Имя *.family.spec.ts — проекты iphone (WebKit, 390×844) и pixel (Chromium).
//
// #572 студия (02.12): файлы — обработанные MP3 из памяти браузера; библиотека — без запасного голоса (ждём файл), живой
// синтез — до 4 с, потом голос браузера; медленная сеть (Slow 3G) — page.route с задержкой и полосой ~50 КБ/с.
// Звук — заглушка как в iPhone Safari (#413, e2e/support.ts → iosAudio): play() без жеста → NotAllowedError, play() в жесте
// разблокирует элемент; «играет» 4 с, pause() останавливает. Голос браузера — заглушка speechSynthesis со счётчиком.
// Снимки 390×844 — e2e-screens/voice/ (артефакт CI).
import { expect, test, type Page } from "@playwright/test";
import { adminLogin, agreeConsent, audioFile, audioLog, fakeMicrophone, iosAudio } from "./support";

const SIZE = { width: 390, height: 844 } as const;

async function shot(page: Page, name: string, fullPage = true) {
  await page.screenshot({ path: `e2e-screens/voice/${test.info().project.name}-${name}.jpg`, type: "jpeg", quality: 60, fullPage });
}

/** Голос браузера: только считаем — он не должен звучать, когда есть хороший голос. Без жеста — not-allowed, как Chrome. */
async function countingSynth(page: Page) {
  await page.addInitScript(() => {
    let gesture = false;
    let unlocked = false;
    const mark = () => {
      gesture = true;
      setTimeout(() => (gesture = false), 0);
    };
    for (const g of ["pointerdown", "click", "touchend"]) window.addEventListener(g, mark, true);
    const w = window as unknown as { __spoken: number };
    w.__spoken = 0;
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
      speak(u: { onstart?: () => void; onerror?: (e: { error: string }) => void }) {
        if (gesture) unlocked = true;
        if (!unlocked) return void setTimeout(() => u.onerror?.({ error: "not-allowed" }), 10);
        w.__spoken += 1;
        this.speaking = true;
        setTimeout(() => u.onstart?.(), 10);
      },
    };
    Object.defineProperty(window, "speechSynthesis", { configurable: true, value: synth });
    if (!("SpeechSynthesisUtterance" in window)) {
      Object.defineProperty(window, "SpeechSynthesisUtterance", { configurable: true, value: class { constructor(public text: string) {} } });
    }
  });
}

const voiceLog = async (page: Page) => ({
  ...(await audioLog(page)),
  spoken: await page.evaluate(() => (window as unknown as { __spoken: number }).__spoken),
});

test("#572: вопрос звучит хорошим голосом; без жеста — «▶ Прослушать вопрос»; старт записи глушит звук", async ({ page }) => {
  await page.setViewportSize(SIZE);
  await iosAudio(page);
  await countingSynth(page);
  await fakeMicrophone(page);
  const files: string[] = [];
  page.on("request", (r) => r.url().includes("/storage/v1/object/") && files.push(r.url()));

  await test.step("новая семья (галочка согласия, #577) → первый вопрос", async () => {
    await page.goto("/start?pack=koryo");
    await page.getByLabel("Как назовём книгу?").fill(`Книга семьи E2E voice ${Date.now().toString(36)}`);
    await page.getByLabel("Имя, как зовут в семье").fill("Бабушка Сәуле");
    await agreeConsent(page);
    await page.getByRole("button", { name: "Создать книгу" }).click();
    await expect(page.getByRole("heading", { name: "Книга создана ✓" })).toBeVisible();
    await page.getByRole("link", { name: "Записать первый рассказ" }).click();
    await page.waitForURL(/\/record\//);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible({ timeout: 30_000 });
  });

  const listen = page.getByRole("button", { name: "▶ Прослушать вопрос" });

  await test.step("автоозвучку без жеста не пустили — заметная «▶ Прослушать вопрос», ничего не прозвучало", async () => {
    await expect(listen).toBeVisible({ timeout: 10_000 });
    await expect(page.getByText("Нажмите — и вопрос прозвучит.")).toBeVisible();
    const log = await voiceLog(page);
    expect(log.plays).toHaveLength(0);
    expect(log.spoken).toBe(0);
    await shot(page, "01-blocked");
  });

  await test.step("нажатие — вопрос звучит файлом из бакета voice, а не голосом браузера; один раз", async () => {
    await listen.click();
    await expect.poll(async () => (await voiceLog(page)).plays.length, { timeout: 10_000 }).toBeGreaterThan(0);
    const log = await voiceLog(page);
    // #572 студия: файл играет из памяти браузера (blob), скачан из хранилища — обработанный MP3
    expect(log.plays.every((src) => src.startsWith("blob:"))).toBe(true);
    expect(files.some((u) => /\/voice(-public)?\/clips\/..\/[0-9a-f]{64}\.mp3/.test(u))).toBe(true);
    expect(log.spoken).toBe(0);
    await expect(page.getByText("Нажмите — и вопрос прозвучит.")).toBeHidden();
    await shot(page, "02-playing");
  });

  await test.step("старт записи посреди вопроса — звук глушится, «Прослушать» недоступна", async () => {
    const pausesBefore = (await voiceLog(page)).pauses;
    await page.getByRole("button", { name: "Начать запись" }).click();
    await expect(page.getByRole("button", { name: "Готово" })).toBeVisible();
    expect((await voiceLog(page)).pauses).toBeGreaterThan(pausesBefore);
    await expect(page.getByRole("button", { name: /Прослушать вопрос/ })).toBeDisabled();
    const playsDuring = (await voiceLog(page)).plays.length;
    await page.waitForTimeout(600);
    expect((await voiceLog(page)).plays.length).toBe(playsDuring); // во время записи ничего не заиграло снова
    await shot(page, "03-recording-muted");
  });
});

test("#572: /admin/voice — кандидаты голосов с пробами, библиотека, произношение", async ({ page }) => {
  await page.setViewportSize(SIZE);
  await adminLogin(page, "/admin"); // /admin/voice без входа уводит на пульт с PIN
  await page.goto("/admin/voice");
  await expect(page.getByRole("heading", { name: "Голос вопросов" })).toBeVisible();
  await page.getByRole("button", { name: /Синтезировать пробы/ }).click();
  await expect(page.getByText("Пробы готовы — послушайте.")).toBeVisible({ timeout: 60_000 });
  // 4 кандидата × 3 одинаковых вопроса — у каждой пробы плеер
  await expect(page.locator("#voice audio[data-final]")).toHaveCount(12);
  // #572 студия: у каждой пробы — оригинал провайдера для сравнения
  await expect(page.getByText("Оригинал провайдера (WAV) — сравнить")).toHaveCount(12);
  await expect(page.getByRole("button", { name: /Сгенерировать библиотеку/ })).toBeVisible();
  await expect(page.getByRole("heading", { name: "3. Произношение имён и мест" })).toBeVisible();
  await shot(page, "04-admin", false); // страница длинная (84 фразы библиотеки) — WebKit не снимает выше 32 767 px
});

/** Slow 3G (как в DevTools): ~400 мс задержки на запрос и ~50 КБ/с. Работает и в WebKit (без CDP). */
async function slow3g(page: Page) {
  await page.route("**/*", async (route) => {
    const url = route.request().url();
    if (url.startsWith("data:") || url.startsWith("blob:")) return route.continue();
    const t0 = Date.now();
    const res = await route.fetch();
    const body = await res.body();
    const wait = 400 + (body.length / 50_000) * 1000 - (Date.now() - t0);
    if (wait > 0) await new Promise((r) => setTimeout(r, wait));
    await route.fulfill({ response: res, body });
  });
}

test("#572 студия: Slow 3G, iPhone 390×844 — вопрос из библиотеки звучит синтезом; уточнение — синтезом или браузером после 4 с", async ({
  page,
}) => {
  test.skip(test.info().project.name !== "iphone", "медленная сеть — проверка для iPhone");
  test.setTimeout(240_000);
  await page.setViewportSize(SIZE);

  await test.step("библиотека сгенерирована (заглушка tts) — /admin/voice", async () => {
    await adminLogin(page, "/admin");
    await page.goto("/admin/voice");
    await page.getByRole("button", { name: /Сгенерировать библиотеку/ }).click();
    await expect(page.getByText(/Библиотека готова/)).toBeVisible({ timeout: 180_000 });
  });

  await iosAudio(page);
  await countingSynth(page);
  const files: string[] = [];
  page.on("request", (r) => r.url().includes("/storage/v1/object/") && files.push(r.url()));
  await slow3g(page);

  await test.step("новая семья → первый вопрос (приветствие + вопрос банка — библиотека)", async () => {
    await page.goto("/start?pack=koryo");
    await page.getByLabel("Как назовём книгу?").fill(`Книга семьи E2E 3G ${Date.now().toString(36)}`);
    await page.getByLabel("Имя, как зовут в семье").fill("Бабушка Сәуле");
    await agreeConsent(page);
    await page.getByRole("button", { name: "Создать книгу" }).click();
    await expect(page.getByRole("heading", { name: "Книга создана ✓" })).toBeVisible({ timeout: 30_000 });
    await page.getByRole("link", { name: "Записать первый рассказ" }).click();
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible({ timeout: 60_000 });
  });

  await test.step("пока файл качается — «Вопрос · голос готовится»; нажатие (жест) — звучит синтез из библиотеки, браузер молчит", async () => {
    const btn = page.getByRole("button", { name: /голос готовится|Прослушать вопрос/ });
    await expect(btn).toBeVisible({ timeout: 15_000 });
    await shot(page, "05-3g-preparing");
    await btn.click();
    await expect.poll(async () => (await voiceLog(page)).plays.length, { timeout: 30_000 }).toBeGreaterThan(0);
    const log = await voiceLog(page);
    expect(log.plays.every((src) => src.startsWith("blob:"))).toBe(true);
    expect(files.some((u) => u.includes("/object/public/voice-public/clips/"))).toBe(true); // библиотека — постоянная ссылка
    expect(log.spoken).toBe(0); // для библиотеки запасного голоса нет
    await shot(page, "06-3g-library-playing");
  });

  await test.step("ответ → уточнение (живой синтез): звучит синтезом, а если не успел за 4 с — голосом браузера; не оба", async () => {
    const before = await voiceLog(page);
    await page.locator('input[type="file"]').setInputFiles(audioFile("otvet.wav", 1));
    await page.getByRole("button", { name: "Отправить рассказ" }).click();
    await expect(page.getByText("Спасибо! Рассказ сохранён.")).toBeVisible({ timeout: 60_000 });
    await expect
      .poll(
        async () => {
          const l = await voiceLog(page);
          return l.plays.length - before.plays.length + (l.spoken - before.spoken);
        },
        { timeout: 90_000 },
      )
      .toBeGreaterThan(0);
    await page.waitForTimeout(5_000); // запасной голос не должен догнать синтез (и наоборот)
    const after = await voiceLog(page);
    const synth = after.plays.length > before.plays.length;
    const browser = after.spoken > before.spoken;
    expect(synth !== browser).toBe(true);
    await shot(page, "07-3g-followup");
  });
});
