// Две сказки на базе #466 (флаги little_story / tales_v2; в e2e FLAGS_ON не задан → все флаги включены).
// Две тестовые семьи пишутся прямо в локальную базу e2e (как синтетическое древо в tree-screens; в staging и прод не попадают):
//   • «Жақыпова Гүлнар Серікқызы», книга RU + KZ, пакет kz: внуки в древе (Әлихан, Алина, Тимур) → галочки, снять одну,
//     «История для самых маленьких»: посвящение только по именам, картинка на всю страницу и текст на плашке, «Қазақша» —
//     та же сказка, картинки те же. «Сказка 2.0»: 3 истории из 8 — «Сказка откроется, когда…» и прогресс; добавили ещё
//     шесть — открылась: 10 страниц, своя обложка, мораль;
//   • «Ким Анна Петровна», книга RU + KR, пакет koryo, внучка «Ким Алина» (name_ko 김알리나) — корейские PDF: посвящение
//     хангылем (#474).
// PDF обеих сказок (little: Pangolin + Gaegu, tale2: Kurale + Gowun Batang) на RU / KZ / KO → vitest
// (lib/book/pdf/tale.test.ts, TALE_PDF_IN) проверяет шрифт и буквы и рисует обложку и развороты → e2e-screens/tale/ (артефакт CI).
// Только проект iphone: обе семьи общие, второй браузер (pixel) переписывал бы их параллельно.
import { execFileSync } from "node:child_process";
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import taleFixture from "@/fixtures/ai/tale.json";
import taleV2Fixture from "@/fixtures/ai/tale_v2.json";
import kkFixture from "@/fixtures/ai/translate.kk.json";
import { DEMO_STORY_SEEDS } from "@/fixtures/demo/family";

const DIR = "e2e-screens/tale";
/** Агенту без доступа к артефактам — снимки base64 в лог (только ветки z3/tale*) */
const LOG = (process.env.GITHUB_HEAD_REF ?? "").startsWith("z3/tale");

const id = (n: number) => `00000000-0000-4000-8000-${(0x466000 + n).toString(16).padStart(12, "0")}`;
const KZ = { family: id(1), storyteller: id(2), token: "466a".repeat(16) };
const KO = { family: id(11), storyteller: id(12), token: "466b".repeat(16) };
const P = { gulnar: id(21), aizhan: id(22), alikhan: id(23), alina: id(24), timur: id(25), anna: id(31), olga: id(32), alinaKo: id(33) };

let db: SupabaseClient;
const must = async (what: string, p: PromiseLike<{ error: { message: string } | null }>) => {
  const { error } = await p;
  if (error) throw new Error(`${what}: ${error.message}`);
};
/** Готовые истории демо: from…to по списку DEMO_STORY_SEEDS (у каждой свой раздел карты жизни) */
const stories = (family: string, storyteller: string, from: number, to: number) =>
  DEMO_STORY_SEEDS.slice(from, to).map((s, i) => ({
    family_id: family,
    storyteller_id: storyteller,
    block: s.block,
    question_id: s.question_id,
    transcript: s.transcript,
    text_ru: s.edit.text_ru,
    title: s.edit.title,
    quote: s.edit.quote,
    status: "ready",
    duration_sec: 120,
    created_at: new Date(Date.now() - (20 - from - i) * 60_000).toISOString(),
  }));

test.describe.configure({ mode: "serial" });

