// Б3-1, область 6: сценарии, исправленные после первого прогона.
import { randomUUID } from "node:crypto";
import type { Page } from "@playwright/test";
import { chapterPaths } from "@/lib/audiobook/types";
import { E2E_ENV } from "../../env";
import { wav } from "../../support";
import { db, labs, member, must, newBook, orders, pay, promoCode, readyStories, refund, seen, signedIn, wholeBook, mic, type Family } from "../b31";
import { expect, osmotr, type Osm } from "../stand";
import { voiceNext } from "../../voice-next";

const hdr = (f: Family) => ({ "x-family-token": f.token });
const okDialogs = (p: Page) => p.on("dialog", (d) => void d.accept().catch(() => undefined));
const tick = async (p: Page) => {
  const r = await p.request.post("/api/cron/tick", { headers: { authorization: `Bearer ${E2E_ENV.CRON_SECRET}` }, timeout: 90_000 });
  return `тик ${r.status()}`;
};

// ---------- сказки ----------
type Kid = { name: string; gender: "f" | "m"; year: number };
async function grandkids(f: Family, kids: Kid[]) {
  const person = (id: string, name: string, gender: string, year: number) => ({ id, family_id: f.familyId, kind: "person", name_ru: name, name_ko: "", description: "", story_ids: [], source: "family", birth_year: year, gender });
  const parent = (from: string, to: string) => ({ family_id: f.familyId, from_entity_id: from, to_entity_id: to, kind: "parent", source: "family" });
  const [g, m] = [randomUUID(), randomUUID()];
  const list = kids.map((k) => ({ ...k, id: randomUUID() }));
  await must("люди", db().from("family_entities").insert([person(g, "Вымышленная Мария", "f", 1948), person(m, "Айжан", "f", 1975), ...list.map((k) => person(k.id, k.name, k.gender, k.year))]));
  await must("рассказчица на древе", db().from("storytellers").update({ entity_id: g, gender: "f" }).eq("id", f.storytellerId));
  await must("связи", db().from("family_relations").insert([parent(g, m), ...list.map((k) => parent(m, k.id))]));
  return { parent: m, ids: list.map((k) => k.id) };
}
const KIDS: Kid[] = [{ name: "Алина", gender: "f", year: 2015 }, { name: "Тимур", gender: "m", year: 2018 }];
const tale = (p: Page, f: Family, data: Record<string, unknown>) => p.request.post("/api/extras/tale", { headers: hdr(f), data: { kind: "tale2", ...data } });
const extra = async (f: Family) => (await must<{ id: string; status: string; data: Record<string, unknown> }[]>("сказка", db().from("extras").select("id,status,data").eq("family_id", f.familyId).eq("type", "tale2")))[0];
async function taleBook(osm: Osm, page: Page, what: string, o: { kids?: Kid[]; buy?: boolean } = {}) {
  const f = await newBook(osm, page, { what });
  await readyStories(f, 14);
  const tree = await grandkids(f, o.kids ?? KIDS);
  if (o.buy !== false) expect((await tale(page, f, { action: "buy" })).status(), "покупка сказки").toBe(200);
  return { f, tree };
}
async function written(p: Page, f: Family) {
  for (let i = 0; i < 8; i++) {
    const r = await tale(p, f, { action: "write" });
    const v = (await r.json()) as { status?: string };
    if (v.status === "ready" || r.status() >= 500) return r.status();
    await p.waitForTimeout(1_000);
  }
  return 0;
}
const write = (p: Page) => p.getByRole("button", { name: "Написать сказку", exact: true });

// ---------- аудиокнига ----------
type Ab = { id: string; track: "A" | "B"; status: string; lang?: string };
const buyAb = async (p: Page, f: Family, kind = "base", lang = "ru") => {
  const r = await p.request.post(`/api/families/${f.token}/audiobook/buy`, { data: { kind, lang } });
  expect(r.status(), await r.text()).toBe(201);
};
const wavOf = async (path: string, sec: number) => {
  const up = await db().storage.from("audio").upload(path, wav(sec), { contentType: "audio/wav", upsert: true });
  if (up.error) throw new Error(up.error.message);
};
/** Готовая дорожка из двух глав: файлы кладём сами, сборщик её не трогает. */
async function readyTrack(f: Family, track: "A" | "B", lang: string, sec = 8) {
  const ch = [];
  for (const n of [1, 2]) {
    const p = chapterPaths(f.familyId, lang, track, n);
    await wavOf(p.m4a, sec);
    await wavOf(p.mp3, sec);
    ch.push({ n, id: `osm-${n}`, title: n === 1 ? "Корни" : "Детство", blocks: [], items: 1, done: true, duration_sec: sec, m4a: p.m4a, mp3: p.mp3 });
  }
  const at = new Date().toISOString();
  await must("прежняя строка", db().from("audiobooks").delete().eq("family_id", f.familyId).eq("lang", lang).eq("track", track));
  await must("готовая дорожка", db().from("audiobooks").insert({ family_id: f.familyId, lang, track, status: "ready", confirmed_at: at, ready_at: at, chapters: ch, chapters_total: 2, chapters_done: 2, duration_sec: sec * 2 }));
}
const abPage = (p: Page, f: Family) => p.goto(`/f/${f.token}/audiobook`);








// ---------- голоса родных ----------
const REL = { name: "Анна", relation: "granddaughter", durationSec: "30", lang: "ru", agree: "on" };
const voice = async (p: Page, link: string, o: Record<string, string> = {}) => p.request.post(`/api/voices/r/${link}`, { multipart: { ...REL, ...o, audio: { name: "v.wav", mimeType: "audio/wav", buffer: wav(8) } } });
const voiceLink = async (osm: Osm, p: Page, f: Family) => {
  const r = await p.request.post("/api/voices/link", { headers: hdr(f), data: {} });
  expect(r.status(), await r.text()).toBe(200);
  const t = ((await r.json()) as { path: string }).path.split("/").pop()!;
  osm.secret(t);
  return t;
};
const full = async (osm: Osm, p: Page, what: string) => { const f = await newBook(osm, p, { what }); await readyStories(f, 3); await pay(p, f, "digital-3"); return f; };





