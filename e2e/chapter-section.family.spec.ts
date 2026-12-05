// #464 / #436 (флаг book_assembler; в e2e FLAGS_ON не задан → все флаги включены): показ главы сборщика.
//  1) семья с готовой главой «Корни» в book_chapters (создаётся ТОЛЬКО в локальной базе e2e): страница семьи —
//     «Глава 1 · Корни» сплошным текстом RU | KZ, подзаголовки, эпиграф, «лесенка», рассказы внутри главы; раздел с
//     отклонённой главой и раздел без главы — рассказами, как раньше; один QR → страница голосов главы; PDF.
//  2) #436: раздел пройден → «Посмотреть главу «Корни»» → якорь #chapter-roots на странице семьи.
// Снимки 390×844 — e2e-screens/chapter-section/ (артефакт CI). Имя *.family.spec.ts — проекты iphone и pixel.
import { mkdirSync, writeFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import { audioFile, wav, agreeConsent, SAVED_WAIT, SAVED } from "./support";

const DIR = "e2e-screens/chapter-section";
const SIZE = { width: 390, height: 844 } as const;
/** Своя семья на каждый проект (iphone и pixel идут одновременно): id и токен не пересекаются. */
function keys() {
  const pixel = test.info().project.name === "pixel";
  const id = (n: number) => `00000000-0000-4000-8000-${(0x464000 + (pixel ? 0x100 : 0) + n).toString(16).padStart(12, "0")}`;
  return { FAMILY: id(1), TELLER: id(2), TOKEN: (pixel ? "464b" : "464a").repeat(16), S: { place: id(11), mama: id(12), legend: id(13), home: id(14) } };
}

const RU_TEXT = [
  "Я родилась в сорок восьмом году в ауле под Талдықорғаном. Нас у родителей было пятеро, я — старшая.",
  "Апа вставала раньше всех. Пока мы спали, она успевала подоить корову и поставить самовар.",
  "Атам — Сейіт\nӘкем — Ахмет\nМен — Сәуле",
  "Көке работал чабаном и уходил с отарой на всё лето. Мы ждали его у дороги.",
].join("\n\n");
const KK_TEXT = ["Мен қырық сегізінші жылы Талдықорған түбіндегі ауылда тудым.", "Апам бәрінен бұрын тұратын.", "Атам — Сейіт\nӘкем — Ахмет\nМен — Сәуле", "Көкем шопан болып істеді."].join("\n\n");

async function seed() {
  const { FAMILY, TELLER, TOKEN, S } = keys();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  test.skip(!url || !key, "нужна локальная база e2e (supabase start)");
  const db = createClient(url!, key!, { auth: { persistSession: false } });
  const must = async (what: string, p: PromiseLike<{ error: { message: string } | null }>) => {
    const { error } = await p;
    if (error) throw new Error(`${what}: ${error.message}`);
  };
  const story = (sid: string, block: string, question_id: string, title: string, min: number) => ({
    id: sid,
    family_id: FAMILY,
    storyteller_id: TELLER,
    block,
    question_id,
    transcript: `${title}. Я родилась в ауле, апа пекла бауырсақи.`,
    text_ru: `${title}. Я родилась в ауле под Талдықорғаном. Апа пекла бауырсақи, а көке работал чабаном.`,
    title,
    quote: "Апа говорила: дом держится на хлебе.",
    status: "ready",
    duration_sec: 60,
    created_at: new Date(Date.now() - min * 60_000).toISOString(),
  });
  await must("удалить семью", db.from("families").delete().eq("id", FAMILY));
  await must("семья", db.from("families").insert({ id: FAMILY, name: `Глава E2E · Ахметқызы · ${test.info().project.name}`, access_token: TOKEN, book_langs: ["ru", "kk"], culture_packs: ["general", "kz"] }));
  await must("рассказчица", db.from("storytellers").insert({ id: TELLER, family_id: FAMILY, name: "Сәуле Ахметқызы", gender: "f", consent_at: "2026-11-20T10:00:00+05:00" /* #577: семья с записями — согласие уже было */ }));
  // #516: у рассказов «Корней» есть голос — страница голосов главы показывает плеер, «Рассказ 1 из 3», переходы
  const voice = async (sid: string) => {
    const path = `${FAMILY}/${TELLER}/story-${sid}.wav`;
    await must("голос", db.storage.from("audio").upload(path, wav(3), { contentType: "audio/wav", upsert: true }));
    return path;
  };
  const withVoice = async (row: ReturnType<typeof story>) => ({ ...row, audio_url: await voice(row.id), duration_sec: 3 });
  await must(
    "истории",
    db.from("stories").insert([
      await withVoice(story(S.place, "roots", "roots-01", "Аул под Талдықорғаном", 40)),
      await withVoice(story(S.mama, "roots", "roots-02", "Апа и самовар", 30)),
      await withVoice(story(S.legend, "roots", "roots-05", "Легенда о колодце", 5)), // записана после сборки главы
      story(S.home, "childhood", "childhood-04", "Наш дом у арыка", 20),
    ]),
  );
  const chapter = {
    family_id: FAMILY,
    storyteller_id: TELLER,
    source_hash: "e2e-464",
    scores: {},
    checks: [],
    gaps: [],
    attempts: 1,
    error: null,
  };
  await must(
    "главы",
    db.from("book_chapters").insert([
      {
        ...chapter,
        block: "roots",
        lang: "ru",
        status: "ready",
        title: "Дом держится на хлебе",
        epigraph: "Апа говорила: дом держится на хлебе.",
        text: RU_TEXT,
        // порядок главы — по костяку: мама раньше места (не по времени записи)
        story_order: [S.mama, S.place],
        captions: [
          { paragraph: 1, text: "Апа", item: "R3" },
          { paragraph: 3, text: "Көке", item: "R4" },
        ],
      },
      { ...chapter, block: "roots", lang: "kk", status: "ready", title: "Үй нанмен тұрады", epigraph: "Апам айтатын: үй нанмен тұрады.", text: KK_TEXT, story_order: [S.mama, S.place], captions: [{ paragraph: 1, text: "Апа", item: "R3" }] },
      // отклонённая проверками глава — семья видит раздел рассказами, как раньше
      { ...chapter, block: "childhood", lang: "ru", status: "rejected", title: null, epigraph: null, text: "Не показываем.", story_order: [S.home], captions: [] },
    ]),
  );
}

/** Агенту без доступа к артефактам CI — снимки iPhone base64 в лог (только ветки z3/chapter*, z3/polish*), как в tree-screens. */
const LOG = /^z3\/(chapter|polish)/.test(process.env.GITHUB_HEAD_REF ?? "");

async function shot(page: Page, name: string, full = true) {
  mkdirSync(DIR, { recursive: true });
  const jpg = await page.screenshot({ path: `${DIR}/${test.info().project.name}-${name}.jpg`, type: "jpeg", quality: 60, fullPage: full, scale: "css" });
  if (LOG && test.info().project.name === "iphone" && test.info().retry === 0) console.log(`SCREEN464 ${name} ${jpg.toString("base64")} END`);
  const { scroll, width } = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, width: window.innerWidth }));
  expect.soft(scroll, `${name}: горизонтальная прокрутка (${scroll} > ${width})`).toBeLessThanOrEqual(width);
}

