// Ф2 (#2169, флаг photo_story_v1 — в обычном e2e включены все): рассказ по снимку. Вопрос интервью → «Рассказать по фотографии» → снимок →
// «Расскажите, что на этом снимке?» → несколько слов стали подписью → второй снимок и рассказ → семья выбирает печатное → рассказ в главе
// обычным путём; снимок убрали — рассказ на месте, рассказ удалили — снимок на месте. Семья своя, снимки нарисованы кодом, база локальная.
// Снимки экрана — e2e-screens/photo-story/ (артефакт CI).
import { mkdirSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import sharp from "sharp";
import { audioFile } from "./support";

const DIR = "e2e-screens/photo-story";
const LONG_SEC = 60;

/** Нарисованный «старый снимок»: дом и река — без людей. */
const drawn = (sky: string, w = 900, h = 640) =>
  sharp(
    Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 120 80" preserveAspectRatio="none"><rect width="120" height="80" fill="${sky}"/><rect y="50" width="120" height="30" fill="#8d8a5f"/><path d="M20 50V30l18-12 18 12v20z" fill="#b98d62"/><path d="M0 70q30-10 60 0t60 0v10H0z" fill="#6f8b93"/></svg>`,
    ),
  )
    .jpeg({ quality: 70 })
    .toBuffer();
const file = async (sky: string, w?: number, h?: number) => ({ name: "snimok.jpg", mimeType: "image/jpeg", buffer: await drawn(sky, w, h) });

function base() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  test.skip(!url || !key, "нужна локальная база e2e (supabase start)");
  return createClient(url!, key!, { auth: { persistSession: false } });
}

async function shot(page: Page, name: string, fullPage = true) {
  mkdirSync(DIR, { recursive: true });
  await page.screenshot({ path: `${DIR}/${test.info().project.name}-${page.viewportSize()?.width}-${name}.jpg`, type: "jpeg", quality: 60, fullPage, animations: "disabled" });
}

/** Без прокрутки вбок; кнопки экрана — не ниже 48 px. */
async function fits(page: Page) {
  const got = await page.evaluate(() => ({
    side: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    small: [...document.querySelectorAll<HTMLElement>('[data-testid="photo-story"] main button, [data-testid="photo-story"] main a')].filter((e) => e.getClientRects().length > 0 && e.getBoundingClientRect().height < 47.5).map((e) => e.textContent),
  }));
  expect(got).toEqual({ side: 0, small: [] });
}

interface View {
  id: string;
  slot: string | null;
  inPrint: boolean;
  caption: string | null;
  /** О снимке рассказали; id рассказа браузер не видит */
  story: boolean;
}

async function family(page: Page) {
  const res = await page.request.post("/api/families", {
    multipart: { region: "KZ", name: `Книга снимков E2E ${Date.now().toString(36)}`, storytellerName: "Бабушка Мария", packs: "kz", spoken: "ru", book: "ru", consent: "1" },
  });
  expect(res.status(), await res.text()).toBe(201);
  const { token, storytellerId } = (await res.json()) as { token: string; storytellerId: string };
  const auth = { "x-family-token": token };
  const photos = async () => ((await (await page.request.get("/api/photos", { headers: auth })).json()) as { photos: View[] }).photos;
  return { token, storytellerId, auth, photos };
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    try {
      localStorage.setItem("ks:mic-hint-hidden", "1");
    } catch {
      /* нет localStorage — подсказка покажется, тесту не мешает */
    }
  });
  await page.setViewportSize({ width: 390, height: 844 });
});

