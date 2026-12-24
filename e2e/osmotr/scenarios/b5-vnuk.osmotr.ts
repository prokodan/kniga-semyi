// Б5: путь внука — слушает голос по QR, спрашивает бабушку, записывает свой голос; и как мама достаёт для него ссылки.
import { reloadUntil, SAVED_ANY, SAVED_WAIT, skipWelcome } from "../../support";
import { mikrofon, Schet } from "../schet";
import { expect, osmotr } from "../stand";

osmotr("Внук", { role: "внук", places: ["mock"], timeoutMin: 10 }, async ({ page, osm }) => {
  // подготовка — ручками, не считаем
  const { token } = await osm.step("Подготовка: книга и Полная версия (демо)", async () => {
    const res = await page.request.post("/api/families", {
      multipart: { region: "KZ", name: osm.bookName("внук"), storytellerName: "Б5 Вымышленная Мария", packs: "kz", spoken: "ru", book: "ru", consent: "1" },
    });
    expect(res.status()).toBe(201);
    const { token } = (await res.json()) as { token: string };
    await osm.book(token);
    const paid = await page.request.post("/api/checkout", { headers: { "x-family-token": token }, data: { plan: "digital-3", extras: [], idempotencyKey: `b5-${Date.now()}` } });
    expect(paid.ok()).toBe(true);
    await page.goto(`/f/${token}`);
    await skipWelcome(page, token);
    await page.goto(`/record/${token}`);
    await page.locator('input[type="file"]').setInputFiles(osm.voice(8));
    await page.getByRole("button", { name: "Отправить рассказ" }).click();
    await expect(page.getByText(SAVED_ANY)).toBeVisible(SAVED_WAIT);
    return { token };
  });

  const m = new Schet(osm, "Мама достаёт ссылки", page);
  await m.ekran("Страница книги с Полной версией", async () => {
    await page.goto(`/f/${token}`);
    await expect(page.getByTestId("toc")).toBeVisible();
    const a = page.locator("main a[href]");
    osm.note(`ссылки хаба: ${(await a.evaluateAll((xs) => xs.map((x) => `${(x.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 60)} → ${new URL((x as HTMLAnchorElement).href).pathname.split("/").filter((p) => p.length < 30).join("/")}`))).join(" | ")}`);
  }, ["где взять ссылку для внука"]);
  const kinTile = page.locator(`main a[href*="/kin"]`);
  const kinSeen = await kinTile.count();
  await m.ekran("Внуки спрашивают: ссылка", async () => {
    if (kinSeen) await m.tap(kinTile);
    else await page.goto(`/f/${token}/kin`);
    await expect(page.locator("[data-kin-link]")).toBeVisible({ timeout: 20_000 });
  }, ["скопировать или выпустить новую"]);
  osm.note(`плитка «Внуки спрашивают» на странице книги: ${kinSeen}`);
  const kinUrl = new URL(await page.locator("[data-kin-link]").inputValue()).pathname;
  osm.secret(kinUrl.split("/").pop()!);
  await m.tap(page.locator("[data-kin-link] + button"), "Скопировать");
  await page.goto(`/f/${token}`);
  const vTile = page.locator(`main a[href*="/voices"]`);
  const vSeen = await vTile.count();
  await m.ekran("Голоса семьи: ссылка", async () => {
    if (vSeen) await m.tap(vTile);
    else await page.goto(`/f/${token}/voices`);
    await expect(page.getByTestId("family-voices")).toBeVisible({ timeout: 20_000 });
  }, ["создать ссылку"]);
  osm.note(`плитка «Голоса семьи» на странице книги: ${vSeen}`);
  m.itog();
  const link = await page.request.post("/api/voices/link", { headers: { "x-family-token": token }, data: {} });
  expect(link.ok()).toBe(true);
  const { path: vPath } = (await link.json()) as { path: string };
  osm.secret(vPath.split("/").pop()!);

  const story = page.locator('main a[href^="/chapter/"]').first();
  const href = await osm.step("Подготовка: глава и адрес голоса (он же в QR книги)", async () => {
    await page.goto(`/f/${token}/chapter/roots`);
    await reloadUntil(page, () => expect(story).toContainText("читать →", { timeout: 2000 }), 120_000);
    await story.click();
    const l = page.getByRole("link", { name: "Открыть страницу голоса" });
    await expect(l).toBeVisible({ timeout: 30_000 });
    return (await l.getAttribute("href"))!;
  });

  const kid = await osm.person();
  await mikrofon(kid, 8);
  const k1 = new Schet(osm, "Внук слушает", kid);
  await k1.ekran("Навёл камеру: страница голоса", async () => {
    await kid.goto(href);
    await expect(kid.getByRole("button", { name: "Слушать голос" })).toBeVisible({ timeout: 30_000 });
  });
  await k1.tap(kid.getByRole("button", { name: "Слушать голос" }), "Слушать голос");
  await k1.ekran("Голос звучит", async () => kid.waitForTimeout(800));
  k1.itog();

  const k2 = new Schet(osm, "Внук спрашивает", kid);
  const f = kid.locator("[data-kin-form]");
  await k2.ekran("Форма вопроса", async () => {
    await kid.goto(kinUrl);
    await expect(f).toBeVisible({ timeout: 20_000 });
  }, ["что спросить"]);
  await k2.fill(f.locator('textarea[name="question"]'), "Какую песню вы пели в детстве?", "вопрос");
  await k2.fill(f.locator('input[name="name"]'), "Аня", "имя");
  await k2.fill(f.locator('input[name="age"]'), "9", "возраст (можно не писать)");
  await k2.tap(f.locator('button[type="submit"]'));
  await k2.ekran("Вопрос отправлен", async () => expect(kid.locator("[data-kin-sent]")).toBeVisible({ timeout: 20_000 }));
  await k2.tap(kid.locator("[data-kin-sent] button"));
  osm.note(`второй вопрос: имя «${await f.locator('input[name="name"]').inputValue()}», возраст «${await f.locator('input[name="age"]').inputValue()}»`);
  await kid.reload();
  osm.note(`открыл ссылку ещё раз: имя «${await f.locator('input[name="name"]').inputValue()}»`);
  k2.itog();

  const k3 = new Schet(osm, "Внук записывает голос", kid);
  await k3.ekran("Кто вы и согласие", async () => {
    await kid.goto(vPath);
    await expect(kid.getByTestId("voice-consent")).toBeVisible({ timeout: 20_000 });
  }, ["кем приходится рассказчику", "согласен ли"]);
  await k3.fill(kid.getByTestId("voice-name"), "Аня", "имя");
  const rel = kid.getByTestId("voice-consent").locator("select");
  osm.note(`кем приходитесь: ${(await rel.locator("option").allInnerTexts()).join(", ")}`);
  await rel.selectOption({ index: 1 });
  k3.rows.at(-1)!.nazhatiya.push("▾ кем приходится");
  await k3.check(kid.getByTestId("voice-agree"), "согласен на запись");
  await k3.tap(kid.getByTestId("voice-next"));
  const start = kid.getByRole("button", { name: "Начать запись" });
  await k3.ekran("Запись", async () => expect(start).toBeVisible({ timeout: 20_000 }));
  await k3.tap(start);
  await kid.waitForTimeout(6500); // голос короче 5 секунд сервер не берёт
  await k3.tap(kid.getByRole("button", { name: "Готово" }));
  await k3.ekran("Проверить и отправить", async () => expect(kid.getByRole("button", { name: /Отправить/ })).toBeVisible(), ["отправить, послушать или заново"]);
  await k3.tap(kid.getByRole("button", { name: /Отправить/ }));
  await k3.ekran("Спасибо", async () => expect(kid.getByTestId("voice-done")).toBeVisible({ timeout: 40_000 }));
  k3.itog();
});
