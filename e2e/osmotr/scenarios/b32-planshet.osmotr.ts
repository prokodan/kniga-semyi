// Б3-2, область 11: планшет центра в плохих условиях — нет сети, перезагрузка, двойное нажатие, «Назад», старый код.
import { test, type BrowserContext, type Page } from "@playwright/test";
import { bookFromTablet, pairTablet } from "../../centers-books-support";
import { addMember, newCenter } from "../../centers-support";
import { fastMicrophone } from "../../long-record.mic";
import { kioskCountry } from "../../support";
import { ANGL, db, must, rows, setEst, setiNet, skazano, vidno } from "../b32-support";
import { expect, osmotr, type Osm } from "../stand";

const base = () => test.info().project.use.baseURL!;
const knigi = (org: string) => rows<{ family_id: string }>("книги", db().from("org_books").select("family_id").eq("org_id", org));
const rasskazy = (id: string) => rows<{ id: string }>("рассказы", db().from("stories").select("id").eq("family_id", id));
const tsentr = (osm: Osm, ctx: BrowserContext, what: string) =>
  osm.step("Центр с подключённым планшетом", async () => {
    const org = await newCenter(`Б3-2 ${what} ${osm.device}`);
    await pairTablet(ctx, base(), org);
    return org;
  }, { shot: false });
const slova = async (page: Page, osm: Osm) => osm.note((await page.locator("main").innerText()).replace(/\s+/g, " ").slice(0, 260));
const NET = { plan: "later" as const, staff: false, screen: false };

