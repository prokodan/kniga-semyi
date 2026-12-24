// Б3-1, подозрения из чтения кода (docs/qa/COVERAGE.md) — мои области. Упавший шаг = подозрение подтвердилось.
import { audioFile, SAVED, SAVED_WAIT } from "../../support";
import { chapters, db, ENGLISH, member, mic, must, newBook, pay, promoCode, readyStories, seen } from "../b31";
import { expect, osmotr } from "../stand";

const HINT = () => localStorage.setItem("ks:mic-hint-hidden", "1");

osmotr("П-01 Рецепт: записал ответ и закрыл вкладку до отправки", { role: "рассказчик", timeoutMin: 6 }, async ({ page, osm }) => {
  await mic(page);
  await page.addInitScript(HINT);
  const f = await newBook(osm, page, { what: "рецепт" });
  await osm.step("Открыл «Рецепт семьи», начал", async () => {
    await page.goto(`/record/${f.token}/recipe`);
    await page.getByTestId("recipe-begin").click();
    await expect(page.getByTestId("recipe-question")).toBeVisible({ timeout: 60_000 });
  });
  await osm.step("Записал ответ, остановил, но не отправил", async () => {
    await page.getByRole("button", { name: "Начать запись" }).click();
    await page.waitForTimeout(6_000);
    await page.getByRole("button", { name: "Готово" }).click();
    await expect(page.getByRole("button", { name: "Отправить ответ" })).toBeVisible();
  });
  await osm.check("Закрыл и открыл снова: запись на месте", async () => {
    await page.goto("about:blank");
    await page.goto(`/record/${f.token}/recipe`);
    await page.getByTestId("recipe-begin").or(page.getByTestId("recipe-question")).first().waitFor();
    if (await page.getByTestId("recipe-begin").isVisible()) await page.getByTestId("recipe-begin").click();
    await expect(page.getByTestId("recipe-question")).toBeVisible({ timeout: 60_000 });
    await expect(page.getByText(/не успели отправить/)).toBeVisible({ timeout: 10_000 });
  });
});

osmotr("№3 Голос родного: записал и закрыл вкладку до отправки", { role: "родной", timeoutMin: 5 }, async ({ page, osm }) => {
  await mic(page);
  await page.addInitScript(HINT);
  const f = await newBook(osm, page, { what: "голос родного" });
  await pay(page, f, "digital-3");
  const link = await page.request.post("/api/voices/link", { headers: { "x-family-token": f.token }, data: {} });
  const { path } = (await link.json()) as { path: string };
  osm.secret(path.split("/").pop()!);
  const consent = async () => {
    await page.getByTestId("voice-name").fill("Анна");
    await page.getByTestId("voice-relation").selectOption({ index: 1 });
    await page.getByTestId("voice-agree").check();
  };
  await osm.step("Ссылка родных: согласие", async () => {
    await page.goto(path);
    await expect(page.getByTestId("voice-consent")).toBeVisible();
    await consent();
  });
  await osm.step("Записал голос, остановил", async () => {
    await page.getByTestId("voice-next").click();
    await expect(page.getByTestId("voice-record")).toBeVisible();
    await page.getByRole("button", { name: "Начать запись" }).click();
    await page.waitForTimeout(6_000);
    await page.getByRole("button", { name: "Готово" }).click();
  });
  await osm.check("Закрыл и открыл снова: запись на месте", async () => {
    await page.goto("about:blank");
    await page.goto(path);
    await consent();
    await page.getByTestId("voice-next").click();
    await expect(page.getByText(/не успели отправить/)).toBeVisible({ timeout: 10_000 });
  });
});

osmotr("П-03 Печать: спрашивают ли, куда и кому везти книгу", { role: "владелец", timeoutMin: 6 }, async ({ page, osm }) => {
  const f = await newBook(osm, page, { what: "печать" });
  await readyStories(f, 6);
  const { page: own, token } = await member(osm, f, "owner");
  const ADDRESS = /адрес|город доставки|получател|телефон для курьера|индекс/i;
  let met = "";
  const look = async (where: string) => {
    const text = await seen(own);
    const fields = await own.locator("input:visible, textarea:visible, select:visible").count();
    const hit = ADDRESS.exec(text)?.[0];
    osm.note(`${where}: полей ${fields}; про адрес: ${hit ? `«${text.slice(Math.max(0, text.search(ADDRESS) - 60), text.search(ADDRESS) + 80)}»` : "ни слова"}`);
    if (hit) met += `${where} `;
  };
  await osm.step("Печатная версия: экран оплаты", async () => { await own.goto(`/checkout/${token}?plan=print-1`); await expect(own.getByRole("button", { name: /Оплатить/ }).first()).toBeVisible(); }, { page: own });
  await look("оплата");
  await osm.step("Оплатил (демо)", async () => { await own.getByRole("button", { name: /Оплатить.*\(демо\)/ }).first().click(); await expect(own.getByRole("heading", { name: /Спасибо!/ })).toBeVisible({ timeout: 30_000 }); }, { page: own });
  await look("после оплаты");
  await osm.step("Настройки книги в кабинете", async () => { await own.goto(`/account/books/${f.familyId}`); await expect(own.getByTestId("order").first()).toBeVisible(); }, { page: own });
  await look("кабинет");
  await osm.check("Адрес доставки где-то спросили", async () => expect(met, "экраны, где есть слово об адресе").not.toBe(""), { page: own });
});

