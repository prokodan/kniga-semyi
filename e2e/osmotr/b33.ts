// Б3-3 (#1877): общее для своих сценариев областей 7 «Центр», 8 «Киоск», 10 «Админка». Только место mock: у каждого задания своя база,
// поэтому центры, книги, баланс и сдвиг сроков заводятся прямо в ней. Имена, почты и центры выдуманы, код чата — в названии.
import { existsSync, readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { test, type BrowserContext, type Locator, type Page } from "@playwright/test";
import { emailHmac } from "../../lib/auth/core";
import { centerLinkToken } from "../../lib/db/token-core";
import { spineFor } from "../../content/questions/spine";
import { DEFAULT_CULTURE_PACKS, LIFE_BLOCKS } from "../../lib/types";
import { bookFromTablet, pairTablet } from "../centers-books-support";
import { addMember, db, must, newCenter } from "../centers-support";
import { adminLogin, E2E_ENV } from "../support";
import { expect, type Osm } from "./stand";

export { bookFromTablet, db, E2E_ENV, expect, must, pairTablet };

export const base = () => test.info().project.use.baseURL!;
export const DAY = 86_400_000;
export const ago = (ms: number) => new Date(Date.now() - ms).toISOString();

export type Center = { org: string; name: string; mail: string };

/** Войти по почте на открытой форме; код закрыт на снимках. */
export async function enter(osm: Osm, page: Page, mail: string) {
  await page.getByTestId("auth-email").fill(mail);
  await page.getByTestId("auth-send").click();
  await osm.code(page);
}

/** Человек входит в /center и становится сотрудником центра. */
export async function join(osm: Osm, page: Page, org: string, role: "manager" | "staff", who = role as string): Promise<string> {
  const mail = osm.email(who);
  await page.goto("/center");
  await enter(osm, page, mail);
  await expect(page.getByTestId("center-none")).toBeVisible();
  await addMember(org, mail, role);
  return mail;
}

/** Работающий центр и вошедший руководитель. */
export async function center(osm: Osm, page: Page, what: string, extra: Record<string, unknown> = {}, who = "boss"): Promise<Center> {
  const name = osm.bookName(what);
  const org = await newCenter(name);
  if (Object.keys(extra).length) await must("центр", db().from("orgs").update(extra).eq("id", org));
  const mail = await join(osm, page, org, "manager", who);
  return { org, name, mail };
}

export async function grant(org: string, unit: "book" | "print" | "audio" | "tale" | "lang", n: number) {
  await must("баланс", db().from("org_balance").upsert({ org_id: org, unit, available: n, held: 0 }));
  await must("журнал", db().from("org_balance_log").insert({ org_id: org, unit, kind: "grant", d_available: n, d_held: 0, after_available: n, after_held: 0, idem: `b33:${unit}:${randomUUID()}`, actor: "b33", reason: "проверка" }));
}

export async function units(org: string, unit = "book"): Promise<[number, number]> {
  const rows = await must<{ available: number; held: number }[]>("баланс", db().from("org_balance").select("available, held").eq("org_id", org).eq("unit", unit));
  return rows[0] ? [rows[0].available, rows[0].held] : [0, 0];
}

/** Планшет центра с открытым днём; pairTablet делает книги бесплатными — возвращаем баланс, если он нужен. */
export async function tablet(osm: Osm, org: string, billing: "free" | "balance" = "free"): Promise<{ page: Page; id: string; volunteer: string; ctx: BrowserContext }> {
  const page = await osm.person();
  const { tablet: id, volunteer } = await pairTablet(page.context(), base(), org);
  await must("день до вечера", db().from("org_days").update({ closes_at: new Date(Date.now() + 8 * 3_600_000).toISOString() }).eq("tablet_id", id));
  if (billing === "balance") await must("баланс включён", db().from("orgs").update({ billing: "balance" }).eq("id", org));
  return { page, id, volunteer, ctx: page.context() };
}

export type Plan = { plan: "now" | "later" | "center"; staff: boolean; screen: boolean };
export const LATER: Plan = { plan: "later", staff: true, screen: true };

export const tellerOf = async (family: string) => (await must<{ id: string }>("рассказчик", db().from("storytellers").select("id").eq("family_id", family).limit(1).single())).id;

const TEXT = Array.from({ length: 5 }, (_, i) => `Абзац ${i + 1}. Весной вся семья сажала сад, а вечером пели песни. Мы бегали к реке и возвращались, когда темнело.`).join("\n\n");

/** Готовые главы книги (все темы или одна). */
export async function ready(family: string, blocks: readonly string[] = LIFE_BLOCKS) {
  const teller = await tellerOf(family);
  await must("рассказы", db().from("stories").insert(blocks.map((block) => ({ family_id: family, storyteller_id: teller, block, question_id: `${block}-01`, transcript: TEXT, text_ru: TEXT, title: "Дом у реки", status: "ready", duration_sec: 60 }))));
  // готовая глава сборщика: по ней центр списывает книгу и считает скидку на следующую
  await must("главы", db().from("book_chapters").insert(blocks.map((block) => ({ family_id: family, storyteller_id: teller, block, lang: "ru", title: "Дом у реки", text: TEXT, source_hash: "b33", status: "ready", checks: [], scores: {} }))));
}

/** Книга записана целиком: рассказ на каждую обязательную тему костяка. */
export async function whole(family: string) {
  const teller = await tellerOf(family);
  const { culture_packs } = await must<{ culture_packs: string[] | null }>("книга", db().from("families").select("culture_packs").eq("id", family).single());
  const themes = spineFor(culture_packs?.length ? culture_packs : DEFAULT_CULTURE_PACKS).filter((i) => i.level === "must");
  await must("рассказы", db().from("stories").insert(themes.map((i) => ({ family_id: family, storyteller_id: teller, block: i.block, question_id: i.questions[0]!, transcript: TEXT, text_ru: TEXT, title: "Дом у реки", status: "ready", duration_sec: 60 }))));
}

export async function bookRow(family: string): Promise<Record<string, unknown> | undefined> {
  return (await must<Record<string, unknown>[]>("книга", db().from("org_books").select("*").eq("family_id", family)))[0];
}

/** Адрес из последней передачи: в базе его нет, он выводится из id. */
export async function takeUrl(osm: Osm, org: string): Promise<string> {
  const rows = await must<{ id: string }[]>("передача", db().from("org_handovers").select("id").eq("org_id", org).order("created_at", { ascending: false }).limit(1));
  const token = centerLinkToken(E2E_ENV.TOKEN_PEPPER, "center-take", rows[0]!.id);
  osm.secret(token);
  return `/take/${token}`;
}

export async function accountId(mail: string): Promise<string> {
  return (await must<{ id: string }>("аккаунт", db().from("accounts").select("id").eq("email_hmac", emailHmac(E2E_ENV.AUTH_PEPPER, mail)).single())).id;
}

/** Вход был давно: опасные действия попросят код ещё раз. */
export async function stale(mail: string, min = 11) {
  await must("давний вход", db().from("auth_sessions").update({ reauth_at: ago(min * 60_000) }).eq("account_id", await accountId(mail)));
}

/** Запустить задание фона сейчас: своя строка очереди и тик. Отдаёт result строки. */
export async function runJob(page: Page, kind: string, payload: Record<string, unknown> = {}): Promise<Record<string, unknown>> {
  const key = `b33:${kind}:${randomUUID()}`;
  // ищем по id: по окончании задание освобождает key («key#id»)
  const { id } = await must<{ id: string }>("задание", db().from("jobs").insert({ kind, key, payload }).select("id").single());
  let row: { status: string; result: Record<string, unknown> | null; last_error: string | null } | undefined;
  await expect(async () => {
    const res = await page.request.get("/api/cron/tick?nudge=1", { headers: { authorization: `Bearer ${E2E_ENV.CRON_SECRET}` } });
    expect(res.status()).toBe(200);
    row = (await must<(typeof row)[]>("задание", db().from("jobs").select("status, result, last_error").eq("id", id)))[0];
    expect(row?.status, row?.last_error ?? kind).toBe("done");
  }).toPass({ timeout: 90_000, intervals: [500, 1000, 2000] });
  return row!.result ?? {};
}

/** Сколько писем этого вида ушло на адрес: на моках письма пишутся в лог сайта (шаблон и метка адреса, без текста). */
export function letters(mail: string, template = "center_mail"): number {
  const file = "test-results/osmotr-site.log";
  if (!existsSync(file)) return -1;
  const tag = emailHmac(E2E_ENV.AUTH_PEPPER, mail).slice(0, 8);
  return readFileSync(file, "utf8").split("\n").filter((l) => l.includes("[mail]") && l.includes(template) && l.includes(tag)).length;
}
/** Все строки писем этого адреса без метки — для замечаний. */
export function letterKinds(mail: string): string[] {
  const file = "test-results/osmotr-site.log";
  if (!existsSync(file)) return [];
  const tag = emailHmac(E2E_ENV.AUTH_PEPPER, mail).slice(0, 8);
  return readFileSync(file, "utf8").split("\n").filter((l) => l.includes("[mail]") && l.includes(tag)).map((l) => l.replace(/\s*h:[0-9a-f]+/, "").trim());
}

/** «Подтвердить»-складка: открыть summary и нажать кнопку формы внутри. */
export async function confirm(page: Page, testId: string) {
  const box = page.getByTestId(testId).first();
  await box.locator("summary").click();
  await box.locator("form button[type=submit]").click();
}

export type TeamRole = "superadmin" | "support" | "lab" | "center";
/** Сотрудник команды вошёл кодом на почту: строка staff — прямо в базе стенда. Своё окно. */
export async function team(osm: Osm, role: TeamRole, next = "/admin", who = role as string): Promise<{ page: Page; mail: string }> {
  const page = await osm.person();
  const mail = osm.email(who);
  await osm.login(mail, page);
  const a = await must<{ email_hmac: string; email_enc: string }>("аккаунт", db().from("accounts").select("email_hmac, email_enc").eq("id", await accountId(mail)).single());
  await must("сотрудник команды", db().from("staff").insert({ ...a, role, created_by: "b33", updated_by: "b33" }));
  await page.goto(next);
  return { page, mail };
}

/** Код ответа страницы без снимка: 200, 404 или куда увело. */
export async function where(page: Page, path: string): Promise<string> {
  const res = await page.goto(path);
  const at = new URL(page.url()).pathname;
  return `${res?.status() ?? 0}${at === path.split("?")[0] ? "" : ` → ${at}`}`;
}

/** Нажать кнопку серверного действия и дождаться ответа. Отдаёт плашки «ок» и «ошибка», которые видит человек. */
export async function press(page: Page, button: Locator): Promise<string> {
  const post = page.waitForResponse((r) => r.request().method() === "POST" && r.url().startsWith(base()), { timeout: 20_000 });
  await button.click();
  await post;
  await page.waitForLoadState("networkidle").catch(() => undefined);
  await page.waitForTimeout(400);
  return says(page);
}
/** Опасная кнопка: первое нажатие раскрывает вопрос, «Да, …» — делает (components/admin/Confirm.tsx). */
export async function pressAsked(page: Page, scope: Locator, open: string | RegExp, yes: string): Promise<string> {
  const box = scope.locator("details").filter({ has: page.locator("summary", { hasText: open }) }).last();
  await box.locator("summary").click();
  const tick = box.locator("input[type=checkbox]");
  if (await tick.count()) await tick.first().check();
  return press(page, box.getByRole("button", { name: yes }));
}
export async function says(page: Page): Promise<string> {
  const all = await page.locator("main .border-success, main .border-danger, main [role=alert]").allInnerTexts();
  return [...new Set(all.map((t) => t.replace(/\s+/g, " ").trim()).filter(Boolean))].join(" | ").slice(0, 400) || "(плашки нет)";
}
export const seen = async (p: Page, sel = "main", n = 400) => (await p.locator(sel).first().innerText()).replace(/\s+/g, " ").slice(0, n);
export const staffRow = async (mail: string) => (await must<{ id: string; role: string; active: boolean }[]>("сотрудник", db().from("staff").select("id, role, active").eq("email_hmac", emailHmac(E2E_ENV.AUTH_PEPPER, mail))))[0];
/** Вход по запасному PIN в своём окне. */
export async function byPin(osm: Osm, path = "/admin"): Promise<Page> {
  const p = await osm.person();
  p.setDefaultTimeout(20_000); // иначе одно ненайденное поле съедает весь прогон
  await adminLogin(p, "/admin");
  await p.goto(path);
  return p;
}

/** После нажатия: ждём, пока экран перестанет меняться. `networkidle` здесь не помогает: он уже наступил до нажатия. */
export async function settle(p: Page, quiet = 1_500, max = 15_000) {
  let last = "";
  let since = Date.now();
  const end = Date.now() + max;
  while (Date.now() < end) {
    await p.waitForTimeout(250);
    const now = `${p.url()} ${await p.evaluate(() => document.body.innerHTML.length + document.body.innerText).catch(() => String(Math.random()))}`;
    if (now !== last) [last, since] = [now, Date.now()];
    else if (Date.now() - since >= quiet) return;
  }
}
