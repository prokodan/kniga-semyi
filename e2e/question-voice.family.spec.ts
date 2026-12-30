// #572 (флаг question_voice) — вопрос звучит хорошим голосом (аудио с сервера), а не голосом браузера. В e2e флаги включены
// все (FLAGS_ON не задан), AI_MODE=mock: синтез — короткий тихий WAV из заглушки tts, файлы — в бакете voice локального Supabase.
// Проекты iphone-voice (WebKit, 390×844; библиотеку до него готовит e2e/voice-library.setup.ts, #1760) и pixel (Chromium).
//
// #572 студия (02.12): файлы — обработанные MP3 из памяти браузера; библиотека — без запасного голоса (ждём файл), живой
// синтез — до 4 с, потом голос браузера; медленная сеть (Slow 3G) — page.route с задержкой и полосой ~50 КБ/с.
// #593: после «Отправить» — сразу отклик из библиотеки; мостик модели и вопрос — раздельно, подряд без паузы; живой мостик не
// готов за 8 с — нейтральный; пора говорить, а нечего — фраза-ожидание; браузер — только поломка. Медленный живой синтез
// в mock — семья с меткой «[медленный голос]» в названии (e2e/env.ts: задержка 6 с, lib/voice/testing.ts).
// Звук — заглушка как в iPhone Safari (#413, e2e/support.ts → iosAudio): play() без жеста → NotAllowedError, play() в жесте
// разблокирует элемент; «играет» 4 с, pause() останавливает. Голос браузера — заглушка speechSynthesis со счётчиком.
// Снимки 390×844 — e2e-screens/voice/ (артефакт CI).
import { expect, test, type Page } from "@playwright/test";
import { adminLogin, agreeConsent, audioFile, audioLog, fakeMicrophone, iosAudio, SAVED_WAIT, SAVED, startFirstStory } from "./support";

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
    await page.goto("/start?country=KZ&pack=koryo");
    await page.getByLabel("Как назовём книгу?").fill(`Книга семьи E2E voice ${Date.now().toString(36)}`);
    await page.getByLabel("Имя, как зовут в семье").fill("Бабушка Сәуле");
    await agreeConsent(page);
    await page.getByRole("button", { name: "Создать книгу" }).click();
    await expect(page.getByRole("heading", { name: "Книга создана ✓" })).toBeVisible();
    await startFirstStory(page);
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
    // #556: кнопка крупная — для пожилого человека (≥ 56 px) и во всю ширину
    const box = (await listen.boundingBox())!;
    // #1728: 56 px кнопки браузер отдаёт дробью (55,99997 — координаты в 1/64 px), поэтому порог с допуском, как в соседних спеках
    expect(box.height).toBeGreaterThanOrEqual(55.5);
    expect(box.width).toBeGreaterThan(300);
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

