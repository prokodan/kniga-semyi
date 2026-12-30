// Б3-1, область 6 «Сказки, аудиокнига, голоса родных, внуки спрашивают». Семьи вымышленные, ИИ — заглушки стенда.
import { randomUUID } from "node:crypto";
import type { Page } from "@playwright/test";
import { chapterPaths } from "@/lib/audiobook/types";
import { E2E_ENV } from "../../env";
import { wav } from "../../support";
import { db, labs, member, must, newBook, orders, pay, readyStories, seen, signedIn, mic, type Family } from "../b31";
import { expect, osmotr, type Osm } from "../stand";
import { expectVoiceLocked, voiceNext } from "../../voice-next";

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
const rewrites = async (f: Family) => (await must<{ rewrites_left: number }[]>("права сказки", db().from("tale_access").select("rewrites_left").eq("family_id", f.familyId).eq("kind", "tale2")))[0]?.rewrites_left;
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

osmotr("6-06 6-07 6-08 6-11 Купил Сказку, снял внука, написал, переписал один раз", { role: "владелец", timeoutMin: 7 }, async ({ page, osm }) => {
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
  await osm.step("Переписать: спрашивает «точно?»", async () => {
    const b = page.getByText(/заново/i).last();
    await b.scrollIntoViewIfNeeded();
    await page.getByRole("button", { name: /заново/i }).last().click();
    osm.note((await seen(page)).slice(-700));
  });
  await osm.step("Подтвердил: сказка переписана, права кончились", async () => {
    await page.getByRole("button", { name: "Да, написать заново" }).click();
    await expect.poll(() => rewrites(f), { timeout: 60_000 }).toBe(0);
    await expect.poll(async () => (await extra(f))?.status, { timeout: 90_000 }).toBe("ready");
    await page.waitForTimeout(3_000);
  });
  await osm.check("Второй раз нельзя: «эта версия окончательная», кнопки нет", async () => {
    await page.reload();
    await expect(page.getByText(/окончательн/i)).toBeVisible({ timeout: 20_000 });
    await expect(page.getByRole("button", { name: /заново/i })).toHaveCount(0);
    expect((await tale(page, f, { action: "write", again: true })).status()).toBe(409);
    await page.getByText(/окончательн/i).scrollIntoViewIfNeeded();
  });
});

osmotr("6-09 Сбой ИИ посреди сказки, «Попробовать ещё раз»", { role: "владелец", timeoutMin: 6 }, async ({ page, osm }) => {
  const { f } = await taleBook(osm, page, "сбой сказки");
  expect((await tale(page, f, { action: "write" })).status()).toBe(200);
  const fail = async () => {
    const row = (await extra(f))!;
    const job = row.data.job as Record<string, unknown> | undefined;
    if (!job) throw new Error(`задания нет, статус ${row.status}`);
    await must("шаг исчерпал попытки", db().from("extras").update({ data: { ...row.data, job: { ...job, tries: 9, runningSince: null } } }).eq("id", row.id));
    const r = await tale(page, f, { action: "write" });
    osm.note(`шаг со сбоем: ${r.status()} ${(await r.text()).slice(0, 200)}`);
  };
  await fail();
  await osm.step("Сказка не получилась: понятно, что делать", async () => { await page.goto(`/extras/${f.token}/tale2`); await expect(page.getByRole("button", { name: /Попробовать ещё раз|Написать сказку/ }).first()).toBeVisible(); osm.note((await seen(page)).slice(0, 700)); });
  await osm.step("Нажал «Попробовать ещё раз»: сказка готова", async () => {
    await page.getByRole("button", { name: /Попробовать ещё раз|Написать сказку/ }).first().click();
    await expect.poll(async () => (await extra(f))?.status, { timeout: 90_000 }).toBe("ready");
    await page.waitForTimeout(3_000);
  });
  await osm.check("Попытка «заново» цела, второй раз не платили", async () => {
    osm.note(`осталось переписываний: ${await rewrites(f)}`);
    expect(await rewrites(f)).toBe(1);
    expect((await orders(f)).filter((o) => o.status === "paid")).toHaveLength(1);
  });
  await osm.check("Сбой при «Написать заново»: прежняя сказка на месте, попытка вернулась", async () => {
    const before = (await extra(f))!.data.title;
    expect((await tale(page, f, { action: "write", again: true })).status()).toBe(200);
    if ((await extra(f))!.status === "writing") await fail();
    const row = (await extra(f))!;
    expect(row.status).toBe("ready");
    expect(row.data.title).toBe(before);
    expect(await rewrites(f)).toBe(1);
    await page.reload();
  });
});