osmotr("П-02 Нет сети: старт, оплата и вопрос говорят по-русски", { role: "семья", timeoutMin: 6 }, async ({ page, osm }) => {
  const f = await newBook(osm, page, { what: "без сети" });
  const ru = async () => {
    const alert = page.getByRole("alert").filter({ hasText: /\S/ }).first();
    await expect(alert).toBeVisible({ timeout: 15_000 });
    const text = (await alert.innerText()).trim();
    osm.note(`сообщение: «${text}»`);
    expect(text).not.toMatch(ENGLISH);
  };
  await osm.check("Оплата без сети: понятная ошибка", async () => {
    await page.goto(`/checkout/${f.token}?plan=digital-1`);
    const go = page.getByRole("button", { name: /Оплатить.*\(демо\)/ }).first();
    await expect(go).toBeEnabled();
    await page.context().setOffline(true);
    await go.click();
    await ru();
  });
  await page.context().setOffline(false);
  await osm.check("«Создать книгу» без сети: понятная ошибка", async () => {
    await page.goto("/start?country=KZ");
    await expect(page.locator("form[data-ready]")).toHaveCount(1);
    await page.getByLabel("Имя, как зовут в семье").fill("Б3-1 Вымышленная Мария");
    await page.getByLabel("Как назовём книгу?").fill(osm.bookName("без сети 2"));
    await page.getByRole("checkbox", { name: /знает, что (его|её|его \(её\)) рассказ записывается/ }).check();
    const later = page.getByTestId("start-email-later");
    if (await later.isVisible().catch(() => false)) await later.click();
    await page.context().setOffline(true);
    await page.getByRole("button", { name: "Создать книгу" }).click();
    await ru();
  });
  await page.context().setOffline(false);
});

osmotr("П-18 Промокод: нажал «Оплатить», пока код проверяется", { role: "семья", timeoutMin: 6 }, async ({ page, osm }) => {
  const code = await promoCode(osm, 20);
  osm.secret(code);
  const f = await newBook(osm, page, { what: "промокод" });
  let held = 0;
  await page.route(/\/api\/(checkout|promo)/, async (route) => {
    const body = route.request().postData() ?? "";
    if (body.includes(code) && !/idempotencyKey/.test(body)) { held++; await new Promise((r) => setTimeout(r, 6_000)); }
    await route.continue().catch(() => undefined);
  });
  await osm.step("Ссылка с промокодом, экран оплаты, код ещё проверяется", async () => {
    await page.goto(`/checkout/promo/${code}`);
    await page.goto(`/checkout/${f.token}?plan=digital-1`);
    await expect(page.getByRole("button", { name: /Оплатить.*\(демо\)/ }).first()).toBeVisible();
  });
  const go = page.getByRole("button", { name: /Оплатить.*\(демо\)/ }).first();
  osm.note(`кнопка во время проверки: «${(await go.innerText()).trim()}», активна: ${await go.isEnabled()}`);
  await osm.check("Нажал сразу: скидка в заказе есть или кнопка подождала", async () => {
    await go.click({ timeout: 20_000 });
    await expect(page.getByRole("heading", { name: /Спасибо!/ })).toBeVisible({ timeout: 40_000 });
    const rows = await must<Record<string, unknown>[]>("заказ", db().from("orders").select("*").eq("family_id", f.familyId));
    const sum = Object.entries(rows[0] ?? {}).filter(([k, v]) => typeof v === "number" && /amount|total|price|sum/.test(k)).map(([k, v]) => `${k}=${v}`).join(", ");
    osm.note(`заказов ${rows.length}: ${sum}; проверок кода задержано ${held}`);
    expect(sum).toMatch(/11920/);
  });
});

