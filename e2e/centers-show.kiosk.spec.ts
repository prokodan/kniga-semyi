// Ц4 (флаг centers_v1, docs/v3/CENTERS.md §4.4, §12.3) на iPad: «Показ» и «Чтение» планшета центра.
//   1) «Показ»: только книги своего центра с согласием на экран; касание показ не прерывает; выйти — только по коду волонтёра;
//   2) согласие отозвали при открытой книге — она закрывается и исчезает;
//   3) «Чтение»: любую книгу с полки листают; без касаний — вопрос «Вы ещё читаете?» и возврат к полке (?rest= — короче 15 минут).
// Планшет заводится прямо в локальной базе e2e: подключение по коду проверяет centers-tablet.kiosk.spec.ts.
import { randomBytes, randomUUID } from "node:crypto";
import { expect, test, type Page } from "@playwright/test";
import { TABLET_COOKIE } from "../lib/centers/cookies";
import { hashToken } from "../lib/db/token-core";
import { CENTERS_ON, db, must, newCenter } from "./centers-support";
import { E2E_ENV } from "./support";

const run = Date.now().toString(36);
const TEXT = Array.from({ length: 6 }, (_, i) => `Абзац ${i + 1}. Весной вся семья сажала сад, а вечером пели песни. Мы бегали к реке и возвращались, когда зажигались звёзды.`).join("\n\n");
const book = (name: string) => ({ family: randomUUID(), teller: randomUUID(), name: `${name} ${run}` });
const A = book("Алмазова Вера");
const B = book("Берёзова Нина");
const HIDDEN = book("Скрытова Анна");
const FOREIGN = book("Чужакова Ольга");

test.skip(!CENTERS_ON, "centers_v1 выключен");
test.describe.configure({ mode: "serial" });
test.use({ extraHTTPHeaders: { "x-forwarded-for": "198.51.100.73" } });

let org = "";
let foreign = "";

async function addBook(center: string, number: number, b: ReturnType<typeof book>, screen: boolean) {
  await must("семья", db().from("families").insert({ id: b.family, name: b.name, access_token: randomBytes(32).toString("hex"), source: "kiosk", book_langs: ["ru"], culture_packs: ["general"] }));
  await must("рассказчик", db().from("storytellers").insert({ id: b.teller, family_id: b.family, name: b.name, gender: "f", birth_year: 1941, birth_place: "Город", consent_at: "2026-12-01T10:00:00+05:00" }));
  await must(
    "глава",
    db().from("stories").insert({ family_id: b.family, storyteller_id: b.teller, block: "roots", question_id: "roots-01", transcript: TEXT, text_ru: TEXT, title: "Дом у реки", status: "ready", duration_sec: 60 }),
  );
  await must("книга центра", db().from("org_books").insert({ org_id: center, number, family_id: b.family, origin: "kiosk", show_staff: screen, show_screen: screen }));
}

const show = (b: { family: string }, on: boolean) => must("показ", db().from("org_books").update({ show_screen: on }).eq("family_id", b.family));

/** Подключённый планшет: строка в базе и секрет в cookie — то же, что оставляет подключение по коду. */
async function tablet(page: Page, baseURL: string) {
  const secret = randomBytes(32).toString("base64url");
  await must("планшет", db().from("org_tablets").insert({ org_id: org, name: "Зал", mode: "work", token_hash: hashToken(secret, E2E_ENV.TOKEN_PEPPER), paired_at: new Date().toISOString() }));
  await page.context().addCookies([{ name: TABLET_COOKIE, value: secret, url: baseURL, httpOnly: true }]);
}

test.beforeAll(async () => {
  org = await newCenter(`Дом книг ${run}`);
  foreign = await newCenter(`Другой дом ${run}`);
  await addBook(org, 1, A, true);
  await addBook(org, 2, B, true);
  await addBook(org, 3, HIDDEN, false);
  await addBook(foreign, 1, FOREIGN, true);
});

