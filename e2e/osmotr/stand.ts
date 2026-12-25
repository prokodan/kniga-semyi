// Б1 (#1877): стенд для осмотра. Сценарий — шаги обычными словами; после каждого шага стенд сам снимает экран, закрыв QR,
// коды и ссылки, и отмечает, что вылезло за край, какие кнопки мелкие, что упало в консоли. Как писать — docs/qa/LIVE_TESTS.md §9.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { expect, test, type Browser, type Page, type TestInfo } from "@playwright/test";
import { agreeConsent, audioFile, holdAutoSend } from "../support";
import { CHAT, DEVICE, DEVICES, deviceUse, OUT, PLACE, RAW, RUN, VOICES, type Place } from "./run";
import { MASKED, redact, SCREEN_SECRETS } from "./secrets";
import { enterCode } from "../auth-code";

export { expect };

export type StepRow = {
  n: number;
  title: string;
  status: "идёт" | "прошёл" | "упал";
  ms: number;
  page: string;
  shots: string[];
  /** PDF книги — только имя во временной папке; страницы рисует finish.ts */
  pdf?: string;
  error?: string;
  remarks: string[];
};
export type ScenarioRow = {
  scenario: string;
  file: string;
  role: string;
  device: string;
  deviceTitle: string;
  place: Place;
  attempt: number;
  status: "идёт" | "прошёл" | "упал";
  steps: StepRow[];
  books: string[];
  site: string[];
};

type Opts = { role?: string; places?: Place[]; timeoutMin?: number };
type Book = { token: string; id: string };

const MASK_COLOR = "#6b7280";
const HIDDEN = [...MASKED, "[data-osm-mask]"];
/** Маска Playwright закрывает рамку элемента, а длинная ссылка может вылезти за неё — на время снимка гасим и сам текст. */
const HIDE_TEXT = `${HIDDEN.flatMap((s) => [s, `${s} *`]).join(", ")} { color: transparent !important; -webkit-text-fill-color: transparent !important; text-shadow: none !important; }`;
const LAT: Record<string, string> = { а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "e", ж: "zh", з: "z", и: "i", й: "y", к: "k", л: "l", м: "m", н: "n", о: "o", п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "h", ц: "c", ч: "ch", ш: "sh", щ: "sch", ы: "y", э: "e", ю: "yu", я: "ya" };
/** Имя файла латиницей: снимки ездят через git и zip. */
export const slug = (s: string, max = 40) =>
  [...s.toLowerCase()].map((c) => LAT[c] ?? c).join("").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, max).replace(/-+$/, "") || "shag";

/** Сценарий. По умолчанию идёт только на моках; staging разрешают явно: places: ["mock", "staging-live"]. */
export function osmotr(title: string, opts: Opts, body: (a: { page: Page; osm: Osm }) => Promise<void>) {
  test(title, async ({ page, browser }, info) => {
    const places = opts.places ?? ["mock"];
    test.skip(!places.includes(PLACE), `сценарий не для места ${PLACE}`);
    if (opts.timeoutMin) test.setTimeout(opts.timeoutMin * 60_000);
    const osm = new Osm(page, browser, info, title, opts.role ?? "семья");
    await osm.watch(page);
    let failed: unknown;
    try {
      await body({ page, osm });
    } catch (e) {
      failed = e;
    }
    await osm.end(failed);
  });
}

export class Osm {
  readonly live = PLACE === "staging-live";
  readonly place = PLACE;
  readonly device = DEVICE;
  /** Телефон или планшет (палец), а не компьютер */
  readonly touch = DEVICE !== "desktop";
  private row: ScenarioRow;
  private dir: string;
  private known = new Set<string>();
  private soft: string[] = [];
  private people: (() => Promise<void>)[] = [];
  private uniq: string;

