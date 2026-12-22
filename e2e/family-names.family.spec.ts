// Р4б (docs/v3/ROD.md §3.2 и §5; флаг family_names, в e2e включены все флаги): «Писать так во всех моих книгах» и PDF с древом
// семьи. iPhone 390×844, без ИИ: люди двух книг кладутся в базу готовыми (вымышленная семья из тестов Р3а, случай 1).
//  1) само ничего не переписывается; кнопка сначала спрашивает; «Да» меняет имя только этого человека, готовый PDF — нет;
//  2) галочка «Добавить древо семьи» — отдельный файл владельца; обычный PDF остаётся тем же, байт в байт;
//  3) условие остановки §15.4: гость по ссылке и соавтор не видят ни кнопки, ни галочки, ни файла — и по прямому адресу.
// Что внутри PDF, проверяют lib/book/family-pdf.test.ts и lib/tree/family-book.test.ts. Снимки — e2e-screens/family-names/.
import { expect, test, type Page } from "@playwright/test";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { TreeSource } from "@/lib/tree/build";
import { ownBook } from "@/lib/tree/fixtures/two-books";
import { familyIdByToken, skipWelcome } from "./support";

test.use({ viewport: { width: 390, height: 844 } });

// свой адрес x-forwarded-for: лимит «20 кодов на IP в час» общий у всех спеков (сайт за localhost видит один IP)
const IP = () => `198.51.100.${test.info().project.name === "pixel" ? 62 : 61}`;

const HERE = "Лоскутов Игорь Фёдорович"; // сын в книге бабушки
const THERE = "Игорь Лоскутов"; // он же в книге дедушки
const OTHER_BOOK = /Кузьма|Аким|Савва/; // только в книге дедушки

function db(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  test.skip(!url || !key, "нужна локальная база e2e (supabase start)");
  return createClient(url!, key!, { auth: { persistSession: false } });
}
const must = async (what: string, p: PromiseLike<{ error: { message: string } | null }>) => {
  const { error } = await p;
  if (error) throw new Error(`${what}: ${error.message}`);
};

/** Снимок целиком; без горизонтальной прокрутки, кнопки, ссылки и галочки — не ниже 48 px. */
async function shot(page: Page, name: string) {
  await page.waitForTimeout(300);
  await page.screenshot({ path: `e2e-screens/family-names/${test.info().project.name}-${name}.jpg`, type: "jpeg", quality: 60, fullPage: true });
  const { scroll, width } = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, width: window.innerWidth }));
  expect.soft(scroll, `${name}: горизонтальная прокрутка (${scroll} > ${width})`).toBeLessThanOrEqual(width);
  const small = await page.evaluate(() =>
    [...document.querySelectorAll("[role=dialog] button, [role=dialog] a, label:has([data-testid=family-tree-pdf]), [data-testid=family-tree-file] a")]
      .map((b) => ({ t: (b.textContent ?? "").trim().slice(0, 30), r: b.getBoundingClientRect() }))
      .filter(({ r }) => r.width > 0 && r.height > 0 && r.height < 47.5)
      .map(({ t, r }) => `«${t}» ${Math.round(r.height)} px`),
  );
  expect.soft(small, `${name}: ниже 48 px`).toEqual([]);
}

interface Book {
  id: string;
  token: string;
}

/** Люди, связи, один готовый рассказ с главой — в базу, со своими id: у телефонов iPhone и Android база одна. */
async function fill(family: string, src: TreeSource): Promise<void> {
  const d = db();
  const own = new Map(src.entities.map((e) => [e.id, crypto.randomUUID()]));
  const st = src.storytellers[0]!;
  await must("прежние люди", d.from("family_entities").delete().eq("family_id", family));
  await must(
    "люди",
    d.from("family_entities").insert(
      src.entities.map((e) => ({ id: own.get(e.id), family_id: family, kind: "person", name_ru: e.name_ru, story_ids: [], source: "family", birth_year: e.birth_year, death_year: e.death_year, gender: e.gender })),
    ),
  );
  await must("связи", d.from("family_relations").insert(src.relations.map((r) => ({ family_id: family, from_entity_id: own.get(r.from_entity_id), to_entity_id: own.get(r.to_entity_id), kind: r.kind, source: "family" }))));
  await must("рассказчик на древе", d.from("storytellers").update({ entity_id: own.get(st.entity_id!), birth_year: st.birth_year, gender: st.gender }).eq("family_id", family));
  const { data, error } = await d.from("storytellers").select("id").eq("family_id", family).single();
  expect(error).toBeNull();
  const teller = (data as { id: string }).id;
  const story = crypto.randomUUID();
  const text = "Дом стоял у самой реки. Весной вода подходила к калитке, и мы ходили в школу по доскам.";
  await must("рассказ", d.from("stories").insert({ id: story, family_id: family, storyteller_id: teller, block: "roots", question_id: "roots-01", transcript: text, text_ru: text, title: "Дом у реки", status: "ready", duration_sec: 60 }));
  await must(
    "глава",
    d.from("book_chapters").insert({ family_id: family, storyteller_id: teller, block: "roots", lang: "ru", status: "ready", title: "Дом у реки", epigraph: null, text, story_order: [story], captions: [], source_hash: "e2e-r4b", scores: {}, checks: [], gaps: [], attempts: 1, error: null }),
  );
}

