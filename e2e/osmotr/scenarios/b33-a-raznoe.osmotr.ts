// Б3-3, область 10: просьбы Рода, сообщения, письма, центры — 10-53, 10-55, 10-56, 10-58, 10-63.
import { randomUUID } from "node:crypto";
import { test, type Page } from "@playwright/test";
import { addMember, newCenter } from "../../centers-support";
import { DAY, db, enter, expect, must, press, seen, team, settle } from "../b33";
import { osmotr } from "../stand";

test.describe.configure({ mode: "default" });

osmotr("10-53 Просьбы из Рода", { role: "оператор" }, async ({ page, osm }) => {
  const { page: p } = await team(osm, "support", "/admin/rod-requests");
  await osm.check("Без просьб", async () => {
    await p.goto("/admin/rod-requests");
    await expect(p.locator("main")).toContainText("Просьб пока нет.");
  }, { page: p });
  const a = await osm.start({ what: "Просьба", page });
  const [x, y, z] = [randomUUID(), randomUUID(), randomUUID()];
  await must("люди", db().from("family_entities").insert([x, y, z].map((id, i) => ({ id, family_id: a.id, kind: "person", name_ru: `Выдуманный ${i + 1}` }))));
  await must("просьбы", db().from("person_requests").insert([
    { family_id: a.id, person_id: x, state: "open", owner_due_at: new Date(Date.now() + 3 * DAY).toISOString(), created_at: new Date().toISOString() },
    { family_id: a.id, person_id: y, state: "operator", owner_due_at: new Date(Date.now() - DAY).toISOString(), created_at: new Date(Date.now() - 12 * DAY).toISOString() },
    { family_id: a.id, person_id: z, state: "removed", owner_due_at: new Date(Date.now() - DAY).toISOString(), created_at: new Date(Date.now() - 5 * DAY).toISOString() },
  ]));
  const menu = async () => {
    await p.goto("/admin");
    return (await p.getByRole("link", { name: /Род/ }).allInnerTexts()).join(" | ");
  };
  await osm.check("Три просьбы и счётчик в меню", async () => {
    osm.note(`меню: ${await menu()}`);
    await p.goto("/admin/rod-requests");
    const n = await p.getByTestId("rod-request").count();
    for (let i = 0; i < n; i++) osm.note((await p.getByTestId("rod-request").nth(i).innerText()).replace(/\s+/g, " "));
    expect(await p.content(), "имени человека нет").not.toContain("Выдуманный 1");
  }, { page: p });
  await osm.check("«Ответили просившему» и «Закрыть просьбу»", async () => {
    const answered = p.getByRole("button", { name: "Ответили просившему" });
    const n = await answered.count();
    osm.note(await press(p, answered.first()));
    osm.note(`кнопок «Ответили»: ${n} → ${await answered.count()}`);
    const close = p.locator("summary", { hasText: "Закрыть просьбу" });
    osm.note(`кнопок «Закрыть»: ${await close.count()}`);
    if (await close.count()) {
      await close.first().click();
      osm.note(await press(p, p.getByRole("button", { name: "Да, закрыть" }).first()));
    }
    const states = await must<{ state: string; answered_at: string | null }[]>("просьбы", db().from("person_requests").select("state, answered_at").eq("family_id", a.id));
    osm.note(`в базе: ${states.map((s) => `${s.state}${s.answered_at ? "+ответ" : ""}`).join(", ")}; меню: ${await menu()}`);
    await p.goto("/admin/rod-requests");
  }, { page: p });
});

osmotr("10-55 Сообщения о проблемах", { role: "оператор" }, async ({ page, osm }) => {
  const { page: p } = await team(osm, "support", "/admin/feedback");
  await osm.check("Пустой список", async () => {
    await p.goto("/admin/feedback");
    await expect(p.locator("main")).toContainText("Сообщений пока нет.");
  }, { page: p });
  const a = await osm.start({ what: "Отзыв", page });
  await osm.check("Семья пишет о проблеме", async () => {
    await page.goto(`/f/${a.token}`);
    await page.getByTestId("feedback-open").click();
    await page.getByTestId("feedback-form").getByRole("radio").first().check();
    await page.getByTestId("feedback-message").fill("Б3-3: выдуманное сообщение для осмотра");
    await osm.step("Форма отзыва", async () => undefined);
    await page.getByTestId("feedback-send").click();
    await expect(page.getByTestId("feedback-done")).toBeVisible();
  });
  await osm.check("Команда видит сообщение", async () => {
    await p.goto("/admin/feedback");
    await expect(p.getByTestId("feedback-row")).toContainText("выдуманное сообщение");
    osm.note((await p.getByTestId("feedback-row").first().innerText()).replace(/\s+/g, " "));
  }, { page: p });
  const lab = await team(osm, "lab", "/admin/feedback");
  await osm.check("А-9: лаборатория открывает тот же список", async () => {
    await lab.page.goto("/admin/feedback");
    osm.note(`лаборатория видит текст: ${(await lab.page.getByText("выдуманное сообщение").count()) > 0 ? "да" : "нет"}`);
  }, { page: lab.page });
});