  constructor(
    private main: Page,
    private browser: Browser,
    private info: TestInfo,
    title: string,
    role: string,
  ) {
    const file = path.basename(info.titlePath[0] ?? "scenariy").replace(".osmotr.ts", "");
    const attempt = info.retry + 1;
    this.uniq = `${RUN}-${DEVICE}-${info.parallelIndex}${attempt}${Math.random().toString(36).slice(2, 6)}`;
    this.dir = path.join(OUT, DEVICE, `${file}-${slug(title, 30)}${attempt > 1 ? `-popytka-${attempt}` : ""}`);
    mkdirSync(this.dir, { recursive: true });
    mkdirSync(RAW, { recursive: true });
    this.row = { scenario: title, file, role, device: DEVICE, deviceTitle: DEVICES[DEVICE]!.title, place: PLACE, attempt, status: "идёт", steps: [], books: [], site: [] };
    this.save();
  }

  /** Шаг: действие и проверка. Упал — снимок «как есть», сценарий останавливается. */
  async step<T>(title: string, act: () => Promise<T>, o: { page?: Page; shot?: boolean } = {}): Promise<T> {
    const page = o.page ?? this.main;
    const s: StepRow = { n: this.row.steps.length + 1, title, status: "идёт", ms: 0, page: "", shots: [], remarks: [] };
    this.row.steps.push(s);
    this.save(); // время вышло посреди шага — в отчёте он останется «идёт», а finish.ts напишет «не закончен»
    const from = Date.now();
    try {
      const out = await test.step(title, act);
      s.status = "прошёл";
      return out;
    } catch (e) {
      s.status = "упал";
      s.error = this.clean(e instanceof Error ? e.message : String(e)).split("\n").slice(0, 8).join("\n").slice(0, 900);
      throw e;
    } finally {
      s.ms = Date.now() - from;
      if (o.shot !== false) await this.shoot(s, page);
      this.save();
      console.log(`  ${s.status === "прошёл" ? "✓" : "✗"} ${s.n}. ${s.title} · ${(s.ms / 1000).toFixed(1)} с${s.remarks.length ? ` · замечаний ${s.remarks.length}` : ""}`);
      if (s.error) console.log(s.error.split("\n").slice(0, 6).map((x) => `      ${x.slice(0, 240)}`).join("\n")); // уже без секретов
    }
  }

  /** Мягкий шаг: не прошёл — записан как упавший, сценарий идёт дальше; в конце он всё равно красный. */
  async check(title: string, act: () => Promise<unknown>, o: { page?: Page; shot?: boolean } = {}): Promise<boolean> {
    try {
      await this.step(title, act, o);
      return true;
    } catch {
      this.soft.push(title);
      return false;
    }
  }

  /** Замечание к последнему шагу словами (что увидел сценарий). */
  note(text: string) {
    this.row.steps.at(-1)?.remarks.push(this.clean(text));
    this.save();
  }

  /** Почта этого сценария: своя на прогон, устройство и роль. */
  email(who = "semya") {
    return `osm-${slug(who, 12)}-${this.uniq}@example.com`.toLowerCase();
  }

  /** Название книги: код чата, что проверяем, устройство, прогон. */
  bookName(what: string) {
    return `${CHAT} ${what} ${DEVICE} ${RUN}`;
  }

  /** Значение, которое нельзя показать: закрываем на снимках и вырезаем из отчёта. */
  secret(value: string) {
    if (value) this.known.add(value);
  }

  /** Второй человек: своё окно того же устройства, без входа первого. Закроется само. */
  async person(): Promise<Page> {
    const use = Object.fromEntries(Object.entries(deviceUse(DEVICE)).filter(([k]) => k !== "defaultBrowserType" && k !== "launchOptions"));
    const ctx = await this.browser.newContext({ ...use, baseURL: this.info.project.use.baseURL, locale: "ru-RU", timezoneId: "Asia/Almaty" });
    const page = await ctx.newPage();
    await this.watch(page);
    this.people.push(() => ctx.close());
    return page;
  }

