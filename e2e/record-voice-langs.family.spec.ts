// Л4c (#1352, флаги interview_lang_full + spoken_en / spoken_uk / spoken_ko + lang_live — в обычном e2e включены все): экран записи на
// ko / en / uk — вопрос звучит голосом на языке рассказа (▶ есть, пометки «вопросы будут текстом» нет), запрос голоса
// уходит с языком вопроса; смена языка на лету — следующий вопрос и его голос уже на новом языке. AI_MODE=mock: студийных
// клипов ko / en / uk в локальной базе нет — звучит живой синтез заглушки; клип библиотеки выбирается тем же текстом
// (юнит: lib/voice/lang-voice.test.ts). ТР4 (флаг spoken_tr — в e2e включён): tr — так же, голосом. Тексты и имена — вымышленные.
import { expect, test, type Page, type Request } from "@playwright/test";
import { familyIdByToken, iosAudio, startFirstStory } from "./support";

type SpeakBody = { text: string; lang?: string };

/** Тела запросов POST /api/voice/speak — что и на каком языке просит озвучить экран. */
function speakLog(page: Page): SpeakBody[] {
  const out: SpeakBody[] = [];
  page.on("request", (r: Request) => {
    if (r.method() !== "POST" || !new URL(r.url()).pathname.endsWith("/api/voice/speak")) return;
    try {
      out.push(JSON.parse(r.postData() ?? "{}") as SpeakBody);
    } catch {
      /* не JSON — не наш запрос */
    }
  });
  return out;
}

async function newFamily(page: Page, o: { spoken: string; packs: string; tag: string }): Promise<string> {
  const res = await page.request.post("/api/families", {
    multipart: {
      region: "KZ",
      name: `Книга семьи E2E voice-${o.tag} ${Date.now().toString(36)}`,
      storytellerName: "Бабушка Вера",
      packs: o.packs,
      spoken: o.spoken,
      book: "ru",
      consent: "1",
    },
  });
  expect(res.status(), `POST /api/families: ${await res.text()}`).toBe(201);
  return ((await res.json()) as { url: string }).url;
}

