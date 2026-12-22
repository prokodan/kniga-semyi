// Р3в (docs/v3/ROD.md §3.2, §6 и §7, случаи 1 и 16; флаг family_tree, в e2e включены все флаги): слой «семья» в древе и
// страница «Как связаны книги». iPhone 390×844, без ИИ: люди двух книг кладутся в базу готовыми (вымышленные семьи из тестов Р1а и Р3а).
//  1) бабушка и дедушка: книги связались сами; «Книга» / «Семья», свёрнутая ветвь, чужая книга — только просмотр,
//     «Разъединить» на карточке, снова связать руками;
//  2) дедушка и его брат: вопросы → «Нет, разные» → «Эти книги пока не связаны» с кнопкой → связали руками → брат и его ветвь на экране;
//  3) случай 7 (права §4, Р3б): соавтор и читатель видят людей другой книги только числом, пригласили и туда — с именами; гость по
//     ссылке — после того, как владелец включил показ. Кнопок связи нет ни у кого из них (условие остановки §15.4).
// Выключенный флаг — family-tree.prod.spec.ts. Снимки — e2e-screens/family-tree/.
import { expect, test, type Page } from "@playwright/test";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { TreeSource } from "@/lib/tree/build";
import { brothersFamily } from "@/lib/tree/fixtures/brothers";
import { ownBook } from "@/lib/tree/fixtures/two-books";
import { familyIdByToken, skipWelcome } from "./support";

test.use({ viewport: { width: 390, height: 844 } });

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

/** Снимок целиком; без горизонтальной прокрутки, кнопки и ссылки экрана — не ниже 48 px. */
async function shot(page: Page, name: string) {
  await page.waitForTimeout(300);
  await page.screenshot({ path: `e2e-screens/family-tree/${test.info().project.name}-${name}.jpg`, type: "jpeg", quality: 60, fullPage: true });
  const { scroll, width } = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, width: window.innerWidth }));
  expect.soft(scroll, `${name}: горизонтальная прокрутка (${scroll} > ${width})`).toBeLessThanOrEqual(width);
  const small = await page.evaluate(() =>
    [...document.querySelectorAll("main button, main a, main summary, main select, [role=dialog] button, [role=dialog] a")]
      .map((b) => ({ t: (b.textContent ?? "").trim().slice(0, 30), r: b.getBoundingClientRect() }))
      .filter(({ r }) => r.width > 0 && r.height > 0 && r.height < 47.5)
      .map(({ t, r }) => `«${t}» ${Math.round(r.height)} px`),
  );
  expect.soft(small, `${name}: кнопки и ссылки ниже 48 px`).toEqual([]);
}

interface Book {
  id: string;
  token: string;
  title: string;
  /** id человека книги по имени */
  person: (name: string) => string;
}

/** Люди и связи готовой вымышленной книги — в базу, со своими id: у телефонов iPhone и Android база одна. */
async function fill(family: string, src: TreeSource): Promise<Book["person"]> {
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
  return (name) => own.get(src.entities.find((e) => e.name_ru === name)!.id)!;
}

/** Вход: первая книга с почтой на /start и кодом с экрана (адаптер dev). */
async function signInWithBook(page: Page, title: string, src: TreeSource): Promise<Book> {
  await page.goto("/start?country=KZ");
  await page.getByLabel("Имя, как зовут в семье").fill(src.storytellers[0]!.name);
  await page.getByLabel("Как назовём книгу?").fill(title);
  await page.getByRole("checkbox", { name: /знает, что (его|её|его \(её\)) рассказ записывается/ }).check();
  await page.getByTestId("start-email").fill(`family-tree-${crypto.randomUUID().slice(0, 12)}@e2e.test`);
  await page.getByRole("button", { name: "Создать книгу" }).click();
  await expect(page.getByTestId("start-owner-code")).toBeVisible();
  const code = ((await page.getByTestId("dev-code").locator("strong").textContent()) ?? "").trim();
  await page.getByTestId("auth-code").fill(code);
  await page.getByTestId("auth-verify").click();
  await expect(page).toHaveURL(/\/f\/[0-9a-f]+/);
  const token = new URL(page.url()).pathname.split("/").pop()!;
  await skipWelcome(page, token);
  const id = await familyIdByToken(token);
  return { id, token, title, person: await fill(id, src) };
}

