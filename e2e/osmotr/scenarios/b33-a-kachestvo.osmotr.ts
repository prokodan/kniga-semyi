// Б3-3, область 10: «Качество» — 10-75…10-84, А-2.
import { randomUUID } from "node:crypto";
import { test, type Page } from "@playwright/test";
import { db, expect, must, press, pressAsked, seen, team, where, settle } from "../b33";
import { osmotr } from "../stand";

test.describe.configure({ mode: "default" });

const evalOf = (meaning: number, register: number, golden: boolean) => ({
  v: 1, pair: "ru-kk", label: golden ? "PR #0" : "main", at: new Date().toISOString(), commit: null, head_sha: "e2e", mock: false, run_url: null, personas: ["serik"], chapters: 3, errors: 0,
  meaning, meaning_how: "back_facts", natural: null, register, names: 0, check_flags: register + 1, judge_major: null, judge_minor: null, facts_lost: 0, facts_distorted: 0,
  golden: golden ? { closer: 5, farther: 0, same: 1, total: 6, skipped: 0, facts_red: 0, method: "judge" } : null,
});

/** Находка: как после разбора отзыва носителя. */
async function finding(summary: string, extra: Record<string, unknown> = {}): Promise<string> {
  const id = randomUUID();
  await must("находка", db().from("quality_findings").insert({
    id, pair: "ru-kk", component: "prompt", summary, fingerprint: `b33-${id}`,
    evidence: [{ kind: "edit", before: `Было так: ${summary}`, after: `Стало так: ${summary}`, source: "Выдуманный текст", paragraph: 0, item_id: randomUUID(), feedback_id: randomUUID(), link_id: randomUUID(), reviewer: "Б. З.", reviewed_at: new Date().toISOString(), title: "Выдуманная глава" }],
    fix: { kind: "prompt_rule", rule: "выдумка", wrong: `Было так: ${summary}`, right: `Стало так: ${summary}` }, ...extra,
  }));
  return id;
}
const statusOf = async (id: string) => {
  const f = await must<{ status: string; decision: { verdict?: string } | null }>("находка", db().from("quality_findings").select("status, decision").eq("id", id).single());
  return `${f.status}${f.decision?.verdict ? `/${f.decision.verdict}` : ""}`;
};
const flat = (s: string) => s.replace(/\s+/g, " ").trim();
const idle = (p: Page) => settle(p);

osmotr("10-75 «Задания носителям»: готовые наборы и напоминание", { role: "лаборатория" }, async ({ osm }) => {
  const { page: p } = await team(osm, "lab", "/admin/reviews");
  await osm.check("«Проверка перевода: ссылка на 10 минут»", async () => {
    await p.goto("/admin/reviews");
    await expect(p.getByRole("heading", { name: "Проверка перевода: ссылка на 10 минут" })).toBeVisible();
    osm.note(`кнопки: ${flat((await p.getByRole("button", { name: /Выдать/ }).allInnerTexts()).join(" | "))}`);
  }, { page: p });
  await osm.check("«Выдать: …» — ссылка и текст для WhatsApp", async () => {
    await idle(p);
    await p.getByTestId("preset-reviewer").fill("Бота Т.");
    await p.locator('[data-testid^="preset-"]').filter({ hasText: /Выдать/ }).first().click();
    const made = p.getByTestId("preset-created");
    await expect(made).toBeVisible({ timeout: 40_000 });
    const url = flat((await p.getByTestId("check-url").textContent()) ?? "");
    osm.secret(url);
    osm.secret(url.split("/").pop()!);
    osm.note(`кнопки: ${flat((await made.locator("button, a").allInnerTexts()).join(" | "))}`);
    await p.getByRole("button", { name: /Скопировать для WhatsApp/ }).click();
    await p.waitForTimeout(400);
    osm.note(`после копирования: ${flat((await made.locator("button").allInnerTexts()).join(" | "))}`);
    const n = await osm.person();
    const res = await n.goto(new URL(url).pathname);
    osm.note(`ссылка носителя: ${res?.status()}; ${await seen(n, "main", 200)}`);
  }, { page: p, shot: false });
  await osm.check("«Ещё ссылку» и «Напоминание для WhatsApp»", async () => {
    await p.getByRole("button", { name: /Ещё ссылку/ }).click();
    await expect(p.getByTestId("preset-created")).toBeHidden();
    await idle(p);
    osm.note(flat(await p.getByTestId("check-progress").first().innerText()));
    await p.locator('[data-testid^="remind-"]').filter({ hasText: /Напомин/ }).first().click();
    osm.note(`напоминание: ${flat(await p.getByTestId("remind-text").first().innerText()).replace(/https?:\S+/g, "<ссылка>")}`);
  }, { page: p });
});

