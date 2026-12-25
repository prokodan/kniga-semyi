// Б3-3, область 8: новая книга на планшете центра и запись. Книга одна, рассказ не теряется, у соседей ничего не видно.
import type { Page } from "@playwright/test";
import { fakeMicrophone, kioskCountry, recordWithMic } from "../../support";
import { osmotr } from "../stand";
import { bookFromTablet, center, db, expect, grant, LATER, must, pairTablet, ready, tablet, units, base, ago } from "../b33";

const books = (org: string) => must<{ family_id: string; plan: string; show_staff: boolean; show_screen: boolean }[]>("книги", db().from("org_books").select("*").eq("org_id", org));
const stories = async (family: string) => (await must<{ id: string }[]>("рассказы", db().from("stories").select("id").eq("family_id", family))).length;
const card = async (p: Page, name: string) => {
  await kioskCountry(p);
  await p.getByLabel(/Как зовут/).fill(name);
};
/** Заглушка из support.ts отдаёт звук только в конце; настоящий браузер отдаёт кусок каждую секунду — от этого зависит черновик записи. */
const chunksEverySecond = (p: Page) =>
  p.addInitScript(() => {
    const R = window.MediaRecorder as unknown as { prototype: { start: (ms?: number) => void } };
    const start = R.prototype.start;
    R.prototype.start = function (this: { state: string; mimeType: string; ondataavailable: ((e: { data: Blob }) => void) | null }, ms?: number) {
      start.call(this, ms);
      if (!ms) return;
      const id = window.setInterval(() => {
        if (this.state === "inactive") return window.clearInterval(id);
        if (this.state === "recording") this.ondataavailable?.({ data: new Blob([new Uint8Array(400)], { type: this.mimeType.split(";")[0] }) });
      }, ms);
    };
  });
const next = (p: Page) => p.getByRole("button", { name: "Дальше", exact: true }).click();
const answer = async (p: Page) => {
  for (const s of ["record", "staff", "screen"]) {
    await expect(p.getByTestId(`start-${s}`)).toBeVisible();
    await p.getByTestId("start-yes").click();
  }
};
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAIAAAAlC+aJAAAAVklEQVR42u3PQQ0AIAwEwStBFsKQiKyq4NFkNmtg6t2Tytx3sjI5AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgP81aXUDN7CEACUAAAAASUVORK5CYII=", "base64");

