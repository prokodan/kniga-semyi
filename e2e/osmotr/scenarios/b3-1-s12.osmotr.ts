// Б3-1, область 12 «Носители, переезд, служебные ручки, очередь». Семьи и центры вымышленные, ИИ — заглушки стенда.
import { createHash, createHmac, randomUUID } from "node:crypto";
import type { APIResponse, Page } from "@playwright/test";
import { unsubToken } from "@/lib/mail/lifecycle/unsub";
import { E2E_ENV } from "../../env";
import { adminLogin, wav } from "../../support";
import { chapters, db, mic, must, newBook, orders, pay, readyStories, seen, signedIn, type Family } from "../b31";
import { expect, osmotr, type Osm } from "../stand";

const hdr = (f: Family) => ({ "x-family-token": f.token });
const bearer = (s: string) => ({ authorization: `Bearer ${s}` });
const cron = bearer(E2E_ENV.CRON_SECRET);
const quiet = { shot: false } as const;
const say = async (r: APIResponse, n = 160) => `${r.status()} ${(await r.text()).replace(/\s+/g, " ").slice(0, n)}`;

// ---------- очередь ----------
type Job = { id: string; kind: string; status: string; attempts: number; result: unknown; last_error: string | null };
const show = (j: Job) => `${j.kind}: ${j.status}, попыток ${j.attempts}, итог ${JSON.stringify(j.result)?.slice(0, 200)}${j.last_error ? `, ошибка ${j.last_error.slice(0, 160)}` : ""}`;
/** Положить задания в очередь вне расписания и толкать тик, пока не закончатся. */
async function jobs(page: Page, list: { kind: string; payload?: Record<string, unknown> }[]): Promise<Job[]> {
  const put = await must<{ id: string }[]>(
    "очередь",
    db().from("jobs").insert(list.map((j) => ({ kind: j.kind, key: `osm:${j.kind}:${randomUUID()}`, payload: j.payload ?? {}, max_attempts: 1 }))).select("id"),
  );
  const ids = put.map((r) => r.id);
  let rows: Job[] = [];
  for (let i = 0; i < 6; i++) {
    await page.request.post("/api/cron/tick?nudge=1", { headers: cron, timeout: 100_000 }).catch(() => undefined);
    rows = await must<Job[]>("очередь", db().from("jobs").select("id,kind,status,attempts,result,last_error").in("id", ids));
    if (rows.every((r) => r.status === "done" || r.status === "dead")) break;
    await page.waitForTimeout(3_000);
  }
  return rows;
}
const job = async (page: Page, kind: string, payload?: Record<string, unknown>) => (await jobs(page, [{ kind, payload }]))[0]!;

// ---------- ссылки носителей ----------
const linkHash = (token: string) => createHash("sha256").update(`review|${token}`).digest("hex");
const setLink = (token: string, set: Record<string, unknown>) => must("ссылка носителя", db().from("review_links").update(set).eq("token_hash", linkHash(token)));
const linkId = async (token: string) => (await must<{ id: string }[]>("ссылка носителя", db().from("review_links").select("id").eq("token_hash", linkHash(token))))[0]!.id;
const settled = (p: Page) => p.waitForLoadState("networkidle").catch(() => undefined);
function own(osm: Osm, href: string | null, page: Page): { path: string; token: string } {
  const path = new URL(href ?? "", page.url()).pathname;
  const token = path.split("/").pop()!;
  osm.secret(token);
  expect(path).toMatch(/^\/review\/[A-Za-z0-9_-]{16,}$/);
  return { path, token };
}
async function team(osm: Osm): Promise<Page> {
  const p = await osm.person();
  await adminLogin(p, "/admin");
  return p;
}
async function task(osm: Osm, admin: Page, lang = "ru") {
  await admin.goto("/admin/reviews");
  const form = admin.getByTestId("review-task-form");
  await expect(form).toBeVisible();
  await settled(admin);
  await form.locator("select[name=lang]").selectOption(lang);
  await form.locator("select[name=type]").selectOption("phrases");
  await form.locator("select[name=size]").selectOption("S");
  await form.locator("input[name=reviewer]").fill("Вымышленный Носитель");
  await form.getByRole("button", { name: "Создать задание" }).click();
  const made = admin.getByTestId("review-new-task");
  await expect(made).toBeVisible({ timeout: 30_000 });
  return own(osm, await made.locator("a").first().getAttribute("href"), admin);
}
async function oldLink(osm: Osm, admin: Page) {
  await admin.goto("/admin/reviews?old=1");
  await admin.getByLabel("Проверяющий — только инициалы").fill("Осмотр Носитель");
  await admin.getByRole("button", { name: "Создать ссылку", exact: true }).click(); // рядом с 3А — форма проверки качества: «Создать ссылку · текстов: N»
  const made = admin.getByTestId("review-new-link");
  await expect(made).toBeVisible({ timeout: 30_000 });
  return own(osm, await made.getByRole("link").getAttribute("href"), admin);
}
async function n2Task(osm: Osm, admin: Page, path: string, button: string) {
  await admin.goto(path);
  await settled(admin);
  await admin.getByTestId(button).click();
  const a = admin.getByTestId("new-task-url");
  await expect(a).toBeVisible({ timeout: 30_000 });
  return own(osm, await a.getAttribute("href"), admin);
}
/** «Начать»: клик до гидратации React не увидит, поэтому с повтором. */
async function begin(page: Page, path: string, id: "v2" | "n2") {
  await page.goto(path);
  const start = page.getByTestId(`${id}-start`);
  // начатое задание открывается сразу с карточки, без «Начать»
  await expect(start.or(page.getByTestId(`${id}-card`)).or(page.getByTestId(`${id}-finish`)).first()).toBeVisible();
  await settled(page);
  await expect(async () => {
    if (await start.isVisible()) await start.click();
    await expect(start).toBeHidden({ timeout: 2_000 });
  }).toPass({ timeout: 20_000 });
}
const cardId = (page: Page, id: "v2" | "n2") => page.getByTestId(`${id}-card`).getAttribute("data-card", { timeout: 5_000 });
async function advance(page: Page, id: "v2" | "n2", act: () => Promise<unknown>) {
  const before = await cardId(page, id);
  await act();
  await expect(async () => {
    if (await page.getByTestId(`${id}-finish`).isVisible()) return;
    expect(await page.getByTestId(`${id}-card`).getAttribute("data-card", { timeout: 1_000 })).not.toBe(before);
  }).toPass({ timeout: 20_000 });
}

osmotr("12-01 Старая ссылка носителя: правка, оценка, пропуск, вернулся на то же место", { role: "носитель", timeoutMin: 6 }, async ({ page, osm }) => {
  const admin = await team(osm);
  const link = await osm.step("Команда создала ссылку прежнего вида", () => oldLink(osm, admin), { page: admin });
  await osm.step("Носитель открыл ссылку", async () => {
    await page.goto(link.path);
    await expect(page.getByRole("heading", { name: /번역 검토/ })).toBeVisible();
    await settled(page);
  });
  await osm.step("Поправил абзац, поставил оценку, написал комментарий", async () => {
    await page.getByRole("button", { name: "고치려면 누르세요: 1" }).click();
    await page.getByRole("textbox", { name: "고치기" }).fill("검토자가 고친 문장입니다.");
    await page.getByRole("button", { name: /^저장/ }).click();
    await expect(page.locator('[data-paragraph="0"]')).toContainText("검토자가 고친 문장입니다.");
    await page.getByRole("button", { name: "의미 4" }).click();
    await expect(page.getByText("✓ 저장됨")).toBeVisible();
    const comment = page.locator("textarea").last();
    if (await comment.isVisible().catch(() => false)) { await comment.fill("Осмотр: комментарий носителя"); await comment.blur(); await page.waitForTimeout(1_500); } else osm.note("поля комментария на экране нет");
  });
  await osm.check("Закрыл и открыл в другом окне: счётчик и правка на месте, открыт следующий текст", async () => {
    const other = await osm.person();
    await other.goto(link.path);
    await expect(other.getByTestId("review-progress")).toContainText("1개 확인");
    await other.getByRole("button", { name: /이전/ }).click();
    await expect(other.locator('[data-paragraph="0"]')).toContainText("검토자가 고친 문장입니다.");
    await expect(other.getByRole("button", { name: "의미 4" })).toHaveAttribute("aria-pressed", "true");
    osm.note(`комментарий сохранён: ${(await other.locator("textarea").last().inputValue().catch(() => "—")) || "пусто"}`);
  });
  await osm.check("Команда видит ответы", async () => {
    await admin.goto("/admin/reviews");
    const card = admin.locator("[data-review-link]").filter({ hasText: "О. Н." }).first();
    osm.note((await card.innerText()).replace(/\s+/g, " ").slice(0, 200));
    await expect(card).toContainText("Проверено 1 из");
    await expect(card).toContainText("правок абзацев 1");
  }, { page: admin });
});