osmotr("10-76 Находки: принять, отклонить, второй, вернуть, собрать · А-2", { role: "суперадмин, лаборатория" }, async ({ osm }) => {
  const LIST = "/admin/languages/decisions?view=list";
  const { page: lab } = await team(osm, "lab", LIST);
  const { page: p } = await team(osm, "superadmin", LIST);
  const [a, b, c] = [await finding("обращение к внукам"), await finding("порядок слов"), await finding("имя с ошибкой", { component: "names" })];
  const card = (id: string) => p.locator(`[data-finding-card="${id}"]`);
  await osm.check("Три находки на экране", async () => {
    await p.goto(LIST);
    await expect(card(a)).toBeVisible();
    osm.note(flat(await card(a).innerText()));
  }, { page: p });
  await osm.check("А-2: лаборатория видит, но не решает", async () => {
    await lab.goto(LIST);
    await expect(lab.locator(`[data-finding-card="${a}"]`)).toBeVisible();
    await expect(lab.getByText("Принимает и отклоняет замечания только суперадмин")).toBeVisible();
    await expect(lab.locator('[data-testid^="decide-"], [data-testid^="propose-"]')).toHaveCount(0);
  }, { page: lab });
  await osm.check("Суперадмин принимает, отклоняет, спрашивает второго", async () => {
    osm.note(`принять: ${await press(p, card(a).getByTestId("decide-accept"))} → ${await statusOf(a)}`);
    osm.note(`отклонить: ${await press(p, card(b).getByTestId("decide-reject"))} → ${await statusOf(b)}`);
    osm.note(`второй: ${await press(p, card(c).getByTestId("decide-second"))} → ${await statusOf(c)}`);
  }, { page: p });
  await osm.check("«Вернуть к решению»", async () => {
    await p.goto(LIST);
    const back = p.getByRole("button", { name: "Вернуть к решению" });
    osm.note(`кнопок «Вернуть»: ${await back.count()}`);
    osm.note(`вернуть: ${await press(p, back.first())} → ${await statusOf(a)}, ${await statusOf(c)}`);
    await p.goto(LIST);
  }, { page: p });
  await osm.check("«Собрать предложение … из N принятых»", async () => {
    if ((await card(a).count()) > 0) osm.note(await press(p, card(a).getByTestId("decide-accept")));
    await p.goto(LIST);
    osm.note(`ответ: ${await press(p, p.getByTestId("propose-ru-kk"))}`);
  }, { page: p });
  await osm.check("«Правки перед выпуском» → «Прошлые»", async () => {
    await p.goto("/admin/quality/changes?view=past");
    osm.note(await seen(p, "main", 600));
  }, { page: p });
});

