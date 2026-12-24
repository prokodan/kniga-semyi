// Ц9 (флаг centers_v1, docs/v3/CENTERS.md §9, §10, §14.3): допы за счёт баланса центра и вторая книга из древа — на телефоне.
//   1) книга записана: «История для самых маленьких» открыта, аудиокнига — единица с баланса, язык — после согласия, сказка — единица;
//      на балансе 0 — кнопка ведёт купить; сотрудник не тратит;
//   2) человек из древа → список «Ждём сегодня» → планшет начинает книгу, связанную с первой; «нет» сотрудникам — древо закрыто;
//   3) книга ушла семье — допы центру закрыты.
// Центр, имена и рассказы выдуманы, баланс пополняет база. Флаг выключен — спек пропускается.
import { expect, test } from "@playwright/test";
import { DEFAULT_CULTURE_PACKS } from "@/lib/types";
import { spineFor } from "../content/questions/spine";
import { bookFromTablet, pairTablet } from "./centers-books-support";
import { addMember, CENTERS_ON, db, enterByEmail, must, newCenter, tidy } from "./centers-support";

test.use({ viewport: { width: 390, height: 844 }, extraHTTPHeaders: { "x-forwarded-for": "198.51.100.91" } });
test.beforeEach(() => test.skip(!CENTERS_ON, "centers_v1 выключен"));

const TEXT = "Это выдуманный рассказ для проверки: дом у арыка, старый сад и дорога в школу. ".repeat(5);

/** Книга записана целиком: на каждую обязательную тему есть готовый рассказ. */
async function record(family_id: string) {
  const { id: storyteller_id } = await must<{ id: string }>("рассказчик", db().from("storytellers").select("id").eq("family_id", family_id).single());
  const { culture_packs } = await must<{ culture_packs: string[] | null }>("книга", db().from("families").select("culture_packs").eq("id", family_id).single());
  const themes = spineFor(culture_packs?.length ? culture_packs : DEFAULT_CULTURE_PACKS).filter((i) => i.level === "must");
  await must("рассказы", db().from("stories").insert(themes.map((i, n) => ({ family_id, storyteller_id, block: i.block, question_id: i.questions[0]!, transcript: TEXT, text_ru: TEXT, title: `Рассказ ${n + 1}`, status: "ready", duration_sec: 40 }))));
}

async function fill(org: string, unit: string, n: number) {
  await must("баланс", db().from("org_balance").upsert({ org_id: org, unit, available: n, held: 0 }));
  await must("журнал", db().from("org_balance_log").insert({ org_id: org, unit, kind: "grant", d_available: n, d_held: 0, after_available: n, after_held: 0, idem: `e2e:${org}:${unit}`, actor: "e2e", reason: "проверка" }));
}
const left = async (org: string, unit: string) => (await must<{ available: number }[]>("остаток", db().from("org_balance").select("available").eq("org_id", org).eq("unit", unit)))[0]?.available;