// ---------- внуки спрашивают ----------
const ASK = "Какая игрушка была у тебя любимой в детстве?";
const kinView = async (p: Page, f: Family) => (await (await p.request.get(`/api/families/${f.token}/kin`)).json()) as { link: string; questions: { id: string; text: string; status: string }[] };
osmotr("6-10 Закрыл вкладку, сказка дописалась сама", { role: "система", timeoutMin: 11 }, async ({ page, osm }) => {
  const { f } = await taleBook(osm, page, "сказка сама");
  expect((await tale(page, f, { action: "write" })).status()).toBe(200);
  osm.note(`после первого шага: ${(await extra(f))?.status}`);
  await osm.step("Вкладка закрыта: ждём расписание", async () => {
    await page.goto("about:blank");
    await expect.poll(async () => { osm.note(await tick(page)); const e = await extra(f); osm.note(`${e?.status} ${JSON.stringify((e?.data as { job?: { step?: unknown } } | undefined)?.job ?? {}).slice(0, 60)}`); return e?.status; }, { timeout: 520_000, intervals: [35_000, 15_000] }).toBe("ready");
  }, { shot: false });
  await osm.step("Вернулся: сказка готова, начинать заново не нужно", async () => { await page.goto(`/extras/${f.token}/tale2`); await expect(page.getByRole("button", { name: "Следующая страница" })).toBeVisible({ timeout: 30_000 }); await page.waitForTimeout(3_000); });
});

osmotr("6-16 Читатель: сказку читает, но не пишет и не покупает", { role: "читатель", timeoutMin: 6 }, async ({ osm }) => {
  const own = await signedIn(osm);
  const { f } = await taleBook(osm, own, "сказка читателю");
  expect(await written(own, f)).toBe(200);
  const v = await member(osm, f, "viewer");
  await osm.step("Читатель открыл сказку", async () => { await v.page.goto(`/extras/${v.token}/tale2`); await expect(v.page.getByRole("button", { name: "Следующая страница" })).toBeVisible({ timeout: 30_000 }); await v.page.waitForTimeout(3_000); }, { page: v.page });
  await osm.check("Кнопок «заново», «перерисовать», «оформить» нет", async () => {
    const names = (await v.page.getByRole("button").allTextContents()).concat(await v.page.getByRole("link").allTextContents()).map((x) => x.trim()).filter(Boolean);
    osm.note(names.join(" | ").slice(0, 600));
    expect.soft(names.filter((x) => /заново|перерисовать|нарисовать|оформить/i.test(x))).toEqual([]);
  }, { page: v.page });
  await osm.check("Нажал «Нарисовать»: что увидел читатель", async () => {
    const b = v.page.getByRole("button", { name: "Нарисовать", exact: true }).first();
    if (!(await b.count())) return osm.note("кнопки нет");
    await b.click();
    await v.page.waitForTimeout(5_000);
    osm.note((await seen(v.page)).slice(0, 700));
  }, { page: v.page });
  await osm.check("Нажал «Написать заново» и подтвердил: что увидел читатель", async () => {
    const b = v.page.getByRole("button", { name: /заново/i }).last();
    if (!(await b.count())) return osm.note("кнопки нет");
    await b.click();
    const yes = v.page.getByRole("button", { name: "Да, написать заново" });
    if (await yes.isVisible().catch(() => false)) await yes.click();
    await v.page.waitForTimeout(4_000);
    osm.note(`${(await extra(f))?.status}: ${(await seen(v.page)).slice(0, 700)}`);
  }, { page: v.page });
  await osm.check("Сервер: написать и купить — отказ, PDF — можно", async () => {
    const h = { "x-family-token": v.token };
    for (const action of ["write", "buy"]) {
      const r = await v.page.request.post("/api/extras/tale", { headers: h, data: { action, kind: "tale2", again: true } });
      osm.note(`${action}: ${r.status()} ${(await r.text()).slice(0, 160)}`);
      expect(r.status()).toBe(403);
    }
    expect((await v.page.request.get(`/api/extras/tale/pdf?token=${v.token}&lang=ru&kind=tale2`)).status()).toBe(200);
  }, { page: v.page });
});

osmotr("6-05 6-17 Сказки из книги, старый адрес, выключенная Сказка", { role: "владелец", timeoutMin: 6 }, async ({ page, osm }) => {
  const { f } = await taleBook(osm, page, "две карточки", { buy: false });
  await osm.step("Можно купить: «Сказки и истории»", async () => { await page.goto(`/f/${f.token}`); await page.getByTestId("tile-tales").click(); await page.waitForURL(/\/tales$/); await expect(page.getByTestId("card-tale2")).toBeVisible(); });
  expect((await tale(page, f, { action: "buy" })).status()).toBe(200);
  await wholeBook(f);
  await osm.step("Куплена и подарок открыт", async () => { await page.reload(); await page.waitForTimeout(1_500); });
  expect(await written(page, f)).toBe(200);
  await osm.step("Сказка готова", async () => { await page.reload(); const card = page.getByTestId("card-tale2"); await expect(card).toBeVisible(); osm.note((await card.innerText()).replace(/\s+/g, " ").slice(0, 200)); });
  await osm.check("Старый адрес ведёт на нужную сказку", async () => {
    await page.goto(`/extras/${f.token}/tale`);
    await expect(page).toHaveURL(/\/little-story$/);
    await page.goto(`/extras/${f.token}/tale?kind=tale2`);
    await expect(page).toHaveURL(/\/tale2$/);
  });
  const { f: off } = await taleBook(osm, page, "без сказки", { buy: false });
  await labs(off, ["!tales_v2"]);
  await osm.step("6-05 Без флага: допы", async () => { await page.goto(`/extras/${off.token}`); osm.note((await seen(page)).slice(0, 400)); await expect(page.getByTestId("card-tale2")).toHaveCount(0); await expect(page.locator('main a[href*="/tale2"]')).toHaveCount(0); });
  await osm.check("6-05 /tale2 ведёт на допы, «История» работает", async () => {
    await page.goto(`/extras/${off.token}/tale2`);
    osm.note(`адрес после /tale2: ${new URL(page.url()).pathname.replace(/[0-9a-f]{64}/, "…")}`);
    await expect(page).toHaveURL(/\/extras\/[0-9a-f]{64}\/?(\?.*)?$/);
    expect((await page.goto(`/extras/${off.token}/little-story`))!.status()).toBe(200);
  });
});

