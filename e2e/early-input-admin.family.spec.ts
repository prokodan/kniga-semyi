// #1243: админка — поля, заполненные до гидрации, включают кнопки после загрузки. «Отклонить» во вкладке «Изменения»
// (причина → «Скрыть находки» / «Вернуть в новые») и «Сохранить» у слова семьи в /admin/voice (форма произношения).
// Данные кладём прямо в локальную базу e2e и убираем за собой. Имя *.family.spec.ts — проекты iphone и pixel.
import { randomUUID } from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { expect, test } from "@playwright/test";
import { adminLogin, holdScripts, typedEarly } from "./support";

function db(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  test.skip(!url || !key, "нужна локальная база e2e (supabase start)");
  return createClient(url!, key!, { auth: { persistSession: false } });
}

test("«Изменения»: причина отклонения, набранная до гидрации, включает «Скрыть» и «Вернуть»", async ({ page }) => {
  const d = db();
  const id = randomUUID();
  const { error } = await d.from("quality_proposals").insert({
    id,
    pair: "ru-kk",
    branch: `quality/ru-kk-20990102-${Date.now()}`,
    summary: "e2e: ранний ввод",
    components: ["prompt"],
    files: ["prompts/translate.kk.md"],
    status: "ready",
    trigger: "selftest",
  });
  expect(error?.message ?? null).toBeNull();
  try {
    await adminLogin(page, "/admin/quality/changes"); // вход — до того, как задержим скрипты
    const card = page.locator(`#p-${id.slice(0, 8)}`);
    const reason = card.getByTestId("reject-reason");
    const dismiss = card.getByTestId("reject-dismiss");
    await typedEarly(page, `/admin/quality/changes?pair=ru-kk&id=${id}`, dismiss, async () => {
      await reason.fill("e2e: причина до гидрации");
    });
    await expect(card.getByTestId("reject-reopen")).toBeEnabled();
    await expect(reason).toHaveValue("e2e: причина до гидрации");
  } finally {
    await d.from("quality_proposals").delete().eq("id", id);
  }
});


// eslint-disable-next-line @typescript-eslint/no-explicit-any
function top(profile: any, L: (m: string) => void) {
  const by = new Map<string, number>();
  const dt = profile.timeDeltas ?? [];
  const nodes = new Map(profile.nodes.map((n: any) => [n.id, n])); // eslint-disable-line
  (profile.samples ?? []).forEach((id: number, i: number) => {
    const c = (nodes.get(id) as any).callFrame; // eslint-disable-line
    const k = `${c.functionName || "anon"} ${c.url.split("/").pop()}:${c.lineNumber}:${c.columnNumber}`;
    by.set(k, (by.get(k) ?? 0) + (dt[i] ?? 0) / 1000);
  });
  for (const [k, v] of [...by].sort((a, b) => b[1] - a[1]).slice(0, 12)) L(`профиль ${Math.round(v)} мс ${k}`);
}

