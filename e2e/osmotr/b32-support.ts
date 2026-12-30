// Б3-2: общее для осмотра родни, аккаунта и плохих условий. Всё — в базе своего задания, семьи выдуманные.
import { readFile } from "node:fs/promises";
import path from "node:path";
import type { Page } from "@playwright/test";
import { spineFor } from "@/content/questions/spine";
import type { TreeSource } from "@/lib/tree/build";
import { DEFAULT_CULTURE_PACKS } from "@/lib/types";
import { db, fill, must } from "../rod-support";
import { emailHmac } from "../../lib/auth/core";
import { promoHash } from "../../lib/payments/promo/core";
import { openPromo } from "../plan-shop";
import { E2E_ENV, skipWelcome } from "../support";
import { expect, type Osm } from "./stand";

export { db, fill, must };
export type Kniga = { token: string; id: string; email: string; person: (name: string) => string };

/** Строки базы: упасть с понятным словом, если запрос не прошёл. */
export async function rows<T>(what: string, p: PromiseLike<{ data: unknown; error: { message: string } | null }>): Promise<T[]> {
  const { data, error } = await p;
  if (error) throw new Error(`база, ${what}: ${error.message}`);
  return (data ?? []) as T[];
}

/** Книга с владельцем, вошедшим по почте; src — готовые люди на древо. */
export async function vladelec(osm: Osm, o: { what: string; narrator?: string; page: Page; who?: string; src?: TreeSource; email?: string }): Promise<Kniga> {
  const email = o.email ?? osm.email(o.who ?? "vladelec");
  const b = await osm.start({ what: o.what, narrator: o.narrator ?? o.src?.storytellers[0]?.name, email, page: o.page });
  await skipWelcome(o.page, b.token);
  return { ...b, email, person: o.src ? await fill(b.id, o.src) : () => "" };
}

/** Ещё одна книга того же владельца: тот же запрос, что шлёт /start, когда человек уже вошёл. */
export async function eshche(osm: Osm, o: { what: string; narrator: string; page: Page; email: string; src?: TreeSource; region?: string }): Promise<Kniga> {
  const res = await o.page.request.post("/api/families", {
    multipart: { region: o.region ?? "KZ", name: osm.bookName(o.what), storytellerName: o.narrator, spoken: "ru", book: "ru", consent: "1" },
  });
  expect(res.status(), "вторая книга создана").toBe(201);
  const { familyId, token } = (await res.json()) as { familyId: string; token: string };
  await osm.book(token);
  await skipWelcome(o.page, token);
  return { token, id: familyId, email: o.email, person: o.src ? await fill(familyId, o.src) : () => "" };
}

const akk = async (email: string) => (await rows<{ id: string }>("аккаунт", db().from("accounts").select("id").eq("email_hmac", emailHmac(E2E_ENV.AUTH_PEPPER, email))))[0]!.id;
/** Участник книги напрямую в базе (приглашение кодом проверяет своя строка). Человек уже хотя бы раз вошёл. */
export const uchastnik = async (email: string, familyId: string, role: "editor" | "viewer") =>
  must("участник", db().from("family_members").insert({ family_id: familyId, account_id: await akk(email), role }));
/** Вход был давно: действия со свежим кодом должны попросить его снова. */
export const davno = async (email: string) => must("старый вход", db().from("auth_sessions").update({ reauth_at: new Date(Date.now() - 11 * 60_000).toISOString() }).eq("account_id", await akk(email)));
export { akk };

/**
 * Открыть адрес сразу после действия. Страница после ответа обновляется сама; оборвём её загрузку — Next откроет прежний адрес
 * поверх нашего (так на iPhone и iPad), и переход «перебит». Это только переход: один повтор, проверки остаются прежними.
 */
export async function otkryt(page: Page, url: string) {
  try {
    return await page.goto(url);
  } catch (e) {
    if (!/interrupted by another navigation/.test(String(e))) throw e;
    await page.waitForLoadState("load").catch(() => undefined);
    return page.goto(url);
  }
}

/** Флаги одной семьи, как в /admin/families: "!имя" — выключить. */
export const flagi = (id: string, labs: string[]) => must("флаги семьи", db().from("families").update({ labs }).eq("id", id));

export const setiNet = (page: Page) => page.context().setOffline(true);
export const setEst = (page: Page) => page.context().setOffline(false);

