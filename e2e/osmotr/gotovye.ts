// Б3-1: готовые сценарии e2e на устройствах стенда. Спек импортируется в файл сценария как есть; перед каждым действием, если экран
// сменился, стенд снимает его (маски, замечания и проверка секретов — те же, что у своих сценариев). Код спеков не меняем.
import { test, type Browser, type Page } from "@playwright/test";
import { DEVICE, deviceUse } from "./run";
import { redact } from "./secrets";
import { Osm } from "./stand";

type State = { osm: Osm; last: string; shots: number; max: number; busy: boolean };
let state: State | null = null;
let patched = false;

const sign = (page: Page) =>
  Promise.race([
    page.evaluate(() => location.pathname + location.search + "|" + (document.body?.innerText ?? "").replace(/\d+:\d\d/g, "").slice(0, 6000)),
    new Promise<string>((r) => setTimeout(() => r(""), 3000)),
  ]).catch(() => "");

async function snap(page: Page, title: string) {
  const s = state;
  if (!s || s.busy || s.shots >= s.max || page.isClosed() || page.url() === "about:blank") return;
  s.busy = true;
  try {
    const now = await sign(page);
    if (now && now !== s.last) {
      s.last = now;
      s.shots += 1;
      await s.osm.step(redact(title).slice(0, 90), async () => undefined, { page });
    }
  } catch {
    /* снимок не должен ронять готовый тест */
  } finally {
    s.busy = false;
  }
}

/** Перед действием снимаем то, что тест уже дождался и проверил. */
function patch(page: Page, browser: Browser) {
  if (patched) return;
  patched = true;
  type Fn = (...a: unknown[]) => Promise<unknown>;
  const wrap = (proto: Record<string, Fn>, names: string[], pageOf: (x: unknown) => Page) => {
    for (const n of names) {
      const old = proto[n];
      if (typeof old !== "function") continue;
      proto[n] = async function (this: unknown, ...a: unknown[]) {
        await snap(pageOf(this), `Экран перед «${n}» ${String(typeof a[0] === "string" ? a[0] : this).replace(/[0-9a-f]{20,}/g, "…").slice(0, 60)}`);
        return old.apply(this, a);
      };
    }
  };
  wrap(Object.getPrototypeOf(page), ["goto", "reload", "goBack", "close"], (x) => x as Page);
  wrap(Object.getPrototypeOf(page.locator("body")), ["click", "tap", "check", "uncheck", "setInputFiles", "selectOption", "press", "dblclick"], (x) => (x as { page(): Page }).page());
  const bp = Object.getPrototypeOf(browser) as { newContext: (o?: Record<string, unknown>) => Promise<unknown> };
  const open = bp.newContext;
  bp.newContext = function (o = {}) {
    const n = Math.floor(Math.random() * 60_000);
    return open.call(this, o.extraHTTPHeaders ? o : { ...o, extraHTTPHeaders: { "x-forwarded-for": `198.19.${n >> 8}.${n & 255}` } });
  };
}

/** Подключить съёмку к файлу. project — имя проекта, под которое написан спек (часть тестов идёт «только на iphone»). */
export function gotovye(role: string, o: { project?: string; max?: number; serial?: boolean; ownSize?: boolean } = {}) {
  if (!o.serial) test.describe.configure({ mode: "default" });
  test.beforeEach(async ({ page, browser }, info) => {
    if (info.project.name !== (o.project ?? "iphone")) Object.defineProperty(info.project, "name", { value: o.project ?? "iphone", configurable: true, writable: true });
    patch(page, browser);
    const size = deviceUse(DEVICE).viewport;
    // ownSize: спек сам перебирает размеры экрана и ждёт на каждом своё — размер устройства стенда их бы сломал
    if (size && !o.ownSize) await page.setViewportSize(size);
    const osm = new Osm(page, browser, info, info.title, role);
    await osm.watch(page, { hold: false }); // готовые спеки сами знают про «Готово» с отсчётом (#816)
    state = { osm, last: "", shots: 0, max: o.max ?? 14, busy: false };
  });
  test.afterEach(async ({ page }, info) => {
    const s = state;
    state = null;
    if (!s) return;
    const bad = info.status !== info.expectedStatus && info.status !== "skipped";
    if (bad) await s.osm.check("Готовый тест упал", async () => { throw new Error(info.error?.message ?? info.status ?? "упал"); }, { page });
    else await s.osm.step(info.status === "skipped" ? "Готовый тест пропущен" : "Конец готового теста", async () => undefined, { page });
    await s.osm.end(undefined).catch(() => undefined);
  });
}
