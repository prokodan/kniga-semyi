// Чат G3 (флаг welcome_intro, #840): приветствие рассказчика перед первым рассказом — текстом и голосом. В обычном e2e
// welcome_intro окружением ВЫКЛЮЧЕН (e2e/env.ts — остальные спеки идут от «Записать первый рассказ» прямо к вопросу), здесь
// он включается семье через families.labs — как выкатка. AI_MODE=mock: синтез — заглушка tts, файлы — в бакете voice.
// Звук — заглушка как в iPhone Safari (e2e/support.ts → iosAudio): play() без жеста → NotAllowedError, жест разблокирует.
//  1) первый заход: «Записать первый рассказ» (жест) → голос стартует сам; welcome_autoplayed_at — по событию playing;
//  2) «← К книге» → звук молчит; второй заход — тот же текст, без автозапуска, «▶ Послушать» (≥ 48 px);
//  3) «К первому вопросу» → welcome_done_at, звук молчит, первый вопрос; третий заход — экрана нет;
//  4) открыли без жеста (iPhone) — «▶ Послушать», welcome_autoplayed_at НЕ ставится;
//  5) медленная сеть: звук не готов за 1,5 с — текст сразу, без автозапуска, кнопка появляется без скачка экрана;
//  6) семья с историей — экрана нет; флаг выключен (нет в labs) — экрана нет (прод — e2e-prod, без флагов).
// Семьи создаются ТОЛЬКО в локальной базе e2e. Снимки 390×844 — e2e-screens/welcome/ (артефакт CI).
import { mkdirSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { audioLog, iosAudio } from "./support";

const DIR = "e2e-screens/welcome";
const SIZE = { width: 390, height: 844 } as const;
const HELLO = "Здравствуйте, Николай Петрович!";

function db(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  test.skip(!url || !key, "нужна локальная база e2e (supabase start)");
  return createClient(url!, key!, { auth: { persistSession: false } });
}

async function must(what: string, p: PromiseLike<{ error: { message: string } | null }>) {
  const { error } = await p;
  if (error) throw new Error(`${what}: ${error.message}`);
}

/** Семья n (свои id и токен на проект): рассказчик с согласием (галочка), labs и, если нужно, одна готовая история. */
async function seedFamily(n: number, o: { labs: string[]; story?: boolean; name?: string }) {
  const pixel = test.info().project.name === "pixel";
  const id = (k: number) => `00000000-0000-4000-8000-${(0x840000 + (pixel ? 0x100 : 0) + n * 0x10 + k).toString(16).padStart(12, "0")}`;
  const token = `${pixel ? "84b" : "84a"}${n}`.padEnd(4, "0").repeat(16);
  const d = db();
  await must("удалить семью", d.from("families").delete().eq("id", id(1)));
  await must("семья", d.from("families").insert({ id: id(1), name: `Приветствие E2E ${n} · ${test.info().project.name}`, access_token: token, book_langs: ["ru"], culture_packs: ["general"], labs: o.labs }));
  await must("рассказчик", d.from("storytellers").insert({ id: id(2), family_id: id(1), name: o.name ?? "Ким Николай Петрович", gender: "m", birth_year: 1941, consent_at: "2026-12-01T10:00:00+05:00" }));
  if (o.story) {
    await must(
      "история",
      d.from("stories").insert({ id: id(3), family_id: id(1), storyteller_id: id(2), block: "roots", question_id: "roots-01", transcript: "Родился я в Уштобе.", text_ru: "Родился я в Уштобе.", title: "Уштобе", status: "ready", duration_sec: 30 }),
    );
  }
  return { familyId: id(1), token };
}

async function row(familyId: string): Promise<{ welcome_autoplayed_at: string | null; welcome_done_at: string | null }> {
  const { data, error } = await db().from("families").select("welcome_autoplayed_at, welcome_done_at").eq("id", familyId).single();
  if (error) throw new Error(error.message);
  return data as { welcome_autoplayed_at: string | null; welcome_done_at: string | null };
}

/** Синтез приветствия готов (его запускает и страница книги, в after()) — первый заход укладывается в 1,5 с детерминированно. */
async function voiceReady(page: Page, token: string) {
  await expect
    .poll(
      async () => {
        const r = await page.request.post("/api/welcome", { headers: { "x-family-token": token }, data: { action: "voice", waitMs: 3000 } });
        return ((await r.json()) as { urls?: string[] | null }).urls?.length ?? 0;
      },
      { timeout: 60_000, intervals: [500, 1000, 2000] },
    )
    .toBeGreaterThan(0);
}

async function shot(page: Page, name: string) {
  mkdirSync(DIR, { recursive: true });
  await page.screenshot({ path: `${DIR}/${test.info().project.name}-${name}.jpg`, type: "jpeg", quality: 60, fullPage: true });
}

/** D2: появление страницы — подъём 8 px за 180 мс; меряем положение, когда анимации закончились. */
async function settled(page: Page) {
  await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== "running"));
  await page.waitForTimeout(100);
}