/** Ещё одна книга того же владельца. */
async function secondBook(page: Page, title: string, src: TreeSource): Promise<Book> {
  const res = await page.request.post("/api/families", { multipart: { region: "KZ", name: title, storytellerName: src.storytellers[0]!.name, spoken: "ru", book: "ru", consent: "1" } });
  expect(res.status(), `POST /api/families: ${await res.text()}`).toBe(201);
  const b = (await res.json()) as { familyId: string; token: string; owner?: string };
  expect(b.owner, "книгу завёл вошедший — он владелец").toBe("claimed");
  await skipWelcome(page, b.token);
  return { id: b.familyId, token: b.token, title, person: await fill(b.familyId, src) };
}

const card = (page: Page, name: string) => page.getByTestId("tree-person").filter({ hasText: name });
const branches = (page: Page) => page.getByTestId("family-branch");
const notice = (page: Page) => page.getByTestId("links-notice");

/** Лист человека — из вида «Списком»: на полотне древа карточка может стоять за краем экрана. */
async function openPerson(page: Page, name: RegExp) {
  await page.getByRole("tab", { name: "Списком" }).click();
  await page.getByTestId("tree-list").getByRole("button", { name }).first().click();
  await expect(page.getByRole("dialog")).toBeVisible();
  return page.getByRole("dialog");
}

async function pickPair(page: Page, a: [Book, string], b: [Book, string]) {
  await page.getByTestId("links-pick").click();
  await expect(page.getByTestId("links-pick-people")).toBeVisible();
  // какая из двух книг первая, решает страница (новые сверху)
  const sides = [page.getByTestId("links-pick-a"), page.getByTestId("links-pick-b")];
  const firstHasA = await sides[0]!.locator(`option[value="${a[0].person(a[1])}"]`).count();
  await sides[firstHasA ? 0 : 1]!.selectOption(a[0].person(a[1]));
  await sides[firstHasA ? 1 : 0]!.selectOption(b[0].person(b[1]));
  await page.getByTestId("links-pick-do").click();
}

