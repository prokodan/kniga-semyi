// #1222, #1227 (чат Д4c, флаг design_v3 — в обычном e2e включены все флаги): приветствие рассказчика, выбор главы, страницы
// сказки и «Истории для самых маленьких» в виде v3. Ширины 390 / 768; проект iphone — WebKit (iPhone Safari), pixel — Chromium.
// Действия и тексты проверяют прежние спеки (welcome, tales, saas.journey, ui-inventory) — с флагом они идут на этих экранах;
// «те же кнопки без флага и с флагом» — vitest (record-rest-v3.test.ts, tale-v3.test.ts).
// Семьи — только в локальной базе e2e. Снимки — e2e-screens/record-rest-v3/ (артефакт CI).
import { mkdirSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { spineFor } from "@/content/questions/spine";

const DIR = "e2e-screens/record-rest-v3";
const PHONE = { width: 390, height: 844 } as const;
const SIZES = [PHONE, { width: 768, height: 1024 }] as const;
const WALNUT_DEEP = "rgb(33, 27, 24)";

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

/** Семья n (свои id и токен на проект): рассказчик с согласием. */
async function seedFamily(n: number) {
  const pixel = test.info().project.name === "pixel";
  const id = (k: number) => `00000000-0000-4000-8000-${(0x122200 + (pixel ? 0x80 : 0) + n * 0x10 + k).toString(16).padStart(12, "0")}`;
  const token = `${pixel ? "d4b" : "d4a"}${n}`.repeat(16);
  const d = db();
  await must("удалить семью", d.from("families").delete().eq("id", id(1)));
  await must("семья", d.from("families").insert({ id: id(1), name: `Вид v3 E2E ${n} · ${test.info().project.name}`, access_token: token, book_langs: ["ru"], culture_packs: ["general"] }));
  await must("рассказчик", d.from("storytellers").insert({ id: id(2), family_id: id(1), name: "Ким Николай Петрович", gender: "m", birth_year: 1941, consent_at: "2026-12-01T10:00:00+05:00" }));
  return { familyId: id(1), storytellerId: id(2), token };
}

async function shot(page: Page, name: string) {
  const w = page.viewportSize()?.width ?? 0;
  const project = test.info().project.name;
  mkdirSync(DIR, { recursive: true });
  const jpg = await page.screenshot({ path: `${DIR}/${project}-${w}-${name}.jpg`, type: "jpeg", quality: 40, fullPage: true });
  // как в record-v3: base64 в лог — для агентов без доступа к артефактам (только iPhone 390 — одного набора хватает)
  if (project === "iphone" && w === PHONE.width) console.log(`REST3-JPG ${name} ${jpg.toString("base64")}`);
}

/** Замеры внутри <main>: низкие кнопки, мелкий текст, контраст, прокрутка вбок. */
async function measure(page: Page, minTarget: number) {
  return page.evaluate((min) => {
    const main = document.querySelector("main")!;
    const rgb = (c: string): [number, number, number, number] | null => {
      const x = /^rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)$/.exec(c);
      return x ? [Number(x[1]), Number(x[2]), Number(x[3]), x[4] === undefined ? 1 : Number(x[4])] : null;
    };
    const lum = ([r, g, b]: [number, number, number, number]) => {
      const f = (v: number) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
      return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
    };
    const shown = (e: Element) => {
      if (e.getClientRects().length === 0 || e.closest("[aria-hidden=true], :disabled")) return false;
      for (let x: Element | null = e; x; x = x.parentElement) {
        const s = getComputedStyle(x);
        if (s.visibility === "hidden" || Number(s.opacity) < 0.99) return false;
      }
      return true;
    };
    const bgOf = (e: Element) => {
      for (let x: Element | null = e; x; x = x.parentElement) {
        const c = rgb(getComputedStyle(x).backgroundColor);
        if (c && c[3] > 0.99) return c;
      }
      return null;
    };
    const texts = [...main.querySelectorAll<HTMLElement>("*")].filter(
      (e) => shown(e) && [...e.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && (n.textContent ?? "").trim()),
    );
    const label = (e: HTMLElement) => e.dataset.testid || (e.textContent ?? "").trim().slice(0, 30);
    return {
      small: texts.filter((e) => parseFloat(getComputedStyle(e).fontSize) < 17.5).map((e) => `${label(e)}: ${getComputedStyle(e).fontSize}`),
      contrast: texts.flatMap((e) => {
        const fg = rgb(getComputedStyle(e).color);
        const bg = bgOf(e);
        if (!fg || !bg || fg[3] < 0.99) return [];
        const [a, b] = [lum(fg), lum(bg)].sort((p, q) => q - p);
        const ratio = (a! + 0.05) / (b! + 0.05);
        return ratio < 4.5 ? [`${label(e)}: ${ratio.toFixed(2)}`] : [];
      }),
      low: [...main.querySelectorAll<HTMLElement>("button, a")]
        .filter((e) => shown(e) && e.getBoundingClientRect().height < min - 0.5)
        .map((e) => `${label(e)}: ${e.getBoundingClientRect().height}`),
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    };
  }, minTarget);
}

async function heading(page: Page) {
  const h1 = page.getByRole("heading", { level: 1 });
  await expect(h1).toHaveCSS("font-family", /Cormorant v3/);
  expect(await h1.evaluate((e) => parseFloat(getComputedStyle(e).fontSize)), "заголовок крупный").toBeGreaterThanOrEqual(34);
}

