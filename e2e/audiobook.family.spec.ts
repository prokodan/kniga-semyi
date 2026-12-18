// А3 (флаг audiobook_v1 — в обычном e2e включены все флаги): экраны аудиокниги глазами семьи на iPhone-ширине.
// Своя свежая семья: до покупки — «Аудиокниги у этой книги пока нет» и кнопка покупки; ручки отвечают без ссылок на файлы; ссылка для
// родных с чужой подписью — 404. Покупка (демо-оплата, мок) → статусы на экране (B в очереди / собирается, A ждёт проверки) →
// экран подтверждения (чек-лист, «Прослушать имена», кнопка только после всех галочек) → A в очереди → плеер.
// Покупка идёт настоящим портом А1 (#1523): строки audiobooks создаёт продажа. Сборщик (ffmpeg, синтез) в e2e не гоняем —
// для плеера кладём в базу готовую дорожку с одной главой (файл без шифрования: хранилище отдаёт такой как есть) на языке вне
// книги, чтобы ни одно задание сборки её не трогало.
import { createClient } from "@supabase/supabase-js";
import { expect, test, type Page } from "@playwright/test";
import { chapterPaths } from "../lib/audiobook/types";
import { familyIdByToken, skipWelcome, wav } from "./support";

test.use({ viewport: { width: 390, height: 844 } });

/** Кнопки и ссылки экрана не ниже 48 px и без прокрутки вбок (мобильный первым). */
async function fits(page: Page, where: string) {
  const m = await page.evaluate(() => {
    const low = [...document.querySelectorAll<HTMLElement>("main a, main button, main label")]
      .filter((e) => e.getClientRects().length > 0 && !e.closest("[data-skip-fit]"))
      .map((e) => ({ what: e.dataset.testid ?? e.textContent?.trim().slice(0, 30), h: e.getBoundingClientRect().height }))
      .filter((x) => x.h < 47.5);
    return { low, overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth };
  });
  expect(m.low, `${where}: ниже 48 px`).toEqual([]);
  expect(m.overflow, `${where}: прокрутка вбок`).toBeLessThanOrEqual(0);
}

async function newFamily(page: Page) {
  const res = await page.request.post("/api/families", {
    multipart: { name: `Книга семьи E2E аудио ${Date.now().toString(36)}`, storytellerName: "Дедушка Аудио", packs: "kz", spoken: "ru", book: "ru", consent: "1" },
  });
  expect(res.status(), `POST /api/families: ${await res.text()}`).toBe(201);
  const { token } = (await res.json()) as { token: string };
  await skipWelcome(page, token);
  return token;
}

test("аудиокнига до покупки: пустой экран, ручки без файлов, чужая подпись — 404", async ({ page }) => {
  const token = await newFamily(page);

  const page0 = await page.goto(`/f/${token}/audiobook`);
  expect(page0?.status()).toBe(200);
  await expect(page.getByRole("heading", { level: 1, name: "Аудиокнига" })).toBeVisible();
  await expect(page.getByText("Аудиокниги у этой книги пока нет.")).toBeVisible();
  await fits(page, "аудиокнига до покупки");

  const st = await page.request.get(`/api/families/${token}/audiobook`);
  expect(st.status()).toBe(200);
  expect(await st.json()).toEqual({ audiobooks: [] });

  const none = "00000000-0000-4000-8000-000000000000";
  expect((await page.request.get(`/api/families/${token}/audiobook/${none}/names`)).status()).toBe(404);
  expect((await page.request.get(`/api/families/${token}/audiobook/${none}/zip`)).status()).toBe(404);
  expect((await page.request.post(`/api/families/${token}/audiobook/${none}/confirm`, { data: { checks: ["chapters", "people", "places", "dates"] } })).status()).toBe(404);
  expect((await page.request.post(`/api/families/${token}/audiobook/${none}/confirm`, { data: { checks: ["chapters"] } })).status()).toBe(400);
  expect((await page.request.get(`/api/families/not-a-token/audiobook`)).status()).toBeGreaterThanOrEqual(400);

  const listen = await page.goto(`/listen/audiobook/${none}?s=AAAAAAAAAAAAAAAAAAAAAA`);
  expect(listen?.status()).toBe(404);
});