/** Вход: первая книга с почтой на /start и кодом с экрана (адаптер dev). */
async function signInWithBook(page: Page, title: string, src: TreeSource): Promise<Book> {
  await page.context().setExtraHTTPHeaders({ "x-forwarded-for": IP() });
  await page.goto("/start?country=KZ");
  await page.getByLabel("Имя, как зовут в семье").fill(src.storytellers[0]!.name);
  await page.getByLabel("Как назовём книгу?").fill(title);
  await page.getByRole("checkbox", { name: /знает, что (его|её|его \(её\)) рассказ записывается/ }).check();
  await page.getByTestId("start-email").fill(`family-names-${crypto.randomUUID().slice(0, 12)}@e2e.test`);
  await page.getByRole("button", { name: "Создать книгу" }).click();
  await expect(page.getByTestId("start-owner-code")).toBeVisible();
  const code = ((await page.getByTestId("dev-code").locator("strong").textContent()) ?? "").trim();
  await page.getByTestId("auth-code").fill(code);
  await page.getByTestId("auth-verify").click();
  await expect(page).toHaveURL(/\/f\/[0-9a-f]+/);
  const token = new URL(page.url()).pathname.split("/").pop()!;
  await skipWelcome(page, token);
  const id = await familyIdByToken(token);
  await fill(id, src);
  return { id, token };
}

async function secondBook(page: Page, title: string, src: TreeSource): Promise<Book> {
  const res = await page.request.post("/api/families", { multipart: { region: "KZ", name: title, storytellerName: src.storytellers[0]!.name, spoken: "ru", book: "ru", consent: "1" } });
  expect(res.status(), `POST /api/families: ${await res.text()}`).toBe(201);
  const b = (await res.json()) as { familyId: string; token: string };
  await skipWelcome(page, b.token);
  await fill(b.familyId, src);
  return { id: b.familyId, token: b.token };
}

/** Люди книги; прежнее написание хранится скрытым псевдонимом (same_as) — это не ещё один человек. */
const names = async (family: string): Promise<string[]> => {
  const { data, error } = await db().from("family_entities").select("name_ru").eq("family_id", family).is("same_as", null);
  expect(error).toBeNull();
  return (data as { name_ru: string }[]).map((e) => e.name_ru).sort();
};
const namesIn = (src: TreeSource) => src.entities.map((e) => e.name_ru).sort();

/** Обычный PDF книги, как его открывает любой по ссылке семьи. */
async function usualPdf(page: Page, b: Book): Promise<Buffer> {
  const res = await page.request.get(`/api/books/${b.id}/pdf?token=${b.token}`);
  expect(res.status()).toBe(200);
  return res.body();
}
async function familyPdf(page: Page, b: Book): Promise<Buffer> {
  const res = await page.request.get(`/api/books/${b.id}/family-pdf?token=${b.token}`);
  expect(res.status()).toBe(200);
  const body = await res.body();
  expect(body.subarray(0, 5).toString()).toBe("%PDF-");
  return body;
}

async function openSon(page: Page) {
  await page.getByRole("tab", { name: "Списком" }).click();
  await page.getByTestId("tree-list").getByRole("button", { name: /Игорь/ }).first().click();
  await expect(page.getByRole("dialog")).toBeVisible();
  return page.getByRole("dialog");
}

