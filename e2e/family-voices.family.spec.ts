// В2b (#1485, флаг book_editions — в обычном e2e включены все; e2e-prod гоняет только *.prod.spec.ts): «Голоса семьи».
// #1488: голоса — у Полной версии: без версии ссылки нет, после демо-оплаты Полной семья выдаёт ссылку «Расскажите о…» → по ней: без согласия запись не принимается; с согласием — принята, свою запись
// записавший убирает своим ключом (чужим — нет); ссылка родных не открывает книгу, а ссылка книги — запись родных.
// Страница ссылки показывает согласие (галочка + имя + кто вы) до рекордера. Сам рекордер — те же спеки записи.
import { expect, test } from "@playwright/test";

const AUDIO = Buffer.alloc(4096, 7);

test("голоса семьи: ссылка, согласие, запись, удаление своей записи, права ссылки", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const res = await page.request.post("/api/families", {
    multipart: { region: "KZ", name: `Книга семьи E2E voices ${Date.now().toString(36)}`, storytellerName: "Бабушка Мария", packs: "kz", spoken: "ru", book: "ru", consent: "1" },
  });
  expect(res.status(), `POST /api/families: ${await res.text()}`).toBe(201);
  const { token } = (await res.json()) as { token: string };

  // #1488: голоса — только у версии «Полная» (профиль версии, не флаг): без версии ссылка не выдаётся; демо-оплата Полной
  expect((await page.request.post("/api/voices/link", { headers: { "x-family-token": token }, data: {} })).ok()).toBe(false);
  const paid = await page.request.post("/api/checkout", { headers: { "x-family-token": token }, data: { plan: "digital-3", extras: [], idempotencyKey: `e2e-voices-${Date.now()}` } });
  expect(paid.ok(), await paid.text()).toBe(true);

  const link = await page.request.post("/api/voices/link", { headers: { "x-family-token": token }, data: {} });
  expect(link.status(), await link.text()).toBe(200);
  const { path } = (await link.json()) as { path: string };
  expect(path).toMatch(/^\/voices\/[0-9a-f]{64}$/);
  const voiceToken = path.split("/").pop()!;

  const info = await page.request.get(`/api/voices/r/${voiceToken}`);
  expect(info.status()).toBe(200);
  expect(await info.json()).toMatchObject({ max: expect.any(Number), left: expect.any(Number) });

  const form = (extra: Record<string, string>) => ({
    multipart: { name: "Анна", relation: "granddaughter", durationSec: "30", lang: "ru", ...extra, audio: { name: "v.webm", mimeType: "audio/webm", buffer: AUDIO } },
  });

  await test.step("без согласия запись не принимается", async () => {
    const r = await page.request.post(`/api/voices/r/${voiceToken}`, form({}));
    expect(r.status()).toBe(400);
    expect(await r.json()).toMatchObject({ error: "consent_required" });
  });

  await test.step("ссылка книги не записывает голос родного, ссылка родных не открывает книгу", async () => {
    expect((await page.request.post(`/api/voices/r/${token}`, form({ agree: "on" }))).ok()).toBe(false);
    expect((await page.request.get("/api/voices", { headers: { "x-family-token": voiceToken } })).ok()).toBe(false);
  });

  const a = await page.request.post(`/api/voices/r/${voiceToken}`, form({ agree: "on" }));
  expect(a.status(), await a.text()).toBe(201);
  const mine = (await a.json()) as { id: string; ownerKey: string };
  const b = await page.request.post(`/api/voices/r/${voiceToken}`, form({ agree: "on", name: "Пётр", relation: "son" }));
  expect(b.status(), await b.text()).toBe(201);
  const other = (await b.json()) as { id: string; ownerKey: string };

  await test.step("семья видит голоса; свою запись записавший убирает только своим ключом", async () => {
    const list = await page.request.get("/api/voices", { headers: { "x-family-token": token } });
    expect(list.status()).toBe(200);
    expect(((await list.json()) as { voices: unknown[] }).voices).toHaveLength(2);
    expect((await page.request.delete(`/api/voices/r/${voiceToken}/${mine.id}`, { headers: { "x-voice-key": other.ownerKey } })).ok()).toBe(false);
    expect((await page.request.delete(`/api/voices/r/${voiceToken}/${mine.id}`, { headers: { "x-voice-key": mine.ownerKey } })).ok()).toBe(true);
    const after = await page.request.get("/api/voices", { headers: { "x-family-token": token } });
    expect(((await after.json()) as { voices: { id: string }[] }).voices.map((v) => v.id)).toEqual([other.id]);
  });

  await test.step("страница ссылки: согласие до записи", async () => {
    await page.goto(path);
    await expect(page.getByTestId("voice-consent")).toBeVisible({ timeout: 20_000 });
    // П1 (флаг kin_one_screen): запись на том же экране, но закрыта, пока нет согласия
    await expect(page.getByTestId("voice-record")).toBeVisible();
    await expect(page.getByTestId("record-locked")).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, "прокрутка вбок").toBeLessThanOrEqual(0);
  });

  await test.step("страница семьи «Голоса семьи»", async () => {
    await page.goto(`/f/${token}/voices`);
    await expect(page.getByTestId("family-voices")).toBeVisible({ timeout: 20_000 });
    await expect(page.getByTestId("family-voice")).toHaveCount(1);
  });
});