test("бабушка и дедушка: два слоя, чужая книга — только просмотр, разъединить и связать снова", async ({ page }) => {
  test.setTimeout(240_000);
  const g = await signInWithBook(page, "Бабушкина книга", ownBook("grandmother"));

  await test.step("одна книга — переключателя нет, «Как связаны» объясняет почему", async () => {
    await page.goto(`/f/${g.token}/tree?layer=family`);
    await expect(card(page, "Кузьмич")).toHaveCount(1);
    await expect(page.getByTestId("tree-layers")).toHaveCount(0);
    await page.goto("/account");
    await expect(page.getByTestId("account-links-link")).toHaveCount(0);
    await page.goto("/account/links");
    await expect(page.getByTestId("links-few")).toHaveAttribute("data-books", "1");
  });

  const d = await secondBook(page, "Дедушкина книга", ownBook("grandfather"));

  await test.step("«Мои книги» → «Как связаны»: связались сами, с пометкой", async () => {
    await page.goto("/account");
    await page.getByTestId("account-links-link").click();
    await expect(page).toHaveURL(/\/account\/links$/);
    await expect(page.getByTestId("links-group")).toHaveCount(3);
    await expect(page.locator('[data-testid="links-group"][data-origin="auto"]')).toHaveCount(3);
    await expect(page.getByTestId("links-empty")).toHaveCount(0);
    await expect(page.getByTestId("links-book")).toHaveCount(2);
    await shot(page, "01-links");
  });

  await test.step("слой «Книга» — прежнее древо, слой «Семья» — обе книги; родня супруга — числом", async () => {
    await page.goto(`/f/${g.token}/tree`);
    await expect(page.getByTestId("layer-book")).toHaveAttribute("aria-current", "page");
    await expect(page.getByRole("button", { name: "Добавить", exact: true })).toBeVisible();
    await expect(page.locator('[data-from="other"]')).toHaveCount(0);
    await page.getByTestId("layer-family").click();
    await expect(page).toHaveURL(/\/tree\?layer=family$/);
    await expect(page.getByTestId("layer-family")).toHaveAttribute("aria-current", "page");
    await expect(card(page, "Кузьмич")).toHaveCount(1);
    await expect(branches(page)).toHaveCount(1);
    await expect(branches(page)).toHaveAttribute("data-count", "3"); // отец, брат и племянник дедушки
    expect(await page.content(), "до «Открыть ветвь» имён свёрнутой родни нет и в коде страницы").not.toMatch(/Кузьма|Аким|Савва/);
    await shot(page, "02-family");
    await page.getByTestId("branch-open").click();
    await expect(card(page, "Кузьма")).toHaveAttribute("data-from", "other");
    await expect(card(page, "Аким")).toHaveCount(1);
    await expect(page.getByTestId("branch-close")).toBeVisible();
    await shot(page, "03-branch");
  });

  await test.step("чужая книга — только просмотр: правок нет, «Исправить» ведёт в древо той книги", async () => {
    await expect(page.getByRole("button", { name: "Добавить", exact: true })).toHaveCount(0);
    const sheet = await openPerson(page, /Кузьма/);
    await expect(sheet.getByTestId("family-from")).toHaveText("из книги «Дедушкина книга»");
    await expect(sheet.getByRole("button", { name: "✎ Исправить", exact: true })).toHaveCount(0);
    await shot(page, "04-foreign");
    await sheet.getByTestId("family-fix").click();
    await expect(page).toHaveURL(/\/tree\?/);
    await expect(page).not.toHaveURL(new RegExp(g.token));
    await expect(page.getByRole("button", { name: "Добавить", exact: true })).toBeVisible(); // своя книга — здесь правят
  });

  await test.step("карточка с расхождениями и книгой: дедушка", async () => {
    await page.goto(`/f/${g.token}/tree?layer=family`);
    const sheet = await openPerson(page, /Фёдор.*есть книга/);
    await expect(sheet.getByTestId("family-names")).toContainText("В других книгах");
    await expect(sheet.getByTestId("family-open-book")).toContainText("Дедушкина книга");
    await expect(sheet.getByTestId("record-story")).toHaveCount(0); // книга у него уже есть
    await shot(page, "05-person");
    await page.keyboard.press("Escape");
  });

  await test.step("«Разъединить» на карточке: сначала спрашиваем, потом это два человека", async () => {
    await page.getByRole("tab", { name: "Древом" }).click();
    await expect(card(page, "Игорь")).toHaveCount(1);
    const sheet = await openPerson(page, /Игорь/);
    await sheet.getByTestId("family-split").click();
    await expect(sheet.getByText("Это разные люди?")).toBeVisible();
    await shot(page, "06-split");
    await sheet.getByTestId("family-split-yes").click();
    await expect(page.getByText("Разъединили. Теперь это разные люди.")).toBeVisible();
    // древо обновляется само (router.refresh): ждём на полотне, иначе goto ниже спорит с этим обновлением
    await page.getByRole("tab", { name: "Древом" }).click();
    await expect(card(page, "Игорь")).toHaveCount(2);
    await page.goto(`/f/${g.token}/tree?layer=family`);
    await expect(card(page, "Игорь")).toHaveCount(2);
    await page.goto("/account/links");
    await expect(page.getByTestId("links-group")).toHaveCount(2); // сами больше не соединились
  });

  await test.step("связать руками: выбрать человека в каждой книге — «вы связали»", async () => {
    await pickPair(page, [g, "Лоскутов Игорь Фёдорович"], [d, "Игорь Лоскутов"]);
    await expect(notice(page)).toHaveAttribute("data-result", "yes");
    await expect(page.locator('[data-testid="links-group"][data-origin="manual"]')).toHaveCount(1);
    await page.goto(`/f/${g.token}/tree?layer=family`);
    await expect(card(page, "Игорь")).toHaveCount(1);
  });
});