test("покупка (мок) → статусы → подтверждение «Книги вслух» → в очереди → плеер", async ({ page }) => {
  test.setTimeout(3 * 60_000);
  const token = await newFamily(page);

  const buy = await page.request.post(`/api/families/${token}/audiobook/buy`, { data: { kind: "base", lang: "ru" } });
  expect(buy.status(), await buy.text()).toBe(201);

  const { audiobooks } = (await (await page.request.get(`/api/families/${token}/audiobook`)).json()) as { audiobooks: { id: string; track: string; status: string }[] };
  expect(audiobooks.map((x) => x.track).sort(), "после покупки — обе дорожки").toEqual(["A", "B"]);
  const a = audiobooks.find((x) => x.track === "A");
  expect(a, "дорожка A после покупки").toBeTruthy();

  await test.step("статусы на экране — без вечного «загрузка»", async () => {
    await page.goto(`/f/${token}/audiobook`);
    await expect(page.getByTestId(`ab-status-A-ru`)).toHaveAttribute("data-status", "awaiting_confirm");
    await expect(page.getByTestId(`ab-status-A-ru`)).toContainText("Ждёт вашей проверки");
    // B после оплаты сразу в очереди; готовая с главами уходит из статусов в плеер — поэтому её статус смотрим по ручке
    const b = audiobooks.find((x) => x.track === "B");
    expect(b?.status).toMatch(/^(queued|building|ready|failed)$/);
    if (b && b.status !== "ready") await expect(page.getByTestId(`ab-status-B-ru`)).toHaveAttribute("data-status", /^(queued|building|ready|failed)$/);
    await fits(page, "аудиокнига после покупки");
  });

  await test.step("экран подтверждения: чек-лист, имена, кнопка после всех галочек", async () => {
    await page.getByTestId("ab-confirm-link").click();
    await expect(page).toHaveURL(new RegExp(`/f/${token}/audiobook/confirm/${a!.id}$`));
    await expect(page.getByTestId("ab-confirm-paid")).toBeVisible();
    await expect(page.getByTestId("ab-confirm-book")).toHaveAttribute("href", `/book/${token}`);
    const go = page.getByTestId("ab-confirm-go");
    await expect(go).toBeDisabled();
    // «Прослушать имена» — порт А2 (#1560): у новой семьи словарь пуст или диктор отвечает; ошибки быть не должно
    const names = (await (await page.request.get(`/api/families/${token}/audiobook/${a!.id}/names`)).json()) as { state: string; url?: string };
    expect(names.state, "ручка имён").toMatch(/^(ready|empty|busy)$/);
    await page.getByTestId("ab-names-listen").click();
    await expect(page.getByTestId("ab-names")).toHaveAttribute("data-state", names.state, { timeout: 60_000 });
    await expect(page.getByTestId("ab-names-note")).not.toBeEmpty();
    if (names.state === "empty") await expect(page.getByTestId("ab-names-note")).toHaveText("В словаре семьи пока нет имён и мест.");
    if (names.state === "ready") await expect(page.getByTestId("ab-names-audio")).toHaveAttribute("src", /.+/);
    // ручка имён — только для дорожки A этой семьи
    const b0 = audiobooks.find((x) => x.track === "B")!;
    expect((await page.request.get(`/api/families/${token}/audiobook/${b0.id}/names`)).status()).toBe(404);
    for (const k of ["chapters", "people", "places", "dates"]) await page.getByTestId(`ab-check-${k}`).locator("input").check();
    await expect(go).toBeEnabled();
    await fits(page, "подтверждение");
    await go.click();
    await expect(page).toHaveURL(new RegExp(`/f/${token}/audiobook$`));
    // после подтверждения A уходит в сборку (А2, #1558); у новой семьи без глав сборщик честно завершает её «ошибкой»
    // (нет текста) — экран показывает итог, а не вечное «ждёт проверки»
    await expect(page.getByTestId(`ab-status-A-ru`)).toHaveAttribute("data-status", /^(queued|building|ready|failed)$/);
  });

  await test.step("повторное подтверждение — не ошибка; хаб ведёт на аудиокнигу", async () => {
    const again = await page.request.post(`/api/families/${token}/audiobook/${a!.id}/confirm`, { data: { checks: ["chapters", "people", "places", "dates"] } });
    expect(again.status()).toBe(200);
    await page.goto(`/f/${token}`);
    await expect(page.getByTestId("hub-audiobook")).toHaveAttribute("href", `/f/${token}/audiobook`);
  });

  await test.step("плеер: готовая дорожка — глава, play, скорость, zip", async () => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    expect(url && key, "e2e: нужны NEXT_PUBLIC_SUPABASE_URL и SUPABASE_SERVICE_ROLE_KEY (локальный supabase)").toBeTruthy();
    const db = createClient(url!, key!, { auth: { persistSession: false } });
    const familyId = await familyIdByToken(token);
    const files = chapterPaths(familyId, "en", "A", 1);
    for (const path of [files.m4a, files.mp3]) {
      const up = await db.storage.from("audio").upload(path, wav(2), { contentType: "audio/wav", upsert: true });
      expect(up.error, `загрузка главы: ${up.error?.message}`).toBeNull();
    }
    const ins = await db.from("audiobooks").insert({
      family_id: familyId,
      lang: "en",
      track: "A",
      status: "ready",
      confirmed_at: new Date().toISOString(),
      ready_at: new Date().toISOString(),
      chapters: [{ n: 1, id: "e2e", blocks: [], items: 1, done: true, duration_sec: 2, m4a: files.m4a, mp3: files.mp3 }],
      chapters_total: 1,
      chapters_done: 1,
      duration_sec: 2,
    });
    expect(ins.error, `строка аудиокниги: ${ins.error?.message}`).toBeNull();

    await page.goto(`/f/${token}/audiobook`);
    await expect(page.getByTestId("ab-player")).toBeVisible();
    await expect(page.getByTestId("ab-now")).not.toBeEmpty();
    await expect(page.getByTestId("ab-chapters").getByRole("button")).toHaveCount(1);
    const audio = page.getByTestId("ab-player").locator("audio");
    await expect(audio).toHaveAttribute("src", /.+/);
    await page.getByTestId("ab-play").click();
    await expect.poll(() => audio.evaluate((el: HTMLAudioElement) => !el.paused || el.currentTime > 0 || el.ended), { timeout: 15_000 }).toBe(true);
    await page.getByTestId("ab-speed").click();
    await expect.poll(() => audio.evaluate((el: HTMLAudioElement) => el.playbackRate)).toBe(1.25);
    await expect(page.getByTestId("ab-share-url")).toHaveValue(/\/listen\/audiobook\//);
    await fits(page, "плеер");

    const zipHref = await page.getByTestId("ab-zip-A-en").getAttribute("href");
    const zip = await page.request.get(zipHref!);
    expect(zip.status()).toBe(200);
    expect(zip.headers()["content-type"]).toMatch(/zip/);
    expect((await zip.body()).subarray(0, 2).toString("latin1")).toBe("PK");

    const share = await page.getByTestId("ab-share-url").inputValue();
    await page.goto(new URL(share).pathname + new URL(share).search);
    await expect(page.getByTestId("ab-player")).toBeVisible();
  });
});