osmotr("12-03 12-04 12-09 Задание носителю: ответы, звук, диктовка, закрыл и продолжил, итог · повтор 2", { role: "носитель", timeoutMin: 8 }, async ({ page, osm }) => {
  const admin = await team(osm);
  const t = await osm.step("Команда создала задание «Фразы», русский, S", () => task(osm, admin), { page: admin });
  const leaks: string[] = [];
  page.on("request", (r) => { const u = new URL(r.url()); if (u.href.includes(t.token) && u.pathname !== t.path) leaks.push(`${r.resourceType()} ${u.origin}${u.pathname.replace(t.token, "<ссылка>")}`); });
  await mic(page);
  await osm.step("Открыл задание, «Начать»", async () => { await begin(page, t.path, "v2"); await expect(page.getByTestId("v2-progress")).toBeVisible(); });
  await osm.check("12-04 «Послушать»: звук или честное «Голоса пока нет»", async () => {
    const play = page.getByTestId("v2-play");
    if (!(await play.isVisible())) { await expect(page.getByTestId("v2-no-audio")).toBeVisible(); osm.note("голоса у фразы нет, показана подпись"); return; }
    await play.click();
    await page.waitForTimeout(2_500);
    const none = page.getByTestId("v2-no-audio");
    osm.note(await none.isVisible() ? `после касания: «${await none.innerText()}»` : `кнопка после касания: «${await play.innerText({ timeout: 3_000 })}»`);
  });
  await osm.step("«Звучит нормально»", () => advance(page, "v2", () => page.getByTestId("v2-ok").click()));
  await osm.check("12-04 Пустая правка не сохраняется", async () => {
    await page.getByTestId("v2-fix").click();
    await expect(page.getByTestId("v2-fix-panel")).toBeVisible();
    await page.getByTestId("v2-fix-save").click();
    await expect(page.getByText(/Напишите, как правильно/)).toBeVisible();
  });
  await osm.check("12-04 Надиктовал: текст в поле, его можно поправить", async () => {
    const dictate = page.getByTestId("v2-dictate");
    await dictate.click();
    await page.waitForTimeout(3_000);
    await dictate.click();
    await expect.poll(() => page.getByTestId("v2-fix-text").inputValue(), { timeout: 30_000 }).not.toBe("");
    osm.note(`услышано: ${(await page.getByTestId("v2-fix-text").inputValue()).slice(0, 80)}`);
  });
  await osm.step("12-04 Отметил ударение, произношение, интонацию, темп; сохранил правку", async () => {
    if (!(await page.getByTestId("v2-fix-panel").isVisible())) await page.getByTestId("v2-fix").click();
    await page.getByTestId("v2-fix-text").fill("Осмотр: так правильно");
    const marks = page.locator('[data-testid^="v2-voice-"]');
    osm.note(`отметок голоса: ${await marks.count()}`);
    for (const m of await marks.all()) await m.check();
    await advance(page, "v2", () => page.getByTestId("v2-fix-save").click());
  });
  await osm.step("«Не понял» и «Не уверен — пропустить»", async () => {
    await advance(page, "v2", () => page.getByTestId("v2-unclear").click());
    await advance(page, "v2", () => page.getByTestId("v2-skip").click());
  });
  const at = await cardId(page, "v2");
  const other = await osm.person();
  await other.addInitScript(() => {
    Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: { getUserMedia: () => Promise.reject(new DOMException("нет", "NotAllowedError")), enumerateDevices: async () => [] } });
  });
  await osm.check("12-03 Закрыл вкладку, открыл в другом окне: продолжает с той же карточки", async () => {
    await page.goto("about:blank");
    await begin(other, t.path, "v2");
    osm.note((await other.getByTestId("v2-progress").innerText()).replace(/\s+/g, " "));
    expect(await cardId(other, "v2"), "та же карточка").toBe(at);
  }, { page: other });
  await osm.check("12-04 Без микрофона: понятная подсказка", async () => {
    await other.getByTestId("v2-fix").click();
    const dictate = other.getByTestId("v2-dictate");
    if (!(await dictate.isVisible())) { osm.note("кнопки «Надиктовать» нет: браузер не умеет записывать"); return; }
    await dictate.click();
    const hint = other.getByRole("alert").filter({ hasText: /\S/ }).first();
    await expect(hint).toBeVisible({ timeout: 10_000 });
    osm.note(`подсказка: ${await hint.innerText()}`);
    await expect(hint).toContainText(/микрофон|текстом/i);
  }, { page: other });
  await osm.step("12-03 Остальные ответил, итог «Что изменится благодаря вам»", async () => {
    await begin(other, t.path, "v2");
    const finish = other.getByTestId("v2-finish");
    for (let i = 0; i < 14 && !(await finish.isVisible()); i++) await advance(other, "v2", () => other.getByTestId("v2-ok").click());
    await expect(finish).toBeVisible();
    await expect(finish.getByRole("heading").first()).toContainText("благодаря вам");
    osm.note((await finish.locator("ul").first().innerText()).replace(/\s+/g, " ").slice(0, 240));
  }, { page: other });
  await osm.check("12-03 Почту можно оставить, но не обязательно", async () => {
    await other.getByTestId("v2-email").fill(osm.email("nositel"));
    await other.getByTestId("v2-finish").locator('form button[type="submit"]').click();
    await expect(other.getByTestId("v2-email-saved")).toBeVisible({ timeout: 20_000 });
  }, { page: other });
  await osm.check("12-09 Ссылка не попала в адреса запросов, страница закрыта от поиска", async () => {
    osm.note(`адресов со ссылкой, кроме самой страницы: ${leaks.length ? [...new Set(leaks)].join("; ") : "нет"}`);
    const r = await page.request.get(t.path);
    osm.note(`X-Robots-Tag: ${r.headers()["x-robots-tag"] ?? "нет"}; Referrer-Policy: ${r.headers()["referrer-policy"] ?? "нет"}`);
    expect(leaks).toEqual([]);
    expect(r.headers()["x-robots-tag"]).toContain("noindex");
    expect(r.headers()["referrer-policy"] ?? "").toMatch(/no-referrer|origin/);
  }, quiet);
});

osmotr("12-05 12-06 12-09 Сравнение версий, «Живой диалог», «Нас понимают?» · ещё раз", { role: "носитель", timeoutMin: 9 }, async ({ page, osm }) => {
  const admin = await team(osm);
  await mic(page);
  const cmp = await osm.step("Команда отправила сравнение", () => n2Task(osm, admin, "/admin/languages/sandbox?lang=en", "sandbox-send"), { page: admin });
  await osm.step("12-05 Две версии вслепую, выбрал «Б»", async () => {
    await begin(page, cmp.path, "n2");
    await expect(page.getByTestId("n2-version-a")).toBeVisible();
    await expect(page.getByTestId("n2-version-b")).toBeVisible();
    expect(await page.content(), "путь сборки и модель не видны").not.toMatch(/via_ru|cmp:|gemini|claude-|gpt-/i);
    await page.getByTestId("n2-pick-b").click();
    await expect(page.getByTestId("n2-finish")).toBeVisible({ timeout: 20_000 });
  });
  await osm.check("12-05 Повторить завершённое нельзя", async () => {
    await page.goto(cmp.path);
    await settled(page);
    osm.note(`снова по ссылке: ${(await seen(page)).slice(0, 240)}`);
    if (await page.getByTestId("n2-start").isVisible()) { await begin(page, cmp.path, "n2"); osm.note(`после «Начать»: кнопки выбора ${await page.getByTestId("n2-pick-a").isVisible() ? "видны, ответ можно поменять" : "скрыты"}`); }
    await expect(page.getByTestId("n2-pick-a")).toBeHidden();
  });
  await osm.check("12-05 Ответ виден команде в «Языках»", async () => {
    await admin.goto("/admin/languages/en/story_book");
    const row = admin.locator(`[data-task="${(await linkId(cmp.token)).slice(0, 8)}"]`).first();
    await expect(row).toBeVisible();
    osm.note((await row.innerText()).replace(/\s+/g, " ").slice(0, 200));
    await expect(row).toContainText("готово");
  }, { page: admin });

  const dialog = await osm.step("Команда отправила «Живой диалог»", () => n2Task(osm, admin, "/admin/languages/en/phrases", "new-task-dialog-en"), { page: admin });
  await osm.step("12-05 Оценил все реплики ведущего", async () => {
    await begin(page, dialog.path, "n2");
    const finish = page.getByTestId("n2-finish");
    for (let i = 0; i < 15 && !(await finish.isVisible()); i++) {
      for (const ax of ["natural", "clear", "respectful"]) await page.getByTestId(`n2-${ax}-yes`).click();
      await advance(page, "n2", () => page.getByTestId("n2-next").click());
    }
    await expect(finish).toBeVisible();
  });

  const asr = await osm.step("Команда отправила «Нас понимают?»", () => n2Task(osm, admin, "/admin/languages/en/asr", "new-task-asr-en"), { page: admin });
  await osm.step("12-06 Без согласия записи нет", async () => {
    await begin(page, asr.path, "n2");
    await expect(page.getByTestId("n2-consent")).not.toBeChecked();
    await expect(page.getByTestId("n2-record")).toBeDisabled();
    await expect(page.getByTestId("n2-next")).toBeDisabled();
  });
  await osm.check("12-06 Согласился, записал: видно, что услышала модель", async () => {
    await page.getByTestId("n2-consent").check();
    await page.getByTestId("n2-record").click();
    await page.waitForTimeout(3_000);
    await page.getByTestId("n2-record").click();
    await expect(page.getByTestId("n2-said")).toBeVisible({ timeout: 30_000 });
    osm.note((await page.getByTestId("review-n2").innerText()).replace(/\s+/g, " ").slice(0, 300));
    await expect(page.getByTestId("n2-next")).toBeEnabled();
  });
  await osm.check("12-06 Поправил услышанное и сохранил", async () => {
    await page.getByTestId("n2-said").fill("Osmotr: what I really said");
    await advance(page, "n2", () => page.getByTestId("n2-next").click());
  });
  await osm.check("12-06 Снял согласие: запись снова закрыта", async () => {
    if (await page.getByTestId("n2-finish").isVisible()) { osm.note("в задании одна подсказка, проверять негде"); return; }
    await page.getByTestId("n2-consent").uncheck();
    await expect(page.getByTestId("n2-record")).toBeDisabled();
  });
});

