// Б3-1, третий заход: строки, где готовый тест проверял другое.
import type { Page } from "@playwright/test";
import { E2E_ENV } from "../../env";
import { SAVED_ANY, SAVED_WAIT } from "../../support";
import { chapters, db, member, mic, must, newBook, orders, readyStories, seen, signedIn, type Family } from "../b31";
import { expect, osmotr } from "../stand";

const h1 = (p: Page) => p.getByRole("heading", { level: 1 });
async function openRecord(page: Page, token: string) {
  await page.goto(`/record/${token}`);
  await expect(h1(page)).toBeVisible({ timeout: 40_000 });
  await page.locator('input[type="file"]').first().waitFor({ state: "attached", timeout: 40_000 });
}

osmotr("1-34 Микрофон запрещён, потом разрешён: подсказка, файл, запись идёт", { role: "рассказчик", timeoutMin: 5 }, async ({ page, osm }) => {
  await mic(page, 8);
  // Запрет живёт в sessionStorage: «разрешил в настройках» — убрать пометку и вернуться на страницу.
  await page.addInitScript(() => {
    localStorage.setItem("ks:mic-hint-hidden", "1");
    const ask = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
    navigator.mediaDevices.getUserMedia = async (c) => {
      if (!sessionStorage.getItem("osm:mic-ok")) throw new DOMException("нет доступа", "NotAllowedError");
      return ask(c);
    };
  });
  const f = await newBook(osm, page, { what: "микрофон запрещён" });
  await osm.step("Запретил микрофон, «Начать запись»", async () => {
    await openRecord(page, f.token);
    await page.getByRole("button", { name: "Начать запись" }).click();
    await page.waitForTimeout(1_500);
  });
  await osm.check("Экран говорит, как разрешить микрофон, и предлагает файл", async () => {
    const text = await seen(page);
    const at = text.search(/микрофон/i);
    osm.note(`на экране: ${text.slice(Math.max(0, at - 60), at + 260)}`);
    expect(text).toMatch(/микрофон/i);
    await expect(page.getByText(/загрузить запись/i).first()).toBeVisible();
  });
  await osm.step("Разрешил в настройках, вернулся на страницу, записал", async () => {
    await page.evaluate(() => sessionStorage.setItem("osm:mic-ok", "1"));
    await page.reload();
    await page.getByRole("button", { name: "Начать запись" }).click();
    await page.waitForTimeout(6_000);
    await page.getByRole("button", { name: "Готово" }).click();
  });
  await osm.check("Рассказ отправлен и лежит в книге", async () => {
    await page.getByRole("button", { name: "Отправить рассказ" }).click();
    await expect(page.getByText(SAVED_ANY)).toBeVisible(SAVED_WAIT);
    const rows = await must<{ id: string }[]>("рассказы", db().from("stories").select("id").eq("family_id", f.familyId).neq("status", "skipped"));
    expect(rows.length).toBeGreaterThan(0);
  });
});

// ── языки, имена, правка главы: s2, вторая часть ──

const TEXTS: Record<string, { title: string; text: string }> = {
  ru: { title: "Дом у реки", text: "Мы жили в доме у реки.\n\nУтром пахло хлебом.\n\nПапа чинил лодку." },
  kk: { title: "Өзен бойындағы үй", text: "Біз өзен бойындағы үйде тұрдық.\n\nТаңертең нанның иісі шығатын.\n\nӘкем қайық жөндейтін, ғажап еді." },
  ko: { title: "강가의 집", text: "우리는 강가의 집에서 살았습니다.\n\n아침마다 빵 냄새가 났습니다.\n\n아버지는 배를 고치셨습니다." },
};
async function roots(f: Family, langs: string[], storyIds: string[]) {
  await chapters(f, langs.map((lang, i) => ({ lang, ...TEXTS[lang]!, story_order: storyIds, scores: i ? { from: langs[0] } : { origin: langs[0] } })));
}

