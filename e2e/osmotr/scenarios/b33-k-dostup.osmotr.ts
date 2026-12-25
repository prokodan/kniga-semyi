// Б3-3, область 8: кто и как попадает на планшет центра. Коды, пауза, конец дня, отключение, соседний центр.
import type { Page } from "@playwright/test";
import { osmotr } from "../stand";
import { ago, base, bookFromTablet, center, db, expect, LATER, must, pairTablet, ready, runJob, tablet } from "../b33";
import { newCenter } from "../../centers-support";

const typeCode = async (p: Page, code: string) => {
  await p.getByTestId("kiosk-code-input").fill(code);
  await p.getByTestId("kiosk-code-go").click();
};
const other = (code: string, n: number) => String((Number(code) + n) % 10_000).padStart(4, "0");
const read = async (p: Page, id: string) => ((await p.getByTestId(id).first().textContent()) ?? "").trim();

osmotr("8-01 8-03 Код подключения: срок вышел, неверный код, нет сети", { role: "руководитель, планшет" }, async ({ page, osm }) => {
  const c = await center(osm, page, "Код планшета");
  await osm.step("Кабинет: «Добавить планшет», виден код и срок", async () => {
    await page.goto("/center/tablets");
    await page.getByLabel("Название, чтобы не спутать").fill("Зал");
    await page.getByRole("button", { name: "Добавить планшет" }).click();
    osm.secret(await read(page, "tablet-code"));
    await expect(page.getByText(/Код действует ещё \d+ мин/)).toBeVisible();
  });
  const code = await read(page, "tablet-code");
  await must("срок кода вышел", db().from("org_tablet_codes").update({ expires_at: ago(1000) }).eq("org_id", c.org));
  const kiosk = await osm.person();
  await osm.check("Планшет: код, срок которого вышел, не подходит", async () => {
    await kiosk.goto("/kiosk/connect");
    await kiosk.getByTestId("kiosk-connect-input").fill(code);
    await kiosk.getByRole("button", { name: "Подключить" }).click();
    await expect(kiosk.getByText("Код не подошёл")).toBeVisible();
  }, { page: kiosk });
  await osm.check("Без интернета: «Нет связи», введённое не пропало", async () => {
    await kiosk.goto("/kiosk/connect");
    await kiosk.getByTestId("kiosk-connect-input").fill("AAAAAA");
    await kiosk.waitForLoadState("networkidle").catch(() => undefined); // скрипты страницы нужны до обрыва сети
    await kiosk.context().setOffline(true);
    await kiosk.getByRole("button", { name: "Подключить" }).click();
    await expect(kiosk.getByText("Нет связи. Проверьте интернет и попробуйте ещё раз")).toBeVisible();
    await expect(kiosk.getByTestId("kiosk-connect-input")).toHaveValue("AAAAAA");
  }, { page: kiosk });
  await kiosk.context().setOffline(false);
  await osm.check("Неверный код много раз подряд: просят подождать 10 минут", async () => {
    let n = 0;
    await expect(async () => {
      n++;
      await kiosk.getByTestId("kiosk-connect-input").fill(`BBBB${String(n).padStart(2, "2")}`);
      await kiosk.getByRole("button", { name: "Подключить" }).click();
      await expect(kiosk.getByText("Слишком много неверных кодов. Подождите 10 минут")).toBeVisible({ timeout: 1500 });
    }).toPass({ timeout: 40_000 });
    osm.note(`пауза после ${n} попыток (вместе с двумя прежними)`);
  }, { page: kiosk });
});

