// Б3-3, область 10: отзывы носителей и языки — 10-86, 10-88…10-94, А-8.
// «Принять озвучку», «Перенести озвучку языка в прод» и «Собрать моделью» НЕ нажимаем нигде.
import { randomUUID } from "node:crypto";
import { test, type Page } from "@playwright/test";
import { db, expect, letterKinds, must, press, pressAsked, seen, team, where, settle } from "../b33";
import { osmotr, type Osm } from "../stand";

test.describe.configure({ mode: "default" });

const flat = (s: string) => s.replace(/\s+/g, " ").trim();
const idle = (p: Page) => settle(p);
const hide = (osm: Osm, url: string) => {
  osm.secret(url);
  osm.secret(url.split("/").pop()!);
};

async function finding(summary: string, extra: Record<string, unknown> = {}): Promise<string> {
  const id = randomUUID();
  await must("находка", db().from("quality_findings").insert({
    id, pair: "ru-kk", component: "ui_string", summary, fingerprint: `b33-${id}`,
    evidence: [{ kind: "edit", before: "Бұрынғы мәтін", after: `Жаңа мәтін ${summary}`, paragraph: 0, item_id: randomUUID(), feedback_id: randomUUID(), link_id: randomUUID(), reviewer: "Б. З.", reviewed_at: new Date().toISOString(), title: "Выдумка" }],
    fix: { kind: "none", src: id, wrong: "Бұрынғы мәтін", right: `Жаңа мәтін ${summary}` }, ...extra,
  }));
  return id;
}
const statusOf = async (id: string) => {
  const f = await must<{ status: string; decision: { verdict?: string } | null }>("находка", db().from("quality_findings").select("status, decision").eq("id", id).single());
  return `${f.status}${f.decision?.verdict ? `/${f.decision.verdict}` : ""}`;
};

/** Задание носителю → путь ссылки. */
async function task(osm: Osm, p: Page, o: { lang: string; type: string; size: string; days?: string }): Promise<string> {
  await p.goto("/admin/reviews");
  const f = p.getByTestId("review-task-form");
  await expect(f).toBeVisible();
  await idle(p);
  await f.locator("select[name=lang]").selectOption(o.lang);
  await f.locator("select[name=type]").selectOption(o.type);
  await f.locator("select[name=size]").selectOption(o.size);
  await f.locator("input[name=reviewer]").fill("Бота Т.");
  if (o.days) await f.locator("input[name=days]").fill(o.days);
  await f.getByRole("button", { name: "Создать задание" }).click();
  const made = p.getByTestId("review-new-task");
  await expect(made.or(f.getByRole("alert")).first()).toBeVisible({ timeout: 40_000 });
  if (!(await made.isVisible())) throw new Error(flat(await f.innerText()));
  const url = (await made.locator("a").first().getAttribute("href")) ?? "";
  hide(osm, url);
  return new URL(url, p.url()).pathname;
}

