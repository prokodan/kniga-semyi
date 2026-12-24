// Б3-3, область 8: что видят люди в зале. Языки, оформление, заставка, «Показ», «Чтение».
import type { Page } from "@playwright/test";
import { fakeMicrophone } from "../../support";
import { osmotr } from "../stand";
import { base, bookFromTablet, center, db, expect, LATER, must, pairTablet, ready, tablet } from "../b33";
import { newCenter } from "../../centers-support";

const CYR = /[А-Яа-яЁё]{3,}/;
const LANGS = [["en", "English"], ["kk", "Қазақша"], ["ko", "한국어"], ["uk", "Українська"], ["tr", "Türkçe"]] as const;
const show = (family: string, on: boolean) => must("показ", db().from("org_books").update({ show_screen: on }).eq("family_id", family));

osmotr("8-29 8-30 Весь путь планшета на пяти языках, возврат к языку центра", { role: "рассказчик", timeoutMin: 12 }, async ({ page, osm }) => {
  const c = await center(osm, page, "Bridge");
  await must("языки", db().from("org_brand").upsert({ org_id: c.org, langs: ["ru", "en", "kk", "ko", "uk", "tr"] }));
  const { page: k } = await tablet(osm, c.org);
  await fakeMicrophone(k);
  /** Русские слова там, где их быть не должно: имена волонтёра и центра вырезаем. */
  const russian = async (l: string) => {
    if (l === "kk" || l === "uk") return;
    const text = (await k.locator("body").innerText()).split("\n").filter((x) => CYR.test(x) && !/Волонтёр [0-9a-f]{5}|Русский|Қазақша|Українська|Bridge/.test(x));
    if (text.length) osm.note(`русский текст на экране «${l}»: ${text.slice(0, 5).join(" · ").slice(0, 280)}`);
  };
  for (const [l, label] of LANGS) {
    await osm.check(`${l}: главный экран`, async () => {
      await k.goto("/kiosk");
      await k.getByTestId("kiosk-langs").getByRole("button", { name: label }).click();
      await expect(k.locator("[data-kiosk-v3]")).toHaveAttribute("lang", l);
    }, { page: k });
    await russian(l);
    await osm.check(`${l}: «Кого записываем?»`, async () => {
      await k.getByTestId("kiosk-home-record").click();
      await expect(k.getByTestId("kiosk-today")).toBeVisible();
    }, { page: k });
    await russian(l);
    await osm.check(`${l}: страна`, async () => {
      await k.getByTestId("kiosk-new-person").click();
      await expect(k.getByTestId("kiosk-country-next")).toBeVisible();
    }, { page: k });
    await russian(l);
    await osm.check(`${l}: карточка человека`, async () => {
      await k.getByTestId("kiosk-country-next").click();
      await k.locator('input[name="name"]').fill(`B3-3 Name ${l}`);
    }, { page: k });
    await russian(l);
    await osm.check(`${l}: кому книга`, async () => {
      await k.locator('main form button[type="submit"]').last().click();
      await expect(k.getByTestId("start-plan")).toBeVisible();
    }, { page: k });
    await russian(l);
    for (const [step, press] of [["record", "start-plan-later"], ["staff", "start-yes"], ["screen", "start-yes"]] as const) {
      await osm.check(`${l}: вопрос о согласии «${step}»`, async () => {
        await k.getByTestId(press).click();
        await expect(k.getByTestId(`start-${step}`)).toBeVisible();
      }, { page: k });
      await russian(l);
    }
    await osm.check(`${l}: первый вопрос`, async () => {
      await k.getByTestId("start-yes").click();
      await expect(k.getByTestId("kiosk-skip")).toBeVisible({ timeout: 60_000 });
    }, { page: k });
    await russian(l);
    await osm.check(`${l}: «Спасибо!» и возврат планшета к языку центра`, async () => {
      if (l === "en") {
        await k.getByTestId("record-start").click();
        await k.waitForTimeout(1200);
        await k.getByTestId("record-done").click();
        await k.getByTestId("record-send").click();
        await k.waitForTimeout(4000);
      }
      await k.getByTestId("kiosk-finish").click();
      await expect(k.getByTestId("kiosk-done")).toBeVisible();
    }, { page: k });
    await russian(l);
    await osm.check(`${l}: после «Готово» снова язык центра`, async () => {
      await k.getByTestId("kiosk-done-close").click();
      await expect(k.getByTestId("kiosk-home")).toBeVisible();
      await expect(k.locator("[data-kiosk-v3]")).toHaveAttribute("lang", "ru");
    }, { page: k, shot: false });
  }
});

