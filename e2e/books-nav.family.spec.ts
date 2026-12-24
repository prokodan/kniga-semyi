// Р2б (docs/v3/ROD.md §6, флаг books_nav; в e2e включены все флаги): «Мои книги», полоска «Книга: … ▾», лист
// переключения и вопрос «Сейчас записываем: … Верно?». Главное — рассказ не уходит не в ту книгу (условие остановки
// волны 1, §15.4): после каждой отправки смотрим в базе, в какой книге он лёг. iPhone 390×844, mock ИИ.
//  1) две книги одного владельца: карточки, полоска на экранах книги, переключение, вопрос один раз за сеанс;
//  2) переключение во время записи и с неотправленной записью закрыто; возврат кнопкой «Назад»;
//  3) черновик одной книги не предлагается в другой;
//  4) две вкладки с разными книгами пишут одновременно — каждая в свою;
//  5) флаг выключен семье («!books_nav» в labs) — ни полоски, ни вопроса;
//  6) И6 (#1709): книга готова — «Кого запишем следующим?»; скидку обещаем только владельцу с одной оплаченной книгой.
// Выключенный флаг на всём сайте — books-nav.prod.spec.ts. Имена, почты и книги выдуманные. Снимки — e2e-screens/books-nav/.
import { expect, test, type Page } from "@playwright/test";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { spineFor } from "@/content/questions/spine";
import { DEFAULT_CULTURE_PACKS } from "@/lib/types";
import { fakeMicrophone, familyIdByToken, skipWelcome } from "./support";

const SIZE = { width: 390, height: 844 } as const;
const RESTORED = /Нашли запись, которую вы не успели отправить/;
const tag = () => `${test.info().project.name}-${Date.now().toString(36)}`;

test.use({ viewport: SIZE });

function db(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  test.skip(!url || !key, "нужна локальная база e2e (supabase start)");
  return createClient(url!, key!, { auth: { persistSession: false } });
}

async function shot(page: Page, name: string) {
  await page.screenshot({ path: `e2e-screens/books-nav/${test.info().project.name}-${name}.jpg`, type: "jpeg", quality: 60 });
}

interface Book {
  id: string;
  token: string;
  who: string;
  title: string;
}

/** Книга с рассказчиком; приветствие пройдено. Вошедшему сервер сразу делает её своей (owner: claimed). */
async function newBook(page: Page, who: string, owner = false): Promise<Book> {
  const title = `Книга E2E Р2б ${who} ${tag()}`;
  const res = await page.request.post("/api/families", {
    multipart: { region: "KZ", name: title, storytellerName: who, spoken: "ru", book: "ru", consent: "1" },
  });
  expect(res.status(), `POST /api/families: ${await res.text()}`).toBe(201);
  const b = (await res.json()) as { familyId: string; token: string; owner?: string };
  if (owner) expect(b.owner, "книгу завёл вошедший — он владелец").toBe("claimed");
  await skipWelcome(page, b.token);
  return { id: b.familyId, token: b.token, who, title };
}

/** Вход: первая книга с почтой на /start и кодом с экрана (адаптер dev). */
async function signInWithBook(page: Page, who: string): Promise<Book> {
  const title = `Книга E2E Р2б ${who} ${tag()}`;
  await page.goto("/start?country=KZ");
  await page.getByLabel("Имя, как зовут в семье").fill(who);
  await page.getByLabel("Как назовём книгу?").fill(title);
  await page.getByRole("checkbox", { name: /знает, что (его|её|его \(её\)) рассказ записывается/ }).check();
  await page.getByTestId("start-email").fill(`books-${tag()}@e2e.test`);
  await page.getByRole("button", { name: "Создать книгу" }).click();
  await expect(page.getByTestId("start-owner-code")).toBeVisible();
  const code = ((await page.getByTestId("dev-code").locator("strong").textContent()) ?? "").trim();
  await page.getByTestId("auth-code").fill(code);
  await page.getByTestId("auth-verify").click();
  await expect(page).toHaveURL(/\/f\/[0-9a-f]+/);
  const token = new URL(page.url()).pathname.split("/").pop()!;
  await skipWelcome(page, token);
  return { id: await familyIdByToken(token), token, who, title };
}