test("имя во всех моих книгах — только по кнопке; PDF с древом — отдельный файл владельца, готовые PDF не меняются", async ({ page, browser }) => {
  test.setTimeout(300_000);
  const [grandmother, grandfather] = [ownBook("grandmother"), ownBook("grandfather")];
  const g = await signInWithBook(page, "Бабушкина книга", grandmother);

  await test.step("одна книга — галочки нет", async () => {
    await page.goto(`/book/${g.token}`);
    await expect(page.getByRole("link", { name: /PDF/ }).or(page.getByRole("button", { name: /Собрать/ })).first()).toBeVisible();
    await expect(page.getByTestId("family-tree-pdf")).toHaveCount(0);
  });

  const d = await secondBook(page, "Дедушкина книга", grandfather);
  for (const b of [g, d]) expect((await page.request.post(`/api/books/${b.id}/build?token=${b.token}`)).status()).toBe(200);
  const before = { g: await usualPdf(page, g), d: await usualPdf(page, d) };

  await test.step("открыли древо семьи — в книгах ничего не поменялось; «Отмена» — тоже", async () => {
    await page.goto(`/f/${g.token}/tree?layer=family`);
    const sheet = await openSon(page);
    await expect(sheet.getByTestId("family-names")).toContainText(THERE);
    await sheet.getByTestId("family-spell").click();
    await expect(sheet.getByTestId("family-spell-ask")).toContainText(HERE);
    await shot(page, "01-ask");
    await sheet.getByTestId("family-spell-ask").getByRole("button", { name: "Отмена" }).click();
    await expect(sheet.getByTestId("family-spell-ask")).toHaveCount(0);
    expect(await names(g.id)).toEqual(namesIn(grandmother));
    expect(await names(d.id)).toEqual(namesIn(grandfather));
  });

  await test.step("«Да, писать так» — имя сменилось только у него; готовый PDF другой книги прежний", async () => {
    const sheet = page.getByRole("dialog");
    await sheet.getByTestId("family-spell").click();
    await sheet.getByTestId("family-spell-yes").click();
    await expect(page.getByText(`Готово: в ваших книгах теперь «${HERE}»`)).toBeVisible();
    await shot(page, "02-done");
    expect(await names(g.id)).toEqual(namesIn(grandmother));
    expect(await names(d.id)).toEqual(namesIn(grandfather).map((n) => (n === THERE ? HERE : n)).sort());
    expect((await usualPdf(page, d)).equals(before.d)).toBe(true);
    await page.goto(`/f/${g.token}/tree?layer=family`);
    await expect((await openSon(page)).getByTestId("family-spell")).toHaveCount(0); // теперь зовут одинаково
  });

  let file: Buffer;
  await test.step("галочка: отдельный PDF с древом; обычный — байт в байт прежний", async () => {
    await page.goto(`/book/${g.token}`);
    const box = page.getByTestId("family-tree-pdf");
    await expect(box).not.toBeChecked();
    await expect(page.getByTestId("family-tree-file")).toHaveCount(0);
    await shot(page, "03-book");
    await box.check();
    await expect(page.getByText("Открыть его здесь сможете только вы", { exact: false })).toBeVisible();
    await shot(page, "04-checked");
    await page.getByRole("button", { name: "Собрать PDF с древом семьи" }).click();
    await expect(page.getByTestId("family-tree-file")).toBeVisible({ timeout: 60_000 });
    await shot(page, "05-file");
    file = await familyPdf(page, g);
    expect((await usualPdf(page, g)).equals(before.g)).toBe(true);
    expect(file.equals(before.g)).toBe(false);
  });

  await test.step("пересобрали обычную книгу — файл с древом прежний", async () => {
    expect((await page.request.post(`/api/books/${g.id}/build?token=${g.token}`)).status()).toBe(200);
    expect((await familyPdf(page, g)).equals(file)).toBe(true);
  });

  /** Ни кнопки, ни галочки, ни файла: в древе люди из книги, куда этого человека не звали */
  const nothing = async (p: Page, who: string) => {
    await p.goto(`/book/${g.token}`);
    await expect(p.getByRole("link", { name: /PDF/ }).first()).toBeVisible();
    for (const id of ["family-tree-pdf", "family-tree-file"]) await expect(p.getByTestId(id), `${who}: ${id}`).toHaveCount(0);
    expect(await p.content(), who).not.toMatch(OTHER_BOOK);
    const url = `/api/books/${g.id}/family-pdf?token=${g.token}`;
    for (const res of [await p.request.get(url), await p.request.post(url, { data: { token: g.token } })]) {
      expect([401, 403, 404], who).toContain(res.status());
      expect(await res.text(), who).not.toContain("%PDF-");
    }
    await p.goto(`/f/${g.token}/tree?layer=family&open=all`);
    await expect(p.getByTestId("tree-person").first()).toBeVisible();
    await expect((await openSon(p)).getByTestId("family-spell"), who).toHaveCount(0);
  };

  await test.step("гость по ссылке семьи", async () => {
    const other = await browser.newContext({ viewport: { width: 390, height: 844 } });
    await nothing(await other.newPage(), "гость");
    await other.close();
  });

  await test.step("соавтор и читатель, у которых есть и своя книга", async () => {
    const other = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const p = await other.newPage();
    const own = await signInWithBook(p, "Своя книга", ownBook("stranger"));
    const { data, error } = await db().from("family_members").select("account_id").eq("family_id", own.id).single();
    expect(error).toBeNull();
    const { account_id } = data as { account_id: string };
    for (const role of ["editor", "viewer"] as const) {
      await must("прежняя роль", db().from("family_members").delete().eq("family_id", g.id).eq("account_id", account_id));
      await must("участник", db().from("family_members").insert({ family_id: g.id, account_id, role }));
      await nothing(p, role);
    }
    await other.close();
  });
});
