// ВРЕМЕННО (чат Q, финальная проверка 05.12) — ветка qa/final-shots, в main не сливается.
// Общие помощники прогона: снимки в лог (QASHOT … END), сбор фактов (QAJSON), шаги, которые не роняют весь путь.
import { mkdirSync } from "node:fs";
import { expect, test, type Page, type TestInfo } from "@playwright/test";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export const DIR = "e2e-screens/qa-final";

export type Facts = Record<string, unknown> & { problems: string[]; steps: { name: string; ok: boolean; ms: number; error?: string }[] };

export function newFacts(info: TestInfo, extra: Record<string, unknown> = {}): Facts {
  return { project: info.project.name, title: info.title, ...extra, problems: [], steps: [] };
}

/** Шаг пути: ошибка записывается в факты и снимок, путь идёт дальше (critical — останавливает тест). */
export async function step(page: Page, facts: Facts, name: string, fn: () => Promise<void>, critical = false) {
  const t0 = Date.now();
  await test.step(name, async () => {
    try {
      await fn();
      facts.steps.push({ name, ok: true, ms: Date.now() - t0 });
    } catch (e) {
      const msg = (e instanceof Error ? e.message : String(e)).split("\n").slice(0, 6).join(" | ").slice(0, 700);
      facts.steps.push({ name, ok: false, ms: Date.now() - t0, error: msg });
      facts.problems.push(`${name}: ${msg}`);
      await shot(page, facts, `ERR-${name.slice(0, 40)}`).catch(() => {});
      if (critical) throw e;
    }
  });
}

/** Снимок экрана (видимая часть, 390 px по ширине) — файл + base64 в лог. */
export async function shot(page: Page, facts: Facts, name: string, full = false) {
  mkdirSync(DIR, { recursive: true });
  const safe = name.replace(/[^\p{L}\p{N}_-]+/gu, "_");
  const file = `${DIR}/${facts.project}-${String(facts.mode ?? "x")}-${safe}.jpg`;
  const jpg = await page.screenshot({ path: file, type: "jpeg", quality: 50, fullPage: full, scale: "css" });
  console.log(`QASHOT ${file} ${jpg.toString("base64")} END`);
  const { scroll, width } = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, width: window.innerWidth }));
  if (scroll > width + 1) facts.problems.push(`${name}: горизонтальная прокрутка ${scroll} > ${width}`);
}

/** Кнопки / ссылки ниже порога (48 px семья, 64 px киоск). */
export async function smallTargets(page: Page, min: number, scope = "main"): Promise<string[]> {
  return page.evaluate(
    ({ sel, min }) =>
      [...document.querySelectorAll(`${sel} button, ${sel} a[href], ${sel} [role="button"]`)]
        .filter((b) => !(b as HTMLElement).closest("[hidden]") && getComputedStyle(b as HTMLElement).visibility !== "hidden")
        .map((b) => ({ t: (b.textContent ?? "").trim().replace(/\s+/g, " ").slice(0, 40), r: b.getBoundingClientRect() }))
        .filter(({ r }) => r.width > 0 && r.height > 0 && r.height < min - 0.5)
        .map(({ t, r }) => `«${t}» ${Math.round(r.height)} px`),
    { sel: scope, min },
  );
}

export function db(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("нужна локальная база e2e (NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY)");
  return createClient(url, key, { auth: { persistSession: false } });
}

export function dump(facts: Facts) {
  console.log(`QAJSON ${JSON.stringify(facts)} END`);
}

/**
 * «Slow 3G» для WebKit (iPhone): у WebKit в Playwright нет эмуляции сети, поэтому каждый запрос проходит через route —
 * задержка 2000 мс (RTT пресета Chrome «Slow 3G») + тело / 50 КБ/с (≈ 400 кбит/с). Приближение: полоса не делится между
 * параллельными запросами, загрузка аудио считается по размеру тела запроса.
 */
export async function slow3g(page: Page) {
  await page.route("**/*", async (route) => {
    const req = route.request();
    // запросы с телом (загрузка записи, server actions) — только задержка и родной запрос: WebKit при route.fetch теряет
    // тело Blob / File (1-й прогон: «аудиофайл пустой» у всех рассказов iPhone)
    if (req.method() !== "GET") {
      const len = Number((await req.allHeaders())["content-length"] ?? 0) || 0;
      await new Promise((r) => setTimeout(r, 2000 + (len / 50_000) * 1000));
      return route.continue();
    }
    const t0 = Date.now();
    let res;
    try {
      res = await route.fetch({ timeout: 120_000 });
    } catch {
      return route.abort();
    }
    const body = await res.body().catch(() => Buffer.alloc(0));
    const wait = 2000 + (body.length / 50_000) * 1000 - (Date.now() - t0);
    if (wait > 0) await new Promise((r) => setTimeout(r, wait));
    await route.fulfill({ response: res, body });
  });
}

/** Время действия: от нажатия до появления ответа. */
export async function timed(fn: () => Promise<void>): Promise<number> {
  const t0 = Date.now();
  await fn();
  return Date.now() - t0;
}

export { expect };