osmotr("Планшет: книга без сети, двойное «Да»", { role: "волонтёр", timeoutMin: 12 }, async ({ page, osm }) => {
  const org = await tsentr(osm, page.context(), "музей");
  const doVoprosa = async (name: string) => {
    await page.goto("/kiosk/queue");
    await page.getByTestId("kiosk-new-person").click();
    await kioskCountry(page);
    await page.getByLabel(/Как зовут/).fill(name);
    await page.getByRole("button", { name: "Дальше", exact: true }).click();
    await page.getByTestId("start-plan-later").click();
    await expect(page.getByTestId("start-record")).toBeVisible();
  };
  await osm.step("11-40 «Назад» в вопросах согласия: введённое на месте", async () => {
    await doVoprosa("Вымышленная Вера");
    await page.getByTestId("start-back").click();
    await expect(page.getByTestId("start-plan")).toBeVisible();
    await page.getByTestId("start-back").click();
    await expect(page.getByLabel(/Как зовут/)).toHaveValue("Вымышленная Вера");
  });
  await osm.check("11-40 Системная «Назад» посреди вопросов: книги нет, имя не потеряно молча", async () => {
    await page.getByRole("button", { name: "Дальше", exact: true }).click();
    await page.getByTestId("start-plan-later").click();
    await page.goBack();
    await page.waitForTimeout(1_500);
    osm.note(`адрес: ${new URL(page.url()).pathname}`);
    await slova(page, osm);
    expect(await knigi(org)).toHaveLength(0);
  });
  const doKontsa = async () => {
    for (let i = 0; i < 4; i++) {
      if (await page.getByTestId("start-screen").isVisible()) return;
      await page.getByTestId("start-yes").click();
      await page.waitForTimeout(400);
    }
  };
  await osm.check("11-05 Без сети последний ответ: «Ничего не потеряно»", async () => {
    await doVoprosa("Вымышленная Нина");
    await doKontsa();
    await setiNet(page);
    await page.getByTestId("start-yes").click();
    await page.waitForTimeout(6_000);
    await slova(page, osm);
    expect(await vidno(page, ANGL)).toEqual([]);
    expect((await vidno(page, /Ничего не потеряно|связ|интернет/i)).length).toBeGreaterThan(0);
  });
  await setEst(page);
  await osm.step("11-05 11-34 Сеть вернулась, двойное нажатие: книга одна", async () => {
    await page.getByTestId("start-retry").or(page.getByTestId("start-yes")).first().dblclick();
    await page.waitForURL(/\/kiosk\/session\//);
    await page.waitForTimeout(2_000);
    expect(await knigi(org)).toHaveLength(1);
  });
  await osm.check("11-34 Двойное «Да, записывайте»: книга одна", async () => {
    await doVoprosa("Вымышленный Пётр");
    await doKontsa();
    await page.getByTestId("start-yes").dblclick();
    await page.waitForURL(/\/kiosk\/session\//);
    await page.waitForTimeout(2_000);
    expect(await knigi(org)).toHaveLength(2);
  });
});

osmotr("Планшет: запись без сети и после перезагрузки", { role: "волонтёр", timeoutMin: 12 }, async ({ page, osm }) => {
  await fastMicrophone(page, 1);
  const org = await tsentr(osm, page.context(), "архив");
  const id = await bookFromTablet(page.request, "Вымышленная Анна", NET);
  const otkryt = async (p: Page) => {
    await p.goto(`/kiosk/session/${id}`);
    await expect(p.getByTestId("kiosk-skip").or(p.getByTestId("kiosk-consent-next"))).toBeVisible({ timeout: 60_000 });
    if (await p.getByTestId("kiosk-consent-next").isVisible()) {
      await p.getByRole("checkbox").first().check();
      await p.getByTestId("kiosk-consent-next").click();
    }
    await expect(p.getByTestId("kiosk-skip")).toBeVisible({ timeout: 60_000 });
  };
  const vopros = async (p: Page) => ((await p.getByRole("heading").first().textContent()) ?? "").trim();
  const govorit = async (p: Page) => {
    await p.getByRole("button", { name: "Начать запись" }).click();
    await p.waitForTimeout(7_000);
  };
  const sohranit = (p: Page) => p.getByRole("button", { name: "Сохранить рассказ" });
  await osm.step("11-04 Рассказ записан", async () => {
    await otkryt(page);
    await govorit(page);
    await page.getByRole("button", { name: "Готово" }).click();
    await expect(sohranit(page)).toBeVisible();
  });
  await osm.check("11-04 Без сети «Сохранить рассказ»: понятно, запись цела", async () => {
    await setiNet(page);
    await sohranit(page).click();
    await page.waitForTimeout(6_000);
    await slova(page, osm);
    await skazano(page, osm);
  });
  await setEst(page);
  await osm.step("11-04 Сеть вернулась: рассказ ушёл, один", async () => {
    const e = page.getByRole("button", { name: /Сохранить рассказ|ещё раз/ }).first();
    if (await e.isVisible().catch(() => false)) await e.click();
    await expect.poll(async () => (await rasskazy(id)).length, { timeout: 60_000 }).toBe(1);
    await page.waitForTimeout(4_000);
    expect(await rasskazy(id)).toHaveLength(1);
  });
  await osm.check("11-04 Без сети следующий вопрос", async () => {
    await otkryt(page);
    await setiNet(page);
    await page.getByTestId("kiosk-skip").click();
    await page.waitForTimeout(6_000);
    await slova(page, osm);
    expect(await vidno(page, ANGL)).toEqual([]);
    await setEst(page);
    const r = page.getByTestId("kiosk-retry");
    if (await r.isVisible().catch(() => false)) await r.click();
    await expect(page.getByTestId("kiosk-skip")).toBeVisible({ timeout: 60_000 });
  });
  let q = "";
  await osm.step("11-19 Говорим, и планшет перезагрузился", async () => {
    await otkryt(page);
    q = await vopros(page);
    await govorit(page);
  });
  const w = await page.context().newPage();
  await osm.step("11-19 Открыли снова: тот же вопрос, запись предлагают", async () => {
    await page.close({ runBeforeUnload: false });
    await otkryt(w);
    await slova(w, osm);
    expect(await vopros(w)).toBe(q);
    await expect(sohranit(w).or(w.getByText(/Нашли запись/)).first()).toBeVisible();
  }, { page: w });
  await osm.check("11-19 В другой книге этой записи нет", async () => {
    const other = await bookFromTablet(w.request, "Вымышленный Борис", NET);
    await w.goto(`/kiosk/session/${other}`);
    await w.waitForTimeout(3_000);
    await expect(w.getByText(/Нашли запись/)).toHaveCount(0);
  }, { page: w });
  await osm.check("11-19 Сохранили восстановленную: второй рассказ на месте", async () => {
    await otkryt(w);
    await sohranit(w).click();
    await expect.poll(async () => (await rasskazy(id)).length, { timeout: 60_000 }).toBe(2);
  }, { page: w });
  await osm.check("11-40 После завершённого дня «Назад» не показывает чужих имён", async () => {
    await w.goto("/kiosk/queue");
    await expect(w.getByText("Вымышленная Анна").first()).toBeVisible().catch(() => osm.note("имени Анны в списке дня нет"));
    await w.goto("/kiosk");
    await w.getByTestId("kiosk-end-day").click();
    await w.getByTestId("kiosk-end-day-yes").click();
    await expect(w.getByTestId("kiosk-volunteer")).toHaveCount(0);
    await w.goBack();
    await w.waitForTimeout(2_500);
    osm.note(`адрес: ${new URL(w.url()).pathname}`);
    await expect(w.getByText(/Вымышленн/)).toHaveCount(0);
  }, { page: w });
  expect(org).toBeTruthy();
});

osmotr("Планшет: «Показ» и «Чтение» без сети", { role: "зал", timeoutMin: 12 }, async ({ page, osm }) => {
  const org = await tsentr(osm, page.context(), "зал");
  const id = await bookFromTablet(page.request, "Вымышленная Мария", { plan: "later", staff: true, screen: true });
  const [st] = await rows<{ id: string }>("рассказчик", db().from("storytellers").select("id").eq("family_id", id));
  const text = Array.from({ length: 5 }, (_, i) => `Абзац ${i + 1}. Весной вся семья сажала сад, а вечером пели песни.`).join("\n\n");
  await must("глава", db().from("stories").insert({ family_id: id, storyteller_id: st!.id, block: "roots", question_id: "roots-01", transcript: text, text_ru: text, title: "Дом у реки", status: "ready", duration_sec: 60 }));
  for (const [chto, path, sel] of [
    ["Показ", "/kiosk/show", `[data-show2] [data-shelf-book="${id}"]`],
    ["Чтение", "/kiosk/read", `button[data-shelf-book="${id}"]`],
  ] as const) {
    await osm.step(`11-06 «${chto}»: книга на экране`, async () => {
      await page.goto(path);
      await expect(page.locator(sel)).toBeVisible();
    });
    await osm.check(`11-06 «${chto}» больше минуты без сети: книги убраны`, async () => {
      await setiNet(page);
      await expect(page.locator(sel)).toHaveCount(0, { timeout: 110_000 });
      osm.note((await page.locator("body").innerText()).replace(/\s+/g, " ").slice(0, 200));
      expect(await vidno(page, ANGL)).toEqual([]);
    });
    await osm.check(`11-06 «${chto}»: сеть вернулась, книга появилась сама`, async () => {
      await setEst(page);
      await expect(page.locator(sel)).toBeVisible({ timeout: 60_000 });
    });
  }
  expect(org).toBeTruthy();
});

osmotr("Планшет: подключение и коды", { role: "волонтёр", timeoutMin: 12 }, async ({ page, osm }) => {
  const kab = await osm.person();
  const boss = osm.email("boss");
  await osm.step("Руководитель входит", () => osm.login(boss, kab), { page: kab, shot: false });
  const org = await newCenter(`Б3-2 клуб ${osm.device}`);
  await addMember(org, boss, "manager");
  const kod = async (n: number) => {
    await kab.goto("/center/tablets");
    await kab.getByLabel("Название, чтобы не спутать").fill(`Зал ${n}`);
    await kab.getByRole("button", { name: "Добавить планшет" }).click();
    const c = ((await kab.getByTestId("tablet-code").first().textContent()) ?? "").trim();
    osm.secret(c);
    return c;
  };
  const vvesti = async (c: string) => {
    await page.goto("/kiosk");
    await page.getByTestId("kiosk-connect").click();
    await page.getByTestId("kiosk-connect-input").fill(c);
  };
  const go = page.getByRole("button", { name: "Подключить" });
  await osm.check("11-53 Код планшета позже 10 минут: «Код устарел» и что делать", async () => {
    await vvesti(await kod(1));
    await must("код старый", db().from("org_tablet_codes").update({ expires_at: new Date(Date.now() - 60_000).toISOString() }).eq("org_id", org));
    await go.click();
    await page.waitForTimeout(2_500);
    await slova(page, osm);
    expect((await vidno(page, /устарел|больше не действует|новый код|не подош/i)).length).toBeGreaterThan(0);
    await expect(page.getByTestId("kiosk-connected")).toHaveCount(0);
  });
  await osm.check("11-07 «Подключить» без сети: «Нет связи», код на месте", async () => {
    await vvesti(await kod(2));
    await setiNet(page);
    await go.click();
    await page.waitForTimeout(3_000);
    await skazano(page, osm);
    await expect(page.getByTestId("kiosk-connect-input")).not.toHaveValue("");
  });
  await setEst(page);
  await osm.step("11-34 Двойное «Подключить»: планшет один", async () => {
    await vvesti(await kod(3));
    await go.dblclick();
    await expect(page.getByTestId("kiosk-connected")).toBeVisible();
    await page.waitForTimeout(1_500);
    expect(await rows("планшеты", db().from("org_tablets").select("id").eq("org_id", org))).toHaveLength(1);
  });
  let pin = "";
  await osm.step("Код волонтёра", async () => {
    await kab.goto("/center/volunteers");
    await kab.getByLabel("Имя и фамилия").fill("Вымышленный Волонтёр");
    await kab.getByRole("button", { name: "Добавить волонтёра" }).click();
    pin = ((await kab.getByTestId("volunteer-code").first().textContent()) ?? "").trim();
    osm.secret(pin);
    await page.goto("/kiosk");
    await page.getByTestId("kiosk-home-record").click();
    await expect(page.getByTestId("kiosk-code")).toBeVisible();
  }, { shot: false });
  await osm.check("11-34 Двойное «Войти» с неверным кодом: потрачена одна попытка", async () => {
    await page.getByTestId("kiosk-code-input").fill(String((Number(pin) + 1) % 10_000).padStart(4, "0"));
    await page.getByTestId("kiosk-code-go").dblclick();
    await expect(page.getByText(/Осталось попыток/)).toBeVisible();
    await page.waitForTimeout(1_500);
    osm.note((await vidno(page, /Осталось попыток/)).join(" "));
    await expect(page.getByText("Осталось попыток: 4")).toBeVisible();
  });
  await osm.check("11-07 «Войти» без сети: понятно, попытка не потрачена", async () => {
    await page.getByTestId("kiosk-code-input").fill(pin);
    await setiNet(page);
    await page.getByTestId("kiosk-code-go").click();
    await page.waitForTimeout(3_000);
    await skazano(page, osm);
  });
  await osm.step("11-07 Сеть вернулась: вошёл", async () => {
    await setEst(page);
    await page.getByTestId("kiosk-code-input").fill(pin);
    await page.getByTestId("kiosk-code-go").click();
    await expect(page).toHaveURL(/\/kiosk\/queue$/);
  });
});