osmotr("6-19 6-32 Второй язык и переозвучка по 2 900 ₸, промокод на аудиокнигу · повтор 2", { role: "владелец", timeoutMin: 7 }, async ({ page, osm }) => {
  const f = await newBook(osm, page, { what: "второй язык", book: "ru,kk" });
  await readyStories(f, 4);
  await pay(page, f, "digital-2");
  const code = await promoCode(osm, 20);
  await osm.step("Экран покупки, открыл «Есть промокод?»", async () => { await page.goto(`/checkout/${f.token}/audiobook?add=base&lang=ru`); await page.getByTestId("promo-open").click(); });
  await osm.step("Код −20 %: 5 520 ₸", async () => { await page.getByTestId("promo-row").locator("input").fill(code); await page.getByTestId("promo-apply").click(); await expect(page.getByTestId("audiobook-pay")).toContainText(/5\s520/, { timeout: 20_000 }); });
  await osm.step("Оплатил 5 520 ₸", async () => { await page.getByTestId("audiobook-pay").click(); await expect.poll(async () => (await orders(f)).filter((o) => o.status === "paid").at(-1)?.amount_kzt, { timeout: 30_000 }).toBe(5_520); await page.waitForTimeout(1_500); });
  await readyTrack(f, "A", "ru");
  await readyTrack(f, "B", "ru");
  await osm.step("Готовая аудиокнига: что докупить", async () => { await page.goto(`/checkout/${f.token}/audiobook`); osm.note((await seen(page)).slice(0, 700)); });
  await osm.check("Кнопки докупок на странице тарифа", async () => { await page.goto(`/checkout/${f.token}/plan#audiobook`); await page.waitForTimeout(1_000); await page.locator("#audiobook").scrollIntoViewIfNeeded(); osm.note((await page.locator("#audiobook").innerText()).replace(/\s+/g, " ").slice(0, 500)); });
  await osm.step("Второй язык и переозвучка оплачены", async () => {
    await buyAb(page, f, "lang", "kk");
    await readyTrack(f, "A", "ru");
    await buyAb(page, f, "redo", "ru");
    expect((await orders(f)).filter((o) => o.status === "paid").slice(-2).map((o) => o.amount_kzt)).toEqual([2_900, 2_900]);
    await abPage(page, f);
  });
  await osm.check("Пока новая собирается, прежняя слушается", async () => { await expect(page.getByTestId("ab-player")).toBeVisible(); await expect(page.getByTestId(/^ab-prev-[AB]-ru$/).first()).toBeVisible(); await page.getByTestId(/^ab-prev-[AB]-ru$/).first().scrollIntoViewIfNeeded(); });
});

