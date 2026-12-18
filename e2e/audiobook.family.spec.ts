// А3 (флаг audiobook_v1 — в обычном e2e включены все флаги): экраны аудиокниги глазами семьи на iPhone-ширине.
// Своя свежая семья: до покупки — «Аудиокниги у этой книги пока нет» и кнопка покупки; ручки отвечают без ссылок на файлы; ссылка для
// родных с чужой подписью — 404. Покупка (демо-оплата, мок) → статусы на экране (B в очереди / собирается, A ждёт проверки) →
// экран подтверждения (чек-лист, «Прослушать имена», кнопка только после всех галочек) → A в очереди.
// Сквозная часть ждёт настоящего порта продажи (#1523 / PR А4): пока покупка идёт в заглушку и строк аудиокниги нет — пропуск
// с причиной (после слияния PR А4 пропуск убирается, хвост — в PR А3).
import { expect, test, type Page } from "@playwright/test";
import { skipWelcome } from "./support";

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

test("покупка (мок) → статусы → подтверждение «Книги вслух» → в очереди", async ({ page }) => {
  test.setTimeout(3 * 60_000);
  const token = await newFamily(page);

  const buy = await page.request.post(`/api/families/${token}/audiobook/buy`, { data: { kind: "base", lang: "ru" } });
  test.skip(buy.status() === 400 || buy.status() === 403, `покупка недоступна этой семье: ${buy.status()}`);
  expect(buy.status(), await buy.text()).toBeLessThan(300);

  const { audiobooks } = (await (await page.request.get(`/api/families/${token}/audiobook`)).json()) as { audiobooks: { id: string; track: string; status: string }[] };
  test.skip(audiobooks.length === 0, "порт продажи ещё заглушка (#1523, PR А4) — строк аудиокниги нет");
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
    await page.getByTestId("ab-names-listen").click();
    await expect(page.getByTestId("ab-names-note")).not.toBeEmpty();
    for (const k of ["chapters", "people", "places", "dates"]) await page.getByTestId(`ab-check-${k}`).locator("input").check();
    await expect(go).toBeEnabled();
    await fits(page, "подтверждение");
    await go.click();
    await expect(page).toHaveURL(new RegExp(`/f/${token}/audiobook$`));
    await expect(page.getByTestId(`ab-status-A-ru`)).toHaveAttribute("data-status", /^(queued|building|ready)$/);
  });

  await test.step("повторное подтверждение — не ошибка; хаб ведёт на аудиокнигу", async () => {
    const again = await page.request.post(`/api/families/${token}/audiobook/${a!.id}/confirm`, { data: { checks: ["chapters", "people", "places", "dates"] } });
    expect(again.status()).toBe(200);
    await page.goto(`/f/${token}`);
    await expect(page.getByTestId("hub-audiobook")).toHaveAttribute("href", `/f/${token}/audiobook`);
  });
});