osmotr("10-86 Отзывы носителей: задания S, M, L, срок, ответы", { role: "лаборатория", timeoutMin: 12 }, async ({ osm }) => {
  const { page: p } = await team(osm, "lab", "/admin/reviews");
  await osm.check("Форма задания", async () => {
    await p.goto("/admin/reviews");
    osm.note(await seen(p, "main", 700));
  }, { page: p });
  for (const o of [{ lang: "ko", type: "ui", size: "M", days: "3" }, { lang: "kk", type: "book", size: "L" }, { lang: "en", type: "phrases", size: "L", days: "90" }]) {
    await osm.check(`Задание ${o.lang} · ${o.type} · ${o.size}`, async () => {
      const path = await task(osm, p, o);
      osm.note(flat(await p.getByTestId("review-new-task").innerText()).replace(/https?:\S+/g, "<ссылка>").slice(0, 300));
      const n = await osm.person();
      osm.note(`у носителя: ${(await n.goto(path))?.status()} ${await seen(n, "main", 250)}`);
      await osm.step(`Носитель: ${o.lang} · ${o.type}`, async () => undefined, { page: n });
    }, { page: p, shot: false });
  }
  await osm.check("Носитель проходит S целиком, оставляет почту", async () => {
    const path = await task(osm, p, { lang: "uk", type: "ui", size: "S" });
    const n = await osm.person();
    await n.goto(path);
    await idle(n);
    await n.getByTestId("v2-start").click();
    const card = n.getByTestId("v2-card");
    for (let i = 0; i < 14; i++) {
      if (await n.getByTestId("v2-finish").isVisible()) break;
      const id = await card.getAttribute("data-card");
      if (i < 2) await osm.step(`Карточка ${i + 1}`, async () => undefined, { page: n });
      if (i === 0) {
        await n.getByTestId("v2-fix").click();
        await n.getByTestId("v2-fix-text").fill("Б3-3 вигадане виправлення");
        await osm.step("Правка", async () => undefined, { page: n });
        await n.getByTestId("v2-fix-save").click();
      } else await n.getByTestId(i === 1 ? "v2-unclear" : i === 2 ? "v2-skip" : "v2-ok").click();
      await expect(async () => {
        if (await n.getByTestId("v2-finish").isVisible()) return;
        expect(await card.getAttribute("data-card", { timeout: 1000 })).not.toBe(id);
      }).toPass({ timeout: 20_000 });
    }
    await expect(n.getByTestId("v2-finish")).toBeVisible();
    await n.getByTestId("v2-email").fill(osm.email("native"));
    await n.getByTestId("v2-email").press("Enter");
    await expect(n.getByTestId("v2-email-saved")).toBeVisible();
    await osm.step("Итог у носителя", async () => undefined, { page: n });
    await p.goto("/admin/reviews");
    osm.note(`задания: ${flat((await p.locator("[data-review-task]").allInnerTexts()).join(" || ")).slice(0, 700)}`);
  }, { page: p });
});

osmotr("10-88 Языки: матрица, ждут решения, сигналы", { role: "суперадмин" }, async ({ osm }) => {
  const { page: p } = await team(osm, "superadmin", "/admin/languages");
  await finding("матрица");
  await osm.check("Матрица и «Ждут вашего решения»", async () => {
    await p.goto("/admin/languages");
    await expect(p.getByTestId("languages-matrix")).toBeVisible();
    osm.note(flat(await p.getByTestId("languages-waiting").innerText()));
    osm.note(flat(await p.getByTestId("languages-matrix").innerText()).slice(0, 700));
  }, { page: p });
  await osm.check("«Сигналы прода»", async () => {
    const s = p.getByRole("heading", { name: "Сигналы прода" });
    await s.scrollIntoViewIfNeeded();
    osm.note(flat(await s.locator("xpath=ancestor::section[1]").innerText()).slice(0, 400));
  }, { page: p });
  await osm.check("Каждая ссылка матрицы ведёт в слой", async () => {
    const links = [...new Set(await p.getByTestId("languages-matrix").locator("a").evaluateAll((a) => a.map((x) => x.getAttribute("href") ?? "")))];
    const bad: string[] = [];
    for (const l of links) {
      const got = await where(p, l);
      if (got !== "200") bad.push(`${l}: ${got}`);
    }
    osm.note(`ссылок ${links.length}, не открылись: ${bad.join("; ") || "нет"}`);
    expect(bad).toEqual([]);
  }, { page: p });
});

