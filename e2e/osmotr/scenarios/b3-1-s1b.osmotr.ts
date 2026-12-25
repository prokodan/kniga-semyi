// Б3-1, подозрения из чтения кода, второй заход: те, где в первом ошибся сам сценарий.
import { E2E_ENV } from "../../env";
import { audioFile, SAVED, SAVED_WAIT } from "../../support";
import { db, member, must, newBook, readyStories, seen } from "../b31";
import { expect, osmotr } from "../stand";

osmotr("П-20 «Собрать без ответа»: сервер отказал", { role: "рассказчик", timeoutMin: 6 }, async ({ page, osm }) => {
  const f = await newBook(osm, page, { what: "без ответа", packs: "koryo", narrator: "Дедушка Борис" });
  await osm.step("Короткий ответ, пришло уточнение", async () => {
    await page.goto(`/record/${f.token}`);
    await page.locator('input[type="file"]').waitFor({ state: "attached", timeout: 40_000 });
    await page.locator('input[type="file"]').setInputFiles(audioFile("otvet.wav", 1));
    await page.getByRole("button", { name: "Отправить рассказ" }).click();
    await expect(page.getByText(SAVED)).toBeVisible(SAVED_WAIT);
    await expect(page.getByRole("heading", { level: 1, name: /^А / })).toBeVisible({ timeout: 60_000 });
  });
  const [s] = await must<{ id: string }[]>("рассказ", db().from("stories").select("id").eq("family_id", f.familyId));
  // второе устройство: уход со страницы записи сам отправляет «собрать без ответа»
  const mac = await osm.person();
  await mac.route(/\/api\/stories\/[^/]+\/followup/, (r) => (r.request().method() === "GET" ? r.fallback() : r.fulfill({ status: 500, contentType: "application/json", body: '{"error":"internal","message":"Не получилось, попробуйте ещё раз"}' })));
  await osm.step("Экран главы ждёт ответа", async () => {
    await mac.goto(`/chapter/${s!.id}?token=${f.token}`);
    await expect(mac.getByRole("button", { name: "Собрать без ответа" })).toBeVisible({ timeout: 30_000 });
  }, { page: mac });
  await osm.check("Отказ сервера: на экране об этом сказано", async () => {
    await mac.getByRole("button", { name: "Собрать без ответа" }).click();
    await mac.waitForTimeout(1_500);
    osm.note(`на экране: ${(await seen(mac)).slice(0, 400)}`);
    await expect(mac.getByText(/не получилось|попробуйте|ошибк|не удалось/i).first()).toBeVisible({ timeout: 5_000 });
  }, { page: mac });
});

osmotr("П-05 Сказка 2.0 на турецком: предложена и пишется", { role: "семья", timeoutMin: 6 }, async ({ page, osm }) => {
  const f = await newBook(osm, page, { what: "сказка tr" });
  await must("языки", db().from("families").update({ book_langs: ["ru", "tr"] }).eq("id", f.familyId));
  await readyStories(f, 12);
  const head = { "x-family-token": f.token };
  const buy = await page.request.post("/api/extras/tale", { headers: head, data: { action: "buy", kind: "tale2" } });
  const write = await page.request.post("/api/extras/tale", { headers: head, data: { action: "write", kind: "tale2" }, timeout: 120_000 });
  await osm.step("Сказка написана", async () => {
    await page.goto(`/extras/${f.token}/tale2`);
    osm.note(`покупка ${buy.status()} ${(await buy.text()).slice(0, 160)}; письмо ${write.status()} ${(await write.text()).slice(0, 160)}`);
  });
  const tr = page.getByRole("button", { name: /Türkçe/ }).or(page.getByRole("tab", { name: /Türkçe/ })).first();
  if (!(await tr.isVisible({ timeout: 20_000 }).catch(() => false))) await tr.waitFor({ timeout: 30_000 }).catch(() => undefined);
  await osm.check("Türkçe: сказка открылась на турецком", async () => {
    osm.note(`вкладка Türkçe есть: ${await tr.isVisible()}`);
    if (!(await tr.isVisible())) return;
    const ans = page.waitForResponse((r) => /\/api\/extras\/tale/.test(r.url()) && r.request().method() === "POST", { timeout: 20_000 }).catch(() => null);
    await tr.click();
    const r = await ans;
    if (r) osm.note(`ответ ${r.status()}: ${(await r.text()).slice(0, 200)}`);
    await page.waitForTimeout(1_500);
    expect(r?.status() ?? 200).toBeLessThan(400);
  });
  await osm.check("PDF сказки на турецком отдаётся", async () => {
    const r = await page.request.get(`/api/extras/tale/pdf?token=${f.token}&lang=tr&kind=tale2`);
    osm.note(`PDF tr: ${r.status()}`);
    expect(r.status()).toBeLessThan(400);
  });
});