osmotr("2-17 Третий язык куплен: что стало с готовой главой и PDF", { role: "владелец", timeoutMin: 8 }, async ({ page, osm }) => {
  const f = await newBook(osm, page, { what: "третий язык в главе", packs: "koryo", book: "ru,ko" });
  // Четыре разных рассказа: после покупки главу собирают заново, а из одного короткого её не связывают (#530).
  const list = await readyStories(f, 4, { own: true, extra: { block: "roots" } });
  await roots(f, ["ru", "ko"], list.map((x) => x.id));
  const url = `/f/${f.token}/chapter/roots`;
  const tabs = page.getByTestId("chapter-langs").first().getByRole("tab");
  await osm.check("До покупки: в главе две вкладки", async () => {
    await page.goto(url);
    await page.waitForTimeout(2_000);
    osm.note(`вкладки: ${(await tabs.allInnerTexts()).join(" | ")}`);
    await expect(tabs).toHaveCount(2, { timeout: 10_000 });
  });
  await osm.step("Купил казахский (демо)", async () => {
    await page.goto(`/checkout/${f.token}/lang?add=kk`);
    await page.getByRole("checkbox", { name: "Согласен" }).check();
    await page.getByTestId("lang-pay").click();
    await expect(page.getByText("Оплачено (демо) ✓")).toBeVisible({ timeout: 30_000 });
  });
  // Глава заведена руками, отпечаток рассказов у неё не настоящий: после покупки её честно собирают заново. Пока идёт сборка, семья видит
  // рассказы и слова о сборке, пустого экрана нет. Остаётся ли на месте глава, собранная самим продуктом, — в досмотре (#2093).
  await osm.check("Сразу после покупки: глава на месте или собирается, рассказы читаются", async () => {
    await page.goto(url);
    await page.waitForTimeout(2_000);
    osm.note(`вкладки: ${(await tabs.allInnerTexts()).join(" | ")}; на экране: ${(await seen(page)).slice(0, 400)}`);
    await expect(page.getByTestId("chapter-text-ru").or(page.getByText("Пока можно читать рассказы ниже")).first()).toBeVisible({ timeout: 5_000 });
  });
  await osm.check("Через две минуты в главе есть казахский", async () => {
    const until = Date.now() + 120_000;
    let names: string[] = [];
    while (Date.now() < until) {
      await page.request.post("/api/cron/tick", { headers: { authorization: `Bearer ${E2E_ENV.CRON_SECRET}` }, timeout: 60_000 }).catch(() => undefined);
      await page.goto(url);
      await page.waitForTimeout(1_500);
      names = await tabs.allInnerTexts();
      if (names.includes("Қазақша")) break;
      await page.waitForTimeout(6_000);
    }
    const rows = await must<{ lang: string; status: string }[]>("главы", db().from("book_chapters").select("lang, status").eq("family_id", f.familyId));
    osm.note(`вкладки: ${names.join(" | ") || "нет"}; в базе: ${rows.map((r) => `${r.lang} ${r.status}`).join(", ")}; на экране: ${(await seen(page)).slice(0, 300)}`);
    expect(names).toEqual(expect.arrayContaining(["Русский", "Қазақша"]));
    // Корейский переводит заглушка, и её ответ проверку перевода не проходит (в базе «ko failed»): тогда вкладки нет, книга показывает
    // переводы рассказов (lib/book/assemble/job.ts). Живой корейский — в досмотре. Любая другая пропажа вкладки — ошибка.
    if (!names.includes("한국어")) expect(rows.find((r) => r.lang === "ko")?.status, "корейская вкладка пропала").toBe("failed");
  });
});