const hello = (page: Page) => page.getByRole("heading", { level: 1, name: HELLO });
const listen = (page: Page) => page.getByRole("button", { name: "▶ Послушать" });
const pause = (page: Page) => page.getByRole("button", { name: "❚❚ Пауза" });
const go = (page: Page) => page.getByRole("button", { name: "К первому вопросу" });

test("приветствие: автозапуск в первый заход, второй — «▶ Послушать», «К первому вопросу» — больше не показывается", async ({ page }) => {
  test.setTimeout(180_000);
  await page.setViewportSize(SIZE);
  await iosAudio(page);
  const { familyId, token } = await seedFamily(1, { labs: ["welcome_intro"] });

  await test.step("первый заход: жест «Записать первый рассказ» → голос стартует сам, welcome_autoplayed_at — по playing", async () => {
    await page.goto(`/f/${token}`);
    await voiceReady(page, token);
    await page.getByRole("link", { name: "Записать первый рассказ" }).click();
    await expect(hello(page)).toBeVisible({ timeout: 30_000 });
    await expect(page.getByText("Я буду задавать вопросы о вашей жизни", { exact: false })).toBeVisible();
    await expect(page.getByText("нажмите красную кнопку «Начать запись». Закончили — «Готово».", { exact: false })).toBeVisible();
    await expect(page.getByText("Начнём?", { exact: false })).toBeVisible();
    // кнопки видны без прокрутки: панель закреплена внизу экрана
    await expect(go(page)).toBeInViewport();
    await expect(page.getByText("Начнём?", { exact: false })).toBeInViewport();
    await expect(pause(page)).toBeVisible({ timeout: 10_000 });
    const log = await audioLog(page);
    expect(log.plays.length).toBe(1);
    expect(log.plays[0]).toMatch(/^blob:/);
    await expect.poll(async () => (await row(familyId)).welcome_autoplayed_at, { timeout: 10_000 }).not.toBeNull();
    expect((await row(familyId)).welcome_done_at).toBeNull();
    for (const b of [pause(page), go(page)]) expect((await b.boundingBox())!.height).toBeGreaterThanOrEqual(48);
    await shot(page, "01-first");
  });

  await test.step("«← К книге» — звук молчит; второй заход — тот же экран без автозапуска, «▶ Послушать»", async () => {
    // заглушка «играет» 4 с — к этому шагу голос мог отзвучать: запускаем снова, чтобы проверить, что уход его глушит
    if (await pause(page).isVisible()) await pause(page).click();
    await listen(page).click(); // свежий запуск — до конца заглушки 4 с, уход успеет его застать
    await expect(pause(page)).toBeVisible();
    const before = await audioLog(page);
    await page.getByRole("link", { name: "← К книге" }).click();
    await page.waitForURL(new RegExp(`/f/${token}$`));
    await expect.poll(async () => (await audioLog(page)).pauses, { timeout: 5_000 }).toBeGreaterThan(before.pauses);
    await page.getByRole("link", { name: "Записать первый рассказ" }).click();
    await expect(hello(page)).toBeVisible({ timeout: 30_000 });
    await expect(listen(page)).toBeVisible({ timeout: 15_000 });
    await page.waitForTimeout(2_000);
    const second = (await audioLog(page)).plays.length;
    expect(second, "второй заход — без автозапуска").toBe(before.plays.length);
    expect((await listen(page).boundingBox())!.height).toBeGreaterThanOrEqual(48);
    await shot(page, "02-second");
    // «▶ Послушать» — звучит, «❚❚ Пауза» — молчит
    await listen(page).click();
    await expect(pause(page)).toBeVisible();
    expect((await audioLog(page)).plays.length).toBe(second + 1);
    await pause(page).click();
    await expect(listen(page)).toBeVisible();
  });

  await test.step("«К первому вопросу» → welcome_done_at, звук молчит, первый вопрос", async () => {
    await listen(page).click();
    await expect(pause(page)).toBeVisible();
    const before = await audioLog(page);
    await go(page).click();
    await expect(page.getByRole("heading", { level: 1 })).not.toHaveText(HELLO, { timeout: 30_000 });
    await expect(page.getByRole("button", { name: "Начать запись" })).toBeVisible({ timeout: 30_000 });
    expect((await audioLog(page)).pauses).toBeGreaterThan(before.pauses);
    expect((await row(familyId)).welcome_done_at).not.toBeNull();
    await shot(page, "03-first-question");
  });

  await test.step("третий заход — экрана нет, сразу вопрос", async () => {
    await page.goto(`/f/${token}`);
    await page.getByRole("link", { name: "Записать первый рассказ" }).click();
    await expect(page.getByRole("button", { name: "Начать запись" })).toBeVisible({ timeout: 30_000 });
    await expect(hello(page)).toHaveCount(0);
    await expect(go(page)).toHaveCount(0);
  });
});