osmotr("П-19 Своя книга: виды языков в настройках", { role: "семья", timeoutMin: 5 }, async ({ page, osm }) => {
  const f = await newBook(osm, page, { what: "языки" });
  await readyStories(f, 3);
  await osm.step("Страница книги: блок языка", async () => { await page.goto(`/f/${f.token}`); await expect(page.locator("main")).toBeVisible(); });
  const text = await seen(page);
  osm.note(`блок языка: ${/(Язык книги[^.]{0,160})/i.exec(text)?.[1] ?? "не нашёлся"}`);
  osm.note(`листы и кнопки языка: ${(await page.locator('[data-testid*="lang"]').evaluateAll((l) => l.map((e) => e.getAttribute("data-testid")))).join(", ")}`);
});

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
  await page.route(/\/api\/stories\/[^/]+\/followup/, (r) => (r.request().method() === "GET" ? r.fallback() : r.fulfill({ status: 500, contentType: "application/json", body: '{"error":"internal","message":"Не получилось, попробуйте ещё раз"}' })));
  await osm.step("Экран главы ждёт ответа", async () => {
    await page.goto(`/chapter/${s!.id}?token=${f.token}`);
    await expect(page.getByRole("button", { name: "Собрать без ответа" })).toBeVisible({ timeout: 30_000 });
  });
  await osm.check("Отказ сервера: на экране об этом сказано", async () => {
    await page.getByRole("button", { name: "Собрать без ответа" }).click();
    await page.waitForTimeout(1_500);
    osm.note(`на экране: ${(await seen(page)).slice(0, 400)}`);
    await expect(page.getByText(/не получилось|попробуйте|ошибк|не удалось/i).first()).toBeVisible({ timeout: 5_000 });
  });
});

osmotr("П-27 Ссылка скидки с процентом в коде", { role: "семья" }, async ({ page, osm }) => {
  for (const c of ["50%25", "%2525", "SALE%2550", "%E0%A4%A"])
    await osm.check(`Ссылка /checkout/promo/${c}: не падает`, async () => {
      const r = await page.goto(`/checkout/promo/${c}`);
      osm.note(`ответ ${r?.status()}, пришли на ${new URL(page.url()).pathname}`);
      expect(r?.status() ?? 0).toBeLessThan(500);
    });
});