osmotr("10-77 Банк: личность, текст, архив, непонятный оригинал", { role: "лаборатория" }, async ({ osm }) => {
  const { page: p } = await team(osm, "lab", "/admin/quality/bank");
  await osm.check("Банк открыт", async () => {
    await p.goto("/admin/quality/bank?pair=ru-kk");
    await expect(p.getByTestId("quality-bank")).toBeVisible();
    osm.note(`счётчики: ${await p.getByTestId("quality-counters").count()}; ${await seen(p, "main", 400)}`);
  }, { page: p });
  await osm.check("«Добавить личность»", async () => {
    await idle(p);
    const f = p.locator("form").filter({ has: p.locator("input[name=name]") });
    if (!(await f.isVisible())) await p.locator("details").filter({ has: p.locator("input[name=name]") }).locator("summary").first().click();
    await f.locator("input[name=name]").fill("Выдуманная Б3-3");
    await f.locator("textarea[name=bio]").fill("Выдуманный человек для осмотра. Родилась в 1950 году, работала учителем в сельской школе, вырастила двоих детей, любила сад и яблони, пела в хоре и вела дневник.");
    await f.locator("textarea[name=speech_style]").fill("Говорит коротко.");
    osm.note(await press(p, f.locator("button[type=submit]")));
    await expect(p.locator("main")).toContainText("Выдуманная Б3-3");
  }, { page: p });
  await osm.check("«Добавить текст»", async () => {
    const f = p.locator("form").filter({ has: p.locator("textarea[name=text_src]") });
    if (!(await f.isVisible())) await p.locator("details").filter({ has: p.locator("textarea[name=text_src]") }).locator("summary").first().click();
    const who = f.locator("select[name=persona_id]");
    const mine = await who.locator("option", { hasText: "Выдуманная Б3-3" }).first().getAttribute("value");
    if (mine) await who.selectOption(mine);
    await f.locator("input[name=event]").fill("Школа Б3-3");
    await f.locator("textarea[name=text_src]").fill("В 1972 году я пришла работать в школу. Детей в классе было тридцать, и всех я помню по именам. Осенью мы вместе сажали яблони.");
    osm.note(await press(p, f.locator("button[type=submit]")));
    osm.note(`текст виден: ${await p.getByText("Школа Б3-3").count()}; ${flat((await p.getByTestId("quality-counters").allInnerTexts()).join(" | "))}`);
  }, { page: p });
  await osm.check("«В архив» и «Вернуть из архива»", async () => {
    const arch = p.getByRole("button", { name: "В архив", exact: true });
    osm.note(`кнопок «В архив»: ${await arch.count()}`);
    const hidden = !(await arch.first().isVisible());
    if (hidden) for (const s of await p.locator("main details:not([open]) > summary").all()) if (await s.isVisible()) await s.click();
    osm.note(await press(p, arch.first()));
    for (const s of await p.locator("main details:not([open]) > summary").all()) if (await s.isVisible()) await s.click();
    await osm.step("После «В архив»", async () => undefined, { page: p });
    const back = p.getByRole("button", { name: "Вернуть из архива" });
    osm.note(`кнопок «Вернуть из архива»: ${await back.count()}; ${await press(p, back.first())}`);
  }, { page: p });
  await osm.check("«Непонятен оригинал»: «Текст в архив» и «Оставить»", async () => {
    const link = randomUUID();
    await must("ссылка", db().from("review_links").insert({ id: link, token_hash: randomUUID(), pair: "ru-kk", kind: "text", mode: "texts", reviewer_label: "Б. З.", items_set: "bank", expires_at: new Date(Date.now() + 86_400_000).toISOString() }));
    const items = [randomUUID(), randomUUID()];
    await must("тексты", db().from("review_items").insert(items.map((id, i) => ({ id, link_id: link, position: i, kind: "chapter", source_lang: "ru", target_lang: "kk", title: `Непонятный ${i + 1}`, source_text: "Первый абзац оригинала.\n\nВторой абзац.", model_text: "Бірінші абзац.\n\nЕкінші абзац.", persona: "bank:b33" }))));
    await must("отзывы", db().from("review_feedback").insert(items.map((item_id) => ({ item_id, paragraph: -1, terms: { $: { skip: "orig_unclear", orig: true } }, comment: "Выдумка: оригинал непонятен", skipped: true }))));
    await p.goto("/admin/quality/bank");
    const cards = p.locator("[data-bank-card]");
    await expect(cards.first()).toBeVisible();
    osm.note(`карточек банка: ${await cards.count()}; отзывы: ${await seen(p, "#bank", 200).catch(() => "нет раздела")}`);
    if (await cards.count()) osm.note(`архив: ${await press(p, p.getByTestId("bank-archive").first())}`);
    if (await cards.count()) osm.note(`оставить: ${await press(p, p.getByTestId("bank-keep").first())}`);
  }, { page: p });
  await osm.check("10-78: цена до нажатия, не нажимаем", async () => {
    await p.goto("/admin/quality/bank?pair=ru-kk");
    osm.note(`Прогнать: ${flat(await p.getByTestId("quality-run").innerText())}; вокруг: ${flat(await p.getByTestId("quality-run").locator("xpath=ancestor::form[1]").innerText()).slice(0, 300)}`);
    osm.note(`Сгенерировать: ${flat(await p.getByTestId("quality-generate").innerText()).slice(0, 300)}`);
  }, { page: p });
});