/** Что человек видит глазами: текст, попавший в окно, без спрятанного. */
export async function vidno(page: Page, re: RegExp): Promise<string[]> {
  return page.evaluate((src) => {
    const r = new RegExp(src, "i");
    const out: string[] = [];
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      const t = (n.nodeValue ?? "").trim();
      const el = n.parentElement;
      if (!t || !el || !r.test(t)) continue;
      const b = el.getBoundingClientRect();
      const x = Math.min(Math.max(b.left + b.width / 2, 1), innerWidth - 2);
      const y = b.top + b.height / 2;
      if (b.width < 2 || y < 0 || y > innerHeight) continue;
      const top = document.elementFromPoint(x, y);
      if (top && (el.contains(top) || top.contains(el))) out.push(t.slice(0, 160));
    }
    return out;
  }, re.source);
}

/** Английская ошибка браузера вместо слов сайта. */
export const ANGL = /failed to fetch|load failed|networkerror|network request|internet disconnected|fetch failed|unexpected token|is not valid json/i;
export const NET_SVYAZI = /нет связи|нет интернет|проверьте интернет|проверьте связь|связ(ь|и)/i;

/** Без сети нажали кнопку: сказано по-русски, видно в окне, по-английски ничего. */
export async function skazano(page: Page, osm: Osm) {
  await page.waitForTimeout(2_500);
  const eng = await vidno(page, ANGL);
  const ru = await vidno(page, NET_SVYAZI);
  osm.note(`на экране: ${[...eng, ...ru].slice(0, 3).join(" / ") || "ни слова о связи"}`);
  expect(eng, "английская ошибка браузера на экране").toEqual([]);
  expect(ru.length, "слова о связи видны в окне").toBeGreaterThan(0);
}

/** Готовый рассказ с главой прямо в базе (как в family-names.family): для экранов главы, PDF и «Вспоминают в главах». */
export async function glava(id: string, o: { title?: string; text?: string; people?: string[]; facts?: unknown[]; question?: string; block?: string } = {}): Promise<string> {
  const d = db();
  const [st] = await rows<{ id: string }>("рассказчик", d.from("storytellers").select("id").eq("family_id", id));
  const story = crypto.randomUUID();
  const text = o.text ?? "Дом стоял у самой реки. Весной вода подходила к калитке, и мы ходили в школу по доскам.";
  const title = o.title ?? "Дом у реки";
  const block = o.block ?? "roots";
  await must("рассказ", d.from("stories").insert({ id: story, family_id: id, storyteller_id: st!.id, block, question_id: o.question ?? "roots-01", transcript: text, text_ru: text, title, status: "ready", duration_sec: 40, facts: o.facts ?? [] }));
  await must("глава", d.from("book_chapters").insert({ family_id: id, storyteller_id: st!.id, block, lang: "ru", status: "ready", title, epigraph: null, text, story_order: [story], captions: [], source_hash: "e2e-b32", scores: {}, checks: [], gaps: [], attempts: 1, error: null }));
  for (const p of o.people ?? []) await must("кто в главе", d.from("family_entities").update({ story_ids: [story] }).eq("id", p));
  return story;
}

export const oplacheno = (id: string) => must("оплачено", db().from("entitlements").insert({ family_id: id, sku: "book.digital.standard", source: "demo" }));

export const karta = (page: Page, name: string | RegExp) => page.getByTestId("tree-person").filter({ hasText: name });

/** Лист человека из вида «Списком»: на полотне карточка может стоять за краем экрана. */
export async function list(page: Page, name: RegExp) {
  await page.getByRole("tab", { name: "Списком" }).click();
  await page.getByTestId("tree-list").getByRole("button", { name }).first().click();
  const d = page.getByRole("dialog");
  await expect(d).toBeVisible();
  await page.waitForTimeout(400);
  return d;
}

/** Книга дописана: один рассказ собран, остальные обязательные темы пропущены. */
export async function dopisana(id: string) {
  const d = db();
  await glava(id);
  const [st] = await rows<{ id: string }>("рассказчик", d.from("storytellers").select("id").eq("family_id", id));
  const [f] = await rows<{ culture_packs: string[] | null }>("наборы", d.from("families").select("culture_packs").eq("id", id));
  const ids = spineFor(f!.culture_packs?.length ? f!.culture_packs : DEFAULT_CULTURE_PACKS).filter((i) => i.level === "must" && !i.newQuestion).map((i) => i.questions[0]!);
  await must("беседа", d.from("sessions").insert({ family_id: id, storyteller_id: st!.id, state: { skipped_question_ids: ids } }));
}

