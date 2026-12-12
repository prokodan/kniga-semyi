// К2 «Архив v2» (флаг kiosk_archive_v2) и полировка «Показа 2.0» (kiosk_show_v2) — проект ipad (*.kiosk.spec.ts, WebKit).
// На пяти экранах (iPad 820×1180 и 1180×820, телефон 390×844 и 844×390, ноутбук 1440×900): полки → касание обложки → книга
// раскрывается → разворот RU | KR (на телефоне в портрете — по странице) → «‹» «›» → «О рассказчике» → «Назад к полкам».
// Нет горизонтальной прокрутки, кнопки ≥ 48 px и не заходят на книгу и подписи. Снимки — e2e-screens/archive-v2/<экран>/
// (CI выкладывает артефактом). Плюс: ?classic=1 — прежний список; чужая книга не попадает на полки; свайп листает;
// prefers-reduced-motion — без поворота страниц; «Показ 2.0» идёт ≥ 2 книг подряд без ошибок консоли, «‹» «›» не выходят из
// показа и не останавливают его. Семьи — ТОЛЬКО в локальной базе e2e, имена вымышленные. ?tempo — те же анимации быстрее.
import { expect, test, type Page } from "@playwright/test";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { E2E_ENV } from "./support";

const id = (n: number) => `00000000-0000-4000-8000-${(0x7762000 + n).toString(16).padStart(12, "0")}`;
const BOOKS = [
  { family: id(1), teller: id(2), stories: [id(3), id(4)], name: "Полкова Вера", year: 1941 },
  { family: id(5), teller: id(6), stories: [id(7), id(8)], name: "Полков Иван", year: 1938 },
] as const;
const FOREIGN = { family: id(11), teller: id(12), story: id(13) };
const FOREIGN_TEXT = "Чужая глава полок E2E — её не должно быть в архиве";
const FIRST = "Полки E2E: я родилась в саманном доме у арыка";
const RU = Array.from({ length: 8 }, (_, i) =>
  `${i === 0 ? FIRST : `Абзац ${i + 1}`}. Весной вся семья сажала рис, отец был бригадиром, а мама держала дом и пекла хлеб. ` +
  "Мы бегали к реке, ловили рыбу и возвращались, когда над степью уже зажигались звёзды.",
).join("\n\n");
const KO = Array.from({ length: 8 }, (_, i) => `${i + 1}. 나는 흙집에서 태어났다. 봄이면 온 가족이 벼를 심었고 아버지는 작업반장이셨다. 우리는 강에서 물고기를 잡았다.`).join("\n\n");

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

const story = (o: { id: string; family: string; teller: string; text: string; textKo: string | null; title: string; q: string }) => ({
  id: o.id,
  family_id: o.family,
  storyteller_id: o.teller,
  block: "roots",
  question_id: o.q,
  transcript: o.text,
  text_ru: o.text,
  text_ko: o.textKo,
  title: o.title,
  status: "ready",
  duration_sec: 60,
});

const ALL = [...BOOKS.map((b) => b.family), FOREIGN.family];

test.describe.configure({ mode: "serial" });