/** Экраны адреса /record: тёмные, шапка семьи, кнопки ≥ 56 px, текст ≥ 18 px, контраст ≥ 4,5. */
async function darkScreen(page: Page) {
  await expect(page.getByTestId("record-screen-v3")).toHaveCSS("background-color", WALNUT_DEEP);
  await expect(page.getByTestId("site-header-v3")).toHaveAttribute("data-variant", "family");
  await heading(page);
  const m = await measure(page, 56);
  expect(m.low, "кнопки ниже 56 px").toEqual([]);
  expect(m.small, "текст мельче 18 px").toEqual([]);
  expect(m.contrast, "контраст текста ниже 4,5").toEqual([]);
  expect(m.overflow, "прокрутка вбок").toBeLessThanOrEqual(0);
}

/** Страницы сказок: каркас v3, кнопки ≥ 48 px. */
async function taleScreen(page: Page) {
  await expect(page.getByTestId("family-v3")).toBeVisible();
  await expect(page.getByTestId("family-v3-hero")).toHaveCSS("background-color", WALNUT_DEEP);
  await heading(page);
  const m = await measure(page, 48);
  expect(m.low, "кнопки ниже 48 px").toEqual([]);
  expect(m.overflow, "прокрутка вбок").toBeLessThanOrEqual(0);
}

async function skipWithoutV3(page: Page) {
  test.skip((await page.locator("html").getAttribute("data-design")) !== "v3", "design_v3 выключен — экраны прежние");
}

test("приветствие v3: тёмный экран, текст не под кнопками — 390 / 768", async ({ page }) => {
  const { token } = await seedFamily(1);
  await page.setViewportSize(PHONE);
  await page.goto(`/record/${token}`);
  await skipWithoutV3(page);
  await expect(page.getByTestId("welcome-go")).toBeVisible({ timeout: 30_000 });
  for (const size of SIZES) {
    await page.setViewportSize(size);
    await darkScreen(page);
    const last = (await page.getByText("Начнём?", { exact: false }).boundingBox())!;
    const actions = (await page.locator("[data-welcome-actions]").boundingBox())!;
    expect(last.y + last.height, "последний абзац не под кнопками").toBeLessThanOrEqual(actions.y + 0.5);
    await shot(page, "1-welcome");
  }
});

test("выбор главы v3: пропущенное и книга записана; сказки v3 — 390 / 768", async ({ page }) => {
  test.setTimeout(180_000);
  const { familyId, storytellerId, token } = await seedFamily(2);
  const d = db();
  // две готовые истории: меньше двух — вместо кнопки «Написать сказку» просьба записать ещё
  const story = (question_id: string, title: string, text: string) =>
    ({ family_id: familyId, storyteller_id: storytellerId, block: "roots", question_id, transcript: text, text_ru: text, title, status: "ready", duration_sec: 30 });
  await must("истории", d.from("stories").insert([story("roots-01", "Уштобе", "Родился я в Уштобе."), story("roots-04", "Дом у арыка", "Дом наш стоял у арыка.")]));
  // «Пропустить» на экране записи — это sessions.state.skipped_question_ids: отсюда экран берёт пропущенное и веху книги
  const skip = (ids: string[]) =>
    must("сессия с пропусками", d.from("sessions").insert({ family_id: familyId, storyteller_id: storytellerId, state: { skipped_question_ids: ids } }));
  await skip(["roots-02", "roots-03"]);

  await page.setViewportSize(PHONE);
  await page.goto(`/record/${token}?skipped=1`);
  await skipWithoutV3(page);
  await expect(page.getByTestId("record-chooser")).toBeVisible({ timeout: 30_000 });
  for (const size of SIZES) {
    await page.setViewportSize(size);
    await darkScreen(page);
    await shot(page, "2-chooser-skipped");
  }

  await test.step("сказки до книги целиком: «Сказка» и «подарок» закрыты", async () => {
    for (const [path, name] of [
      ["tale2", "3-tale2-locked"],
      ["little-story", "4-gift-locked"],
    ] as const) {
      await page.goto(`/extras/${token}/${path}`);
      for (const size of SIZES) {
        await page.setViewportSize(size);
        await taleScreen(page);
        await shot(page, name);
      }
    }
  });

  // книга записана целиком: остальные обязательные темы осознанно пропущены
  await skip(spineFor(["general"]).filter((i) => i.level === "must" && !i.newQuestion).map((i) => i.questions[0]!));

  await test.step("книга записана: выбор любой главы", async () => {
    await page.goto(`/record/${token}`);
    await expect(page.getByTestId("add-chapters")).toBeVisible({ timeout: 30_000 });
    for (const size of SIZES) {
      await page.setViewportSize(size);
      await darkScreen(page);
      await shot(page, "5-chooser-complete");
    }
  });

  await test.step("подарок открыт → книжка: обложка, страница, кнопки v3", async () => {
    await page.setViewportSize(PHONE);
    await page.goto(`/extras/${token}/little-story`);
    await taleScreen(page);
    await shot(page, "6-gift-form");
    await page.getByRole("button", { name: "Написать сказку" }).click();
    await expect(page.getByAltText("Обложка сказки")).toBeVisible({ timeout: 60_000 });
    await expect(page.getByText(/Рисуем картинки/)).toHaveCount(0, { timeout: 90_000 });
    for (const size of SIZES) {
      await page.setViewportSize(size);
      await taleScreen(page);
      await shot(page, "7-book");
    }
  });
});
