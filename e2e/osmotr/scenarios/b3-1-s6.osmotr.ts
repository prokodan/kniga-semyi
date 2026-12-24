// Б3-1, область 6 «Сказки, аудиокнига, голоса родных, внуки спрашивают». Семьи вымышленные, ИИ — заглушки стенда.
import { randomUUID } from "node:crypto";
import type { Page } from "@playwright/test";
import { chapterPaths } from "@/lib/audiobook/types";
import { E2E_ENV } from "../../env";
import { wav } from "../../support";
import { db, labs, member, must, newBook, orders, pay, promoCode, readyStories, refund, seen, signedIn, wholeBook, mic, type Family } from "../b31";
import { expect, osmotr, type Osm } from "../stand";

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
    const r = await tale(page, f, { action: "illustrate", page: 2, regenerate: true, fallback: true });
    osm.note(`картинка из набора: ${r.status()} ${(await r.text()).replace(/"image":"[^"]*"/, '"image":…').slice(0, 160)}`);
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

osmotr("6-10 Закрыл вкладку, сказка дописалась сама", { role: "система", timeoutMin: 6 }, async ({ page, osm }) => {
  const { f } = await taleBook(osm, page, "сказка сама");
  expect((await tale(page, f, { action: "write" })).status()).toBe(200);
  osm.note(`после первого шага: ${(await extra(f))?.status}`);
  await osm.step("Вкладка закрыта: ждём расписание", async () => {
    await page.goto("about:blank");
    await expect.poll(async () => { osm.note(await tick(page)); return (await extra(f))?.status; }, { timeout: 200_000, intervals: [35_000, 20_000] }).toBe("ready");
  }, { shot: false });
  await osm.step("Вернулся: сказка готова, начинать заново не нужно", async () => { await page.goto(`/extras/${f.token}/tale2`); await expect(page.getByRole("button", { name: "Следующая страница" })).toBeVisible({ timeout: 30_000 }); await page.waitForTimeout(3_000); });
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

osmotr("6-16 Читатель: сказку читает, но не пишет и не покупает", { role: "читатель", timeoutMin: 6 }, async ({ osm }) => {
  const own = await signedIn(osm);
  const { f } = await taleBook(osm, own, "сказка читателю");
  expect(await written(own, f)).toBe(200);
  const v = await member(osm, f, "viewer");
  await osm.step("Читатель открыл сказку", async () => { await v.page.goto(`/extras/${v.token}/tale2`); await expect(v.page.getByRole("button", { name: "Следующая страница" })).toBeVisible({ timeout: 30_000 }); await v.page.waitForTimeout(3_000); }, { page: v.page });
  await osm.check("Кнопок «заново», «перерисовать», «оформить» нет", async () => {
    const names = (await v.page.getByRole("button").allTextContents()).concat(await v.page.getByRole("link").allTextContents()).map((x) => x.trim()).filter(Boolean);
    osm.note(names.join(" | ").slice(0, 600));
    expect(names.filter((x) => /заново|перерисовать|нарисовать|оформить/i.test(x))).toEqual([]);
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
  await osm.step("Сказка готова", async () => { await page.reload(); await expect(page.getByTestId("card-tale2")).toContainText("готова"); });
  await osm.check("Старый адрес ведёт на нужную сказку", async () => {
    await page.goto(`/extras/${f.token}/tale`);
    await expect(page).toHaveURL(/\/little-story$/);
    await page.goto(`/extras/${f.token}/tale?kind=tale2`);
    await expect(page).toHaveURL(/\/tale2$/);
  });
  const { f: off } = await taleBook(osm, page, "без сказки", { buy: false });
  await labs(off, ["!tales_v2"]);
  await osm.step("6-05 Без флага: допы", async () => { await page.goto(`/extras/${off.token}`); osm.note((await seen(page)).slice(0, 400)); await expect(page.locator("body")).not.toContainText("6 900"); });
  await osm.check("6-05 /tale2 ведёт на допы, «История» работает", async () => {
    await page.goto(`/extras/${off.token}/tale2`);
    osm.note(`адрес после /tale2: ${new URL(page.url()).pathname.replace(/[0-9a-f]{64}/, "…")}`);
    await expect(page).toHaveURL(/\/extras\/[0-9a-f]{64}\/?(\?.*)?$/);
    expect((await page.goto(`/extras/${off.token}/little-story`))!.status()).toBe(200);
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
  await osm.step("Отметил четыре пункта и начал озвучку", async () => {
    for (const k of ["chapters", "people", "places", "dates"]) await page.getByTestId(`ab-check-${k}`).locator("input").check();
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

osmotr("6-19 6-32 Второй язык и переозвучка по 2 900 ₸, промокод на аудиокнигу", { role: "владелец", timeoutMin: 7 }, async ({ page, osm }) => {
  const f = await newBook(osm, page, { what: "второй язык", book: "ru,kk" });
  await readyStories(f, 4);
  await pay(page, f, "digital-2");
  const code = await promoCode(osm, 20);
  await osm.step("Экран покупки, открыл «Есть промокод?»", async () => { await page.goto(`/checkout/${f.token}/audiobook`); await page.getByText(/промокод/i).first().click(); });
  await osm.step("Код −20 %: 5 520 ₸", async () => { await page.getByTestId("promo-row").locator("input").fill(code); await page.getByTestId("promo-apply").click(); await expect(page.getByTestId("audiobook-pay")).toContainText(/5\s520/, { timeout: 20_000 }); });
  await osm.step("Оплатил 5 520 ₸", async () => { await page.getByTestId("audiobook-pay").click(); await expect.poll(async () => (await orders(f)).filter((o) => o.status === "paid").at(-1)?.amount_kzt, { timeout: 30_000 }).toBe(5_520); await page.waitForTimeout(1_500); });
  await readyTrack(f, "A", "ru");
  await osm.step("Готовая аудиокнига: что докупить", async () => { await page.goto(`/checkout/${f.token}/audiobook`); osm.note((await seen(page)).slice(0, 700)); });
  await osm.check("Кнопки докупок на странице тарифа", async () => { await page.goto(`/checkout/${f.token}/plan#audiobook`); await page.waitForTimeout(1_000); await page.locator("#audiobook").scrollIntoViewIfNeeded(); osm.note((await page.locator("#audiobook").innerText()).replace(/\s+/g, " ").slice(0, 500)); });
  await osm.step("Второй язык и переозвучка оплачены", async () => {
    await buyAb(page, f, "lang", "kk");
    await buyAb(page, f, "redo", "ru");
    expect((await orders(f)).filter((o) => o.status === "paid").slice(-2).map((o) => o.amount_kzt)).toEqual([2_900, 2_900]);
    await abPage(page, f);
  });
  await osm.check("Пока новая собирается, прежняя слушается", async () => { await expect(page.getByTestId("ab-player")).toBeVisible(); await expect(page.getByTestId("ab-prev-A-ru")).toBeVisible(); await page.getByTestId("ab-prev-A-ru").scrollIntoViewIfNeeded(); });
});

osmotr("6-23 6-24 6-27 6-28 Плеер, продолжение, скачать, ссылка родным, отзыв", { role: "владелец", timeoutMin: 7 }, async ({ page, osm }) => {
  okDialogs(page);
  const f = await newBook(osm, page, { what: "плеер" });
  await readyStories(f, 3);
  await pay(page, f, "digital-2");
  await buyAb(page, f);
  await readyTrack(f, "A", "en");
  await readyTrack(f, "A", "uk");
  await readyTrack(f, "B", "en");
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
    await expect.poll(() => now.innerText(), { timeout: 30_000 }).not.toBe(first);
    osm.note(`было «${first}», стало «${await now.innerText()}»`);
    await page.waitForTimeout(2_500);
  });
  await osm.check("Закрыл и вернулся: «Продолжаем с места»", async () => {
    await page.goto(`/f/${f.token}`);
    await abPage(page, f);
    osm.note(`после возврата: ${await page.getByTestId("ab-now").innerText()}`);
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
    await expect(page.getByTestId("ab-status-A-ru")).toHaveAttribute("data-status", /queued|building|ready/, { timeout: 20_000 });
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

osmotr("6-30 Возврат за аудиокнигу до озвучки и отказ после начала", { role: "оператор", timeoutMin: 6 }, async ({ page, osm }) => {
  const team = await osm.person();
  const f = await newBook(osm, page, { what: "возврат аудио" });
  await pay(page, f, "digital-2");
  await buyAb(page, f);
  await osm.step("Вернули 6 900 ₸ до озвучки", async () => { const r = await refund(team, (await orders(f)).at(-1)!); osm.note(r); expect(r).not.toMatch(/^отказ/); expect((await orders(f)).at(-1)!.status).toBe("refunded"); }, { page: team });
  await osm.step("Семья видит: деньги вернули, сборка остановлена", async () => { await abPage(page, f); osm.note((await seen(page)).slice(0, 500)); await expect(page.locator("body")).toContainText(/вернули/i); });
  const g = await newBook(osm, page, { what: "аудио начато" });
  await pay(page, g, "digital-2");
  await buyAb(page, g);
  await must("чтение началось", db().from("audiobooks").update({ status: "building", confirmed_at: new Date().toISOString(), chapters_total: 3, chapters_done: 1 }).eq("family_id", g.familyId).eq("track", "A"));
  await osm.check("После начала чтения вернуть нельзя, причина видна", async () => { const r = await refund(team, (await orders(g)).at(-1)!); osm.note(r); expect(r).toMatch(/^отказ/); expect((await orders(g)).at(-1)!.status).toBe("paid"); }, { page: team });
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
  await osm.check("Без имени и согласия к записи не пускают", async () => { await g.getByTestId("voice-next").click(); await expect(g.getByTestId("voice-record")).toHaveCount(0); await expect(g.getByRole("alert").first()).toBeVisible(); osm.note(await g.getByRole("alert").first().innerText()); }, { page: g });
  await osm.step("Имя, кем приходится, согласие", async () => { await g.getByTestId("voice-name").fill("Алия"); await g.getByTestId("voice-relation").selectOption("granddaughter"); await g.getByTestId("voice-agree").check(); await g.getByTestId("voice-next").click(); await expect(g.getByTestId("voice-record")).toBeVisible(); }, { page: g });
  await osm.step("Записал 8 секунд", async () => {
    const box = g.getByTestId("voice-record");
    await box.getByRole("button", { name: /Начать|Записать/ }).first().click();
    await g.waitForTimeout(8_500);
    await box.getByRole("button", { name: /Готово|Закончить|Стоп/ }).first().click();
    await expect(g.getByRole("button", { name: "Отправить в книгу" })).toBeVisible({ timeout: 20_000 });
  }, { page: g });
  await osm.step("«Спасибо! Ваш голос в книге»", async () => { await g.getByRole("button", { name: "Отправить в книгу" }).click(); await expect(g.getByTestId("voice-done")).toBeVisible({ timeout: 30_000 }); }, { page: g });
  await osm.step("Семья видит голос Алии, внучки", async () => { await page.reload(); const v = page.getByTestId("family-voice"); await expect(v).toHaveCount(1, { timeout: 20_000 }); await expect(v).toContainText("Алия"); await expect(v).toContainText(/внучка/i); await v.scrollIntoViewIfNeeded(); });
  await osm.step("6-33 Сделал новую ссылку", async () => { await page.getByRole("button", { name: "Сделать новую ссылку" }).click(); await expect.poll(async () => page.getByTestId("voices-link-url").innerText(), { timeout: 20_000 }).not.toContain(link); osm.secret(/[0-9a-f]{64}/.exec(await page.getByTestId("voices-link-url").innerText())![0]); await expect(page.getByTestId("family-voice")).toHaveCount(1); });
  await osm.check("Старая ссылка не открывает запись", async () => { await g.goto(`/voices/${link}`); await g.waitForTimeout(1_500); await expect(g.getByTestId("voice-consent")).toHaveCount(0); osm.note((await seen(g)).slice(0, 250)); }, { page: g });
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
    await g.getByTestId("voice-name").fill("Дана"); await g.getByTestId("voice-relation").selectOption("daughter"); await g.getByTestId("voice-agree").check(); await g.getByTestId("voice-next").click();
    const box = g.getByTestId("voice-record");
    await box.getByRole("button", { name: /Начать|Записать/ }).first().click(); await g.waitForTimeout(8_500);
    await box.getByRole("button", { name: /Готово|Закончить|Стоп/ }).first().click();
    await g.getByRole("button", { name: "Отправить в книгу" }).click();
    await expect(g.getByTestId("voice-done")).toBeVisible({ timeout: 30_000 });
  }, { page: g });
  const four = await osm.person();
  await osm.step("6-36 Четвёртый: все места заняты", async () => { await four.goto(`/voices/${link}`); await expect(four.getByTestId("voice-full")).toBeVisible(); const r = await voice(four, link, { name: "Четвёртый" }); osm.note(`запрос: ${r.status()} ${(await r.text()).slice(0, 150)}`); expect(r.ok()).toBe(false); }, { page: four });
  const list = async () => ((await (await page.request.get("/api/voices", { headers: hdr(f) })).json()) as { voices: { id: string; name: string; audioUrl: string; listenUrl: string }[] }).voices;
  const dana = (await list()).find((v) => v.name === "Дана")!;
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
  const anna = (await list()).find((v) => v.name === "Анна")!;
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
  await osm.step("Стандарт: в меню книги их нет", async () => { await page.goto(`/f/${st.token}`); const t = await seen(page); osm.note(`голоса: ${/Голоса семьи/.test(t)}, внуки: ${/Внуки спрашивают/.test(t)}`); expect(t).not.toMatch(/Внуки спрашивают|Голоса семьи/); });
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
    expect(codes).toEqual([404, 404, 404, 404, 404]);
  });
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
  await osm.step("Ответил голосом", async () => {
    await page.getByRole("button", { name: "Начать запись" }).first().click();
    await page.waitForTimeout(12_500);
    await page.getByRole("button", { name: "Готово" }).first().click();
    const send = page.getByRole("button", { name: /Отправить/ }).first();
    if (await send.isVisible({ timeout: 8_000 }).catch(() => false)) await send.click();
    await page.waitForTimeout(6_000);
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

osmotr("6-46 Форма вопроса по-казахски и корейски", { role: "родные-вопрос", timeoutMin: 5 }, async ({ page, osm }) => {
  const f = await full(osm, page, "внуки языки");
  const { link } = await kinView(page, f);
  osm.secret(link);
  await page.goto(`/kin/${link}`);
  for (const l of ["kk", "ko"]) await osm.step(`Форма на ${l}`, async () => { await page.context().addCookies([{ name: "ui_locale", value: l, url: new URL(page.url()).origin }]); await page.goto(`/kin/${link}`); osm.note((await seen(page)).slice(0, 200)); });
});