osmotr("2-18 Рассказчик по ссылке не может докупить язык", { role: "рассказчик", timeoutMin: 6 }, async ({ osm }) => {
  const own = await signedIn(osm);
  const f = await newBook(osm, own, { what: "язык рассказчиком" });
  const [story] = await readyStories(f, 1, { block: "roots" });
  await roots(f, ["ru"], [story!.id]);
  const p = await osm.person();
  await osm.check("Адрес оплаты языка: платит владелец", async () => {
    await p.goto(`/checkout/${f.token}/lang?add=kk`);
    osm.note((await seen(p)).slice(0, 300));
    await expect(p.getByTestId("lang-pay")).toHaveCount(0);
    await expect(p.locator("body")).toContainText(/владел/i);
  }, { page: p });
  await osm.check("Прямой запрос на оплату — отказ", async () => {
    const res = await p.request.post(`/api/families/${f.token}/langs/add`, { data: { lang: "kk", agree: true } });
    osm.note(`ответ ${res.status()}`);
    expect([401, 403]).toContain(res.status());
    expect(await orders(f)).toEqual([]);
  }, { page: p, shot: false });
});

osmotr("2-25 Абзац главы: пустой возвращает прежний, длинный не теряется", { role: "соавтор", timeoutMin: 5 }, async ({ page, osm }) => {
  const f = await newBook(osm, page, { what: "абзац два" });
  const [story] = await readyStories(f, 1, { block: "roots" });
  await roots(f, ["ru"], [story!.id]);
  const box = page.getByTestId("chapter-edit");
  const edit = async (text: string, paste = false) => {
    await page.goto(`/f/${f.token}/chapter/roots`);
    await box.locator("summary").click({ timeout: 15_000 });
    await page.getByTestId("chapter-para-edit-1").click({ timeout: 15_000 });
    const area = page.getByTestId("chapter-edit-text");
    await area.fill(paste ? "" : text);
    if (paste) { await area.focus(); await page.keyboard.insertText(text); }
    const kept = (await area.inputValue()).length;
    await page.getByTestId("chapter-edit-save").click();
    await expect(page.getByTestId("chapter-edit-result")).toBeVisible({ timeout: 15_000 });
    osm.note(`в поле ${kept} знаков; сообщение: «${(await page.getByTestId("chapter-edit-result").innerText()).trim()}»`);
  };
  await osm.step("Поправил абзац", async () => edit("Утром пахло пирогами."));
  await osm.check("Пустой абзац возвращает прежний текст", async () => {
    await edit("");
    await page.reload();
    await expect(page.getByTestId("section-page")).toContainText("Утром пахло хлебом.");
  });
  await osm.check("4 200 знаков: текст остаётся в поле целиком, сказано сократить, «Сохранить» ждёт", async () => {
    await page.goto(`/f/${f.token}/chapter/roots`);
    await box.locator("summary").click({ timeout: 15_000 });
    await page.getByTestId("chapter-para-edit-1").click({ timeout: 15_000 });
    const area = page.getByTestId("chapter-edit-text");
    await area.fill("");
    await area.focus();
    await page.keyboard.insertText("Долгая история. ".repeat(263).slice(0, 4_199) + "!");
    expect((await area.inputValue()).length, "лишнее не обрезано молча").toBe(4_200);
    const long = page.getByTestId("chapter-edit-long");
    await expect(long).toBeVisible();
    osm.note(`сообщение: «${(await long.innerText()).trim()}»`);
    await expect(long).toContainText(/4\s?000/);
    await expect(page.getByTestId("chapter-edit-save")).toBeDisabled();
    await area.fill("Коротко и сохранилось.");
    await page.getByTestId("chapter-edit-save").click();
    await expect(page.getByTestId("chapter-edit-result")).toBeVisible({ timeout: 15_000 });
    await page.reload();
    await expect(page.getByTestId("section-page")).toContainText("Коротко и сохранилось.");
  });
});