/** Сколько рассказов в книге; все — от рассказчика этой же книги. */
async function storiesOf(b: Book): Promise<number> {
  const d = db();
  const people = await d.from("storytellers").select("id").eq("family_id", b.id);
  const rows = await d.from("stories").select("id, storyteller_id").eq("family_id", b.id);
  if (people.error || rows.error) throw new Error(people.error?.message ?? rows.error?.message);
  const own = new Set((people.data as { id: string }[]).map((x) => x.id));
  for (const r of rows.data as { storyteller_id: string }[]) expect(own.has(r.storyteller_id), "рассказчик — из этой книги").toBe(true);
  return rows.data.length;
}

/** Рассказ лёг в книгу `b` и только в неё: счёт по всем книгам сразу. */
async function expectStories(...want: [Book, number][]) {
  await expect.poll(() => Promise.all(want.map(([b]) => storiesOf(b))), { timeout: 30_000 }).toEqual(want.map(([, n]) => n));
}

const bar = (page: Page) => page.getByTestId("book-bar");
const sheet = (page: Page) => page.getByTestId("book-sheet");

async function expectBook(page: Page, b: Book) {
  await expect(bar(page), `полоска книги на ${new URL(page.url()).pathname.replace(/[0-9a-f]{64}/, "…")}`).toHaveCount(1);
  await expect(bar(page)).toHaveAttribute("data-family", b.id, { timeout: 30_000 });
  await expect(page.getByTestId("book-bar-name")).toHaveText(`Книга: ${b.who}`);
}

const recordUrl = (b: Book) => `/record/${b.token}`;
const startButton = (page: Page) => page.getByTestId("record-start");

async function startTake(page: Page) {
  await expect(startButton(page)).toBeVisible({ timeout: 30_000 });
  await startButton(page).click();
  await expect(page.getByTestId("record-done")).toBeVisible();
}

async function stopTake(page: Page) {
  await page.waitForTimeout(1200);
  await page.getByTestId("record-done").click();
  await expect(page.getByTestId("record-send")).toBeVisible();
}

async function sendTake(page: Page) {
  await page.getByTestId("record-send").click();
  await expect(page.getByTestId("record-saved")).toBeVisible({ timeout: 60_000 });
}

/** Вопрос про книгу: пока не ответили, записи на экране нет. */
async function answerAsk(page: Page, b: Book) {
  await expect(page.getByTestId("record-ask")).toBeVisible({ timeout: 30_000 });
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(`Сейчас записываем: ${b.who}. Верно?`);
  await expect(startButton(page)).toHaveCount(0);
  await page.getByTestId("record-ask-yes").click();
  await expect(page.getByTestId("record-ask")).toHaveCount(0);
}

const tall = async (page: Page, id: string) =>
  expect((await page.getByTestId(id).first().boundingBox())!.height, `${id} ≥ 48 px`).toBeGreaterThanOrEqual(47.5);

