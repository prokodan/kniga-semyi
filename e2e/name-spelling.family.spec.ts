// Чат U (флаг name_spelling; в e2e окружение включает его всем): правка имени в древе или словаре — без ИИ и без
// пересборки глава, рассказ, разворот RU | KR показывают новое написание сразу; PDF, собранный до правки, — отметка
// «Есть правки имён — соберите книгу заново» на плитке и на экране книги, после сборки по кнопке отметки нет.
//  1) древо: «Галя Тэнг» → «Галя Тен» (и 갈랴 텡 → 갈랴 텐) — ответ «Сохранили — имя обновится во всех главах…»;
//  2) словарь: «Күлшат» → «Күләш» (ручка словаря);
//  3) глава (раздел), её корейский текст, рассказ /chapter — новое написание с падежом («Галю Тен», «Күләшты»);
//  4) тексты в базе не тронуты (stories, book_chapters).
// Текст самого PDF проверяет unit-тест lib/spelling/book.test.ts (mupdf). Семья — только в локальной базе e2e;
// флаг book_nav — семье через labs (хаб с плиткой «Книга PDF»). Имя *.family.spec.ts — проекты iphone и pixel.
import { expect, test } from "@playwright/test";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const SAVED = "Сохранили — имя обновится во всех главах, рассказах, книге и сказках";
const NOTE = "Есть правки имён — соберите книгу заново";

function keys() {
  const pixel = test.info().project.name === "pixel";
  const id = (n: number) => `00000000-0000-4000-8000-${(0x875000 + (pixel ? 0x100 : 0) + n).toString(16).padStart(12, "0")}`;
  return {
    FAMILY: id(1),
    TELLER: id(2),
    TOKEN: (pixel ? "875b" : "875a").repeat(16),
    S: { roots: id(11), love: id(12) },
    CH: { roots: id(21), rootsKo: id(22) },
    E: { galya: id(31), kulshat: id(32) },
  };
}

const ROOTS = "Уштобе, сорок первый. Күлшатты апа звали к столу первой, она и меня растила.";
const LOVE = "В шестьдесят третьем увидел Галю Тэнг, учительницу. С Галей Тэнг мы прожили сорок лет.";
const CHAPTER_RU = [ROOTS, LOVE].join("\n\n");
const CHAPTER_KO = ["1941년 우슈토베. 퀼샤트 아파가 나를 키웠다.", "1963년에 갈랴 텡을 처음 봤다. 갈랴 텡과 사십 년을 살았다."].join("\n\n");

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

async function seed() {
  const { FAMILY, TELLER, TOKEN, S, CH, E } = keys();
  const d = db();
  const story = (sid: string, question_id: string, title: string, text: string, ko: string, min: number, facts: unknown[]) => ({
    id: sid,
    family_id: FAMILY,
    storyteller_id: TELLER,
    block: "roots",
    question_id,
    transcript: text,
    text_ru: text,
    title,
    quote: null,
    text_ko: ko,
    title_ko: "뿌리",
    facts,
    status: "ready",
    duration_sec: 60,
    created_at: new Date(Date.now() - min * 60_000).toISOString(),
  });
  const chapter = (id: string, lang: string, text: string, title: string) => ({
    id,
    family_id: FAMILY,
    storyteller_id: TELLER,
    block: "roots",
    lang,
    status: "ready",
    title,
    epigraph: null,
    text,
    story_order: [S.roots, S.love],
    captions: [],
    source_hash: "e2e-875-roots",
    scores: {},
    checks: [],
    gaps: [],
    attempts: 1,
    error: null,
  });
  await must("удалить семью", d.from("families").delete().eq("id", FAMILY));
  await must("семья", d.from("families").insert({ id: FAMILY, name: `Написание имён E2E · ${test.info().project.name}`, access_token: TOKEN, book_langs: ["ru", "ko"], culture_packs: ["general", "koryo"], labs: ["book_nav"] }));
  await must("рассказчик", d.from("storytellers").insert({ id: TELLER, family_id: FAMILY, name: "Ким Чер Су", gender: "m", birth_year: 1940, birth_place: "Уштобе", consent_at: "2026-11-20T10:00:00+05:00" }));
  await must(
    "истории",
    d.from("stories").insert([
      story(S.roots, "roots-01", "Күлшат апа", ROOTS, "퀼샤트 아파가 나를 키웠다.", 60, [{ type: "place", value: "Уштобе" }]),
      story(S.love, "roots-02", "Учительница", LOVE, "1963년에 갈랴 텡을 처음 봤다.", 50, [{ type: "person", value: "Галя Тэнг", relation: "учительница" }]),
    ]),
  );
  await must(
    "главы",
    d.from("book_chapters").insert([chapter(CH.roots, "ru", CHAPTER_RU, "Дом и учительница"), chapter(CH.rootsKo, "ko", CHAPTER_KO, "집과 선생님")]),
  );
  await must(
    "словарь",
    d.from("family_entities").insert([
      { id: E.galya, family_id: FAMILY, kind: "person", name_ru: "Галя Тэнг", name_ko: "갈랴 텡", description: "учительница", story_ids: [S.love], source: "auto" },
      { id: E.kulshat, family_id: FAMILY, kind: "person", name_ru: "Күлшат", name_ko: "퀼샤트", description: "апа", story_ids: [S.roots], source: "auto" },
    ]),
  );
}

