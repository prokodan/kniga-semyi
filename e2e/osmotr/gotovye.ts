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

/** Спеки проходят прежнюю форму /start (start_v3 выключен, как в проде и в обычном e2e): на стенде со всеми флагами её нет — тесты идут в n1-bez-start.
 *  #572 там же: он ждёт файл вопроса прямо из хранилища, а при files_enc файлы отдаёт само приложение. */
const PREZHNIY_START = [
  "/start на en проходит до книги",
  "/start v2: имя, название и год",
  "казахская семья: выбор на старте",
  "новый /start: три блока",
  "новый /start по ссылке АКНЦ",
  "RU + KR по ссылке АКНЦ: как было",
  "общая ссылка /start: ничего не отмечено",
  "RU + KR: первая глава → смена закрыта",
  "ссылка центра АКНЦ: книга в центре",
  "книга RU + KZ: глава RU | KZ",
  "книга RU + KZ: без корейского",
  "книга только RU: без корейского",
  "новая семья: старт → согласие",
  "запись (RU + KZ): закрыли вкладку",
  "запись (только RU): закрыли вкладку",
  "/admin/families: режимов версий нет",
  "/start: политика в той же вкладке",
  "приглашение команды: билет",
  "интервью «дедушки» от /start",
  "#572: вопрос звучит хорошим голосом",
];
/** Эти спеки в n1-bez-start берём только ради тестов из списка: остальное в них от /start не зависит и идёт в b3-1-g*. */
const TOLKO_START = /[\\/](family|(recorder|langs-ui|version|interview-walk|question-voice)\.family)\.spec\.ts$/;
const APPLE = /^(iphone|ipad)/.test(DEVICE);
const BEZ_SQL = Boolean(process.env.OSM_FLAGS) && !process.env.OSM_FLAGS!.split(",").includes("repo_sql");
const BEZ_START = (process.env.OSM_SCENARIOS ?? "").includes("n1-bez-start");

/** Свой предел времени спек считает без съёмки: на длинных страницах админки снимки съедают минуты. Меньше обычного предела стенда не даём. */
const ownTimeout = test.setTimeout.bind(test);
test.setTimeout = (ms) => ownTimeout(ms && Math.max(ms, 8 * 60_000));

/** Подключить съёмку к файлу. project — имя проекта, под которое написан спек (часть тестов идёт «только на iphone»). */
/** Другому файлу рядом — своё имя проекта: byFile: { "tales.family": "iphone" }. */
export function gotovye(role: string, o: { project?: string; byFile?: Record<string, string>; max?: number; serial?: boolean; ownSize?: boolean } = {}) {
  if (!o.serial) test.describe.configure({ mode: "default" });
  test.beforeEach(async ({ page, browser }, info) => {
    // подсказка про микрофон Safari бывает только у iPhone и iPad: на остальных спек идёт как в CI под «pixel» — без этих шагов
    const own = !APPLE && info.file.includes("interview-resume.family") ? "pixel" : undefined;
    const named = Object.entries(o.byFile ?? {}).find(([f]) => info.file.includes(f))?.[1] ?? own ?? o.project ?? "iphone";
    // «партия N»: repo_sql выключен, как в проде, — спек «saas» идёт тем же путём, что на втором сайте e2e
    const project = BEZ_SQL && named === "saas" ? "saas-supabase-js" : named;
    if (info.project.name !== project) Object.defineProperty(info.project, "name", { value: project, configurable: true, writable: true });
    const start = PREZHNIY_START.some((t) => info.title.startsWith(t));
    test.skip(!BEZ_START && start, "прежняя форма /start — сценарий n1-bez-start");
    test.skip(BEZ_START && !start && TOLKO_START.test(info.file), "от формы /start не зависит — сценарии b3-1-g*");
    test.skip(!APPLE && info.title.startsWith("#593: "), "голос вопроса на телефоне Apple — проверка для iPhone: так же в спеке и в CI");
    // сказки для этого теста пишет tales.family.spec, а он подключён к админке только в b33-g-admin
    test.skip(info.title.startsWith("#614 сказки") && info.file.endsWith("admin.spec.ts") && project !== "admin", "нужны написанные сказки — сценарий b33-g-admin");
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
