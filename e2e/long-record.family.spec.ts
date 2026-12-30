// #677 D (флаг long_record; в e2e включены все флаги): запись не обрывается на 5:00.
// Часы записи ускорены в 50 раз (e2e/long-record.mic.ts): 5 минут записи = 6 секунд теста.
//  1. до 5:00 — предел «/ 5:00»; после — таймер цвета токена jade, предел «/ 20:00», «Можете продолжать рассказ — до 20 минут»;
//  2. первая часть (5 минут) уходит на сервер сразу, по ходу записи (POST /api/stories/parts → 202);
//  3. «Готово» на ≈ 5:30 → запись из двух частей; POST /api/stories несёт обе, расшифровка истории — склейка двух частей;
//  4. вторая запись (часы × 200) — на 20:00 мягкая остановка с текстом, четыре части.
//  5. #692: страницу закрыли до «Отправить» — при возврате все части на месте и уходят одним рассказом.
// Имя *.family.spec.ts — проекты iphone (WebKit) и pixel (Chromium). Снимки 390×844 — e2e-screens/long-record/.
import { readFileSync } from "node:fs";
import { expect, test, type Page, type Request } from "@playwright/test";
import { agreeConsent, continueAfterChapter, SAVED_WAIT, SAVED, startFirstStory } from "./support";
import { fastMicrophone, tokenColor } from "./long-record.mic";

/** Черновик записи (#65): предложение отправить то, что осталось на телефоне */
const RESTORED = /Нашли запись, которую вы не успели отправить/;
const SIZE = { width: 390, height: 844 } as const;
const FIXTURE = (JSON.parse(readFileSync("fixtures/ai/transcribe.json", "utf8")) as { text: string }).text.trim();

/** Д3a: цвета v3 объявлены через @theme inline — переменной --color-<имя> нет; значение — в --v3-<имя> под data-design="v3". */
function v3TokenColor(page: Page, token: string): Promise<string> {
  return page.evaluate((name) => {
    const probe = document.createElement("span");
    probe.style.color = `var(--v3-${name})`;
    document.body.append(probe);
    const color = getComputedStyle(probe).color;
    probe.remove();
    return color;
  }, token);
}

async function shot(page: Page, name: string) {
  await page.screenshot({ path: `e2e-screens/long-record/${test.info().project.name}-${name}.jpg`, type: "jpeg", quality: 60, fullPage: true });
}