test("две книги: карточки, полоска на каждом экране, переключение; рассказ — в ту книгу, что на экране", async ({ page }) => {
  test.setTimeout(240_000);
  await fakeMicrophone(page);
  const a = await signInWithBook(page, "Анна");
  const b = await newBook(page, "Борис", true);

  await test.step("«Мои книги»: рассказчик, название, прогресс, роль; «Начать новую книгу» без обещания скидки", async () => {
    await page.goto("/account");
    await expect(page.getByTestId("account-books")).toHaveAttribute("data-view", "books-nav");
    await expect(page.getByTestId("account-book")).toHaveCount(2);
    for (const x of [a, b]) {
      const card = page.locator(`[data-testid="account-book"][data-family="${x.id}"]`);
      await expect(card.getByRole("heading", { level: 2 })).toHaveText(x.who);
      await expect(card.getByText(x.title)).toBeVisible();
      await expect(card.getByTestId("account-book-role")).toHaveAttribute("data-role", "owner");
      await expect(card.getByTestId("account-book-progress")).toBeVisible();
      await expect(card.getByTestId("book-photo")).toHaveText(x.who[0]!);
    }
    const start = page.getByTestId("account-new-book");
    await expect(start).toHaveText("Начать новую книгу");
    await expect(start).toHaveAttribute("data-offer", "none"); // ни одна книга не куплена
    await expect(page.getByTestId("account-new-book-note")).toHaveCount(0);
    for (const id of ["account-book-open", "account-book-settings", "account-new-book"]) await tall(page, id);
    await expect(bar(page)).toHaveCount(0); // «Мои книги» — не экран одной книги
    await shot(page, "01-account");
  });

  await test.step("текущая книга видна на каждом экране книги", async () => {
    for (const path of ["/f/T", "/f/T/tree", "/f/T/names", "/checkout/T", "/checkout/T/plan", "/extras/T", "/book/T", "/record/T"]) {
      await page.goto(path.replace("T", a.token));
      await expectBook(page, a);
    }
    await page.goto(`/f/${a.token}`);
    await expectBook(page, a);
    await tall(page, "book-bar-open");
    await shot(page, "02-hub");
  });

  await test.step("лист: текущая отмечена, «Перейти» — в другую книгу", async () => {
    await page.getByTestId("book-bar-open").click();
    await expect(sheet(page)).toHaveAttribute("data-open", "true");
    await expect(sheet(page).getByTestId("book-sheet-item")).toHaveCount(2);
    await expect(sheet(page).locator('[data-testid="book-sheet-item"][data-current="true"]')).toContainText("Анна");
    await expect(sheet(page).getByTestId("book-sheet-go")).toHaveCount(1);
    await tall(page, "book-sheet-go");
    await tall(page, "book-sheet-all");
    await page.waitForTimeout(400); // лист выехал
    await shot(page, "03-sheet");
    await sheet(page).getByTestId("book-sheet-go").click();
    await expect(page).toHaveURL(/\/f\/[0-9a-f]{64}$/);
    await expectBook(page, b);
  });

  await test.step("запись после другой книги: вопрос; «Выбрать другую книгу» — лист; «Да» — запись в эту книгу", async () => {
    await page.goto(recordUrl(b));
    await expectBook(page, b);
    await expect(page.getByTestId("record-ask")).toBeVisible({ timeout: 30_000 });
    await expect(page.getByText("Рассказ попадёт в эту книгу.")).toBeVisible();
    await tall(page, "record-ask-yes");
    await tall(page, "record-ask-other");
    await shot(page, "04-ask");
    await page.getByTestId("record-ask-other").click();
    await expect(sheet(page).getByTestId("book-sheet-item")).toHaveCount(2);
    await page.keyboard.press("Escape");
    await expect(sheet(page)).toHaveAttribute("data-open", "false");
    await answerAsk(page, b);
    await startTake(page);
    await stopTake(page);
    await sendTake(page);
    await expectStories([a, 0], [b, 1]);
  });

  await test.step("об этой книге больше не спрашиваем; о другой — уже ответили раньше, её запись открыта без вопроса", async () => {
    await page.reload();
    await expect(startButton(page)).toBeVisible({ timeout: 30_000 });
    await expect(page.getByTestId("record-ask")).toHaveCount(0);
    await page.goto(recordUrl(a)); // запись А открывали, когда другой книги в этой вкладке ещё не было
    await expect(startButton(page)).toBeVisible({ timeout: 30_000 });
    await expect(page.getByTestId("record-ask")).toHaveCount(0);
    await expectBook(page, a);
  });

  await test.step("идёт запись — лист в другую книгу не пускает; не отправлена — тоже; отправлена — пускает", async () => {
    await startTake(page);
    await page.getByTestId("book-bar-open").click();
    await expect(sheet(page).getByTestId("book-sheet-busy")).toContainText("Анна");
    await expect(sheet(page).getByTestId("book-sheet-go")).toHaveCount(0);
    await expect(sheet(page).getByTestId("book-sheet-all")).toHaveCount(0);
    await page.waitForTimeout(400);
    await shot(page, "05-busy");
    await page.keyboard.press("Escape");
    await expect(sheet(page)).toHaveAttribute("data-open", "false");
    await stopTake(page);
    await page.getByTestId("book-bar-open").click();
    await expect(sheet(page).getByTestId("book-sheet-busy")).toBeVisible();
    await page.keyboard.press("Escape");
    await sendTake(page);
    await expectStories([a, 1], [b, 1]);
  });

  await test.step("рассказ и правка (/chapter/<id>, /draft/<id>): полоска книги, чей рассказ", async () => {
    const { data } = await db().from("stories").select("id").eq("family_id", a.id).single();
    for (const path of ["chapter", "draft"]) {
      await page.goto(`/${path}/${(data as { id: string }).id}?token=${a.token}`);
      await expectBook(page, a);
    }
  });

  await test.step("«Назад» браузера: на экране записи — книга из адреса, и рассказ уходит в неё", async () => {
    await page.goto(recordUrl(a));
    await expect(startButton(page)).toBeVisible({ timeout: 30_000 });
    await page.getByTestId("book-bar-open").click();
    await sheet(page).getByTestId("book-sheet-go").click();
    await expect(page).toHaveURL(/\/f\/[0-9a-f]{64}$/);
    await expectBook(page, b);
    await page.goBack();
    await expect(page).toHaveURL(new RegExp(`/record/${a.token}`));
    await expectBook(page, a);
    await startTake(page);
    await stopTake(page);
    await sendTake(page);
    await expectStories([a, 2], [b, 1]);
  });
});