osmotr("П-05 Сказка 2.0 на турецком: предложена и пишется", { role: "семья", timeoutMin: 6 }, async ({ page, osm }) => {
  const f = await newBook(osm, page, { what: "сказка tr" });
  await must("языки", db().from("families").update({ book_langs: ["ru", "tr"] }).eq("id", f.familyId));
  await readyStories(f, 12);
  const head = { "x-family-token": f.token };
  const buy = await page.request.post("/api/extras/tale", { headers: head, data: { action: "buy", kind: "tale2" } });
  const write = await page.request.post("/api/extras/tale", { headers: head, data: { action: "write" } });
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

osmotr("П-16 Правка главы: подпись турецкой вкладки", { role: "семья", timeoutMin: 5 }, async ({ page, osm }) => {
  const f = await newBook(osm, page, { what: "глава tr" });
  await must("языки", db().from("families").update({ book_langs: ["ru", "tr"] }).eq("id", f.familyId));
  const ids = await readyStories(f, 1, { block: "roots" });
  await chapters(f, [
    { lang: "ru", title: "Дом держится на хлебе", text: "Я родилась в ауле.\n\nМама вставала раньше всех.", story_order: [ids[0]!.id], scores: { origin: "ru" } },
    { lang: "tr", title: "Ev ekmekle durur", text: "Bir köyde doğdum.\n\nAnnem herkesten önce kalkardı.", story_order: [ids[0]!.id], scores: { from: "ru" } },
  ]);
  await osm.step("Глава на двух языках, открыл правку", async () => {
    await page.goto(`/f/${f.token}/chapter/roots`);
    await expect(page.getByTestId("chapter-edit")).toBeVisible({ timeout: 20_000 });
    await page.getByTestId("chapter-edit").locator("summary").first().click();
  });
  await osm.check("Вкладка подписана «Türkçe», не «tr»", async () => {
    const tabs = await page.getByTestId("chapter-edit").getByRole("tab").allInnerTexts();
    osm.note(`вкладки правки: ${tabs.join(" | ")}`);
    expect(tabs.join("|")).toMatch(/Türkçe/);
  });
});

osmotr("П-04 Читатель на странице рассказа: нет кнопок правки", { role: "читатель", timeoutMin: 6 }, async ({ page, osm }) => {
  const f = await newBook(osm, page, { what: "читатель" });
  const ids = await readyStories(f, 2);
  const v = await member(osm, f, "viewer");
  await osm.check("Рассказ у читателя: ничего лишнего", async () => {
    await v.page.goto(`/chapter/${ids[0]!.id}?token=${v.token}`);
    await expect(v.page.getByRole("heading", { level: 1 })).toBeVisible();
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
});

osmotr("П-26 Книга удаляется: QR рассказа и голоса родного", { role: "гость с QR", timeoutMin: 6 }, async ({ page, osm }) => {
  const f = await newBook(osm, page, { what: "удаление и QR" });
  await readyStories(f, 2);
  await pay(page, f, "digital-3");
  const { path } = (await (await page.request.post("/api/voices/link", { headers: { "x-family-token": f.token }, data: {} })).json()) as { path: string };
  const vt = path.split("/").pop()!;
  osm.secret(vt);
  const r = await page.request.post(`/api/voices/r/${vt}`, { multipart: { agree: "on", name: "Анна", relation: "granddaughter", durationSec: "30", lang: "ru", audio: { name: "v.webm", mimeType: "audio/webm", buffer: Buffer.alloc(4096, 7) } } });
  expect(r.status(), await r.text()).toBe(201);
  const list = (await (await page.request.get("/api/voices", { headers: { "x-family-token": f.token } })).json()) as { voices: { listenUrl?: string }[] };
  const url = list.voices[0]?.listenUrl ?? "";
  osm.secret(url.split("s=")[1] ?? "");
  await osm.step("До удаления QR голоса открывается", async () => { const x = await page.goto(url); expect(x?.status()).toBe(200); });
  const own = await member(osm, f, "owner");
  await osm.step("Владелец просит удалить книгу", async () => {
    await own.page.goto(`/account/books/${f.familyId}`);
    await own.page.getByTestId("deletion-confirm").check();
    await own.page.getByTestId("deletion-request").click();
    if (await own.page.getByTestId("cabinet-reauth").isVisible().catch(() => false)) await osm.code(own.page);
    await expect(own.page.getByTestId("deletion-scheduled")).toBeVisible({ timeout: 20_000 });
  }, { page: own.page });
  await osm.step("Ссылка семьи во время удаления", async () => { await page.goto(`/f/${f.token}`); await expect(page.getByRole("heading", { name: "Книга удаляется" })).toBeVisible(); });
  await osm.check("QR голоса родного во время удаления закрыт", async () => {
    const x = await page.goto(url);
    osm.note(`ответ ${x?.status()}`);
    expect(x?.status()).not.toBe(200);
  });
});

osmotr("№1 Хранилище не отдало запись: рассказ расшифровывается сам потом", { role: "рассказчик", timeoutMin: 8 }, async ({ page, osm }) => {
  const f = await newBook(osm, page, { what: "сбой хранилища" });
  await osm.step("Рассказ отправлен", async () => {
    await page.goto(`/record/${f.token}`);
    await page.locator('input[type="file"]').waitFor({ state: "attached", timeout: 40_000 });
    await page.locator('input[type="file"]').setInputFiles(audioFile("rasskaz.wav", 8));
    await page.getByRole("button", { name: "Отправить рассказ" }).click();
    await expect(page.getByText(SAVED)).toBeVisible(SAVED_WAIT);
  });
  const row = async () => (await must<Record<string, unknown>[]>("рассказ", db().from("stories").select("*").eq("family_id", f.familyId).limit(1)))[0]!;
  await expect.poll(async () => (await row()).status, { timeout: 90_000 }).toBe("ready");
  const was = await row();
  const audio = String(was.audio_url ?? "");
  await must("сбой", db().from("stories").update({ audio_url: `${audio}.net`, audio_parts: null, status: "uploaded", transcript: null, text_ru: null, title: null, error: null }).eq("id", was.id));
  await page.request.post(`/api/stories/${was.id}/process`, { headers: { "x-family-token": f.token }, data: { token: f.token, restart: true } }).catch(() => undefined);
  await expect.poll(async () => (await row()).status, { timeout: 120_000 }).toMatch(/failed|ready/);
  const bad = await row();
  await osm.step("Экран рассказа после сбоя", async () => { await page.goto(`/chapter/${was.id}?token=${f.token}`); osm.note(`статус ${bad.status}, ошибка: ${String(bad.error ?? "").slice(0, 160)}`); });
  await must("хранилище ожило", db().from("stories").update({ audio_url: audio, updated_at: new Date(Date.now() - 2 * 3600_000).toISOString() }).eq("id", was.id)).catch(() => must("хранилище ожило", db().from("stories").update({ audio_url: audio }).eq("id", was.id)));
  await osm.check("Сторож сам взял рассказ снова", async () => {
    for (let i = 0; i < 4; i++) {
      for (const job of ["tick", "kick"]) await page.request.get(`/api/cron/${job}`, { headers: { authorization: "Bearer e2e-cron-secret" } }).catch(() => undefined);
      await page.waitForTimeout(10_000);
      if ((await row()).status === "ready") return;
    }
    osm.note(`статус через 40 с: ${(await row()).status}`);
    expect((await row()).status).toBe("ready");
  });
});