osmotr("10-79 Проверки: выбор материала, срок, отзыв ссылки", { role: "лаборатория" }, async ({ osm }) => {
  const { page: p } = await team(osm, "lab", "/admin/reviews");
  /** Своя ссылка: на странице рядом стоят ещё готовый набор и задания по языкам. */
  const own = () => p.locator("form").filter({ has: p.locator('input[name=pair]') });
  await osm.check("Форма: ноль текстов — кнопка неактивна", async () => {
    await p.goto("/admin/quality/checks"); // 3А: прежний адрес ведёт на «Задания носителям»
    await expect(p).toHaveURL(/\/admin\/reviews/);
    await idle(p);
    await own().locator('input[name=pair][value="ru-kk"]').check();
    await own().locator("input[name=reviewer]").fill("Бота Т.");
    const make = own().getByRole("button", { name: /Создать ссылку/ });
    osm.note(`кнопка при нуле: ${flat(await make.innerText())}, активна: ${await make.isEnabled()}`);
    expect(await make.isEnabled()).toBe(false);
  }, { page: p });
  await osm.check("«Отметить видимые», «Снять все», «Только выделенные слова»", async () => {
    const picked = p.getByTestId("check-picked");
    await p.getByRole("button", { name: /Отметить видимые/ }).click();
    osm.note(`отмечено: ${flat(await picked.innerText())}`);
    await p.getByRole("button", { name: /Снять все/ }).click();
    osm.note(`снято: ${flat(await picked.innerText())}`);
    await p.locator('input[name=kind][value="terms"]').check();
    osm.note(`слова: доступно ${await p.locator("[data-material] input[type=checkbox]:not([disabled])").count()} из ${await p.locator("[data-material] input[type=checkbox]").count()}`);
    await osm.step("Режим «Только выделенные слова»", async () => undefined, { page: p });
    await p.locator('input[name=kind][value="text"]').check();
  }, { page: p });
  await osm.check("Срок и «Создать ссылку»", async () => {
    const boxes = p.locator("[data-material] input[type=checkbox]:not([disabled])");
    await boxes.nth(0).check();
    await boxes.nth(1).check();
    const days = own().locator("[name=days]");
    if (await days.count()) {
      if ((await days.first().evaluate((e) => e.tagName)) === "SELECT") await days.first().selectOption({ index: 0 });
      else await days.first().fill("3");
    } else osm.note("поля срока с именем days нет");
    await own().getByRole("button", { name: /Создать ссылку/ }).click();
    await expect(p.getByTestId("check-created")).toBeVisible({ timeout: 40_000 });
    const url = flat((await p.getByTestId("check-url").textContent()) ?? "");
    osm.secret(url);
    osm.secret(url.split("/").pop()!);
    osm.note(`кнопки: ${flat((await p.getByTestId("check-created").getByRole("button").allInnerTexts()).join(" | "))}; QR: ${await p.locator("[data-testid=check-created] svg").count()}`);
    const n = await osm.person();
    const path = new URL(url).pathname;
    osm.note(`у носителя: ${(await n.goto(path))?.status()}`);
    await osm.step("Страница носителя", async () => undefined, { page: n });
    await p.getByTestId("check-created").getByRole("button", { name: /Ещё ссылку/ }).click();
    await idle(p);
    await expect(p.getByTestId("check-created")).toBeHidden();
    osm.note(flat(await p.locator("[data-check-link]").first().innerText()));
    osm.note(`отозвать: ${await pressAsked(p, p.locator("[data-check-link]").first(), "Отозвать", "Да, отозвать")}; ${flat(await p.getByTestId("check-phase").first().innerText())}`);
    osm.note(`после отзыва: ${(await n.goto(path))?.status()} ${await seen(n, "main", 200)}`);
    await osm.step("Отозванная ссылка", async () => undefined, { page: n });
  }, { page: p, shot: false });
});

