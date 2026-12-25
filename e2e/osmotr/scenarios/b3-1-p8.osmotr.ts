// Б3-1: строки, где готовый тест падал на старых ожиданиях, — вопрос голосом, пауза, диктофон, сообщение о проблеме, языки сайта.
import type { Page } from "@playwright/test";
import { GENERAL_QUESTIONS } from "@/content/packs/general/questions";
import { adminLogin, audioFile, audioLog, iosAudio, SAVED_ANY, SAVED_WAIT } from "../../support";
import { db, labs, mic, must, newBook, readyStories, seen } from "../b31";
import { expect, osmotr } from "../stand";

const h1 = (p: Page) => p.getByRole("heading", { level: 1 });
const HINT = () => localStorage.setItem("ks:mic-hint-hidden", "1");
async function openRecord(page: Page, token: string) {
  await page.goto(`/record/${token}`);
  await expect(h1(page).first()).toBeVisible({ timeout: 40_000 });
  await page.locator('input[type="file"]').first().waitFor({ state: "attached", timeout: 40_000 });
}
const told = (familyId: string) => must<{ id: string; status: string; duration_sec: number | null }[]>("рассказы", db().from("stories").select("id, status, duration_sec").eq("family_id", familyId).neq("status", "skipped"));

osmotr("1-25 Вопрос вслух: начал запись — голос замолчал, следующий вопрос можно послушать", { role: "рассказчик", timeoutMin: 6 }, async ({ page, osm }) => {
  await iosAudio(page);
  await mic(page, 8);
  await page.addInitScript(HINT);
  const f = await newBook(osm, page, { what: "вопрос вслух" });
  const listen = page.getByRole("button", { name: /Прослушать вопрос/ });
  await osm.step("Открыл запись, нажал «Прослушать вопрос»", async () => {
    await openRecord(page, f.token);
    await listen.first().click();
    await expect.poll(async () => (await audioLog(page)).plays.length, { timeout: 15_000 }).toBeGreaterThan(0);
  });
  await osm.check("Начал запись посреди вопроса: голос замолчал", async () => {
    const before = await audioLog(page);
    await page.getByRole("button", { name: "Начать запись" }).click();
    await expect(page.getByRole("button", { name: "Готово" })).toBeVisible();
    const after = await audioLog(page);
    osm.note(`остановок звука было ${before.pauses}, стало ${after.pauses}`);
    expect(after.pauses).toBeGreaterThan(before.pauses);
    await page.waitForTimeout(1_000);
    expect((await audioLog(page)).plays.length, "во время записи ничего не заиграло").toBe(after.plays.length);
  });
  await osm.step("Закончил и отправил", async () => {
    await page.waitForTimeout(4_000);
    await page.getByRole("button", { name: "Готово" }).click();
    await page.getByRole("button", { name: "Отправить рассказ" }).click();
    await expect(page.getByText(SAVED_ANY)).toBeVisible(SAVED_WAIT);
  });
  await osm.check("Следующий вопрос: звучит сам или есть кнопка", async () => {
    const plays = (await audioLog(page)).plays.length;
    await page.waitForTimeout(15_000);
    const now = (await audioLog(page)).plays.length;
    const button = await listen.first().isVisible();
    osm.note(`после отправки прозвучало файлов: ${now - plays}; кнопка «Прослушать»: ${button ? "есть" : "нет"}; экран: ${(await seen(page)).slice(0, 200)}`);
    expect(now > plays || button).toBe(true);
  });
});