test("длинная запись: после 5:00 запись продолжается — два куска, расшифровка склеена, плашка и цвет таймера", async ({ page }) => {
  await page.setViewportSize(SIZE);
  await fastMicrophone(page, 50);
  const partCalls: Request[] = [];
  page.on("request", (r) => {
    if (r.method() === "POST" && new URL(r.url()).pathname === "/api/stories/parts") partCalls.push(r);
  });

  await test.step("старт и согласие", async () => {
    await page.goto("/start?country=KZ&pack=koryo");
    await page.getByLabel("Как назовём книгу?").fill(`Книга семьи E2E long ${Date.now().toString(36)}`);
    await page.getByLabel("Имя, как зовут в семье").fill("Бабушка Мария");
    await agreeConsent(page);
    await page.getByRole("button", { name: "Создать книгу" }).click();
    await expect(page.getByRole("heading", { name: "Книга создана ✓" })).toBeVisible();
    await startFirstStory(page);
    await page.waitForURL(/\/record\//);
  });
  const token = new URL(page.url()).pathname.split("/").pop()!;
  const h1 = page.getByRole("heading", { level: 1 });
  const timer = page.getByTestId("rec-timer");
  const limit = page.getByTestId("rec-limit").locator("span");
  const hint = page.getByTestId("rec-continue");
  let question = "";
  // Д3a (флаг design_v3): на тёмном экране записи v3 таймер светлый (paper), после 5:00 — copper-light; без флага — ink → jade
  const v3 = (await page.locator("html").getAttribute("data-design")) === "v3";
  const before = v3 ? "paper" : "ink";
  const after = () => (v3 ? v3TokenColor(page, "copper-light") : tokenColor(page, "jade"));

  await test.step("до 5:00 — обычная запись с пределом 5:00", async () => {
    await expect(page.getByRole("button", { name: "Начать запись" })).toBeVisible({ timeout: 30_000 });
    question = (await h1.textContent())!.trim();
    await page.getByRole("button", { name: "Начать запись" }).click();
    await expect(page.getByRole("button", { name: "Готово" })).toBeVisible();
    await expect(timer).toHaveAttribute("data-extended", "false");
    await expect(limit.nth(0)).toHaveText("/ 5:00");
    await expect(limit.nth(0)).toHaveCSS("opacity", "1");
    await expect(hint).toHaveCSS("opacity", "0");
    await expect(timer).toHaveCSS("color", await tokenColor(page, before));
    await shot(page, "01-before-5-00");
  });

  await test.step("после 5:00 — цвет таймера, предел 20:00, «Можете продолжать рассказ»; первый кусок уже на сервере", async () => {
    const firstPart = page.waitForResponse((r) => r.request().method() === "POST" && new URL(r.url()).pathname === "/api/stories/parts", { timeout: 30_000 });
    await expect(timer).toHaveAttribute("data-extended", "true", { timeout: 20_000 });
    await expect(page.getByRole("button", { name: "Готово" })).toBeVisible(); // запись не остановилась
    await expect(hint).toHaveText("Можете продолжать рассказ — до 20 минут");
    await expect(hint).toHaveCSS("opacity", "1"); // плавное появление закончилось
    await expect(limit.nth(1)).toHaveText("/ 20:00");
    await expect(limit.nth(1)).toHaveCSS("opacity", "1");
    await expect(limit.nth(0)).toHaveCSS("opacity", "0");
    await expect(timer).toHaveCSS("color", await after()); // токен из app/globals.css
    const res = await firstPart;
    expect(res.status()).toBe(202);
    const sent = res.request().postDataJSON() as { index: number; durationSec: number; path: string };
    expect(sent.index).toBe(0);
    expect(sent.durationSec).toBeGreaterThanOrEqual(300);
    expect(sent.durationSec).toBeLessThan(400);
    await shot(page, "02-after-5-00");
  });

  let storyId = "";
  await test.step("«Готово» → запись из двух частей; отправка несёт обе части", async () => {
    await expect(timer).toHaveText(/^5:[2-5]\d$|^[6-9]:/, { timeout: 15_000 }); // вторая часть длиннее 3 с — не «короткий ответ» заглушки
    await page.getByRole("button", { name: "Готово" }).click();
    await page.getByTestId("record-auto-cancel").click(); // #816 (send_on_done): «Готово» отправляет само; здесь смотрим карточку записи
    await expect(page.getByText(/Запись готова/)).toBeVisible();
    await expect(page.getByText("Часть 1 из 2")).toBeVisible();
    await expect(page.locator("audio")).toHaveCount(1);
    await shot(page, "03-two-parts");
    const created = page.waitForResponse((r) => r.request().method() === "POST" && new URL(r.url()).pathname === "/api/stories");
    await page.getByRole("button", { name: "Отправить рассказ" }).click();
    const res = await created;
    expect(res.status()).toBe(201);
    const body = res.request().postDataJSON() as { path: string; parts?: { path: string; durationSec: number }[] };
    expect(body.parts).toHaveLength(2);
    expect(body.parts![0]!.path).toBe(body.path);
    expect(body.parts![0]!.path).toBe((partCalls[0]!.postDataJSON() as { path: string }).path); // тот же файл, что ушёл по ходу записи
    expect(body.parts![1]!.durationSec).toBeGreaterThan(3);
    expect(partCalls).toHaveLength(1); // по ходу записи уходил один кусок; последний — только с «Отправить»
    storyId = ((await res.json()) as { storyId: string }).storyId;
    await expect(page.getByText(SAVED)).toBeVisible(SAVED_WAIT);
  });

  await test.step("расшифровка истории — склейка двух частей", async () => {
    await expect
      .poll(
        async () => {
          const r = await page.request.get(`/api/stories/${storyId}`, { headers: { "x-family-token": token } });
          return ((await r.json()) as { transcript: string | null }).transcript;
        },
        { timeout: 60_000 },
      )
      .toBe(`${FIXTURE} ${FIXTURE}`);
  });

  await test.step("20:00 — мягкая остановка с текстом, запись из четырёх частей цела", async () => {
    await continueAfterChapter(page, { not: question });
    await expect(h1).not.toHaveText(question, { timeout: 60_000 });
    await expect(page.getByRole("button", { name: "Начать запись" })).toBeVisible({ timeout: 30_000 });
    await page.evaluate(() => ((window as unknown as { __ksRecorderSpeed: number }).__ksRecorderSpeed = 200));
    await page.getByRole("button", { name: "Начать запись" }).click();
    await expect(page.getByText("Прошло 20 минут — запись остановлена. Продолжение можно записать следующим рассказом.")).toBeVisible({ timeout: 30_000 });
    await expect(page.getByText(/Запись готова/)).toBeVisible();
    await expect(page.getByText("Часть 1 из 4")).toBeVisible();
    await expect(page.getByRole("button", { name: "Отправить рассказ" })).toBeVisible();
    await shot(page, "04-stopped-20-00");
  });

  // #692: рассказ не отправили, а страницу закрыли (сел телефон) — на том же телефоне все части на месте и уходят вместе
  await test.step("закрыли до «Отправить» → при возврате все четыре части на месте, отправляются одним рассказом", async () => {
    await page.reload();
    await expect(page.getByText(RESTORED)).toBeVisible({ timeout: 30_000 });
    await expect(page.getByText("Часть 1 из 4")).toBeVisible();
    const created = page.waitForResponse((r) => r.request().method() === "POST" && new URL(r.url()).pathname === "/api/stories", { timeout: 60_000 });
    await page.getByRole("button", { name: "Отправить рассказ" }).click();
    const res = await created;
    expect(res.status()).toBe(201);
    expect((res.request().postDataJSON() as { parts?: unknown[] }).parts).toHaveLength(4);
  });
});