test("дедушка и его брат (случай 16): вопросы, «не связаны» с кнопкой, ветвь брата; соавтор, читатель и гость — по своим правам", async ({ page, browser }) => {
  test.setTimeout(240_000);
  const a = await signInWithBook(page, "Книга Герасима", brothersFamily("grandfather", "family"));
  const b = await secondBook(page, "Книга Платона", brothersFamily("brother", "family"));
  const BROTHER_BOOK = /Станислав|Данияр|Родион|Огай|Книга Платона/;

  await test.step("древо зовёт ответить: пока не ответили, книги брата в нём нет", async () => {
    await page.goto(`/f/${a.token}/tree?layer=family`);
    await expect(page.getByTestId("family-apart")).toContainText("Книга Платона");
    await expect(card(page, "Станислав")).toHaveCount(0);
    await shot(page, "11-ask-in-tree");
    await page.getByTestId("family-questions").getByRole("link").click();
    await expect(page.getByTestId("links-question")).toHaveCount(2);
    await expect(page.getByRole("heading", { name: "Это один человек?" })).toBeVisible();
    await shot(page, "12-questions");
  });

  await test.step("#1682: «Нет, разные» — больше не спрашиваем; «Эти книги пока не связаны» с кнопкой", async () => {
    await page.getByTestId("links-no").first().click();
    await expect(notice(page)).toHaveAttribute("data-result", "no");
    await expect(page.getByTestId("links-question")).toHaveCount(1);
    await page.getByTestId("links-no").click();
    await expect(page.getByTestId("links-empty")).toBeVisible();
    await page.goto("/account/links");
    await expect(page.getByTestId("links-question")).toHaveCount(0);
    await expect(page.getByRole("heading", { name: "Эти книги пока не связаны" })).toBeVisible();
    await shot(page, "13-unlinked");
  });

  await test.step("кнопка «Указать, кто здесь один человек» связывает братьев", async () => {
    await page.getByTestId("links-pick").click();
    await expect(page.getByTestId("links-pick-people")).toBeVisible();
    await shot(page, "14-pick");
    await page.getByTestId("links-pick-cancel").click();
    await pickPair(page, [a, "Тян Платон"], [b, "Тян Платон"]);
    await expect(notice(page)).toHaveAttribute("data-result", "yes");
    await pickPair(page, [a, "Тян Герасим"], [b, "Тян Герасим"]);
    await expect(page.getByTestId("links-group")).toHaveCount(2);
  });

  await test.step("брат и его ветвь — в древе, родня его жены — числом", async () => {
    await page.goto(`/f/${a.token}/tree?layer=family`);
    for (const name of ["Тян Платон", "Станислав", "Маргарита", "Данияр", "Родион"]) await expect(card(page, name), name).toHaveCount(1);
    await expect(card(page, "Огай Матвей")).toHaveCount(0);
    await expect(branches(page)).toHaveCount(1);
    await expect(branches(page)).toHaveAttribute("data-count", "4");
    await shot(page, "15-brother");
  });

  /** Ни ответов владельца, ни адресов, по которым этому человеку не войти */
  const onlyLooks = async (p: Page) => {
    for (const id of ["family-questions", "family-links", "family-layer-err"]) await expect(p.getByTestId(id), id).toHaveCount(0);
    await expect(p.locator('main a[href^="/account/links"]')).toHaveCount(0);
  };

  for (const role of ["editor", "viewer"] as const)
    await test.step(`${role}: люди закрытой книги — числом, и по прямому адресу; пригласили и туда — с именами, без «Разъединить»`, async () => {
      const other = await browser.newContext({ viewport: { width: 390, height: 844 } });
      const p = await other.newPage();
      const own = await signInWithBook(p, "Своя книга", ownBook("stranger"));
      const { data, error } = await db().from("family_members").select("account_id").eq("family_id", own.id).single();
      expect(error).toBeNull();
      const { account_id } = data as { account_id: string };
      await must("участник", db().from("family_members").insert({ family_id: a.id, account_id, role }));

      await p.goto(`/f/${a.token}/tree`);
      await expect(p.getByTestId("tree-layers")).toBeVisible();
      await expect(p.getByTestId("family-elsewhere")).toHaveCount(0);
      expect(await p.content(), `${role}: слой «Книга»`).not.toMatch(BROTHER_BOOK);
      for (const query of ["?layer=family", "?layer=family&open=all"]) {
        await p.goto(`/f/${a.token}/tree${query}`);
        await expect(card(p, "Тян Герасим")).toHaveCount(1);
        await expect(p.getByTestId("family-elsewhere")).toHaveAttribute("data-count", /^[1-9]\d*$/);
        expect(await p.content(), `${role} ${query}`).not.toMatch(BROTHER_BOOK);
        await onlyLooks(p);
      }
      await shot(p, `16-${role}-number`);
      await p.goto("/account/links");
      await expect(p.getByTestId("links-few")).toBeVisible();
      expect(await p.getByTestId("account-links").textContent()).not.toMatch(/Герасим|Платон/);

      await must("участник второй книги", db().from("family_members").insert({ family_id: b.id, account_id, role }));
      await p.goto(`/f/${a.token}/tree?layer=family`);
      await expect(card(p, "Станислав")).toHaveCount(1);
      await expect(p.getByTestId("family-elsewhere")).toHaveCount(0);
      await onlyLooks(p);
      const sheet = await openPerson(p, /Тян Платон/);
      await expect(sheet.getByTestId("family-open-book")).toHaveCount(1);
      await expect(sheet.getByTestId("family-split")).toHaveCount(0);
      await shot(p, `17-${role}-both`);
      await other.close();
    });

  await test.step("гость по ссылке: древо книги; владелец включил показ — вся семья, без кнопок и чужих адресов; выключил — снова книга", async () => {
    const other = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const p = await other.newPage();
    const bookOnly = async () => {
      for (const query of ["", "?layer=family", "?layer=family&open=all"]) {
        await p.goto(`/f/${a.token}/tree${query}`);
        await expect(card(p, "Тян Герасим")).toHaveCount(1);
        await expect(p.getByTestId("tree-layers")).toHaveCount(0);
        await expect(p.getByTestId("family-elsewhere")).toHaveCount(0);
        expect(await p.content(), `гость ${query}`).not.toMatch(BROTHER_BOOK);
      }
    };
    const toggle = async (on: boolean) => {
      await page.goto(`/account/books/${a.id}`);
      await page.getByTestId("narrator-tree-toggle").click();
      await expect(page.getByTestId("cabinet-narrator-tree")).toHaveAttribute("data-on", String(on));
    };
    await bookOnly();
    await p.goto("/account/links");
    await expect(p).toHaveURL(/\/login\?next=/);

    await toggle(true);
    await p.goto(`/f/${a.token}/tree`);
    await p.getByTestId("layer-family").click();
    await expect(card(p, "Станислав")).toHaveCount(1);
    await expect(p.getByTestId("family-elsewhere")).toHaveCount(0);
    await onlyLooks(p);
    expect(await p.content(), "адреса другой книги гостю не даём").not.toContain(b.token);
    const sheet = await openPerson(p, /Тян Платон/);
    for (const id of ["family-split", "family-open-book"]) await expect(sheet.getByTestId(id), id).toHaveCount(0);
    await shot(p, "18-guest");

    await toggle(false);
    await bookOnly();
    await other.close();
  });
});