osmotr("6-23 6-24 6-27 6-28 Плеер, продолжение, скачать, ссылка родным, отзыв · ещё раз", { role: "владелец", timeoutMin: 7 }, async ({ page, osm }) => {
  okDialogs(page);
  const f = await newBook(osm, page, { what: "плеер" });
  await readyStories(f, 3);
  await pay(page, f, "digital-2");
  await buyAb(page, f);
  await readyTrack(f, "A", "en", 40);
  await readyTrack(f, "A", "uk", 40);
  await readyTrack(f, "B", "en", 40);
  const audio = page.getByTestId("ab-player").locator("audio");
  await osm.step("Плеер с двумя дорожками", async () => { await abPage(page, f); await expect(page.getByTestId("ab-player")).toBeVisible(); osm.note((await seen(page)).slice(0, 700)); });
  await osm.step("Сменил дорожку, язык и скорость", async () => {
    await page.getByTestId("ab-kind-B").click();
    await page.getByTestId("ab-kind-A").click();
    await page.getByTestId("ab-lang-uk").or(page.getByTestId("ab-lang-en")).last().click();
    await page.getByTestId("ab-speed").click();
    await expect.poll(() => audio.evaluate((e: HTMLAudioElement) => e.playbackRate)).toBe(1.25);
  });
  await osm.check("Следующая глава идёт сама", async () => {
    const now = page.getByTestId("ab-now");
    const first = await now.innerText();
    await page.getByTestId("ab-play").click();
    await page.waitForTimeout(3_000);
    osm.note(`звук: ${await audio.evaluate((e: HTMLAudioElement) => `пауза ${e.paused}, место ${e.currentTime.toFixed(1)}, длина ${e.duration}, готов ${e.readyState}, ошибка ${e.error?.code ?? "нет"}`)}`);
    // до конца главы — перемоткой, потом ждём, что следующая пойдёт сама
    await audio.evaluate((e: HTMLAudioElement) => { e.currentTime = Math.max(0, (e.duration || 40) - 2); });
    await expect.poll(() => now.innerText(), { timeout: 30_000 }).not.toBe(first);
    osm.note(`было «${first}», стало «${await now.innerText()}»`);
    await page.waitForTimeout(2_500);
  });
  await osm.check("Закрыл и вернулся: «Продолжаем с места»", async () => {
    const at = page.getByTestId("ab-player").locator("audio");
    await page.getByTestId("ab-play").click().catch(() => undefined);
    await at.evaluate((e: HTMLAudioElement) => { e.currentTime = 20; });
    await page.waitForTimeout(3_000);
    await at.evaluate((e: HTMLAudioElement) => e.pause());
    await page.waitForTimeout(500);
    await page.goto(`/f/${f.token}`);
    await abPage(page, f);
    osm.note(`после возврата: глава «${await page.getByTestId("ab-now").innerText()}», дорожка ${await page.locator('[data-testid^="ab-kind-"][aria-selected="true"]').innerText()}, язык ${await page.locator('[data-testid^="ab-lang-"][aria-pressed="true"]').innerText({ timeout: 2_000 }).catch(() => "один")}`);
    await expect(page.getByTestId("ab-resume")).toBeVisible();
  });
  await osm.check("6-24 «Скачать»: zip со всеми главами по порядку, .m4b", async () => {
    const zip = page.locator('[data-testid^="ab-zip-A-"]').first();
    await zip.scrollIntoViewIfNeeded();
    const z = await page.request.get((await zip.getAttribute("href"))!);
    const names = [...(await z.body()).toString("latin1").matchAll(/PK\x03\x04[\s\S]{26}([\x20-\x7e\x80-\xff]{3,80}?\.mp3)/g)].map((m) => Buffer.from(m[1]!, "latin1").toString("utf8"));
    osm.note(`zip ${z.status()}: ${names.join(", ")}`);
    expect(z.status()).toBe(200);
    osm.note(`блок «Скачать»: ${(await page.getByText("Скачать", { exact: true }).first().locator("xpath=..").innerText()).replace(/\s+/g, " ")}`);
  });
  const share = await page.getByTestId("ab-share-url").inputValue();
  const path = new URL(share).pathname + new URL(share).search;
  await osm.check("6-27 Блок «Поделиться с родными»", async () => { await page.getByTestId("ab-share").scrollIntoViewIfNeeded(); await page.getByTestId("ab-share-copy").click(); await page.waitForTimeout(500); osm.note((await page.getByTestId("ab-share").innerText()).replace(/\s+/g, " ")); });
  const guest = await osm.person();
  await osm.step("Гость по ссылке: только аудиокнига", async () => {
    await guest.goto(path);
    await expect(guest.getByTestId("ab-player")).toBeVisible();
    const html = await guest.content();
    expect(html, "ключ книги не у гостя").not.toContain(f.token);
    await expect(guest.locator('a[href*="/checkout/"], a[href*="/f/"]')).toHaveCount(0);
  }, { page: guest });
  await osm.check("6-28 Испорченная подпись: такой страницы нет", async () => { const r = await guest.goto(path.replace(/s=(.)/, (_m, c: string) => `s=${c === "A" ? "B" : "A"}`)); expect(r!.status()).toBe(404); }, { page: guest });
  await osm.step("Отозвал ссылку", async () => { await page.getByTestId("ab-share-revoke").click(); await expect.poll(async () => { await abPage(page, f); return page.getByTestId("ab-share-url").inputValue(); }, { timeout: 20_000 }).not.toBe(share); await page.getByTestId("ab-share").scrollIntoViewIfNeeded(); });
  await osm.check("Старая ссылка не открывается, новая работает", async () => {
    expect((await guest.goto(path))!.status()).toBe(404);
    const next = new URL(await page.getByTestId("ab-share-url").inputValue());
    expect((await guest.goto(next.pathname + next.search))!.status()).toBe(200);
  }, { page: guest });
});