test("допы за счёт баланса и вторая книга из древа", async ({ page, browser, baseURL }) => {
  test.setTimeout(240_000);
  // зависшая кнопка — ошибка через 20 с, а не через весь срок сценария
  page.setDefaultTimeout(20_000);
  const run = Date.now().toString(36);
  const org = await newCenter(`Дом книги ${run}`);
  const boss = `extras-${run}@e2e.test`;
  const name = `Пример Дополнев ${run}`;
  const kiosk = await browser.newContext({ baseURL, viewport: { width: 1180, height: 820 }, extraHTTPHeaders: { "x-forwarded-for": "198.51.100.92" } });
  await pairTablet(kiosk, baseURL!, org);
  const id = await bookFromTablet(kiosk.request, name, { plan: "later", staff: true, screen: false });
  const shut = await bookFromTablet(kiosk.request, `Пример Закрытов ${run}`, { plan: "later", staff: false, screen: false });
  await must("центр на балансе", db().from("orgs").update({ billing: "balance" }).eq("id", org));
  for (const [unit, n] of [["book", 3], ["audio", 1], ["lang", 1], ["tale", 1]] as const) await fill(org, unit, n);

  await page.goto("/center");
  await enterByEmail(page, boss);
  await expect(page.getByTestId("center-none")).toBeVisible();
  await addMember(org, boss, "manager");
  const extra = (kind: string, book = id) => `/center/books/${book}/extras/${kind}`;
  const link = (kind: string) => page.getByTestId(`extra-link-${kind}`);

  await test.step("книга ещё не записана: видно, что откроется позже", async () => {
    await page.goto(`/center/books/${id}`);
    await expect(link("little")).toHaveAttribute("data-state", "early");
    await expect(link("audio")).toHaveAttribute("data-state", "early");
    await expect(page.getByTestId("extra-link-copy")).toHaveCount(0);
  });
  await record(id);

  await test.step("карточка записанной книги и «История для самых маленьких»", async () => {
    await page.goto(`/center/books/${id}`);
    await expect(link("little")).toHaveAttribute("data-state", "open");
    await tidy(page, "90-book-extras");
    await link("little").click();
    await expect(page.getByTestId("extra-tale")).toBeVisible();
    await tidy(page, "91-little");
  });

  await test.step("аудиокнига: одна единица, дальше — проверка перед озвучкой", async () => {
    await page.goto(extra("audio"));
    await expect(page.getByTestId("extra-pay")).toHaveAttribute("data-left", "1");
    await tidy(page, "92-audio");
    await page.getByTestId("extra-go").click();
    await expect(page.getByTestId("extra-note")).toHaveAttribute("data-note", "ok");
    await expect(page.getByTestId("extra-audio")).toBeVisible();
    await tidy(page, "93-audio-taken");
    expect(await left(org, "audio")).toBe(0);
    const [right] = await must<{ sku: string }[]>("право", db().from("entitlements").select("sku").eq("family_id", id).eq("sku", "extra.audiobook"));
    expect(right).toBeTruthy();
  });

  await test.step("сказка: единица с баланса; сотрудник не тратит", async () => {
    await must("роль", db().from("org_members").update({ role: "staff" }).eq("org_id", org));
    await page.goto(extra("tale"));
    await expect(page.getByTestId("extra-say")).toBeVisible();
    await expect(page.getByTestId("extra-go")).toHaveCount(0);
    await must("роль", db().from("org_members").update({ role: "manager" }).eq("org_id", org));
    await page.reload();
    await tidy(page, "97-tale");
    await page.getByTestId("extra-go").click();
    await expect(page.getByTestId("extra-tale")).toBeVisible();
    expect(await left(org, "tale")).toBe(0);
  });

  await test.step("язык: сначала согласие рассказчика", async () => {
    await page.goto(extra("lang"));
    await tidy(page, "94-lang");
    await page.getByTestId("extra-lang-en").click();
    await expect(page.getByTestId("extra-consent")).toBeVisible();
    await tidy(page, "95-lang-consent");
    await page.locator("[name=agreed]").check();
    await page.getByTestId("extra-go").click();
    await expect(page.getByTestId("extra-note")).toHaveAttribute("data-note", "ok");
    expect(await left(org, "lang")).toBe(0);
    const { book_langs } = await must<{ book_langs: string[] }>("языки", db().from("families").select("book_langs").eq("id", id).single());
    expect(book_langs).toContain("en");
    // готовые главы ушли на перевод: сначала «переводим», потом список языков. Мок переводит не всё — готовность возвращает база
    await expect(async () => {
      await must("перевели", db().from("stories").update({ status: "ready" }).eq("family_id", id));
      await page.goto(extra("lang"));
      await expect(page.getByTestId("extra-lang-list")).toBeVisible({ timeout: 3_000 });
    }).toPass({ timeout: 60_000 });
    // единицы кончились — следующий язык ведёт в «Баланс»
    await page.locator("[data-testid=extra-lang-list] a").first().click();
    await expect(page.getByTestId("extra-buy")).toBeVisible();
    await tidy(page, "96-lang-empty");
  });

  await test.step("вторая книга: человек из древа → список → планшет", async () => {
    const { id: person } = await must<{ id: string }>("человек", db().from("family_entities").insert({ family_id: id, kind: "person", name_ru: `Пример Братов ${run}`, story_ids: [], source: "family", birth_year: 1938, gender: "m" }).select("id").single());
    // та же дверь из древа: карточка человека → «Записать его историю»
    await page.goto(`/center/tree/${id}`);
    await page.getByRole("tab", { name: "Списком" }).click();
    await page.getByTestId("tree-list").getByRole("button", { name: /Братов/ }).first().click();
    await tidy(page, "98-tree-record");
    await page.getByTestId("center-record").click();
    await expect(page.getByTestId("second-form")).toBeVisible();
    await page.goto(`/center/books/${id}`);
    await page.getByTestId("second-open").click();
    const one = page.getByTestId("second-person").filter({ hasText: `Пример Братов ${run}` });
    await expect(one).toBeVisible();
    await tidy(page, "98-second-people");
    await one.getByTestId("second-pick").click();
    await expect(page.getByTestId("second-cost")).toContainText("3");
    await page.locator("[name=agreed]").check();
    await tidy(page, "99-second-one");
    await page.getByTestId("second-go").click();
    await expect(page.getByTestId("second-note")).toHaveAttribute("data-note", "ok");
    expect(await left(org, "book")).toBe(3);

    const [wait] = await must<{ id: string; birth_year: number; parent_person: string }[]>("ждёт", db().from("org_elders").select("id, birth_year, parent_person").eq("org_id", org));
    expect(wait).toMatchObject({ birth_year: 1938, parent_person: person });
    const res = await kiosk.request.post("/api/kiosk/families", {
      multipart: { name: `Пример Братов ${run}`, region: "kz", consent: "yes", plan: "later", showStaff: "yes", showScreen: "no", elderId: wait!.id },
    });
    expect(res.status(), await res.text()).toBe(201);
    const second = ((await res.json()) as { familyId: string }).familyId;
    const [row] = await must<{ origin: string; parent_person: string }[]>("вторая", db().from("org_books").select("origin, parent_person").eq("family_id", second));
    expect(row).toEqual({ origin: "second", parent_person: person });
    expect(await left(org, "book")).toBe(2);
    await page.goto(`/center/books/${second}`);
    await expect(page.getByTestId("second-linked")).toContainText("1");
    await tidy(page, "100-second-linked");
    // из первой книги не перешло ничего, кроме имени и года
    expect(await must("рассказы второй", db().from("stories").select("id").eq("family_id", second))).toEqual([]);

    await page.goto(`/center/books/${shut}/second`);
    await expect(page.getByTestId("second-closed")).toHaveAttribute("data-why", "staff");
  });

  await test.step("книга у семьи: допы центру закрыты", async () => {
    await must("передать", db().from("org_books").update({ custody: "family", handed_at: new Date().toISOString() }).eq("family_id", id));
    await page.goto(extra("audio"));
    await expect(page.getByTestId("extra-closed")).toBeVisible();
    await tidy(page, "101-extra-family");
    await page.goto(`/center/books/${id}`);
    await expect(page.getByTestId("extras-panel")).toHaveCount(0);
  });
  await kiosk.close();
});
