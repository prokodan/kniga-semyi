// Б3-3, область 10: главы и сказки — 10-44, 10-45, 10-46, 10-57. Вход по запасному PIN (суперадмина в базе быть не должно).
import { randomUUID } from "node:crypto";
import { test, type Page } from "@playwright/test";
import { byPin, db, expect, must, press, ready, seen, tellerOf } from "../b33";
import { osmotr, type Osm } from "../stand";

test.describe.configure({ mode: "default" });

const PARA = "Мы жили у реки, и весной вода подходила к самому крыльцу. Мама пекла хлеб, а отец чинил лодку. По вечерам собирались соседи и пели.";
type Row = { block: string; status: string; lang?: string; check?: string; text?: string; back?: boolean };
/** Глава сборщика прямо в базе: живой ИИ на заглушке, поэтому нужные виды заводим строкой. */
async function chapter(family: string, r: Row): Promise<string> {
  const id = randomUUID();
  await must("глава", db().from("book_chapters").upsert({
    id, family_id: family, storyteller_id: await tellerOf(family), block: r.block, lang: r.lang ?? "ru", title: r.text ?? "Дом у реки", text: [PARA, PARA, r.text ?? ""].join("\n\n"),
    source_hash: `b33-${id.slice(0, 8)}`, status: r.status,
    checks: r.check ? [{ check: r.check, severity: "fail", detail: "выдуманная причина для осмотра" }] : [],
    scores: r.back ? { back: { backRu: PARA, major: [], disputed: [{ issue: "Спорное место", ru: "Мама пекла хлеб", back: "Мама пекла хлеб" }], review: true } } : {},
  }, { onConflict: "family_id,storyteller_id,block,lang" }));
  return id;
}
const show = async (page: Page, token: string, block: string) => {
  await page.goto(`/f/${token}/chapter/${block}`);
  return `раздел ${block}: статус ${await page.getByTestId("section-page").getAttribute("data-status")}; ${(await seen(page, "main", 220))}`;
};
const cardOf = (p: Page, id: string) => p.locator("div, li, article").filter({ has: p.locator(`form input[name=id][value="${id}"]`) }).last();
const review = (p: Page, id: string) => p.locator("form").filter({ has: p.locator(`input[name=id][value="${id}"]`) });
async function reveal(osm: Osm, p: Page, id: string) {
  await p.goto(`/admin/families?lab=${id.slice(0, 8)}`);
  const box = p.locator(`[data-reveal="${id}"]`);
  await box.locator("summary").click();
  await box.locator("select[name=reason]").selectOption({ index: 1 });
  osm.note(`показать данные: ${await press(p, box.getByRole("button", { name: "Показать данные семьи" }))}`);
}

osmotr("10-44 Собрать главы семьи и пересобрать заново", { role: "PIN-админки", timeoutMin: 12 }, async ({ page, osm }) => {
  const a = await osm.start({ what: "Сборка", page });
  await ready(a.id, ["roots", "childhood"]);
  const p = await byPin(osm);
  const rows = async () => (await must<{ block: string; status: string; source_hash: string }[]>("главы", db().from("book_chapters").select("block, status, source_hash").eq("family_id", a.id).eq("lang", "ru"))).map((r) => `${r.block}:${r.status}`).sort().join(", ") || "нет";
  await osm.check("Собрать без галочки", async () => {
    await p.goto("/admin/chapters");
    await p.locator("select[name=family]").selectOption(a.id);
    osm.note(await press(p, p.getByRole("button", { name: "Собрать главы семьи сейчас" })));
    await expect.poll(rows, { timeout: 60_000 }).not.toBe("нет");
    await page.waitForTimeout(8000);
    osm.note(`главы: ${await rows()}`);
    await p.goto("/admin/chapters");
  }, { page: p });
  await osm.check("Второй раз без галочки", async () => {
    await p.locator("select[name=family]").selectOption(a.id);
    osm.note(await press(p, p.getByRole("button", { name: "Собрать главы семьи сейчас" })));
  }, { page: p });
  await osm.check("«Пересобрать заново…»: только с галочкой, рядом сказано, чего это стоит", async () => {
    await p.goto("/admin/chapters");
    await p.locator("select[name=family]").selectOption(a.id);
    // первый прогон (Б3-3): отдельного вопроса нет, согласие — сама галочка: по умолчанию снята, словами сказано, что пересоберётся
    const force = p.locator("[name=force]");
    await expect(force).not.toBeChecked();
    await expect(p.locator("label").filter({ has: force })).toContainText("Пересобрать заново и готовые, и отклонённые главы");
    const before = (await rows()).split(", ").length;
    await force.check();
    osm.note(`ответ сразу после нажатия: ${await press(p, p.getByRole("button", { name: "Собрать главы семьи сейчас" }))}`);
    osm.note(`пока идёт: ${await rows()}; ${await show(page, a.token, "roots")}`);
    await page.waitForTimeout(8000);
    osm.note(`после: ${await rows()}`);
    expect((await rows()).split(", ").length, "старые главы не потерялись").toBeGreaterThanOrEqual(before);
  }, { page: p });
});

