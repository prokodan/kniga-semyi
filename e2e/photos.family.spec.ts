// Ф1 (#2166, флаг book_photos_v1 — в обычном e2e включены все): фото у главы. Добавить → подписать → обрыв связи и повтор без второго фото →
// второе фото и выбор печатного → убрать; HEIC — просим другой снимок; гостевая ссылка голоса и чужая книга фото не видят; «Фото книги».
// Семья своя и вымышленная, снимки нарисованы кодом, только локальная база e2e. Снимки экрана — e2e-screens/photos/ (артефакт CI).
import { mkdirSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import sharp from "sharp";

const DIR = "e2e-screens/photos";

function keys() {
  const pixel = test.info().project.name === "pixel";
  const id = (n: number) => `00000000-0000-4000-8000-${(0xf10000 + (pixel ? 0x100 : 0) + n).toString(16).padStart(12, "0")}`;
  const hex = (n: number) => `${pixel ? "f1b" : "f1a"}${n}`.repeat(16);
  return { FAMILY: id(1), TELLER: id(2), STORY: id(11), TOKEN: hex(1), OTHER: id(3), OTHER_TOKEN: hex(2) };
}

/** Нарисованный «старый снимок»: тёплая рамка, дом и река — без людей. Телефонный: место съёмки и поворот — в EXIF. */
const drawn = (w: number, h: number, sky: string) =>
  sharp(
    Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 120 80" preserveAspectRatio="none"><rect width="120" height="80" fill="${sky}"/><rect y="50" width="120" height="30" fill="#8d8a5f"/><path d="M20 50V30l18-12 18 12v20z" fill="#b98d62"/><path d="M0 70q30-10 60 0t60 0v10H0z" fill="#6f8b93"/></svg>`,
    ),
  );
const phonePhoto = (sky = "#d9c7a3") =>
  drawn(1600, 1200, sky)
    .jpeg({ quality: 70 })
    .withExif({ IFD0: { Make: "TestPhone" }, IFD3: { GPSLatitudeRef: "N", GPSLatitude: "43/1 15/1 0/1" } })
    .toBuffer();

async function seed() {
  const k = keys();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  test.skip(!url || !key, "нужна локальная база e2e (supabase start)");
  const db = createClient(url!, key!, { auth: { persistSession: false } });
  const must = async (what: string, p: PromiseLike<{ error: { message: string } | null }>) => {
    const { error } = await p;
    if (error) throw new Error(`${what}: ${error.message}`);
  };
  await must("удалить семьи", db.from("families").delete().in("id", [k.FAMILY, k.OTHER]));
  await must("семьи", db.from("families").insert([
    { id: k.FAMILY, name: `Книга фото E2E · ${test.info().project.name}`, access_token: k.TOKEN, book_langs: ["ru", "ko"] },
    { id: k.OTHER, name: `Соседи E2E · ${test.info().project.name}`, access_token: k.OTHER_TOKEN, book_langs: ["ru", "ko"] },
  ]));
  await must("рассказчица", db.from("storytellers").insert({ id: k.TELLER, family_id: k.FAMILY, name: "Мария Ивановна", gender: "f", consent_at: "2026-12-16T10:00:00+05:00" }));
  await must(
    "рассказ",
    db.from("stories").insert({ id: k.STORY, family_id: k.FAMILY, storyteller_id: k.TELLER, block: "roots", question_id: "roots-01", transcript: "Дом стоял у реки.", text_ru: "Дом стоял у реки.", title: "Дом у реки", status: "ready", duration_sec: 60 }),
  );
  await must(
    "глава",
    db.from("book_chapters").insert({ family_id: k.FAMILY, storyteller_id: k.TELLER, source_hash: "e2e-f1", checks: [], gaps: [], attempts: 1, error: null, block: "roots", status: "ready", story_order: [k.STORY], captions: [], lang: "ru", title: "Дом у реки", epigraph: null, text: "Дом стоял у самой реки. Весной вода подходила к порогу, и мы ходили по доскам." }),
  );
}

async function shot(page: Page, name: string) {
  mkdirSync(DIR, { recursive: true });
  await page.screenshot({ path: `${DIR}/${test.info().project.name}-${page.viewportSize()?.width}-${name}.jpg`, type: "jpeg", quality: 60, fullPage: true });
}

const noSideScroll = async (page: Page) => expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), "прокрутка вбок").toBeLessThanOrEqual(0);