test("черновик одной книги не предлагается в другой и уходит в свою", async ({ page }) => {
  test.setTimeout(150_000);
  await fakeMicrophone(page);
  const [a, b] = [await newBook(page, "Вера"), await newBook(page, "Глеб")];

  await page.goto(recordUrl(a));
  await expect(page.getByTestId("record-ask")).toHaveCount(0); // одна книга за сеанс — не спрашиваем
  await startTake(page);
  await stopTake(page); // записали, но не отправили

  await page.goto(recordUrl(b));
  await answerAsk(page, b);
  await expect(startButton(page)).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText(RESTORED)).toHaveCount(0);
  await expect(page.getByTestId("record-send")).toHaveCount(0);

  await page.goto(recordUrl(a));
  await expectBook(page, a);
  await expect(page.getByText(RESTORED)).toBeVisible({ timeout: 30_000 });
  await sendTake(page);
  await expectStories([a, 1], [b, 0]);
});

test("две вкладки с разными книгами пишут одновременно — каждая в свою", async ({ page, context }) => {
  test.setTimeout(150_000);
  const other = await context.newPage();
  await other.setViewportSize(SIZE);
  await fakeMicrophone(page);
  await fakeMicrophone(other);
  const [a, b] = [await newBook(page, "Дина"), await newBook(page, "Егор")];

  await page.goto(recordUrl(a));
  await other.goto(recordUrl(b));
  await expectBook(page, a);
  await expectBook(other, b);
  await startTake(page);
  await startTake(other);
  await stopTake(page);
  await stopTake(other);
  await sendTake(other); // отправляем в обратном порядке
  await expectStories([a, 0], [b, 1]);
  await sendTake(page);
  await expectStories([a, 1], [b, 1]);
  await expectBook(page, a);
  await expectBook(other, b);
});

test("флаг выключен семье («!books_nav») — ни полоски, ни вопроса; не вошли — лист зовёт войти", async ({ page }) => {
  test.setTimeout(90_000);
  const [a, b] = [await newBook(page, "Жанна"), await newBook(page, "Захар")];
  await page.goto(`/f/${a.token}`);
  await expectBook(page, a);
  await page.getByTestId("book-bar-open").click();
  await expect(sheet(page).getByTestId("book-sheet-login")).toBeVisible();
  await expect(sheet(page).getByTestId("book-sheet-go")).toHaveCount(0);

  const { error } = await db().from("families").update({ labs: ["!books_nav"] }).eq("id", b.id);
  expect(error).toBeNull();
  await page.goto(`/f/${b.token}`);
  await expect(page.getByTestId("site-header-v3")).toBeVisible();
  await expect(bar(page)).toHaveCount(0);
  await page.goto(recordUrl(b));
  await expect(startButton(page)).toBeVisible({ timeout: 30_000 });
  await expect(bar(page)).toHaveCount(0);
  await expect(page.getByTestId("record-ask")).toHaveCount(0);
});