osmotr("8-31 8-32 8-33 Логотип, цвет, приветствие и заставка", { role: "руководитель, планшет" }, async ({ page, osm }) => {
  const c = await center(osm, page, "Оформление планшета");
  const { page: k } = await tablet(osm, c.org);
  const family = await bookFromTablet(k.request, "Б3-3 Обложкина Анна", LATER);
  await ready(family);
  await osm.step("Планшет до оформления: название центра словами", async () => {
    await k.goto("/kiosk");
    await expect(k.getByTestId("kiosk-home")).toBeVisible();
  }, { page: k });
  await osm.step("Кабинет: «Оформление»", async () => {
    await page.goto("/center/settings/brand");
    await expect(page.locator("main")).toBeVisible();
  });
  await osm.check("Кабинет: цвет, приветствие, «обложки книг» на свободном планшете — сохранено", async () => {
    await page.locator('input[name="color"][value="sea"]').check({ force: true });
    await page.locator('[name="greeting_ru"], [name="greeting"], [name="greeting.ru"]').first().fill("Добро пожаловать в Б3-3 дом");
    await page.locator('input[name="idle"][value="covers"]').check({ force: true });
    await page.locator('input[name="idle"][value="covers"]').locator("xpath=ancestor::form").locator("button[type=submit]").last().click();
    await expect(page.getByTestId("center-brand-note")).toBeVisible();
    const b = await must<{ color: string; idle: string }>("оформление", db().from("org_brand").select("color, idle").eq("org_id", c.org).single());
    expect(b).toEqual({ color: "sea", idle: "covers" });
  });
  await osm.check("Планшет: приветствие и цвет центра, «Сделано с memoroots»", async () => {
    await k.goto("/kiosk");
    await expect(k.getByText("Добро пожаловать в Б3-3 дом")).toBeVisible();
    await expect(k.locator("[data-org-color=sea]")).toHaveCount(1);
    await expect(k.locator("[data-made-with]")).toBeVisible();
  }, { page: k });
  await osm.check("Логотипа по адресу нет: вместо пустой картинки название", async () => {
    await must("логотип пропал", db().from("org_brand").update({ logo_path: "net/takogo.png" }).eq("org_id", c.org));
    await k.goto("/kiosk");
    await expect(k.getByText(c.name).first()).toBeVisible();
  }, { page: k });
  await osm.check("Заставка центра после простоя, приветствие; касание возвращает экран", async () => {
    await k.goto("/kiosk?idle=2");
    await expect(k.getByTestId("kiosk-idle")).toBeVisible({ timeout: 15_000 });
    await expect(k.getByTestId("kiosk-idle")).toContainText("Добро пожаловать в Б3-3 дом");
  }, { page: k });
  await osm.check("П-10: выбраны обложки книг — на заставке обложка", async () => {
    await expect(k.getByTestId("kiosk-idle").locator("[data-cover], img[src*='cover']").first()).toBeVisible({ timeout: 5000 });
  }, { page: k });
  await osm.check("Касание: главный экран на месте; на записи заставки нет", async () => {
    await k.getByTestId("kiosk-idle").click();
    await expect(k.getByTestId("kiosk-idle")).toHaveCount(0);
    await k.goto(`/kiosk/session/${family}?idle=2`);
    await k.waitForTimeout(5000);
    await expect(k.getByTestId("kiosk-idle")).toHaveCount(0);
  }, { page: k });
});

