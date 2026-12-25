// Ремонт 1Б (#1908, #1962, #1964, #1967, #1972): записанное и исправленное не теряется.
// Два телефона правят один рассказ и один абзац → второй видит чужой текст и выбирает; «Уйти без сохранения?» на ссылке и «Назад»;
// нет связи — текст в поле; длинный абзац — говорим, а не отрезаем; запись рецепта и голоса родного цела после закрытия вкладки.
// Семья своя и вымышленная, только в локальной базе e2e. Флаги в обычном e2e включены все.
import { expect, test, type Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import { fakeMicrophone, recordWithMic } from "./support";

const SIZE = { width: 390, height: 844 } as const;
const RESTORED = /Нашли запись, которую вы не успели отправить.*Прослушайте и отправьте/;
const LEAVE = "Уйти без сохранения? Правки пропадут.";
const TEXT = "Мы жили в доме у реки. Мама пекла хлеб в глиняной печи, а отец чинил лодки соседям.";
const PARAS = ["Мы жили в доме у реки.", "Мама пекла хлеб в глиняной печи."];

function keys() {
  const pixel = test.info().project.name === "pixel";
  const id = (n: number) => `00000000-0000-4000-8000-${(0x1b0000 + (pixel ? 0x100 : 0) + n).toString(16).padStart(12, "0")}`;
  return { FAMILY: id(1), TELLER: id(2), STORY: id(11), TOKEN: (pixel ? "1b0b" : "1b0a").repeat(16) };
}

async function seed() {
  const { FAMILY, TELLER, STORY, TOKEN } = keys();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("нужна локальная база e2e (supabase start)");
  const db = createClient(url, key, { auth: { persistSession: false } });
  const must = async (what: string, p: PromiseLike<{ error: { message: string } | null }>) => {
    const { error } = await p;
    if (error) throw new Error(`${what}: ${error.message}`);
  };
  await must("удалить семью", db.from("families").delete().eq("id", FAMILY));
  await must("семья", db.from("families").insert({ id: FAMILY, name: `Книга 1Б E2E · ${test.info().project.name}`, access_token: TOKEN, book_langs: ["ru"], culture_packs: ["general"] }));
  await must("рассказчица", db.from("storytellers").insert({ id: TELLER, family_id: FAMILY, name: "Бабушка Проба", gender: "f", consent_at: "2026-12-16T10:00:00+05:00" }));
  await must(
    "рассказ",
    db.from("stories").insert({ id: STORY, family_id: FAMILY, storyteller_id: TELLER, block: "roots", question_id: "roots-01", transcript: TEXT, text_ru: TEXT, title: "Дом у реки", status: "ready", duration_sec: 60 }),
  );
  await must(
    "глава",
    db.from("book_chapters").insert({
      family_id: FAMILY, storyteller_id: TELLER, source_hash: "e2e-1b", checks: [], gaps: [], attempts: 1, error: null, block: "roots", status: "ready",
      story_order: [STORY], captions: [], lang: "ru", title: "Дом у реки", epigraph: "", text: PARAS.join("\n\n"), scores: { origin: "ru" },
    }),
  );
}

/** Ответ на следующий вопрос браузера; возвращает его текст. */
const nextDialog = (page: Page, accept: boolean) =>
  new Promise<string>((done) =>
    page.once("dialog", (d) => {
      const text = d.message();
      void (accept ? d.accept() : d.dismiss()).then(() => done(text));
    }),
  );

test.describe("1Б: правки не теряются", () => {
  test.beforeEach(async ({ page }) => {
    await seed(); // своя семья заново: проверки не зависят друг от друга
    await page.setViewportSize(SIZE);
  });

  test("рассказ: «Уйти без сохранения?» на ссылке и «Назад»; чужая правка — выбор, а не затирание", async ({ page, context }) => {
    const { STORY, TOKEN } = keys();
    const draft = `/draft/${STORY}?token=${TOKEN}`;
    const text = (p: Page) => p.getByLabel("Текст главы");
    const save = async (p: Page) => {
      await p.getByRole("button", { name: "Сохранить", exact: true }).click();
      await p.getByRole("button", { name: "Да, сохранить" }).click();
    };

    await page.goto(`/chapter/${STORY}?token=${TOKEN}`);
    await page.getByRole("link", { name: /Исправить имена/ }).click();
    await expect(text(page)).toHaveValue(TEXT, { timeout: 30_000 });
    const other = await context.newPage(); // второй телефон открыл тот же текст
    await other.goto(draft);
    await expect(text(other)).toHaveValue(TEXT, { timeout: 30_000 });

    await test.step("ссылка и «Назад» с несохранённой правкой — вопрос; «нет» — правка на месте", async () => {
      await text(page).fill(`${TEXT} Правка сына.`);
      let asked = nextDialog(page, false);
      await page.getByRole("link", { name: "Отменить" }).click();
      expect(await asked).toBe(LEAVE);
      await expect(text(page)).toHaveValue(/Правка сына/);
      asked = nextDialog(page, false);
      await page.evaluate(() => window.history.back());
      expect(await asked).toBe(LEAVE);
      await expect(text(page)).toHaveValue(/Правка сына/);
      await expect(page).toHaveURL(/\/draft\//);
    });

    await test.step("второй телефон сохранил раньше → первый видит его текст и решает", async () => {
      await text(other).fill(`${TEXT} Правка дочери.`);
      await save(other);
      await other.waitForURL(/\/chapter\//, { timeout: 60_000 });
      await other.close();

      await save(page);
      const conflict = page.getByTestId("draft-conflict");
      await expect(conflict).toBeVisible({ timeout: 30_000 });
      await expect(page.getByTestId("draft-theirs")).toContainText("Правка дочери.");
      await expect(text(page)).toHaveValue(/Правка сына/);
      await conflict.getByRole("button", { name: "Сохранить мой текст" }).click();
      await page.waitForURL(/\/chapter\//, { timeout: 60_000 });
      // пока рассказ «в работе», вместо поля стоит «подождите» — открываем, пока поле не появится
      await expect(async () => {
        await page.goto(draft);
        await expect(text(page)).toHaveValue(/Правка сына/, { timeout: 5_000 });
      }).toPass({ timeout: 45_000 });
    });

    await test.step("нет связи — говорим, текст в поле", async () => {
      await text(page).fill(`${TEXT} Без связи.`);
      await page.route("**/api/stories/*/edit", (r) => r.abort());
      await save(page);
      await expect(page.getByText(/Нет связи\. Правки не потерялись/)).toBeVisible();
      await expect(text(page)).toHaveValue(/Без связи/);
      await page.unroute("**/api/stories/*/edit");
    });
  });

  test("абзац главы: чужая правка, нет связи, слишком длинный — текст остаётся в поле", async ({ page, context }) => {
    const { TOKEN } = keys();
    const open = async (p: Page) => {
      await p.goto(`/f/${TOKEN}/chapter/roots`);
      const box = p.getByTestId("chapter-edit");
      await box.locator("summary").click();
      await box.getByTestId("chapter-para-edit-1").click();
      await expect(box.getByTestId("chapter-edit-text")).toHaveValue(PARAS[1]!);
      return box;
    };
    const mine = await open(page);
    const other = await context.newPage();
    const theirs = await open(other);
    await theirs.getByTestId("chapter-edit-text").fill("Мама пекла хлеб по субботам.");
    await theirs.getByTestId("chapter-edit-save").click();
    await expect(theirs.getByTestId("chapter-edit-result")).toBeVisible({ timeout: 15_000 });
    await other.close();

    const field = mine.getByTestId("chapter-edit-text");
    await test.step("слишком длинный — говорим, сколько лишнего, и не сохраняем", async () => {
      await field.fill("я".repeat(4001));
      await expect(mine.getByTestId("chapter-edit-long")).toContainText("4001");
      await expect(mine.getByTestId("chapter-edit-save")).toBeDisabled();
    });

    await test.step("нет связи — сообщение и текст на месте", async () => {
      await field.fill("Мама пекла хлеб каждое утро.");
      await page.route("**/chapter/roots**", (r) => (r.request().method() === "POST" ? r.abort() : r.continue()));
      await mine.getByTestId("chapter-edit-save").click();
      await expect(mine.getByTestId("chapter-edit-result")).toContainText("Нет связи", { timeout: 15_000 });
      await expect(field).toHaveValue("Мама пекла хлеб каждое утро.");
      await page.unroute("**/chapter/roots**");
    });

    await test.step("«Отмена» с правкой — вопрос; «нет» — поле открыто", async () => {
      const asked = nextDialog(page, false);
      await mine.getByRole("button", { name: "Отмена" }).click();
      expect(await asked).toBe(LEAVE);
      await expect(field).toHaveValue("Мама пекла хлеб каждое утро.");
    });

    await test.step("на этом месте уже другая правка — показываем её, сохраняем по выбору семьи", async () => {
      await mine.getByTestId("chapter-edit-save").click();
      const choice = mine.getByTestId("chapter-edit-elsewhere");
      await expect(choice).toContainText("Мама пекла хлеб по субботам.", { timeout: 15_000 });
      await choice.getByRole("button", { name: "Сохранить мой текст" }).click();
      await expect(mine.getByTestId("chapter-edit-result")).toBeVisible({ timeout: 15_000 });
      await page.reload();
      await expect(page.getByText("Мама пекла хлеб каждое утро.").first()).toBeAttached();
    });
  });
});

test.describe("1Б: запись не теряется", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize(SIZE);
    await fakeMicrophone(page);
    await page.addInitScript(() => {
      try {
        localStorage.setItem("ks:mic-hint-hidden", "1");
      } catch {
        /* нет localStorage — подсказка тесту не мешает */
      }
    });
  });

  const family = async (page: Page, name: string) => {
    const res = await page.request.post("/api/families", { multipart: { region: "KZ", name: `Книга семьи E2E 1Б ${name} ${Date.now().toString(36)}`, storytellerName: "Бабушка Проба", spoken: "ru", book: "ru", consent: "1" } });
    expect(res.status(), await res.text()).toBe(201);
    return ((await res.json()) as { token: string }).token;
  };

  test("рецепт: закрыли вкладку до отправки → запись на месте; «Пропустить» переспрашивает", async ({ page }) => {
    const token = await family(page, "рецепт");
    await page.goto(`/record/${token}/recipe`);
    await page.getByTestId("recipe-begin").click();
    await expect(page.getByTestId("recipe-question")).toBeVisible({ timeout: 30_000 });
    await recordWithMic(page, "Начать запись", 1200);
    await expect(page.getByTestId("record-send")).toBeVisible();
    await page.reload();
    await expect(page.getByText(RESTORED)).toBeVisible({ timeout: 30_000 });
    await expect(page.getByTestId("record-send")).toBeVisible();

    const asked = nextDialog(page, false);
    await page.getByTestId("recipe-skip").click();
    expect(await asked).toContain("Запись не отправлена");
    await expect(page.getByTestId("record-send")).toBeVisible();
  });

  test("голос родного: запись цела после закрытия вкладки, но только с новым согласием; отправленная не всплывает", async ({ page }) => {
    const token = await family(page, "голос");
    const paid = await page.request.post("/api/checkout", { headers: { "x-family-token": token }, data: { plan: "digital-3", extras: [], idempotencyKey: `e2e-1b-${Date.now()}` } });
    expect(paid.ok(), await paid.text()).toBe(true);
    const link = await page.request.post("/api/voices/link", { headers: { "x-family-token": token }, data: {} });
    expect(link.status(), await link.text()).toBe(200);
    const { path } = (await link.json()) as { path: string };

    await page.goto(path);
    await page.getByTestId("voice-name").fill("Анна");
    await page.getByTestId("voice-relation").selectOption("granddaughter");
    // П1 (флаг kin_one_screen): согласие и запись — на одном экране; без галочки кнопка записи закрыта
    await expect(page.getByTestId("voice-next")).toHaveCount(0);
    await expect(page.getByTestId("record-locked")).toBeVisible();
    await expect(page.getByRole("button", { name: "Начать запись" })).toBeDisabled();
    await page.getByTestId("voice-agree").check();
    await expect(page.getByTestId("record-locked")).toHaveCount(0);
    await recordWithMic(page, "Начать запись", 6000); // короче 5 секунд сервер не принимает
    await expect(page.getByTestId("record-auto")).toBeVisible(); // #816: закрыли вкладку в 10 секунд отсчёта

    await page.reload();
    await expect(page.getByTestId("voice-found")).toBeVisible({ timeout: 30_000 });
    await expect(page.getByTestId("voice-name")).toHaveValue("Анна");
    await expect(page.getByTestId("voice-relation")).toHaveValue("granddaughter");
    await expect(page.getByTestId("voice-agree")).not.toBeChecked();
    await expect(page.getByTestId("record-locked")).toBeVisible();
    await expect(page.getByText(RESTORED)).toHaveCount(0); // без согласия — ни прослушать, ни отправить
    await expect(page.getByTestId("record-send")).toHaveCount(0);
    await page.getByTestId("voice-agree").check();
    await expect(page.getByText(RESTORED)).toBeVisible();
    await page.getByTestId("record-send").click();
    await expect(page.getByTestId("voice-done")).toBeVisible({ timeout: 30_000 });

    // П1: «Записать заново» — имя остаётся, согласие заново; новая запись заменяет прежнюю
    await page.getByTestId("voice-redo").click();
    await expect(page.getByTestId("voice-name")).toHaveValue("Анна");
    await expect(page.getByTestId("voice-agree")).not.toBeChecked();
    await page.getByTestId("voice-agree").check();
    await recordWithMic(page, "Начать запись", 6000); // #816: «Готово» отправит само
    await expect(page.getByTestId("voice-done")).toBeVisible({ timeout: 30_000 });
    const all = await page.request.get("/api/voices", { headers: { "x-family-token": token } });
    expect(((await all.json()) as { voices: unknown[] }).voices).toHaveLength(1);

    await page.reload();
    await expect(page.getByTestId("voice-consent")).toBeVisible();
    await page.waitForTimeout(1500);
    await expect(page.getByTestId("voice-found")).toHaveCount(0);
  });
});