osmotr("10-45 Решение по главе: рассказами, главой, вернуть, перевод", { role: "PIN-админки", timeoutMin: 12 }, async ({ page, osm }) => {
  const a = await osm.start({ what: "Решения", page });
  await must("языки", db().from("families").update({ book_langs: ["ru", "ko"] }).eq("id", a.id).select("id"));
  await ready(a.id, ["roots", "childhood", "love"]);
  const p = await byPin(osm);
  // собираем настоящей кнопкой: у главы должен быть верный отпечаток рассказов, иначе решение сразу «устареет»
  await p.goto("/admin/chapters");
  await p.locator("select[name=family]").selectOption(a.id);
  await press(p, p.getByRole("button", { name: "Собрать главы семьи сейчас" }));
  type Made = { id: string; block: string; source_hash: string };
  const made = async () => await must<Made[]>("главы", db().from("book_chapters").select("id, block, source_hash").eq("family_id", a.id).eq("lang", "ru"));
  await expect.poll(async () => (await made()).length, { timeout: 90_000 }).toBe(3);
  await p.waitForTimeout(10_000);
  const dress = async (r: Row) => {
    const m = (await made()).find((x) => x.block === r.block)!;
    const t = [PARA, PARA, r.text ?? ""].join("\n\n");
    if (r.lang) {
      const id = await chapter(a.id, r);
      await must("отпечаток", db().from("book_chapters").update({ source_hash: m.source_hash }).eq("id", id).select("id"));
      return id;
    }
    await must("вид главы", db().from("book_chapters").update({ status: r.status, text: t, title: r.text, checks: r.check ? [{ check: r.check, severity: "fail", detail: "выдуманная причина для осмотра" }] : [] }).eq("id", m.id).select("id"));
    return m.id;
  };
  const good = await dress({ block: "roots", status: "ready", text: "Последние слова готовой главы." });
  const bad = await dress({ block: "childhood", status: "rejected", check: "coherence", text: "Последние слова отклонённой главы." });
  const never = await dress({ block: "love", status: "rejected", check: "names", text: "Последние слова главы с чужим именем." });
  const ko = await dress({ block: "roots", status: "ready", lang: "ko", back: true, text: "집 이야기" });
  await osm.step("Список глав", () => p.goto("/admin/chapters"), { page: p });
  for (const [what, id] of [["готовая", good], ["отклонена по связности", bad], ["отклонена по именам", never], ["перевод", ko]] as const) {
    osm.note(`${what}: кнопки ${(await review(p, id).getByRole("button").allInnerTexts()).join(", ") || "нет"}`);
  }
  await osm.check("Без имени решение не сохраняется", async () => {
    await review(p, good).getByRole("button").click();
    expect(await review(p, good).locator("[name=by]").evaluate((e: HTMLInputElement) => e.validity.valueMissing)).toBe(true);
  }, { page: p });
  await osm.step("Семья видит готовую главу", async () => osm.note(await show(page, a.token, "roots")));
  await osm.check("«Показывать рассказами»", async () => {
    await review(p, good).locator("[name=by]").fill("Осмотр Б3-3");
    osm.note(await press(p, review(p, good).getByRole("button", { name: "Показывать рассказами" })));
    await expect(cardOf(p, good)).toContainText("Осмотр Б3-3");
    const said = await show(page, a.token, "roots");
    osm.note(said);
    expect(await page.locator("main").innerText()).not.toContain("Последние слова готовой главы");
  });
  await osm.check("«Вернуть как было»", async () => {
    osm.note(await press(p, review(p, good).getByRole("button", { name: "Вернуть как было" })));
    await show(page, a.token, "roots");
    await expect(page.locator("main")).toContainText("Последние слова готовой главы");
  });
  await osm.check("«Всё равно показать главой»", async () => {
    osm.note(`до: ${await show(page, a.token, "childhood")}`);
    await review(p, bad).locator("[name=by]").fill("Осмотр Б3-3");
    osm.note(await press(p, review(p, bad).getByRole("button", { name: "Всё равно показать главой" })));
    osm.note(`после: ${await show(page, a.token, "childhood")}`);
    await expect(page.locator("main")).toContainText("Последние слова отклонённой главы");
  });
  await osm.check("Перевод: «Показать главой»", async () => {
    const b = review(p, ko).getByRole("button", { name: "Показать главой" });
    osm.note(`кнопка у перевода: ${await b.count()}`);
    await review(p, ko).locator("[name=by]").fill("Осмотр Б3-3");
    osm.note(await press(p, b));
    osm.note(await seen(p, "#chapters", 300));
  }, { page: p });
});