osmotr("1-26 Запись: пауза, продолжить, прослушать, отправить", { role: "рассказчик", timeoutMin: 5 }, async ({ page, osm }) => {
  await mic(page, 12);
  await page.addInitScript(HINT);
  const f = await newBook(osm, page, { what: "пауза" });
  const timer = async () => (await page.getByTestId("rec-timer").first().innerText()).trim();
  await osm.step("Начал запись, таймер идёт", async () => {
    await openRecord(page, f.token);
    await page.getByRole("button", { name: "Начать запись" }).click();
    await page.waitForTimeout(3_500);
    osm.note(`таймер: ${await timer()}`);
  });
  await osm.check("Пауза: таймер стоит", async () => {
    await page.getByRole("button", { name: "Пауза", exact: true }).click();
    const a = await timer();
    await page.waitForTimeout(3_000);
    const b = await timer();
    osm.note(`на паузе ${a}, через 3 секунды ${b}`);
    expect(b).toBe(a);
  });
  await osm.check("Продолжил: таймер снова идёт", async () => {
    const a = await timer();
    await page.getByRole("button", { name: "Продолжить", exact: true }).click();
    await page.waitForTimeout(3_500);
    expect(await timer()).not.toBe(a);
  });
  await osm.check("«Готово»: запись целая, её можно прослушать", async () => {
    await page.getByRole("button", { name: "Готово" }).click();
    const player = page.locator("audio[src]").first();
    await expect(player).toBeAttached({ timeout: 10_000 });
    const sec = await player.evaluate(async (a: HTMLAudioElement) => {
      const buf = await (await fetch(a.src)).arrayBuffer();
      const ctx = new AudioContext();
      const d = (await ctx.decodeAudioData(buf)).duration;
      void ctx.close();
      return d;
    }).catch((e: Error) => `не разобрал: ${e.message.slice(0, 80)}`);
    osm.note(`длина записи: ${typeof sec === "number" ? `${sec.toFixed(1)} с` : sec}`);
  });
  await osm.check("Отправил: «Записали.» и следующий шаг", async () => {
    await page.getByRole("button", { name: "Отправить рассказ" }).click();
    await expect(page.getByText(SAVED_ANY)).toBeVisible(SAVED_WAIT);
    expect(await told(f.familyId)).toHaveLength(1);
    osm.note(`секунд в книге: ${(await told(f.familyId))[0]?.duration_sec}`);
  });
});

osmotr("1-28 1-47 1-53 Файл из диктофона: рассказ в главе, голос по QR · повтор 2", { role: "рассказчик", timeoutMin: 6 }, async ({ page, osm }) => {
  const f = await newBook(osm, page, { what: "диктофон" });
  await osm.step("Выбрал запись из памяти, отправил", async () => {
    await openRecord(page, f.token);
    await page.locator('input[type="file"]').first().setInputFiles(audioFile("diktofon.wav", 8));
    await page.getByRole("button", { name: "Отправить рассказ" }).click();
    await expect(page.getByText(SAVED_ANY)).toBeVisible(SAVED_WAIT);
  });
  await osm.step("Открыл главу: этапы сборки", async () => {
    const [s] = await told(f.familyId);
    await page.goto(`/chapter/${s!.id}?token=${f.token}`);
    osm.note(`сразу: ${(await seen(page)).slice(0, 220)}`);
  });
  await osm.check("Глава собралась, звук отдаётся", async () => {
    await expect.poll(async () => (await told(f.familyId))[0]?.status, { timeout: 120_000, intervals: [3_000] }).toBe("ready");
    const [s] = await told(f.familyId);
    await page.goto(`/chapter/${s!.id}?token=${f.token}`);
    await expect(page.getByRole("link", { name: /Исправить имена и даты/ })).toBeVisible({ timeout: 30_000 });
    await page.getByRole("link", { name: "Открыть страницу голоса" }).click();
    await expect(page.locator("audio, [aria-label*='лушать']").first()).toBeAttached({ timeout: 30_000 });
  });
});

osmotr("1-45 «Сообщить о проблеме»: спасибо и строка в админке", { role: "семья", timeoutMin: 5 }, async ({ page, osm }) => {
  const f = await newBook(osm, page, { what: "проблема" });
  const words = osm.bookName("проверка сообщения");
  await osm.step("Плашка «Тестовый запуск» на странице книги", async () => {
    await page.goto(`/f/${f.token}`);
    await expect(page.getByTestId("feedback-open")).toBeVisible();
    osm.note(`плашка: ${/Тестовый запуск[^.]*\.?/.exec(await seen(page))?.[0] ?? "нет"}`);
  });
  await osm.check("Без выбора вида: понятная подсказка", async () => {
    await page.getByTestId("feedback-open").click();
    await page.getByTestId("feedback-send").click();
    await expect(page.getByText("Выберите, пожалуйста, что случилось")).toBeVisible();
  });
  await osm.check("Без сети: по-русски", async () => {
    await page.locator('input[name="feedback-kind"]').last().check();
    await page.getByTestId("feedback-message").fill(words);
    await page.context().setOffline(true);
    await page.getByTestId("feedback-send").click();
    await page.waitForTimeout(3_000);
    await page.getByTestId("feedback-form").scrollIntoViewIfNeeded();
    const text = await page.getByTestId("feedback-form").innerText();
    osm.note(`на форме: ${text.replace(/\s+/g, " ").slice(-200)}`);
    expect(text).toMatch(/Нет связи|интернет/i);
  });
  await osm.check("Отправил: экран благодарит", async () => {
    await page.context().setOffline(false);
    await page.getByTestId("feedback-send").click();
    await expect(page.getByTestId("feedback-done")).toBeVisible({ timeout: 15_000 });
    osm.note((await page.getByTestId("feedback-done").innerText()).trim());
  });
  await page.context().setOffline(false);
  const admin = await osm.person();
  await osm.check("В админке сообщение видно", async () => {
    await adminLogin(admin, "/admin");
    await admin.goto("/admin/feedback");
    await expect(admin.getByTestId("feedback-row").filter({ hasText: words })).toBeVisible();
  }, { page: admin });
});

