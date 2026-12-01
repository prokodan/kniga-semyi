// #466 общая база сказок (флаги little_story / tales_v2; в e2e FLAGS_ON не задан → все флаги включены).
// Две тестовые семьи пишутся прямо в локальную базу e2e (как синтетическое древо в tree-screens; в staging и прод не попадают):
//   • «Жақыпова Гүлнар Серікқызы», книга RU + KZ, пакет kz: внуки в древе (Әлихан, Алина, Тимур) → галочки, снять одну,
//     финал, «Написать сказку», посвящение только по именам, «Қазақша» — та же сказка по-казахски, картинки те же;
//   • «Ким Анна Петровна», книга RU + KR, пакет koryo — для корейского PDF.
// PDF сказки обоими наборами шрифтов (little: Pangolin + Gaegu, tale2: Kurale + Gowun Batang) на RU / KZ / KO → vitest
// (lib/book/pdf/tale.test.ts, TALE_PDF_IN) проверяет шрифт и буквы и рисует разворот → e2e-screens/tale/ (артефакт CI).
// Только проект iphone: обе семьи общие, второй браузер (pixel) переписывал бы их параллельно.
import { execFileSync } from "node:child_process";
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import taleFixture from "@/fixtures/ai/tale.json";
import kkFixture from "@/fixtures/ai/translate.kk.json";
import { DEMO_STORY_SEEDS } from "@/fixtures/demo/family";

const DIR = "e2e-screens/tale";
/** Агенту без доступа к артефактам — снимки base64 в лог (только ветки z3/tale*) */
const LOG = (process.env.GITHUB_HEAD_REF ?? "").startsWith("z3/tale");

const id = (n: number) => `00000000-0000-4000-8000-${(0x466000 + n).toString(16).padStart(12, "0")}`;
const KZ = { family: id(1), storyteller: id(2), token: "466a".repeat(16) };
const KO = { family: id(11), storyteller: id(12), token: "466b".repeat(16) };
const P = { gulnar: id(21), aizhan: id(22), alikhan: id(23), alina: id(24), timur: id(25) };

test.describe.configure({ mode: "serial" });

async function seed() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  test.skip(!url || !key, "нужна локальная база e2e (supabase start)");
  const db = createClient(url!, key!, { auth: { persistSession: false } });
  const must = async (what: string, p: PromiseLike<{ error: { message: string } | null }>) => {
    const { error } = await p;
    if (error) throw new Error(`${what}: ${error.message}`);
  };
  const stories = (family: string, storyteller: string) =>
    DEMO_STORY_SEEDS.slice(0, 3).map((s, i) => ({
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
      created_at: new Date(Date.now() - (10 - i) * 60_000).toISOString(),
    }));

  for (const f of [KZ, KO]) await must("удалить семью", db.from("families").delete().eq("id", f.family));
  // ---- RU + KZ, внуки в древе ----
  await must(
    "семья KZ",
    db.from("families").insert({ id: KZ.family, name: "Сказка E2E · KZ", access_token: KZ.token, book_langs: ["ru", "kk"], culture_packs: ["general", "kz"] }),
  );
  await must("рассказчица KZ", db.from("storytellers").insert({ id: KZ.storyteller, family_id: KZ.family, name: "Жақыпова Гүлнар Серікқызы", gender: "f" }));
  const person = (pid: string, name: string, gender: "f" | "m", birth: number) => ({
    id: pid,
    family_id: KZ.family,
    kind: "person",
    name_ru: name,
    name_ko: "",
    description: "",
    story_ids: [],
    source: "family",
    birth_year: birth,
    gender,
  });
  await must(
    "люди",
    db.from("family_entities").insert([
      person(P.gulnar, "Жақыпова Гүлнар Серікқызы", "f", 1948),
      person(P.aizhan, "Айжан", "f", 1975),
      person(P.alikhan, "Нұрланов Әлихан Нұрланұлы", "m", 2012),
      person(P.alina, "Алина", "f", 2015),
      person(P.timur, "Тимур", "m", 2018),
    ]),
  );
  await must("рассказчица на древе", db.from("storytellers").update({ entity_id: P.gulnar }).eq("id", KZ.storyteller));
  const parent = (from: string, to: string) => ({ family_id: KZ.family, from_entity_id: from, to_entity_id: to, kind: "parent", source: "family" });
  await must("связи", db.from("family_relations").insert([parent(P.gulnar, P.aizhan), parent(P.aizhan, P.alikhan), parent(P.aizhan, P.alina), parent(P.aizhan, P.timur)]));
  await must("главы KZ", db.from("stories").insert(stories(KZ.family, KZ.storyteller)));
  // ---- RU + KR ----
  await must("семья KO", db.from("families").insert({ id: KO.family, name: "Сказка E2E · KO", access_token: KO.token, book_langs: ["ru", "ko"], culture_packs: ["general", "koryo"] }));
  await must("рассказчица KO", db.from("storytellers").insert({ id: KO.storyteller, family_id: KO.family, name: "Ким Анна Петровна", gender: "f" }));
  await must("главы KO", db.from("stories").insert(stories(KO.family, KO.storyteller)));
}

