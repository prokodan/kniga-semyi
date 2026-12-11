// К1 «Показ 2.0» (флаг kiosk_show_v2, #1145) на iPad (проект ipad — *.kiosk.spec.ts, WebKit, ландшафт):
//  1) полка → зум к книге → обложка раскрывается → листание разворотов RU | KR → назад к полке; касание — выход в архив;
//  2) prefers-reduced-motion — без зума и перелистывания, только затухание;
//  3) сторож: чужая книга (семья по приглашению с галочкой архива, киоск без согласия, «демо» не из списка) не попадает
//     в показ — ни на полку, ни в HTML страницы, даже по ?book=<её id>.
// Семьи создаются ТОЛЬКО в локальной базе e2e, имена вымышленные. ?tempo=0.1 — тот же показ в 10 раз быстрее.
import { expect, test, type Page } from "@playwright/test";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { E2E_ENV } from "./support";

const id = (n: number) => `00000000-0000-4000-8000-${(0x7761000 + n).toString(16).padStart(12, "0")}`;
const OK = { family: id(1), teller: id(2), story: id(3) };
const FOREIGN = [
  { key: "invite", family: id(11), teller: id(12), story: id(13), row: { source: "family", archive_consent: true } },
  { key: "no-consent", family: id(21), teller: id(22), story: id(23), row: { source: "kiosk", archive_consent: false } },
  { key: "fake-demo", family: id(31), teller: id(32), story: id(33), row: { source: "family", is_demo: true } },
] as const;
const FOREIGN_TEXT = "Чужая глава E2E — её не должно быть в показе";
const OK_FIRST = "Показ E2E: я родилась в саманном доме у арыка";
const OK_RU = Array.from({ length: 8 }, (_, i) =>
  `${i === 0 ? OK_FIRST : `Абзац ${i + 1}`}. Весной вся семья сажала рис, отец был бригадиром, а мама держала дом и пекла хлеб. ` +
  "Мы бегали к реке, ловили рыбу и возвращались, когда над степью уже зажигались звёзды.",
).join("\n\n");
const OK_KO = Array.from({ length: 8 }, (_, i) => `${i + 1}. 나는 흙집에서 태어났다. 봄이면 온 가족이 벼를 심었고 아버지는 작업반장이셨다. 우리는 강에서 물고기를 잡았다.`).join("\n\n");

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

const story = (o: { id: string; family: string; teller: string; text: string; textKo: string | null; title: string }) => ({
  id: o.id,
  family_id: o.family,
  storyteller_id: o.teller,
  block: "roots",
  question_id: "roots-01",
  transcript: o.text,
  text_ru: o.text,
  text_ko: o.textKo,
  title: o.title,
  status: "ready",
  duration_sec: 60,
});

const ALL = [OK.family, ...FOREIGN.map((f) => f.family)];

test.describe.configure({ mode: "serial" });

test.beforeAll(async () => {
  const d = db();
  await must("убрать прежние", d.from("families").delete().in("id", ALL));
  await must(
    "книга с согласием",
    d.from("families").insert({ id: OK.family, name: "Показ E2E · архив", access_token: "7761".repeat(16), source: "kiosk", archive_consent: true, book_langs: ["ru", "ko"], culture_packs: ["general", "koryo"] }),
  );
  await must("рассказчица", d.from("storytellers").insert({ id: OK.teller, family_id: OK.family, name: "Показова Вера", gender: "f", birth_year: 1941, birth_place: "Уштобе", consent_at: "2026-12-01T10:00:00+05:00" }));
  await must("глава", d.from("stories").insert(story({ id: OK.story, family: OK.family, teller: OK.teller, text: OK_RU, textKo: OK_KO, title: "Дом у арыка" })));
  for (const [i, f] of FOREIGN.entries()) {
    await must(`чужая ${f.key}`, d.from("families").insert({ id: f.family, name: `Чужая E2E ${f.key}`, access_token: `77${i}f`.repeat(16), book_langs: ["ru", "ko"], ...f.row }));
    await must(`чужой рассказчик ${f.key}`, d.from("storytellers").insert({ id: f.teller, family_id: f.family, name: `Чужой Рассказчик ${f.key}`, gender: "m", consent_at: "2026-12-01T10:00:00+05:00" }));
    await must(`чужая глава ${f.key}`, d.from("stories").insert(story({ id: f.story, family: f.family, teller: f.teller, text: `${FOREIGN_TEXT} (${f.key}).`, textKo: null, title: "Чужая" })));
  }
});

