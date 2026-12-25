// П1 (#2064, флаги kin_one_screen и narrator_link — в обычном e2e включены все): ссылки для родных и рассказчика.
//  · страница книги: «Рассказчику» (сразу вопросы) и «Родным» (книга) — две подписанные ссылки;
//  · «Голоса и вопросы внуков» — одна строка и один экран, прежний адрес /f/<токен>/kin ведёт туда же;
//  · у книги есть владелец: глава записана — рассказчику сразу «на сегодня всё» и кнопка к главе, без цен и лишнего экрана.
// Книги свои, вымышленные. С выключенными флагами — kin-narrator.prod.spec.ts.
import { randomBytes } from "node:crypto";
import { expect, test, type Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import { skipWelcome } from "./support";

const noSideScroll = async (page: Page) => expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), "прокрутка вбок").toBeLessThanOrEqual(0);

async function book(page: Page, what: string) {
  await page.setViewportSize({ width: 390, height: 844 });
  const res = await page.request.post("/api/families", {
    multipart: { region: "KZ", name: `Книга семьи П1 ${what} ${Date.now().toString(36)}`, storytellerName: "Бабушка Мария", packs: "kz", spoken: "ru", book: "ru", consent: "1" },
  });
  expect(res.status(), `POST /api/families: ${await res.text()}`).toBe(201);
  return (await res.json()) as { token: string; familyId: string };
}

test("страница книги: ссылка рассказчику ведёт к вопросам, ссылка родным — в книгу", async ({ page }) => {
  const { token } = await book(page, "ссылки");
  await skipWelcome(page, token);
  await page.goto(`/f/${token}`);
  const two = page.getByTestId("share-two");
  await expect(two).toHaveCount(1);
  await expect(page.getByTestId("share-narrator")).toHaveAttribute("data-path", `/record/${token}`);
  await expect(page.getByTestId("share-family")).toHaveAttribute("data-path", `/f/${token}`);
  for (const name of ["Отправить рассказчику", "Отправить родным"]) {
    const box = (await two.getByRole("button", { name }).boundingBox())!;
    expect(box.height, name).toBeGreaterThanOrEqual(47.5);
  }
  await noSideScroll(page);
  // по ссылке рассказчика — сразу вопрос с кнопкой записи
  await page.goto(`/record/${token}`);
  await expect(page.getByRole("button", { name: "Начать запись" })).toBeVisible({ timeout: 60_000 });
});

test("«Голоса и вопросы внуков»: одна строка, один экран с обеими ссылками", async ({ page }) => {
  const { token } = await book(page, "внуки");
  const paid = await page.request.post("/api/checkout", { headers: { "x-family-token": token }, data: { plan: "digital-3", extras: [], idempotencyKey: `e2e-p1-${Date.now()}` } });
  expect(paid.ok(), await paid.text()).toBe(true);
  await skipWelcome(page, token);
  await page.goto(`/f/${token}`);
  await expect(page.getByTestId("toc-kin")).toHaveCount(0);
  const row = page.getByTestId("toc-voices");
  await expect(row).toContainText("Голоса и вопросы внуков");
  await expect(page.getByRole("link", { name: /Голоса и вопросы внуков/ }).first()).toHaveAttribute("href", `/f/${token}/voices`);

  await page.goto(`/f/${token}/kin`);
  await expect(page).toHaveURL(new RegExp(`/f/${token}/voices`));
  await expect(page.getByTestId("family-voices")).toBeVisible({ timeout: 20_000 });
  await expect(page.getByTestId("family-kin")).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Голоса и вопросы внуков");
  await noSideScroll(page);
});

test("книга с владельцем: последний ответ главы → «на сегодня всё» и кнопка к главе", async ({ page }) => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  test.skip(!url || !key, "нужна локальная база e2e (supabase start)");
  const db = createClient(url!, key!, { auth: { persistSession: false } });
  const { token, familyId } = await book(page, "владелец");
  // владелец — выдуманный аккаунт, войти в него нельзя: нам нужен только гость по ссылке
  const acc = await db.from("accounts").insert({ email_hmac: randomBytes(32).toString("hex"), email_enc: "v1.e2e" }).select("id").single();
  expect(acc.error?.message).toBeUndefined();
  const member = await db.from("family_members").insert({ family_id: familyId, account_id: acc.data!.id, role: "owner" });
  expect(member.error?.message).toBeUndefined();
  try {
    await skipWelcome(page, token);
    // последний шаг бесплатной главы: ответ сервера — как в lib/interview/engine.ts («blockDone» и стена оплаты)
    await page.route("**/api/sessions/*/skip", (route) =>
      route.fulfill({
        json: { type: "blockDone", block: "roots", blockTitle: { ru: "Корни", ko: "뿌리" }, message: "—", suggestChapter: true, nextQuestion: null, bridge: "", storyId: null, progress: { done: 8, total: 8 }, paywall: { kind: "book", message: "—" } },
      }),
    );
    await page.goto(`/record/${token}`);
    await page.getByTestId("record-skip").click({ timeout: 60_000 });
    await expect(page.getByTestId("paywall-today")).toBeVisible({ timeout: 30_000 });
    await expect(page.getByRole("button", { name: "Следующий вопрос" })).toHaveCount(0);
    await expect(page.locator("main")).not.toContainText("₸");
    await expect(page.locator('main a[href^="/checkout/"]')).toHaveCount(0);
    await expect(page.locator(`main a[href="/f/${token}/chapter/roots"]`)).toBeVisible();
    await noSideScroll(page);
  } finally {
    await db.from("accounts").delete().eq("id", acc.data!.id);
  }
});