/** Книга готова: один рассказ собран, остальные обязательные темы рассказчик осознанно пропустил. */
async function finishBook(b: Book) {
  const d = db();
  const { data: who, error } = await d.from("storytellers").select("id").eq("family_id", b.id).single();
  const { data: family, error: e2 } = await d.from("families").select("culture_packs").eq("id", b.id).single();
  expect(error ?? e2).toBeNull();
  const storyteller_id = (who as { id: string }).id;
  const text = "Родился я в Уштобе.";
  const story = await d.from("stories").insert({ family_id: b.id, storyteller_id, block: "roots", question_id: "roots-01", transcript: text, text_ru: text, title: "Уштобе", status: "ready", duration_sec: 30 });
  expect(story.error).toBeNull();
  const packs = (family as { culture_packs: string[] | null }).culture_packs; // пусто — веха берёт пакеты по умолчанию
  const ids = spineFor(packs?.length ? packs : DEFAULT_CULTURE_PACKS).filter((i) => i.level === "must" && !i.newQuestion).map((i) => i.questions[0]!);
  const session = await d.from("sessions").insert({ family_id: b.id, storyteller_id, state: { skipped_question_ids: ids } });
  expect(session.error).toBeNull();
}

test("#1709 книга готова: «Кого запишем следующим?», «Позже»; скидку обещаем только тому, кто её получит", async ({ page, browser }) => {
  test.setTimeout(120_000);
  const card = (p: Page) => p.getByTestId("next-book");
  const tile = (p: Page) => p.getByTestId("second-book");
  const a = await signInWithBook(page, "Анна");
  await page.goto(`/f/${a.token}`);
  await expectBook(page, a);
  await expect(card(page), "книга ещё пишется").toHaveCount(0);
  await finishBook(a);

  await test.step("не куплена: вопрос есть, о скидке ни слова", async () => {
    await page.goto(`/f/${a.token}`);
    await expect(card(page)).toBeVisible({ timeout: 30_000 });
    await expect(card(page).getByRole("heading", { level: 2 })).toHaveText("Книга готова: Анна. Кого запишем следующим?");
    await expect(card(page)).toHaveAttribute("data-offer", "none");
    await expect(card(page)).not.toContainText("%");
    await expect(page.getByTestId("next-book-start")).toHaveAttribute("href", `/start?from=${a.token}`);
    await tall(page, "next-book-start");
    await tall(page, "next-book-later");
    await shot(page, "06-next");
  });

  await test.step("куплена одна: владельцу обещаем и там, куда ведёт кнопка; второй плитки с тем же нет", async () => {
    const { error } = await db().from("entitlements").insert({ family_id: a.id, sku: "book.digital.standard", source: "demo" });
    expect(error).toBeNull();
    await page.goto(`/f/${a.token}`);
    await expect(card(page)).toHaveAttribute("data-offer", "discount", { timeout: 30_000 });
    await expect(card(page)).toContainText("Вторая книга — со скидкой 20 %");
    await expect(tile(page)).toHaveCount(0);
    await shot(page, "07-next-discount");
    await page.goto(`/start?country=KZ&from=${a.token}`);
    await expect(page.getByText(/Вторая книга в семье/)).toBeVisible();
  });

  await test.step("рассказчик по ссылке (не вошёл): вопрос тот же, обещания нет — ни здесь, ни на /start", async () => {
    const guest = await browser.newContext({ viewport: SIZE });
    const other = await guest.newPage();
    await other.goto(`/f/${a.token}`);
    await expect(card(other)).toHaveAttribute("data-offer", "none", { timeout: 30_000 });
    await expect(card(other)).not.toContainText("%");
    await expect(other.getByTestId("next-book-start")).toHaveAttribute("href", "/start");
    await guest.close();
  });

  await test.step("«Позже»: карточки больше нет и после перезагрузки, начать можно плиткой внизу", async () => {
    await page.goto(`/f/${a.token}`);
    await page.getByTestId("next-book-later").click();
    await expect(card(page)).toHaveCount(0);
    await expect(tile(page)).toHaveAttribute("data-offer", "discount");
    await page.reload();
    await expect(tile(page)).toBeVisible();
    await expect(card(page)).toHaveCount(0);
  });
});