test("#556: «Продолжить запись» после оплаты — нажатие разблокирует звук, первый вопрос звучит сам, без «▶»", async ({ page }) => {
  await page.setViewportSize(SIZE);
  await iosAudio(page);
  await countingSynth(page);
  const listen = page.getByRole("button", { name: "▶ Прослушать вопрос" });

  await test.step("новая семья → экран интервью", async () => {
    await page.goto("/start?country=KZ&pack=koryo");
    await page.getByLabel("Как назовём книгу?").fill(`Книга семьи E2E 556 ${Date.now().toString(36)}`);
    await page.getByLabel("Имя, как зовут в семье").fill("Дедушка Ерлан");
    await agreeConsent(page);
    await page.getByRole("button", { name: "Создать книгу" }).click();
    await expect(page.getByRole("heading", { name: "Книга создана ✓" })).toBeVisible();
    await startFirstStory(page);
    await page.waitForURL(/\/record\//);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible({ timeout: 30_000 });
  });
  const token = /\/record\/([^/?#]+)/.exec(page.url())![1]!;

  await test.step("страница оплаты открыта заново (новый документ — звук под запретом) → «Оплатить (демо)» → «Продолжить запись»", async () => {
    await page.goto(`/checkout/${token}?from=record`);
    expect((await voiceLog(page)).plays).toHaveLength(0);
    await page.getByRole("button", { name: "Оплатить (демо)" }).click();
    await expect(page.getByRole("heading", { name: "Спасибо! Книга заказана (демо) ✓" })).toBeVisible();
    await page.getByRole("link", { name: "Продолжить запись" }).click();
    await page.waitForURL(/\/record\//);
  });

  await test.step("вопрос звучит сам хорошим голосом: без «▶ Прослушать вопрос» и без голоса браузера", async () => {
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible({ timeout: 30_000 });
    // лог звука не обнулился — документ тот же (переход клиентский): разблокированный в нажатии элемент играет вопрос
    await expect.poll(async () => (await voiceLog(page)).plays.length, { timeout: 20_000 }).toBeGreaterThan(0);
    const log = await voiceLog(page);
    expect(log.plays.every((src) => src.startsWith("blob:"))).toBe(true);
    expect(log.spoken).toBe(0);
    await expect(listen).toBeHidden();
    await shot(page, "05-continue-autoplay");
  });

  await test.step("книга уже оплачена (кнопка с сервера): то же — вопрос звучит сам", async () => {
    await page.goto(`/checkout/${token}?from=record`);
    await expect(page.getByText(/Оплачено \(демо\) ✓/)).toBeVisible();
    await page.getByRole("link", { name: "Продолжить запись" }).first().click();
    await page.waitForURL(/\/record\//);
    await expect.poll(async () => (await voiceLog(page)).plays.length, { timeout: 20_000 }).toBeGreaterThan(0);
    expect((await voiceLog(page)).spoken).toBe(0);
    await expect(listen).toBeHidden();
  });
});

test("/admin/voice: без выбора моделей — основная база и диктор аудиокниги; путь синтеза, библиотека, произношение", async ({ page }) => {
  test.setTimeout(180_000);
  await page.setViewportSize(SIZE);
  await adminLogin(page, "/admin"); // /admin/voice без входа уводит на пульт с PIN
  await page.goto("/admin/voice");
  await expect(page.getByRole("heading", { name: "Голос вопросов" })).toBeVisible();
  // [А4] моделей и проб больше нет: одна карточка про голос вопросов, вторая — про диктора книги
  await expect(page.getByRole("button", { name: /пробы|скорость/i })).toHaveCount(0);
  await expect(page.locator("#voice").getByText(/Flash-Lite|OpenAI|gpt-4o/)).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Основная база — женский голос" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Диктор аудиокниги — мужской или женский" })).toBeVisible();
  const narrator = page.locator("[data-narrator]");
  await expect(narrator.getByRole("radio")).toHaveCount(3);
  await expect(narrator.getByRole("radio", { name: /По рассказчику/ })).toBeChecked(); // ничего не меняли — как было
  const save = narrator.getByRole("button", { name: "Сохранить диктора" });
  expect((await save.boundingBox())!.height).toBeGreaterThanOrEqual(47.5);
  // каким путём идёт синтез (в e2e — заглушка ИИ; в бою — «через Vertex» / «ключ Gemini API»)
  await expect(page.locator("[data-route-now]")).toHaveText("заглушка ИИ");
  await expect(page.getByRole("heading", { name: /4\./ })).toBeVisible();
  await expect(page.locator("[data-share]").first()).toBeVisible(); // доля синтез / браузер, цель ≥ 90 %
  // #578: генерация — на сервере (кнопка «Запустить / Продолжить на сервере» или, пока идёт запуск соседнего теста, «Сервер озвучивает…»)
  await expect(page.getByRole("button", { name: /на сервере|Сервер озвучивает/ })).toBeVisible();
  await expect(page.locator("[data-server-progress]")).toContainText(/готово \d+ из \d+ фраз · упало \d+ · осталось \d+/);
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

test("#593: Slow 3G, iPhone 390×844 — мостик + вопрос из библиотеки звучат синтезом; следующий вопрос — синтезом, браузер молчит", async ({
  page,
}) => {
  test.skip(test.info().project.name === "pixel", "медленная сеть — проверка для iPhone: идёт в iphone-voice");
  test.setTimeout(240_000);
  await page.setViewportSize(SIZE);

  await test.step("библиотека сгенерирована на сервере (#578: «Запустить на сервере», заглушка tts) — /admin/voice", async () => {
    await adminLogin(page, "/admin");
    await page.goto("/admin/voice");
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0); // #2102: вбок не едет
    // запуск мог уже начать соседний проект (pixel) — тогда кнопка занята, а прогресс идёт
    const start = page.getByRole("button", { name: /Запустить на сервере|Продолжить на сервере/ });
    if (await start.isVisible().catch(() => false)) await start.click();
    // цепочка серверных функций /api/voice/library идёт сама; страница только показывает прогресс: готово / упало / осталось / $
    await expect(page.locator("[data-server-progress]")).toContainText(/На сервере: готово · готово (\d+) из \1 фраз · упало 0 · осталось 0 · /, { timeout: 180_000 });
    await expect(page.locator("[data-server-progress]")).toContainText("$");
    await shot(page, "06-server-library", false);
  });

  await test.step("выбор дубля без перезагрузки: три фразы подряд, не дожидаясь ответа, — всё сохранено; после перезагрузки выбор на месте", async () => {
    await page.reload();
    const pickers = page.locator("[data-take-picker]");
    await expect(pickers.first()).toBeVisible({ timeout: 30_000 });
    const radio = (phrase: number, take: number) => pickers.nth(phrase).getByRole("radio").nth(take);
    const state = (phrase: number) => pickers.nth(phrase).locator("[data-take-state]");
    /** Вернуть первый дубль (и в начале — на случай повтора теста, и в конце: следующие шаги слушают библиотеку) */
    const reset = async () => {
      for (const p of [0, 1, 2]) {
        if (await radio(p, 0).isChecked()) continue;
        await radio(p, 0).check();
        await expect(state(p)).toHaveText("Сохранено: играет вариант 1 ✓", { timeout: 20_000 });
      }
    };
    await reset();
    // отметка в окне: полная перезагрузка страницы её сотрёт
    await page.evaluate(() => ((window as unknown as { __same?: boolean }).__same = true));
    const url = page.url();
    // быстро, подряд: у первой фразы — дубль 2, затем передумали — дубль 3; у второй — дубль 2; у третьей — дубль 3
    await radio(0, 1).check();
    await radio(0, 2).check();
    await radio(1, 1).check();
    await radio(2, 2).check();
    await expect(state(0)).toHaveText("Сохранено: играет вариант 3 ✓", { timeout: 20_000 });
    await expect(state(1)).toHaveText("Сохранено: играет вариант 2 ✓", { timeout: 20_000 });
    await expect(state(2)).toHaveText("Сохранено: играет вариант 3 ✓", { timeout: 20_000 });
    expect(await page.evaluate(() => (window as unknown as { __same?: boolean }).__same)).toBe(true); // страница не перезагружалась
    expect(page.url()).toBe(url);
    await shot(page, "06-take-picked", false);
    await page.reload();
    await expect(radio(0, 2)).toBeChecked({ timeout: 30_000 });
    await expect(radio(1, 1)).toBeChecked();
    await expect(radio(2, 2)).toBeChecked();
    await reset();
  });

  await iosAudio(page);
  await countingSynth(page);
  const files: string[] = [];
  page.on("request", (r) => r.url().includes("/storage/v1/object/") && files.push(r.url()));
  await slow3g(page);

  await test.step("новая семья → первый вопрос (мостик-приветствие + вопрос банка — оба из библиотеки)", async () => {
    await page.goto("/start?country=KZ&pack=koryo");
    // П3 № 6: словарь — отдельный файл, на такой сети он доходит уже после load. Нажатие «Позже» до гидрации пропало бы (поля и
    // галочки форма переносит, #819 / #833, кнопку — нет); здесь проверяем голос, а не скорость JS
    await expect(page.locator("form[data-ready]")).toHaveCount(1, { timeout: 30_000 });
    await page.getByLabel("Как назовём книгу?").fill(`Книга семьи E2E 3G ${Date.now().toString(36)}`);
    await page.getByLabel("Имя, как зовут в семье").fill("Бабушка Сәуле");
    await agreeConsent(page);
    await page.getByRole("button", { name: "Создать книгу" }).click();
    await expect(page.getByRole("heading", { name: "Книга создана ✓" })).toBeVisible({ timeout: 30_000 });
    await startFirstStory(page);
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

  await test.step("ответ → мостик модели (живой синтез) + вопрос банка: звучит синтезом, голос браузера молчит", async () => {
    const before = await voiceLog(page);
    await page.locator('input[type="file"]').setInputFiles(audioFile("otvet.wav", 1));
    await page.getByRole("button", { name: "Отправить рассказ" }).click();
    await expect(page.getByText(SAVED)).toBeVisible(SAVED_WAIT);
    await expect
      .poll(
        async () => {
          const l = await voiceLog(page);
          return l.plays.length - before.plays.length + (l.spoken - before.spoken);
        },
        { timeout: 90_000 },
      )
      .toBeGreaterThan(0);
    await page.waitForTimeout(9_000); // дольше порога 8 с: запасной голос не должен догнать синтез
    const after = await voiceLog(page);
    expect(after.plays.length).toBeGreaterThan(before.plays.length);
    expect(after.spoken).toBe(before.spoken);
    await shot(page, "07-3g-followup");
  });
});

test("#593: отклик сразу после ответа; живой синтез готовится 6 с (iPhone 390×844) — фраза-ожидание, затем синтез; браузер молчит", async ({
  page,
}) => {
  test.skip(test.info().project.name === "pixel", "проверка для iPhone: идёт в iphone-voice");
  test.setTimeout(240_000);
  await page.setViewportSize(SIZE);

  await test.step("библиотека с откликами, фразами-ожиданиями и нейтральными мостиками (заглушка tts)", async () => {
    await adminLogin(page, "/admin");
    await page.goto("/admin/voice");
    // запасной способ (из вкладки) — под спойлером; основной — «Запустить на сервере» (тест Slow 3G)
    await page.getByText("Запасной способ: генерировать из этой вкладки").click();
    await page.getByRole("button", { name: /Озвучить все фразы/ }).click();
    await expect(page.getByText(/Библиотека готова/)).toBeVisible({ timeout: 180_000 });
  });

  await iosAudio(page);
  await countingSynth(page);

  await test.step("семья с меткой «[медленный голос]» → первый вопрос (библиотека, без задержки)", async () => {
    await page.goto("/start?country=KZ&pack=koryo");
    await page.getByLabel("Как назовём книгу?").fill(`Книга E2E [медленный голос] ${Date.now().toString(36)}`);
    await page.getByLabel("Имя, как зовут в семье").fill("Бабушка Сәуле");
    await agreeConsent(page);
    await page.getByRole("button", { name: "Создать книгу" }).click();
    await expect(page.getByRole("heading", { name: "Книга создана ✓" })).toBeVisible({ timeout: 30_000 });
    await startFirstStory(page);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible({ timeout: 60_000 });
    const btn = page.getByRole("button", { name: /голос готовится|Прослушать вопрос/ });
    await expect(btn).toBeVisible({ timeout: 15_000 });
    await btn.click(); // жест: дальше звук идёт сам
    await expect.poll(async () => (await voiceLog(page)).plays.length, { timeout: 30_000 }).toBeGreaterThan(0);
    expect((await voiceLog(page)).spoken).toBe(0);
    await page.waitForTimeout(5_000); // вопрос отзвучал, предзагрузка (отклики, фразы-ожидания) — в памяти
  });

  await test.step("«Отправить рассказ» → сразу отклик; уточнение (живой синтез) готовится 6 с → фраза-ожидание («голос готовится»), затем синтез", async () => {
    const before = await voiceLog(page);
    const added = async () => (await voiceLog(page)).plays.length - before.plays.length;
    await page.locator('input[type="file"]').setInputFiles(audioFile("otvet.wav", 1));
    await page.getByRole("button", { name: "Отправить рассказ" }).click();
    await expect.poll(added, { timeout: 3_000 }).toBe(1); // отклик — сразу, пока идут расшифровка и выбор вопроса
    await expect(page.getByText(SAVED)).toBeVisible(SAVED_WAIT);
    // отклик отзвучал, уточнения (короткий ответ в mock) ещё нет — фраза-ожидание; кнопка «голос готовится», а с флагом
    // voice_sync (U2, в e2e включены все флаги) — ещё экран ожидания: вопрос появится под голос (e2e/voice-sync.family.spec.ts)
    await expect.poll(added, { timeout: 15_000 }).toBe(2);
    await expect(page.getByText("Слушаем ваш рассказ и готовим следующий вопрос…").or(page.getByRole("button", { name: /голос готовится/ }))).toBeVisible();
    await shot(page, "08-filler-preparing");
    // затем — уточнение синтезом
    await expect.poll(added, { timeout: 20_000 }).toBe(3);
    await page.waitForTimeout(3_000);
    const after = await voiceLog(page);
    expect(after.plays.slice(before.plays.length).every((src) => src.startsWith("blob:"))).toBe(true);
    expect(after.spoken).toBe(before.spoken); // голос браузера молчит
    await shot(page, "09-filler-then-synth");
  });

  await test.step("поправка 02.12: замер по этапам от нажатия «Отправить» — /admin/voice, «4. Как прозвучали вопросы»", async () => {
    await page.goto("/admin/voice");
    const stages = page.locator('[data-stages="7"]');
    await expect(stages).toBeVisible({ timeout: 30_000 });
    // запись загружена → отклик → текст пришёл → вопрос зазвучал: у каждого — медиана и 90 %
    for (const key of ["upload", "ack", "text", "question"]) await expect(stages.locator(`[data-stage="${key}"]`)).toContainText(/\d+\.\d с · \d+\.\d с/);
    await stages.scrollIntoViewIfNeeded();
    await shot(page, "10-admin-stages", false);
  });
});

test("#630 (б): расшифровка зависла — первые ≈ 10 с на экране ожидания индикатор, потом «Дальше, не ждать»", async ({ page }) => {
  test.skip(test.info().project.name === "pixel", "один проект (iphone-voice): проверяем отсчёт, а не вёрстку");
  test.setTimeout(150_000);
  await page.setViewportSize(SIZE);
  await iosAudio(page);
  await countingSynth(page);

  await page.goto("/start?country=KZ&pack=koryo");
  await page.getByLabel("Как назовём книгу?").fill(`Книга семьи E2E ожидание ${Date.now().toString(36)}`);
  await page.getByLabel("Имя, как зовут в семье").fill("Бабушка Роза");
  await agreeConsent(page);
  await page.getByRole("button", { name: "Создать книгу" }).click();
  await expect(page.getByRole("heading", { name: "Книга создана ✓" })).toBeVisible({ timeout: 30_000 });
  await startFirstStory(page);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible({ timeout: 60_000 });

  // «расшифровка зависла»: ответ ручки answer придерживаем на 14 с — дольше, чем экран показывает только индикатор
  const HOLD_MS = 14_000;
  await page.route(/\/api\/sessions\/[^/]+\/answer/, async (route) => {
    await new Promise((r) => setTimeout(r, HOLD_MS));
    await route.continue().catch(() => {});
  });

  await page.locator('input[type="file"]').setInputFiles(audioFile("otvet.wav", 1));
  await page.getByRole("button", { name: "Отправить рассказ" }).click();
  await expect(page.getByText("Слушаем ваш рассказ и готовим следующий вопрос…")).toBeVisible({ timeout: 60_000 });
  const t0 = Date.now();
  const skip = page.getByRole("button", { name: "Дальше, не ждать" });

  await test.step("сразу и через 6 с — индикатор, кнопки нет", async () => {
    await expect(page.locator("[data-wait-indicator]")).toBeVisible();
    await expect(skip).toHaveCount(0);
    await shot(page, "08-wait-indicator");
    await page.waitForTimeout(6_000);
    await expect(page.locator("[data-wait-indicator]")).toBeVisible();
    await expect(skip).toHaveCount(0);
  });

  await test.step("через ≈ 10 с — кнопка вместо индикатора, не раньше", async () => {
    await expect(skip).toBeVisible({ timeout: 8_000 });
    expect(Date.now() - t0).toBeGreaterThan(8_000); // t0 снят чуть позже открытия экрана — запас 2 с
    await expect(page.locator("[data-wait-indicator]")).toHaveCount(0);
    await shot(page, "09-wait-skip");
  });

  await test.step("ответ дошёл — экран ожидания закрылся, интервью идёт дальше", async () => {
    await expect(page.getByText("Слушаем ваш рассказ и готовим следующий вопрос…")).toHaveCount(0, { timeout: 60_000 });
    await expect(skip).toHaveCount(0);
  });
  await page.unroute(/\/api\/sessions\/[^/]+\/answer/);
});