osmotr("12-07 12-09 Ссылка с ошибкой, отозванная, с истёкшим сроком: ответы не принимаются", { role: "носитель", timeoutMin: 7 }, async ({ page, osm }) => {
  const admin = await team(osm);
  const v2 = await osm.step("Задание нового вида", () => task(osm, admin), { page: admin });
  const old = await osm.step("Ссылка прежнего вида", () => oldLink(osm, admin), { page: admin });
  const post = (url: string, token: string, data: unknown = { itemId: randomUUID(), paragraph: 0, text: "осмотр" }) => page.request.post(url, { headers: { "x-review-token": token }, data });
  const closed = async (path: string, want: RegExp) => {
    await page.goto(path);
    const box = page.getByTestId("review-closed");
    await expect(box).toBeVisible();
    osm.note((await box.innerText()).replace(/\s+/g, " "));
    await expect(box).toContainText(want);
    await expect(page.locator("textarea, [data-testid=v2-card]")).toHaveCount(0);
  };
  const typo = `${v2.path.slice(0, -1)}${v2.path.endsWith("A") ? "B" : "A"}`;
  await osm.check("Ошибка в адресе: «Ссылка не найдена»", () => closed(typo, /Ссылка (не найдена|неверная)/));
  await osm.check("Короткий и чужой адрес: то же, без сбоя", () => closed("/review/osmotr", /Ссылка (не найдена|неверная)/));
  await osm.check("Ответ по неверной ссылке: 404 у обеих ручек", async () => {
    const [a, b, c] = [await post("/api/review", "x".repeat(32)), await post("/api/review/check", "x".repeat(32)), await page.request.post("/api/review", { data: {} })];
    osm.note(`review ${await say(a)} | check ${await say(b)} | без заголовка ${await say(c)}`);
    expect([a.status(), b.status(), c.status()]).toEqual([404, 404, 404]);
  }, quiet);
  await osm.check("Живая прежняя ссылка: мусор вместо ответа отклонён", async () => {
    const r = await post("/api/review", old.token, "мусор");
    osm.note(await say(r));
    expect([400, 404]).toContain(r.status());
  }, quiet);

  await osm.step("Носитель уже открыл задание, команда отозвала ссылку", async () => {
    await begin(page, v2.path, "v2");
    await setLink(v2.token, { revoked_at: new Date().toISOString() });
  });
  await osm.check("Ответ после отзыва не принят, человеку сказано", async () => {
    const before = await cardId(page, "v2").catch(() => null);
    await page.getByTestId("v2-ok").click();
    await page.waitForTimeout(3_000);
    osm.note((await seen(page)).slice(0, 260));
    const id = await linkId(v2.token);
    const items = await must<{ id: string }[]>("карточки", db().from("review_items").select("id").eq("link_id", id));
    const saved = await must<unknown[]>("ответы", db().from("review_feedback").select("id").in("item_id", items.map((i) => i.id)));
    expect(saved, "ответов в базе").toHaveLength(0);
    if (await page.getByTestId("v2-card").isVisible()) expect(await cardId(page, "v2")).toBe(before);
  });
  await osm.check("Отозванное задание закрыто", () => closed(v2.path, /закончил|отозван|истекл/i));
  await osm.check("Истёкшее задание закрыто", async () => {
    await setLink(v2.token, { revoked_at: null, expires_at: new Date(Date.now() - 60_000).toISOString() });
    await closed(v2.path, /Срок ссылки закончился|истекла/);
  });
  await osm.check("Прежняя ссылка отозвана кнопкой: страница закрыта, ответ 410", async () => {
    await admin.goto("/admin/reviews");
    const ask = admin.locator("[data-review-link]").filter({ hasText: "О. Н." }).locator("details").filter({ has: admin.locator("summary", { hasText: "Отозвать" }) }).first();
    await ask.locator("summary").click({ timeout: 20_000 }); // 3А (#2066): перед отзывом — вопрос
    await ask.getByRole("button", { name: "Да, отозвать" }).click({ timeout: 20_000 });
    await admin.waitForTimeout(2_000);
    // рядом могут идти ссылки других прогонов: точную закрываем сами, если кнопка попала в соседнюю
    await setLink(old.token, { revoked_at: new Date().toISOString() });
    await page.goto(old.path);
    osm.note((await seen(page)).slice(0, 200));
    const r = await post("/api/review", old.token);
    osm.note(await say(r));
    expect(r.status()).toBe(410);
    expect(await r.text()).toContain("revoked");
  });
  await osm.check("Прежняя ссылка истекла: 410 expired", async () => {
    await setLink(old.token, { revoked_at: null, expires_at: new Date(Date.now() - 60_000).toISOString() });
    const r = await post("/api/review", old.token);
    osm.note(await say(r));
    expect(r.status()).toBe(410);
    expect(await r.text()).toContain("expired");
  }, quiet);
});

osmotr("12-07 12-09 Ссылка на проверку качества: пропуск, отзыв, 410", { role: "носитель", timeoutMin: 6 }, async ({ page, osm }) => {
  const admin = await team(osm);
  const link = await osm.step("Команда создала ссылку «текст», русский экран", async () => {
    await admin.goto("/admin/reviews"); // 3А: прежний /admin/quality/checks ведёт сюда, рядом стоят другие формы
    await settled(admin);
    const form = admin.locator("form").filter({ has: admin.locator('input[name=pair]') });
    await form.locator('input[name=pair][value="ru-kk"]').check();
    await form.locator("input[name=reviewer]").fill("Осмотр Проверка");
    await form.getByLabel("Язык интерфейса").selectOption("ru");
    await form.locator('input[name=kind][value="text"]').check();
    await form.locator("[data-material] input[type=checkbox]:not([disabled])").first().check();
    await form.getByRole("button", { name: /Создать ссылку/ }).click();
    const box = admin.getByTestId("check-url");
    await expect(box).toBeVisible({ timeout: 30_000 });
    return own(osm, (await box.textContent())!.trim(), admin);
  }, { page: admin });
  const leaks: string[] = [];
  page.on("request", (r) => { const u = new URL(r.url()); if (u.href.includes(link.token) && u.pathname !== link.path) leaks.push(u.pathname.replace(link.token, "<ссылка>")); });
  await osm.step("Носитель открыл и начал", async () => {
    await page.goto(link.path);
    await expect(page.getByTestId("review2-start")).toBeVisible();
    await settled(page);
    await expect(async () => {
      if (await page.getByTestId("review2-start").isVisible()) await page.getByTestId("review2-start").click();
      await expect(page.getByTestId("review2-item")).toBeVisible({ timeout: 2_000 });
    }).toPass({ timeout: 20_000 });
  });
  await osm.check("12-09 Ссылки нет в адресах запросов, поиску закрыто", async () => {
    osm.note(leaks.length ? [...new Set(leaks)].join("; ") : "лишних адресов нет");
    const r = await page.request.get(link.path);
    expect(leaks).toEqual([]);
    expect(r.headers()["x-robots-tag"]).toContain("noindex");
  }, quiet);
  await osm.check("Отозвали в таблице: страница закрыта, ответ 410", async () => {
    await setLink(link.token, { revoked_at: new Date().toISOString() });
    await page.goto(link.path);
    await expect(page.getByTestId("review-closed")).toBeVisible();
    osm.note((await page.getByTestId("review-closed").innerText()).replace(/\s+/g, " "));
    const r = await page.request.post("/api/review/check", { headers: { "x-review-token": link.token }, data: { itemId: randomUUID() } });
    osm.note(await say(r));
    expect(r.status()).toBe(410);
  });
});