/** Корё мар целиком (spoken_langs = ["koryo"]) на /start не предлагается — ставим прямо в локальной базе e2e. */
async function tellInKoryoOnly(url: string): Promise<void> {
  const token = decodeURIComponent(/\/f\/([^/?#]+)/.exec(new URL(url, "http://x").pathname)![1]!);
  const familyId = await familyIdByToken(token);
  const { createClient } = await import("@supabase/supabase-js");
  const d = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });
  const { error } = await d.from("storytellers").update({ spoken_langs: ["koryo"] }).eq("family_id", familyId);
  expect(error?.message ?? null).toBeNull();
}

type AskLang = "ko" | "en" | "uk" | "tr";

const LANG_TEXT: Record<AskLang, RegExp> = {
  ko: /[\uAC00-\uD7AF]/u,
  en: /^[^\u0400-\u04FF]*[A-Za-z][^\u0400-\u04FF]*$/u,
  uk: /[іїєґ’]|ви/iu,
  tr: /^[^\u0400-\u04FF]*[çğıİşöüÇĞŞÖÜ][^\u0400-\u04FF]*$/u, // ТР4: латиница с турецкими буквами, без кириллицы
};

async function expectVoicedIn(page: Page, log: SpeakBody[], lang: AskLang) {
  const heading = page.getByRole("heading", { level: 1 });
  await expect(heading).toBeVisible({ timeout: 30_000 });
  await expect(heading).toHaveText(LANG_TEXT[lang], { timeout: 30_000 });
  await expect(page.getByTestId("record-text-only")).toHaveCount(0);
  const listen = page.getByTestId("record-listen");
  await expect(listen).toBeVisible();
  const head = ((await heading.textContent()) ?? "").trim().slice(0, 12);
  // автоозвучка могла уже спросить сервер (ответ в кэше страницы) — тогда «▶» запроса не повторит; иначе спросит сейчас
  await listen.click();
  const mine = () => log.filter((b) => b.text.includes(head));
  await expect.poll(() => mine().length, { timeout: 15_000 }).toBeGreaterThan(0);
  expect(mine().every((b) => b.lang === lang), JSON.stringify(mine())).toBe(true);
}

const LANG_NAME: Record<"en" | "uk" | "tr", string> = { en: "английски", uk: "украински", tr: "турецки" };

for (const c of [
  { lang: "en" as const, spoken: "en", packs: "general" },
  { lang: "uk" as const, spoken: "uk", packs: "ua" },
  { lang: "tr" as const, spoken: "tr", packs: "general" }, // ТР4: вопросы tr — голосом (в ТР2 были только текстом)
]) {
  test(`Л4c: экран записи по-${LANG_NAME[c.lang]} — вопрос голосом на языке рассказа`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await iosAudio(page);
    const log = speakLog(page);
    await page.goto(await newFamily(page, { spoken: c.spoken, packs: c.packs, tag: c.lang }));
    await startFirstStory(page);
    await page.waitForURL(/\/record\//);
    await expectVoicedIn(page, log, c.lang);
  });
}

// Л9b (#1423, флаг spoken_ko — в e2e включён): «По-корейски» на /start (spoken_langs = ["ko"], не корё мар) — вопрос банка
// по-корейски и голосом на корейском. В проде флаг выключен — там вопросы по-русски (юнит: lib/voice/lang-voice.test.ts).
test("Л9b: экран записи «По-корейски» (spoken_ko) — вопрос по-корейски и голосом на корейском", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await iosAudio(page);
  const log = speakLog(page);
  await page.goto(await newFamily(page, { spoken: "ko", packs: "general", tag: "ko-spoken" }));
  await startFirstStory(page);
  await page.waitForURL(/\/record\//);
  await expectVoicedIn(page, log, "ko");
});

test("Л4c: экран записи по-корейски (корё мар целиком) — вопрос банка по-корейски и голосом на корейском", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await iosAudio(page);
  const log = speakLog(page);
  const url = await newFamily(page, { spoken: "ru,koryo", packs: "koryo", tag: "ko" });
  await tellInKoryoOnly(url);
  await page.goto(url);
  await startFirstStory(page);
  await page.waitForURL(/\/record\//);
  await expectVoicedIn(page, log, "ko");
});

test("Л4c: смена языка на лету — следующий вопрос и его голос на новом языке", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await iosAudio(page);
  const log = speakLog(page);
  await page.goto(await newFamily(page, { spoken: "ru", packs: "general", tag: "live" }));
  await startFirstStory(page);
  await page.waitForURL(/\/record\//);

  const chip = page.getByTestId("record-lang-chip");
  await expect(chip).toBeVisible({ timeout: 30_000 });
  const heading = page.getByRole("heading", { level: 1 });
  await expect(heading).toHaveText(/[а-яё]/iu);
  const first = (await heading.textContent())?.trim() ?? "";

  // лист: у английского голос есть — ▶ образец или ничего, но не «вопросы будут текстом»
  await page.waitForLoadState("networkidle").catch(() => undefined);
  const sheet = page.locator('[data-testid="sheet-question-lang"][data-open="true"]');
  await expect(async () => {
    await chip.click();
    await expect(sheet).toHaveCount(1, { timeout: 2000 });
  }).toPass({ timeout: 20_000 });
  const enRow = sheet.getByTestId("sheet-question-lang-list-en");
  await expect(enRow).toBeVisible();
  await expect(sheet.getByTestId("sheet-question-lang-list-text-en")).toHaveCount(0);
  await enRow.click();
  await expect(chip).toHaveAttribute("data-lang", "en", { timeout: 20_000 });
  await sheet.getByTestId("sheet-question-lang-done").click();

  // вопрос на экране не сбрасывается; следующий — по-английски и голосом на английском
  await expect(heading).toHaveText(first);
  await page.getByTestId("record-skip").click(); // З1: экран рассказчика — на языке рассказа (en — «Skip»)
  await expect(heading).not.toHaveText(first, { timeout: 30_000 });
  await expectVoicedIn(page, log, "en");
});