osmotr("2-27 Читатель: решения, рецепты и прямые запросы", { role: "читатель", timeoutMin: 6 }, async ({ page, osm }) => {
  const f = await newBook(osm, page, { what: "читатель решения" });
  const list = await readyStories(f, 1, { block: "roots", extra: { title: "Уштобе, сорок первый", facts: [{ type: "date", year: 1941, value: "сорок первый" }] } });
  await must("анкета", db().from("storytellers").update({ birth_year: 1940 }).eq("id", f.storytellerId));
  await roots(f, ["ru"], [list[0]!.id]);
  const [who] = await must<{ id: string }[]>("имя", db().from("family_entities").insert({ family_id: f.familyId, kind: "person", name_ru: "Анна Петровна", story_ids: [list[0]!.id], source: "auto" }).select("id"));
  const { page: p, token } = await member(osm, f, "viewer");
  for (const [title, path] of [["Решения", "decisions"], ["Рецепты", "recipes"]] as const)
    await osm.check(`${title}: читается, кнопок правки нет`, async () => {
      const res = await p.goto(`/f/${token}/${path}`);
      const words = (await p.locator("main").locator("button, a").evaluateAll((els) => els.map((e) => (e.textContent ?? "").replace(/\s+/g, " ").trim()))).filter(Boolean);
      osm.note(`ответ ${res?.status()}; кнопки и ссылки: ${words.join(" | ").slice(0, 700)}`);
      expect(words.filter((w) => /Исправить|верное|Это тот же|^Добавить|Как в (рассказе|анкете)|Оставить как есть|Поправить|Не печатать|Записать.*рецепт/.test(w))).toEqual([]);
    }, { page: p });
  await osm.check("Прямые запросы на правку — отказ", async () => {
    const got: string[] = [];
    const add = (what: string, r: { status(): number }) => got.push(`${what}: ${r.status()}`);
    add("имя", await p.request.patch(`/api/families/${token}/entities/${who!.id}`, { data: { name_ru: "Чужая правка", name_ko: null, description: null } }));
    add("новое имя", await p.request.post(`/api/families/${token}/entities`, { data: { kind: "person", name_ru: "Чужое имя", name_ko: null, description: null } }));
    add("решение", await p.request.post(`/api/families/${token}/decisions`, { data: { action: "confirm", type: "entity", id: who!.id } }));
    add("рассказ", await p.request.patch(`/api/stories/${list[0]!.id}/edit`, { headers: { "x-family-token": token }, data: { title: "Чужая правка", quote: "", text_ru: "Чужой текст" } }));
    osm.note(got.join(", "));
    expect(got.filter((g) => !/40[134]$/.test(g))).toEqual([]);
    expect((await must<{ name_ru: string }[]>("имена", db().from("family_entities").select("name_ru").eq("family_id", f.familyId))).map((n) => n.name_ru)).toEqual(["Анна Петровна"]);
  }, { page: p, shot: false });
});

osmotr("2-29 «Это тот же…»: в словаре, главе и на древе остался один", { role: "соавтор", timeoutMin: 5 }, async ({ page, osm }) => {
  const f = await newBook(osm, page, { what: "объединить два" });
  const list = await readyStories(f, 2, { block: "roots" });
  await chapters(f, [{ lang: "ru", title: "Два соседа", text: "Кузьма Лоскутов чинил лодки.\n\nКозьма Лоскутов играл на гармони.", story_order: list.map((s) => s.id) }]);
  await must("имена", db().from("family_entities").insert([
    { family_id: f.familyId, kind: "person", name_ru: "Кузьма Лоскутов", story_ids: [list[0]!.id], source: "auto" },
    { family_id: f.familyId, kind: "person", name_ru: "Козьма Лоскутов", story_ids: [list[1]!.id], source: "auto" },
  ]));
  const card = (name: string) => page.locator("main li").filter({ has: page.locator("p", { hasText: name }) });
  await osm.step("«Это тот же…» → «Объединить» → «Да, объединить»", async () => {
    await page.goto(`/f/${f.token}/names`);
    await card("Козьма Лоскутов").first().getByRole("button", { name: "Это тот же…" }).click();
    await page.locator("main li select").selectOption({ label: "Кузьма Лоскутов" });
    await page.getByRole("button", { name: "Объединить", exact: true }).click();
    await page.getByRole("button", { name: "Да, объединить" }).click();
    await expect(card("Козьма Лоскутов")).toHaveCount(0, { timeout: 20_000 });
    await expect(card("Кузьма Лоскутов")).toHaveCount(1);
  });
  await osm.check("После перезагрузки в словаре одна запись", async () => {
    await page.reload();
    await expect(card("Кузьма Лоскутов")).toHaveCount(1);
    await expect(card("Козьма Лоскутов")).toHaveCount(0);
  });
  await osm.check("В главе одно имя, оба рассказа целы", async () => {
    await page.goto(`/f/${f.token}/chapter/roots`);
    osm.note(`на экране: ${(await page.getByTestId("section-page").innerText()).replace(/\s+/g, " ").slice(0, 300)}`);
    await expect(page.getByTestId("section-page")).toContainText("Кузьма Лоскутов играл на гармони", { timeout: 10_000 });
    await expect(page.getByTestId("section-page")).not.toContainText("Козьма");
    expect((await must<{ status: string }[]>("рассказы", db().from("stories").select("status").eq("family_id", f.familyId))).map((s) => s.status)).toEqual(["ready", "ready"]);
  });
  await osm.check("Древо: второго имени нет", async () => {
    await page.goto(`/f/${f.token}/tree`);
    await expect(page.locator("main").first()).toBeVisible();
    await page.waitForTimeout(1_500);
    expect(await seen(page)).not.toMatch(/Козьма/);
  });
});

