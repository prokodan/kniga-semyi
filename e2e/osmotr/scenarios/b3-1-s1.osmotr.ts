// Б3-1, подозрения из чтения кода (docs/qa/COVERAGE.md) — мои области. Упавший шаг = подозрение подтвердилось.
import { E2E_ENV } from "../../env";
import { audioFile, SAVED, SAVED_WAIT } from "../../support";
import { fillDelivery } from "../../delivery";
import { db, ENGLISH, member, mic, must, newBook, pay, promoCode, readyStories, seen } from "../b31";
import { expect, osmotr } from "../stand";
import { voiceNext } from "../../voice-next";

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
    await page.waitForLoadState("networkidle").catch(() => undefined); // набранное до загрузки скриптов теряется — #2092, строка 11-N04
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
    await voiceNext(page);
    await expect(page.getByTestId("voice-record")).toBeVisible();
    await page.getByRole("button", { name: "Начать запись" }).click();
    await page.waitForTimeout(6_000);
    await page.getByRole("button", { name: "Готово" }).click();
  });
  await osm.check("Закрыл и открыл снова: запись на месте", async () => {
    await page.goto("about:blank");
    await page.goto(path);
    await consent();
    await voiceNext(page);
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
  await osm.check("Без адреса не платит: просит указать, куда отправить", async () => {
    await own.waitForLoadState("networkidle").catch(() => undefined);
    await expect(async () => {
      await own.getByTestId("checkout-pay").click();
      await expect(own.getByRole("alert").filter({ hasText: "куда отправить книгу" })).toBeVisible({ timeout: 2_000 });
    }).toPass({ timeout: 20_000 });
    await expect(own).toHaveURL(/\/checkout\//);
  }, { page: own });
  await osm.step("Оплатил (демо)", async () => { await fillDelivery(own); await own.getByTestId("checkout-pay").click(); await expect(own.getByTestId("hub-paid")).toBeVisible({ timeout: 30_000 }); }, { page: own });
  await look("после оплаты");
  await osm.step("Настройки книги в кабинете", async () => { await own.goto(`/account/books/${f.familyId}`); await expect(own.getByTestId("order").first()).toBeVisible(); }, { page: own });
  await look("кабинет");
  met = met.replace("кабинет ", ""); // адрес нужен до оплаты: одного кабинета мало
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
    await page.waitForLoadState("networkidle").catch(() => undefined); // скрипты страницы нужны до обрыва сети
    await page.context().setOffline(true);
    await go.click();
    await ru();
  });
  await page.context().setOffline(false);
  await osm.check("«Создать книгу» без сети: понятная ошибка", async () => {
    const said = page.getByText(/Нет связи/).first();
    await page.goto("/start?country=KZ");
    await expect(page.locator("form[data-ready]")).toHaveCount(1);
    await page.getByLabel("Имя, как зовут в семье").fill("Б3-1 Вымышленная Мария");
    await page.getByLabel("Как назовём книгу?").fill(osm.bookName("без сети 2"));
    await page.getByRole("checkbox", { name: /знает, что (его|её|его \(её\)) рассказ записывается/ }).check();
    const later = page.getByTestId("start-email-later");
    if (await later.isVisible().catch(() => false)) await later.click();
    await page.context().setOffline(true);
    await page.getByRole("button", { name: "Создать книгу" }).click();
    await expect(said).toBeVisible({ timeout: 15_000 });
    osm.note(`сообщение: «${(await said.innerText()).trim()}»; диктор его объявляет: ${(await page.getByRole("alert").filter({ hasText: /Нет связи/ }).count()) > 0 ? "да" : "нет"}`);
    expect(await seen(page)).not.toMatch(ENGLISH);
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
    await page.goto(`/checkout/${f.token}?plan=digital-2`);
    await expect(page.getByRole("button", { name: /Оплатить.*\(демо\)/ }).first()).toBeVisible();
  });
  const go = page.getByRole("button", { name: /Оплатить.*\(демо\)/ }).first();
  osm.note(`кнопка во время проверки: «${(await go.innerText()).trim()}», активна: ${await go.isEnabled()}`);
  await osm.check("Нажал сразу: скидка в заказе есть или кнопка подождала", async () => {
    await go.click({ timeout: 20_000 });
    await expect(page.getByTestId("hub-paid")).toBeVisible({ timeout: 40_000 });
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

osmotr("П-27 Ссылка скидки с процентом в коде", { role: "семья" }, async ({ page, osm }) => {
  for (const c of ["50%25", "%2525", "SALE%2550", "%E0%A4%A"])
    await osm.check(`Ссылка /checkout/promo/${c}: не падает`, async () => {
      const r = await page.goto(`/checkout/promo/${c}`);
      osm.note(`ответ ${r?.status()}, пришли на ${new URL(page.url()).pathname}`);
      expect(r?.status() ?? 0).toBeLessThan(500);
    });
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
  await must("сбой", db().from("stories").update({ audio_url: "http://127.0.0.1:9/net-svyazi.wav", audio_parts: null, status: "uploaded", transcript: null, text_ru: null, title: null, error: null }).eq("id", was.id));
  await page.request.post(`/api/stories/${was.id}/process`, { headers: { "x-family-token": f.token }, data: { token: f.token, restart: true } }).catch(() => undefined);
  await expect.poll(async () => { const r = await row(); return `${r.status} ${r.error ?? ""}`; }, { timeout: 120_000 }).toMatch(/failed|ready|storage-retry/);
  const bad = await row();
  await osm.check("Хранилище не ответило: рассказ ждёт, а не «не получилось»", async () => {
    osm.note(`статус ${bad.status}, отметка: ${String(bad.error ?? "").slice(0, 160)}`);
    expect(bad.status).not.toBe("failed");
  }, { shot: false });
  await osm.step("Экран рассказа после сбоя", async () => { await page.goto(`/chapter/${was.id}?token=${f.token}`); osm.note(`статус ${bad.status}, ошибка: ${String(bad.error ?? "").slice(0, 160)}`); });
  await must("хранилище ожило", db().from("stories").update({ audio_url: audio, updated_at: new Date(Date.now() - 2 * 3600_000).toISOString() }).eq("id", was.id)).catch(() => must("хранилище ожило", db().from("stories").update({ audio_url: audio }).eq("id", was.id)));
  await osm.check("Сторож сам взял рассказ снова", async () => {
    for (let i = 0; i < 4; i++) {
      for (const job of ["tick", "kick"]) await page.request.get(`/api/cron/${job}`, { headers: { authorization: `Bearer ${E2E_ENV.CRON_SECRET}` } }).catch(() => undefined);
      await page.waitForTimeout(10_000);
      if ((await row()).status === "ready") return;
    }
    osm.note(`статус через 40 с: ${(await row()).status}`);
    expect((await row()).status).toBe("ready");
  });
});