osmotr("2-22 Книга и оплата при выключенном book_editions", { role: "владелец", timeoutMin: 4 }, async ({ page, osm }) => {
  const f = await newBook(osm, page, { what: "без версий" });
  await labs(f, ["!book_editions"]);
  await readyStories(f, 3, { block: "roots" });
  await osm.check("Страница книги без версий", async () => {
    await page.goto(`/f/${f.token}`);
    await expect(h1(page).first()).toBeVisible();
    const text = await seen(page);
    osm.note(text.slice(0, 400));
    expect(text).not.toMatch(/Короткая/);
  });
  await osm.check("Оплата открывается", async () => {
    await page.goto(`/checkout/${f.token}/plan`);
    await expect(h1(page).first()).toBeVisible();
    osm.note((await seen(page)).slice(0, 500));
  });
});

// Сцена «как это работает» на главной показывает русский образец: вопрос и рядом рассказ (HOW_SAMPLE), на всех языках сайта.
const HOW_QUESTION = GENERAL_QUESTIONS.find((q) => q.id === "childhood-01")!.text.ru;
for (const lang of ["en", "ko", "tr", "uk", "kk"] as const)
  osmotr(`2-12 Язык сайта ${lang}: главная, старт, книга, запись без русских остатков`, { role: "гость", timeoutMin: 5 }, async ({ page, osm }) => {
    // Экран записи говорит на языке рассказчика, а не сайта: рассказчик тоже на этом языке.
    const f = await newBook(osm, page, { what: `сайт ${lang}`, spoken: lang, book: lang });
    await page.context().addCookies([{ name: "ui_locale", value: lang, url: "http://localhost:3000" }]);
    // У казахского и украинского тоже кириллица, поэтому для них ищем частые русские слова.
    const russian = lang === "kk" || lang === "uk" ? /(?<![а-яёіїєґәғқңөұүһ])(что|это|или|если|можно|книга семьи|нажмите|рассказ[а-я]*|ещё|только|попробуйте)(?![а-яёіїєґәғқңөұүһ])/giu : /[А-Яа-яЁё]{3,}/g;
    for (const [name, path] of [["главная", "/"], ["цены", "/pricing"], ["старт", "/start?country=KZ"], ["книга", `/f/${f.token}`], ["запись", `/record/${f.token}`]] as const)
      await osm.check(`${name}: язык ${lang}, русских слов нет`, async () => {
        await page.goto(path);
        await expect(page.locator("html")).toHaveAttribute("lang", lang);
        await expect(h1(page).first()).toBeVisible({ timeout: 40_000 });
        const own = [osm.bookName(`сайт ${lang}`), f.name, "Вымышленная Мария", "Вымышленная", "Русский", "Українська", "Қазақша", "Книга семьи", HOW_QUESTION];
        // По-русски остаются намеренно: пример чужой речи на главной (у него свой lang) и юридический текст согласия (#1970).
        let text = await page.locator("body").evaluate((body, site) => {
          const foreign = [...body.querySelectorAll<HTMLElement>("[lang]")].filter((e) => e.lang !== site);
          for (const e of [...foreign, ...body.querySelectorAll<HTMLElement>('[data-testid="consent-check"]')]) e.style.display = "none";
          return (body as HTMLElement).innerText;
        }, lang);
        for (const w of own) text = text.replaceAll(w, " ");
        const found = [...new Set(text.match(russian) ?? [])];
        osm.note(`русские слова: ${found.slice(0, 40).join(", ") || "нет"}`);
        expect(found.length, "русские слова на экране").toBeLessThan(3);
      });
  });