osmotr("10-56 Письма: языки, темы, текст", { role: "оператор", timeoutMin: 12 }, async ({ osm }) => {
  const { page: p } = await team(osm, "support", "/admin/mail-preview");
  for (const lang of ["ru", "en", "kk", "ko", "uk", "tr"]) {
    await osm.check(`Язык ${lang}`, async () => {
      await p.goto(`/admin/mail-preview?lang=${lang}&theme=${lang === "kk" ? "dark" : "light"}`);
      const rows = await p.locator("[data-mail-preview]").evaluateAll((els) => els.map((e) => ({
        key: e.getAttribute("data-mail-preview") ?? "", subject: e.querySelector("p")?.textContent ?? "", html: (e.querySelector("iframe") as HTMLIFrameElement).srcdoc, text: e.querySelector("pre")?.textContent ?? "",
      })));
      osm.note(`писем ${rows.length}`);
      const plain = (h: string) => h.replace(/<style[\s\S]*?<\/style>/g, " ").replace(/<[^>]+>/g, " ").replace(/&[a-z#0-9]+;/g, " ").replace(/\s+/g, " ");
      for (const r of rows) {
        const body = plain(r.html);
        const bad: string[] = [];
        if (/undefined|\{[a-zA-Z]+\}|null|NaN/.test(body + r.subject + r.text)) bad.push("дыра в тексте");
        if (["en", "tr", "ko"].includes(lang)) {
          const cyr = (body.match(/[А-Яа-яЁё]{4,}/g) ?? []).filter((w, i, x) => x.indexOf(w) === i);
          if (cyr.length) bad.push(`кириллица: ${cyr.slice(0, 8).join(" ")}`);
        }
        if (["kk", "uk"].includes(lang)) {
          const ru = (body.match(/[^.!?]*[ыъэё][^.!?]*/g) ?? []).filter(() => lang === "uk").slice(0, 2);
          if (ru.length) bad.push(`русские буквы: ${ru.join(" / ").slice(0, 120)}`);
        }
        if (!r.text.trim()) bad.push("нет текстовой версии");
        if (bad.length) osm.note(`${r.key}: ${bad.join("; ")}`);
      }
    }, { page: p });
  }
  await osm.check("Кнопки «Тёмная», «Қазақша», «Текстовая версия»", async () => {
    await p.goto("/admin/mail-preview");
    await p.getByRole("link", { name: "Тёмная" }).click();
    await expect(p.getByRole("link", { name: "Тёмная" })).toHaveAttribute("aria-current", "true");
    await p.getByRole("link", { name: "Қазақша" }).click();
    await expect(p.getByRole("link", { name: "Қазақша" })).toHaveAttribute("aria-current", "true");
    await expect(p.getByRole("link", { name: "Тёмная" })).toHaveAttribute("aria-current", "true");
    await p.locator("[data-mail-preview] summary").first().click(); // первый summary страницы теперь «Меню» (на компьютере скрыт)
    await expect(p.locator("pre").first()).toBeVisible();
  }, { page: p });
  // каждое письмо отдельным снимком в два столбца не видно: кладём первые шесть писем целиком
  for (const i of [0, 3, 6, 9]) await osm.step(`Письмо ${i + 1}`, async () => p.locator("[data-mail-preview]").nth(i).scrollIntoViewIfNeeded().catch(() => undefined), { page: p });
});

const tab = (p: Page) => p.getByTestId("admin-nav-items").getByRole("link");
osmotr("10-58 Центры: вкладки и счётчики", { role: "оператор", timeoutMin: 10 }, async ({ osm }) => {
  const org = await newCenter(osm.bookName("Вкладки"));
  const wait = await newCenter(osm.bookName("Заявка"));
  await must("заявка", db().from("orgs").update({ status: "review", submitted_at: new Date().toISOString() }).eq("id", wait));
  const { page: p } = await team(osm, "support", "/admin/centers");
  await osm.check("Четыре вкладки", async () => {
    await p.goto("/admin/centers");
    const names = await tab(p).allInnerTexts();
    osm.note(`вкладки: ${names.join(" | ")}`);
    for (let i = 0; i < names.length; i++) {
      await tab(p).nth(i).click();
      await settle(p);
      await expect(tab(p).nth(i)).toHaveAttribute("aria-current", "page");
      await osm.step(`Вкладка «${names[i]}»`, async () => osm.note(await seen(p, "main", 260)), { page: p });
    }
    osm.note(`счётчики на вкладках: ${names.some((n) => /\d/.test(n)) ? "есть" : "нет"}`);
  }, { page: p });
  await osm.check("Счётчик дел на пульте", async () => {
    await p.goto("/admin");
    const today = p.getByTestId("admin-today");
    osm.note(await today.locator("a").evaluateAll((l) => l.map((a) => `${a.textContent} [${a.getAttribute("data-count")}]`).join(" | ")));
    await expect(today.locator("a[href='/admin/centers/requests']")).toHaveAttribute("data-count", /^[1-9]/);
    await p.goto("/admin/centers");
    await expect(p.locator("main")).toContainText(osm.bookName("Вкладки"));
    void org;
  }, { page: p });
});

osmotr("10-63 Открыть кабинет центра на час", { role: "оператор", timeoutMin: 12 }, async ({ page, osm }) => {
  const name = osm.bookName("Кабинет");
  const org = await newCenter(name);
  const mail = osm.email("boss");
  await page.goto("/center");
  await enter(osm, page, mail);
  await expect(page.getByTestId("center-none")).toBeVisible();
  await addMember(org, mail, "manager");
  const { page: p } = await team(osm, "support", `/admin/centers/${org}`);
  await osm.check("Без причины не открывается", async () => {
    await p.goto(`/admin/centers/${org}`);
    await p.getByRole("button", { name: "Открыть кабинет центра" }).click();
    await expect(p).toHaveURL(new RegExp(`/admin/centers/${org}`));
  }, { page: p });
  await osm.check("Номер обращения с именем не пройдёт", async () => {
    await p.getByTestId("admin-center-open").locator("[name=reason]").selectOption({ index: 1 });
    await p.getByTestId("admin-center-open").locator("[name=ticket]").fill("Иван 7701");
    await p.getByRole("button", { name: "Открыть кабинет центра" }).click();
    osm.note(await p.locator("[name=ticket]").evaluate((e: HTMLInputElement) => `поле верно: ${e.validity.valid}`));
  }, { page: p });
  await osm.check("С причиной кабинет открыт, полоса сверху", async () => {
    await p.locator("[name=ticket]").fill("#42");
    await p.getByRole("button", { name: "Открыть кабинет центра" }).click();
    await expect(p.getByTestId("center-support-band")).toBeVisible();
    osm.note(await p.getByTestId("center-support-band").innerText());
    const c = (await p.context().cookies()).filter((x) => /support|team/i.test(x.name)).map((x) => `${x.name} ещё ${Math.round((x.expires - Date.now() / 1000) / 60)} мин`);
    osm.note(`срок входа: ${c.join(", ")}`);
  }, { page: p });
  for (const path of ["/center/books", "/center/settings/people", "/center/tablets", "/center/links", "/center/balance", "/center/settings", "/center/print", "/center/help", "/center/settings/log", "/center/settings/brand", "/center/stats", "/center/elders", "/center/volunteers"]) {
    await osm.check(`Раздел ${path}`, async () => {
      const r = await p.goto(path);
      osm.note(`${r?.status()} ${new URL(p.url()).pathname}: ${await seen(p, "body", 260)}`);
      expect(await p.content(), "почта руководителя видна команде").not.toContain(mail);
    }, { page: p });
  }
  await osm.check("Выйти из кабинета", async () => {
    await p.goto("/center");
    await p.getByTestId("center-support-exit").click();
    await settle(p);
    osm.note(`после выхода: ${new URL(p.url()).pathname}`);
    await p.goto("/center");
    await expect(p.getByTestId("center-support-band")).toHaveCount(0);
    const log = await must<{ action: string }[]>("журнал", db().from("org_events").select("action").eq("org_id", org).eq("actor_kind", "support"));
    osm.note(`журнал центра: ${log.map((e) => e.action).join(", ")}`);
  }, { page: p });
  await osm.check("Руководитель видит вход команды", async () => {
    await page.goto("/center/settings/log");
    osm.note(await seen(page));
  });
  await osm.check("«Открыть заявку» у центра на проверке", async () => {
    await must("проверка", db().from("orgs").update({ status: "review", submitted_at: new Date().toISOString() }).eq("id", org));
    await p.goto(`/admin/centers/${org}`);
    await p.getByRole("link", { name: "Открыть заявку" }).click();
    await expect(p).toHaveURL(/\/admin\/centers\/requests/);
    await expect(p.getByTestId("admin-center-requests")).toContainText(name);
  }, { page: p });
});