const shots: string[] = [];
test.afterAll(() => {
  if (!LOG) return;
  for (const f of shots) console.log(`SCREEN ${f} ${readFileSync(f).toString("base64")} END`);
});

test("сказка: внуки из древа, только имена, финал, казахский — те же картинки; PDF обоими шрифтами RU / KZ / KO", async ({ page }) => {
  test.skip(test.info().project.name !== "iphone", "семьи общие — только один браузер");
  test.setTimeout(240_000);
  await seed();
  mkdirSync(DIR, { recursive: true });

  await test.step("внуки из древа — галочками, по умолчанию все; финал включён", async () => {
    await page.goto(`/extras/${KZ.token}/tale`);
    for (const name of ["Әлихан", "Алина", "Тимур"]) await expect(page.getByRole("checkbox", { name })).toBeChecked();
    await expect(page.getByText("Нұрланұлы")).toHaveCount(0); // только имена
    await expect(page.getByRole("checkbox", { name: /эта девочка — твоя бабушка/ })).toBeChecked();
    await expect(page.getByLabel("Для кого сказка? Имя внука или внучки (можно пропустить)")).toHaveCount(0);
    await page.getByRole("checkbox", { name: "Тимур" }).uncheck();
    await page.screenshot({ path: `${DIR}/screen-01-choose.jpg`, type: "jpeg", quality: 60, fullPage: true });
    shots.push(`${DIR}/screen-01-choose.jpg`);
  });

  await test.step("«Написать сказку» → посвящение Әлихан и Алина, без Тимура", async () => {
    await page.getByRole("button", { name: "Написать сказку" }).click();
    await expect(page.getByRole("heading", { level: 2, name: taleFixture.title })).toBeVisible({ timeout: 60_000 });
    await expect(page.getByText("Внукам: Әлихан, Алина")).toBeVisible();
    await expect(page.getByRole("checkbox", { name: "Тимур" })).not.toBeChecked();
  });

  await test.step("«Қазақша» — та же сказка по-казахски, картинки не перерисовываются", async () => {
    await page.getByRole("button", { name: "Следующая страница" }).click();
    const img = page.getByAltText("Картинка к странице 1");
    await expect(img).toBeVisible({ timeout: 30_000 });
    const before = await img.getAttribute("src");
    await page.getByRole("button", { name: "Қазақша" }).click();
    await expect(page.getByText(kkFixture.text.slice(0, 40)).first()).toBeVisible({ timeout: 30_000 });
    await expect(page.getByRole("button", { name: "Қазақша" })).toHaveAttribute("aria-pressed", "true");
    expect(await img.getAttribute("src")).toBe(before);
    await page.screenshot({ path: `${DIR}/screen-02-kk.jpg`, type: "jpeg", quality: 60, fullPage: true });
    shots.push(`${DIR}/screen-02-kk.jpg`);
    await expect(page.getByRole("link", { name: /PDF для самых маленьких · A5/ })).toBeVisible();
    await expect(page.getByRole("link", { name: /PDF «Сказка 2\.0» · A5/ })).toBeVisible();
  });

  await test.step("корейская семья: сказка написана", async () => {
    const res = await page.request.post("/api/extras/tale", { headers: { "x-family-token": KO.token }, data: { action: "write" } });
    expect(res.status()).toBe(200);
    // картинка первой страницы — для разворота (заглушка mock, SVG)
    const img = await page.request.post("/api/extras/tale", { headers: { "x-family-token": KO.token }, data: { action: "illustrate", page: 0 } });
    expect(img.status()).toBe(200);
  });

  const pdfs: string[] = [];
  await test.step("PDF: little / tale2 × RU / KZ / KO", async () => {
    for (const set of ["little", "tale2"] as const) {
      for (const [lang, token] of [
        ["ru", KZ.token],
        ["kk", KZ.token],
        ["ko", KO.token],
      ] as const) {
        const res = await page.request.get(`/api/extras/tale/pdf?token=${token}&lang=${lang}&fonts=${set}`, { timeout: 60_000 });
        expect(res.status(), `${set}-${lang}`).toBe(200);
        expect(res.headers()["content-type"]).toContain("application/pdf");
        const file = `${DIR}/${set}-${lang}.pdf`;
        writeFileSync(file, await res.body());
        pdfs.push(`${set}-${lang}=${file}`);
      }
    }
    // флаги не дают другим семьям PDF? — язык не из книги: 404
    const bad = await page.request.get(`/api/extras/tale/pdf?token=${KO.token}&lang=kk`);
    expect(bad.status()).toBe(404);
  });

  await test.step("шрифты и буквы в PDF, снимки разворотов", async () => {
    execFileSync("npx", ["vitest", "run", "lib/book/pdf/tale.test.ts"], {
      stdio: "inherit",
      timeout: 180_000,
      env: { ...process.env, TALE_PDF_OUT: DIR, TALE_PDF_IN: pdfs.join(","), AI_MODE: "mock" },
    });
    const spreads = readdirSync(DIR).filter((f) => /^site-spread-(little|tale2)-(ru|kk|ko)\.png$/.test(f));
    expect(spreads.length).toBeGreaterThanOrEqual(6);
    for (const f of readdirSync(DIR).filter((x) => x.endsWith(".png"))) shots.push(`${DIR}/${f}`);
  });
});
