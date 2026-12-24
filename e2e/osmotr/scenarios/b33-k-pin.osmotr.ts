// Б3-3, область 8 и часть 7: АКНЦ с общим PIN. Флаг centers_v1 выключен — всё как прежде; включён — «Показ» закрывает запись, PIN можно выключить.
import { test, type Page } from "@playwright/test";
import { centerLogin, fakeMicrophone, kioskCountry, recordWithMic } from "../../support";
import { osmotr } from "../stand";
import { db, E2E_ENV, expect, must } from "../b33";

// PIN у АКНЦ один на всю базу задания: сценарии идут друг за другом
test.describe.configure({ mode: "default" });
const ON = E2E_ENV.FLAGS_ON.split(",").includes("centers_v1");
const pin = async (p: Page, value: string) => {
  await p.getByLabel("PIN волонтёра").fill(value);
  await p.getByRole("button", { name: "Войти" }).click();
};
const elder = async (p: Page, osmName: string, archive: boolean) => {
  await p.goto("/kiosk/queue");
  await p.getByRole("link", { name: "+ Новый старейшина" }).click();
  await expect(p.getByTestId("kiosk-country-next").or(p.getByLabel("Как зовут старейшину")).first()).toBeVisible();
  if (await p.getByTestId("kiosk-country-next").isVisible()) await kioskCountry(p);
  await p.getByLabel("Как зовут старейшину").fill(osmName);
  await p.getByLabel("Год рождения").fill("1938");
  await p.getByLabel("Где родились").fill("Выдуманный город");
  const nv = p.getByRole("button", { name: "+ Я новый волонтёр" });
  if (await nv.isVisible()) await nv.click();
  if (await p.getByPlaceholder("Ваше имя").isVisible()) await p.getByPlaceholder("Ваше имя").fill("Волонтёр Б3-3");
  await p.getByRole("button", { name: "Дальше — согласие и запись" }).click({ timeout: 15_000 });
  await p.waitForURL(/\/kiosk\/session\//, { timeout: 30_000 });
  if (archive) await p.getByRole("checkbox", { name: /передать записи в архив/ }).check();
};

osmotr("8-45 8-46 8-47 8-52 Киоск АКНЦ по PIN: вход, запись, очередь, архив, выход", { role: "PIN-киоск", timeoutMin: 10 }, async ({ page: k, osm }) => {
  await fakeMicrophone(k);
  await osm.step(`Флаг centers_v1 ${ON ? "включён" : "выключен"}: экран PIN`, async () => {
    await k.goto("/kiosk");
    await expect(k.getByLabel("PIN волонтёра")).toBeVisible();
  });
  if (!ON)
    await osm.check("Новых экранов центра нет: код, подключение, «Чтение», «Показ» — 404", async () => {
      for (const p of ["/kiosk/code", "/kiosk/connect", "/kiosk/read", "/kiosk/show"]) expect((await k.request.get(p)).status(), p).toBe(404);
      await expect(k.getByTestId("kiosk-connect")).toHaveCount(0);
    });
  await osm.check("Неверный PIN: «PIN не подошёл»", async () => {
    await pin(k, "000000");
    await expect(k.getByText(/PIN не подошёл/)).toBeVisible();
  });
  await osm.step("Верный PIN: «Очередь дня»", async () => {
    await pin(k, E2E_ENV.KIOSK_PIN);
    await expect(k.getByRole("heading", { name: "Очередь дня" })).toBeVisible();
  });
  const name = `Б3-3 Пинова Анна ${osm.device}`;
  await osm.check("Новый старейшина: без согласия дальше нельзя", async () => {
    await elder(k, name, true);
    await expect(k.getByRole("button", { name: "Дальше — к вопросам" })).toBeDisabled();
  });
  await osm.check("Согласие и архив: рассказ записан", async () => {
    await k.getByRole("checkbox", { name: /рассказ записывается/ }).check();
    await k.getByRole("button", { name: "Дальше — к вопросам" }).click();
    await expect(k.getByRole("button", { name: "Начать запись" })).toBeVisible({ timeout: 60_000 });
    await recordWithMic(k, "Начать запись", 1200);
    await k.getByRole("button", { name: "Сохранить рассказ" }).click();
    await expect(k.getByText(/Записано рассказов сегодня: 1/)).toBeVisible({ timeout: 60_000 });
  });
  await osm.check("«Завершить»: «Спасибо», код книги для семьи", async () => {
    await k.getByRole("button", { name: "Завершить" }).click();
    await expect(k.getByRole("heading", { name: new RegExp(`Спасибо, ${name}`) })).toBeVisible();
    await expect(k.getByTestId("kiosk-family-qr")).toBeVisible();
  });
  await osm.check("Очередь: согласие, архив, рассказ, волонтёр", async () => {
    await k.goto("/kiosk/queue");
    const row = k.getByRole("listitem").filter({ hasText: name });
    for (const t of ["✓ согласие", "✓ в архив", "рассказов: 1", "волонтёр:"]) await expect(row).toContainText(t);
  });
  await osm.check("«Продолжить»: запись той же книги", async () => {
    await k.getByRole("listitem").filter({ hasText: name }).getByRole("link", { name: "Продолжить" }).click();
    await expect(k.getByRole("button", { name: "Начать запись" })).toBeVisible({ timeout: 60_000 });
  });
  const id = /session\/([0-9a-f-]{36})/.exec(k.url())?.[1] ?? "";
  const teller = (await must<{ id: string }>("рассказчик", db().from("storytellers").select("id").eq("family_id", id).single())).id;
  const T = "Весной вся семья сажала сад, а вечером пели песни. ".repeat(12);
  await must("главы", db().from("stories").insert(["roots-02", "childhood-01"].map((q) => ({ family_id: id, storyteller_id: teller, block: q.split("-")[0], question_id: q, transcript: T, text_ru: T, title: "Дом у реки", status: "ready", duration_sec: 60 }))));
  await osm.check("Архив: книга видна", async () => {
    await k.goto("/kiosk/archive");
    await expect(k.locator("main")).toContainText(name.split(" ")[1]!);
  });
  await osm.check("Показ архива: «Пауза», стрелки, «1 из N», выход в архив", async () => {
    await k.goto("/kiosk/archive/show");
    const pause = k.getByRole("button", { name: /Пауза/ });
    await expect(pause).toBeVisible();
    await pause.click();
    await expect(k.getByRole("button", { name: /Дальше сам/ })).toBeVisible();
    const pos = k.getByText(/^\d+ из \d+$/).first();
    const from = await pos.innerText();
    osm.note(`счётчик: ${from}`);
    if (!from.endsWith("из 1")) {
      await k.getByRole("button", { name: /→|Следующ/ }).first().click();
      await expect(pos).not.toHaveText(from);
      await k.getByRole("button", { name: /←|Предыдущ/ }).first().click();
      await expect(pos).toHaveText(from);
    }
  });
  await osm.check("«✕ Выйти» возвращает в архив", async () => {
    await k.getByRole("link", { name: /Выйти/ }).or(k.getByRole("button", { name: /Выйти/ })).first().click();
    await expect(k).toHaveURL(/\/kiosk\/archive$/);
  });
  await osm.check("«Выйти» из очереди: снова PIN", async () => {
    await k.goto("/kiosk/queue");
    await k.getByRole("button", { name: /Выйти/ }).click();
    await expect(k.getByLabel("PIN волонтёра")).toBeVisible();
    await k.goto("/kiosk/queue");
    await expect(k.getByLabel("PIN волонтёра")).toBeVisible();
  });
});

osmotr("7-АКНЦ Кабинет АКНЦ по общему коду: разделы открываются", { role: "центр АКНЦ" }, async ({ page, osm }) => {
  await osm.step(`Флаг centers_v1 ${ON ? "включён" : "выключен"}: вход по коду`, async () => {
    await centerLogin(page);
    await expect(page.locator("main")).toBeVisible();
  });
  const links = [...new Set(await page.locator("a[href^='/center']").evaluateAll((els) => els.map((e) => e.getAttribute("href")!.split(/[?#]/)[0]!)))].filter((h) => !/logout|exit/.test(h));
  osm.note(`разделы: ${links.join(", ")}`);
  for (const h of links.slice(0, 14))
    await osm.check(`Раздел ${h}`, async () => {
      const res = await page.goto(h);
      expect(res?.status()).toBe(200);
      await expect(page.locator("h1").first()).toBeVisible();
    });
  if (!ON)
    await osm.check("Новых разделов нет: баланс, ссылки, печать, помощь, настройки — 404", async () => {
      for (const p of ["balance", "links", "print", "help", "settings", "tablets", "elders", "setup"]) expect((await page.request.get(`/center/${p}`)).status(), p).toBe(404);
    }, { shot: false });
});

osmotr("8-48 8-49 Флаг включён, АКНЦ по PIN: «Показ» закрывает запись; PIN выключили", { role: "PIN-киоск" }, async ({ page: k, osm }) => {
  if (!ON) return osm.step("Сценарий только для включённого centers_v1", async () => undefined, { shot: false });
  await osm.step("Вход по PIN", async () => {
    await k.goto("/kiosk");
    await pin(k, E2E_ENV.KIOSK_PIN);
    await expect(k.getByRole("heading", { name: "Очередь дня" })).toBeVisible();
  });
  await osm.check("«Показ» по прежнему входу", async () => {
    await k.goto("/kiosk/show");
    osm.note(`адрес после открытия: ${new URL(k.url()).pathname}`);
    expect(await k.content()).not.toMatch(/\/f\/[0-9a-f]{16}/);
  });
  await osm.check("Из «Показа» к записи — только снова PIN", async () => {
    await k.goto("/kiosk/queue");
    osm.note(`адрес: ${new URL(k.url()).pathname}`);
    await expect(k.getByText(/PIN/).first()).toBeVisible();
    await expect(k.getByRole("heading", { name: "Очередь дня" })).toHaveCount(0);
  });
  await osm.check("Общий PIN выключен: открытый вход закрыт, новый не принимают", async () => {
    await must("PIN выключен", db().from("orgs").update({ pin_login: false }).eq("id", "aknc"));
    try {
      await k.goto("/kiosk/queue");
      await expect(k.getByRole("heading", { name: "Очередь дня" })).toHaveCount(0);
      const r = await k.request.post("/api/kiosk/login", { data: { pin: E2E_ENV.KIOSK_PIN } });
      osm.note(`ответ входа: ${r.status()} ${(await r.text()).slice(0, 160)}`);
      expect(r.status()).toBe(403);
      await k.goto("/kiosk");
    } finally {
      await k.waitForTimeout(500);
    }
  });
  await must("PIN снова включён", db().from("orgs").update({ pin_login: true }).eq("id", "aknc"));
});