osmotr("8-04 8-05 8-06 8-07 8-09 8-40 Код волонтёра: пауза, смена кода, выключение, конец дня", { role: "волонтёр, сотрудник" }, async ({ page, osm }) => {
  const c = await center(osm, page, "Код волонтёра");
  const add = async (name: string) => {
    await page.goto("/center/volunteers");
    await page.getByLabel("Имя и фамилия").fill(name);
    await page.getByRole("button", { name: "Добавить волонтёра" }).click();
    const code = await read(page, "volunteer-code");
    expect(code).toMatch(/^\d{4}$/);
    osm.secret(code);
    return code;
  };
  let code = "";
  await osm.step("Кабинет: волонтёр добавлен, код показан один раз", async () => {
    code = await add("Волонтёр Выдуманный");
  });
  const { page: kiosk, id } = await tablet(osm, c.org);
  await must("день ещё не открыт", db().from("org_tablets").update({ day_id: null }).eq("id", id));
  await must("день закрыт", db().from("org_days").update({ closed_at: ago(0) }).eq("tablet_id", id));
  await osm.step("Планшет: главный экран, три плитки, дня ещё нет", async () => {
    await kiosk.goto("/kiosk");
    for (const t of ["kiosk-home-record", "kiosk-home-show", "kiosk-home-read"]) await expect(kiosk.getByTestId(t)).toBeVisible();
    await expect(kiosk.getByTestId("kiosk-volunteer")).toHaveCount(0);
  }, { page: kiosk });
  await osm.check("Код с экранных кнопок: неверный, «Стереть цифру», верный, день открыт", async () => {
    await kiosk.getByTestId("kiosk-home-record").click();
    await typeCode(kiosk, other(code, 1));
    await expect(kiosk.getByText("Осталось попыток: 4")).toBeVisible();
    await kiosk.getByTestId("kiosk-code-input").fill("");
    for (const d of code) await kiosk.getByRole("button", { name: d, exact: true }).click();
    await kiosk.getByRole("button", { name: "Стереть цифру" }).click();
    await kiosk.getByRole("button", { name: code[3]!, exact: true }).click();
    await kiosk.getByTestId("kiosk-code-go").click();
    await expect(kiosk).toHaveURL(/\/kiosk\/queue$/);
  }, { page: kiosk });
  await osm.check("«Завершить день» → «Вернуться»: ничего не изменилось", async () => {
    await kiosk.goto("/kiosk");
    await expect(kiosk.getByTestId("kiosk-volunteer")).toContainText("Волонтёр Выдуманный");
    await kiosk.getByTestId("kiosk-end-day").click();
    await expect(kiosk.getByText("Завершить день?")).toBeVisible();
  }, { page: kiosk });
  await osm.check("Без сети «Завершить» говорит о связи, окно остаётся", async () => {
    await kiosk.context().setOffline(true);
    await kiosk.getByTestId("kiosk-end-day-yes").click();
    await expect(kiosk.getByText(/Нет связи|Не сохранилось/)).toBeVisible();
  }, { page: kiosk });
  await kiosk.context().setOffline(false);
  await osm.check("«Вернуться», день открыт; потом «Завершить», код снова нужен", async () => {
    await kiosk.getByRole("button", { name: "Вернуться" }).click();
    await kiosk.goto("/kiosk/queue");
    await expect(kiosk.getByTestId("kiosk-today")).toBeVisible();
    await kiosk.goto("/kiosk");
    await kiosk.getByTestId("kiosk-end-day").click();
    await kiosk.getByTestId("kiosk-end-day-yes").click();
    await expect(kiosk.getByTestId("kiosk-volunteer")).toHaveCount(0);
    await kiosk.getByTestId("kiosk-home-record").click();
    await expect(kiosk.getByTestId("kiosk-code")).toBeVisible();
  }, { page: kiosk });
  await osm.check("Пять ошибок: пауза, перезагрузка её не снимает", async () => {
    for (let i = 1; i <= 5; i++) {
      await typeCode(kiosk, other(code, i));
      if (i < 5) await expect(kiosk.getByText(`Осталось попыток: ${5 - i}`)).toBeVisible();
    }
    await expect(kiosk.getByTestId("kiosk-code-paused")).toBeVisible();
    await kiosk.reload();
    await expect(kiosk.getByTestId("kiosk-code-paused")).toBeVisible();
  }, { page: kiosk });
  await osm.check("Кабинет: у планшета видна пауза", async () => {
    await page.goto("/center/tablets");
    await expect(page.getByText(/Код вводили неверно 5 раз/)).toBeVisible();
  });
  await osm.check("П-15: пауза прошла, экран сам вернул ввод кода (ждём минуту)", async () => {
    await must("паузе конец", db().from("org_tablets").update({ paused_until: ago(1000), bad_codes: 0 }).eq("id", id));
    // минуты планшет считает по своим часам (components/kiosk/center/countdown.ts): в базе срок вышел, сдвигаем и часы страницы
    await kiosk.evaluate(() => {
      const now = Date.now;
      Date.now = () => now() + 16 * 60_000;
    });
    await expect(kiosk.getByTestId("kiosk-code-input")).toBeVisible({ timeout: 65_000 });
  }, { page: kiosk });
  await osm.check("После перезагрузки верный код открывает день", async () => {
    await kiosk.reload();
    await typeCode(kiosk, code);
    await expect(kiosk).toHaveURL(/\/kiosk\/queue$/);
  }, { page: kiosk });
  const row = () => page.locator("li").filter({ hasText: "Волонтёр Выдуманный" }).first();
  let fresh = "";
  await osm.check("Кабинет: «Сменить код», новый код показан", async () => {
    await page.goto("/center/volunteers");
    await row().getByRole("button", { name: "Сменить код" }).click();
    await expect(async () => {
      fresh = await read(page, "volunteer-code");
      expect(fresh).toMatch(/^\d{4}$/);
    }).toPass();
    osm.secret(fresh);
  });
  const endDay = async () => {
    await must("день закончен", db().from("org_tablets").update({ day_id: null, bad_codes: 0, paused_until: null }).eq("id", id));
    await must("день закончен", db().from("org_days").update({ closed_at: ago(0) }).eq("tablet_id", id).is("closed_at", null));
    await kiosk.goto("/kiosk/code");
  };
  await osm.check("Планшет: прежний код не подходит, новый подходит", async () => {
    await endDay();
    if (fresh !== code) {
      await typeCode(kiosk, code);
      await expect(kiosk.getByText(/Осталось попыток/)).toBeVisible();
    }
    await typeCode(kiosk, fresh);
    await expect(kiosk).toHaveURL(/\/kiosk\/queue$/);
  }, { page: kiosk });
  await osm.check("Кабинет: «Выключить» → «Да, выключить»", async () => {
    await page.goto("/center/volunteers");
    await row().locator("summary", { hasText: "Выключить" }).click();
    await expect(row().getByText("Код сразу перестанет работать")).toBeVisible();
    await row().getByRole("button", { name: "Да, выключить" }).click({ timeout: 10_000 });
    await expect(page.getByText("Выключен: код не работает")).toBeVisible();
  });
  await osm.check("Планшет: код выключенного волонтёра не подходит", async () => {
    await kiosk.goto("/kiosk/queue");
    osm.note(`день выключенного волонтёра ${(await kiosk.getByTestId("kiosk-today").count()) ? "ещё открыт" : "закрыт"}`);
    await endDay();
    await typeCode(kiosk, fresh);
    await expect(kiosk.getByText(/Осталось попыток/)).toBeVisible();
  }, { page: kiosk });
  await osm.check("Кабинет: «Включить и выдать код»", async () => {
    await row().getByRole("button", { name: "Включить и выдать код" }).click({ timeout: 10_000 });
    await expect(page.getByTestId("volunteer-code").first()).toHaveText(/\d{4}/);
    osm.secret(await read(page, "volunteer-code"));
  });
});