osmotr("10-80 Находки: скрыть, вернуть, показать все · 10-81", { role: "суперадмин, лаборатория" }, async ({ osm }) => {
  const LIST = "/admin/languages/decisions?view=list&pair=ru-kk";
  const { page: p } = await team(osm, "superadmin", LIST);
  const { page: lab } = await team(osm, "lab", LIST);
  const a = await finding("скрываемая находка");
  await finding("озвучка вопроса", { component: "voice", fix: { kind: "none", wrong: "ударение", right: "" } });
  await finding("правило проверки", { component: "check_rule" });
  await finding("слабая модель", { component: "model_route" });
  await osm.check("Находки по компонентам", async () => {
    await p.goto(LIST);
    await expect(p.getByTestId("quality-findings")).toBeVisible();
    osm.note(flat(await p.getByTestId("findings-summary").innerText()));
    osm.note(`кнопки: ${flat([...new Set(await p.locator("main button").allInnerTexts())].join(" | "))}`);
  }, { page: p });
  await osm.check("«Скрыть» → «Показать все, со скрытыми» → «Вернуть»", async () => {
    const row = p.locator("[data-finding]").filter({ hasText: "скрываемая находка" }).first();
    osm.note(`скрыть: ${await press(p, row.getByRole("button", { name: "Скрыть" }))} → ${await statusOf(a)}`);
    await p.goto(LIST);
    osm.note(`видна после скрытия: ${await row.count()}`);
    await p.getByText(/Показать все, со скрытыми/).first().click();
    await idle(p);
    osm.note(`со скрытыми: ${await row.count()}; вернуть: ${await press(p, row.getByRole("button", { name: "Вернуть" }))} → ${await statusOf(a)}`);
  }, { page: p });
  await osm.check("«Разобрать сейчас» и «Завести задачу» без ключа GitHub", async () => {
    osm.note(`разбор: ${await press(p, p.getByTestId("digest-now"))}`);
    const issue = p.getByRole("button", { name: /Завести задачу/ });
    osm.note(`кнопок «Завести задачу»: ${await issue.count()}`);
    if (await issue.first().isEnabled()) osm.note(await press(p, issue.first()));
    else osm.note("кнопка неактивна");
  }, { page: p });
  await osm.check("10-81: где видна «Принять озвучку» (не нажимаем)", async () => {
    await lab.goto(LIST);
    await expect(lab.getByTestId("quality-findings")).toBeVisible();
    await expect(lab.getByRole("button", { name: /^(Скрыть|Вернуть|Собрать правку|Завести задачу)$/ })).toHaveCount(0);
    await lab.goto("/admin/languages/decisions");
    await expect(lab.getByTestId("promote-voice")).toHaveCount(0);
    await p.goto("/admin/languages/decisions");
    osm.note(`суперадмин, «По одной»: «Принять озвучку» ${await p.getByTestId("promote-voice").count()}`);
  }, { page: lab });
});