osmotr("8-36 8-37 8-38 «Показ» и «Чтение»: отзыв, нет сети, выход по коду, чужих книг нет", { role: "гость, планшет", timeoutMin: 9 }, async ({ page, osm }) => {
  const c = await center(osm, page, "Полка");
  const { page: k } = await tablet(osm, c.org);
  const foreign = await osm.person();
  await pairTablet(foreign.context(), base(), await newCenter(osm.bookName("Соседняя полка")));
  const make = async (p: Page, name: string, screen: boolean) => {
    const f = await bookFromTablet(p.request, name, { plan: "later", staff: true, screen });
    await ready(f);
    return f;
  };
  const a = await make(k, "Б3-3 Полкина Анна", true);
  const b = await make(k, "Б3-3 Книгина Вера", true);
  const hidden = await make(k, "Б3-3 Скрытова Нина", false);
  const other = await make(foreign, "Б3-3 Соседова Ольга", true);
  const none = async () => {
    const html = await k.content();
    for (const x of [hidden, other, "Скрытова", "Соседова"]) expect(html).not.toContain(x);
    expect(html).not.toMatch(/\/f\/[0-9a-f]{16}/);
  };
  const root = k.locator("[data-show2]");
  await osm.step("«Показ»: полка своих книг, закрытых и чужих нет", async () => {
    await k.goto("/kiosk");
    await k.getByTestId("kiosk-home-show").click();
    await expect(root.locator(`[data-shelf-book="${a}"]`)).toBeVisible();
    await none();
  }, { page: k });
  await osm.check("«Показ»: книга раскрыта", async () => {
    await k.goto("/kiosk/show?tempo=0.3");
    await expect(root).toHaveAttribute("data-book-id", /.+/, { timeout: 60_000 });
    await k.waitForTimeout(6000);
  }, { page: k });
  await osm.check("Разрешение отозвано: книга пропала", async () => {
    await show(b, false);
    await expect(root.locator(`[data-shelf-book="${b}"]`)).toHaveCount(0, { timeout: 40_000 });
    await expect(root).not.toHaveAttribute("data-book-id", b);
  }, { page: k });
  await osm.check("Нет сети больше минуты: книг на экране нет", async () => {
    await k.context().setOffline(true);
    await expect(k.getByTestId("kiosk-no-books")).toBeVisible({ timeout: 110_000 });
    await expect(root).toHaveCount(0);
  }, { page: k });
  await osm.check("Сеть вернулась: показ снова идёт сам", async () => {
    await k.context().setOffline(false);
    await expect(root).toBeVisible({ timeout: 40_000 });
  }, { page: k });
  await osm.check("«Выйти» → «Вернуться к показу»", async () => {
    await k.getByTestId("kiosk-mode-exit").click();
    await expect(k.getByTestId("kiosk-code")).toBeVisible();
  }, { page: k });
  await osm.check("Без кода запись закрыта; возврат ведёт к показу", async () => {
    for (const p of ["/kiosk", "/kiosk/queue", "/kiosk/new", `/kiosk/session/${a}`]) {
      await k.goto(p);
      await expect(k.getByTestId("kiosk-code"), p).toBeVisible();
    }
    await k.getByTestId("kiosk-code-back").click();
    await expect(root).toBeVisible();
  }, { page: k });
  await osm.check("Верный код волонтёра открывает очередь", async () => {
    await page.goto("/center/volunteers");
    await page.getByLabel("Имя и фамилия").fill("Волонтёр Полкин");
    await page.getByRole("button", { name: "Добавить волонтёра" }).click();
    const code = ((await page.getByTestId("volunteer-code").first().textContent()) ?? "").trim();
    osm.secret(code);
    await k.getByTestId("kiosk-mode-exit").click();
    await k.getByTestId("kiosk-code-input").fill(code);
    await k.getByTestId("kiosk-code-go").click();
    await expect(k).toHaveURL(/\/kiosk(\/queue)?$/);
    await k.goto("/kiosk/queue");
    await expect(k.getByTestId("kiosk-today")).toBeVisible();
  }, { page: k });
  const reader = k.locator("[data-reader]");
  await osm.check("«Чтение»: полка, только разрешённые книги", async () => {
    await show(b, true);
    await k.goto("/kiosk/read?tempo=0.1");
    await expect(k.locator(`button[data-shelf-book="${a}"]`)).toBeVisible();
    await expect(k.locator(`button[data-shelf-book="${b}"]`)).toBeVisible();
    await none();
  }, { page: k });
  await osm.check("Книга открыта, листаем вперёд и назад", async () => {
    await k.locator(`button[data-shelf-book="${a}"]`).click();
    await expect(reader).toHaveAttribute("data-phase", "read", { timeout: 20_000 });
    const pos = k.locator("[data-reader-pos]").first();
    const from = await pos.innerText();
    await k.getByRole("button", { name: "Следующая страница" }).click();
    await expect(pos).not.toHaveText(from);
    await k.waitForTimeout(800);
    await k.getByRole("button", { name: "Предыдущая страница" }).click();
    await expect(pos).toHaveText(from);
    await k.waitForTimeout(800);
    await k.getByRole("button", { name: "Следующая страница" }).click();
    await k.waitForTimeout(1500);
  }, { page: k });
  await osm.check("«О рассказчике»", async () => {
    await k.locator("[data-reader-about]").click();
    await expect(k.getByLabel("О рассказчике").or(k.getByText("Год и место")).first()).toBeVisible();
  }, { page: k });
  await osm.check("Закрыть, «‹ Назад к полкам»", async () => {
    await k.getByRole("button", { name: "Закрыть" }).last().click();
    await k.locator("[data-reader-back]").click();
    await expect(reader).toHaveCount(0, { timeout: 15_000 });
    await expect(k.locator(`button[data-shelf-book="${b}"]`)).toBeVisible();
  }, { page: k });
});
