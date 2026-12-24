// Б3-2, Род: приглашение, вступление, древо Рода — общие шаги сценариев b32-rod*. По образцу e2e/rod-tree.family.spec.ts.
import type { Page } from "@playwright/test";
import type { TreeSource } from "@/lib/tree/build";
import { coupleBook, inlawBook, uncleBook } from "@/lib/tree/fixtures/rod-books";
import { E2E_ENV, skipWelcome } from "../support";
import { db, fill, type Kniga, must, vladelec } from "./b32-support";
import { expect, type Osm } from "./stand";

export { coupleBook, inlawBook, uncleBook };
export const OPEN = "?layer=rod&open=all";
export const FEDOR = "Лоскутов Фёдор Кузьмич";

export const itog = (page: Page, r: string) => expect(page.getByTestId("rod-notice")).toHaveAttribute("data-result", r);
export const chislo = async (page: Page, id: string) => Number(await page.getByTestId(id).first().getAttribute("data-count"));
export const drevo = async (page: Page, b: Kniga, q = "") => {
  await page.goto(`/f/${b.token}/tree${q}`);
  await expect(page.getByTestId("tree")).toBeVisible();
};
const spisok = (page: Page) =>
  expect(async () => {
    await page.getByRole("tab", { name: "Списком" }).click();
    await expect(page.getByTestId("tree-list")).toBeVisible({ timeout: 1_000 });
  }).toPass({ timeout: 20_000 });
/** Кого видно на древе: подписи карточек вида «Списком» */
export async function imena(page: Page): Promise<string[]> {
  await spisok(page);
  return page.getByTestId("tree-list").getByRole("button").evaluateAll((all) => all.map((b) => b.getAttribute("aria-label") ?? ""));
}
/** Карточка человека из вида «Списком» */
export async function chelovek(page: Page, name: RegExp) {
  await spisok(page);
  await page.getByTestId("tree-list").getByRole("button", { name }).first().click();
  const d = page.getByRole("dialog");
  await expect(d).toBeVisible();
  await page.waitForTimeout(400);
  return d;
}

/** Три шага приглашения без остановок → адрес ссылки (в отчёт не попадёт) */
export async function priglasit(osm: Osm, page: Page, h: Kniga, through: string): Promise<string> {
  await page.goto(`/account/rod/invite?book=${h.id}&person=${h.person(through)}&step=2`);
  await expect(page.getByTestId("rod-step-2")).toBeVisible();
  const novy = page.getByTestId("rod-where").getByRole("radio");
  if ((await novy.count()) > 2) await novy.first().check();
  await page.getByTestId("rod-ok").check();
  await page.getByTestId("rod-get").click();
  await expect(page.getByTestId("rod-step-3")).toBeVisible();
  const link = await page.getByTestId("rod-link").first().inputValue();
  osm.secret(link.split("/").pop()!);
  return link;
}
export const put = (link: string) => new URL(link).pathname;

/** Новая семья приходит по ссылке: своя книга → экран запроса. Книга заводится той же формой /start, что и в жизни. */
export async function prishla(osm: Osm, guest: Page, link: string, o: { what: string; src: TreeSource; who: string }): Promise<Kniga> {
  const email = osm.email(o.who);
  await guest.goto(`/start?country=KZ&rod=${link.split("/").pop()}`);
  await expect(guest.locator("form[data-ready]")).toHaveCount(1);
  await guest.getByLabel("Имя, как зовут в семье").fill(o.src.storytellers[0]!.name);
  await guest.getByLabel("Как назовём книгу?").fill(osm.bookName(o.what));
  await guest.getByRole("checkbox", { name: /знает, что (его|её|его \(её\)) рассказ записывается/ }).check();
  await guest.getByTestId("start-email").fill(email);
  const made = guest.waitForResponse((r) => r.url().endsWith("/api/families") && r.request().method() === "POST").then((r) => r.json() as Promise<{ token: string; familyId: string }>);
  await guest.getByRole("button", { name: "Создать книгу" }).click();
  await expect(guest.getByTestId("start-owner-code")).toBeVisible();
  await osm.code(guest);
  const { token, familyId } = await made;
  await osm.book(token);
  await expect(guest.getByTestId("rod-request")).toBeVisible({ timeout: 30_000 });
  return { token, id: familyId, email, person: await fill(familyId, o.src) };
}
export async function zapros(guest: Page) {
  await guest.getByTestId("rod-ok").check();
  await guest.getByTestId("rod-send").click();
}
export async function nashi(page: Page) {
  await page.goto("/account/rod");
  await page.getByTestId("rod-yes").first().click();
  await itog(page, "confirmed");
}
/** Новая семья называет своего человека общим предком */
export async function predok(guest: Page, id: string) {
  await guest.goto("/account/rod");
  await guest.getByTestId("rod-anchor-go").first().click();
  await guest.getByTestId("rod-same-own").selectOption(id);
  await guest.getByTestId("rod-same-do").click();
  await itog(guest, "linked");
}
/** Всё сразу: ссылка → своя книга → запрос → «Да, это наши» → общий предок */
export async function vRod(osm: Osm, page: Page, h: Kniga, through: string, guest: Page, o: { what: string; src: TreeSource; own?: string; who: string }): Promise<Kniga> {
  const g = await prishla(osm, guest, await priglasit(osm, page, h, through), o);
  await zapros(guest);
  await itog(guest, "sent");
  await nashi(page);
  if (o.own) await predok(guest, g.person(o.own));
  await skipWelcome(guest, g.token);
  return g;
}
export const DYADYA = { what: "можжевельник", src: uncleBook().src, own: "Югай Степан", who: "dyadya" };
export const lavanda = (osm: Osm, page: Page) => vladelec(osm, { what: "лаванда", page, src: coupleBook().src, who: "lavanda" });
export const rodId = async (page: Page) => {
  await page.goto("/account/rod");
  return (await page.getByTestId("rod-one").first().getAttribute("data-rod"))!;
};

/** Задание rod.notify, как его ставит расписание: письма, напоминания, погасшие запросы. Возвращает счётчики задания. */
export async function pisma(page: Page): Promise<Record<string, unknown>> {
  const key = `osm-b32:${crypto.randomUUID()}`;
  await must("задание писем", db().from("jobs").insert({ kind: "rod.notify", key, max_attempts: 1 }));
  for (let i = 0; i < 12; i++) {
    await page.request.post("/api/cron/tick?nudge=1", { headers: { authorization: `Bearer ${E2E_ENV.CRON_SECRET}` }, timeout: 60_000 });
    const { data } = await db().from("jobs").select("status,result,last_error").eq("key", key).single();
    if (data?.status === "dead") throw new Error(`rod.notify: ${data.last_error}`);
    if (data?.status === "done") return (data.result ?? {}) as Record<string, unknown>;
    await page.waitForTimeout(2_000);
  }
  throw new Error("rod.notify не закончилось");
}
