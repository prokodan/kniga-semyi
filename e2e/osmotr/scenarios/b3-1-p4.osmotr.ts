// Б3-1, четвёртый заход: строки области 1, где споткнулся тест или нужен второй взгляд.
import type { Page } from "@playwright/test";
import { agreeConsent, openStartMore, SAVED_ANY, SAVED_WAIT } from "../../support";
import { db, ENGLISH, mic, must, newBook, readyStories, seen } from "../b31";
import { expect, osmotr } from "../stand";

const h1 = (p: Page) => p.getByRole("heading", { level: 1 });
const around = (text: string, from: RegExp, n = 240) => { const at = text.search(from); return at < 0 ? `не нашёл; экран: ${text.slice(0, n)}` : text.slice(Math.max(0, at - 60), at + n); };
const told = (familyId: string) => must<{ id: string; status: string; parent_story_id: string | null }[]>("рассказы", db().from("stories").select("id, status, parent_story_id").eq("family_id", familyId).neq("status", "skipped"));
async function openRecord(page: Page, token: string) {
  await page.goto(`/record/${token}`);
  await expect(h1(page)).toBeVisible({ timeout: 40_000 });
  await page.locator('input[type="file"]').first().waitFor({ state: "attached", timeout: 40_000 });
}

osmotr("1-51 «Вписать руками»: дополнение вошло в правленую главу · повтор 2", { role: "рассказчик", timeoutMin: 5 }, async ({ page, osm }) => {
  const f = await newBook(osm, page, { what: "вписать руками" });
  const answer = "Самовар был медный, его привёз прадед.";
  const [s] = await readyStories(f, 1, { block: "childhood" });
  const row = async () => (await must<{ addition_pending: boolean; text_ru: string | null; status: string; title: string }[]>("рассказ", db().from("stories").select("addition_pending, text_ru, status, title").eq("id", s!.id)))[0]!;
  const save = async () => {
    await page.getByRole("button", { name: "Сохранить", exact: true }).click();
    await page.getByRole("button", { name: "Да, сохранить" }).click({ timeout: 10_000 });
    await page.waitForURL(/\/chapter\//, { timeout: 40_000 });
  };
  await osm.step("Поправил заголовок, потом пришло дополнение", async () => {
    await page.goto(`/draft/${s!.id}?token=${f.token}`);
    await page.locator('[name="title"]').fill("Самовар · моя правка");
    await save();
    await expect.poll(async () => (await row()).status, { timeout: 90_000, intervals: [2_000] }).toBe("ready");
    await must("дополнение", db().from("stories").update({ followups: [{ question: "А какой был самовар?", answer }], addition_pending: true }).eq("id", s!.id));
    await page.goto(`/chapter/${s!.id}?token=${f.token}`);
    await expect(page.getByText("✦ Есть новое дополнение")).toBeVisible();
  });
  await osm.step("«Пересобрать» → «Точно пересобрать?» → «Вписать руками»", async () => {
    await page.getByRole("button", { name: "Пересобрать главу с дополнением" }).click();
    await expect(page.getByText(/Точно пересобрать\?/)).toBeVisible();
    await page.getByRole("link", { name: "Вписать руками" }).click();
    await page.waitForURL(/\/draft\//);
  });
  await osm.step("Дописал в текст главы и сохранил", async () => {
    const box = page.locator('[name="text_ru"]');
    await box.fill(`${await box.inputValue()}\n\n${answer}`);
    await save();
  });
  await osm.check("Вписанное в главе, своя правка цела, плашка ушла", async () => {
    const from = Date.now();
    await expect(page.getByRole("link", { name: /Исправить имена и даты/ })).toBeVisible({ timeout: 90_000 });
    osm.note(`«Глава готовится» после правки: ${Math.round((Date.now() - from) / 1000)} с`);
    const now = await row();
    osm.note(`плашка после сохранения: ${now.addition_pending ? "осталась" : "ушла"}; заголовок: ${now.title}`);
    expect(now.text_ru ?? "").toContain(answer);
    expect(now.title).toContain("моя правка");
    await expect(page.getByText("✦ Есть новое дополнение")).toBeHidden({ timeout: 5_000 });
  });
});

osmotr("1-58 Послушать рассказ при включённом files_enc: звук и перемотка · повтор 2", { role: "система", timeoutMin: 5 }, async ({ page, osm }) => {
  await mic(page, 8);
  await page.addInitScript(() => localStorage.setItem("ks:mic-hint-hidden", "1"));
  const f = await newBook(osm, page, { what: "звук" });
  await osm.step("Записал рассказ, глава готова", async () => {
    await openRecord(page, f.token);
    await page.getByRole("button", { name: "Начать запись" }).click();
    await page.waitForTimeout(7_000);
    await page.getByRole("button", { name: "Готово" }).click();
    await page.getByRole("button", { name: "Отправить рассказ" }).click();
    await expect(page.getByText(SAVED_ANY)).toBeVisible(SAVED_WAIT);
    await expect.poll(async () => (await told(f.familyId))[0]?.status, { timeout: 120_000, intervals: [3_000] }).toBe("ready");
  });
  await osm.check("В главе звук отдаётся, перемотка работает", async () => {
    const [s] = await told(f.familyId);
    await page.goto(`/chapter/${s!.id}?token=${f.token}`);
    await page.getByRole("link", { name: "Открыть страницу голоса" }).click({ timeout: 30_000 });
    await expect(page.locator("audio").first()).toBeAttached({ timeout: 30_000 });
    const src = await page.locator("audio, audio source").evaluateAll((l) => l.map((a) => a.getAttribute("src") ?? "").find(Boolean) ?? "");
    const link = src || (/\/api\/media\/[A-Za-z0-9._~%-]+/.exec(await page.content())?.[0] ?? "");
    expect(link, "ссылка на звук на странице").not.toBe("");
    const url = new URL(link, page.url());
    if (url.pathname.startsWith("/api/media/")) osm.secret(url.pathname.slice("/api/media/".length));
    const all = await page.request.get(url.href);
    const part = await page.request.get(url.href, { headers: { range: "bytes=0-99" } });
    osm.note(`звук через ${url.pathname.split("/").slice(0, 3).join("/")}, ответы ${all.status()} и ${part.status()}, ${all.headers()["content-type"]}`);
    expect(all.status()).toBe(200);
    expect(part.status()).toBe(206);
    expect((await part.body()).length).toBe(100);
  });
});

osmotr("1-56 Сборка без сети: что на экране через полсекунды и через 10 секунд", { role: "владелец", timeoutMin: 5 }, async ({ page, osm }) => {
  const f = await newBook(osm, page, { what: "PDF без сети" });
  await readyStories(f, 3, { block: "roots" });
  const text = () => page.evaluate(() => document.body?.innerText ?? "").catch(() => "страницы нет");
  await osm.step("Открыл книгу, выключил сеть, нажал «Собрать»", async () => {
    await page.goto(`/book/${f.token}`);
    const build = page.getByRole("button", { name: /^(Собрать|Пересобрать)/ });
    await expect(build).toBeEnabled();
    await page.waitForLoadState("networkidle").catch(() => undefined); // скрипты страницы нужны до обрыва сети
    await page.context().setOffline(true);
    await build.click();
    await page.waitForTimeout(500);
    osm.note(`через полсекунды: ${around(await text(), /Нет связи/)}`);
  });
  await osm.check("Страница книги на месте, сообщение про связь видно", async () => {
    await page.waitForTimeout(9_500);
    const now = await text();
    osm.note(`через 10 секунд адрес ${new URL(page.url()).protocol}, экран: ${around(now, /Нет связи/)}`);
    expect(now).toMatch(/Нет связи/);
    expect(now).toMatch(/Собрать|Пересобрать/); // steps_forward: первый PDF уже собрался сам
  });
  await osm.check("Сеть вернулась: книга собирается с той же страницы", async () => {
    await page.context().setOffline(false);
    await page.getByRole("button", { name: /^(Собрать|Пересобрать)/ }).click({ timeout: 10_000 });
    await expect(page.getByRole("link", { name: "Открыть книгу (PDF)" }).or(page.getByRole("button", { name: /Собираем/ })).first()).toBeVisible({ timeout: 40_000 });
  });
  await page.context().setOffline(false);
});

osmotr("1-14 Битая картинка на /start: книга с ней", { role: "гость", timeoutMin: 4 }, async ({ page, osm }) => {
  await osm.step("Заполнил форму, выбрал битую картинку", async () => {
    await page.goto("/start?country=KZ");
    await page.getByLabel("Имя, как зовут в семье").fill("Вымышленная Мария");
    await openStartMore(page); // короткая форма (start_short): фото свёрнуто
    await page.locator('input[type="file"]').first().setInputFiles({ name: "foto.jpg", mimeType: "image/jpeg", buffer: Buffer.from("это не фото") });
    await page.waitForTimeout(2_000);
    osm.note(`на экране: ${around(await seen(page), /фото/i)}`);
  });
  await osm.check("Сказали, что фото не открылось, или показали снимок", async () => {
    const pics = await page.locator('img[alt="Фото рассказчика"]').evaluateAll((l) => l.map((i) => (i as HTMLImageElement).naturalWidth));
    osm.note(`ширина снимка на экране: ${pics.join(", ") || "снимка нет"}`);
    const said = /Это фото не получилось открыть/.test(await seen(page));
    expect(said || pics.some((w) => w > 0), "сообщение или видимый снимок").toBe(true);
  });
  await osm.step("Создал книгу", async () => {
    await page.getByLabel("Как назовём книгу?").fill(osm.bookName("битое фото"));
    await agreeConsent(page);
    await page.getByRole("button", { name: "Создать книгу" }).click();
    const done = page.getByRole("heading", { name: "Книга создана ✓" });
    await done.waitFor({ timeout: 30_000 }).catch(() => undefined);
    const token = /\/f\/([0-9a-f]{64})/.exec(page.url())?.[1];
    if (token) osm.secret(token);
    osm.note((await done.isVisible()) ? "книга создана" : `книга не создана: ${around(await seen(page), /фото|Не получилось/i)}`);
    const rows = await must<{ id: string }[]>("книга", db().from("families").select("id").eq("name", osm.bookName("битое фото")));
    const tellers = rows[0] ? await must<{ photo_url: string | null }[]>("рассказчик", db().from("storytellers").select("photo_url").eq("family_id", rows[0].id)) : [];
    osm.note(`книг: ${rows.length}, фото в книге ${tellers[0]?.photo_url ? "есть" : "нет"}`);
  });
});

osmotr("1-33 Отправка без сети: слова на экране", { role: "рассказчик", timeoutMin: 4 }, async ({ page, osm }) => {
  await mic(page, 8);
  await page.addInitScript(() => localStorage.setItem("ks:mic-hint-hidden", "1"));
  const f = await newBook(osm, page, { what: "слова без сети" });
  const send = page.getByRole("button", { name: "Отправить рассказ" });
  await osm.step("Записал ответ, выключил сеть, отправил", async () => {
    await openRecord(page, f.token);
    await page.getByRole("button", { name: "Начать запись" }).click();
    await page.waitForTimeout(7_000);
    await page.getByRole("button", { name: "Готово" }).click();
    await page.context().setOffline(true);
    await send.click();
    await page.waitForTimeout(20_000);
    osm.note(`на экране: ${(await seen(page)).slice(0, 420)}`);
  });
  await osm.check("Сообщение на русском: нет связи, запись цела", async () => {
    const now = await seen(page);
    expect(now).not.toMatch(ENGLISH);
    expect(now).toMatch(/интернет|связи|Не получилось отправить/i);
  });
  await page.context().setOffline(false);
});