async function seed() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  test.skip(!url || !key, "нужна локальная база e2e (supabase start)");
  db = createClient(url!, key!, { auth: { persistSession: false } });

  for (const f of [KZ, KO]) await must("удалить семью", db.from("families").delete().eq("id", f.family));
  const person = (family: string, pid: string, name: string, gender: "f" | "m", birth: number, nameKo = "") => ({
    id: pid,
    family_id: family,
    kind: "person",
    name_ru: name,
    name_ko: nameKo,
    description: "",
    story_ids: [],
    source: "family",
    birth_year: birth,
    gender,
  });
  const parent = (family: string, from: string, to: string) => ({ family_id: family, from_entity_id: from, to_entity_id: to, kind: "parent", source: "family" });
  // ---- RU + KZ, внуки в древе; 3 истории в 3 разделах (порог «Сказки 2.0» — 8 историй — не набран) ----
  await must(
    "семья KZ",
    db.from("families").insert({ id: KZ.family, name: "Сказка E2E · KZ", access_token: KZ.token, book_langs: ["ru", "kk"], culture_packs: ["general", "kz"] }),
  );
  await must("рассказчица KZ", db.from("storytellers").insert({ id: KZ.storyteller, family_id: KZ.family, name: "Жақыпова Гүлнар Серікқызы", gender: "f" }));
  await must(
    "люди KZ",
    db.from("family_entities").insert([
      person(KZ.family, P.gulnar, "Жақыпова Гүлнар Серікқызы", "f", 1948),
      person(KZ.family, P.aizhan, "Айжан", "f", 1975),
      person(KZ.family, P.alikhan, "Нұрланов Әлихан Нұрланұлы", "m", 2012),
      person(KZ.family, P.alina, "Алина", "f", 2015),
      person(KZ.family, P.timur, "Тимур", "m", 2018),
    ]),
  );
  await must("рассказчица на древе", db.from("storytellers").update({ entity_id: P.gulnar }).eq("id", KZ.storyteller));
  await must(
    "связи KZ",
    db.from("family_relations").insert([parent(KZ.family, P.gulnar, P.aizhan), parent(KZ.family, P.aizhan, P.alikhan), parent(KZ.family, P.aizhan, P.alina), parent(KZ.family, P.aizhan, P.timur)]),
  );
  await must("главы KZ", db.from("stories").insert(stories(KZ.family, KZ.storyteller, 0, 3)));
  // ---- RU + KR: 9 историй, внучка с корейским написанием имени (#474) ----
  await must("семья KO", db.from("families").insert({ id: KO.family, name: "Сказка E2E · KO", access_token: KO.token, book_langs: ["ru", "ko"], culture_packs: ["general", "koryo"] }));
  await must("рассказчица KO", db.from("storytellers").insert({ id: KO.storyteller, family_id: KO.family, name: "Ким Анна Петровна", gender: "f" }));
  await must(
    "люди KO",
    db.from("family_entities").insert([
      person(KO.family, P.anna, "Ким Анна Петровна", "f", 1946, "김안나"),
      person(KO.family, P.olga, "Ольга", "f", 1972),
      person(KO.family, P.alinaKo, "Ким Алина", "f", 2016, "김알리나"),
    ]),
  );
  await must("рассказчица KO на древе", db.from("storytellers").update({ entity_id: P.anna }).eq("id", KO.storyteller));
  await must("связи KO", db.from("family_relations").insert([parent(KO.family, P.anna, P.olga), parent(KO.family, P.olga, P.alinaKo)]));
  await must("главы KO", db.from("stories").insert([...stories(KO.family, KO.storyteller, 0, 7), ...stories(KO.family, KO.storyteller, 0, 2)]));
}

const shots: string[] = [];
test.afterAll(() => {
  if (!LOG) return;
  for (const f of shots) console.log(`SCREEN ${f} ${readFileSync(f).toString("base64")} END`);
});

