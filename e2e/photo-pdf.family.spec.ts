// Ф3 (#2170, флаг book_photos_v1 — в обычном e2e включены все): фото главы в готовом PDF. Семья добавила и подписала фото → собрала книгу → в файле
// снимок целиком и страниц не меньше → подпись сменили — экран книги зовёт пересобрать. Чужая книга PDF не открывает. Как фото стоит на
// странице, проверяет lib/book/pdf/photos.test.ts. Семья своя и вымышленная, снимок нарисован кодом, только локальная база e2e.
import { mkdirSync, writeFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import sharp from "sharp";
import { buildPdf } from "./build-pdf";

const DIR = "e2e-screens/photo-pdf";
const id = (n: number) => `00000000-0000-4000-8000-${(0xf30000 + n).toString(16).padStart(12, "0")}`;
const FAMILY = id(1);
const OTHER = id(2);
const TELLER = id(3);
const STORY = id(4);
const TOKEN = "f3a1".repeat(16);
const OTHER_TOKEN = "f3a2".repeat(16);
const TEXT = "Дом стоял у самой реки. Весной вода подходила к порогу, и мы ходили по доскам.";

let db: SupabaseClient | null = null;
const must = async (what: string, p: PromiseLike<{ error: { message: string } | null }>) => {
  const { error } = await p;
  if (error) throw new Error(`${what}: ${error.message}`);
};

test.describe("Ф3: фото главы в PDF", () => {
  test.beforeAll(async () => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    test.skip(!url || !key, "нужна локальная база e2e (supabase start)");
    test.skip(test.info().project.name !== "iphone", "сам файл от телефона не зависит — один раз, в проекте iphone");
    db = createClient(url!, key!, { auth: { persistSession: false } });
    await must("удалить семьи", db.from("families").delete().in("id", [FAMILY, OTHER]));
    await must("семьи", db.from("families").insert([
      { id: FAMILY, name: "Книга фото в PDF E2E", access_token: TOKEN, book_langs: ["ru"] },
      { id: OTHER, name: "Соседи PDF E2E", access_token: OTHER_TOKEN, book_langs: ["ru"] },
    ]));
    await must("рассказчица", db.from("storytellers").insert({ id: TELLER, family_id: FAMILY, name: "Мария Ивановна", gender: "f", consent_at: "2026-12-16T10:00:00+05:00" }));
    await must("рассказ", db.from("stories").insert({ id: STORY, family_id: FAMILY, storyteller_id: TELLER, block: "roots", question_id: "roots-01", transcript: TEXT, text_ru: TEXT, title: "Дом у реки", status: "ready", duration_sec: 60 }));
    await must("глава", db.from("book_chapters").insert({ family_id: FAMILY, storyteller_id: TELLER, source_hash: "e2e-f3", checks: [], gaps: [], attempts: 1, error: null, block: "roots", status: "ready", story_order: [STORY], captions: [], lang: "ru", title: "Дом у реки", epigraph: null, text: TEXT }));
  });
  test.afterAll(async () => {
    await db?.from("families").delete().in("id", [FAMILY, OTHER]);
  });

  test("добавили фото — оно в файле; сменили подпись — книга зовёт пересобрать", async ({ page }) => {
    test.setTimeout(4 * 60_000);
    const auth = { headers: { "x-family-token": TOKEN } };
    const pdf = async () => {
      const built = await buildPdf(page.request, FAMILY, TOKEN);
      expect(built.ok(), await built.text()).toBe(true);
      let body = Buffer.alloc(0);
      await expect
        .poll(async () => {
          const r = await page.request.get(`/api/books/${FAMILY}/pdf?token=${TOKEN}`);
          body = r.ok() ? Buffer.from(await r.body()) : Buffer.alloc(0);
          return body.subarray(0, 5).toString();
        }, { timeout: 120_000, intervals: [1000, 2000, 5000] })
        .toBe("%PDF-");
      return body;
    };
    const photosIn = (body: Buffer) => [...body.toString("latin1").matchAll(/\/Width (\d+)/g)].map((x) => Number(x[1])).filter((w) => w === 640).length;

    const picture = await sharp(
      Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="640" height="480" viewBox="0 0 120 90"><rect width="120" height="90" fill="#d9c7a3"/><rect y="56" width="120" height="34" fill="#8d8a5f"/><path d="M20 56V34l18-12 18 12v22z" fill="#8a4b32"/><rect x="2" y="2" width="116" height="86" fill="none" stroke="#1d3d2f" stroke-width="3"/></svg>`),
    ).jpeg({ quality: 80 }).toBuffer();
    const added = await page.request.post("/api/photos", { ...auth, multipart: { slot: "roots", photo: { name: "house.jpg", mimeType: "image/jpeg", buffer: picture } } });
    expect(added.status(), await added.text()).toBe(201);
    const { photo } = (await added.json()) as { photo: { id: string } };
    const caption = (text: string) => page.request.patch(`/api/photos/${photo.id}`, { ...auth, data: { caption: text, lang: "ru" } });
    expect((await caption("Дом бабушки у реки, весна 1957 года")).ok()).toBe(true);

    const book = await pdf();
    expect(photosIn(book)).toBeGreaterThan(0);
    mkdirSync(DIR, { recursive: true });
    writeFileSync(`${DIR}/book.pdf`, book);
    expect((await page.request.get(`/api/books/${FAMILY}/pdf?token=${OTHER_TOKEN}`)).ok()).toBe(false);

    await page.goto(`/book/${TOKEN}`);
    await expect(page.getByText("Главы обновились")).toHaveCount(0);
    expect((await caption("Калитка и сад")).ok()).toBe(true);
    await expect(async () => {
      await page.goto(`/book/${TOKEN}`);
      await expect(page.getByText("Главы обновились")).toBeVisible({ timeout: 5_000 });
    }).toPass({ timeout: 60_000 });
    await page.screenshot({ path: `${DIR}/book-updated.jpg`, type: "jpeg", quality: 60, fullPage: true });

    expect((await page.request.delete(`/api/photos/${photo.id}`, auth)).ok()).toBe(true);
    expect(photosIn(await pdf())).toBe(0);
  });
});