/** Кнопки и ссылки внутри блока не ниже 48 px (старшие, телефон). */
async function expectTouchTargets(page: Page, selector: string, name: string) {
  const small = await page.evaluate(
    (sel) =>
      [...document.querySelectorAll(`${sel} button, ${sel} a`)]
        .map((b) => ({ t: (b.textContent ?? "").trim().slice(0, 30), r: b.getBoundingClientRect() }))
        .filter(({ r }) => r.width > 0 && r.height > 0 && r.height < 47.5)
        .map(({ t, r }) => `«${t}» ${Math.round(r.height)} px`),
    selector,
  );
  expect.soft(small, `${name}: кнопки и ссылки ниже 48 px`).toEqual([]);
}

test.describe("#464 глава сборщика из book_chapters", () => {
  test.describe.configure({ mode: "serial" });
  test.beforeAll(seed);

  test("страница семьи: «Глава 1 · Корни» сплошным текстом RU | KZ; отклонённая глава — рассказами, как раньше", async ({ page }) => {
    const { TOKEN, S } = keys();
    await page.setViewportSize(SIZE);
    await page.goto(`/f/${TOKEN}`);
    const chapter = page.locator("#chapter-roots");
    await expect(chapter).toHaveAttribute("data-testid", "section-chapter");
    await expect(page.getByTestId("section-chapter")).toHaveCount(1);
    await expect(chapter.getByText("Глава 1", { exact: true })).toBeVisible();
    await expect(chapter.getByRole("heading", { name: "Корни" })).toBeVisible();
    // #623: одна цифра глав с экраном книги — «Корни» (глава + рассказ после сборки) и «Детство» = 2 главы, 4 рассказа
    await expect(page.getByText("Готово для книги: 2 главы (4 рассказа)")).toBeVisible();

    await test.step("русский: подзаголовок главы, эпиграф, начало текста; целиком — по кнопке", async () => {
      const ru = chapter.getByTestId("section-chapter-ru");
      await expect(ru).toBeVisible();
      await expect(ru.getByText("Дом держится на хлебе", { exact: true })).toBeVisible();
      await expect(ru.locator("blockquote")).toContainText("Апа говорила: дом держится на хлебе.");
      await expect(ru.getByText(/Я родилась в сорок восьмом году/)).toBeVisible();
      await expect(ru.getByRole("heading", { name: "Апа", exact: true })).toBeVisible();
      await expect(ru.getByTestId("chapter-ladder")).toHaveCount(0); // «лесенка» — третьим абзацем, пока свёрнута
      await shot(page, "01-family-collapsed");
      await ru.getByRole("button", { name: "Читать главу целиком" }).click();
      await expect(ru.getByTestId("chapter-ladder").getByRole("listitem")).toHaveText(["Атам — Сейіт", "Әкем — Ахмет", "Мен — Сәуле"]);
      await expect(ru.getByRole("heading", { name: "Көке", exact: true })).toBeVisible();
      await expect(ru.getByText(/Көке работал чабаном/)).toBeVisible();
      await expect(ru.getByRole("button", { name: "Свернуть главу" })).toBeVisible();
    });

    await test.step("казахский — перевод главы целиком, без корейского", async () => {
      await expect(chapter.getByRole("tab")).toHaveText(["Русский", "Қазақша"]);
      await chapter.getByRole("tab", { name: "Қазақша" }).click();
      const kk = chapter.getByTestId("section-chapter-kk");
      await expect(kk).toBeVisible();
      await expect(kk).toHaveAttribute("lang", "kk");
      await expect(kk.getByText("Үй нанмен тұрады", { exact: true })).toBeVisible();
      await expect(kk.getByText(/Көкем шопан болып істеді/)).toBeVisible();
      await expect(chapter.getByTestId("section-chapter-ru")).toBeHidden();
      await shot(page, "02-family-kk-open");
      await chapter.getByRole("tab", { name: "Русский" }).click();
    });

    await test.step("рассказы внутри главы — по порядку главы; записанный после сборки — отдельно; страница рассказа открывается", async () => {
      const links = chapter.locator('a[href^="/chapter/"]');
      await expect(links).toHaveText([/^Апа и самовар/, /^Аул под Талдықорғаном/, /^Легенда о колодце/]);
      await expect(chapter.getByText("Записано после сборки главы — войдёт в неё при следующей сборке:")).toBeVisible();
      await expect(links.first()).toHaveAttribute("href", `/chapter/${S.mama}?token=${TOKEN}`);
      await expectTouchTargets(page, "#chapter-roots", "глава на странице семьи");
    });

    await test.step("«Детство»: глава отклонена проверками — раздел рассказами, как раньше, с якорем", async () => {
      const childhood = page.locator("#chapter-childhood");
      await expect(childhood).not.toHaveAttribute("data-testid", "section-chapter");
      // #515: раздел без готовой главы — тоже «Глава N · Детство», рассказы без сквозных номеров
      await expect(childhood.getByRole("heading", { level: 3 })).toHaveText(/^Глава 2 · Детство/i);
      await expect(childhood.getByRole("link", { name: /^Наш дом у арыка/ })).toHaveAttribute("href", `/chapter/${S.home}?token=${TOKEN}`);
      await expect(page.getByText("Не показываем.")).toHaveCount(0);
      await shot(page, "03-family-open");
    });

    await test.step("#436: по якорю #chapter-roots глава раскрыта сразу и стоит в начале экрана", async () => {
      await page.goto(`/f/${TOKEN}#chapter-roots`);
      const ru = page.getByTestId("section-chapter-ru");
      await expect(ru.getByRole("button", { name: "Свернуть главу" })).toBeVisible();
      await expect(ru.getByTestId("chapter-ladder")).toBeVisible();
      await expect(async () => {
        const top = await page.locator("#chapter-roots").evaluate((el) => el.getBoundingClientRect().top);
        expect(Math.abs(top)).toBeLessThan(120);
      }).toPass({ timeout: 5000 });
      await shot(page, "04-family-anchor", false);
    });
  });

  test("один QR на главу → страница голосов главы по порядку; страницы историй остаются", async ({ page }) => {
    const { TELLER, TOKEN, S } = keys();
    await page.setViewportSize(SIZE);
    await page.goto(`/f/${TOKEN}`);
    const listen = page.locator("#chapter-roots").getByRole("link", { name: /Послушайте эту главу её голосом/ });
    const href = (await listen.getAttribute("href"))!;
    expect(href).toMatch(new RegExp(`^/listen/chapter/${TELLER}/roots\\?s=[A-Za-z0-9_-]{22}$`));
    await listen.click();
    await page.waitForURL(/\/listen\/chapter\//);
    await expect(page.getByRole("heading", { level: 1, name: "Сәуле Ахметқызы" })).toBeVisible();
    await expect(page.getByRole("heading", { level: 2 })).toContainText("«Корни»");
    await expect(page.getByText("Дом держится на хлебе", { exact: true })).toBeVisible();
    const voices = page.getByTestId("chapter-voice");
    await expect(voices).toHaveText([/1\. Апа и самовар/, /2\. Аул под Талдықорғаном/, /3\. Легенда о колодце/]);
    await expect(voices.first()).toContainText(/мама|апа/i); // подпись пункта костяка R3
    // #550: книга RU + KZ — подпись пункта второй строкой по-казахски (как заголовок главы — на языке базовой пары)
    await expect(voices.first().getByTestId("chapter-voice-caption-second")).toHaveText("Анам");
    await expect(voices.first().getByTestId("chapter-voice-caption-second")).toHaveAttribute("lang", "kk");
    // #516: видно, какой рассказ звучит; «Следующий» переходит к следующему рассказу и подсвечивает его в списке
    const now = page.getByTestId("chapter-now");
    await expect(now).toContainText("Рассказ 1 из 3");
    await expect(now).toContainText("Апа и самовар");
    await expect(voices.first()).toHaveAttribute("aria-current", "true");
    await expect(page.getByText("우리 이야기")).toHaveCount(0); // книга RU + KZ — без корейского
    await shot(page, "05-listen-chapter");
    await expectTouchTargets(page, "main", "голоса главы");
    await page.getByRole("button", { name: "Следующий →" }).click();
    await expect(now).toContainText("Рассказ 2 из 3");
    await expect(now).toContainText("Аул под Талдықорғаном");
    await expect(voices.nth(1)).toHaveAttribute("aria-current", "true");
    await page.getByRole("button", { name: /Слушать: 3\. Легенда о колодце/ }).click();
    await expect(now).toContainText("Рассказ 3 из 3");

    await test.step("рассказ главы открывается своей страницей голоса (/listen/<id>)", async () => {
      const story = (await voices.first().getByRole("link").getAttribute("href"))!;
      expect(story).toMatch(new RegExp(`^/listen/${S.mama}\\?s=`));
      const res = await page.request.get(story);
      expect(res.status()).toBe(200);
      expect(await res.text()).toContain("Апа и самовар");
    });

    await test.step("чужая подпись, другой раздел, раздел без историй — 404", async () => {
      const sig = new URL(href, "http://x").searchParams.get("s")!;
      // меняем первый символ: у последнего символа base64url значимы только 2 бита из 6 — подпись осталась бы той же
      const other = (sig.startsWith("A") ? "B" : "A") + sig.slice(1);
      expect((await page.request.get(`/listen/chapter/${TELLER}/roots?s=${other}`)).status()).toBe(404);
      expect((await page.request.get(`/listen/chapter/${TELLER}/childhood?s=${sig}`)).status()).toBe(404);
      expect((await page.request.get(`/listen/chapter/${TELLER}/roots`)).status()).toBe(404);
      expect((await page.request.get(`/listen/chapter/${TELLER}/нет?s=${sig}`)).status()).toBe(404);
    });
  });

  test("PDF: глава-раздел одной главой, остальные рассказы — как раньше", async ({ page }) => {
    const { FAMILY, TOKEN } = keys();
    const res = await page.request.post(`/api/books/${FAMILY}/build?token=${TOKEN}`, { data: {} });
    expect(res.ok(), await res.text()).toBe(true);
    const built = await res.json();
    expect(built.status).toBe("ready");
    // #623: одна цифра глав с экраном книги (#558) — главы-разделы: «Корни» (глава из 2 рассказов + рассказ после сборки)
    // и «Детство» (рассказом) = 2 главы, 4 рассказа
    expect(built.chapters).toBe(2);
    expect(built.stories).toBe(4);
    const pdf = await page.request.get(`/api/books/${FAMILY}/pdf?token=${TOKEN}`);
    expect(pdf.status()).toBe(200);
    expect((await pdf.body()).subarray(0, 5).toString()).toBe("%PDF-");
    // PR #549: сам PDF — в артефакт снимков (страницы смотрим глазами)
    mkdirSync(DIR, { recursive: true });
    writeFileSync(`${DIR}/${test.info().project.name}-book.pdf`, await pdf.body());
  });

  // PR #549 (финал 6.12): путь комиссии на iPhone 390×844 — страница семьи → глава → QR → голоса главы → книга. Снимки — e2e-screens/chapter-section/.
  test("путь комиссии: семья → глава → QR → голоса главы → книга", async ({ page }) => {
    const { TOKEN, S } = keys();
    await page.setViewportSize(SIZE);
    await page.goto(`/f/${TOKEN}`);
    await expect(page.locator("#chapter-roots")).toBeVisible();
    await shot(page, "10-path-family", false);
    await page.locator("#chapter-childhood").scrollIntoViewIfNeeded();
    await shot(page, "11-path-family-childhood", false);

    await page.goto(`/chapter/${S.mama}?token=${TOKEN}`);
    await expect(page.getByText("Апа и самовар").first()).toBeVisible();
    await shot(page, "12-path-chapter", false);
    const qr = page.locator("svg").filter({ has: page.locator("path") }).last();
    await qr.scrollIntoViewIfNeeded().catch(() => undefined);
    await shot(page, "13-path-chapter-qr", false);

    await page.goto(`/f/${TOKEN}`);
    const listen = page.locator("#chapter-roots").getByRole("link", { name: /Послушайте эту главу её голосом/ });
    await page.goto((await listen.getAttribute("href"))!);
    await expect(page.getByTestId("chapter-now")).toContainText("Рассказ 1 из 3");
    await shot(page, "14-path-listen", false);
    await page.getByRole("button", { name: "Следующий →" }).click();
    await expect(page.getByTestId("chapter-now")).toContainText("Рассказ 2 из 3");
    await page.getByTestId("chapter-voice").first().scrollIntoViewIfNeeded();
    await shot(page, "15-path-listen-next", false);

    await page.goto(`/book/${TOKEN}`);
    await expect(page.locator("main")).toBeVisible();
    // #623: та же цифра, что на странице семьи и в ответе сборки PDF
    await expect(page.getByText(/Готово для книги: 2 главы \(4 рассказа\)/)).toBeVisible();
    await shot(page, "16-path-book", false);
  });
});

test("#436: раздел пройден → «Посмотреть главу «Корни»» → раздел на странице семьи по якорю", async ({ page }) => {
  test.setTimeout(180_000);
  await page.goto("/start?pack=koryo");
  await page.getByLabel("Как назовём книгу?").fill(`Книга семьи E2E 436 ${Date.now().toString(36)}`);
  await page.getByLabel("Имя, как зовут в семье").fill("Бабушка Мария");
  await agreeConsent(page);
  await page.getByRole("button", { name: "Создать книгу" }).click();
  await expect(page.getByRole("heading", { name: "Книга создана ✓" })).toBeVisible();
  const token = new URL(page.url()).pathname.split("/").pop()!;

  await page.getByRole("link", { name: "Записать первый рассказ" }).click();

  const h1 = page.getByRole("heading", { level: 1 });
  await expect(h1).toBeVisible({ timeout: 30_000 });
  await page.locator('input[type="file"]').setInputFiles(audioFile("otvet.wav", 8));
  await page.getByRole("button", { name: "Отправить рассказ" }).click();
  await expect(page.getByText(SAVED)).toBeVisible(SAVED_WAIT);

  // рассказ записан; остальные вопросы раздела пропускаем — раздел пройден, когда вопросы «Корней» кончились.
  // История закончена, а раздел нет — кнопки «Посмотреть главу» нет (глава = раздел), сразу следующий вопрос.
  const view = page.getByRole("link", { name: "Посмотреть главу «Корни»" });
  const skip = page.getByRole("button", { name: "Пропустить", exact: true });
  await expect(async () => {
    if (await view.isVisible()) return;
    await expect(page.getByRole("link", { name: /Посмотреть (первую )?главу$/ })).toHaveCount(0);
    await skip.click({ timeout: 5000 });
    await expect(view).toBeVisible({ timeout: 1500 });
  }).toPass({ timeout: 120_000, intervals: [300] });

  await expect(page.getByRole("heading", { name: "Глава «Корни» записана." })).toBeVisible();
  await expect(page.getByText(/В один связный текст глава соберётся сама/)).toBeVisible();
  expect(await view.getAttribute("href")).toBe(`/f/${token}#chapter-roots`);
  await page.setViewportSize(SIZE);
  await page.screenshot({ path: `${DIR}/${test.info().project.name}-06-section-done.jpg`, type: "jpeg", quality: 60, fullPage: true }).catch(() => undefined);
  await view.click();
  await page.waitForURL(new RegExp(`/f/${token}#chapter-roots$`));
  const section = page.locator("#chapter-roots");
  await expect(section).toBeVisible();
  await expect(section.locator('a[href^="/chapter/"]').first()).toBeVisible();
  await expect(section).toBeInViewport();
});