osmotr("8-10 8-13 8-14 8-15 8-19 Новый человек: пустая очередь, страна, фото, «Назад»", { role: "волонтёр" }, async ({ page, osm }) => {
  const c = await center(osm, page, "Новый человек");
  const { page: k } = await tablet(osm, c.org);
  await osm.step("Центр без книг: «Сегодня пока никого», одна главная кнопка", async () => {
    await k.goto("/kiosk/queue");
    await expect(k.getByText("Сегодня пока никого")).toBeVisible();
    await expect(k.getByTestId("kiosk-new-person")).toBeVisible();
  }, { page: k });
  await osm.check("Страна, где мы пока не работаем: объяснение без полей, книги нет", async () => {
    await k.getByTestId("kiosk-new-person").click();
    await expect(k.getByTestId("kiosk-country")).toBeVisible();
    const list = await k.getByTestId("kiosk-country").locator("option").allTextContents();
    osm.note(`стран в списке: ${list.length}`);
    await k.getByTestId("kiosk-country").selectOption({ label: list.find((x) => /Россия/.test(x)) ?? list.at(-1)! });
    await k.getByTestId("kiosk-country-next").click();
    await expect(k.getByTestId("kiosk-country-closed")).toBeVisible();
    await expect(k.getByLabel(/Как зовут/)).toHaveCount(0);
    expect(await books(c.org)).toEqual([]);
  }, { page: k });
  await osm.check("Карточка: имя, год, место, пол; файл не картинка — «Снимок не открылся»", async () => {
    await k.goto("/kiosk/new");
    await card(k, "Б3-3 Ким Мария Петровна с очень длинной двойной фамилией Константинопольская-Преображенская");
    await k.locator('input[name="birthYear"]').fill("1941");
    await k.locator('input[name="birthPlace"]').fill("Выдуманный посёлок");
    // испорченный снимок с верным расширением: что видит волонтёр
    await k.locator('input[name="photoFile"]').setInputFiles({ name: "ne-kartinka.png", mimeType: "image/png", buffer: Buffer.from("это не картинка") });
    await k.waitForTimeout(1500);
    osm.note(`испорченный png: «Снимок не открылся» ${await k.getByText("Снимок не открылся").count()}, картинка на карточке ${await k.getByAltText("Фото старейшины").count()}`);
    await k.goto("/kiosk/new");
    await card(k, "Б3-3 Ким Мария Петровна с очень длинной двойной фамилией Константинопольская-Преображенская");
    await k.locator('input[name="birthYear"]').fill("1941");
    await k.locator('input[name="birthPlace"]').fill("Выдуманный посёлок");
    await k.locator('input[name="photoFile"]').setInputFiles({ name: "zametka.txt", mimeType: "text/plain", buffer: Buffer.from("это не картинка") });
    await expect(k.getByText("Снимок не открылся")).toBeVisible();
  }, { page: k });
  await osm.check("Фото: снимок на карточке, «Переснять»", async () => {
    await k.locator('input[name="photoFile"]').setInputFiles({ name: "foto.png", mimeType: "image/png", buffer: PNG });
    await expect(k.getByAltText("Фото старейшины")).toBeVisible();
    await expect(k.getByText("Переснять")).toBeVisible();
  }, { page: k });
  await osm.check("«Можно записать?» → «← Назад»: имя, год и фото на месте", async () => {
    await next(k);
    await expect(k.getByTestId("start-record")).toBeVisible();
    await k.getByTestId("start-back").click();
    await expect(k.locator('input[name="birthYear"]')).toHaveValue("1941");
    await expect(k.getByLabel(/Как зовут/)).toHaveValue(/Б3-3 Ким Мария/);
    await expect(k.getByAltText("Фото старейшины")).toBeVisible();
  }, { page: k });
  await osm.check("Ответы даны, книга одна, фото в ней, открылся первый вопрос", async () => {
    await next(k);
    await answer(k);
    await k.waitForURL(/\/kiosk\/session\//);
    const list = await books(c.org);
    expect(list).toHaveLength(1);
    expect(list[0]).toMatchObject({ plan: "center", show_staff: true, show_screen: true });
    const teller = await must<{ photo_url: string | null }>("рассказчик", db().from("storytellers").select("photo_url").eq("family_id", list[0]!.family_id).single());
    expect(teller.photo_url, "фото записано в книгу").toBeTruthy();
    await expect(k.getByTestId("kiosk-skip")).toBeVisible({ timeout: 60_000 });
  }, { page: k });
  await osm.check("Запрос без ответов — отказ, без согласия — 403, книг не прибавилось", async () => {
    const post = (x: Record<string, string>) => k.request.post("/api/kiosk/families", { multipart: { name: "Б3-3 Прямой", region: "kz", ...x } });
    const codes = [await post({}), await post({ consent: "yes" }), await post({ consent: "yes", plan: "later" }), await post({ consent: "yes", plan: "later", showStaff: "yes" })].map((r) => r.status());
    osm.note(`ответы: ${codes.join(", ")}`);
    expect(codes).toEqual([403, 400, 400, 400]);
    expect(await books(c.org)).toHaveLength(1);
  }, { page: k, shot: false });
});

osmotr("8-11 8-20 8-21 Кого ждут, пустой баланс, обрыв связи при создании", { role: "волонтёр" }, async ({ page, osm }) => {
  const c = await center(osm, page, "Баланс киоска");
  await osm.step("Кабинет: сотрудник вносит человека на сегодня", async () => {
    await page.goto("/center/elders");
    const f = page.getByTestId("elder-form");
    await f.locator('[name="name"]').fill("Б3-3 Ожидаемая Нина");
    await f.locator('[name="phone"]').fill("+7 700 000 00 00");
    const day = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Almaty" });
    await f.locator('[name="day"]').fill(day);
    await f.locator('[name="agreed"]').check();
    await f.locator("button[type=submit]").click();
    await expect(page.getByTestId("elder-row")).toHaveCount(1);
  });
  const { page: k } = await tablet(osm, c.org, "balance");
  await grant(c.org, "book", 1);
  await osm.check("Планшет: «Ждём сегодня» — только имя, без телефона", async () => {
    await k.goto("/kiosk/queue");
    await expect(k.getByTestId("kiosk-expected")).toContainText("Ожидаемая Нина");
    expect(await k.content()).not.toContain("700 000");
  }, { page: k });
  await osm.check("«Записать»: карточка уже с именем", async () => {
    await k.getByTestId("kiosk-expected").getByRole("link", { name: "Записать" }).click();
    await kioskCountry(k);
    await expect(k.getByLabel(/Как зовут/)).toHaveValue("Б3-3 Ожидаемая Нина");
  }, { page: k });
  await osm.check("Связь оборвалась на создании: понятный текст и «Попробовать ещё раз»", async () => {
    await next(k);
    let cut = 0;
    await k.route("**/api/kiosk/families", async (r) => {
      if (cut++) return r.fallback();
      await r.fetch(); // сервер книгу создал, а ответ до планшета не дошёл
      return r.abort();
    });
    await answer(k);
    await expect(k.getByText("Не получилось начать книгу. Ничего не потеряно, попробуйте ещё раз.")).toBeVisible();
  }, { page: k });
  await osm.check("Повтор: книга одна, с баланса отложена одна", async () => {
    await k.getByTestId("start-retry").click();
    await k.waitForURL(/\/kiosk\/session\//);
    expect(await books(c.org)).toHaveLength(1);
    expect(await units(c.org)).toEqual([0, 1]);
  }, { page: k });
  await osm.check("Человек пропал из «Ждём сегодня»", async () => {
    await k.goto("/kiosk/queue");
    await expect(k.getByTestId("kiosk-today")).toBeVisible();
    await expect(k.getByTestId("kiosk-expected")).toHaveCount(0);
  }, { page: k });
  await osm.check("Баланс пуст: новую книгу начать нельзя, сказано к кому идти", async () => {
    await k.getByTestId("kiosk-new-person").click();
    const at = Date.now();
    const stop = k.getByText("Новые книги пока нельзя начать. Скажите сотруднику центра");
    await expect(stop.or(k.getByTestId("kiosk-country-next")).first()).toBeVisible();
    if (!(await stop.isVisible().catch(() => false))) {
      await card(k, "Б3-3 Лишняя Вера");
      await next(k);
      osm.note("до ответов на вопросы экран о пустом балансе не предупредил: сначала карточка и четыре вопроса");
      await answer(k);
    }
    await expect(stop).toBeVisible();
    osm.note(`отказ показан через ${Math.round((Date.now() - at) / 1000)} с`);
    expect(await books(c.org)).toHaveLength(1);
  }, { page: k });
  await osm.check("Начатую книгу при пустом балансе дописать можно", async () => {
    await k.goto("/kiosk/queue");
    await k.getByTestId("kiosk-continue").getByRole("link", { name: "Продолжить" }).first().click();
    await expect(k.getByTestId("kiosk-skip").or(k.getByTestId("kiosk-consent-next"))).toBeVisible({ timeout: 60_000 });
  }, { page: k });
});

osmotr("8-12 8-18 8-23 8-24 8-26 8-27 Запись: пауза, пропуск, «Продолжить», код для семьи", { role: "рассказчик, волонтёр", timeoutMin: 9 }, async ({ page, osm }) => {
  const c = await center(osm, page, "Запись");
  const { page: k } = await tablet(osm, c.org);
  await fakeMicrophone(k);
  const later = await bookFromTablet(k.request, "Б3-3 Рассказова Анна", LATER);
  const now = await bookFromTablet(k.request, "Б3-3 Сейчасова Вера", { plan: "now", staff: true, screen: true });
  const kept = await bookFromTablet(k.request, "Б3-3 Центрова Нина", { plan: "center", staff: true, screen: true });
  const open = async (id: string) => {
    await k.goto(`/kiosk/session/${id}`);
    await expect(k.getByTestId("kiosk-skip").or(k.getByTestId("kiosk-consent-next"))).toBeVisible({ timeout: 60_000 });
    if (await k.getByTestId("kiosk-consent-next").isVisible()) {
      await k.getByRole("checkbox").first().check();
      await k.getByTestId("kiosk-consent-next").click();
      await expect(k.getByTestId("kiosk-skip")).toBeVisible({ timeout: 60_000 });
    }
  };
  const tell = async () => {
    await recordWithMic(k, "Начать запись", 1200);
    await k.getByTestId("record-send").click();
  };
  await osm.step("Первый вопрос: «Прослушать», «Пропустить», «Вернуться позже»", async () => {
    await open(later);
    await expect(k.getByTestId("kiosk-later")).toBeVisible();
  }, { page: k });
  await osm.check("«Завершить» без записи: «Спасибо, что зашли!»", async () => {
    await k.getByTestId("kiosk-finish").click();
    await expect(k.getByText("Спасибо, что зашли!")).toBeVisible();
  }, { page: k });
  let asked = "";
  await osm.check("«Пропустить» и «Вернуться позже» дают другой вопрос", async () => {
    await open(later);
    const title = k.getByRole("heading").first();
    asked = (await title.innerText()).slice(0, 60);
    await k.getByTestId("kiosk-later").click();
    await expect(title).not.toHaveText(asked, { timeout: 60_000 });
    const second = await title.innerText();
    await k.getByTestId("kiosk-skip").click();
    await expect(title).not.toHaveText(second, { timeout: 60_000 });
  }, { page: k });
  await osm.check("Запись: «Пауза», потом «Продолжить» и «Готово»", async () => {
    await k.getByTestId("record-start").click();
    await k.waitForTimeout(1200);
    await k.getByTestId("record-pause").click();
    await expect(k.getByTestId("record-resume")).toBeVisible();
  }, { page: k });
  await osm.check("После паузы запись одна, рассказ сохранён", async () => {
    await k.getByTestId("record-resume").click();
    await k.waitForTimeout(1200);
    await k.getByTestId("record-done").click();
    await k.getByTestId("record-send").click();
    await expect(k.getByText("Записано рассказов сегодня: 1")).toBeVisible({ timeout: 60_000 });
    expect(await stories(later)).toBe(1);
  }, { page: k });
  await osm.check("Очередь: «Продолжить книгу», рассказов 1; «Продолжить» ведёт к вопросу, счёт верный", async () => {
    await k.goto("/kiosk/queue");
    const row = k.getByTestId("kiosk-continue").locator("li").filter({ hasText: "Рассказова Анна" });
    await expect(row).toContainText("Рассказов: 1");
    await row.getByRole("link", { name: "Продолжить" }).click();
    await expect(k.getByTestId("kiosk-skip")).toBeVisible({ timeout: 60_000 });
    osm.note(`счётчик после возвращения: ${(await k.getByText(/Записано рассказов сегодня/).allInnerTexts()).join() || "не показан"}`);
  }, { page: k });
  await osm.check("«Семье позже»: на «Спасибо!» кода нет, есть кнопка «Показать код для семьи»", async () => {
    // «Продолжить» возвращает к уточнению, если его не дослушали; ответ на уточнение — дополнение, в счёт рассказов не идёт (#1937)
    const title = k.getByRole("heading").first();
    for (let i = 0; i < 4; i++) {
      const was = await title.innerText();
      const more = (await k.getByText(/уточнение \d из \d/).count()) > 0;
      await tell();
      if (!more) break;
      osm.note(`ответ на уточнение: ${was}`);
      await expect(title).not.toHaveText(was, { timeout: 60_000 });
      await expect(k.getByTestId("record-start")).toBeVisible({ timeout: 60_000 });
    }
    await expect(k.getByText(/Записано рассказов сегодня: [12]/)).toBeVisible({ timeout: 60_000 });
    await k.getByTestId("kiosk-finish").click();
    await expect(k.getByTestId("kiosk-done")).toContainText("Спасибо! Ваш рассказ сохранён");
    await expect(k.getByTestId("kiosk-code")).toHaveCount(0);
    await expect(k.getByTestId("kiosk-done-code")).toBeVisible();
  }, { page: k });
  await osm.check("«Рассказать ещё»: следующий вопрос той же книги", async () => {
    await k.getByTestId("kiosk-more").click();
    await expect(k.getByTestId("kiosk-skip")).toBeVisible({ timeout: 60_000 });
    expect(k.url()).toContain(later);
  }, { page: k });
  await osm.check("«Пока в центре»: тоже только кнопка", async () => {
    await open(kept);
    await tell();
    await expect(k.getByText(/Записано рассказов сегодня/)).toBeVisible({ timeout: 60_000 });
    await k.getByTestId("kiosk-finish").click();
    await expect(k.getByTestId("kiosk-done-code")).toBeVisible();
    await expect(k.getByTestId("kiosk-code")).toHaveCount(0);
  }, { page: k });
  const hand = async (id: string) => (await must<{ id: string; status: string }[]>("передачи", db().from("org_handovers").select("id, status, org_books!inner(family_id)").eq("org_books.family_id", id).order("created_at", { ascending: false })));
  await osm.check("«Семье сейчас»: код виден сразу", async () => {
    await open(now);
    await tell();
    await expect(k.getByText(/Записано рассказов сегодня/)).toBeVisible({ timeout: 60_000 });
    await k.getByTestId("kiosk-finish").click();
    await expect(k.getByTestId("kiosk-code")).toBeVisible({ timeout: 30_000 });
    await expect(k.getByText("Код сработает один раз. Действует 15 минут")).toBeVisible();
  }, { page: k });
  await osm.check("Прошло 15 минут: «Код больше не действует» и «Показать новый код»", async () => {
    await must("срок вышел", db().from("org_handovers").update({ expires_at: ago(1000) }).eq("id", (await hand(now))[0]!.id));
    await expect(k.getByTestId("kiosk-code-gone")).toBeVisible({ timeout: 20_000 });
  }, { page: k });
  await osm.check("«Показать новый код», потом «Готово»: прежний код погашен", async () => {
    await k.getByRole("button", { name: "Показать новый код" }).click();
    await expect(k.getByTestId("kiosk-code")).toBeVisible({ timeout: 20_000 });
    await k.getByTestId("kiosk-done-close").click();
    await expect(k.getByTestId("kiosk-home")).toBeVisible();
    const list = await hand(now);
    osm.note(`передачи: ${list.map((x) => x.status).join(", ")}`);
    expect(["revoked", "expired"]).toContain(list[0]!.status);
  }, { page: k });
  await osm.check("Экран «Спасибо!» закрывается сам через 2 минуты", async () => {
    await open(kept);
    await k.getByTestId("kiosk-finish").click();
    await expect(k.getByTestId("kiosk-done")).toBeVisible();
    await expect(k.getByTestId("kiosk-home")).toBeVisible({ timeout: 135_000 });
  }, { page: k });
});

osmotr("8-44 Планшет отключили посреди рассказа: запись цела и уходит после подключения", { role: "рассказчик, планшет", timeoutMin: 9 }, async ({ page, osm }) => {
  const c = await center(osm, page, "Обрыв записи");
  const { page: k, id, ctx } = await tablet(osm, c.org);
  await fakeMicrophone(k);
  await chunksEverySecond(k);
  const family = await bookFromTablet(k.request, "Б3-3 Прерванная Анна", LATER);
  await osm.step("Человек говорит, планшет отключают в кабинете", async () => {
    await k.goto(`/kiosk/session/${family}`);
    await expect(k.getByTestId("kiosk-skip").or(k.getByTestId("kiosk-consent-next"))).toBeVisible({ timeout: 60_000 });
    if (await k.getByTestId("kiosk-consent-next").isVisible()) {
      await k.getByRole("checkbox").first().check();
      await k.getByTestId("kiosk-consent-next").click();
    }
    await k.getByTestId("record-start").click({ timeout: 60_000 });
    await k.waitForTimeout(2000);
    await must("отключили", db().from("org_tablets").update({ revoked_at: ago(0) }).eq("id", id));
  }, { page: k });
  await osm.check("Не позже минуты: полоса «Планшет отключили от центра. Запись останется на планшете»", async () => {
    await expect(k.getByTestId("kiosk-gone-band")).toBeVisible({ timeout: 75_000 });
  }, { page: k });
  await osm.check("«Что дальше»: «Запись сохранена на планшете», названия центра нет", async () => {
    await k.getByTestId("kiosk-gone-band").getByRole("link").click();
    await expect(k.getByTestId("kiosk-gone")).toBeVisible();
    await expect(k.getByTestId("kiosk-kept")).toBeVisible();
    await expect(k.getByText(c.name)).toHaveCount(0);
  }, { page: k });
  await osm.check("Подключили к тому же центру: в той же книге ждёт запись, её можно отправить", async () => {
    await pairTablet(ctx, base(), c.org);
    await k.goto(`/kiosk/session/${family}`);
    await expect(k.getByTestId("kiosk-consent-next").or(k.getByTestId("kiosk-skip")).first()).toBeVisible({ timeout: 30_000 });
    if (await k.getByTestId("kiosk-consent-next").isVisible()) {
      await k.getByRole("checkbox").first().check();
      await k.getByTestId("kiosk-consent-next").click();
    }
    await expect(k.getByTestId("record-send").or(k.getByText(/Нашли запись|несохран|не отправл|Осталась запись/i)).first()).toBeVisible({ timeout: 60_000 });
  }, { page: k });
  await osm.check("Отправили: рассказ в книге", async () => {
    const send = k.getByTestId("record-send");
    if (!(await send.isVisible())) await k.getByRole("button", { name: /Отправить|Сохранить|Продолжить/ }).first().click({ timeout: 15_000 });
    if (await send.isVisible()) await send.click();
    await expect(async () => expect(await stories(family)).toBe(1)).toPass({ timeout: 60_000 });
  }, { page: k });
});

osmotr("8-42 П-11 Очередь дня в Нью-Йорке: дата и начатая утром книга", { role: "волонтёр" }, async ({ page, osm }) => {
  const c = await center(osm, page, "Другой пояс", { tz: "America/New_York" });
  const { page: k } = await tablet(osm, c.org);
  const family = await bookFromTablet(k.request, "Б3-3 Утренняя Анна", LATER);
  await ready(family, ["roots"]);
  const local = (tz: string, d = new Date()) => d.toLocaleDateString("ru-RU", { day: "numeric", month: "long", weekday: "long", timeZone: tz });
  // начало сегодняшнего дня в Алматы — это 14:00 (зимой) вчера или сегодня в Нью-Йорке: книгу начали на полчаса раньше
  const almaty = new Date(Date.now() + 5 * 3_600_000);
  almaty.setUTCHours(0, 0, 0, 0);
  const start = new Date(almaty.getTime() - 5 * 3_600_000 - 1_800_000);
  await must("начали раньше", db().from("org_books").update({ created_at: start.toISOString() }).eq("family_id", family));
  await must("начали раньше", db().from("families").update({ created_at: start.toISOString() }).eq("id", family));
  await must("начали раньше", db().from("stories").update({ created_at: start.toISOString() }).eq("family_id", family));
  await must("начали раньше", db().from("storytellers").update({ created_at: start.toISOString() }).eq("family_id", family));
  await osm.check("Дата в очереди — местная", async () => {
    await k.goto("/kiosk/queue");
    osm.note(`Нью-Йорк: ${local("America/New_York")}; Алматы: ${local("Asia/Almaty")}; книга начата в ${start.toISOString()}`);
    await expect(k.getByTestId("kiosk-today")).toContainText(local("America/New_York"));
  }, { page: k });
  await osm.check("Книга, начатая сегодня по местным часам, есть в «Продолжить книгу»", async () => {
    const same = local("America/New_York", start) === local("America/New_York");
    osm.note(`книга начата ${same ? "сегодня" : "вчера"} по часам Нью-Йорка`);
    await expect(k.getByTestId("kiosk-continue")).toHaveCount(same ? 1 : 0);
  }, { page: k });
});