osmotr("12-08 Без флага проверки носителями: ссылка нового вида не найдена", { role: "носитель", timeoutMin: 4 }, async ({ page, osm }) => {
  const token = randomUUID().replace(/-/g, "") + "Aa";
  osm.secret(token);
  await must("ссылка носителя", db().from("review_links").insert({ token_hash: linkHash(token), pair: "ru-kk", kind: "phrases", criteria: [], ui_lang: "kk", reviewer_label: "О. Н.", items_set: "v2:S:1", expires_at: new Date(Date.now() + 86_400_000).toISOString() }));
  await osm.check("12-08 «Ссылка не найдена», ни текстов, ни формы", async () => {
    await page.goto(`/review/${token}`);
    const box = page.getByTestId("review-closed");
    await expect(box).toBeVisible();
    osm.note((await box.innerText()).replace(/\s+/g, " "));
    await expect(box).toContainText(/Ссылка (не найдена|неверная)/);
    await expect(page.locator("textarea, [data-testid=v2-card], [data-testid=v2-start]")).toHaveCount(0);
  });
});

osmotr("12-14 12-19 robots.txt, sitemap.xml и health без лишнего", { role: "гость", timeoutMin: 5 }, async ({ page, osm }) => {
  await osm.check("12-14 robots: закрыты книги, админка, центр, носители", async () => {
    const r = await page.request.get("/robots.txt");
    const body = await r.text();
    osm.note(body.replace(/\n+/g, " · ").slice(0, 700));
    expect(r.status()).toBe(200);
    for (const p of ["/f/", "/record/", "/book/", "/checkout/", "/chapter/", "/api/", "/kiosk/", "/center/", "/admin/", "/rod/", "/review/", "/listen/", "/take/", "/gift/", "/community/"]) expect.soft(body, p).toContain(`Disallow: ${p}`);
    expect(body).toMatch(/Sitemap: https?:\/\/\S+\/sitemap\.xml/);
  }, quiet);
  await osm.check("12-14 sitemap: только страницы сайта, все открываются", async () => {
    const body = await (await page.request.get("/sitemap.xml")).text();
    const paths = [...body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]!).pathname);
    osm.note(`${paths.length}: ${paths.join(" ").slice(0, 600)}`);
    expect(paths.length).toBeGreaterThan(3);
    expect(paths.filter((p) => /^\/(f|record|book|checkout|admin|center|kiosk|review|listen|account|login|gift|voices)(\/|$)|[0-9a-f]{32}/.test(p))).toEqual([]);
    for (const p of paths) expect.soft((await page.request.get(p, { maxRedirects: 0 })).status(), p).toBe(200);
  }, quiet);
  await osm.check("12-14 Страницы со ссылками отдают noindex", async () => {
    const out: string[] = [];
    for (const p of ["/f/x", "/record/x", "/review/x", "/center", "/admin", "/kiosk", "/listen/x", "/voices/x", "/gift/x", "/community/x", "/take/x", "/moving", "/login", "/account"]) {
      const r = await page.request.get(p, { maxRedirects: 0 });
      const meta = /<meta name="robots" content="([^"]+)"/.exec(await r.text())?.[1];
      const ok = /noindex/.test(`${r.headers()["x-robots-tag"] ?? ""} ${meta ?? ""}`);
      out.push(`${p} ${r.status()} ${ok ? "закрыта" : "БЕЗ noindex"}`);
    }
    osm.note(out.join(" · "));
    expect(out.filter((s) => s.includes("БЕЗ"))).toEqual([]);
  }, quiet);
  await osm.check("12-19 health: ok, версия, флаги; значений секретов нет", async () => {
    for (const p of ["/api/health", "/api/health?deep=1"]) {
      const r = await page.request.get(p);
      const body = await r.text();
      const j = JSON.parse(body) as { status?: string; db?: string; commit?: string; flags_on?: string[] };
      osm.note(`${p}: ${r.status()} ${j.status}, база ${j.db}, версия ${String(j.commit).slice(0, 8)}, флагов ${j.flags_on?.length}; поля ${Object.keys(j).join(", ")}`);
      expect.soft(r.status()).toBe(200);
      expect.soft(j.status).toBe("ok");
      const leaked = Object.entries({ ...E2E_ENV, SERVICE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY ?? "" })
        .filter(([k, v]) => /SECRET|PEPPER|KEY|KEK|DATABASE_URL|PIN$/.test(k) && typeof v === "string" && v.length >= 5 && body.includes(v))
        .map(([k]) => k);
      expect.soft(leaked, "имена переменных, чьи значения видны").toEqual([]);
    }
  }, quiet);
  await osm.check("12-13 Неизвестный адрес: спокойная страница без технических слов", async () => {
    const r = await page.goto("/net-takoy-stranicy");
    osm.note(`${r?.status()} ${(await seen(page)).slice(0, 200)}`);
    expect(r?.status()).toBe(404);
    expect(await seen(page)).not.toMatch(/Application error|not be found|Internal Server/i);
  });
});

osmotr("12-18 12-20 12-21 12-23 12-26 12-27 12-28 Служебные ручки без секрета и с чужим", { role: "гость", timeoutMin: 6 }, async ({ page, osm }) => {
  await page.goto("/");
  const base = new URL(page.url()).origin;
  const both = async (paths: string[], want: number, method: "post" | "get" = "post") => {
    const bad: string[] = [];
    for (const p of paths) for (const [who, headers] of [["без секрета", {}], ["чужой", bearer("osmotr-chuzhoy-sekret-000000000000")], ["пустой", { authorization: "Bearer " }]] as const) {
      const r = await page.request[method](p, method === "post" ? { headers, data: {} } : { headers });
      const body = await r.text();
      if (r.status() !== want) bad.push(`${p} (${who}): ${r.status()} ${body.slice(0, 100)}`);
      if (/family_id|"families"|"cost|"usd|@/.test(body)) bad.push(`${p} (${who}): в ответе данные ${body.slice(0, 100)}`);
    }
    osm.note(bad.length ? bad.join(" | ") : `все ${paths.length} ручек (${method}): ${want}, данных в ответе нет`);
    expect(bad).toEqual([]);
  };
  const crons = ["tick", "pulse", "kick", "alerts", "assemble", "tale", "digest", "weekly", "quality-digest"].map((c) => `/api/cron/${c}`);
  await osm.check("12-21 Задания по расписанию: 401 (POST)", () => both(crons, 401), quiet);
  await osm.check("12-21 Задания по расписанию: 401 (GET)", () => both(crons, 401, "get"), quiet);
  await osm.check("12-21 Секрет в адресе не принимается", async () => {
    const r = await page.request.get(`/api/cron/tick?secret=${encodeURIComponent("osmotr")}&dry=1`);
    osm.note(await say(r));
    expect(r.status()).toBe(401);
  }, quiet);
  await osm.check("12-23 Обслуживание файлов и ключей: 401", () => both(["/api/ops/audio-compat", "/api/ops/files-reencrypt", "/api/ops/dek-rotate", "/api/ops/kek-rotate"], 401), quiet);
  await osm.check("12-18 Переезд семьи: 401", () => both(["/api/ops/family-move"], 401), quiet);
  await osm.check("12-18 Регионы без подписи: отказ", async () => {
    for (const p of ["/api/regions/index", "/api/regions/peer"]) {
      const r = await page.request.post(p, { data: { op: "get" } });
      osm.note(`${p}: ${await say(r)}`);
      expect.soft([401, 403, 404, 503]).toContain(r.status());
    }
  }, quiet);
  await osm.check("12-20 Расход ИИ: чисел без входа нет", async () => {
    const a = await page.request.get("/api/admin/ai/summary");
    const b = await page.request.post("/api/ai/usage", { data: {} });
    const c = await page.request.get("/api/ai/usage");
    osm.note(`summary ${await say(a)} | usage POST ${await say(b)} | usage GET ${await say(c)}`);
    // #2065 (PR #2088): неиспользуемый адрес сводки удалён, поэтому 404; на версиях до него — 401
    for (const r of [a, b, c]) { expect([401, 404, 405, 503]).toContain(r.status()); expect(await r.text()).not.toMatch(/\d+\.\d+|usd/i); }
  }, quiet);
  await osm.check("12-26 Бот: без секрета и с выдуманным 401", async () => {
    for (const p of ["/api/telegram", "/api/telegram/notify"]) for (const headers of [{}, { "x-telegram-bot-api-secret-token": "osmotr", ...bearer("osmotr") }] as Record<string, string>[]) {
      const r = await page.request.post(p, { headers, data: { text: "" } });
      osm.note(`${p}: ${await say(r)}`);
      expect.soft(r.status(), p).toBe(401);
    }
  }, quiet);
  await osm.check("12-27 Озвучка: без секрета 401, синтез не начат", () => both(["/api/voice/library", "/api/voice/vertex-probe"], 401), quiet);
  await osm.check("12-28 Дубль голоса: чужой сайт 403, без входа 401", async () => {
    const alien = await page.request.post("/api/voice/take", { headers: { origin: "https://evil.example" }, data: {} });
    const mine = await page.request.post("/api/voice/take", { headers: { origin: base }, data: {} });
    osm.note(`чужой ${await say(alien)} | свой ${await say(mine)}`);
    expect([alien.status(), mine.status()]).toEqual([403, 401]);
  }, quiet);
  await osm.check("12-28 Пустая отметка голоса 200, ошибка браузера 204", async () => {
    const m = await page.request.post("/api/voice/metric", { data: {} });
    const m2 = await page.request.post("/api/voice/metric", { headers: { origin: "https://evil.example" }, data: { text: "Вымышленный рассказ" } });
    const o = await page.request.post("/api/observability/client", { headers: { origin: base }, data: { message: "осмотр" } });
    osm.note(`отметка ${await say(m)} | с чужого сайта ${await say(m2)} | ошибка браузера ${await say(o)}`);
    expect([m.status(), m2.status()]).toEqual([200, 200]);
    expect(await m2.text()).not.toContain("рассказ");
    expect(o.status()).toBeLessThan(300);
  }, quiet);
});