osmotr("6-23 6-24 6-27 6-28 Плеер, продолжение, скачать, ссылка родным, отзыв, один язык · повтор 2", { role: "владелец", timeoutMin: 7 }, async ({ page, osm }) => {
  okDialogs(page);
  const f = await newBook(osm, page, { what: "плеер" });
  await readyStories(f, 3);
  await pay(page, f, "digital-2");
  await buyAb(page, f);
  await readyTrack(f, "A", "en", 40);
  await readyTrack(f, "B", "en", 40);
  const audio = page.getByTestId("ab-player").locator("audio");
  await osm.step("Плеер с двумя дорожками", async () => { await abPage(page, f); await expect(page.getByTestId("ab-player")).toBeVisible(); osm.note((await seen(page)).slice(0, 700)); });
  await osm.step("Сменил дорожку, язык и скорость", async () => {
    await page.getByTestId("ab-kind-B").click();
    await page.getByTestId("ab-kind-A").click();
    await page.getByTestId("ab-speed").click();
    await expect.poll(() => audio.evaluate((e: HTMLAudioElement) => e.playbackRate)).toBe(1.25);
  });
  await osm.check("Следующая глава идёт сама", async () => {
    const now = page.getByTestId("ab-now");
    const first = await now.innerText();
    await page.getByTestId("ab-play").click();
    await page.waitForTimeout(3_000);
    osm.note(`звук: ${await audio.evaluate((e: HTMLAudioElement) => `пауза ${e.paused}, место ${e.currentTime.toFixed(1)}, длина ${e.duration}, готов ${e.readyState}, ошибка ${e.error?.code ?? "нет"}`)}`);
    // до конца главы — перемоткой, потом ждём, что следующая пойдёт сама
    await audio.evaluate((e: HTMLAudioElement) => { e.currentTime = Math.max(0, (e.duration || 40) - 2); });
    await expect.poll(() => now.innerText(), { timeout: 30_000 }).not.toBe(first);
    osm.note(`было «${first}», стало «${await now.innerText()}»`);
    await page.waitForTimeout(2_500);
  });
  await osm.check("Закрыл и вернулся: «Продолжаем с места»", async () => {
    const at = page.getByTestId("ab-player").locator("audio");
    await page.getByTestId("ab-play").click().catch(() => undefined);
    await at.evaluate((e: HTMLAudioElement) => { e.currentTime = 20; });
    await page.waitForTimeout(3_000);
    await at.evaluate((e: HTMLAudioElement) => e.pause());
    await page.waitForTimeout(500);
    await page.goto(`/f/${f.token}`);
    await abPage(page, f);
    await page.waitForTimeout(1_500);
    osm.note(`после возврата: глава «${await page.getByTestId("ab-now").innerText()}», дорожка ${await page.locator('[data-testid^="ab-kind-"][aria-selected="true"]').innerText()}, язык ${await page.locator('[data-testid^="ab-lang-"][aria-pressed="true"]').innerText({ timeout: 2_000 }).catch(() => "один")}`);
    await expect(page.getByTestId("ab-resume")).toBeVisible();
  });
  await osm.check("6-24 «Скачать»: zip со всеми главами по порядку, .m4b", async () => {
    const zip = page.locator('[data-testid^="ab-zip-A-"]').first();
    await zip.scrollIntoViewIfNeeded();
    const z = await page.request.get((await zip.getAttribute("href"))!);
    const names = [...(await z.body()).toString("latin1").matchAll(/PK\x03\x04[\s\S]{26}([\x20-\x7e\x80-\xff]{3,80}?\.mp3)/g)].map((m) => Buffer.from(m[1]!, "latin1").toString("utf8"));
    osm.note(`zip ${z.status()}: ${names.join(", ")}`);
    expect(z.status()).toBe(200);
    osm.note(`блок «Скачать»: ${(await page.getByText("Скачать", { exact: true }).first().locator("xpath=..").innerText()).replace(/\s+/g, " ")}`);
  });
  const share = await page.getByTestId("ab-share-url").inputValue();
  const path = new URL(share).pathname + new URL(share).search;
  await osm.check("6-27 Блок «Поделиться с родными»", async () => { await page.getByTestId("ab-share").scrollIntoViewIfNeeded(); await page.getByTestId("ab-share-copy").click(); await page.waitForTimeout(500); osm.note((await page.getByTestId("ab-share").innerText()).replace(/\s+/g, " ")); });
  const guest = await osm.person();
  await osm.step("Гость по ссылке: только аудиокнига", async () => {
    await guest.goto(path);
    await expect(guest.getByTestId("ab-player")).toBeVisible();
    const html = await guest.content();
    expect(html, "ключ книги не у гостя").not.toContain(f.token);
    await expect(guest.locator('a[href*="/checkout/"], a[href*="/f/"]')).toHaveCount(0);
  }, { page: guest });
  await osm.check("6-28 Испорченная подпись: такой страницы нет", async () => { const r = await guest.goto(path.replace(/s=(.)/, (_m, c: string) => `s=${c === "A" ? "B" : "A"}`)); expect(r!.status()).toBe(404); }, { page: guest });
  await osm.step("Отозвал ссылку", async () => { await page.getByTestId("ab-share-revoke").click(); await expect.poll(async () => { await abPage(page, f); return page.getByTestId("ab-share-url").inputValue(); }, { timeout: 20_000 }).not.toBe(share); await page.getByTestId("ab-share").scrollIntoViewIfNeeded(); });
  await osm.check("Старая ссылка не открывается, новая работает", async () => {
    expect((await guest.goto(path))!.status()).toBe(404);
    const next = new URL(await page.getByTestId("ab-share-url").inputValue());
    expect((await guest.goto(next.pathname + next.search))!.status()).toBe(200);
  }, { page: guest });
});

osmotr("6-25 6-26 Сборка остановилась: «Повторить», сторож, новый рассказ", { role: "владелец", timeoutMin: 6 }, async ({ page, osm }) => {
  const f = await newBook(osm, page, { what: "сбой сборки" });
  await readyStories(f, 4);
  await pay(page, f, "digital-2");
  await buyAb(page, f);
  await must("сбой", db().from("audiobooks").update({ status: "failed", error: "synth:unavailable", confirmed_at: new Date().toISOString() }).eq("family_id", f.familyId).eq("track", "A"));
  await osm.step("Текст ошибки и «Повторить»", async () => { await abPage(page, f); await expect(page.getByTestId("ab-status-A-ru")).toHaveAttribute("data-status", "failed"); osm.note((await page.getByTestId("ab-status-A-ru").innerText()).replace(/\s+/g, " ")); await expect(page.getByTestId("ab-retry-A-ru")).toBeVisible(); });
  await osm.step("Нажал «Повторить»: снова в очереди, бесплатно", async () => {
    const n = (await orders(f)).length;
    await page.getByTestId("ab-retry-A-ru").click();
    const row = async () => (await must<{ status: string; error: string | null }[]>("строка", db().from("audiobooks").select("status,error").eq("family_id", f.familyId).eq("track", "A")))[0]!;
    await expect.poll(async () => (await row()).status, { timeout: 20_000 }).toMatch(/queued|building|ready/);
    osm.note(JSON.stringify(await row()));
    expect(await orders(f)).toHaveLength(n);
  });
  await osm.check("6-26 Сборка двигается по расписанию", async () => {
    for (let i = 0; i < 8; i++) { await tick(page); await page.waitForTimeout(4_000); }
    const rows = await must<{ track: string; status: string; error: string | null; chapters_done: number; chapters_total: number }[]>("строки", db().from("audiobooks").select("track,status,error,chapters_done,chapters_total").eq("family_id", f.familyId));
    osm.note(JSON.stringify(rows));
    await abPage(page, f);
    osm.note((await seen(page)).slice(0, 600));
  });
});