for (const ready of [false, true]) test(`/admin/voice: форма слова, исправленная до гидрации — библиотека ${ready ? "готова" : "пустая"}`, async ({ page, browser }) => {
  test.setTimeout(500_000);
  if (ready) {
    const p = await browser.newPage();
    await adminLogin(p, "/admin");
    await p.goto("/admin/voice", { timeout: 120_000 });
    const start = p.getByRole("button", { name: /Запустить на сервере|Продолжить на сервере/ });
    if (await start.isVisible().catch(() => false)) await start.click({ timeout: 60_000 }).catch(() => undefined);
    await expect(p.locator("[data-server-progress]")).toContainText("осталось 0", { timeout: 300_000 });
    await p.close();
  }
  const d = db();
  const family = randomUUID();
  const word = `Ёранний${Date.now().toString(36)}`;
  const must = async (what: string, p: PromiseLike<{ error: { message: string } | null }>) => {
    const { error } = await p;
    if (error) throw new Error(`${what}: ${error.message}`);
  };
  // слова словаря видны только демо-семьям (А1е): демо-семья с одним именем — своя у каждого проекта
  await must("семья", d.from("families").insert({ id: family, name: `Произношение E2E · ${test.info().project.name}`, access_token: family.replace(/-/g, "").repeat(2), is_demo: true }));
  try {
    await must("словарь", d.from("family_entities").insert({ family_id: family, kind: "person", name_ru: word, source: "auto" }));
    await adminLogin(page, "/admin");
    const say = page.getByLabel(`Как произносить: ${word}`);
    const save = say.locator("xpath=following::button[normalize-space()='Сохранить'][1]");
    // ДИАГНОСТИКА И5: сколько ждём после загрузки скриптов и сколько карточек библиотеки к этому времени уже ожило
    const release = await holdScripts(page);
    const c0 = Date.now();
    await page.goto(`/admin/voice?family=${family}`, { waitUntil: "commit" });
    await expect(say).toBeVisible({ timeout: 60_000 });
    const seen = Date.now() - c0;
    await say.fill(`${word.toLowerCase()}+`);
    await expect(save).toBeDisabled();
    let prof: import("@playwright/test").CDPSession | null = await page.context().newCDPSession(page).catch(() => null);
    if (prof) {
      await prof.send("Profiler.enable");
      await prof.send("Profiler.start");
    }
    page.on("pageerror", (e) => console.log(`DIAG pageerror ${e.message.slice(0, 300)}`));
    page.on("console", (m) => m.type() === "error" && console.log(`DIAG console ${m.text().slice(0, 300)}`));
    page.on("framenavigated", (f) => f === page.mainFrame() && console.log(`DIAG навигация ${f.url().replace(/family=.*/, "family=…")}`));
    const t0 = Date.now();
    release();
    const L = (m: string) => console.log(`DIAG ${test.info().project.name} ready=${ready} +${Date.now() - t0} ${m}`);
    L(`поле видно ${seen} мс`);
    let done = false;
    for (let k = 0; k < 14 && !done; k++) {
      const st = page.evaluate((w) => {
        const inp = document.querySelector<HTMLInputElement>(`[aria-label="Как произносить: ${w}"]`);
        const fib = (e: Element | null) => !!e && Object.keys(e).some((x) => x.startsWith("__reactFiber"));
        const f = [...document.querySelectorAll("[data-bad-form]")];
        const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming;
        const btn = inp?.parentElement?.querySelectorAll("button")[1];
        return { rs: document.readyState, val: inp?.value.slice(-3), def: inp?.defaultValue.slice(-3), fib: fib(inp), en: btn ? !btn.disabled : null, h1: fib(document.querySelector("h1")), cards: f.length, alive: f.filter(fib).length, audio: document.querySelectorAll("audio").length, dom: document.querySelectorAll("*").length, hidden: document.querySelectorAll("div[hidden][id^='S:']").length, ttfb: Math.round(nav.responseStart), end: Math.round(nav.responseEnd), size: nav.decodedBodySize, dcl: Math.round(nav.domContentLoadedEventEnd), now: Math.round(performance.now()), js: performance.getEntriesByType("resource").filter((r) => r.name.includes(".js")).length, jsEnd: Math.round(Math.max(0, ...performance.getEntriesByType("resource").filter((r) => r.name.includes(".js")).map((r) => (r as PerformanceResourceTiming).responseEnd))), res: performance.getEntriesByType("resource").length };
      }, word);
      const r = await Promise.race([st, new Promise<string>((ok) => setTimeout(() => ok("страница занята 8 с"), 8000))]);
      L(typeof r === "string" ? r : JSON.stringify(r));
      if (typeof r !== "string" && r.en) done = true;
      else await new Promise((ok) => setTimeout(ok, 2000));
      if (k === 4 && prof) {
        const res = await Promise.race([prof.send("Profiler.stop").catch(() => null), new Promise<null>((ok) => setTimeout(() => ok(null), 20000))]);
        if (res) top(res.profile, L);
        prof = null;
      }
    }
    if (prof) {
      const res = await prof.send("Profiler.stop").catch(() => null);
      if (res) top(res.profile, L);
    }
    await expect(save).toBeEnabled({ timeout: 5_000 });
    if (ready) {
      const last = page.locator("[data-take-picker]").last();
      const n0 = await page.locator("[data-take-picker] audio").count();
      await expect(page.locator("[data-bad-form]")).toHaveCount(1308, { timeout: 30_000 });
      await last.scrollIntoViewIfNeeded();
      await expect(last.locator("audio")).toHaveCount(3);
      L(`плееров до прокрутки ${n0}, у последней карточки после прокрутки 3, всего ${await page.locator("[data-take-picker] audio").count()}`);
    }
    await expect(say).toHaveValue(`${word.toLowerCase()}+`);
  } finally {
    await d.from("families").delete().eq("id", family);
  }
});
