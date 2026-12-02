// #572 (флаг question_voice) — вопрос звучит хорошим голосом (аудио с сервера), а не голосом браузера. В e2e флаги включены
// все (FLAGS_ON не задан), AI_MODE=mock: синтез — короткий тихий WAV из заглушки tts, файлы — в бакете voice локального Supabase.
// Имя *.family.spec.ts — проекты iphone (WebKit, 390×844) и pixel (Chromium).
//
// Звук — заглушка как в iPhone Safari (#413, e2e/support.ts → iosAudio): play() без жеста → NotAllowedError, play() в жесте
// разблокирует элемент; «играет» 4 с, pause() останавливает. Голос браузера — заглушка speechSynthesis со счётчиком.
// Снимки 390×844 — e2e-screens/voice/ (артефакт CI).
import { expect, test, type Page } from "@playwright/test";
import { adminLogin, audioFile, audioLog, fakeMicrophone, iosAudio } from "./support";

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

  await test.step("новая семья → согласие → первый вопрос", async () => {
    await page.goto("/start?pack=koryo");
    await page.getByLabel("Как назовём книгу?").fill(`Книга семьи E2E voice ${Date.now().toString(36)}`);
    await page.getByLabel("Имя, как зовут в семье").fill("Бабушка Сәуле");
    await page.getByRole("button", { name: "Создать книгу" }).click();
    await expect(page.getByRole("heading", { name: "Книга создана ✓" })).toBeVisible();
    await page.getByRole("link", { name: "Начать: согласие на запись" }).click();
    await page.locator('input[type="file"]').setInputFiles(audioFile("soglasie.wav", 4));
    await page.getByRole("button", { name: "Сохранить согласие" }).click();
    await expect(page.getByText("Согласие записано ✓ Спасибо!")).toBeVisible();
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
    expect(log.plays.every((src) => /\/voice\/clips\//.test(src))).toBe(true);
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
  await expect(page.locator("#voice audio")).toHaveCount(12);
  await expect(page.getByRole("button", { name: /Сгенерировать библиотеку/ })).toBeVisible();
  await expect(page.getByRole("heading", { name: "3. Произношение имён и мест" })).toBeVisible();
  await shot(page, "04-admin", false); // страница длинная (84 фразы библиотеки) — WebKit не снимает выше 32 767 px
});