test.describe("Ф1: фото у главы", () => {
  test.describe.configure({ mode: "serial" });
  test.beforeAll(seed);

  test("добавить, подписать, выбрать печатное, убрать", async ({ page }) => {
    const { TOKEN, OTHER_TOKEN } = keys();
    const auth = { headers: { "x-family-token": TOKEN } };
    const photos = async () => ((await (await page.request.get("/api/photos", auth)).json()) as { photos: { id: string; inPrint: boolean; width: number; caption: string | null }[] }).photos;
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`/f/${TOKEN}/chapter/roots`);
    const block = page.getByTestId("photo-block");
    await expect(block).toHaveAttribute("data-count", "0");
    await shot(page, "1-empty");

    await test.step("снимок, который браузер не открыл (HEIC), — просим другой, на сервер он не уходит", async () => {
      await block.getByTestId("photo-file").setInputFiles({ name: "IMG_1.HEIC", mimeType: "image/heic", buffer: Buffer.from("0000ftypheic-не-открыть") });
      await expect(block.getByTestId("photo-error")).toContainText("Выберите, пожалуйста, другой");
      expect(await photos()).toHaveLength(0);
      await shot(page, "2-heic");
    });

    await test.step("ответ потерялся, потом связи нет — повтор, фото одно", async () => {
      let n = 0;
      await page.route("**/api/photos", async (route) => {
        if (route.request().method() !== "POST") return route.fallback();
        n++;
        if (n === 1) await route.fetch(); // сервер сохранил, но ответ до телефона не дошёл
        if (n <= 2) return route.abort("connectionreset");
        return route.fallback();
      });
      await block.getByTestId("photo-file").setInputFiles({ name: "house.jpg", mimeType: "image/jpeg", buffer: await phonePhoto() });
      await expect(block).toHaveAttribute("data-count", "1", { timeout: 30_000 });
      await page.unroute("**/api/photos");
      expect(n).toBe(3);
      expect(await photos()).toMatchObject([{ inPrint: true, width: 1600, caption: null }]);
      await expect(block.getByTestId("photo-image")).toBeVisible();
    });

    const [first] = await photos();
    await test.step("в отданных файлах нет ни камеры, ни места съёмки; чужой книге и гостевой ссылке — отказ", async () => {
      for (const v of ["screen", "print"]) {
        const r = await page.request.get(`/api/photos/${first!.id}?v=${v}`, auth);
        expect([r.status(), r.headers()["content-type"], r.headers()["cache-control"]]).toEqual([200, "image/jpeg", "private, no-store"]);
        const raw = (await r.body()).toString("latin1");
        for (const mark of ["Exif", "TestPhone", "GPS"]) expect(raw.includes(mark), `${v}: ${mark}`).toBe(false);
      }
      expect((await page.request.get(`/api/photos/${first!.id}`)).ok()).toBe(false);
      expect((await page.request.get(`/api/photos/${first!.id}`, { headers: { "x-family-token": OTHER_TOKEN } })).status()).toBe(404);
      expect((await page.request.delete(`/api/photos/${first!.id}`, { headers: { "x-family-token": OTHER_TOKEN } })).status()).toBe(404);
    });

    await test.step("подпись: сохраняется и видна после перезагрузки, длиннее 200 поле не берёт", async () => {
      await block.getByTestId("photo-caption-open").click();
      const field = block.getByRole("textbox");
      await field.fill("Дом бабушки у реки, весна 1957 года");
      await expect(block.getByTestId("photo-dictate")).toBeVisible();
      await shot(page, "3-caption");
      await block.getByTestId("photo-caption-save").click();
      await expect(block.getByTestId("photo-caption")).toContainText("Дом бабушки у реки, весна 1957 года", { timeout: 15_000 });
      await page.reload();
      await expect(block.getByTestId("photo-caption")).toContainText("Дом бабушки у реки");
      expect((await page.request.patch(`/api/photos/${first!.id}`, { ...auth, data: { caption: "а".repeat(201) } })).status()).toBe(400);
    });

    await test.step("второе фото: семья выбирает, какое печатать; больше двух не добавить", async () => {
      await block.getByTestId("photo-file").setInputFiles({ name: "small.jpg", mimeType: "image/jpeg", buffer: await drawn(900, 700, "#b7c7cf").jpeg().toBuffer() });
      await expect(block).toHaveAttribute("data-count", "2", { timeout: 30_000 });
      await expect(block.getByTestId("photo-add")).toHaveCount(0);
      await expect(block.getByTestId("photo-low")).toBeVisible(); // 900 px — для печати мало, говорим сразу
      await expect(block.getByTestId("photo-image")).toHaveCount(2);
      await noSideScroll(page);
      await shot(page, "4-choose");
      await block.getByTestId("photo-print").click();
      await expect.poll(async () => (await photos()).find((p) => p.inPrint)?.width).toBe(900);
      await expect(block.locator('[data-print="true"]').getByTestId("photo-low")).toBeVisible();
    });

    await test.step("«Фото книги»: все восемь мест, планшет и компьютер без прокрутки вбок", async () => {
      await page.getByTestId("photos-all").click();
      await expect(page.getByTestId("book-photos")).toBeVisible({ timeout: 15_000 });
      await expect(page.getByTestId("photo-block").or(page.getByTestId("photo-later"))).toHaveCount(8);
      await noSideScroll(page);
      await shot(page, "5-book");
      await page.setViewportSize({ width: 1280, height: 900 });
      await noSideScroll(page);
      await shot(page, "5-book");
      await page.goto(`/f/${TOKEN}/chapter/roots`);
      await expect(block.getByTestId("photo-image")).toHaveCount(2);
      await noSideScroll(page);
      await shot(page, "4-choose");
      await page.setViewportSize({ width: 390, height: 844 });
    });

    await test.step("убрать: с вопросом, файл больше не отдаётся", async () => {
      page.on("dialog", (d) => void d.accept());
      for (const left of ["1", "0"]) {
        await block.getByTestId("photo-remove").first().click();
        await expect(block).toHaveAttribute("data-count", left, { timeout: 15_000 });
      }
      expect((await page.request.get(`/api/photos/${first!.id}`, auth)).status()).toBe(404);
      expect(await photos()).toHaveLength(0);
    });
  });

  test("«Полная»: десять мест с разделами родных; гостевая ссылка голоса фото не видит", async ({ page }) => {
    const res = await page.request.post("/api/families", {
      multipart: { region: "KZ", name: `Книга фото E2E ${Date.now().toString(36)}`, storytellerName: "Бабушка Мария", packs: "kz", spoken: "ru", book: "ru", consent: "1" },
    });
    expect(res.status(), await res.text()).toBe(201);
    const { token } = (await res.json()) as { token: string };
    const auth = { "x-family-token": token };
    const paid = await page.request.post("/api/checkout", { headers: auth, data: { plan: "digital-3", extras: [], idempotencyKey: `e2e-photos-${Date.now()}` } });
    expect(paid.ok(), await paid.text()).toBe(true);
    const add = await page.request.post("/api/photos", { headers: auth, multipart: { slot: "family_voices", photo: { name: "p.jpg", mimeType: "image/jpeg", buffer: await phonePhoto("#c9b8d0") } } });
    expect(add.status(), await add.text()).toBe(201);
    const { photo } = (await add.json()) as { photo: { id: string } };

    // надиктовать подпись: только расшифровка, сама ничего не сохраняет
    const said = await page.request.post("/api/photos/dictate", { headers: auth, multipart: { lang: "ru", durationSec: "5", audio: { name: "c.webm", mimeType: "audio/webm", buffer: Buffer.alloc(4096, 7) } } });
    expect(said.status(), await said.text()).toBe(200);
    const { text } = (await said.json()) as { text: string };
    expect(text.length).toBeGreaterThan(0);
    expect(text.length).toBeLessThanOrEqual(200);

    const { path } = (await (await page.request.post("/api/voices/link", { headers: auth, data: {} })).json()) as { path: string };
    const guest = { "x-family-token": path.split("/").pop()! };
    expect((await page.request.get("/api/photos", { headers: guest })).ok()).toBe(false);
    expect((await page.request.get(`/api/photos/${photo.id}`, { headers: guest })).ok()).toBe(false);

    await page.goto(`/f/${token}/chapter/photos`);
    await expect(page.getByTestId("photo-block").or(page.getByTestId("photo-later"))).toHaveCount(10);
    await expect(page.locator('[data-slot="family_voices"]').getByTestId("photo-image")).toBeVisible({ timeout: 15_000 });
    await shot(page, "6-full");
  });
});