  /** Голос для загрузки. На моках — тон нужной длины (до 3 с — короткий ответ и уточнение, дольше — рассказ);
   *  на живом ИИ — синтезированная речь из golos/<имя>.txt. */
  voice(seconds: number, name?: string) {
    if (!this.live) return audioFile(`${name ?? "rasskaz"}.wav`, seconds);
    const file = path.join(VOICES, `${name}.wav`);
    if (!name || !existsSync(file)) throw new Error(`живому ИИ нужен рассказ e2e/osmotr/golos/${name ?? "<имя>"}.txt`);
    return { name: `${name}.wav`, mimeType: "audio/wav", buffer: readFileSync(file) };
  }

  /** Новая книга через /start. Почта — если нужен владелец с входом. */
  async start(o: { what: string; narrator?: string; query?: string; email?: string; page?: Page }): Promise<Book> {
    const page = o.page ?? this.main;
    await page.goto(`/start?${o.query ?? "country=KZ"}`);
    // машина GitHub стоит не в Казахстане: на staging сначала спросят «Рассказчик живёт в стране «Казахстан»?»
    const da = page.getByRole("button", { name: "Да, всё верно" }).or(page.getByRole("link", { name: "Да, всё верно" }));
    await expect(page.locator("form[data-ready]").or(da).first()).toBeVisible();
    if (await da.isVisible()) await da.click();
    await expect(page.locator("form[data-ready]")).toHaveCount(1);
    await page.getByLabel("Имя, как зовут в семье").fill(o.narrator ?? `${CHAT} Вымышленная Мария`);
    await page.getByLabel("Как назовём книгу?").fill(this.bookName(o.what));
    if (o.email) {
      await page.getByRole("checkbox", { name: /знает, что (его|её|его \(её\)) рассказ записывается/ }).check();
      await page.getByTestId("start-email").fill(o.email);
    } else await agreeConsent(page);
    await page.getByRole("button", { name: "Создать книгу" }).click();
    if (o.email) {
      await expect(page.getByTestId("start-owner-code")).toBeVisible();
      await this.code(page);
    }
    await expect(page.getByRole("heading", { name: "Книга создана ✓" })).toBeVisible({ timeout: 60_000 });
    const token = /\/f\/([^/?#]+)/.exec(page.url())?.[1] ?? "";
    expect(token, "адрес новой книги").toMatch(/^[0-9a-f]{64}$/);
    return { token, id: await this.book(token) };
  }

  /** Своя книга: ссылка — в секреты, короткий номер — в отчёт (по нему книгу удаляют со staging). */
  async book(token: string): Promise<string> {
    this.secret(token);
    const html = await (await this.main.request.get(`/book/${token}`)).text();
    const id = /\/api\/books\/([0-9a-f-]{36})/.exec(html)?.[1] ?? /familyId\\?":\\?"([0-9a-f-]{36})/.exec(html)?.[1] ?? "";
    this.row.books.push(id ? id.slice(0, 8) : "номер не нашёлся");
    this.save();
    return id;
  }

  /** Код входа с экрана тестового сайта (письма не уходят). */
  async code(page: Page = this.main) {
    const hint = page.getByTestId("dev-code");
    await expect(hint).toBeVisible();
    const code = ((await hint.locator("strong").textContent()) ?? "").trim();
    expect(/^\d{6}$/.test(code), "на экране шесть цифр кода").toBe(true);
    this.secret(code);
    await enterCode(page, code);
  }

  /** Вход по почте на /login. */
  async login(email: string, page: Page = this.main, next?: string) {
    await page.goto(`/login${next ? `?next=${encodeURIComponent(next)}` : ""}`);
    await page.getByTestId("auth-email").fill(email);
    await page.getByTestId("auth-send").click();
    await this.code(page);
    await expect(page).not.toHaveURL(/\/login/);
    await this.quiet(page);
  }

  /** Страница догрузила начатое. Уйти раньше нельзя: Next, не дочитав ответ, сам откроет прежний адрес и перебьёт переход. */
  async quiet(page: Page = this.main) {
    await page.waitForLoadState("networkidle", { timeout: 5_000 }).catch(() => undefined);
  }

  /** PDF: проверяем, что это он, и отдаём finish.ts — в снимках шага появятся страницы. Звать внутри step. */
  async pdf(url: string, page: Page = this.main): Promise<Buffer> {
    const res = await page.request.get(url);
    expect(res.status(), "ответ PDF").toBe(200);
    const body = await res.body();
    expect(body.subarray(0, 5).toString(), "начало файла").toBe("%PDF-");
    const step = this.row.steps.at(-1);
    const name = `${this.uniq}-${step?.n ?? 0}.pdf`;
    writeFileSync(path.join(RAW, name), body);
    if (step) step.pdf = name;
    return body;
  }

  /** Консоль, ответы 5xx, запрет записи на staging-read. */
  async watch(page: Page, o: { hold?: boolean } = {}) {
    if (o.hold !== false) await holdAutoSend(page); // #816: сценарии сами решают, когда отправить рассказ
    const add = (s: string) => {
      const line = this.clean(s).slice(0, 300);
      if (this.row.site.length < 40 && !this.row.site.includes(line)) this.row.site.push(line);
    };
    page.on("console", (m) => m.type() === "error" && add(`консоль: ${m.text()}`));
    // WebKit пишет так про предзагрузку ссылок, которую переход на другую страницу отменил, — не ошибка сайта
    page.on("pageerror", (e) => /_rsc=.*access control checks/.test(e.message) || add(`ошибка страницы: ${e.message}`));
    page.on("response", (r) => r.status() >= 500 && add(`ответ ${r.status()}: ${r.request().method()} ${new URL(r.url()).pathname}`));
    if (PLACE === "mock") {
      // свой «адрес» на сценарий: лимит «20 кодов в час с одного IP» у всех сценариев задания иначе общий. На staging лимит не трогаем
      const n = Math.floor(Math.random() * 60_000);
      await page.context().setExtraHTTPHeaders({ "x-forwarded-for": `198.18.${n >> 8}.${n & 255}` });
    }
    // кнопка панели Vercel лежит поверх страниц staging — семьи её не видят, на снимках мешает
    else await page.context().route("https://vercel.live/**", (route) => route.fulfill({ status: 200, body: "" }));
    if (PLACE === "staging-read") {
      // только смотреть: ничего не создаём, не меняем и не просим озвучку (она стоит денег)
      await page.context().route("**/*", (route) => {
        const q = route.request();
        const read = q.method() === "GET" || q.method() === "HEAD";
        return read && !/\/api\/voice/.test(q.url()) ? route.fallback() : route.abort();
      });
      const no = () => Promise.reject(new Error("staging-read: запись запрещена"));
      Object.assign(page.context().request, { post: no, put: no, patch: no, delete: no, fetch: no });
    }
  }

  async end(failed: unknown) {
    for (const close of this.people) await close().catch(() => undefined);
    this.row.status = failed || this.soft.length ? "упал" : "прошёл";
    this.save();
    if (failed) throw failed;
    if (this.soft.length) throw new Error(`не прошли шаги: ${this.soft.join("; ")}`);
  }

  private clean(s: string) {
    return redact(s.replace(/\u001b\[[0-9;]*m/g, ""), this.known);
  }

  private save() {
    writeFileSync(path.join(this.dir, "steps.json"), JSON.stringify(this.row, null, 1));
  }

  private async shoot(s: StepRow, page: Page) {
    if (page.isClosed()) return;
    s.page = this.clean(new URL(page.url() === "about:blank" ? "http://x/" : page.url()).pathname);
    const base = `${String(s.n).padStart(2, "0")}-${slug(s.title)}${s.status === "упал" ? "-upal" : ""}`;
    for (let go = 1; go <= 2; go++) {
      try {
        await page.waitForLoadState("load", { timeout: 10_000 });
        await page.waitForTimeout(250); // шрифты и плавное появление
        const mask = await this.masks(page);
        const shot = { type: "jpeg", quality: 78, animations: "disabled", caret: "hide", mask, maskColor: MASK_COLOR, style: HIDE_TEXT, timeout: 30_000 } as const;
        await page.screenshot({ ...shot, path: path.join(this.dir, `${base}.jpg`) });
        s.shots.push(`${base}.jpg`);
        const { full, seen, wide } = await page.evaluate(() => ({ full: document.documentElement.scrollHeight, seen: innerHeight, wide: document.documentElement.clientWidth }));
        if (full > seen * 1.15) {
          await page.screenshot({ ...shot, path: path.join(this.dir, `${base}-ves.jpg`), fullPage: true, ...(full > 7000 ? { clip: { x: 0, y: 0, width: wide, height: 7000 } } : {}) });
          s.shots.push(`${base}-ves.jpg`);
        }
        s.remarks.push(...(await page.evaluate(remarks)).map((r) => this.clean(r)));
        return;
      } catch (e) {
        s.shots = [];
        if (go === 2) s.remarks.push(`снимок не вышел: ${this.clean(e instanceof Error ? e.message : String(e)).split("\n")[0]}`);
      }
    }
  }

  /** Что закрыть: известные места и любой видимый текст или поле, где стоит секрет. */
  private async masks(page: Page) {
    const arg = { rules: SCREEN_SECRETS, known: [...this.known] };
    for (const f of page.frames())
      await f
        .evaluate(({ rules, known }) => {
          const res = rules.map((r) => new RegExp(r, "i"));
          const bad = (t: string) => known.some((k) => t.includes(k)) || res.some((r) => r.test(t));
          for (const el of document.querySelectorAll("[data-osm-mask]")) el.removeAttribute("data-osm-mask");
          const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
          for (let n = walk.nextNode(); n; n = walk.nextNode()) if (bad(n.nodeValue ?? "")) n.parentElement?.setAttribute("data-osm-mask", "");
          for (const el of document.querySelectorAll<HTMLInputElement>("input, textarea")) if (bad(el.value ?? "")) el.setAttribute("data-osm-mask", "");
        }, arg)
        .catch(() => undefined);
    const css = HIDDEN.join(", ");
    return page.frames().map((f) => f.locator(css));
  }
}

/** Замечания к вёрстке — подсказка глазам, шаг не роняют. Правила те же, что в e2e: без прокрутки вбок, кнопки не ниже 48 px. */
function remarks(): string[] {
  const out: string[] = [];
  const w = document.documentElement.clientWidth;
  const name = (el: Element) => {
    const text = (el.getAttribute("aria-label") ?? el.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 40);
    return text ? `«${text}»` : `<${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ""}>`;
  };
  const shown = (el: Element) => {
    const r = el.getBoundingClientRect();
    const c = getComputedStyle(el);
    return r.width > 1 && r.height > 1 && c.visibility !== "hidden" && c.opacity !== "0";
  };
  const over = document.documentElement.scrollWidth - w;
  if (over > 1) {
    const wide = [...document.querySelectorAll("body *")]
      .filter((el) => el.getBoundingClientRect().right > w + 1 && ![...el.children].some((c) => c.getBoundingClientRect().right > w + 1))
      .slice(0, 3)
      .map(name);
    out.push(`прокрутка вбок на ${over} px: ${wide.join(", ")}`);
  }
  const small = [...document.querySelectorAll<HTMLElement>("button, summary, [role=button], a[class*='button'], main a[class*='min-h']")].filter((el) => shown(el) && el.getBoundingClientRect().height < 47.5);
  if (small.length) out.push(`кнопки ниже 48 px (${small.length}): ${small.slice(0, 5).map((el) => `${name(el)} ${Math.round(el.getBoundingClientRect().height)}`).join(", ")}`);
  // текст прямо в элементе; многоточие ставят нарочно, у полей и списков прокрутка своя
  const cut = [...document.querySelectorAll<HTMLElement>("body *")].filter((el) => {
    if (![...el.childNodes].some((n) => n.nodeType === 3 && n.nodeValue?.trim()) || !shown(el)) return false;
    const c = getComputedStyle(el);
    return ["hidden", "clip"].includes(c.overflowX) && c.textOverflow !== "ellipsis" && el.clientWidth > 2 && el.scrollWidth > el.clientWidth + 2;
  });
  if (cut.length) out.push(`обрезан текст (${cut.length}): ${cut.slice(0, 3).map(name).join(", ")}`);
  return out;
}