test("приветствие: открыли без жеста (iPhone Safari) — «▶ Послушать», welcome_autoplayed_at не ставится", async ({ page }) => {
  await page.setViewportSize(SIZE);
  await iosAudio(page);
  const { familyId, token } = await seedFamily(2, { labs: ["welcome_intro"] });
  await voiceReady(page, token);
  await page.goto(`/record/${token}`);
  await expect(hello(page)).toBeVisible({ timeout: 30_000 });
  await expect(listen(page)).toBeVisible({ timeout: 15_000 });
  await expect(page.locator("main[data-welcome]")).toHaveAttribute("data-welcome", "blocked");
  expect((await audioLog(page)).plays).toHaveLength(0);
  await page.waitForTimeout(1_000);
  expect((await row(familyId)).welcome_autoplayed_at, "звук не пошёл — следующий заход снова попробует автозапуск").toBeNull();
  // нажатие — жест: звучит, и только теперь отметка
  await listen(page).click();
  await expect(pause(page)).toBeVisible();
  await expect.poll(async () => (await row(familyId)).welcome_autoplayed_at, { timeout: 10_000 }).not.toBeNull();
});

test("приветствие на медленной сети: текст сразу, звук не успел за 1,5 с — без автозапуска, кнопка без скачка экрана", async ({ page }) => {
  await page.setViewportSize(SIZE);
  await iosAudio(page);
  // другое имя — другой текст: синтез не из кэша других тестов
  const { familyId, token } = await seedFamily(3, { labs: ["welcome_intro"], name: `Пак Анна Ильинична` });
  await voiceReady(page, token);
  // «iPhone Slow 3G»: ответы ручки приветствия — через 2,5 с
  await page.route("**/api/welcome", async (route) => {
    await new Promise((r) => setTimeout(r, 2_500));
    await route.fallback();
  });
  await page.goto(`/f/${token}`);
  await page.getByRole("link", { name: "Записать первый рассказ" }).click();
  const title = page.getByRole("heading", { level: 1, name: "Здравствуйте, Анна Ильинична!" });
  await expect(title).toBeVisible({ timeout: 30_000 });
  await expect(go(page)).toBeVisible();
  await expect(listen(page)).toHaveCount(0); // звука ещё нет — кнопки нет, место занято
  await settled(page);
  const goBefore = (await go(page).boundingBox())!;
  const titleBefore = (await title.boundingBox())!;
  await expect(listen(page)).toBeVisible({ timeout: 20_000 });
  await settled(page);
  const goAfter = (await go(page).boundingBox())!;
  expect(goAfter.y, "главная кнопка не сдвинулась").toBe(goBefore.y);
  expect((await title.boundingBox())!.y).toBe(titleBefore.y);
  expect((await audioLog(page)).plays, "не успели к сроку — автозапуска в этот заход нет").toHaveLength(0);
  expect((await row(familyId)).welcome_autoplayed_at).toBeNull();
  await shot(page, "04-slow");
});

test("приветствия нет: у семьи есть история; флаг семье не включён", async ({ page }) => {
  await page.setViewportSize(SIZE);
  const withStory = await seedFamily(4, { labs: ["welcome_intro"], story: true });
  await page.goto(`/record/${withStory.token}`);
  await expect(page.getByRole("button", { name: "Начать запись" })).toBeVisible({ timeout: 30_000 });
  await expect(page.getByRole("heading", { name: /^Здравствуйте/ })).toHaveCount(0);

  const off = await seedFamily(5, { labs: [] });
  await page.goto(`/f/${off.token}`);
  await page.getByRole("link", { name: "Записать первый рассказ" }).click();
  await expect(page.getByRole("button", { name: "Начать запись" })).toBeVisible({ timeout: 30_000 });
  await expect(page.getByRole("heading", { name: /^Здравствуйте/ })).toHaveCount(0);
  const r = await page.request.post("/api/welcome", { headers: { "x-family-token": off.token }, data: { action: "done" } });
  expect(r.status(), "флаг выключен — ручка ничего не пишет").toBe(404);
  expect((await row(off.familyId)).welcome_done_at).toBeNull();
});