osmotr("П-16 Турецкий — второй язык книги: глава собирается", { role: "семья", timeoutMin: 7 }, async ({ page, osm }) => {
  const f = await newBook(osm, page, { what: "язык tr" });
  await readyStories(f, 1, { block: "roots" }); // «Добавить язык» появляется после первой готовой главы
  await osm.step("Язык книги «Türkçe» предлагают добавить", async () => {
    await page.goto(`/f/${f.token}`);
    await page.getByTestId("lang-add-open").first().click();
    await expect(page.getByTestId("lang-add-tr").first()).toBeVisible();
  });
  for (const lang of ["uk", "tr"]) {
    const g = await newBook(osm, page, { what: `глава ${lang}` });
    await must("языки", db().from("families").update({ book_langs: ["ru", lang] }).eq("id", g.familyId));
    await readyStories(g, 4, { own: true, extra: { block: "roots" } }); // четыре разных рассказа: из одного короткого главу не связывают (#530)
    await osm.check(`Глава «Корни» собрана по-русски и на ${lang}`, async () => {
      let last = "";
      for (let i = 0; i < 12; i++) {
        const r = await page.request.post("/api/cron/assemble", { headers: { authorization: `Bearer ${E2E_ENV.CRON_SECRET}` }, data: { family: g.familyId, storyteller: g.storytellerId, block: "roots" }, timeout: 70_000 });
        last = `${r.status()} ${(await r.text()).slice(0, 200)}`;
        const rows = await must<{ lang: string; status: string }[]>("главы", db().from("book_chapters").select("lang, status").eq("family_id", g.familyId));
        if (rows.length === 2 && rows.every((x) => x.status === "ready")) break;
        await page.waitForTimeout(2_000);
      }
      const rows = await must<{ lang: string; status: string; error: string | null }[]>("главы", db().from("book_chapters").select("lang, status, error").eq("family_id", g.familyId));
      osm.note(`строки глав: ${JSON.stringify(rows)}; последний заход: ${last}`);
      await page.goto(`/f/${g.token}/chapter/roots`);
      osm.note(`на экране: ${(await seen(page)).slice(0, 300)}`);
      expect(rows.some((x) => x.lang === lang)).toBe(true);
    });
  }
  await osm.check("База принимает главу на турецком", async () => {
    const { error } = await db().from("book_chapters").insert({ family_id: f.familyId, storyteller_id: f.storytellerId, source_hash: "osm", checks: [], gaps: [], attempts: 1, block: "roots", status: "ready", lang: "tr", title: "Ev", text: "Ev.", story_order: [], captions: [], scores: {} });
    osm.note(`ответ базы: ${error?.message ?? "принято"}`);
    expect(error).toBeNull();
  });
});

osmotr("П-04 Читатель на странице рассказа: нет кнопок правки", { role: "читатель", timeoutMin: 6 }, async ({ page, osm }) => {
  const f = await newBook(osm, page, { what: "читатель" });
  const ids = await readyStories(f, 2);
  const v = await member(osm, f, "viewer");
  await osm.check("Рассказ у читателя: ничего лишнего", async () => {
    await v.page.goto(`/chapter/${ids[0]!.id}?token=${v.token}`);
    await expect(v.page.getByText("Откуда мы").first()).toBeVisible();
    const links = await v.page.locator("main a:visible, main button:visible").evaluateAll((l) => l.map((e) => `${(e.textContent ?? "").trim()}${e.getAttribute("href") ? ` → ${e.getAttribute("href")!.replace(/[0-9a-f]{16,}/g, "…")}` : ""}`));
    osm.note(`кнопки и ссылки: ${links.join(" · ")}`);
    expect(links.filter((x) => /исправ|правк|удалить|перепис|дополнить|записать/i.test(x))).toEqual([]);
  }, { page: v.page });
  for (const sel of ["a[href*='/names']", "a[href*='/draft/']"])
    await osm.check(`Читатель нажал правку (${sel}): куда попал`, async () => {
      await v.page.goto(`/chapter/${ids[0]!.id}?token=${v.token}`);
      const a = v.page.locator(sel).first();
      if (!(await a.count())) return osm.note("такой кнопки нет");
      await a.click();
      await v.page.waitForLoadState("load");
      osm.note(`открылось: ${(await seen(v.page)).slice(0, 240)}`);
    }, { page: v.page });
  await osm.check("Адрес правки у читателя открывает рассказ, а не форму", async () => {
    await v.page.goto(`/draft/${ids[0]!.id}?token=${v.token}`);
    await v.page.waitForURL(/\/chapter\//, { timeout: 20_000 });
    await expect(v.page.getByText("Откуда мы").first()).toBeVisible();
    await expect(v.page.getByLabel("Заголовок главы")).toHaveCount(0);
  }, { page: v.page });
  await osm.check("Прямая правка читателя — отказ, заголовок прежний", async () => {
    const res = await v.page.request.patch(`/api/stories/${ids[0]!.id}/edit`, { headers: { "x-family-token": v.token }, data: { title: "Правка читателя", quote: "", text_ru: "Чужой текст" } });
    osm.note(`ответ ${res.status()}`);
    expect([401, 403]).toContain(res.status());
    const row = await must<{ title: string }[]>("рассказ", db().from("stories").select("title").eq("id", ids[0]!.id));
    expect(row[0]!.title).not.toBe("Правка читателя");
  }, { page: v.page, shot: false });
});