test.afterAll(async () => {
  await must("убрать семьи", db().from("families").delete().in("id", ALL));
});

async function kioskLogin(page: Page) {
  await page.goto("/kiosk");
  const pin = page.getByLabel("PIN волонтёра");
  if (await pin.isVisible().catch(() => false)) {
    await pin.fill(E2E_ENV.KIOSK_PIN);
    await page.getByRole("button", { name: "Войти" }).click();
  }
  await expect(page.getByRole("heading", { name: "Очередь дня" })).toBeVisible();
}

const log = (page: Page) => page.locator("[data-show2]").getAttribute("data-log").then((v) => v ?? "");

test("показ 2.0: полка → зум → листание → назад к полке; касание — выход в архив", async ({ page }) => {
  await kioskLogin(page);
  await page.goto("/kiosk/archive");
  await page.getByRole("link", { name: /Показ 2\.0/ }).click();
  await page.waitForURL(/\/kiosk\/archive\/show2/);
  await expect(page.locator("[data-show2]")).toHaveAttribute("data-motion", "full");
  await expect(page.locator("[data-shelf-book]").first()).toBeVisible();

  await page.goto(`/kiosk/archive/show2?book=${OK.family}&tempo=0.1`);
  const root = page.locator("[data-show2]");
  await expect(root.locator(`[data-shelf-book="${OK.family}"]`)).toHaveAttribute("data-kind", "archive");
  await expect.poll(() => log(page), { timeout: 20_000 }).toMatch(/shelf zoom open read/);
  await expect(root).toHaveAttribute("data-book-id", OK.family);
  // разворот на двух языках: слева русский, справа корейский
  await expect(root.locator('[data-book] [data-page="left"][lang="ru"]').first()).toContainText(OK_FIRST, { timeout: 5_000 });
  await expect(root.locator('[data-book] [data-page="right"][lang="ko"]').first()).toBeVisible();
  expect(Number(await root.getAttribute("data-spreads"))).toBeGreaterThan(1);
  // листание и возврат к полке
  await expect.poll(() => log(page), { timeout: 30_000 }).toMatch(/zoom open read flip read.* close shelf/);

  // К2: по бокам книги теперь кнопки «‹» «›» (они не выходят) — касаемся угла экрана
  await root.click({ position: { x: 40, y: 40 } });
  await page.waitForURL(/\/kiosk\/archive$/);
  await expect(page.getByRole("heading", { name: "Архив", exact: true })).toBeVisible();
});

test("показ 2.0: prefers-reduced-motion — без зума и перелистывания, затуханием", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await kioskLogin(page);
  await page.goto(`/kiosk/archive/show2?book=${OK.family}&tempo=0.1`);
  const root = page.locator("[data-show2]");
  await expect(root).toHaveAttribute("data-motion", "reduced");
  await expect.poll(() => log(page), { timeout: 30_000 }).toMatch(/shelf fade-in read fade read.* close shelf/);
  const seen = await log(page);
  expect(seen).not.toMatch(/\b(zoom|open|flip)\b/);
});

test("показ 2.0: чужая книга не попадает в показ — ни на полку, ни в HTML, ни по ?book=", async ({ page }) => {
  await kioskLogin(page);
  for (const f of FOREIGN) {
    await page.goto(`/kiosk/archive/show2?book=${f.family}&tempo=0.1`);
    const root = page.locator("[data-show2]");
    await expect(root.locator("[data-shelf-book]").first()).toBeVisible();
    await expect(root.locator(`[data-shelf-book="${f.family}"]`)).toHaveCount(0);
    // свой ?book= страница честно повторяет в адресе (RSC) — его вырезаем; больше id чужой семьи нигде быть не должно
    const html = (await page.content()).replaceAll(`book=${f.family}`, "");
    for (const g of FOREIGN) {
      expect(html, `в странице нет чужой семьи ${g.key}`).not.toContain(g.family);
      expect(html).not.toContain(`Чужой Рассказчик ${g.key}`);
    }
    expect(html).not.toContain(FOREIGN_TEXT);
    expect(html).not.toMatch(/access_token|\?token=|\/f\/[0-9a-f]{16}/);
    await expect.poll(() => log(page), { timeout: 20_000 }).toMatch(/read/);
    await expect(root).not.toHaveAttribute("data-book-id", f.family);
  }
});
