// Б3-3, область 10: «Голос вопросов» — 10-96…10-104, П-17. Стенд — заглушка ИИ, денег нет.
// «Сохранить стиль» не нажимаем (вся озвучка заново), перенос в прод — тоже.
import { randomUUID } from "node:crypto";
import { test, type Page } from "@playwright/test";
import { db, expect, must, press, team, settle } from "../b33";
import { osmotr } from "../stand";

test.describe.configure({ mode: "default" });

const flat = (s: string) => s.replace(/\s+/g, " ").trim();
const idle = (p: Page) => settle(p);
const progress = async (p: Page) => flat(await p.locator("[data-server-progress]").innerText());

osmotr("10-96…10-104 Голос вопросов", { role: "лаборатория", timeoutMin: 20 }, async ({ osm }) => {
  const { page: p } = await team(osm, "lab", "/admin/voice");
  const pickers = p.locator("[data-take-picker]");
  await osm.check("10-96: экран «Голос вопросов»", async () => {
    await p.goto("/admin/voice");
    await expect(p.getByRole("heading", { name: "Голос вопросов" })).toBeVisible();
    osm.note(`выбор моделей: ${await p.getByRole("button", { name: /пробы|скорость/i }).count()}; доли: ${flat((await p.locator("[data-share]").allInnerTexts()).join(" | "))}`);
    osm.note(`цена: ${flat(await p.locator("#cost").innerText()).slice(0, 500)}`);
    osm.note(`единый голос: ${flat(await p.locator("#unity").innerText().catch(() => "нет")).slice(0, 300)}`);
  }, { page: p });
  await osm.check("10-96: «Как прозвучали вопросы» и «Цена» на экране", async () => p.locator("#share").scrollIntoViewIfNeeded(), { page: p });
  await osm.check("10-97: диктор аудиокниги", async () => {
    const box = p.locator("[data-narrator]");
    osm.note(`сейчас: ${await box.getAttribute("data-narrator")}; стиль: ${flat(await p.locator("label[for=style]").innerText())}`);
    await box.locator('input[value="f"]').check();
    // 3А: без отметки «Да, этим голосом зазвучат все новые аудиокниги» браузер не отправляет форму
    await box.getByRole("button", { name: "Сохранить диктора" }).click();
    expect(await box.locator("[name=confirm]").evaluate((e) => (e as HTMLInputElement).validity.valueMissing)).toBe(true);
    await box.locator("[name=confirm]").check();
    osm.note(await press(p, box.getByRole("button", { name: "Сохранить диктора" })));
    await p.goto("/admin/voice");
    osm.note(`после: ${await box.getAttribute("data-narrator")}`);
    expect(await box.getAttribute("data-narrator")).toBe("f");
    await box.locator('input[value="auto"]').check();
    await box.locator("[name=confirm]").check();
    osm.note(`обратно: ${await press(p, box.getByRole("button", { name: "Сохранить диктора" }))}`);
  }, { page: p });
  await osm.check("Весь список без отбора: как быстро отвечает", async () => {
    for (const q of ["", "?lang=ko"]) {
      const t0 = Date.now();
      await p.goto(`/admin/voice${q}`);
      await p.waitForTimeout(3_000);
      const n = await p.evaluate(() => document.querySelectorAll("*").length);
      const radio = await p.locator('[data-narrator] input[value="m"]').boundingBox();
      if (!radio) { osm.note(`${q || "весь"}: узлов ${n}, переключателя не видно`); continue; }
      await p.evaluate(() => {
        const w = window as unknown as { __t: number[] };
        w.__t = [];
        addEventListener("pointerdown", (e) => requestAnimationFrame(() => setTimeout(() => w.__t.push(Math.round(performance.now() - e.timeStamp)))), true);
      });
      await p.evaluate((y) => scrollTo(0, y), Math.max(0, radio.y - 300));
      for (const v of ["m", "f", "auto"]) {
        const r = (await p.locator(`[data-narrator] input[value="${v}"]`).boundingBox())!;
        await p.mouse.click(r.x + r.width / 2, r.y + r.height / 2);
        await p.waitForTimeout(700);
      }
      osm.note(`${q || "весь"}: узлов ${n}, открылась за ${Date.now() - t0 - 5_100} мс, ответ на нажатие мышью: ${await p.evaluate(() => (window as unknown as { __t: number[] }).__t.join(", "))} мс`);
    }
  }, { page: p });
  await osm.check("10-98: «Запустить на сервере» → «Остановить» → «Продолжить»", async () => {
    await p.goto("/admin/voice?lang=ko#library");
    await idle(p);
    osm.note(`до: ${await progress(p)}`);
    await p.getByRole("button", { name: /Запустить на сервере|Продолжить на сервере/ }).click();
    const stop = p.getByRole("button", { name: "Остановить", exact: true }).first();
    await expect(stop).toBeVisible({ timeout: 30_000 });
    await p.waitForTimeout(6_000);
    osm.note(`идёт: ${await progress(p)}`);
    await osm.step("Сервер озвучивает", async () => undefined, { page: p });
    const heavy = await p.evaluate(async () => {
      const t = performance.now();
      for (let i = 0; i < 10; i++) await new Promise((r) => requestAnimationFrame(r));
      return `узлов на странице ${document.querySelectorAll("*").length}, проигрывателей ${document.querySelectorAll("audio").length}, 10 кадров за ${Math.round(performance.now() - t)} мс`;
    });
    osm.note(heavy);
    const clicked = await stop.click({ timeout: 30_000 }).then(() => "нажалась сразу").catch(() => "за 30 с мышью не нажалась");
    osm.note(`«Остановить»: ${clicked}`);
    if (clicked.startsWith("за")) await stop.evaluate((e: HTMLElement) => e.click(), undefined, { timeout: 10_000 }).catch(() => osm.note("кнопки уже нет: сервер закончил"));
    await p.waitForTimeout(8_000);
    const a = await progress(p);
    await osm.step("После «Остановить»", async () => undefined, { page: p });
    await p.waitForTimeout(8_000);
    osm.note(`остановлено: ${a}; через 8 с: ${await progress(p)}`);
    const go = p.getByRole("button", { name: /на сервере/ });
    osm.note(`кнопка: ${flat((await go.allInnerTexts()).join(" | "))}`);
    await go.first().click();
    await p.waitForTimeout(3_000);
    await p.goto("/admin"); // закрытая вкладка не мешает
    await p.waitForTimeout(45_000);
    await p.goto("/admin/voice?lang=ko#library");
    osm.note(`после ухода со страницы на 45 с: ${await progress(p)}`);
  }, { page: p });
  await osm.check("Библиотека готова или почти", async () => {
    for (let i = 0; i < 24; i++) {
      const t = await progress(p);
      if (/осталось 0\b/.test(t)) break;
      await p.waitForTimeout(10_000);
      if (i % 6 === 5) await p.goto("/admin/voice?lang=ko#library");
    }
    osm.note(await progress(p));
  }, { page: p });
  // отметки проверки и судьи — как после живой проверки: заглушка их не ставит
  const clips = await must<{ hash: string; take: number; text: string }[]>("дубли", db().from("voice_clips").select("hash, take, text").eq("kind", "library").eq("status", "ready").order("text").limit(30));
  osm.note(`готовых дублей взято: ${clips.length}`);
  if (clips.length > 5) {
    await must("не прошёл", db().from("voice_clips").update({ check_status: "fail", check_note: "лишнее слово · распознано: «выдумка»" }).eq("hash", clips[0]!.hash));
    await must("на слух", db().from("voice_clips").update({ check_status: "fail", check_note: "на слух: культурное слово · распознано: «наурыз»" }).in("hash", [clips[4]!.hash, clips[8]?.hash ?? clips[5]!.hash]));
    await must("судья", db().from("voice_clips").update({ judge_native: 2 }).eq("hash", clips[12]?.hash ?? clips[2]!.hash));
  }
  await osm.check("10-100: фильтры «Слушать»", async () => {
    for (const q of ["check=fail", "ear=1", "judge=low", "sort=worst", "lang=ko", "lang=kk&layer=question"]) {
      await p.goto(`/admin/voice${q ? `?${q}` : ""}#listen`);
      osm.note(`${q || "без фильтра"}: ${flat(await p.locator("[data-listen-shown]").innerText()).slice(0, 170)}`);
    }
    await p.goto("/admin/voice?ear=1#listen");
    osm.note(`подписи: ${flat((await p.locator("[data-listen-filter] label").allInnerTexts()).slice(2).join(" | "))}`);
  }, { page: p });
  await osm.check("10-100: проигрыватель", async () => {
    await p.goto("/admin/voice?lang=ko#listen");
    await idle(p);
    const box = p.locator("#listen");
    const line = async () => flat(await box.innerText()).slice(-260);
    await box.getByRole("button", { name: /Слушать подряд/ }).click();
    await p.waitForTimeout(1_200);
    osm.note(`играет: ${await line()}; элементов звучит: ${await p.evaluate(() => [...document.querySelectorAll("audio")].filter((a) => !a.paused).length)}`);
    await osm.step("Слушать подряд", async () => undefined, { page: p });
    for (const name of [/Следующая/, /Предыдущая/, /Пауза/, /С начала/]) {
      const b = box.getByRole("button", { name });
      const can = (await b.count()) > 0 && (await b.isEnabled());
      if (can) await b.click();
      await p.waitForTimeout(500);
      osm.note(`${name.source}: ${can ? "нажата" : "недоступна"}`);
    }
    const reset = p.getByRole("link", { name: "Сбросить" });
    await reset.click();
    await p.waitForURL((u) => !u.search);
  }, { page: p });
  await osm.check("10-101: другой дубль и снятие выбора", async () => {
    await p.goto("/admin/voice?lang=ko#listen");
    await idle(p);
    const one = pickers.first();
    await one.scrollIntoViewIfNeeded();
    osm.note(`до: ${flat(await one.innerText()).slice(-160)}`);
    await one.getByRole("radio").nth(1).click();
    await expect(one).toContainText(/Сохранено: играет вариант 2/);
    osm.note(`после: ${flat(await one.innerText()).slice(-160)}`);
    await osm.step("Дубль выбран", async () => undefined, { page: p });
    const off = one.getByRole("button", { name: /Снять|выбор/i });
    osm.note(`кнопок снять выбор: ${await off.count()}`);
    if (await off.count()) {
      await off.first().click();
      await p.waitForTimeout(1_500);
      osm.note(`без выбора: ${flat(await one.innerText()).slice(-200)}`);
    }
  }, { page: p });
  for (const turn of [1, 2]) {
    await osm.check(`П-17 / 10-102: «👎 Плохо» и фильтр «проверить на слух», раз ${turn}`, async () => {
      await p.goto("/admin/voice?ear=1&sort=worst#listen");
      await idle(p);
      const was = flat(await p.locator("[data-listen-shown]").innerText()).slice(0, 120);
      const f = p.locator("[data-bad-form]").first();
      osm.note(`причины: ${flat((await f.locator("option").allInnerTexts()).join(", "))}`);
      await f.locator("select[name=mark]").selectOption({ index: 1 });
      const text = await press(p, f.getByRole("button", { name: /Плохо/ }));
      // iPhone: ответ пришёл, а страница ещё в «Сохраняем…» — ждём новую; галочку берём из отбора: такое же скрытое поле есть и в формах фраз
      await p.waitForURL(/[?&](ok|err)=/, { timeout: 30_000 });
      await idle(p);
      const q = [...new URL(p.url()).searchParams.keys()].join(",");
      osm.note(`${text}; было «${was}», стало «${flat(await p.locator("[data-listen-shown]").innerText()).slice(0, 120)}»; в адресе: ${q}`);
      osm.note(`галочка «проверить на слух»: ${await p.locator("input[type=checkbox][name=ear]").isChecked()}, «худшие сверху»: ${await p.locator("input[type=checkbox][name=sort]").isChecked()}`);
      const n = await db().from("quality_findings").select("id", { count: "exact", head: true }).eq("component", "voice");
      osm.note(`находок «голос»: ${n.count}`);
    }, { page: p });
  }
  await osm.check("10-102 / 10-99: «Синтезировать заново»", async () => {
    await p.goto("/admin/voice?lang=ko#listen");
    osm.note(await press(p, p.getByRole("button", { name: "Озвучить заново" }).first()));
    await p.goto("/admin/voice?lang=ko");
    osm.note(await progress(p));
  }, { page: p });
  await osm.check("10-99: старые файлы, повтор ошибок", async () => {
    // #2065 (PR #2088): кнопка есть, только пока есть записи до студийной обработки
    const old = p.getByRole("button", { name: /Обработать старые файлы/ });
    osm.note(`старых записей нет, кнопок «Обработать»: ${await old.count()}`);
    if (clips[1]) await must("старая запись", db().from("voice_clips").update({ audio_version: 0 }).eq("hash", clips[1]!.hash));
    await p.goto("/admin/voice?lang=ko");
    await expect(old).toBeVisible();
    osm.note(`старые: ${await press(p, old)}`);
    osm.note(`после обработки кнопок: ${await old.count()}`);
    osm.note(`кнопки: ${flat((await p.locator("header button, #library button").filter({ visible: true }).allInnerTexts()).slice(0, 8).join(" | "))}`);
  }, { page: p });
  await osm.check("10-104: «Какие фразы надо пересинтезировать»", async () => {
    // одна фраза «сделана другим голосом»: так выглядит расхождение после смены голоса
    if (clips[20]) await must("другой голос", db().from("voice_clips").update({ used_model: "drugaya-model" }).eq("hash", clips[20]!.hash));
    if (clips[20]) await must("другой голос", db().from("voice_clips").update({ used_model: "drugaya-model", voice: "Charon" }).eq("text", clips[20]!.text));
    await p.goto("/admin/voice?lang=ko");
    osm.note(flat(await p.locator("#unity").innerText()).slice(0, 400));
    const more = p.getByText(/Какие фразы надо пересинтезировать/);
    if (!(await more.count())) return;
    await more.click();
    const a = p.locator("[data-unity-item] a").first();
    osm.note(flat(await p.locator("[data-unity-item]").first().innerText()));
    await osm.step("Список раскрыт", async () => undefined, { page: p });
    const id = (await a.getAttribute("href"))!.slice(1);
    await a.click();
    await p.waitForTimeout(1_000);
    osm.note(`фраза на экране: ${await p.evaluate((x) => { const e = document.getElementById(x); if (!e) return "нет такой карточки"; const r = e.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0 ? "да" : `нет, ${Math.round(r.top)} px`; }, id)}`);
  }, { page: p });
  await osm.check("10-99: «Пересинтезировать только их»", async () => {
    await p.goto("/admin/voice?lang=ko");
    await idle(p);
    const all = async () => new Map((await must<{ hash: string; updated_at: string; used_model: string | null }[]>("дубли", db().from("voice_clips").select("hash, take, updated_at, used_model").eq("kind", "library").eq("status", "ready").order("hash").limit(1000))).map((c) => [c.hash, c]));
    const was = await all();
    osm.note(`с чужой моделью до: ${(await db().from("voice_clips").select("hash", { count: "exact", head: true }).eq("used_model", "drugaya-model")).count}`);
    await p.locator("[data-resynth] summary").click();
    await p.getByRole("button", { name: "Да, озвучить" }).click();
    await p.waitForTimeout(2_000);
    osm.note(`сразу: ${flat(await p.locator("#unity").innerText()).slice(0, 300)}`);
    await osm.step("Пересинтез идёт", async () => undefined, { page: p });
    await p.waitForTimeout(40_000);
    await p.goto("/admin/voice?lang=ko");
    osm.note(`потом: ${flat(await p.locator("#unity").innerText()).slice(0, 300)}`);
    const now = await all();
    osm.note(`с чужой моделью после: ${(await db().from("voice_clips").select("hash", { count: "exact", head: true }).eq("used_model", "drugaya-model")).count}; из первой тысячи дублей пропало ${[...was.keys()].filter((h) => !now.has(h)).length}, другими стали ${[...was].filter(([h, c]) => now.get(h) && now.get(h)!.updated_at !== c.updated_at).length}`);
  }, { page: p });
});