test.describe("чат U: имя в древе / словаре → новое написание при показе (name_spelling)", () => {
  test.describe.configure({ mode: "serial" });
  test.beforeAll(seed);

  test("PDF до правки; древо и словарь — «Сохранили — имя обновится…»; глава, KR, рассказ — сразу новое; PDF — отметка до сборки", async ({ page, request }) => {
    const { FAMILY, TOKEN, S, E } = keys();
    const health = await (await request.get("/api/health")).json();
    expect(health.flags_on, "сайт со всеми флагами — и name_spelling").toContain("name_spelling");

    await test.step("PDF собран до правки — отметки нет", async () => {
      const built = await request.post(`/api/books/${FAMILY}/build?token=${TOKEN}`);
      expect(built.status()).toBe(200);
      await page.goto(`/f/${TOKEN}`);
      await expect(page.getByTestId("tile-book")).toContainText("собрать и скачать");
      await expect(page.getByTestId("tile-book")).not.toContainText(NOTE);
    });

    await test.step("древо: «Галя Тэнг» → «Галя Тен», 갈랴 텡 → 갈랴 텐", async () => {
      await page.goto(`/f/${TOKEN}/tree`);
      await page.getByRole("button", { name: /^Галя Тэнг/ }).first().click();
      const sheet = page.getByRole("dialog");
      await sheet.getByRole("button", { name: "✎ Исправить" }).click();
      await sheet.getByLabel("Имя", { exact: true }).fill("Галя Тен");
      await sheet.getByLabel("По-корейски").fill("갈랴 텐");
      await sheet.getByRole("button", { name: "Сохранить" }).click();
      await expect(page.getByRole("status")).toContainText(SAVED);
    });

    await test.step("словарь: «Күлшат» → «Күләш» — тот же ответ, без перевода и пересборки", async () => {
      const res = await request.patch(`/api/families/${TOKEN}/entities/${E.kulshat}`, { data: { name_ru: "Күләш" } });
      expect(res.status()).toBe(200);
      const body = await res.json();
      expect(body).toEqual(expect.objectContaining({ message: SAVED, retranslate: [], bookOutdated: false }));
    });

    await test.step("глава (раздел) и её корейский — новое написание, с падежом", async () => {
      await page.goto(`/f/${TOKEN}/chapter/roots`);
      const ru = page.getByTestId("chapter-text-ru");
      await expect(ru).toContainText("Галю Тен, учительницу");
      await expect(ru).toContainText("С Галей Тен мы прожили");
      await expect(ru).toContainText("Күләшты апа");
      await expect(ru).not.toContainText("Тэнг");
      await page.getByTestId("chapter-langs").getByRole("tab", { name: "한국어" }).click();
      await expect(page.getByTestId("chapter-text-ko")).toContainText("갈랴 텐을");
      await expect(page.getByTestId("chapter-text-ko")).not.toContainText("텡");
    });

    await test.step("рассказ /chapter — разворот RU | KR", async () => {
      await page.goto(`/chapter/${S.love}?token=${TOKEN}`);
      await expect(page.getByText("С Галей Тен мы прожили", { exact: false }).first()).toBeVisible();
      // корейская страница разворота на телефоне — за вкладкой языка: текст на странице, не обязательно на экране
      await expect(page.getByText("갈랴 텐을", { exact: false }).first()).toBeAttached();
      await expect(page.getByText("텡", { exact: false })).toHaveCount(0);
      await expect(page.getByText("Тэнг", { exact: false })).toHaveCount(0);
    });

    await test.step("PDF собран до правки — отметка на плитке и экране книги; собрали — отметки нет", async () => {
      await page.goto(`/f/${TOKEN}`);
      await expect(page.getByTestId("tile-book")).toContainText(NOTE);
      await page.goto(`/book/${TOKEN}`);
      await expect(page.getByTestId("names-changed")).toContainText(NOTE);
      expect((await request.post(`/api/books/${FAMILY}/build?token=${TOKEN}`)).status()).toBe(200);
      const pdf = await request.get(`/api/books/${FAMILY}/pdf?token=${TOKEN}`);
      expect(pdf.status()).toBe(200);
      expect((await pdf.body()).subarray(0, 5).toString()).toBe("%PDF-");
      await page.goto(`/book/${TOKEN}`);
      await expect(page.getByText(/Книга готова:/)).toBeVisible();
      await expect(page.getByTestId("names-changed")).toHaveCount(0);
      await page.goto(`/f/${TOKEN}`);
      await expect(page.getByTestId("tile-book")).not.toContainText(NOTE);
    });

    await test.step("тексты в базе не тронуты — замены только при показе", async () => {
      const d = db();
      const { data: st } = await d.from("stories").select("text_ru, text_ko").eq("id", S.love).single();
      expect(st!.text_ru).toContain("Галю Тэнг");
      expect(st!.text_ko).toContain("갈랴 텡");
      const { data: ch } = await d.from("book_chapters").select("text").eq("family_id", FAMILY).eq("lang", "ru").single();
      expect(ch!.text).toContain("Күлшатты");
      const { data: sp } = await d.from("family_spellings").select("from_ru, to_ru, from_ko, to_ko, source").eq("family_id", FAMILY).order("created_at");
      expect(sp).toEqual([
        { from_ru: "Галя Тэнг", to_ru: "Галя Тен", from_ko: "갈랴 텡", to_ko: "갈랴 텐", source: "tree" },
        { from_ru: "Күлшат", to_ru: "Күләш", from_ko: null, to_ko: null, source: "names" },
      ]);
    });
  });
});