osmotr("1-36 Вернулся позже: слова о продолжении и тот же вопрос", { role: "рассказчик", timeoutMin: 4 }, async ({ page, osm }) => {
  const f = await newBook(osm, page, { what: "продолжить позже", welcome: true });
  await readyStories(f, 1, { block: "roots" });
  let q = "";
  // «Вернулся» — это когда интервью уже открывали: рассказы заведены в базе, а сессию создаёт только первое открытие.
  await osm.step("Открыл ссылку в первый раз и ушёл", async () => {
    await openRecord(page, f.token);
    await page.goto(`/f/${f.token}`);
  });
  await osm.check("Открыл ссылку снова: сказано, что продолжаем", async () => {
    await openRecord(page, f.token);
    await page.waitForTimeout(3_000);
    q = (await h1(page).innerText()).trim();
    osm.note(`на экране: ${(await seen(page)).slice(0, 500)}`);
    await expect(page.locator("body")).toContainText(/Продолжим|остановились|снова вас слышать/i, { timeout: 5_000 });
  });
  const p2 = await osm.person();
  await osm.check("На другом телефоне тот же вопрос", async () => {
    await openRecord(p2, f.token);
    await p2.waitForTimeout(2_000);
    expect((await h1(p2).innerText()).trim()).toBe(q);
  }, { page: p2 });
});

osmotr("1-43 Рассказчик по ссылке у книги с владельцем: заплатить нельзя", { role: "рассказчик", timeoutMin: 5 }, async ({ osm }) => {
  const own = await signedIn(osm);
  const f = await newBook(osm, own, { what: "платит владелец" });
  await readyStories(f, 2, { block: "roots" });
  const p = await osm.person();
  await osm.check("Выбор версии: «платит владелец», кнопки оплаты нет", async () => {
    await p.goto(`/checkout/${f.token}/plan`);
    osm.note(`на экране: ${(await seen(p)).slice(0, 400)}`);
    await expect(p.getByTestId("owner-pays")).toBeVisible();
    await expect(p.getByRole("button", { name: /Оплатить/ })).toHaveCount(0);
  }, { page: p });
  await osm.check("Прямой запрос оплаты отклонён, рассказы на месте", async () => {
    const r = await p.request.post("/api/checkout", { headers: { "x-family-token": f.token }, data: { plan: "digital-3", extras: [], idempotencyKey: crypto.randomUUID() } });
    osm.note(`ответ ${r.status()}: ${(await r.text()).slice(0, 160)}`);
    expect([401, 403]).toContain(r.status());
    expect(await must<{ id: string }[]>("рассказы", db().from("stories").select("id").eq("family_id", f.familyId))).toHaveLength(2);
  }, { page: p, shot: false });
});