osmotr("10-103 Слова семьи в «Голосе»", { role: "лаборатория" }, async ({ page, osm }) => {
  const { page: p } = await team(osm, "lab", "/admin/voice");
  await osm.check("10-103: слова закрытой семьи скрыты", async () => {
    const s = await osm.start({ what: "Слова", page });
    await must("слово", db().from("family_entities").insert({ family_id: s.id, kind: "person", name_ru: "Скрытоимя", source: "auto" }));
    await p.goto(`/admin/voice?family=${s.id}#words`);
    osm.note(flat(await p.locator("#words").innerText()).slice(-400));
    expect(await p.content()).not.toContain("Скрытоимя");
    await p.locator("#words").scrollIntoViewIfNeeded();
  }, { page: p });
  await osm.check("10-103: слова открытой (демо) семьи: заполнить, исправить, послушать, сохранить", async () => {
    const id = randomUUID();
    await must("демо-семья", db().from("families").insert({ id, name: "Осмотр Б3-3 · произношение", access_token: id.replace(/-/g, "").repeat(2), is_demo: true }));
    await must("слово", db().from("family_entities").insert({ family_id: id, kind: "person", name_ru: "Ёжанна", source: "auto" }));
    await p.goto(`/admin/voice?family=${id}#words`);
    osm.note(`заполнить: ${await press(p, p.getByRole("button", { name: /Заполнить произношение/ }))}`);
    await p.waitForURL(/[?&](ok|err)=/, { timeout: 90_000 }); // страница «Голос» тяжёлая: ответ приходит переходом, набранное до него пропадёт вместе со старой страницей
    const say = p.getByLabel("Как произносить: Ёжанна");
    await expect(say).toBeVisible();
    osm.note(`форма: ${await say.inputValue()}`);
    await say.fill("ёжа+нна");
    const row = say.locator("xpath=ancestor::*[.//button[contains(., 'послушать')]][1]");
    osm.note(`кнопки: ${flat((await row.getByRole("button").allInnerTexts()).join(" | "))}`);
    await row.getByRole("button", { name: /послушать/ }).first().click({ timeout: 10_000 });
    await p.waitForTimeout(2_500);
    osm.note(`после «послушать»: ${flat(await row.innerText()).slice(0, 200)}`);
    await row.getByRole("button", { name: /Сохранить/ }).first().click({ timeout: 10_000 });
    await p.waitForTimeout(2_000);
    osm.note(flat(await p.locator("#words").innerText()).slice(-300));
    const w = await must<{ say: string; source: string }[]>("слова", db().from("family_word_voice").select("say, source").eq("family_id", id));
    osm.note(`в базе: ${w.map((x) => `${x.say}/${x.source}`).join(", ")}`);
    await expect(say).toBeVisible(); // список перерисовывается после «Сохранить»
    await p.locator("#words").scrollIntoViewIfNeeded();
  }, { page: p });
});