osmotr("10-89 / 10-91 Слой языка: ступени, откат, журнал, голос", { role: "суперадмин" }, async ({ osm }) => {
  const { page: p } = await team(osm, "superadmin", "/admin/languages/ko/story_book");
  await osm.check("Лестница и ворота", async () => {
    await p.goto("/admin/languages/ko/story_book");
    osm.note(`${flat(await p.getByTestId("stage-ladder").innerText())} / ${flat(await p.getByTestId("gate-card").innerText())}`);
    osm.note(`кнопки: ${flat((await p.locator("form button").allInnerTexts()).join(" | "))}`);
  }, { page: p });
  await osm.check("«Следующий этап» с воротами не зелёными: без причины не включается, с причиной — включается", async () => {
    const next = p.getByTestId("stage-next");
    const why = next.locator("input[name=reason]");
    // Ступень, у которой ворота зелёные, причины не просит: идём до первой не зелёной.
    for (let i = 0; i < 3; i++) {
      await p.goto("/admin/languages/ko/story_book");
      await next.locator("summary").click();
      if (await why.getAttribute("required") !== null) break;
      osm.note(`без причины, ворота зелёные: ${await press(p, next.getByRole("button", { name: "Да, включить" }))}`);
    }
    await expect(next, "сказано, что проверки не зелёные").toContainText("Проверки языка не зелёные");
    await next.getByRole("button", { name: "Да, включить" }).click();
    expect(await why.evaluate((e: HTMLInputElement) => e.validity.valueMissing), "без причины браузер не отправляет").toBe(true);
    await why.fill("Б3-3: осмотр");
    osm.note(`с причиной: ${await press(p, next.getByRole("button", { name: "Да, включить" }))}`);
    osm.note(flat(await p.getByTestId("stage-ladder").innerText()));
    osm.note(flat(await p.getByTestId("gate-card").innerText()).slice(0, 200));
  }, { page: p });
  await osm.check("«Откатить» и журнал", async () => {
    const back = p.getByTestId("stage-back");
    osm.note(`кнопок «Откатить»: ${await back.count()}`);
    if (await back.count()) osm.note(await pressAsked(p, p.locator("main"), "Откатить", "Да, откатить"));
    osm.note(`журнал: ${flat(await p.getByTestId("stage-log").innerText().catch(() => "нет"))}`);
  }, { page: p });
  await osm.check("10-91: слой «Голос» — только смотрим", async () => {
    await p.goto("/admin/languages/ko/voice");
    osm.note(`форма переноса: ${await p.getByTestId("promote-lang").count()}; ${await seen(p, "main", 500)}`);
  }, { page: p });
  await osm.check("10-91: несуществующий язык и слой", async () => {
    osm.note(`язык: ${await where(p, "/admin/languages/xx/voice")}; ${await seen(p, "body", 120)}`);
    osm.note(`слой: ${await where(p, "/admin/languages/ko/net")}`);
  }, { page: p });
});

osmotr("10-90 Слой языка: каждое «Задание» даёт рабочую ссылку", { role: "лаборатория", timeoutMin: 12 }, async ({ osm }) => {
  const { page: p } = await team(osm, "lab", "/admin/languages");
  await finding("к решению по одной");
  for (const [lang, layer] of [["en", "phrases"], ["en", "asr"], ["en", "voice"], ["kk", "ui"], ["ko", "story_book"], ["kk", "story_book"]] as const) {
    await osm.check(`${lang} · ${layer}`, async () => {
      const got = await where(p, `/admin/languages/${lang}/${layer}`);
      if (got !== "200") return osm.note(`${lang}/${layer}: ${got}`);
      const ids = (await p.locator('[data-testid^="new-task-"]').evaluateAll((b) => b.map((x) => x.getAttribute("data-testid") ?? ""))).filter((x) => !x.endsWith("-real"));
      osm.note(`задания: ${ids.join(", ") || "нет"}`);
      for (const id of ids) {
        await p.goto(`/admin/languages/${lang}/${layer}`);
        await idle(p);
        await p.getByTestId(id).click();
        const url = p.getByTestId("new-task-url");
        const err = p.locator("main form p[role=alert]");
        await expect(url.or(err).first()).toBeVisible({ timeout: 40_000 });
        if (await err.isVisible()) {
          osm.note(`${id}: ${flat(await err.innerText())}`);
          continue;
        }
        const href = (await url.getAttribute("href")) ?? "";
        hide(osm, href);
        const n = await osm.person();
        const res = await n.goto(new URL(href, p.url()).pathname);
        osm.note(`${id}: ${res?.status()} ${await seen(n, "main", 160)}`);
        await osm.step(`Носитель: ${id.replace("new-task-", "")}`, async () => undefined, { page: n });
      }
    }, { page: p, shot: false });
  }
  await osm.check("«Решить по одной →»", async () => {
    await p.goto("/admin/languages/kk/ui");
    await p.getByTestId("layer-decisions").click();
    await p.waitForURL(/decisions\?lang=kk&layer=ui/);
    await expect(p.getByTestId("decision-card")).toBeVisible();
  }, { page: p });
});