osmotr("8-08 8-28 8-41 8-43 8-54 Прямые адреса, чужая и забранная книга, ночь, отключение", { role: "планшет" }, async ({ page, osm }) => {
  const c = await center(osm, page, "Чужие двери");
  const foreign = await newCenter(osm.bookName("Соседний центр"));
  const a = await tablet(osm, c.org);
  const f = await osm.person();
  await pairTablet(f.context(), base(), foreign);
  const mine = await bookFromTablet(a.page.request, "Б3-3 Своя Анна", LATER);
  const given = await bookFromTablet(a.page.request, "Б3-3 Отданная Вера", LATER);
  const theirs = await bookFromTablet(f.request, "Б3-3 Чужая Ольга", LATER);
  await ready(mine, ["roots"]);
  await must("у семьи", db().from("org_books").update({ custody: "family", handed_at: ago(0) }).eq("family_id", given));
  const k = a.page;
  await osm.check("Книга другого центра: «Карточка не найдена», имени нет", async () => {
    await k.goto(`/kiosk/session/${theirs}`);
    await expect(k.getByText("Карточка не найдена")).toBeVisible();
    expect(await k.content()).not.toContain("Чужая Ольга");
  }, { page: k });
  await osm.check("«В очередь дня»: чужого человека в очереди нет", async () => {
    await k.getByRole("link", { name: "В очередь дня" }).click();
    await expect(k.getByTestId("kiosk-today")).toContainText("Своя Анна");
    await expect(k.getByTestId("kiosk-today")).not.toContainText("Чужая Ольга");
  }, { page: k });
  await osm.check("Книга, которую забрала семья: «Книга уже у семьи…»", async () => {
    await k.goto(`/kiosk/session/${given}`);
    await expect(k.getByText(/уже у семьи/)).toBeVisible({ timeout: 30_000 });
  }, { page: k });
  for (const [from, to] of [["/kiosk/archive", "/kiosk/read"], ["/kiosk/archive/show", "/kiosk/show"], ["/kiosk/archive/show2", "/kiosk/show"]] as const)
    await osm.check(`Прежний адрес ${from} ведёт на ${to}`, async () => {
      await k.goto(from);
      await expect(k).toHaveURL(new RegExp(`${to}$`));
      expect(await k.content()).not.toContain("Чужая Ольга");
      // режим меняет сам экран запросом после загрузки: вернуть «запись» раньше него — планшет останется в показе
      await expect.poll(async () => (await must<{ mode: string }[]>("режим", db().from("org_tablets").select("mode").eq("id", a.id)))[0]!.mode).toBe(to.endsWith("read") ? "read" : "show");
      await must("режим записи", db().from("org_tablets").update({ mode: "work" }).eq("id", a.id));
    }, { page: k });
  await osm.check("Ночь: день закрыт заданием, экран очереди сам просит код (ждём минуту)", async () => {
    await k.goto("/kiosk/queue");
    await expect(k.getByTestId("kiosk-today")).toBeVisible();
    await must("день забыли закончить", db().from("org_days").update({ closes_at: ago(60_000) }).eq("tablet_id", a.id));
    const r = await runJob(page, "centers.night");
    osm.note(`задание ночи: ${JSON.stringify(r)}`);
    await expect(k.getByTestId("kiosk-code")).toBeVisible({ timeout: 75_000 });
  }, { page: k });
  await osm.check("Без кода волонтёра: очередь, новый человек, запись — экран кода без имён", async () => {
    for (const p of ["/kiosk/queue", "/kiosk/new", `/kiosk/session/${mine}`]) {
      await k.goto(p);
      await expect(k.getByTestId("kiosk-code"), p).toBeVisible();
      expect(await k.content(), p).not.toContain("Своя Анна");
    }
  }, { page: k });
  await osm.check("Кабинет: «Отключить» → «Да, отключить»", async () => {
    await k.goto("/kiosk");
    await expect(k.getByTestId("kiosk-home")).toBeVisible();
    await page.goto("/center/tablets");
    const card = page.getByTestId("tablet-list").locator("li").first();
    await card.locator("summary").click();
    await card.getByRole("button", { name: "Да, отключить" }).click();
    await expect(page.getByText("Планшетов пока нет")).toBeVisible();
  });
  await osm.check("Планшет, который никто не трогал, закрылся сам не позже минуты", async () => {
    await expect(k.getByTestId("kiosk-gone")).toBeVisible({ timeout: 75_000 });
    await expect(k.getByText(c.name)).toHaveCount(0);
    expect((await k.request.get("/api/kiosk/tablet")).status()).toBe(401);
    expect((await k.request.post("/api/kiosk/families", { multipart: { name: "Б3-3 Нет", region: "kz", consent: "yes", plan: "later", showStaff: "yes", showScreen: "yes" } })).status()).toBe(401);
  }, { page: k });
});