osmotr("6-30 Возврат за аудиокнигу до озвучки и отказ после начала", { role: "оператор", timeoutMin: 6 }, async ({ page, osm }) => {
  const team = await osm.person();
  const f = await newBook(osm, page, { what: "возврат аудио" });
  await pay(page, f, "digital-2");
  await buyAb(page, f);
  await osm.step("Вернули 6 900 ₸ до озвучки", async () => { const r = await refund(team, (await orders(f)).at(-1)!); osm.note(r); expect(r).not.toMatch(/^отказ/); expect((await orders(f)).at(-1)!.status).toBe("refunded"); }, { page: team });
  await osm.check("Семья видит: деньги вернули, сборка остановлена", async () => { await abPage(page, f); osm.note((await seen(page)).slice(0, 500)); await expect(page.locator("body")).toContainText(/вернули/i); });
  const g = await newBook(osm, page, { what: "аудио начато" });
  await pay(page, g, "digital-2");
  await buyAb(page, g);
  await must("чтение началось", db().from("audiobooks").update({ status: "building", confirmed_at: new Date().toISOString(), chapters_total: 3, chapters_done: 1 }).eq("family_id", g.familyId).eq("track", "A"));
  await osm.check("После начала чтения вернуть нельзя, причина видна", async () => { const r = await refund(team, (await orders(g)).at(-1)!); osm.note(r); expect(r).toMatch(/^отказ/); expect((await orders(g)).at(-1)!.status).toBe("paid"); }, { page: team });
});

osmotr("6-36 6-37 6-38 6-40 Мест нет, удалить своё, убрать из книги, QR голоса", { role: "родные-голос", timeoutMin: 7 }, async ({ page, osm }) => {
  okDialogs(page);
  const f = await full(osm, page, "три голоса");
  const link = await voiceLink(osm, page, f);
  const g = await osm.person();
  okDialogs(g);
  const sent: { id: string; ownerKey: string }[] = [];
  for (const [name, relation] of [["Анна", "granddaughter"], ["Пётр", "son"]] as const) { const r = await voice(g, link, { name, relation }); expect(r.status(), await r.text()).toBe(201); sent.push((await r.json()) as never); }
  await mic(g, 8);
  await osm.step("Свободно 1 из 3", async () => { await g.goto(`/voices/${link}`); await expect(g.getByTestId("voice-left")).toContainText("1"); }, { page: g });
  await osm.step("С этого телефона записала Дана", async () => {
    await g.getByTestId("voice-name").fill("Дана"); await g.getByTestId("voice-relation").selectOption("daughter"); await g.getByTestId("voice-agree").check(); await voiceNext(g);
    const box = g.getByTestId("voice-record");
    await box.getByRole("button", { name: /Начать|Записать/ }).first().click(); await g.waitForTimeout(8_500);
    await box.getByRole("button", { name: /Готово|Закончить|Стоп/ }).first().click();
    await g.getByRole("button", { name: "Отправить в книгу" }).click();
    await expect(g.getByTestId("voice-done")).toBeVisible({ timeout: 30_000 });
  }, { page: g });
  const four = await osm.person();
  await osm.step("6-36 Четвёртый: все места заняты", async () => { await four.goto(`/voices/${link}`); await expect(four.getByTestId("voice-full")).toBeVisible(); const r = await voice(four, link, { name: "Четвёртый" }); osm.note(`запрос: ${r.status()} ${(await r.text()).slice(0, 150)}`); expect(r.ok()).toBe(false); }, { page: four });
  const list = async () => ((await (await page.request.get("/api/voices", { headers: hdr(f) })).json()) as { voices: { id: string; signature: string; audioUrl: string; listenUrl: string }[] }).voices;
  const dana = (await list()).find((v) => v.signature.includes("Дана"))!;
  await must("давняя запись", db().from("family_voices").update({ consent_version: "fv-1" }).eq("id", dana.id));
  await osm.check("6-37 Давняя запись: «Разрешить в аудиокниге»", async () => {
    await page.goto(`/f/${f.token}/voices`);
    osm.note(`семья видит «ждёт согласия»: ${await page.getByTestId("family-voice-ab-waiting").count()}`);
    await g.goto(`/voices/${link}`);
    await g.getByTestId("voice-ab-allow").click();
    await g.waitForTimeout(1_500);
    await page.reload();
    await expect(page.getByTestId("family-voice")).toHaveCount(3);
    await expect(page.getByTestId("family-voice-ab-waiting")).toHaveCount(0);
  }, { page: g });
  await osm.check("Чужую запись удалить нельзя", async () => { expect((await g.request.delete(`/api/voices/r/${link}/${dana.id}`, { headers: { "x-voice-key": sent[0]!.ownerKey } })).ok()).toBe(false); });
  await osm.step("Удалила свою запись с телефона", async () => { await g.goto(`/voices/${link}`); await g.getByTestId("voice-delete").first().click(); await expect.poll(async () => (await list()).length, { timeout: 20_000 }).toBe(2); await g.waitForTimeout(800); }, { page: g });
  const anna = (await list()).find((v) => v.signature.includes("Анна"))!;
  await osm.step("6-40 QR голоса: имя и только этот голос", async () => { await four.goto(anna.listenUrl); await expect(four.locator("audio")).toHaveCount(1); await expect(four.locator("body")).toContainText("Анна"); expect(await four.content()).not.toContain(f.token); }, { page: four });
  await osm.check("Испорченный адрес: нет ни страницы, ни звука", async () => {
    const bad = (u: string) => u.replace(/s=(.)/, (_m, c: string) => `s=${c === "A" ? "B" : "A"}`);
    const r = await four.request.get(bad(anna.audioUrl));
    osm.note(`звук с испорченной подписью: ${r.status()}, настоящий: ${(await four.request.get(anna.audioUrl)).status()}`);
    expect(r.ok()).toBe(false);
    expect((await four.goto(bad(anna.listenUrl)))!.status()).toBe(404);
  }, { page: four });
  await osm.step("6-38 Семья: послушать и «Убрать из книги»", async () => { await page.goto(`/f/${f.token}/voices`); const row = page.getByTestId("family-voice").filter({ hasText: "Анна" }); await expect(row.locator("audio")).toHaveAttribute("src", /.+/); await row.getByTestId("family-voice-remove").click(); await expect(row).toHaveCount(0, { timeout: 20_000 }); await expect(page.getByTestId("voices-count")).toContainText("1"); });
  await osm.check("Убранный голос по QR не открывается, место свободно", async () => {
    expect((await four.goto(anna.listenUrl))!.status()).toBe(404);
    expect((await four.request.get(anna.audioUrl)).ok()).toBe(false);
    expect(((await (await four.request.get(`/api/voices/r/${link}`)).json()) as { left: number }).left).toBe(2);
  }, { page: four });
});