test.beforeAll(async () => {
  const d = db();
  await must("убрать прежние", d.from("families").delete().in("id", ALL));
  for (const [i, b] of BOOKS.entries()) {
    await must(
      `книга ${i}`,
      d.from("families").insert({ id: b.family, name: `Полки E2E · ${i}`, access_token: `7762${i}`.padEnd(64, "a"), source: "kiosk", archive_consent: true, book_langs: ["ru", "ko"], culture_packs: ["general", "koryo"] }),
    );
    await must(`рассказчик ${i}`, d.from("storytellers").insert({ id: b.teller, family_id: b.family, name: b.name, gender: "f", birth_year: b.year, birth_place: "Уштобе", consent_at: "2026-12-01T10:00:00+05:00" }));
    for (const [j, s] of b.stories.entries()) {
      await must(`глава ${i}.${j}`, d.from("stories").insert(story({ id: s, family: b.family, teller: b.teller, text: RU, textKo: KO, title: j ? "Техникум" : "Дом у арыка", q: `roots-0${j + 1}` })));
    }
  }
  await must(
    "чужая",
    d.from("families").insert({ id: FOREIGN.family, name: "Чужая полок E2E", access_token: "7762f".padEnd(64, "b"), source: "family", archive_consent: true, book_langs: ["ru", "ko"] }),
  );
  await must("чужой рассказчик", d.from("storytellers").insert({ id: FOREIGN.teller, family_id: FOREIGN.family, name: "Чужой Полочник", gender: "m", consent_at: "2026-12-01T10:00:00+05:00" }));
  await must("чужая глава", d.from("stories").insert(story({ id: FOREIGN.story, family: FOREIGN.family, teller: FOREIGN.teller, text: FOREIGN_TEXT, textKo: null, title: "Чужая", q: "roots-01" })));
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

/**
 * Ошибки страницы: исключения и console.error (сеть — отдельно, по ответам 4xx/5xx). Шум WebKit не считаем: при уходе со
 * страницы он сообщает об отменённой предзагрузке ссылок Next.js (`…?_rsc=… due to access control checks`) как об ошибке.
 */
const PREFETCH_NOISE = /\?_rsc=\S+ due to access control checks/;
function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("pageerror", (e) => {
    if (!PREFETCH_NOISE.test(e.message)) errors.push(`pageerror: ${e.message}`);
  });
  page.on("console", (m) => {
    if (m.type() === "error" && !/Failed to load resource/.test(m.text()) && !PREFETCH_NOISE.test(m.text())) errors.push(`console: ${m.text()}`);
  });
  page.on("response", (r) => {
    if (r.status() >= 400 && !/favicon/.test(r.url())) errors.push(`${r.status()} ${new URL(r.url()).pathname}`);
  });
  return errors;
}

const SCREENS = [
  { name: "ipad-820x1180", width: 820, height: 1180 },
  { name: "ipad-1180x820", width: 1180, height: 820 },
  { name: "phone-390x844", width: 390, height: 844 },
  { name: "phone-844x390", width: 844, height: 390 },
  { name: "laptop-1440x900", width: 1440, height: 900 },
] as const;

for (const vp of SCREENS) {
  test.describe(`архив v2 ${vp.name}`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height } });

    let n = 0;
    async function shot(page: Page, name: string) {
      n += 1;
      await page.screenshot({ path: `e2e-screens/archive-v2/${vp.name}/${String(n).padStart(2, "0")}-${name}.jpg`, type: "jpeg", quality: 60 });
      const { scroll, width } = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, width: window.innerWidth }));
      expect.soft(scroll, `${vp.name} · ${name}: горизонтальная прокрутка (${scroll} > ${width})`).toBeLessThanOrEqual(width);
      const bad = await page.evaluate(() => {
        const vis = (el: Element) => {
          const r = el.getBoundingClientRect();
          return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== "hidden";
        };
        const reader = document.querySelector("[data-reader]");
        const scope = reader ?? document;
        const book = reader?.querySelector("[data-reader-book]")?.getBoundingClientRect();
        const about = reader?.querySelector("[data-about]");
        const labels = [...(reader?.querySelectorAll("[data-reader-pos]") ?? [])].filter(vis).map((e) => e.getBoundingClientRect());
        const hit = (a: DOMRect, b: DOMRect) => a.left < b.right - 1 && a.right > b.left + 1 && a.top < b.bottom - 1 && a.bottom > b.top + 1;
        return [...scope.querySelectorAll("button")]
          .filter((b) => vis(b) && !about?.contains(b))
          .map((b) => ({ t: (b.textContent ?? b.getAttribute("aria-label") ?? "").trim().slice(0, 30), r: b.getBoundingClientRect(), shelf: b.hasAttribute("data-shelf-book") }))
          .flatMap(({ t, r, shelf }) => {
            const out: string[] = [];
            if (r.height < 47.5 || r.width < 47.5) out.push(`«${t}» меньше 48 px (${Math.round(r.width)}×${Math.round(r.height)})`);
            if (r.right > window.innerWidth + 1 || r.left < -1) out.push(`«${t}» за краем экрана`);
            if (!shelf && reader && r.bottom > window.innerHeight + 1) out.push(`«${t}» ниже экрана`);
            if (book && hit(r, book)) out.push(`«${t}» на книге`);
            if (labels.some((l) => hit(r, l))) out.push(`«${t}» на подписи страниц`);
            return out;
          });
      });
      expect.soft(bad, `${vp.name} · ${name}`).toEqual([]);
    }

    const reader = (page: Page) => page.locator("[data-reader]");
    const readPhase = (page: Page) => expect(reader(page)).toHaveAttribute("data-phase", "read", { timeout: 10_000 });

    test("полки → книга → разворот → «‹» «›» → «О рассказчике» → назад к полкам", async ({ page }) => {
      n = 0;
      const errors = watchErrors(page);
      await kioskLogin(page);
      await page.goto("/kiosk/archive?tempo=0.3");
      await expect(page.getByRole("heading", { name: "Архив", exact: true })).toBeVisible();
      await expect(page.locator("[data-archive2]")).toHaveAttribute("data-ready", "1");
      const cover = page.locator(`[data-shelf-book="${BOOKS[0].family}"]`);
      await expect(cover).toBeVisible();
      await expect(cover).toHaveAttribute("data-kind", "archive");
      // сторож: семья по приглашению (даже с галочкой архива) на полки не попадает
      await expect(page.locator(`[data-shelf-book="${FOREIGN.family}"]`)).toHaveCount(0);
      const html = await page.content();
      expect(html).not.toContain(FOREIGN.family);
      expect(html).not.toContain(FOREIGN_TEXT);
      expect(html).not.toMatch(/access_token|\?token=|\/f\/[0-9a-f]{16}/);
      await shot(page, "shelves");

      await cover.scrollIntoViewIfNeeded();
      await cover.click();
      await expect(reader(page)).toBeVisible();
      await readPhase(page);
      await expect(cover).toHaveCSS("visibility", "hidden"); // книга «снята с полки»
      const single = (await reader(page).getAttribute("data-single")) === "1";
      expect(single, "по одной странице — только телефон в портрете").toBe(vp.name === "phone-390x844");
      const book = reader(page).locator("[data-reader-book]");
      await expect(book.locator('[data-page][lang="ru"]').first()).toContainText(FIRST);
      if (!single) await expect(book.locator('[data-page="right"][lang="ko"]').first()).toBeVisible();
      await expect(book.locator("[data-page-num]").first()).toHaveText("1");
      await shot(page, "open");

      const prev = page.getByRole("button", { name: "Предыдущая страница" });
      const next = page.getByRole("button", { name: "Следующая страница" });
      await expect(prev).toBeDisabled();
      await next.click();
      await expect(reader(page)).toHaveAttribute("data-index", "1");
      await readPhase(page);
      if (single) await expect(book.locator('[data-page][lang="ko"]').first()).toBeVisible(); // RU | KR — две страницы подряд
      await shot(page, "spread");
      await page.keyboard.press("ArrowLeft");
      await expect(reader(page)).toHaveAttribute("data-index", "0");
      await readPhase(page);
      await page.keyboard.press("ArrowRight");
      await expect(reader(page)).toHaveAttribute("data-index", "1");
      await readPhase(page);

      await page.getByRole("button", { name: "О рассказчике" }).click();
      const about = page.locator("[data-about]");
      await expect(about).toBeVisible();
      await expect(about).toContainText(BOOKS[0].name);
      await expect(about).toContainText(`${BOOKS[0].year} г. р.`);
      await expect(about).toContainText("Уштобе");
      await expect(about).toContainText("Глав");
      await expect(about).toContainText("한국어");
      expect(await about.textContent()).not.toMatch(/@|\+7|токен|token/i);
      await shot(page, "about");
      await about.getByRole("button", { name: "Закрыть" }).click();
      await expect(about).toHaveCount(0);

      await page.getByRole("button", { name: /Назад к полкам/ }).click();
      await expect(reader(page)).toHaveCount(0, { timeout: 10_000 });
      await expect(cover).toHaveCSS("visibility", "visible");
      await shot(page, "back");
      expect(errors, "ошибки консоли и сети").toEqual([]);
    });
  });
}

