// Чат T (флаг chapter_fast; в e2e FLAGS_ON не задан → все флаги включены, ИИ — заглушка):
//  1) ответили на последний вопрос раздела → страница раздела «Собираем главу из ваших рассказов…» с этапами → глава
//     (или рассказы — как решил сборщик) появляется без перезагрузки страницы;
//  2) три правки в «Решениях» («Проверьте слово») подряд → одна пересборка главы (один вызов шага assemble у семьи).
// Семьи создаются ТОЛЬКО в локальной базе e2e. Снимки 390×844 — e2e-screens/chapter-fast/ (артефакт CI).
import { mkdirSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { agreeConsent, audioFile, SAVED_WAIT, SAVED } from "./support";

const DIR = "e2e-screens/chapter-fast";
const SIZE = { width: 390, height: 844 } as const;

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

async function shot(page: Page, name: string) {
  mkdirSync(DIR, { recursive: true });
  await page.screenshot({ path: `${DIR}/${test.info().project.name}-${name}.jpg`, type: "jpeg", quality: 60, fullPage: true }).catch(() => undefined);
}

test("ответили на последний вопрос раздела → «Собираем главу…» → глава без перезагрузки", async ({ page }) => {
  test.setTimeout(240_000);
  await page.goto("/start?pack=koryo");
  await page.getByLabel("Как назовём книгу?").fill(`Книга семьи E2E T ${Date.now().toString(36)}`);
  await page.getByLabel("Имя, как зовут в семье").fill("Бабушка Мария");
  await agreeConsent(page);
  await page.getByRole("button", { name: "Создать книгу" }).click();
  await expect(page.getByRole("heading", { name: "Книга создана ✓" })).toBeVisible();
  const token = new URL(page.url()).pathname.split("/").pop()!;

  await page.getByRole("link", { name: "Записать первый рассказ" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible({ timeout: 30_000 });
  await page.locator('input[type="file"]').setInputFiles(audioFile("otvet.wav", 8));
  await page.getByRole("button", { name: "Отправить рассказ" }).click();
  await expect(page.getByText(SAVED)).toBeVisible(SAVED_WAIT);

  // Заглушка ИИ собирает главу за секунды — чтобы увидеть «Собираем», последний рассказ раздела держим «в конвейере»
  // (перевод заново), пока не откроем страницу раздела: раздел закрыт, а глава ждёт готовую историю.
  const { data: fam } = await db().from("families").select("id").eq("access_token", token).single();
  const familyId = (fam as { id: string }).id;
  // страница раздела — книжный модуль (book_nav в e2e выключен окружением, семьям — через labs, e2e/env.ts)
  await must("book_nav семье", db().from("families").update({ labs: ["book_nav"] }).eq("id", familyId));
  const roots = async () => ((await db().from("stories").select("id, status").eq("family_id", familyId).eq("block", "roots").is("parent_story_id", null)).data ?? []) as { id: string; status: string }[];
  await expect.poll(async () => (await roots()).map((x) => x.status).join(","), { timeout: 60_000 }).toBe("ready");
  const storyId = (await roots())[0]!.id;
  await must("рассказ снова переводится", db().from("stories").update({ status: "translating", updated_at: new Date().toISOString() }).eq("id", storyId));

  // остальные вопросы «Корней» пропускаем — последний вопрос раздела позади, раздел закрыт
  const view = page.getByRole("link", { name: "Посмотреть главу «Корни»" });
  const skip = page.getByRole("button", { name: "Пропустить", exact: true });
  await expect(async () => {
    if (await view.isVisible()) return;
    await skip.click({ timeout: 5000 });
    await expect(view).toBeVisible({ timeout: 1500 });
  }).toPass({ timeout: 120_000, intervals: [300] });
  await expect(page.getByText("обычно за 1–2 минуты")).toBeVisible();

  await page.setViewportSize(SIZE);
  await page.goto(`/f/${token}/chapter/roots`);
  const progress = page.getByTestId("chapter-progress");
  await expect(progress).toContainText("Собираем главу из ваших рассказов… обычно 1–2 минуты.");
  await expect(progress.getByRole("listitem")).toHaveText([/собираем/, /проверяем/, /переводим/]);
  await expect(page.getByText(/10–15 минут/)).toHaveCount(0);
  await shot(page, "1-assembling");

  // перезагрузки нет: метка в window переживает только обновление без перезагрузки
  await page.evaluate(() => ((window as unknown as { __noReload: number }).__noReload = 1));
  // история готова (конвейер дошёл до конца) — раздел уже отмечен, глава собирается сразу
  const done = await page.request.post(`/api/stories/${storyId}/process`, { headers: { "x-family-token": token }, data: {} });
  expect(done.status(), await done.text()).toBeLessThan(300);
  await expect(progress).toHaveCount(0, { timeout: 150_000 });
  const section = page.getByTestId("section-page");
  await expect(section).toHaveAttribute("data-status", /^(chapter|stories)$/);
  expect(await page.evaluate(() => (window as unknown as { __noReload?: number }).__noReload)).toBe(1);
  // глава заглушки: рассказ записан полным ответом — сборщик показывает его главой
  await expect(section).toHaveAttribute("data-status", "chapter");
  await shot(page, "2-chapter");

  // очередь пуста
  const { data: rows } = await db().from("chapter_refresh").select("block").eq("family_id", familyId);
  expect(rows).toEqual([]);
});

// ── 2) «Решения»: три правки подряд — одна пересборка ──

function keys() {
  const pixel = test.info().project.name === "pixel";
  const id = (n: number) => `00000000-0000-4000-8000-${(0x7f0000 + (pixel ? 0x100 : 0) + n).toString(16).padStart(12, "0")}`;
  return { FAMILY: id(1), TELLER: id(2), STORY: id(11), TOKEN: (pixel ? "7f0b" : "7f0a").repeat(16) };
}

const TEXT =
  "После войны отца послали в Софрос под Уштобе. Там он и встретил маму на танцах у старого клуба. " +
  "Омани держала дом и большой сад за речкой. Каждое лето мы ездили к ней в Ушкобе всей большой семьёй. " +
  "Дед работал на рисовом поле с утра до самой ночи.";
const UNSURE = [
  { heard: "Софрос", suggestion: "совхоз", reason: "Похоже на название места", sentence: "после войны отца послали в софрос под уштобе" },
  { heard: "Ушкобе", suggestion: "Уштобе", reason: "Похоже на название места", sentence: "каждое лето мы ездили к ней в ушкобе всей большой семьёй" },
  { heard: "речкой", suggestion: "рекой", reason: "Расслышали неуверенно", sentence: "омани держала дом и большой сад за речкой" },
];

test("три правки в «Решениях» подряд → одна пересборка главы", async ({ page }) => {
  test.setTimeout(180_000);
  const { FAMILY, TELLER, STORY, TOKEN } = keys();
  const d = db();
  await must("удалить семью", d.from("families").delete().eq("id", FAMILY));
  await must("семья", d.from("families").insert({ id: FAMILY, name: `Очередь глав E2E · ${test.info().project.name}`, access_token: TOKEN, book_langs: ["ru", "ko"], culture_packs: ["general", "koryo"], labs: ["book_nav"] }));
  await must("рассказчик", d.from("storytellers").insert({ id: TELLER, family_id: FAMILY, name: "Ким Чер Су", gender: "m", birth_year: 1941, consent_at: "2026-11-20T10:00:00+05:00" }));
  await must(
    "рассказ",
    d.from("stories").insert({ id: STORY, family_id: FAMILY, storyteller_id: TELLER, block: "roots", question_id: "roots-01", transcript: TEXT, text_ru: TEXT, title: "После войны", quote: null, facts: [], status: "ready", duration_sec: 60, asr_unsure: UNSURE }),
  );

  await page.setViewportSize(SIZE);
  await page.goto(`/f/${TOKEN}/decisions`);
  const cards = page.getByTestId("word-check");
  await expect(cards).toHaveCount(3);
  for (let left = 3; left > 0; left--) {
    await cards.first().getByTestId("word-suggestion").click();
    await expect(page.getByTestId("decisions-message")).toContainText("Поправили в рассказе");
    await expect(cards).toHaveCount(left - 1);
  }
  const { data: s } = await d.from("stories").select("text_ru").eq("id", STORY).single();
  expect((s as { text_ru: string }).text_ru).toContain("в совхоз под Уштобе");

  // одна отметка в очереди, окно тишины — потом одна сборка; ждём, пока очередь опустеет и глава встанет
  await expect
    .poll(
      async () => {
        const [{ data: q }, { data: ch }] = await Promise.all([
          d.from("chapter_refresh").select("block").eq("family_id", FAMILY),
          d.from("book_chapters").select("status").eq("family_id", FAMILY).eq("block", "roots").eq("lang", "ru"),
        ]);
        return `${(q ?? []).length}:${((ch ?? []) as { status: string }[])[0]?.status ?? "—"}`;
      },
      { timeout: 120_000, intervals: [1000] },
    )
    .toMatch(/^0:(ready|rejected)$/);
  const { data: usage } = await d.from("ai_usage").select("step").eq("family_id", FAMILY).eq("step", "assemble");
  expect(usage ?? []).toHaveLength(1);
  // глава собрана по последнему тексту — со всеми тремя правками
  const { data: ch } = await d.from("book_chapters").select("text, status").eq("family_id", FAMILY).eq("block", "roots").eq("lang", "ru").single();
  const row = ch as { text: string | null; status: string };
  if (row.status === "ready") expect(row.text).toContain("за рекой");

  await page.goto(`/f/${TOKEN}/chapter/roots`);
  await expect(page.getByTestId("chapter-progress")).toHaveCount(0);
  await shot(page, "3-after-decisions");
});