osmotr("6-14 6-15 Внук «Белов Яков»: в сказке Яков, экран и PDF одинаковы", { role: "владелец", timeoutMin: 7 }, async ({ page, osm }) => {
  const kids: Kid[] = [{ name: "Белов Яков", gender: "m", year: 2016 }];
  const { f, tree } = await taleBook(osm, page, "белов яков", { kids });
  expect(await written(page, f), "сказка написана").toBe(200);
  await osm.step("Сказка для Якова", async () => { await page.goto(`/extras/${f.token}/tale2`); await expect(page.getByRole("button", { name: "Следующая страница" })).toBeVisible({ timeout: 30_000 }); await page.waitForTimeout(2_000); osm.note((await seen(page)).slice(0, 600)); });
  await osm.check("Обращение «Яков», не «Белов»", async () => {
    const d = (await extra(f))!.data as { base?: { grandchildren?: string[] }; pages: { text: string }[] };
    osm.note(`обращение: ${d.base?.grandchildren?.join(", ")}`);
    expect(d.base?.grandchildren).toEqual(["Яков"]);
    expect(d.pages.map((p) => p.text).join(" ")).not.toMatch(/Белов(?!а|у|ы)/);
  });
  await must("новая внучка", db().from("family_entities").insert({ id: randomUUID(), family_id: f.familyId, kind: "person", name_ru: "Белова Анна", name_ko: "", description: "", story_ids: [], source: "family", birth_year: 2019, gender: "f" }).select("id").then(async (r) => {
    if (!r.error) await db().from("family_relations").insert({ family_id: f.familyId, from_entity_id: tree.parent, to_entity_id: r.data![0]!.id, kind: "parent", source: "family" });
    return r;
  }));
  await osm.step("В древе прибавилась внучка: посвящение прежнее, предложили переписать", async () => { await page.reload(); await page.waitForTimeout(3_000); const g = page.getByTestId("grandchildren-changed"); await expect(g).toBeVisible(); await g.scrollIntoViewIfNeeded(); });
  await osm.check("PDF: посвящение то же", () => osm.pdf(`/api/extras/tale/pdf?token=${f.token}&lang=ru&kind=tale2`, page));
  const off = await taleBook(osm, page, "белов без флага", { kids });
  await labs(off.f, ["!tale_names"]);
  await osm.step("6-15 Без флага имён: сказка пишется и открывается", async () => {
    expect(await written(page, off.f)).toBe(200);
    await page.goto(`/extras/${off.f.token}/tale2`);
    await expect(page.getByRole("button", { name: "Следующая страница" })).toBeVisible({ timeout: 30_000 });
    osm.note(`обращение: ${((await extra(off.f))!.data.base as { grandchildren?: string[] })?.grandchildren?.join(", ")}`);
  });
});

// ---------- аудиокнига ----------
type Ab = { id: string; track: "A" | "B"; status: string; lang?: string };
const books = async (p: Page, f: Family) => ((await (await p.request.get(`/api/families/${f.token}/audiobook`)).json()) as { audiobooks: Ab[] }).audiobooks;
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