test.describe("архив v2 — поведение", () => {
  test.use({ viewport: { width: 1180, height: 820 } });

  test("?classic=1 — прежний список (запасной вход), обычный адрес — полки", async ({ page }) => {
    await kioskLogin(page);
    await page.goto("/kiosk/archive");
    await expect(page.locator("main[data-archive-v2]")).toBeVisible();
    await page.getByRole("link", { name: "Списком" }).click();
    await page.waitForURL(/\/kiosk\/archive\?classic=1$/);
    await expect(page.getByRole("heading", { name: "Архив", exact: true })).toBeVisible();
    await expect(page.locator("main[data-archive-v2]")).toHaveCount(0);
    await expect(page.locator("[data-shelf-book]")).toHaveCount(0);
    const family = page.getByRole("listitem").filter({ hasText: BOOKS[0].name }).first();
    await expect(family).toContainText("Дом у арыка");
    await expect(family.getByRole("link").first()).toHaveAttribute("href", /\/kiosk\/archive\/show\?from=/);
    await page.getByRole("link", { name: "Полками" }).click();
    await page.waitForURL(/\/kiosk\/archive$/);
    await expect(page.locator("main[data-archive-v2]")).toBeVisible();
  });

  test("свайп листает с поворотом страницы; короткий — страница возвращается", async ({ page }) => {
    await kioskLogin(page);
    await page.goto("/kiosk/archive?tempo=0.3");
    await page.locator(`[data-shelf-book="${BOOKS[1].family}"]`).click();
    const r = page.locator("[data-reader]");
    await expect(r).toHaveAttribute("data-phase", "read", { timeout: 10_000 });
    const box = (await page.locator("[data-reader-book]").boundingBox())!;
    const y = box.y + box.height / 2;
    const drag = async (from: number, dx: number, steps: number, pause = 0) => {
      await page.mouse.move(from, y);
      await page.mouse.down();
      for (let i = 1; i <= steps; i++) {
        await page.mouse.move(from + (dx * i) / steps, y);
        if (pause) await page.waitForTimeout(pause);
      }
      await page.mouse.up();
      await expect(r).toHaveAttribute("data-phase", "read", { timeout: 10_000 });
    };
    await drag(box.x + box.width * 0.9, -box.width * 0.6, 12);
    await expect(r).toHaveAttribute("data-index", "1");
    await drag(box.x + box.width * 0.9, -box.width * 0.05, 3, 200); // медленно и коротко — не «бросок»: страница вернётся
    await expect(r).toHaveAttribute("data-index", "1");
    await drag(box.x + box.width * 0.1, box.width * 0.6, 12);
    await expect(r).toHaveAttribute("data-index", "0");
    // касание правого края — вперёд
    await page.mouse.click(box.x + box.width * 0.92, y);
    await expect(r).toHaveAttribute("data-index", "1");
  });

  test("поворот телефона с открытой книгой: та же страница, «‹» «›» работают; закрытие — плавно на полку", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await kioskLogin(page);
    await page.goto("/kiosk/archive?tempo=0.3");
    const cover = page.locator(`[data-shelf-book="${BOOKS[0].family}"]`);
    await cover.scrollIntoViewIfNeeded();
    await cover.click();
    const r = page.locator("[data-reader]");
    await expect(r).toHaveAttribute("data-phase", "read", { timeout: 10_000 });
    await expect(r).toHaveAttribute("data-single", "1");
    // в портрете — по странице: уходим на 4-ю
    for (let i = 1; i <= 3; i++) {
      await page.getByRole("button", { name: "Следующая страница" }).click();
      await expect(r).toHaveAttribute("data-index", String(i));
      await expect(r).toHaveAttribute("data-phase", "read");
    }
    const num = await r.locator("[data-reader-book] [data-page-num]").first().textContent();
    // альбом: разворот, на котором эта страница; кнопки работают
    await page.setViewportSize({ width: 844, height: 390 });
    await expect(r).toHaveAttribute("data-single", "0");
    const spreads = Number(await r.getAttribute("data-units"));
    const idx = Number(await r.getAttribute("data-index"));
    expect(idx, "позиция внутри книги").toBeLessThan(spreads);
    await expect(r.locator(`[data-reader-book] [data-page-num]:text-is("${num}")`)).toHaveCount(1);
    await page.getByRole("button", { name: "Предыдущая страница" }).click();
    await expect(r).toHaveAttribute("data-index", String(idx - 1));
    await expect(r).toHaveAttribute("data-phase", "read");
    await page.getByRole("button", { name: "Следующая страница" }).click();
    await expect(r).toHaveAttribute("data-index", String(idx));
    await expect(r).toHaveAttribute("data-phase", "read");
    await page.getByRole("button", { name: "О рассказчике" }).click();
    await expect(page.locator("[data-about]")).toBeVisible();
    await page.getByRole("button", { name: "Закрыть" }).click();
    // снова портрет и закрытие: обложка на полке так и спрятана, книга закрывается (фаза closing), а не исчезает рывком
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(cover).toHaveCSS("visibility", "hidden");
    await page.getByRole("button", { name: /Назад к полкам/ }).click();
    await expect(r).toHaveAttribute("data-phase", "closing");
    await expect(r).toHaveCount(0, { timeout: 10_000 });
    await expect(cover).toHaveCSS("visibility", "visible");
  });

  test("prefers-reduced-motion — без поворота страниц, затуханием", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript(() => {
      new MutationObserver(() => {
        if (document.querySelector("[data-leaf]")) (window as unknown as { __leaf: boolean }).__leaf = true;
      }).observe(document, { subtree: true, childList: true });
    });
    await kioskLogin(page);
    await page.goto("/kiosk/archive?tempo=0.3");
    await page.locator(`[data-shelf-book="${BOOKS[0].family}"]`).click();
    const r = page.locator("[data-reader]");
    await expect(r).toHaveAttribute("data-phase", "read");
    await page.getByRole("button", { name: "Следующая страница" }).click();
    await expect(r).toHaveAttribute("data-index", "1");
    // Т14: затухание идёт и после смены номера страницы — «назад» жмём, когда читалка свободна (иначе нажатие теряется)
    await expect(r).toHaveAttribute("data-phase", "read");
    await page.getByRole("button", { name: /Назад к полкам/ }).click();
    await expect(r).toHaveCount(0);
    expect(await page.evaluate(() => Boolean((window as unknown as { __leaf?: boolean }).__leaf)), "лист не поворачивался").toBe(false);
  });
});