osmotr("10-46 Текст главы закрыт без доступа к семье", { role: "PIN-админки", timeoutMin: 10 }, async ({ page, osm }) => {
  const a = await osm.start({ what: "Закрыто", page });
  await ready(a.id, ["roots", "childhood"]);
  await chapter(a.id, { block: "roots", status: "ready", text: "Секретные слова главы." });
  await chapter(a.id, { block: "childhood", status: "rejected", check: "coherence", text: "Секретные слова второй главы." });
  await chapter(a.id, { block: "roots", status: "ready", lang: "kk", back: true, text: "Құпия сөздер" });
  const p = await byPin(osm);
  await osm.check("Без «Показать данные семьи» текста нет нигде", async () => {
    await p.goto("/admin/chapters");
    const html = await p.content();
    for (const w of ["Секретные слова", "Құпия", "Мама пекла хлеб", osm.bookName("Закрыто")]) expect(html, w).not.toContain(w);
    await expect(p.getByText("скрыто — «Показать данные семьи» в «Семьи»").first()).toBeVisible();
    await expect(p.locator("summary", { hasText: "Прочитать главу" })).toHaveCount(0);
  }, { page: p });
  await osm.check("С доступом текст открывается", async () => {
    await reveal(osm, p, a.id);
    await p.goto("/admin/chapters");
    for (const name of ["Прочитать главу", "Сравнить: русский оригинал и обратный перевод", "Разделы рассказами: почему"]) {
      const s = p.locator("summary", { hasText: name });
      osm.note(`«${name}»: ${await s.count()}`);
      if (await s.count()) await s.first().click();
    }
    await expect(p.locator("main")).toContainText("Секретные слова");
  }, { page: p });
});

osmotr("10-57 Сказки 2.0: пусто и закрытая семья", { role: "PIN-админки" }, async ({ page, osm }) => {
  const p = await byPin(osm);
  await osm.check("Без сказок", async () => {
    await p.goto("/admin/tales");
    osm.note(await seen(p));
    await expect(p.locator("main")).toContainText("пока нет");
  }, { page: p });
  const a = await osm.start({ what: "Сказка", page });
  await ready(a.id);
  await osm.check("После сказки семьи", async () => {
    await page.goto(`/f/${a.token}/tales`);
    osm.note(`экран сказок у семьи: ${await seen(page)}`);
    const rows = await db().from("extras").select("id").eq("family_id", a.id).eq("type", "tale");
    osm.note(`сказок в базе: ${rows.data?.length ?? `ошибка ${rows.error?.code}`}`);
    await p.goto("/admin/tales");
    osm.note(await seen(p));
    expect(await p.content()).not.toContain(osm.bookName("Сказка"));
  }, { page: p });
});