/** Передача книги целиком: владелец отправляет, новый владелец принимает по письму. */
export async function peredat(osm: Osm, page: Page, b: { id: string }, novy: Page, email: string) {
  await page.goto(`/account/books/${b.id}`);
  await expect(page.getByTestId("transfer-form")).toBeVisible();
  const to = page.getByTestId("transfer-to");
  if ((await to.locator("option").count()) > 1) await to.selectOption(await akk(email));
  await page.getByTestId("transfer-confirm").check();
  await page.getByTestId("transfer-submit").click();
  const l = page.getByTestId("dev-transfer-link");
  await expect(l).toBeVisible();
  const link = new URL((await l.getAttribute("href"))!, "http://x").pathname;
  osm.secret(link.split("/").pop()!);
  await novy.goto(link);
  await expect(novy.getByTestId("transfer-lead")).toBeVisible();
  await novy.getByTestId("transfer-accept").click();
  await expect(novy.getByTestId("transfer-accept")).toHaveCount(0, { timeout: 30_000 });
}

/** Задание очереди сразу, не дожидаясь расписания. Возвращает его итог. */
export async function zadanie(page: Page, kind: string, payload: Record<string, unknown> = {}): Promise<Record<string, unknown>> {
  const id = crypto.randomUUID(); // по id: у сделанного задания ключ освобождают (key#id)
  await must(`задание ${kind}`, db().from("jobs").insert({ id, kind, key: `osm-b32:${id}`, payload, max_attempts: 1 }));
  for (let i = 0; i < 12; i++) {
    await page.request.post("/api/cron/tick?nudge=1", { headers: { authorization: `Bearer ${E2E_ENV.CRON_SECRET}` }, timeout: 60_000 });
    const { data } = await db().from("jobs").select("status,result,last_error").eq("id", id).single();
    if (data?.status === "dead") throw new Error(`${kind}: ${data.last_error}`);
    if (data?.status === "done") return (data.result ?? {}) as Record<string, unknown>;
    await page.waitForTimeout(2_000);
  }
  throw new Error(`${kind} не закончилось`);
}

/** Какие письма ушли на почту: журнал mail_log пишет только SMTP, на моках письмо видно в логе сайта (шаблон и метка адреса). */
export const ushlo = async (email: string): Promise<string[]> => {
  await new Promise((r) => setTimeout(r, 1_500)); // письма уходят после ответа страницы
  const tag = `h:${emailHmac(E2E_ENV.AUTH_PEPPER, email)!.slice(0, 8)}`;
  const log = await readFile(path.join(process.cwd(), "test-results/osmotr-site.log"), "utf8");
  return [...log.matchAll(/\[mail\] console (\S+) (h:[0-9a-f]{8})/g)].filter((m) => m[2] === tag).map((m) => m[1]!);
};

/** Вошёл в суперадминку по PIN. */
export async function admin(page: Page) {
  await page.goto("/admin");
  await page.locator('input[type="password"], input[name="pin"]').first().fill(E2E_ENV.ADMIN_PIN);
  await page.keyboard.press("Enter");
  await page.waitForLoadState("networkidle");
}

/** Электронная книга по промокоду на 100 %: чек по почте приходит сам только у живых денег и промокода, у демо — по кнопке в «Заказах». */
export async function poPromokodu(page: Page, osm: Osm, token: string) {
  const [c] = await rows<{ id: string }>("промокампания", db().from("promo_campaigns").insert({ kind: "campaign", title: "Б3-2 чек", discount_kind: "pct", discount_value: 100, max_uses: 1, created_by: "e2e" }).select("id"));
  const code = `B32C${crypto.randomUUID().replace(/-/g, "").slice(0, 6).toUpperCase()}`;
  osm.secret(code);
  await must("промокод", db().from("promo_codes").insert({ campaign_id: c!.id, code_hash: promoHash(E2E_ENV.AUTH_PEPPER, code), max_uses: 1 }));
  await page.goto(`/checkout/${token}?plan=digital-2`);
  await openPromo(page);
  await page.locator("#promo-code").fill(code);
  await page.getByTestId("promo-apply").click();
  await expect(page.getByTestId("promo-status")).toBeVisible();
  await page.getByTestId("checkout-pay").click();
  await expect(page).toHaveURL(/paid=1/, { timeout: 60_000 });
}