osmotr("10-82 / 10-83 / 10-84 Изменения и История", { role: "суперадмин, лаборатория" }, async ({ osm }) => {
  const { page: p } = await team(osm, "superadmin", "/admin/quality/changes");
  const { page: lab } = await team(osm, "lab", "/admin/quality/changes");
  const make = async (what: string, extra: Record<string, unknown>) => {
    const id = randomUUID();
    const f = await finding(what, { status: "proposed" });
    await must("предложение", db().from("quality_proposals").insert({ id, pair: "ru-kk", branch: `quality/b33-${id.slice(0, 8)}`, summary: what, components: ["prompt"], files: ["prompts/translate.kk.md"], status: "ready", trigger: "selftest", eval_before: evalOf(4.1, 3, false), eval_after: evalOf(4.4, 1, true), findings: [f], ...extra }));
    await must("связь", db().from("quality_findings").update({ proposal_id: id }).eq("id", f));
    return { id, f, card: p.locator(`#p-${id.slice(0, 8)}`) };
  };
  await osm.check("10-84: пустая «История»", async () => {
    await p.goto("/admin/quality/changes?view=past&pair=ru-ko");
    osm.note(await seen(p, "main", 300));
  }, { page: p });
  const a = await make("без PR", {});
  const b = await make("PR есть, проверки не прошли", { pr_number: 1, pr_url: "https://example.org/pull/1" });
  await osm.check("10-82: «Одобрить» неактивна, причина рядом", async () => {
    await p.goto("/admin/quality/changes?pair=ru-kk");
    for (const x of [a, b]) {
      await expect(x.card).toBeVisible();
      const ap = x.card.getByTestId("approve");
      osm.note(`${flat(await ap.innerText())}: активна ${await ap.isEnabled()}; причина: ${flat(await x.card.getByTestId("approve-reason").innerText().catch(() => "нет"))}`);
      expect(await ap.isEnabled()).toBe(false);
    }
  }, { page: p });
  await osm.check("10-82: лаборатории правка видна, выпускает и отклоняет только суперадмин", async () => {
    await lab.goto(`/admin/quality/changes?pair=ru-kk&id=${a.id}`);
    const card = lab.locator(`#p-${a.id.slice(0, 8)}`);
    await expect(card).toContainText("Выпускает и отклоняет правки только суперадмин.");
    await expect(card.locator('[data-testid="approve"], [data-testid^="reject-"]')).toHaveCount(0);
  }, { page: lab });
  await osm.check("10-83: без причины кнопки не работают, «Отмена» ничего не меняет", async () => {
    await p.goto(`/admin/quality/changes?pair=ru-kk&id=${a.id}`);
    await idle(p);
    osm.note(`без причины: ${await a.card.getByTestId("reject-reopen").isEnabled()} / ${await a.card.getByTestId("reject-dismiss").isEnabled()}`);
    await a.card.getByTestId("reject-reason").fill("Б3-3: выдуманная причина");
    osm.note(`тексты: ${flat(await a.card.getByTestId("reject-reopen").innerText())} | ${flat(await a.card.getByTestId("reject-dismiss").innerText())}`);
    await a.card.getByTestId("reject-dismiss").click();
    await expect(a.card.getByTestId("reject-confirm")).toBeVisible();
    await osm.step("Вопрос «Отклонить?»", async () => undefined, { page: p });
    await a.card.getByTestId("reject-no").click();
    osm.note(`после «Отмена»: ${await statusOf(a.f)}`);
  }, { page: p });
  await osm.check("10-83: «находки неверные → скрыть»", async () => {
    await a.card.getByTestId("reject-dismiss").click();
    osm.note(`${await press(p, a.card.getByTestId("reject-yes"))} → находка ${await statusOf(a.f)}`);
  }, { page: p });
  await osm.check("10-83: «правка неудачная → находки в новые» при открытом PR", async () => {
    await p.goto(`/admin/quality/changes?pair=ru-kk&id=${b.id}`);
    await idle(p);
    await b.card.getByTestId("reject-reason").fill("Б3-3: правка неудачная");
    await b.card.getByTestId("reject-reopen").click();
    osm.note(`${await press(p, b.card.getByTestId("reject-yes"))} → находка ${await statusOf(b.f)}`);
  }, { page: p });
  await osm.check("10-84: «История», пара, «Было / стало подробно»", async () => {
    await p.goto("/admin/quality/changes?view=past&pair=ru-kk");
    osm.note(`строк: ${await p.getByTestId("history-row").count()}; ${flat(await p.getByTestId("history-pairs").innerText().catch(() => ""))}`);
    const more = p.getByText(/Было \/ стало подробно/).first();
    if (await more.count()) await more.click();
    osm.note(flat(await p.getByTestId("history-row").first().innerText()));
    await expect(p.getByTestId("history-row").filter({ hasText: "выдуманная причина" }).first()).toBeVisible();
  }, { page: p });
  await osm.check("10-84: чужая вкладка", async () => {
    osm.note(`вкладки: ${flat((await p.locator("main nav a, header nav a").allInnerTexts()).join(" | "))}`);
    osm.note(await where(p, "/admin/quality/b33-net-takoy"));
    osm.note(await seen(p, "body", 200));
  }, { page: p });
});