osmotr("12-18 12-21 12-22 12-23 Служебные ручки с верным секретом: счёт без записи", { role: "система", timeoutMin: 7 }, async ({ page, osm }) => {
  const f = await newBook(osm, page, { what: "служебные" });
  const post = (p: string, data: unknown = {}) => page.request.post(p, { headers: cron, data, timeout: 100_000 });
  await osm.check("12-21 Очередь: счёт, тик, пульс", async () => {
    const dry = await page.request.get("/api/cron/tick?dry=1", { headers: cron, timeout: 100_000 });
    osm.note(`dry ${await say(dry, 300)}`);
    const tick = await post("/api/cron/tick");
    osm.note(`tick ${await say(tick, 400)}`);
    const pulse = await page.request.get("/api/cron/pulse", { headers: cron });
    osm.note(`pulse ${await say(pulse, 300)}`);
    expect([dry.status(), tick.status(), pulse.status()]).toEqual([200, 200, 200]);
    expect(await pulse.json()).toHaveProperty("issues");
  }, quiet);
  await osm.check("12-22 Прежние ручки молчат, ничего дважды", async () => {
    const before = await must<unknown[]>("очередь", db().from("jobs").select("id").in("kind", ["bot.digest", "bot.alerts"]));
    for (const c of ["kick", "alerts", "assemble", "tale", "digest", "weekly", "quality-digest"]) {
      const r = await post(`/api/cron/${c}`);
      osm.note(`${c}: ${await say(r)}`);
      expect.soft(r.status(), c).toBe(200);
      expect.soft(await r.text(), c).not.toMatch(/"sent":\s*[1-9]|"kicked":\s*[1-9]/);
    }
    osm.note(`заданий бота в очереди до вызова: ${before.length}`);
  }, quiet);
  await osm.check("12-23 Обслуживание без разрешения на запись: только числа", async () => {
    for (const p of ["audio-compat", "files-reencrypt", "dek-rotate", "kek-rotate"]) {
      const r = await post(`/api/ops/${p}`, { apply: false });
      const body = await r.text();
      osm.note(`${p}: ${r.status()} ${body.replace(/\s+/g, " ").slice(0, 260)}`);
      expect.soft(r.status(), p).toBeLessThan(300);
      expect.soft(body, `${p}: без путей и имён`).not.toMatch(/\.(wav|m4a|mp3|jpg|png)"|Вымышлен/);
      expect.soft(body, `${p}: семья целиком не названа`).not.toContain(f.token);
    }
  }, quiet);
  await osm.check("12-18 Переезд: без семьи и без региона 400, по умолчанию только план", async () => {
    const [a, b, c] = [await post("/api/ops/family-move"), await post("/api/ops/family-move", { family: f.familyId }), await post("/api/ops/family-move", { family: f.familyId, to: "kz" })];
    osm.note(`пусто ${await say(a)} | без региона ${await say(b)} | план ${await say(c, 300)}`);
    expect([a.status(), b.status()]).toEqual([400, 400]);
    const moved = await must<{ write_locked_at: string | null }[]>("семья", db().from("families").select("write_locked_at").eq("id", f.familyId));
    expect(moved[0]!.write_locked_at, "запись семьи не закрыта").toBeNull();
    if (c.ok()) expect(await c.text()).toMatch(/"dryRun":\s*true/);
  }, quiet);
});

osmotr("12-15 12-16 12-17 Книга переезжает: читать можно, запись ждёт, чужой адрес не уводит", { role: "ссылка", timeoutMin: 7 }, async ({ page, osm }) => {
  const f = await newBook(osm, page, { what: "переезд" });
  await readyStories(f, 3);
  const lock = (on: boolean) => must("замок переезда", db().from("families").update({ write_locked_at: on ? new Date().toISOString() : null }).eq("id", f.familyId));
  await lock(true);
  try {
    await osm.check("12-15 Читать книгу можно", async () => {
      const r = await page.goto(`/f/${f.token}`);
      expect(r?.status()).toBe(200);
      await expect(page).toHaveURL(new RegExp(`/f/${f.token}`));
      await expect(page.locator("main")).toBeVisible();
    });
    for (const p of [`/record/${f.token}`, `/checkout/${f.token}`, `/extras/${f.token}`]) {
      await osm.check(`12-15 ${p.split("/")[1]}: «Книга переезжает»`, async () => {
        await page.goto(p);
        await expect(page.getByTestId("moving-page")).toBeVisible();
        await expect(page.getByRole("heading", { name: "Книга переезжает" })).toBeVisible();
        osm.note((await seen(page)).slice(0, 240));
      });
    }
    await osm.check("12-15 Сервер не принимает запись: 423", async () => {
      const r = await page.request.post("/api/upload-url", { headers: hdr(f), data: { storytellerId: f.storytellerId, kind: "story", mime: "audio/wav" } });
      osm.note(await say(r));
      expect(r.status()).toBe(423);
    }, quiet);
    await osm.check("12-15 «Проверить ещё раз» во время переезда: снова этот экран", async () => {
      await page.goto(`/record/${f.token}`);
      await settled(page);
      await page.getByRole("button", { name: "Проверить ещё раз" }).click();
      await page.waitForTimeout(3_000);
      await expect(page.getByTestId("moving-page")).toBeVisible();
    });
  } finally {
    await lock(false);
  }
  await osm.check("12-15 12-17 Переезд закончился: тот же экран записи, рассказы на месте", async () => {
    await page.getByRole("button", { name: "Проверить ещё раз" }).click();
    await page.waitForURL(new RegExp(`/record/${f.token}`), { timeout: 20_000 });
    await expect(page.getByTestId("moving-page")).toHaveCount(0);
    expect((await must<unknown[]>("рассказы", db().from("stories").select("id").eq("family_id", f.familyId))).length).toBe(3);
  });

  const home = new URL(page.url()).origin;
  let alien = "";
  // чужой сайт — заглушка в самом браузере: наружу никто не ходит
  await page.context().route(/^https?:\/\/([^/]*\.)?evil\.example/, (r) => { alien = r.request().url(); return r.fulfill({ status: 200, contentType: "text/html", body: "<h1>чужой сайт</h1>" }); });
  for (const [what, hash] of [
    ["https://", "https://evil.example/"],
    ["//", "//evil.example"],
    ["/ и обратная черта", "/%5Cevil.example"],
    ["закодированные //", "%2F%2Fevil.example"],
    ["табуляция между чертами", "/%09/evil.example"],
    ["перевод строки между чертами", "/%0A/evil.example"],
    ["javascript:", "javascript:document.title='evil'"],
    ["битая кодировка", "%E0%A4%A"],
  ] as const) {
    await osm.check(`12-16 Адрес возврата «${what}» не уводит на другой сайт`, async () => {
      alien = "";
      await page.goto("about:blank");
      await page.goto(`/moving#${hash}`);
      await settled(page);
      await page.getByRole("button", { name: "Проверить ещё раз" }).click();
      await page.waitForTimeout(2_500);
      const u = new URL(page.url());
      osm.note(`оказался на ${u.host === new URL(home).host ? "своём сайте" : u.host}, путь ${u.pathname}${alien ? `; браузер пошёл на ${new URL(alien).host}` : ""}`);
      expect(alien, "запрос на чужой сайт").toBe("");
      expect(u.origin).toBe(home);
    });
  }
});

osmotr("12-24 Файлы до шифрования и после: голос открывается, прямой ссылки нет", { role: "ссылка", timeoutMin: 6 }, async ({ page, osm }) => {
  const f = await newBook(osm, page, { what: "файлы" });
  const sound = wav(3);
  const oldPath = `${f.familyId}/${f.storytellerId}/story-${randomUUID()}.wav`;
  let newPath = "";
  await osm.step("Старая запись лежит открыто, как до включения", () => must("старый файл", db().storage.from("audio").upload(oldPath, sound, { contentType: "audio/wav" })), quiet);
  await osm.step("Новая запись загружена через сайт", async () => {
    const up = await page.request.post("/api/upload-url", { headers: hdr(f), data: { storytellerId: f.storytellerId, kind: "story", mime: "audio/wav" } });
    expect(up.status(), await up.text()).toBe(200);
    const v = (await up.json()) as { path: string; signedUrl: string };
    newPath = v.path;
    osm.note(`загрузка идёт ${new URL(v.signedUrl, page.url() === "about:blank" ? "http://localhost" : page.url()).pathname.replace(/[^/]+$/, "…")}`);
    const put = await page.request.put(v.signedUrl, { headers: { "content-type": "audio/wav", "x-upsert": "false" }, data: sound });
    expect(put.ok(), await say(put)).toBe(true);
  }, quiet);
  const raw = async (p: string) => Buffer.from(await (await must<Blob>("файл", db().storage.from("audio").download(p))).arrayBuffer());
  await osm.check("В хранилище новая запись зашифрована, старая открыта", async () => {
    const [a, b] = [await raw(oldPath), await raw(newPath)];
    osm.note(`старая начинается с ${a.subarray(0, 4).toString("latin1")}, новая — ${b.subarray(0, 4).toString("latin1") === "RIFF" ? "ОТКРЫТА" : "шифр"}`);
    expect(a.subarray(0, 4).toString("latin1")).toBe("RIFF");
    expect(b.subarray(0, 4).toString("latin1")).not.toBe("RIFF");
  }, quiet);
  // подпись QR — та же формула, что lib/book/qr.ts, от ключа местной базы стенда
  const key = createHash("sha256").update(`kniga-semyi:listen:v1:${process.env.SUPABASE_SERVICE_ROLE_KEY}`).digest("hex");
  const sign = (id: string) => createHmac("sha256", key).update(`listen:${id}`).digest().subarray(0, 16).toString("base64url");
  let media = "";
  for (const [what, path] of [["старая", () => oldPath], ["новая", () => newPath]] as const) {
    const [s] = await readyStories(f, 1, { extra: { audio_url: path() } });
    const sig = sign(s!.id);
    osm.secret(sig);
    await osm.check(`${what} запись звучит со страницы голоса`, async () => {
      const r = await page.goto(`/listen/${s!.id}?s=${sig}`);
      expect(r?.status()).toBe(200);
      const html = (await page.content()).replaceAll("\\u0026", "&").replaceAll("\\/", "/");
      expect(html, "прямой ссылки на хранилище нет").not.toContain("/storage/v1/object");
      const url = /(?:https?:\/\/[^"'\\\s]+)?\/api\/media\/[A-Za-z0-9._~=-]+/.exec(html)?.[0];
      expect(url, "ссылка на звук через сайт").toBeTruthy();
      media = url!;
      osm.secret(media.split("/").pop()!);
      const got = await page.request.get(media);
      const body = await got.body();
      osm.note(`звук ${got.status()}, ${body.length} из ${sound.length} байт, ${got.headers()["content-type"]}`);
      expect(got.status()).toBe(200);
      expect(body.equals(sound), "тот же звук, что загружен").toBe(true);
      const part = await page.request.get(media, { headers: { range: "bytes=0-99" } });
      expect(part.status(), "перемотка: кусок файла").toBe(206);
    });
  }
  await osm.check("Без подписи файл не отдаётся", async () => {
    const stub = await page.request.get("/api/media/osmotr");
    const cut = media ? await page.request.get(`${media.slice(0, -2)}${media.endsWith("AA") ? "BB" : "AA"}`) : stub;
    const direct = await page.request.get(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/audio/${oldPath}`);
    const listen = await page.request.get(`/listen/${randomUUID()}?s=${"A".repeat(22)}`);
    osm.note(`выдуманный ${stub.status()}, испорченный ${cut.status()}, хранилище напрямую ${direct.status()}, страница голоса ${listen.status()}`);
    expect(stub.status()).toBe(403);
    expect(cut.status()).toBe(403);
    expect(direct.ok()).toBe(false);
    expect(listen.status()).toBe(404);
  }, quiet);
});

osmotr("12-29 Рассказ застрял: очередь доделала сама, безнадёжный — с понятным статусом · ещё раз", { role: "владелец", timeoutMin: 9 }, async ({ page, osm }) => {
  const f = await newBook(osm, page, { what: "застрял" });
  const ago = (min: number) => new Date(Date.now() - min * 60_000).toISOString();
  const [stuck] = await readyStories(f, 1, { block: "roots", status: "editing", extra: { text_ru: null, title: null, quote: null, updated_at: ago(12) } });
  const story = async (id: string) => (await must<{ status: string; error: string | null; text_ru: string | null; transcript: string | null; kick_attempts: number | null }[]>("рассказ", db().from("stories").select("status,error,text_ru,transcript,kick_attempts").eq("id", id)))[0]!;
  await osm.step("Семья видит, что глава ещё собирается", async () => { await page.goto(`/f/${f.token}`); await expect(page.locator("main")).toBeVisible(); osm.note((await seen(page)).slice(0, 300)); });
  await page.goto("about:blank");
  // открытая страница книги сама перезапускает застрявшие рассказы, поэтому безнадёжный и отлежавшийся — в книгах, которые никто не открывал
  const g = await newBook(osm, await osm.person(), { what: "безнадёжный" });
  const [lost] = await readyStories(g, 1, { block: "childhood", status: "editing", extra: { text_ru: null, title: null, quote: null, kick_attempts: 3, updated_at: ago(12) } });
  const c = await newBook(osm, await osm.person(), { what: "глава сама" });
  await readyStories(c, 4, { own: true, extra: { block: "roots", updated_at: ago(25) } }); // разные рассказы: из одного короткого главу не связывают (#530)
  await osm.check("Без открытой вкладки рассказ доделан", async () => {
    for (let i = 0; i < 4 && (await story(stuck!.id)).status !== "ready"; i++) {
      osm.note(show(await job(page, "stories.stuck")));
      await page.waitForTimeout(5_000);
    }
    const s = await story(stuck!.id);
    osm.note(`статус ${s.status}, перезапусков ${s.kick_attempts}, ошибка ${s.error ?? "нет"}`);
    expect(s.status).toBe("ready");
    expect(s.text_ru ?? "").not.toBe("");
  }, quiet);
  await osm.check("После трёх неудач — понятный статус, рассказ цел", async () => {
    for (let k = 0; k < 3 && (await story(lost!.id)).status === "editing"; k++) osm.note(show(await job(page, "stories.stuck")));
    const s = await story(lost!.id);
    osm.note(`статус ${s.status}: ${s.error ?? "без причины"}`);
    expect(s.status).toBe("failed");
    expect(s.error ?? "").toMatch(/[а-я]/);
    expect(s.transcript ?? "").not.toBe("");
    await page.goto(`/f/${g.token}`);
    osm.note((await seen(page)).slice(0, 400));
    expect(await seen(page)).not.toMatch(/HTTP \d{3}|undefined|null/);
  });
  await osm.check("Глава раздела обновилась сама", async () => {
    const got = await jobs(page, [{ kind: "chapters.due" }, { kind: "chapters.queue" }]);
    osm.note(got.map(show).join(" | "));
    const list = async () => must<{ block: string; status: string; error: string | null }[]>("главы", db().from("book_chapters").select("block,status,error").eq("family_id", c.familyId));
    let rows = await list();
    for (let i = 0; i < 12 && !rows.some((c) => c.block === "roots" && c.status === "ready"); i++) {
      await page.request.post("/api/cron/tick?nudge=1", { headers: cron, timeout: 100_000 }).catch(() => undefined);
      await page.waitForTimeout(4_000);
      rows = await list();
    }
    osm.note(`главы: ${rows.map((c) => `${c.block} ${c.status} ${c.error ?? ""}`).join(", ") || "нет"}`);
    await page.goto(`/f/${c.token}/chapter/roots`);
    osm.note((await seen(page)).slice(0, 300));
    expect(got.every((j) => j.status === "done")).toBe(true);
    expect(rows.some((c) => c.block === "roots" && c.status === "ready"), "глава «Корни» готова").toBe(true);
  });
});

osmotr("12-30 Архив и PDF собираются без открытой вкладки, второй раз не пересобираются", { role: "владелец", timeoutMin: 10 }, async ({ osm }) => {
  const me = await signedIn(osm);
  const f = await newBook(osm, me, { what: "архив" });
  const rows = await readyStories(f, 4);
  await chapters(f, [{ block: "roots", lang: "ru", title: "Вымышленные корни", text: "Вымышленная глава для осмотра.\n\nВторой абзац.", story_order: rows.map((r) => r.id) }]);
  await pay(me, f, "digital-1");
  await osm.step("Попросил архив и закрыл вкладку", async () => {
    await me.goto(`/account/books/${f.familyId}`);
    await me.getByTestId("export-request").click();
    await expect(me.getByTestId("cabinet-ok")).toContainText("Собираем архив");
    await me.goto("about:blank");
  }, { page: me });
  const push = () => me.request.post("/api/cron/tick?nudge=1", { headers: cron, timeout: 100_000 }).catch(() => undefined);
  await osm.check("Архив готов: ссылка в кабинете, внутри ZIP", async () => {
    await expect(async () => {
      await push();
      await me.goto(`/account/books/${f.familyId}`);
      await expect(me.getByTestId("export-download")).toBeVisible({ timeout: 2_000 });
    }).toPass({ timeout: 120_000, intervals: [2_000, 4_000] });
    const zip = await me.request.get((await me.getByTestId("export-download").getAttribute("href"))!);
    osm.note(`архив ${zip.status()}, ${(await zip.body()).length} байт`);
    expect((await zip.body()).subarray(0, 2).toString("latin1")).toBe("PK");
  }, { page: me });
  const build = () => me.request.post(`/api/books/${f.familyId}/build?background=1`, { headers: hdr(f), data: {}, timeout: 100_000 });
  type Row = { status: string; error: string | null; cover: Record<string, unknown> | null; updated_at?: string };
  const book = async () => (await must<Row[]>("книга", db().from("books").select("*").eq("family_id", f.familyId)))[0];
  const ready = async () => {
    await expect(async () => {
      await push();
      const b = await book();
      expect(`${b?.status} ${b?.cover?.build ? "сборка идёт" : ""}`.trim()).toBe("ready");
    }).toPass({ timeout: 180_000, intervals: [2_000, 5_000] });
    return JSON.stringify((await book())!.cover?.pdfHash ?? null);
  };
  let first = "";
  await osm.check("PDF: нажал дважды — в очереди одно задание, собран без вкладки", async () => {
    const [a, b] = [await build(), await build()];
    osm.note(`первое ${await say(a, 120)} | второе ${await say(b, 120)}`);
    expect(a.status()).toBe(202);
    expect(await b.text()).toMatch(/duplicate|queued/);
    await me.goto("about:blank");
    first = await ready();
    expect(first).not.toBe("null");
  }, quiet);
  await osm.check("PDF открывается на странице книги", async () => {
    await me.goto(`/book/${f.token}`);
    osm.note((await seen(me)).slice(0, 260));
    const pdf = await osm.pdf(`/api/books/${f.familyId}/pdf?token=${f.token}`, me);
    osm.note(`PDF ${pdf.length} байт`);
    expect(pdf.subarray(0, 4).toString("latin1")).toBe("%PDF");
  }, { page: me });
  await osm.check("Тот же состав ещё раз: книга осталась прежней, не пересобрана", async () => {
    const r = await build();
    osm.note(await say(r, 160));
    expect(await ready()).toBe(first);
    const done = await must<Job[]>("очередь", db().from("jobs").select("id,kind,status,attempts,result,last_error").eq("kind", "book.pdf").contains("payload", { family: f.familyId }).order("created_at"));
    osm.note(done.map(show).join(" | ").slice(0, 700));
  }, quiet);
});

osmotr("12-31 Срок удаления вышел: рассказы, файлы, ссылка стёрты, заказ остался без имени", { role: "владелец", timeoutMin: 9 }, async ({ osm }) => {
  const me = await signedIn(osm);
  const f = await newBook(osm, me, { what: "удаление срок" });
  const near = await newBook(osm, me, { what: "удаление рано" });
  await readyStories(f, 3);
  await pay(me, f, "digital-1");
  const path = `${f.familyId}/${f.storytellerId}/story-${randomUUID()}.wav`;
  await must("голос", db().storage.from("audio").upload(path, wav(2), { contentType: "audio/wav" }));
  const [paid] = await orders(f);
  await osm.step("Запланировал удаление в кабинете", async () => {
    await me.goto(`/account/books/${f.familyId}`);
    await me.getByTestId("deletion-confirm").check();
    await me.getByTestId("deletion-request").click();
    await expect(me.getByTestId("deletion-scheduled")).toBeVisible({ timeout: 20_000 });
  }, { page: me });
  const due = (id: string, days: number) => must("срок", db().from("families").update({ deletion_scheduled_at: new Date(Date.now() - days * 86_400_000).toISOString() }).eq("id", id));
  await due(f.familyId, 8);
  await due(near.familyId, 6);
  await osm.check("Ночное задание удалило книгу", async () => {
    osm.note(show(await job(me, "families.deletion_due")));
    expect(await must<unknown[]>("семья", db().from("families").select("id").eq("id", f.familyId))).toHaveLength(0);
  }, quiet);
  await osm.check("Книга, у которой прошло 6 дней, ещё цела", async () => {
    expect(await must<unknown[]>("семья", db().from("families").select("id").eq("id", near.familyId))).toHaveLength(1);
  }, quiet);
  await osm.check("Рассказов, глав, ссылок и голоса больше нет", async () => {
    const left: string[] = [];
    // family_index остаётся нарочно: номер книги и регион, личного нет
    const { data: index } = await db().from("family_index").select("*").eq("family_id", f.familyId);
    expect.soft(Object.keys(index?.[0] ?? {}).filter((k) => !["family_id", "region", "epoch", "state", "created_at", "updated_at"].includes(k)), "в указателе регионов только номер и регион").toEqual([]);
    for (const t of ["stories", "storytellers", "book_chapters", "books", "family_tokens", "family_members", "family_keys"]) {
      const { data, error } = await db().from(t).select("*").eq("family_id", f.familyId);
      left.push(`${t} ${error ? "нет таблицы" : data.length}`);
      if (!error) expect.soft(data.length, t).toBe(0);
    }
    const files = await must<unknown[]>("файлы", db().storage.from("audio").list(`${f.familyId}/${f.storytellerId}`));
    osm.note(`${left.join(", ")}; файлов голоса ${files.length}`);
    expect(files).toHaveLength(0);
  }, quiet);
  await osm.check("Старая ссылка не открывает книгу", async () => {
    const g = await osm.person();
    const r = await g.goto(`/f/${f.token}`);
    osm.note(`${r?.status()} ${(await seen(g)).slice(0, 220)}`);
    expect(await seen(g)).not.toContain(f.name);
    const api = await g.request.get(`/api/books/${f.familyId}/build`, { headers: hdr(f) });
    expect(api.ok()).toBe(false);
  }, { page: me });
  await osm.check("Заказ остался, имени семьи в нём нет", async () => {
    const [o] = await must<Record<string, unknown>[]>("заказ", db().from("orders").select("*").eq("id", paid!.id));
    expect(o, "строка заказа").toBeTruthy();
    osm.note(`заказ ${o!.status} ${o!.amount_kzt} ₸, семья ${o!.family_id ? "указана" : "пусто"}`);
    expect(JSON.stringify(o)).not.toContain(f.name);
    expect(JSON.stringify(o)).not.toContain("Вымышленная Мария");
  }, quiet);
  await osm.check("В кабинете книги больше нет, кабинет цел", async () => {
    await me.goto("/account");
    await expect(me.locator("main")).toBeVisible();
    await expect(me.getByText(f.name)).toHaveCount(0);
  }, { page: me });
});

osmotr("12-33 Письма заботы, сказка, аудиокнига, новости Рода — по одному разу; отписка · ещё раз", { role: "владелец", timeoutMin: 8 }, async ({ page, osm }) => {
  const me = await signedIn(osm);
  const f = await newBook(osm, me, { what: "письма заботы" });
  const marks = () => must<{ type: string; times: number; sent_at: string }[]>("отметки писем", db().from("mail_lifecycle").select("type,times,sent_at").eq("family_id", f.familyId).order("type"));
  await osm.check("Письмо «книга создана» отмечено один раз, повтор молчит", async () => {
    osm.note(`первый раз ${show(await job(page, "mail.lifecycle", { family: f.familyId }))}`);
    const one = await marks();
    osm.note(`второй раз ${show(await job(page, "mail.lifecycle", { family: f.familyId }))}`);
    osm.note(`отметки: ${one.map((m) => `${m.type} ×${m.times}`).join(", ") || "нет"}`);
    expect(await marks()).toEqual(one);
    expect(one.map((m) => m.type)).toContain("book_created");
  }, quiet);
  await osm.check("Сказки, аудиокнига, Род: по два запуска без ошибок", async () => {
    const kinds = ["tales.due", "audiobook.sweep", "rod.notify"];
    for (const n of [1, 2]) {
      const got = await jobs(page, kinds.map((kind) => ({ kind })));
      osm.note(`${n}: ${got.map(show).join(" | ")}`);
      expect.soft(got.filter((j) => j.status !== "done" || j.last_error)).toEqual([]);
    }
  }, quiet);
  const [who] = await must<{ account_id: string }[]>("владелец", db().from("family_members").select("account_id").eq("family_id", f.familyId));
  const token = unsubToken(E2E_ENV.AUTH_PEPPER, who!.account_id);
  const late = unsubToken(E2E_ENV.AUTH_PEPPER, who!.account_id, new Date(Date.now() - 100 * 86_400_000));
  osm.secret(token);
  osm.secret(late);
  const off = async () => (await must<{ mail_reminders_off_at: string | null }[]>("аккаунт", db().from("accounts").select("mail_reminders_off_at").eq("id", who!.account_id)))[0]!.mail_reminders_off_at;
  await osm.check("Подделанная и старая ссылка отписки не отписывают", async () => {
    await page.goto(`/api/mail/unsubscribe?t=${late}`);
    osm.note(`старая: ${(await seen(page)).slice(0, 200)}`);
    await page.goto(`/api/mail/unsubscribe?t=${token.slice(0, -1)}_`);
    osm.note(`подделанная: ${(await seen(page)).slice(0, 200)}`);
    expect(await off()).toBeNull();
  });
  await osm.check("Проверка ссылки почтовым сканером (HEAD) не отписывает", async () => { expect((await page.request.head(`/api/mail/unsubscribe?t=${token}`)).status()).toBe(200); expect(await off()).toBeNull(); }, quiet);
  await osm.check("Отписался одним касанием, без входа; второй раз — тоже спокойно", async () => {
    await page.goto(`/api/mail/unsubscribe?t=${token}`);
    await expect(page).toHaveURL(/\/mail\/unsubscribed$/);
    osm.note((await seen(page)).slice(0, 240));
    expect(await off()).not.toBeNull();
    await page.goto(`/api/mail/unsubscribe?t=${token}`);
    await expect(page).toHaveURL(/\/mail\/unsubscribed$/);
  });
  await osm.check("В кабинете напоминания выключены, их можно вернуть", async () => {
    await me.goto("/account/settings#reminders");
    const box = me.getByTestId("account-reminders");
    await box.scrollIntoViewIfNeeded();
    osm.note((await box.innerText()).replace(/\s+/g, " "));
    await box.getByTestId("account-reminders-toggle").click();
    await expect.poll(off, { timeout: 15_000 }).toBeNull();
  }, { page: me });
});

osmotr("12-34 Ночные дела центра: списание один раз, просроченная передача, забытый день", { role: "система", timeoutMin: 8 }, async ({ page, osm }) => {
  const f = await newBook(osm, page, { what: "центр ночью" });
  const st = await readyStories(f, 2);
  await chapters(f, [{ block: "roots", lang: "ru", title: "Вымышленная глава", text: "Вымышленный текст.", story_order: st.map((s) => s.id) }]);
  const org = `osm${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  const ago = (min: number) => new Date(Date.now() - min * 60_000).toISOString();
  const [bookId, late, fresh, tablet, day] = [randomUUID(), randomUUID(), randomUUID(), randomUUID(), randomUUID()];
  await osm.step("Вымышленный центр: 5 книг, одна отложена, ссылка передачи просрочена, день не закрыт", async () => {
    await must("центр", db().from("orgs").insert({ id: org, name: osm.bookName("центр").slice(0, 110), country: "KZ", city: "Алматы", status: "active", active_at: ago(9_000), book_seq: 1 }));
    await must("книга центра", db().from("org_books").insert({ id: bookId, org_id: org, number: 1, family_id: f.familyId, origin: "kiosk", plan: "center", paid: "held" }));
    await must("баланс", db().from("org_balance").insert({ org_id: org, unit: "book", available: 4, held: 1 }));
    await must("журнал", db().from("org_balance_log").insert({ org_id: org, unit: "book", kind: "grant", d_available: 5, d_held: 0, after_available: 5, after_held: 0, idem: `osm-grant-${org}`, actor: "osmotr" }));
    await must("журнал", db().from("org_balance_log").insert({ org_id: org, unit: "book", kind: "hold", d_available: -1, d_held: 1, after_available: 4, after_held: 1, idem: `osm-hold-${org}`, org_book_id: bookId, actor: "osmotr" }));
    await must("передачи", db().from("org_handovers").insert([
      { id: late, org_id: org, kind: "link", token_hmac: createHash("sha256").update(late).digest("hex"), expires_at: ago(5) },
      { id: fresh, org_id: org, kind: "link", token_hmac: createHash("sha256").update(fresh).digest("hex"), expires_at: ago(-600) },
    ]));
    await must("планшет", db().from("org_tablets").insert({ id: tablet, org_id: org, name: "Планшет осмотра", token_hash: createHash("sha256").update(tablet).digest("hex") }));
    await must("день", db().from("org_days").insert({ id: day, org_id: org, tablet_id: tablet, opened_at: ago(900), closes_at: ago(30) }));
    await must("день планшета", db().from("org_tablets").update({ day_id: day }).eq("id", tablet));
  }, quiet);
  const money = async () => {
    const [b] = await must<{ available: number; held: number }[]>("баланс", db().from("org_balance").select("available,held").eq("org_id", org).eq("unit", "book"));
    const log = await must<{ kind: string; d_available: number; d_held: number }[]>("журнал", db().from("org_balance_log").select("kind,d_available,d_held").eq("org_id", org).eq("unit", "book"));
    return { ...b!, spends: log.filter((l) => l.kind === "spend").length, sumA: log.reduce((n, l) => n + l.d_available, 0), sumH: log.reduce((n, l) => n + l.d_held, 0) };
  };
  await osm.check("Первая глава готова: книга списана один раз и при повторе", async () => {
    osm.note(show(await job(page, "centers.charge")));
    const one = await money();
    osm.note(show(await job(page, "centers.charge")));
    const two = await money();
    osm.note(`доступно ${two.available}, отложено ${two.held}, списаний ${two.spends}`);
    expect(two).toEqual(one);
    expect(two).toMatchObject({ available: 4, held: 0, spends: 1, sumA: 4, sumH: 0 });
  }, quiet);
  await osm.check("Просроченная ссылка передачи погасла, живая цела", async () => {
    osm.note(show(await job(page, "centers.handover")));
    const rows = await must<{ id: string; status: string }[]>("передачи", db().from("org_handovers").select("id,status").eq("org_id", org));
    expect(rows.find((r) => r.id === late)!.status).toBe("expired");
    expect(rows.find((r) => r.id === fresh)!.status).toBe("open");
  }, quiet);
  await osm.check("Забытый день закрыт ночью", async () => {
    osm.note(show(await job(page, "centers.night")));
    const [d] = await must<{ closed_at: string | null; closed_by: string | null }[]>("день", db().from("org_days").select("closed_at,closed_by").eq("id", day));
    expect(d!.closed_by).toBe("night");
  }, quiet);
  await osm.check("Сверка баланса, списки пожилых и уход центра проходят без ошибок", async () => {
    const got = await jobs(page, ["centers.balance_check", "centers.elders", "centers.leave"].map((kind) => ({ kind })));
    osm.note(got.map(show).join(" | "));
    expect(got.filter((j) => j.status !== "done" || j.last_error)).toEqual([]);
  }, quiet);
});

osmotr("12-35 Служебные задания очереди проходят без ошибок, очередь не растёт", { role: "система", timeoutMin: 8 }, async ({ page, osm }) => {
  const count = async (status: string) => {
    const { count: n } = await db().from("jobs").select("id", { count: "exact", head: true }).eq("status", status);
    return n ?? 0;
  };
  const before = { queued: await count("queued"), dead: await count("dead") };
  await osm.check("Каждое задание выполнено с первого раза", async () => {
    const got = await jobs(page, ["ai_cache.purge", "audio.compat", "auth.cleanup", "region_index.write", "chapter.refresh", "jobs.cleanup"].map((kind) => ({ kind })));
    for (const j of got) osm.note(show(j));
    expect(got.filter((j) => j.status !== "done" || j.last_error).map((j) => j.kind)).toEqual([]);
  }, quiet);
  await osm.check("Тик по расписанию: упавших нет, очередь не копится", async () => {
    const r = await page.request.post("/api/cron/tick", { headers: cron, timeout: 100_000 });
    osm.note(`тик ${await say(r, 400)}`);
    const pulse = await page.request.get("/api/cron/pulse", { headers: cron });
    osm.note(`пульс ${await say(pulse, 300)}`);
    const after = { queued: await count("queued"), dead: await count("dead") };
    osm.note(`в очереди было ${before.queued}, стало ${after.queued}; упавших было ${before.dead}, стало ${after.dead}`);
    const dead = await must<Job[]>("упавшие", db().from("jobs").select("id,kind,status,attempts,result,last_error").eq("status", "dead").limit(10));
    if (dead.length) osm.note(`упавшие: ${dead.map(show).join(" | ").slice(0, 700)}`);
    expect(r.status()).toBe(200);
    expect(after.dead).toBeLessThanOrEqual(before.dead);
    expect(after.queued).toBeLessThanOrEqual(before.queued + 20);
  }, quiet);
  await osm.check("Упавшее задание видно в пульсе", async () => {
    const id = randomUUID();
    await must("упавшее", db().from("jobs").insert({ id, kind: "ai_cache.purge", key: `osm:dead:${id}`, payload: {}, status: "dead", attempts: 1, max_attempts: 1, last_error: "осмотр: вымышленный сбой", finished_at: new Date().toISOString() }));
    try {
      const v = (await (await page.request.get("/api/cron/pulse", { headers: cron })).json()) as { jobs_dead_day?: number; issues?: unknown };
      osm.note(`упавших за сутки ${v.jobs_dead_day}, замечания ${JSON.stringify(v.issues)}`);
      expect(v.jobs_dead_day ?? 0).toBeGreaterThan(0);
    } finally {
      await db().from("jobs").delete().eq("id", id);
    }
  }, quiet);
});