test("снимок до записи: подпись, рассказ, выбор печатного, удаление с обеих сторон", async ({ page }) => {
  test.setTimeout(5 * 60_000);
  const db = base();
  const { token, storytellerId, auth, photos } = await family(page);
  const story = async (id: string) => (await db.from("stories").select("status, block, question_id, question_text, transcript, text_ru").eq("id", id).single()).data!;
  const flow = page.getByTestId("photo-story");
  const done = page.getByTestId("ps-done");
  const record = async (sec: number) => {
    await page.locator('input[type="file"][accept*="audio"]').setInputFiles(audioFile("snimok.wav", sec));
    await page.getByRole("button", { name: "Отправить рассказ" }).click();
    await expect(done).toBeVisible({ timeout: 60_000 });
  };

  await test.step("вход — тихая строка под вопросом интервью", async () => {
    await page.goto(`/record/${token}?welcome=done`);
    await expect(page.getByTestId("photo-story-link")).toBeVisible({ timeout: 45_000 });
    // строка видна целиком; на экране пониже — видна или спрятана под панелью записи, но не разрезана
    const cut = () =>
      page.evaluate(() => {
        const at = document.querySelector('[data-testid="photo-story-link"]')!.getBoundingClientRect();
        const dock = document.querySelector('[data-testid="record-dock"]')!.getBoundingClientRect();
        return at.bottom - 12 <= dock.top ? "видна" : at.top >= dock.top - 1 ? "под панелью" : "разрезана";
      });
    await expect.poll(cut).toBe("видна");
    await shot(page, "1-vopros", false);
    for (const height of [820, 790, 760, 720, 664]) {
      await page.setViewportSize({ width: 390, height });
      await expect.poll(cut, { message: `высота ${height}` }).not.toBe("разрезана");
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByTestId("photo-story-link").click();
    await expect(flow).toHaveAttribute("data-step", "home", { timeout: 30_000 });
    await fits(page);
    await shot(page, "2-vybor");
  });

  await test.step("не снимок — просим другой, на сервер он не уходит", async () => {
    await page.getByTestId("ps-file").setInputFiles({ name: "IMG_1.HEIC", mimeType: "image/heic", buffer: Buffer.from("0000ftypheic-не-открыть") });
    await expect(page.getByTestId("ps-error")).toContainText("Выберите, пожалуйста, другой");
    expect(await photos()).toHaveLength(0);
  });

  await test.step("до оплаты глава одна: сразу вопрос о снимке, запись — на экране", async () => {
    await page.getByTestId("ps-file").setInputFiles(await file("#d9c7a3"));
    await expect(page.getByTestId("ps-question")).toHaveText("Расскажите, что на этом снимке?", { timeout: 30_000 });
    await expect(page.getByTestId("ps-block")).toHaveText("Корни");
    await expect(page.getByTestId("photo-image")).toBeVisible();
    await expect(page.getByTestId("ps-chapter-other")).toHaveCount(0);
    expect(await photos()).toMatchObject([{ slot: null, story: false, inPrint: false }]);
    await fits(page);
    await shot(page, "3-rasskaz");
  });

  await test.step("несколько слов — подпись к снимку, а не пустая глава", async () => {
    await record(2);
    await expect(done).toHaveAttribute("data-state", "caption", { timeout: 60_000 });
    await expect(page.getByTestId("ps-caption")).toContainText("Уштобе");
    await fits(page);
    await shot(page, "4-podpis");
    expect(await photos()).toMatchObject([{ slot: "roots", story: false, inPrint: true }]);
    const { data } = await db.from("stories").select("status").eq("storyteller_id", storytellerId);
    expect(data).toEqual([{ status: "skipped" }]);
  });

  let storyId = "";
  await test.step("второй снимок и рассказ: в главе уже есть фото — печатное выбирает семья", async () => {
    await page.getByTestId("ps-next").click();
    await page.getByTestId("ps-file").setInputFiles(await file("#b7c7cf", 640, 900));
    await expect(page.getByTestId("ps-question")).toBeVisible({ timeout: 30_000 });
    await record(LONG_SEC);
    await expect(done).toHaveAttribute("data-state", "story", { timeout: 60_000 });
    await expect(page.getByTestId("ps-choice")).toHaveCount(2);
    await expect(page.getByTestId("ps-choice").getByTestId("photo-image")).toHaveCount(2);
    await fits(page);
    await shot(page, "5-kakoe-pechatat");
    const told = (await photos()).find((p) => p.story)!;
    expect(told).toMatchObject({ slot: "roots", inPrint: false });
    storyId = (await db.from("book_photos").select("story_id").eq("id", told.id).single()).data!.story_id as string;
    expect(storyId).toBeTruthy();
    await page.getByTestId("ps-print").click();
    await expect.poll(async () => (await photos()).map((p) => [p.story, p.inPrint])).toEqual([
      [false, false],
      [true, true],
    ]);
  });

  await test.step("рассказ идёт в главу обычным путём, вопрос снимка записан", async () => {
    await expect.poll(async () => (await story(storyId)).status, { timeout: 90_000 }).toBe("ready");
    expect(await story(storyId)).toMatchObject({ block: "roots", question_id: null, question_text: "Расскажите, что на этом снимке?" });
  });

  await test.step("разговор после снимка — на своём месте", async () => {
    await page.getByTestId("ps-finish").click();
    await expect(page.getByTestId("record-dock")).toBeVisible({ timeout: 45_000 });
  });

  await test.step("повтор отправки не заводит второй рассказ и связь; чужая книга не видит", async () => {
    const id = (await photos()).find((p) => p.story)!.id;
    const other = await family(page);
    const url = `/api/photo-story/${id}?story=${storyId}`;
    expect((await page.request.get(url, { headers: other.auth })).status()).toBe(404);
    expect((await page.request.get(url)).ok()).toBe(false);
    expect(await (await page.request.get(url, { headers: auth })).json()).toMatchObject({ state: "story", photo: { story: true } });
    await db.from("families").delete().eq("access_token", other.token);
  });

  await test.step("убрали снимок — рассказ цел; удалили рассказ — снимок цел, без висящей связи", async () => {
    const [caption, told] = await photos();
    expect((await page.request.delete(`/api/photos/${caption!.id}`, { headers: auth })).ok()).toBe(true);
    expect((await story(storyId)).status).toBe("ready");
    expect((await db.from("stories").delete().eq("id", storyId)).error).toBeNull();
    expect(await photos()).toMatchObject([{ id: told!.id, story: false, slot: "roots", inPrint: true }]);
  });

  await test.step("книга оплачена: глава — на выбор; снимок ждёт рассказа, лишний можно убрать", async () => {
    const paid = await page.request.post("/api/checkout", { headers: auth, data: { plan: "digital-2", extras: [], idempotencyKey: `e2e-ps-${Date.now()}` } });
    expect(paid.ok(), await paid.text()).toBe(true);
    await page.goto(`/record/${token}/photo`);
    await page.getByTestId("ps-file").setInputFiles(await file("#cbb7a0"));
    await expect(flow).toHaveAttribute("data-step", "chapter", { timeout: 30_000 });
    await expect(page.getByTestId("ps-chapters").getByRole("button")).toHaveCount(8);
    await fits(page);
    await shot(page, "6-glava");
    await page.getByTestId("ps-chapter-love").click();
    await expect(page.getByTestId("ps-block")).toBeVisible();
    // ушли, не рассказав: снимок ждёт
    await page.reload();
    await expect(page.getByTestId("ps-waiting")).toHaveCount(1);
    await expect(page.getByTestId("photo-image")).toBeVisible();
    await fits(page);
    await shot(page, "7-zhdut");
    await page.setViewportSize({ width: 1280, height: 900 });
    await fits(page);
    await shot(page, "7-zhdut");
    await page.getByTestId("ps-tell").click();
    await page.getByTestId("ps-chapter-love").click();
    await expect(page.getByTestId("photo-image")).toBeVisible();
    await fits(page);
    await shot(page, "3-rasskaz");
    page.on("dialog", (d) => void d.accept());
    await page.getByTestId("ps-other").click();
    await page.getByTestId("ps-remove").click();
    await expect(page.getByTestId("ps-waiting")).toHaveCount(0);
  });
  await db.from("families").delete().eq("access_token", token);
});

test("шесть языков: вопрос о снимке — на языке рассказа", async ({ page }) => {
  test.setTimeout(3 * 60_000);
  const db = base();
  const { token, storytellerId, auth } = await family(page);
  const add = await page.request.post("/api/photo-story", { headers: auth, multipart: { photo: await file("#d9c7a3") } });
  expect(add.status(), await add.text()).toBe(201);
  const ask = {
    kk: "Айтыңызшы, бұл суретте не бейнеленген?",
    ko: "이 사진에는 어떤 이야기가 담겨 있나요?",
    en: "Tell us, what is in this picture?",
    uk: "Розкажіть, що на цьому знімку?",
    tr: "Anlatır mısınız, bu fotoğrafta ne var?",
  };
  for (const [lang, question] of Object.entries(ask)) {
    await test.step(lang, async () => {
      const { error } = await db.from("storytellers").update({ spoken_langs: [lang] }).eq("id", storytellerId);
      expect(error).toBeNull();
      await page.goto(`/record/${token}/photo`);
      await expect(page.getByTestId("ps-waiting")).toHaveCount(1);
      await fits(page);
      await page.getByTestId("ps-tell").click();
      await expect(page.getByTestId("ps-question")).toHaveText(question);
      await expect(page.getByTestId("photo-image")).toBeVisible();
      await fits(page);
      await shot(page, `8-${lang}`);
    });
  }
  await db.from("families").delete().eq("access_token", token);
});