test.afterAll(async () => {
  if (!CENTERS_ON) return;
  const ids = [A, B, HIDDEN, FOREIGN].map((b) => b.family);
  await must("строки книг", db().from("org_books").delete().in("family_id", ids));
  await must("убрать семьи", db().from("families").delete().in("id", ids));
});

test("«Показ»: свои книги с согласием, касание не прерывает, выход — по коду; отозвали — книга исчезла", async ({ page, baseURL }) => {
  test.setTimeout(180_000);
  await tablet(page, baseURL!);
  await page.goto("/kiosk");
  await page.getByTestId("kiosk-home-show").click();
  const root = page.locator("[data-show2]");
  await expect(root.locator(`[data-shelf-book="${A.family}"]`)).toBeVisible();
  await expect(root.locator(`[data-shelf-book="${B.family}"]`)).toBeVisible();
  const html = await page.content();
  for (const b of [HIDDEN, FOREIGN]) {
    expect(html).not.toContain(b.family);
    expect(html).not.toContain(b.name);
  }
  expect(html).not.toMatch(/2\.0|access_token|\/f\/[0-9a-f]{16}/);
  await page.screenshot({ path: "e2e-screens/centers/kiosk-10-show.jpg", type: "jpeg", quality: 60 });

  await root.click({ position: { x: 30, y: 30 } });
  await expect(root).toBeVisible();
  await expect(page).toHaveURL(/\/kiosk\/show/);

  await page.goto("/kiosk/show?tempo=0.1");
  await expect(root).toHaveAttribute("data-book-id", A.family, { timeout: 90_000 }); // порядок случайный: ждём, пока очередь дойдёт
  await show(A, false);
  await expect(root.locator(`[data-shelf-book="${A.family}"]`)).toHaveCount(0, { timeout: 30_000 });
  await expect(root).not.toHaveAttribute("data-book-id", A.family);
  await show(A, true);

  // к спискам и записи отсюда не попасть
  await page.getByTestId("kiosk-mode-exit").click();
  await expect(page.getByTestId("kiosk-code")).toBeVisible();
  for (const path of ["/kiosk", "/kiosk/queue", "/kiosk/new"]) {
    await page.goto(path);
    await expect(page.getByTestId("kiosk-code"), path).toBeVisible();
  }
  await page.getByTestId("kiosk-code-back").click();
  await expect(root).toBeVisible();
});

test("«Чтение»: книгу листают; без касаний — вопрос и полка; отозвали — книга закрылась", async ({ page, baseURL }) => {
  await tablet(page, baseURL!);
  await page.goto("/kiosk/read?tempo=0.1&rest=12");
  await expect(page.getByTestId("kiosk-read")).toBeVisible();
  await page.screenshot({ path: "e2e-screens/centers/kiosk-11-read.jpg", type: "jpeg", quality: 60 });
  const reader = page.locator("[data-reader]");
  const cover = (b: { family: string }) => page.locator(`button[data-shelf-book="${b.family}"]`);

  await cover(A).click();
  await expect(reader).toHaveAttribute("data-phase", "read", { timeout: 15_000 });
  await page.screenshot({ path: "e2e-screens/centers/kiosk-12-book.jpg", type: "jpeg", quality: 60 });
  await expect(page.getByTestId("kiosk-still")).toBeVisible({ timeout: 15_000 });
  await page.getByRole("button", { name: "Да, читаю" }).click();
  await expect(page.getByTestId("kiosk-still")).toBeHidden();
  await expect(reader).toBeVisible();
  await expect(reader).toHaveCount(0, { timeout: 20_000 }); // дальше молчат — книга на полке
  await expect(cover(A)).toBeVisible();

  await page.goto("/kiosk/read?tempo=0.1");
  await cover(B).click();
  await expect(reader).toHaveAttribute("data-phase", "read", { timeout: 15_000 });
  await show(B, false);
  await expect(reader).toHaveCount(0, { timeout: 30_000 });
  await expect(cover(B)).toHaveCount(0);
  await expect(cover(A)).toBeVisible();
  await show(B, true);
});