osmotr("10-92 Решения: все кнопки, безопасные, сессия, пусто", { role: "суперадмин", timeoutMin: 12 }, async ({ osm }) => {
  const { page: p } = await team(osm, "superadmin", "/admin/languages/decisions");
  const ids: Record<string, string> = {};
  for (const w of ["принять", "отклонить", "второй", "позже"]) ids[w] = await finding(w);
  const card = p.getByTestId("decision-card");
  await osm.check("Карточка решения", async () => {
    await p.goto("/admin/languages/decisions?lang=kk");
    osm.note(flat(await card.innerText()).slice(0, 260));
    osm.note(`безопасные: ${flat(await p.getByTestId("accept-safe").innerText())}`);
    await expect(p.getByTestId("accept-safe")).toContainText("сейчас таких нет");
  }, { page: p });
  await osm.check("«Позже» — в конец, без записи", async () => {
    const was = await card.getAttribute("data-id");
    osm.note(await press(p, p.getByTestId("decide-later")));
    const now = await card.getAttribute("data-id");
    expect(now).not.toBe(was);
    const full = Object.values(ids).find((x) => x.startsWith(was!))!;
    osm.note(`отложенная: ${await statusOf(full)}`);
  }, { page: p });
  await osm.check("«Принять», «Отклонить», «Спросить второго»", async () => {
    for (const v of ["accept", "reject", "second"]) {
      const now = await card.getAttribute("data-id");
      const text = await press(p, p.getByTestId(`decide-${v}`));
      osm.note(`${v}: ${text} → ${await statusOf(Object.values(ids).find((x) => x.startsWith(now!))!)}; осталось: ${await card.count()}`);
    }
  }, { page: p });
  await osm.check("Последняя карточка → «Карточек нет: всё решено.»", async () => {
    for (let i = 0; i < 4 && (await card.count()); i++) osm.note(await press(p, p.getByTestId("decide-reject")));
    await expect(p.locator("main")).toContainText("Карточек нет: всё решено.");
  }, { page: p });
  await osm.check("«Принять работу» и письмо с наградой", async () => {
    const mail = osm.email("native2");
    const path = await task(osm, p, { lang: "tr", type: "ui", size: "S" });
    const n = await osm.person();
    await n.goto(path);
    await idle(n);
    await n.getByTestId("v2-start").click();
    const c = n.getByTestId("v2-card");
    for (let i = 0; i < 14 && !(await n.getByTestId("v2-finish").isVisible()); i++) {
      const id = await c.getAttribute("data-card");
      await n.getByTestId("v2-ok").click();
      await expect(async () => {
        if (await n.getByTestId("v2-finish").isVisible()) return;
        expect(await c.getAttribute("data-card", { timeout: 1000 })).not.toBe(id);
      }).toPass({ timeout: 20_000 });
    }
    await n.getByTestId("v2-email").fill(mail);
    await n.getByTestId("v2-email").press("Enter");
    await expect(n.getByTestId("v2-email-saved")).toBeVisible();
    await p.goto("/admin/languages/decisions");
    const accept = p.getByTestId("accept-session");
    osm.note(`сессий: ${await accept.count()}`);
    await osm.step("До «Принять работу»", async () => undefined, { page: p });
    osm.note(`принять: ${await pressAsked(p, p.locator("main"), "Принять работу", "Да, принять")}; письма: ${letterKinds(mail).join(", ") || "нет"}`);
    osm.note(`сессий после: ${await accept.count()}`);
    if (await accept.count()) osm.note(`ещё раз: ${await pressAsked(p, p.locator("main"), "Принять работу", "Да, принять")}`);
  }, { page: p });
});

osmotr("10-92 «Принять все безопасные»: двое согласны", { role: "суперадмин" }, async ({ osm }) => {
  const { page: p } = await team(osm, "superadmin", "/admin/languages/decisions");
  const e = () => ({ kind: "edit", before: "Бұрынғы мәтін", after: "Жаңа мәтін екеуі", paragraph: 0, item_id: randomUUID(), feedback_id: randomUUID(), link_id: randomUUID(), reviewer: "Б. З.", reviewed_at: new Date().toISOString(), title: "Выдумка" });
  const two = await finding("двое согласны", { evidence: [e(), e()] });
  const one = await finding("согласен один");
  await osm.check("Безопасная карточка первой", async () => {
    await p.goto("/admin/languages/decisions?lang=kk");
    osm.note(`${flat(await p.getByTestId("accept-safe").innerText())}; ${flat(await p.getByTestId("decision-card").innerText()).slice(0, 220)}`);
  }, { page: p });
  await osm.check("Принять все безопасные", async () => {
    osm.note(`${await pressAsked(p, p.locator("main"), "Принять все безопасные", "Да, принять все")}; двое: ${await statusOf(two)}, один: ${await statusOf(one)}`);
    expect(await statusOf(two)).toContain("accepted");
    expect(await statusOf(one)).toBe("new");
  }, { page: p });
});