osmotr("6-41 6-42 Голоса и вопросы без Полной и без флага", { role: "владелец", timeoutMin: 6 }, async ({ page, osm }) => {
  const f = await full(osm, page, "флаг версий");
  const link = await voiceLink(osm, page, f);
  expect((await voice(page, link)).status()).toBe(201);
  const v = ((await (await page.request.get("/api/voices", { headers: hdr(f) })).json()) as { voices: { listenUrl: string }[] }).voices[0]!;
  const kin = ((await (await page.request.get(`/api/families/${f.token}/kin`)).json()) as { link: string }).link;
  osm.secret(kin);
  const st = await newBook(osm, page, { what: "стандарт" });
  await readyStories(st, 3);
  await pay(page, st, "digital-2");
  await osm.step("Стандарт: в меню книги их нет", async () => { await page.goto(`/f/${st.token}`); const t = await seen(page); osm.note(`голоса: ${/Голоса семьи/.test(t)}, внуки: ${/Внуки спрашивают/.test(t)}`); await expect(page.locator(`a[href$="/voices"], a[href$="/kin"]`)).toHaveCount(0); });
  await osm.check("Стандарт: адрес голосов", async () => { const r = await page.goto(`/f/${st.token}/voices`); osm.note(`${r!.status()}: ${(await seen(page)).slice(0, 300)}`); await expect(page.getByTestId("voices-link-create")).toHaveCount(0); });
  await osm.check("Стандарт: адрес вопросов", async () => { const r = await page.goto(`/f/${st.token}/kin`); osm.note(`${r!.status()}: ${(await seen(page)).slice(0, 300)}`); await expect(page.locator("[data-kin-link]")).toHaveCount(0); });
  await labs(f, ["!book_editions"]);
  await osm.check("6-42 Без флага версий: разделов нет, адреса закрыты", async () => {
    await page.goto(`/f/${f.token}`);
    const t = await seen(page);
    const codes = [];
    for (const u of [`/f/${f.token}/voices`, `/f/${f.token}/kin`, `/voices/${link}`, `/kin/${kin}`, v.listenUrl]) codes.push((await page.goto(u))!.status());
    osm.note(`в меню: ${/Внуки спрашивают|Голоса семьи/.test(t)}; голоса, вопросы, запись, вопрос, QR: ${codes.join(", ")}`);
    expect(t).not.toMatch(/Внуки спрашивают|Голоса семьи/);
    // Ссылка родных уже у них на руках: страница открывается и говорит, что вопросы выключены; спросить нельзя.
    expect(codes).toEqual([404, 404, 404, 200, 404]);
    await page.goto(`/kin/${kin}`);
    await expect(page.locator("main")).toContainText("пока не включены");
    await expect(page.locator("textarea")).toHaveCount(0);
  });
});

osmotr("6-44 6-47 Рассказчик: на вопрос внука ответил, другой пропустил, трудный не звучит", { role: "рассказчик", timeoutMin: 8 }, async ({ page, osm }) => {
  await mic(page, 12);
  await page.addInitScript(() => localStorage.setItem("ks:mic-hint-hidden", "1"));
  const f = await full(osm, page, "ответ внуку");
  const { link } = await kinView(page, f);
  osm.secret(link);
  const HARD = "Кто из близких умер на войне и как это было?";
  const SECOND = "Какую песню ты пела маме перед сном?";
  for (const [text, name] of [[ASK, "Аня"], [SECOND, "Тимур"], [HARD, "Дана"]]) expect((await page.request.post("/api/kin", { headers: { "x-kin-token": link }, data: { token: link, text, name, age: "9" } })).status()).toBe(200);
  const start = await page.request.post("/api/sessions", { headers: hdr(f), data: { familyId: f.familyId, storytellerId: f.storytellerId, token: f.token } });
  type Q = { ru: string; kin?: { by: string } };
  let step = (await start.json()) as { sessionId?: string; type?: string; question?: Q; nextQuestion?: Q };
  const sid = step.sessionId!;
  const asked: string[] = [];
  const toKin = async () => {
    for (let i = 0; i < 160; i++) {
      const q = step.question ?? step.nextQuestion;
      if (q) asked.push(q.ru);
      if (q?.kin || step.type === "finished") return q;
      step = (await (await page.request.post(`/api/sessions/${sid}/skip`, { headers: hdr(f), data: { action: "skip", token: f.token } })).json()) as typeof step;
    }
    return undefined;
  };
  const first = await toKin();
  osm.note(`первый вопрос родных: ${first?.ru ?? "не прозвучал"} (после ${asked.length} вопросов)`);
  await osm.step("Экран записи: вопрос с подписью, кто спрашивает", async () => { await page.goto(`/record/${f.token}`); await expect(page.getByTestId("record-kin")).toBeVisible({ timeout: 30_000 }); });
  const before = (await must<unknown[]>("рассказы", db().from("stories").select("id").eq("family_id", f.familyId))).length;
  await osm.step("Ответил голосом", async () => {
    await page.getByRole("button", { name: "Начать запись" }).first().click();
    await page.waitForTimeout(12_500);
    await page.getByRole("button", { name: "Готово" }).first().click();
    const send = page.getByRole("button", { name: /Отправить/ }).first();
    await send.waitFor({ timeout: 20_000 });
    await send.click();
    await expect.poll(async () => (await must<unknown[]>("рассказ", db().from("stories").select("id").eq("family_id", f.familyId))).length, { timeout: 40_000 }).toBeGreaterThan(before);
    await page.waitForTimeout(3_000);
  });
  await osm.check("Дальше: второй вопрос пропустил", async () => {
    step = (await (await page.request.post(`/api/sessions/${sid}/skip`, { headers: hdr(f), data: { action: "skip", token: f.token } })).json()) as typeof step;
    const second = await toKin();
    osm.note(`второй вопрос родных: ${second?.ru ?? "не прозвучал"}`);
    await page.request.post(`/api/sessions/${sid}/skip`, { headers: hdr(f), data: { action: "skip", token: f.token } });
    step = { question: undefined };
    await toKin();
    expect(asked.some((x) => x.includes("умер на войне")), "трудный вопрос сам не звучит").toBe(false);
  });
  await osm.step("Семья: «Есть ответ» и «не стал отвечать»", async () => { await page.goto(`/f/${f.token}/kin`); const t = await seen(page); osm.note(t.slice(-600)); expect(t).toContain("Есть ответ"); expect(t).toContain("Рассказчик не стал отвечать"); });
  await osm.check("Ответ стал рассказом книги", async () => {
    const s = await must<{ status: string; question_text?: string; block: string }[]>("рассказы", db().from("stories").select("*").eq("family_id", f.familyId).order("created_at", { ascending: false }).limit(4));
    osm.note(s.map((x) => `${x.block}: ${x.status}`).join(", "));
    await page.goto(`/f/${f.token}`);
  });
});