test("две сказки: внуки из древа, только имена, портрет на всю страницу, языки, порог «Сказки 2.0», PDF RU / KZ / KO", async ({ page }) => {
  test.skip(test.info().project.name !== "iphone", "семьи общие — только один браузер");
  test.setTimeout(300_000);
  await seed();
  mkdirSync(DIR, { recursive: true });
  const shot = async (name: string) => {
    await page.screenshot({ path: `${DIR}/${name}.jpg`, type: "jpeg", quality: 60, fullPage: true });
    shots.push(`${DIR}/${name}.jpg`);
  };

  await test.step("«для самых маленьких»: внуки из древа — галочками, по умолчанию все; финал включён", async () => {
    await page.goto(`/extras/${KZ.token}/tale`);
    await expect(page.getByRole("link", { name: /Для самых маленьких/ })).toHaveAttribute("aria-current", "page");
    for (const name of ["Әлихан", "Алина", "Тимур"]) await expect(page.getByRole("checkbox", { name })).toBeChecked();
    await expect(page.getByText("Нұрланұлы")).toHaveCount(0); // только имена
    await expect(page.getByRole("checkbox", { name: /эта девочка — твоя бабушка/ })).toBeChecked();
    await expect(page.getByLabel("Для кого сказка? Имя внука или внучки (можно пропустить)")).toHaveCount(0);
    await page.getByRole("checkbox", { name: "Тимур" }).uncheck();
    await shot("screen-01-choose");
  });

  await test.step("«Написать сказку» → обложка на всю страницу: название и посвящение Әлихан и Алина, без Тимура", async () => {
    await page.getByRole("button", { name: "Написать сказку" }).click();
    await expect(page.getByRole("heading", { level: 2, name: taleFixture.title })).toBeVisible({ timeout: 60_000 });
    await expect(page.getByText("Внукам: Әлихан, Алина")).toBeVisible();
    await expect(page.getByRole("checkbox", { name: "Тимур" })).not.toBeChecked();
    await expect(page.getByAltText("Обложка сказки")).toBeVisible({ timeout: 30_000 });
    await shot("screen-02-little-cover");
  });

  await test.step("страница — картинка-портрет и текст поверх; «Қазақша» — та же сказка, картинки не перерисовываются", async () => {
    await page.getByRole("button", { name: "Следующая страница" }).click();
    const img = page.getByAltText("Картинка к странице 1", { exact: true });
    await expect(img).toBeVisible({ timeout: 30_000 });
    const box = await img.boundingBox();
    expect(box!.height / box!.width).toBeGreaterThan(1.4); // портрет 2:3, не квадрат
    await expect(page.getByText(taleFixture.pages[0]!.text)).toBeVisible();
    const before = await img.getAttribute("src");
    await page.getByRole("button", { name: "Қазақша" }).click();
    await expect(page.getByText(kkFixture.text.slice(0, 40)).first()).toBeVisible({ timeout: 30_000 });
    await expect(page.getByRole("button", { name: "Қазақша" })).toHaveAttribute("aria-pressed", "true");
    expect(await img.getAttribute("src")).toBe(before);
    await shot("screen-03-little-kk");
    await expect(page.getByRole("link", { name: "Скачать PDF · A5" })).toHaveAttribute("href", /kind=little&lang=kk&size=A5/);
    await expect(page.getByRole("link", { name: "Скачать PDF · A4" })).toBeVisible();
  });

  await test.step("«Сказка 2.0»: 3 истории из 8 — «Сказка откроется, когда…» и прогресс", async () => {
    await page.getByRole("link", { name: /Сказка 2\.0/ }).click();
    await page.waitForURL(/kind=tale2/);
    await expect(page.getByText("Сказка откроется, когда в книге будет 8 историй из 3 разделов")).toBeVisible();
    await expect(page.getByText("Готовые истории: 3 из 8")).toBeVisible();
    await expect(page.getByText("Разделы книги с историями: 3 из 3")).toBeVisible();
    await expect(page.getByRole("button", { name: "Написать сказку" })).toHaveCount(0);
    await expect(page.getByRole("link", { name: "Записать ещё историю" })).toBeVisible();
    await shot("screen-04-tale2-locked");
    // сервер тоже не пишет сказку до порога
    const res = await page.request.post("/api/extras/tale", { headers: { "x-family-token": KZ.token }, data: { action: "write", kind: "tale2" } });
    expect(res.status()).toBe(409);
    expect((await res.json()).message).toMatch(/^Сказка откроется, когда/);
  });

  await test.step("ещё шесть историй → «Сказка 2.0» открылась: 10 страниц, обложка-иллюстрация, мораль", async () => {
    await must("главы KZ, ещё шесть", db.from("stories").insert([...stories(KZ.family, KZ.storyteller, 3, 7), ...stories(KZ.family, KZ.storyteller, 0, 2)]));
    await page.reload();
    await expect(page.getByText(/Сказка откроется/)).toHaveCount(0);
    for (const name of ["Әлихан", "Алина", "Тимур"]) await expect(page.getByRole("checkbox", { name })).toBeChecked();
    await page.getByRole("button", { name: "Написать сказку" }).click();
    await expect(page.getByRole("heading", { level: 2, name: taleV2Fixture.title })).toBeVisible({ timeout: 60_000 });
    await expect(page.getByText("Внукам: Әлихан, Алина, Тимур")).toBeVisible();
    await expect(page.getByAltText("Обложка сказки")).toBeVisible({ timeout: 60_000 });
    await expect(page.getByText(/Рисуем картинки/)).toHaveCount(0, { timeout: 90_000 }); // 10 страниц + обложка
    await shot("screen-05-tale2-cover");
    await page.getByRole("button", { name: "Следующая страница" }).click();
    await expect(page.getByAltText("Картинка к странице 1", { exact: true })).toBeVisible();
    await expect(page.getByText("1 / 10")).toBeVisible();
    await expect(page.getByText(taleV2Fixture.pages[0]!.text)).toBeVisible();
    await shot("screen-06-tale2-page");
    await expect(page.getByText(taleV2Fixture.moral, { exact: true })).toHaveCount(1); // последняя страница книжки — мораль
    await expect(page.getByRole("link", { name: "Скачать PDF · A5" })).toHaveAttribute("href", /kind=tale2&lang=ru&size=A5/);
    // первая сказка семьи на месте
    await page.getByRole("link", { name: /Для самых маленьких/ }).click();
    await expect(page.getByRole("heading", { level: 2, name: taleFixture.title })).toBeVisible();
  });

  await test.step("корейская семья: обе сказки написаны, картинки на месте", async () => {
    for (const kind of ["little", "tale2"] as const) {
      const res = await page.request.post("/api/extras/tale", { headers: { "x-family-token": KO.token }, data: { action: "write", kind } });
      expect(res.status(), kind).toBe(200);
      const view = await res.json();
      expect(view.pages).toHaveLength(kind === "tale2" ? 10 : 4);
      // картинки первых страниц и обложки — для снимков (заглушка mock, SVG-портрет)
      for (const p of kind === "tale2" ? [100, 0, 1, 2, 3] : [0, 1, 2, 3]) {
        const img = await page.request.post("/api/extras/tale", { headers: { "x-family-token": KO.token }, data: { action: "illustrate", kind, page: p } });
        expect(img.status(), `${kind} ${p}`).toBe(200);
      }
    }
  });

  const pdfs: string[] = [];
  await test.step("PDF: little / tale2 × RU / KZ / KO; A4; чужой язык и выключенный продукт — 404", async () => {
    for (const kind of ["little", "tale2"] as const) {
      for (const [lang, token] of [
        ["ru", KZ.token],
        ["kk", KZ.token],
        ["ko", KO.token],
      ] as const) {
        const res = await page.request.get(`/api/extras/tale/pdf?token=${token}&kind=${kind}&lang=${lang}`, { timeout: 60_000 });
        expect(res.status(), `${kind}-${lang}`).toBe(200);
        expect(res.headers()["content-type"]).toContain("application/pdf");
        const file = `${DIR}/${kind}-${lang}.pdf`;
        writeFileSync(file, await res.body());
        pdfs.push(`${kind}-${lang}=${file}`);
      }
    }
    const a4 = await page.request.get(`/api/extras/tale/pdf?token=${KO.token}&kind=tale2&lang=ru&size=A4`, { timeout: 60_000 });
    expect(a4.status()).toBe(200);
    expect(a4.headers()["content-disposition"]).toContain("skazka-2-a4.pdf");
    // язык не из книги семьи: 404
    const bad = await page.request.get(`/api/extras/tale/pdf?token=${KO.token}&kind=tale2&lang=kk`);
    expect(bad.status()).toBe(404);
  });

  await test.step("шрифты и буквы в PDF, корейское посвящение хангылем, снимки обложки и разворотов", async () => {
    execFileSync("npx", ["vitest", "run", "lib/book/pdf/tale.test.ts"], {
      stdio: "inherit",
      timeout: 180_000,
      env: { ...process.env, TALE_PDF_OUT: DIR, TALE_PDF_IN: pdfs.join(","), TALE_PDF_KO_NAME: "알리나", AI_MODE: "mock" },
    });
    const sheets = readdirSync(DIR).filter((f) => /^site-sheet-(little|tale2)-(ru|kk|ko)\.png$/.test(f));
    expect(sheets.length).toBeGreaterThanOrEqual(6);
    for (const f of sheets) shots.push(`${DIR}/${f}`);
  });
});