osmotr("6-18 6-20 Аудиокнига: нет, оформил, проверил, начал озвучку", { role: "владелец", timeoutMin: 6 }, async ({ page, osm }) => {
  const f = await newBook(osm, page, { what: "аудиокнига" });
  await readyStories(f, 4);
  await pay(page, f, "digital-2");
  await osm.step("Аудиокниги пока нет", async () => { await abPage(page, f); await expect(page.getByText("Аудиокниги у этой книги пока нет.")).toBeVisible(); });
  await osm.step("Экран покупки: 6 900 ₸", async () => { await page.getByTestId("ab-buy").click(); await page.waitForURL(/\/checkout\/.*audiobook|#audiobook/); osm.note(`адрес: ${new URL(page.url()).pathname.replace(/[0-9a-f]{64}/, "…")}`); await expect(page.locator("body")).toContainText(/6\s900/); });
  await osm.step("Оплатил", async () => {
    if (!(await page.getByTestId("audiobook-pay").isVisible().catch(() => false))) await page.goto(`/checkout/${f.token}/audiobook`);
    await page.getByTestId("audiobook-pay").click();
    await expect.poll(async () => (await orders(f)).filter((o) => o.status === "paid" && o.amount_kzt === 6_900).length, { timeout: 30_000 }).toBe(1);
    await page.waitForTimeout(2_000);
  });
  await osm.step("Обе дорожки на экране", async () => { await abPage(page, f); await expect(page.getByTestId("ab-status-A-ru")).toHaveAttribute("data-status", "awaiting_confirm"); expect((await books(page, f)).map((x) => x.track).sort()).toEqual(["A", "B"]); });
  await osm.step("«Проверьте перед озвучкой»: кнопка просит отметить", async () => { await page.getByTestId("ab-confirm-link").click(); await expect(page.getByTestId("ab-confirm-go")).toBeVisible(); await expect(page.locator("body")).toContainText("Отметьте все пункты выше"); });
  await osm.check("«Прослушать имена» отвечает", async () => { await page.getByTestId("ab-names-listen").click(); await expect(page.getByTestId("ab-names-note")).not.toBeEmpty({ timeout: 60_000 }); osm.note(await page.getByTestId("ab-names-note").innerText()); });
  await osm.step("Отметил пункты и начал озвучку", async () => {
    for (const b of await page.getByTestId("ab-checklist").locator("input").all()) await b.check(); // пустые пункты без галочки (#1981)
    await osm.check("Все пункты отмечены", async () => { await expect(page.getByTestId("ab-confirm-go")).toBeEnabled(); });
    await page.getByTestId("ab-confirm-go").click();
    await page.waitForURL(/\/audiobook$/);
  });
  await osm.check("После тиков: что стало с «Книгой вслух»", async () => {
    for (let i = 0; i < 6; i++) { await tick(page); await page.waitForTimeout(4_000); }
    const list = await books(page, f);
    osm.note(list.map((x) => `${x.track}: ${x.status}`).join(", "));
    const rows = await must<{ track: string; status: string; error: string | null; chapters_done: number; chapters_total: number }[]>("строки", db().from("audiobooks").select("track,status,error,chapters_done,chapters_total").eq("family_id", f.familyId));
    osm.note(JSON.stringify(rows));
    await abPage(page, f);
    expect(rows.find((x) => x.track === "A")!.status).not.toBe("awaiting_confirm");
  });
  await osm.check("Второй раз подтверждать не нужно", async () => { await expect(page.getByTestId("ab-confirm-link")).toHaveCount(0); });
});

osmotr("6-29 Соавтор и читатель: слушают, не подтверждают и не покупают", { role: "соавтор", timeoutMin: 7 }, async ({ osm }) => {
  const own = await signedIn(osm);
  const f = await newBook(osm, own, { what: "аудио для родных" });
  await readyStories(f, 3);
  await pay(own, f, "digital-2");
  await buyAb(own, f);
  await readyTrack(f, "A", "en");
  const a = (await books(own, f)).find((x) => x.track === "A" && x.status === "awaiting_confirm")!;
  for (const role of ["editor", "viewer"] as const) {
    const who = role === "editor" ? "Соавтор" : "Читатель";
    const m = await member(osm, f, role);
    await osm.step(`${who}: аудиокнига`, async () => { await m.page.goto(`/f/${m.token}/audiobook`); await expect(m.page.getByTestId("ab-player")).toBeVisible(); await expect(m.page.locator("body")).toContainText("Ждёт проверки владельца книги"); }, { page: m.page });
    await osm.check(`${who}: нет кнопок проверить, купить, отозвать`, async () => {
      for (const id of ["ab-confirm-link", "ab-buy", "ab-share-revoke"]) await expect(m.page.getByTestId(id), id).toHaveCount(0);
    }, { page: m.page });
    await osm.check(`${who}: адреса и сервер отказывают`, async () => {
      const base = `/api/families/${m.token}/audiobook`;
      const r = {
        подтвердить: (await m.page.request.post(`${base}/${a.id}/confirm`, { data: { checks: ["chapters", "people", "places", "dates"] } })).status(),
        купить: (await m.page.request.post(`${base}/buy`, { data: { kind: "lang", lang: "kk" } })).status(),
        отозвать: (await m.page.request.post(`${base}/share`)).status(),
      };
      osm.note(`${who}: ${JSON.stringify(r)}`);
      const c = await m.page.goto(`/f/${m.token}/audiobook/confirm/${a.id}`);
      osm.note(`экран проверки: ${c!.status()} ${(await seen(m.page)).slice(0, 200)}`);
      expect(Object.values(r)).toEqual([403, 403, 403]);
    }, { page: m.page });
    await osm.check(`${who}: экран покупки`, async () => { await m.page.goto(`/checkout/${m.token}/audiobook`); osm.note((await seen(m.page)).slice(0, 250)); await expect(m.page.getByTestId("audiobook-pay")).toHaveCount(0); }, { page: m.page });
  }
});

osmotr("6-31 Аудиокнига с выключенным флагом", { role: "владелец", timeoutMin: 5 }, async ({ page, osm }) => {
  const f = await newBook(osm, page, { what: "аудио без флага" });
  await pay(page, f, "digital-2");
  await buyAb(page, f);
  await readyTrack(f, "A", "en");
  await abPage(page, f);
  const s = new URL(await page.getByTestId("ab-share-url").inputValue());
  await labs(f, ["!audiobook_v1"]);
  await osm.step("Страница аудиокниги: книга", async () => { await abPage(page, f); osm.note(`адрес: ${new URL(page.url()).pathname.replace(/[0-9a-f]{64}/, "…")}`); await expect(page).toHaveURL(new RegExp(`/f/${f.token}/?$`)); });
  await osm.step("Покупка: тоже нет", async () => { await page.goto(`/checkout/${f.token}/audiobook`); osm.note(`адрес: ${new URL(page.url()).pathname.replace(/[0-9a-f]{64}/, "…")}`); await expect(page.getByTestId("audiobook-pay")).toHaveCount(0); });
  await osm.check("Ссылка родным: такой страницы нет", async () => { expect((await page.goto(s.pathname + s.search))!.status()).toBe(404); });
});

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

osmotr("6-33 6-34 Голоса семьи: ссылка с экрана, родной записал голос", { role: "родные-голос", timeoutMin: 7 }, async ({ page, osm }) => {
  okDialogs(page);
  const f = await full(osm, page, "голоса");
  await osm.step("Голоса семьи: ссылки ещё нет", async () => { await page.goto(`/f/${f.token}/voices`); await expect(page.getByTestId("voices-link-create")).toBeVisible(); });
  await osm.step("Получил ссылку, скопировал", async () => { await page.getByTestId("voices-link-create").click(); await expect(page.getByTestId("voices-link-url")).toBeVisible(); osm.secret(/[0-9a-f]{64}/.exec(await page.getByTestId("voices-link-url").innerText())![0]); await page.getByTestId("voices-link-copy").click(); await page.waitForTimeout(600); });
  const link = /[0-9a-f]{64}/.exec(await page.getByTestId("voices-link-url").innerText())![0];
  const g = await osm.person();
  await mic(g, 8);
  await osm.step("Родной открыл ссылку", async () => { await g.goto(`/voices/${link}`); await expect(g.getByTestId("voice-consent")).toBeVisible(); await expect(g.getByTestId("voice-left")).toContainText("3"); }, { page: g });
  await osm.check("Без имени и согласия к записи не пускают", async () => { await voiceNext(g); osm.note(await expectVoiceLocked(g)); }, { page: g });
  await osm.step("Имя, кем приходится, согласие", async () => { await g.getByTestId("voice-name").fill("Алия"); await g.getByTestId("voice-relation").selectOption("granddaughter"); await g.getByTestId("voice-agree").check(); await voiceNext(g); await expect(g.getByTestId("voice-record")).toBeVisible(); }, { page: g });
  await osm.step("Записал 8 секунд", async () => {
    const box = g.getByTestId("voice-record");
    await box.getByRole("button", { name: /Начать|Записать/ }).first().click();
    await g.waitForTimeout(8_500);
    await box.getByRole("button", { name: /Готово|Закончить|Стоп/ }).first().click();
    await expect(g.getByRole("button", { name: "Отправить в книгу" })).toBeVisible({ timeout: 20_000 });
  }, { page: g });
  await osm.step("«Спасибо! Ваш голос в книге»", async () => { await g.getByRole("button", { name: "Отправить в книгу" }).click(); await expect(g.getByTestId("voice-done")).toBeVisible({ timeout: 30_000 }); }, { page: g });
  await osm.step("Семья видит голос Алии, внучки", async () => { await page.reload(); const v = page.getByTestId("family-voice"); await expect(v).toHaveCount(1, { timeout: 20_000 }); await expect(v).toContainText("Алия"); await expect(v).toContainText(/внучка/i); await v.scrollIntoViewIfNeeded(); });
  await osm.step("6-33 Сделал новую ссылку", async () => { await page.getByTestId("voices-link").getByRole("button", { name: "Сделать новую ссылку" }).click(); await expect.poll(async () => page.getByTestId("voices-link-url").innerText(), { timeout: 20_000 }).not.toContain(link); osm.secret(/[0-9a-f]{64}/.exec(await page.getByTestId("voices-link-url").innerText())![0]); await expect(page.getByTestId("family-voice")).toHaveCount(1); });
  await osm.check("Старая ссылка не открывает запись", async () => { await g.goto(`/voices/${link}`); await g.waitForTimeout(1_500); await expect(g.getByTestId("voice-consent")).toHaveCount(0); osm.note((await seen(g)).slice(0, 250)); }, { page: g });
});

osmotr("6-39 6-48 Читатель и соавтор: голоса и вопросы родных", { role: "читатель", timeoutMin: 7 }, async ({ osm }) => {
  const own = await signedIn(osm);
  const f = await full(osm, own, "роли голосов");
  const link = await voiceLink(osm, own, f);
  expect((await voice(own, link)).status()).toBe(201);
  const id = ((await (await own.request.get("/api/voices", { headers: hdr(f) })).json()) as { voices: { id: string }[] }).voices[0]!.id;
  for (const role of ["viewer", "editor"] as const) {
    const who = role === "viewer" ? "Читатель" : "Соавтор";
    const m = await member(osm, f, role);
    const h = { "x-family-token": m.token };
    await osm.step(`${who}: голоса семьи`, async () => { await m.page.goto(`/f/${m.token}/voices`); await expect(m.page.getByTestId("family-voice")).toHaveCount(1, { timeout: 20_000 }); }, { page: m.page });
    if (role === "viewer")
      await osm.check("Читатель: ни ссылки, ни «Убрать»", async () => {
        for (const x of ["voices-link", "voices-link-create", "family-voice-remove"]) await expect(m.page.getByTestId(x), x).toHaveCount(0);
        const a = (await m.page.request.post("/api/voices/link", { headers: h, data: {} })).status();
        const b = (await m.page.request.delete(`/api/voices?id=${id}`, { headers: h })).status();
        osm.note(`ссылка ${a}, убрать ${b}`);
        expect([a, b].every((x) => x >= 400)).toBe(true);
      }, { page: m.page });
    await osm.check(`${who}: «Внуки спрашивают» закрыты`, async () => {
      const r = await m.page.goto(`/f/${m.token}/kin`);
      osm.note(`страница ${r!.status()}: ${(await seen(m.page)).slice(0, 200)}`);
      await expect(m.page.locator("[data-kin-link]")).toHaveCount(0);
      const a = await m.page.request.get(`/api/families/${m.token}/kin`);
      const b = await m.page.request.post(`/api/families/${m.token}/kin`, { data: { op: "reissue" } });
      osm.note(`сервер: ${a.status()}, ${b.status()}`);
      expect(a.ok() || b.ok()).toBe(false);
    }, { page: m.page });
    await osm.check(`${who}: в меню книги`, async () => { await m.page.goto(`/f/${m.token}`); osm.note(`есть «Внуки спрашивают»: ${await m.page.getByText("Внуки спрашивают").count()}`); }, { page: m.page });
  }
});

// ---------- внуки спрашивают ----------
const ASK = "Какая игрушка была у тебя любимой в детстве?";
const kinView = async (p: Page, f: Family) => (await (await p.request.get(`/api/families/${f.token}/kin`)).json()) as { link: string; questions: { id: string; text: string; status: string }[] };
const ask = async (p: Page, text: string, name = "Аня", age = "9") => {
  const more = p.getByRole("button", { name: /ещё/i });
  if (await p.locator("[data-kin-sent]").isVisible().catch(() => false)) await more.click();
  await p.locator('textarea[name="question"]').fill(text);
  await p.locator('input[name="name"]').fill(name);
  await p.locator('input[name="age"]').fill(age);
  await p.locator('[data-kin-form] button[type="submit"]').click();
};

osmotr("6-43 6-45 6-46 6-47 Внук задал вопрос, подсказки, трудная тема, убрать и вернуть", { role: "родные-вопрос", timeoutMin: 8 }, async ({ page, osm }) => {
  okDialogs(page);
  const f = await full(osm, page, "внуки");
  await osm.step("Семья: ссылка для вопросов, скопировал", async () => { await page.goto(`/f/${f.token}/kin`); await page.getByRole("button", { name: "Скопировать ссылку" }).click(); await page.waitForTimeout(500); });
  const { link } = await kinView(page, f);
  osm.secret(link);
  const g = await osm.person();
  await osm.step("Внук открыл ссылку", async () => { await g.goto(`/kin/${link}`); await expect(g.locator("[data-kin-form]")).toBeVisible(); expect(await g.content()).not.toContain(f.token); }, { page: g });
  for (const [what, text, age] of [["Очень короткий", "Эй", "9"], ["Со ссылкой", "Посмотри на www.example.com, что это?", "9"], ["С телефоном", "Позвони мне на +7 701 000 00 00 сегодня?", "9"], ["Возраст 0", ASK, "0"]] as const)
    await osm.check(`6-46 ${what}: подсказка, текст на месте`, async () => { await ask(g, text, "Аня", age); await expect(g.locator('[data-kin-form] [role="alert"]')).toBeVisible({ timeout: 15_000 }); osm.note(await g.locator('[data-kin-form] [role="alert"]').innerText()); await expect(g.locator('textarea[name="question"]')).toHaveValue(text); }, { page: g });
  await osm.check("6-46 Пустой и длиннее 300 знаков", async () => {
    await g.locator('textarea[name="question"]').fill("");
    await g.locator('[data-kin-form] button[type="submit"]').click();
    await expect(g.locator("[data-kin-sent]")).toHaveCount(0);
    await g.locator('textarea[name="question"]').fill("а".repeat(320));
    osm.note(`в поле осталось знаков: ${(await g.locator('textarea[name="question"]').inputValue()).length}`);
    const r = await g.request.post("/api/kin", { headers: { "x-kin-token": link }, data: { token: link, text: "а".repeat(320), name: "Аня" } });
    osm.note(`320 знаков запросом: ${r.status()} ${(await r.text()).slice(0, 200)}`);
    expect(r.status()).toBe(400);
  }, { page: g });
  await osm.step("6-43 «Спасибо! Вопрос отправлен.»", async () => { await ask(g, ASK); await expect(g.locator("[data-kin-sent]")).toBeVisible({ timeout: 20_000 }); }, { page: g });
  await osm.step("6-47 Трудная тема: мягкий ответ", async () => { await ask(g, "Кто из близких умер на войне и как это было?", "Тимур", "12"); await expect(g.locator("[data-kin-sent]")).toBeVisible({ timeout: 20_000 }); osm.note(await g.locator("[data-kin-sent]").innerText()); }, { page: g });
  await osm.step("Семья: подпись и состояния", async () => { await page.reload(); await expect(page.locator("[data-kin-row]")).toHaveCount(2); const t = await seen(page); osm.note(t.slice(-500)); expect(t).toContain("Прозвучит в разговоре"); expect(t).toContain("Трудная тема"); expect(t).toMatch(/Аня.{0,12}9/); });
  const row = page.locator("[data-kin-row]").filter({ hasText: ASK });
  await osm.step("6-45 Убрал вопрос", async () => { await row.getByRole("button", { name: "Убрать" }).click(); await expect(row).toContainText("Убран", { timeout: 15_000 }); });
  await osm.step("Вернул вопрос", async () => { await row.getByRole("button", { name: "Вернуть" }).click(); await expect(row).toContainText("Прозвучит в разговоре", { timeout: 15_000 }); });
  await osm.step("Сделал новую ссылку", async () => { await page.getByRole("button", { name: "Сделать новую ссылку" }).click(); await expect.poll(async () => (await kinView(page, f)).link, { timeout: 15_000 }).not.toBe(link); osm.secret((await kinView(page, f)).link); await page.reload(); await expect(page.locator("[data-kin-row]")).toHaveCount(2); });
  await osm.check("Старая ссылка не работает", async () => { const r = await g.goto(`/kin/${link}`); osm.note(`${r!.status()}: ${(await seen(g)).slice(0, 200)}`); await expect(g.locator("[data-kin-form]")).toHaveCount(0); }, { page: g });
  await osm.check("6-46 Двадцать первый вопрос", async () => {
    const next = (await kinView(page, f)).link;
    let last = "";
    for (let i = 0; i < 22; i++) { const r = await g.request.post("/api/kin", { headers: { "x-kin-token": next }, data: { token: next, text: `Что ты любила делать летом в ${i + 5} лет?`, name: "Аня" } }); last = `${i + 1}-й: ${r.status()} ${(await r.text()).slice(0, 160)}`; if (!r.ok()) break; }
    osm.note(last);
    expect(last).toContain("409");
    await g.goto(`/kin/${next}`);
    await ask(g, "А какая песня была любимой у вас?");
    await expect(g.locator('[data-kin-form] [role="alert"]')).toBeVisible({ timeout: 15_000 });
  }, { page: g });
});

osmotr("6-46 Форма вопроса по-казахски и корейски", { role: "родные-вопрос", timeoutMin: 5 }, async ({ page, osm }) => {
  const f = await full(osm, page, "внуки языки");
  const { link } = await kinView(page, f);
  osm.secret(link);
  await page.goto(`/kin/${link}`);
  for (const l of ["kk", "ko"]) await osm.step(`Форма на ${l}`, async () => { await page.context().addCookies([{ name: "ui_locale", value: l, url: new URL(page.url()).origin }]); await page.goto(`/kin/${link}`); osm.note((await seen(page)).slice(0, 200)); });
});