test.describe("«Показ 2.0» — полировка", () => {
  test.use({ viewport: { width: 1180, height: 820 } });

  test("идёт ≥ 2 книг подряд без ошибок консоли; «‹» «›» листают, не выходят и не останавливают показ", async ({ page }) => {
    const errors = watchErrors(page);
    await kioskLogin(page);
    await page.goto(`/kiosk/archive/show2?book=${BOOKS[0].family}&tempo=0.05`);
    const root = page.locator("[data-show2]");
    const log = () => root.getAttribute("data-log").then((v) => v ?? "");
    await expect(root).toHaveAttribute("data-motion", "full");
    // ручное листание (темп 0.2: до первого автолистания ≈ 3 с): позиция сдвигается сразу, показ идёт дальше, адрес тот же
    await page.goto(`/kiosk/archive/show2?book=${BOOKS[0].family}&tempo=0.2`);
    await expect.poll(log, { timeout: 20_000, intervals: [100] }).toMatch(/shelf zoom open read/);
    const next = page.getByRole("button", { name: "Следующая страница" });
    await expect(next).toBeVisible();
    const box = (await next.boundingBox())!;
    expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(48);
    const bookBox = (await root.locator("[data-pages]").boundingBox())!;
    expect(box.x >= bookBox.x + bookBox.width || box.x + box.width <= bookBox.x, "«›» вне книги").toBe(true);
    await next.click();
    await expect(root).toHaveAttribute("data-spread", "1", { timeout: 2_500 });
    expect(page.url()).toContain("/kiosk/archive/show2");
    await page.getByRole("button", { name: "Предыдущая страница" }).click();
    await expect(root).toHaveAttribute("data-spread", "0", { timeout: 2_500 });
    expect(page.url()).toContain("/kiosk/archive/show2");
    await page.screenshot({ path: "e2e-screens/archive-v2/show2-1180x820/01-read.jpg", type: "jpeg", quality: 60 });

    // темп 0.05: книга за книгой
    await page.goto(`/kiosk/archive/show2?book=${BOOKS[0].family}&tempo=0.05`);
    await expect.poll(log, { timeout: 20_000 }).toMatch(/shelf zoom open read/);
    // два полных круга книги (закрылась → полка → следующая)
    await expect.poll(log, { timeout: 60_000 }).toMatch(/close shelf zoom open read.*close shelf/);
    const ids = new Set<string>();
    await expect
      .poll(
        async () => {
          ids.add((await root.getAttribute("data-book-id")) ?? "");
          ids.delete("");
          return ids.size;
        },
        { timeout: 30_000, intervals: [200] },
      )
      .toBeGreaterThanOrEqual(2);
    await page.screenshot({ path: "e2e-screens/archive-v2/show2-1180x820/02-later.jpg", type: "jpeg", quality: 60 });
    expect(errors, "ошибки консоли и сети").toEqual([]);
  });
});