osmotr("10-93 / А-8 Лаборатория: решения и ступени только видны", { role: "лаборатория" }, async ({ osm }) => {
  const { page: p } = await team(osm, "lab", "/admin/languages/decisions");
  const id = await finding("лаборатория пробует");
  await osm.check("Карточка видна, кнопок решений нет, причина словами (#1955)", async () => {
    await p.goto("/admin/languages/decisions?lang=kk");
    await expect(p.getByTestId("decision-card")).toBeVisible();
    await expect(p.locator('[data-testid^="decide-"], details[data-testid="accept-safe"]')).toHaveCount(0);
    await expect(p.locator("main")).toContainText("только суперадмин");
    expect(await statusOf(id)).toBe("new");
  }, { page: p });
  await osm.check("Ступень языка: видна, но не меняется", async () => {
    await p.goto("/admin/languages/ko/story_book");
    await expect(p.getByTestId("stage-ladder")).toBeVisible();
    await expect(p.locator("main")).toContainText("Этап меняет только суперадмин.");
    await expect(p.locator('form:has(input[name=reason]), [data-testid="stage-on"], [data-testid="stage-back"]')).toHaveCount(0);
  }, { page: p });
});

osmotr("10-94 Песочница: показать и отправить на сравнение", { role: "лаборатория" }, async ({ osm }) => {
  const compare = (lang: string) => `/admin/languages/${lang}/story_book?view=compare`;
  const { page: p } = await team(osm, "lab", compare("ko"));
  await osm.check("Прежний адрес песочницы ведёт на «Сравнить сборки»", async () => {
    await p.goto("/admin/languages/sandbox?lang=ko");
    await expect(p).toHaveURL(/\/admin\/languages\/ko\/story_book\?.*view=compare/);
    await expect(p.getByRole("heading", { name: /Сравнить сборки/ })).toBeVisible();
  }, { page: p });
  for (const lang of ["ko", "kk", "uk", "tr"]) {
    await osm.check(`Песочница · ${lang}`, async () => {
      await p.goto(compare("en"));
      const pick = p.getByRole("navigation", { name: "Язык сборки" }).locator(`a[href*="/languages/${lang}/"]`);
      if (!(await pick.count())) return osm.note(`${lang}: в списке нет`);
      await pick.click();
      await expect(p).toHaveURL(new RegExp(`/languages/${lang}/`));
      const who = p.getByLabel("Персонаж или демо-семья");
      osm.note(`персонажей ${await who.locator("option").count()}`);
      await p.getByTestId("sandbox-show").click();
      await expect(p).toHaveURL(new RegExp(`/languages/${lang}/story_book\\?.*subject=`));
      osm.note(`${flat(await p.getByTestId("sandbox-mode").innerText().catch(() => ""))}; глав: ${await p.locator("[data-testid=sandbox-chapters] [data-path]").count()}`);
    }, { page: p });
  }
  await osm.check("«Отправить носителям на сравнение»", async () => {
    await p.goto(compare("ko"));
    await idle(p);
    await p.getByTestId("sandbox-send").click();
    const url = p.getByTestId("new-task-url");
    await expect(url).toBeVisible({ timeout: 40_000 });
    const href = (await url.getAttribute("href")) ?? "";
    hide(osm, href);
    const n = await osm.person();
    await n.goto(new URL(href, p.url()).pathname);
    await idle(n);
    await n.getByTestId("n2-start").click();
    await expect(n.getByTestId("n2-version-a")).toBeVisible();
    await osm.step("Сравнение у носителя", async () => undefined, { page: n });
    await n.getByTestId("n2-pick-same").click();
    await expect(n.getByTestId("n2-finish")).toBeVisible({ timeout: 30_000 });
    await osm.step("Итог у носителя", async () => undefined, { page: n });
  }, { page: p, shot: false });
});