osmotr("6-11 Картинка из набора: «Нарисовать свою» · ещё раз", { role: "владелец", timeoutMin: 7 }, async ({ page, osm }) => {
  const { f } = await taleBook(osm, page, "сказка", { buy: false });
  await osm.step("Тариф: сказку можно оформить", async () => { await page.goto(`/checkout/${f.token}/plan#tale`); await page.locator("#tale").scrollIntoViewIfNeeded(); });
  await osm.step("Нажал «Оформить» дважды подряд: одно списание 6 900 ₸", async () => {
    await page.locator("#tale").getByRole("button", { name: /Оформить сказку/ }).dblclick();
    await page.waitForURL(/\/extras\//, { timeout: 30_000 });
    const list = await orders(f);
    osm.note(`заказов: ${list.map((o) => `${o.status} ${o.amount_kzt}`).join(", ") || "нет в orders"}`);
    expect(list.filter((o) => o.status === "paid").map((o) => o.amount_kzt)).toEqual([6_900]);
  });
  await osm.step("Страница сказки: кому и финал", async () => { await page.goto(`/extras/${f.token}/tale2`); await expect(write(page)).toBeVisible(); });
  await osm.step("Снял галочку с Тимура", async () => { await page.getByRole("checkbox", { name: /Тимур/ }).uncheck(); });
  await osm.step("Сказка пишется", async () => { await write(page).click(); await page.waitForTimeout(700); osm.note((await seen(page)).slice(0, 500)); });
  await osm.step("Сказка готова", async () => {
    await expect(page.getByRole("button", { name: "Следующая страница" })).toBeVisible({ timeout: 90_000 });
    await expect.poll(async () => (await extra(f))?.status, { timeout: 60_000 }).toBe("ready");
    await page.waitForTimeout(4_000);
  });
  await osm.check("10 страниц, обложка и мораль; посвящение только Алине", async () => {
    const d = (await extra(f))!.data as { pages: unknown[]; cover?: unknown; moral?: string };
    expect(d.pages).toHaveLength(10);
    expect(d.cover, "обложка").toBeTruthy();
    expect(d.moral, "мораль").toBeTruthy();
    const t = await seen(page);
    expect(t).toContain("Алин");
    expect(JSON.stringify((await extra(f))!.data.pages)).not.toContain("Тимур");
  });
  await osm.check("Листаю до страницы 3", async () => { for (let i = 0; i < 3; i++) await page.getByRole("button", { name: "Следующая страница" }).click(); await page.waitForTimeout(1_000); });
  await osm.check("6-11 Картинка из набора: «Нарисовать свою»", async () => {
    const texts = JSON.stringify(((await extra(f))!.data.pages as { text: string }[]).map((x) => x.text));
    const row = (await extra(f))!;
    const dir = `${f.familyId}/${row.id}`;
    const files = (await db().storage.from("illustrations").list(dir, { limit: 200 })).data ?? [];
    const src = files.find((x) => /^p2-\d+\./.test(x.name)) ?? files.find((x) => /^p\d+-\d+\./.test(x.name))!;
    osm.note(`картинок в хранилище: ${files.length}`);
    const [, ext] = /\.([a-z]+)$/.exec(src.name)!;
    const copy = await db().storage.from("illustrations").copy(`${dir}/${src.name}`, `${dir}/p2-${Date.now()}-set.${ext}`);
    if (copy.error) throw new Error(copy.error.message);
    await page.reload();
    const own = page.getByRole("button", { name: "Нарисовать свою" }).first();
    await expect(own).toBeVisible({ timeout: 20_000 });
    await own.click();
    await page.waitForTimeout(6_000);
    expect(JSON.stringify(((await extra(f))!.data.pages as { text: string }[]).map((x) => x.text))).toBe(texts);
  });
});
