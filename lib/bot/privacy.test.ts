// P1a — тест-сторож приватности (P1b: + /today /funnel /unit /week, блок «Продукт» сводки и недельный отчёт). Фикстура семьи с именем, токеном, телефоном и текстом истории лежит в фейковой базе
// (она отдаёт ровно запрошенные колонки, как PostgREST), её id и токен — в событиях Actions и ошибках. Дальше бот проходит
// все выходы: сводку (с bot_v2 и без), все команды, все кнопки меню, все уведомления и заход тревог. Ни в одном
// сообщении не должно быть имени, токена, текста истории, телефона и id семьи.
import { beforeEach, describe, expect, it } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { BotConfig } from "./config";
import { K_MIN } from "./config";
import type { GhPull, GhIssue } from "./tasks";
import type { Checks, GhRun, GithubApi } from "./github";
import { createBot } from "./handler";
import { MENU_V2 } from "./keyboards";
import { EVENTS } from "./notify";
import { createOps } from "./ops";
import { BUDGET_WAIT } from "@/lib/pipeline/wait-mark";
import { familyLabel, kCount, pseudo, scrub } from "./privacy";
import { MemoryBotStore } from "./store";
import type { SendOptions, TelegramApi, TgUpdate } from "./telegram";
import { PRODUCT_COMMANDS } from "./v2";

const FAMILY_ID = "3f2b8c1e-9d4a-4e6b-8a1f-7c5d2e9b0a11";
const TOKEN = "9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08";
const NAME = "Семья Пак Мён Сук";
const STORY = "Бабушка родилась в Уштобе в 1938 году и всю жизнь растила рис";
const PHONE = "+7 701 234 56 78";
const SECRETS = [FAMILY_ID, TOKEN, NAME, "Пак Мён Сук", STORY, "Уштобе", PHONE, "+77012345678"];

const NOW = new Date("2026-12-07T05:00:00Z"); // 10:00 Алматы
const ago = (min: number) => new Date(NOW.getTime() - min * 60_000).toISOString();

/** Таблицы — со всеми чувствительными колонками, как в настоящей базе. */
function tables(): Record<string, Record<string, unknown>[]> {
  const fam = (i: number, src: string, demo = false) => ({
    id: i === 0 ? FAMILY_ID : `00000000-0000-4000-8000-00000000000${i}`,
    name: i === 0 ? NAME : `${NAME} ${i}`,
    access_token: i === 0 ? TOKEN : `${TOKEN.slice(0, 60)}000${i}`,
    phone: PHONE,
    source: src,
    is_demo: demo,
    labs: [],
    created_at: ago(60 * (i + 1)),
  });
  return {
    families: [fam(0, "family"), fam(1, "family"), fam(2, "family"), fam(3, "kiosk"), fam(4, "family", true)],
    stories: [
      { id: "s1", family_id: FAMILY_ID, status: "editing", transcript: STORY, text: STORY, error: `AiUnavailable: ${NAME}`, updated_at: ago(40) },
      { id: "s3", family_id: FAMILY_ID, status: "editing", transcript: STORY, text: STORY, error: BUDGET_WAIT, updated_at: ago(90) },
      { id: "s2", family_id: FAMILY_ID, status: "failed", transcript: STORY, text: STORY, error: `boom ${TOKEN}`, updated_at: ago(10) },
    ],
    chapter_refresh: [{ family_id: FAMILY_ID, storyteller_id: FAMILY_ID, block: STORY, first_marked_at: ago(45), reasons: [NAME] }],
    // #913: счётчик закрытий предохранителя очереди пересборки — только число и время; бот читает одну колонку value
    app_settings: [{ key: "chapter_refresh_closed", value: { total: 3, last_at: ago(120) }, updated_at: ago(120) }],
    ai_usage: [
      ...Array.from({ length: 12 }, (_, i) => ({ id: i, step: "edit", provider: "gemini", model: "m", status: i < 6 ? "error" : "ok", cost_usd: 0.2, env: "prod", error: `${NAME} ${TOKEN}`, family_id: FAMILY_ID, created_at: ago(5) })),
      { id: 99, step: "transcribe", provider: "openai", model: "m", status: "ok", cost_usd: 0.5, env: "staging", error: null, family_id: FAMILY_ID, created_at: ago(30) },
    ],
  };
}

/** P1b: ответ bot_product_metrics — только числа; маленькие группы (1, 2) должны выйти «<3». */
const PRODUCT = {
  activity: { new_by_source: { family: 5, kiosk: 2 }, storytellers: 4, stories: 11, voice_min: "37.5", chapters_ready: 6, books_recorded: 1 },
  funnel: { created: 9, consent: 8, first_story: 6, roots: 4, paywall: 3, paid: 2, recorded: 1, pdf: 0 },
  cohort: { n: 9, roots7: 4, roots14: 4, rec7: 1, rec14: 1, open7: 3, open14: 9 },
  stuck: { no_story: 2, roots_idle: 3 },
  quality: {
    skips: { roots: { skipped: 3, answered: 9 }, hardship: { skipped: 4, answered: 2 } },
    repeats: 2,
    fact_rejected: 5,
    story_sec: { n: 10, from_events: 6, p50: "95", p90: "260" },
    chapter_sec: { n: 4, p50: 420, p90: 1300 },
    failed: { failed: 1, total: 12 },
  },
  uploads: { iphone: { n: 8, empty: 1, short: 2 }, android: { n: 3, empty: 0, short: 0 } },
  centers: { kiosk: { new: 2, archive: 1, sessions: 5 } },
  paywall_conv: { d7: { roots: 4, paid: 2 }, d30: { roots: 7, paid: 3 } },
};

type Row = Record<string, unknown>;
type Filter = (r: Row) => boolean;

/** Мини-PostgREST: from().select(колонки).eq/in/gte/gt/lt/order/range/limit; отдаёт только выбранные колонки. */
class Query implements PromiseLike<{ data: Row[] | null; error: null; count: number | null }> {
  private filters: Filter[] = [];
  private cols: string[] = [];
  private head = false;
  private wantCount = false;
  private from = 0;
  private to = Infinity;
  private sortKey: string | null = null;
  private asc = true;
  constructor(private rows: Row[]) {}
  select(cols: string, opts?: { count?: string; head?: boolean }) {
    if (cols.includes("*")) throw new Error("select(*) в боте запрещён (P1a)");
    this.cols = cols.split(",").map((c) => c.trim());
    this.head = Boolean(opts?.head);
    this.wantCount = Boolean(opts?.count);
    return this;
  }
  eq(c: string, v: unknown) {
    this.filters.push((r) => r[c] === v);
    return this;
  }
  in(c: string, v: unknown[]) {
    this.filters.push((r) => v.includes(r[c]));
    return this;
  }
  /** #1925: «отметки нет или она не из списка» (#1715: ожиданий два) — единственный вид условия «или» в боте */
  or(expr: string) {
    const m = /^(\w+)\.is\.null,\1\.not\.in\.\(([\w,-]+)\)$/.exec(expr);
    if (!m) throw new Error(`неизвестное условие or: ${expr}`);
    const marks = m[2]!.split(",");
    this.filters.push((r) => r[m[1]!] == null || !marks.includes(String(r[m[1]!])));
    return this;
  }
  gte(c: string, v: string | number) {
    this.filters.push((r) => (r[c] as string | number) >= v);
    return this;
  }
  gt(c: string, v: string | number) {
    this.filters.push((r) => (r[c] as string | number) > v);
    return this;
  }
  lt(c: string, v: string | number) {
    this.filters.push((r) => (r[c] as string | number) < v);
    return this;
  }
  order(c: string, o?: { ascending?: boolean }) {
    this.sortKey = c;
    this.asc = o?.ascending ?? true;
    return this;
  }
  range(a: number, b: number) {
    this.from = a;
    this.to = b;
    return this;
  }
  limit(n: number) {
    this.to = this.from + n - 1;
    return this;
  }
  then<A, B>(ok?: ((v: { data: Row[] | null; error: null; count: number | null }) => A | PromiseLike<A>) | null, bad?: ((e: unknown) => B | PromiseLike<B>) | null) {
    let all = this.rows.filter((r) => this.filters.every((f) => f(r)));
    if (this.sortKey) {
      const k = this.sortKey;
      all = [...all].sort((x, y) => (String(x[k]) < String(y[k]) ? -1 : 1) * (this.asc ? 1 : -1));
    }
    const page = all.slice(this.from, this.to + 1).map((r) => Object.fromEntries(this.cols.map((c) => [c, r[c]])));
    return Promise.resolve({ data: this.head ? null : page, error: null, count: this.wantCount ? all.length : null }).then(ok, bad);
  }
}

function fakeDb(): SupabaseClient {
  const t = tables();
  return {
    from: (name: string) => new Query(t[name] ?? []),
    rpc: async (fn: string) => {
      if (fn === "bot_digest_stats")
        return {
          data: {
            ai: { prod: { yesterday: 1.2, today: 0.4, month: 9 }, staging: { yesterday: 0.1, today: 0, month: 0.5 } },
            budget: { day: 2, month: 20 },
            stuck: { count: 1, oldest_min: 40 },
            new_families: 4,
            cron: { scheduled: true, schedule: "0 4 * * *", last_run: { at: ago(600), status: "failed" } },
          },
          error: null,
        };
      if (fn === "bot_limits") return { data: { db_bytes: 450 * 1024 * 1024, storage_bytes: 850 * 1024 * 1024 }, error: null };
      // P1b: агрегаты метрик — как отдаёт SQL (numeric строкой), с маленькими группами для порога k
      if (fn === "bot_product_metrics") return { data: PRODUCT, error: null };
      if (fn === "bot_unit_costs") return { data: [0.31, 0.42, "0.55", 0.9].map((usd, i) => ({ at: ago(60 * 24 * i + 30), usd })), error: null };
      return { data: null, error: { code: "PGRST202", message: "Could not find the function" } };
    },
  } as unknown as SupabaseClient;
}

const GROUP = -1001234567890;
const cfg: BotConfig = {
  telegramToken: "123:SECRET",
  chatId: String(GROUP),
  githubToken: "ghp_x",
  repo: "prokodan/kniga-semyi",
  prodUrl: "https://kniga.example",
  vercelUrl: "https://vercel.com/prokodan/kniga-semyi",
  pseudoSalt: "test-salt",
  limits: { dbBytes: 500 * 1024 * 1024, storageBytes: 1024 * 1024 * 1024 },
  vercelEnv: "production",
  runnerOfflineMin: 20,
  oracleUrl: "https://cloud.oracle.com/compute/instances",
};

class Tg implements TelegramApi {
  out: { html: string; opts?: SendOptions }[] = [];
  async send(_c: number | string, html: string, opts?: SendOptions) {
    this.out.push({ html, opts });
  }
  async edit(_c: number | string, _m: number, html: string, opts?: SendOptions) {
    this.out.push({ html, opts });
  }
  async answer() {}
}

/** GitHub с утечками в свободном тексте: токен-ссылка и id семьи в заголовках и в ошибке. */
class Gh implements GithubApi {
  canWrite = true;
  repo = cfg.repo;
  async listIssues(): Promise<GhIssue[]> {
    return [{ number: 5, title: `[Z6] починить /f/${TOKEN}`, body: null, state: "open", html_url: "https://github.com/x/issues/5", labels: [{ name: "owner:human" }], assignees: [], milestone: null }];
  }
  async listPulls(): Promise<GhPull[]> {
    return [{ number: 901, title: `[P1a] семья ${NAME} ${FAMILY_ID}`, body: STORY, state: "open", html_url: "https://github.com/x/pull/901", user: null, merged_at: null, created_at: ago(180), head: { sha: "abc123" } }];
  }
  async listRunners() {
    return [];
  }
  async getVariable() {
    return null;
  }
  async setVariable() {}
  async listQueuedJobs() {
    return [];
  }
  async cancelRun() {}
  async runStatus() {
    return null;
  }
  async rerunFailedJobs() {}
  async findMilestone() {
    return null;
  }
  async dispatch() {}
  async listMainRuns(): Promise<GhRun[]> {
    return [{ id: 1, name: "ci", event: "push", status: "completed", conclusion: "failure", html_url: "https://github.com/x/actions/runs/1", created_at: ago(30) }];
  }
  async latestPreview() {
    return null;
  }
  async checksFor(): Promise<Checks> {
    return { success: 2, failure: 1, pending: 1, failed: ["e2e"] };
  }
  async mainHead() {
    return { sha: "abcdef1234567", at: ago(60) };
  }
}

let tg: Tg, store: MemoryBotStore;

function makeBot(v2: boolean, over: Partial<{ gh: GithubApi }> = {}) {
  return createBot({
    cfg,
    tg,
    gh: over.gh ?? new Gh(),
    store,
    now: () => NOW,
    ops: createOps(fakeDb()),
    v2: () => v2,
    flags: () => ({ on: ["bot_v2"], source: "FLAGS_ON", env: "production" }),
    fetchHealth: async () => ({ ok: false, http: 500, json: { status: "error", db: "error", db_error: `${NAME} ${TOKEN}` } }),
    fetchUrlHealth: async () => null,
    // Т16: воронка теста АКНЦ — только числа, с группами 1–2 (должны выйти «<3»)
    akcc: {
      enabled: () => true,
      funnel: async () => ({
        books: { total: 7, today: 2 },
        consent: 6,
        firstRecord: 2,
        roots: 1,
        chapters: 4,
        voice: { answers: 2, minutes: 9.5 },
        feedbackDay: { book: 1, record: 0, cabinet: 5 },
        stuck: { noFirstRecord: 2, processing: 1 },
      }),
    },
  });
}

const cmd = (text: string, chat = GROUP, type: "private" | "supergroup" = "supergroup"): TgUpdate => ({
  update_id: 1,
  message: { message_id: 1, chat: { id: chat, type }, from: { id: 1, first_name: "Данил" }, text },
});
const press = (data: string, chat = GROUP, type: "private" | "supergroup" = "supergroup"): TgUpdate => ({
  update_id: 2,
  callback_query: { id: "cb", from: { id: 1 }, data, message: { message_id: 5, chat: { id: chat, type } } },
});

function assertClean(texts: string[]) {
  const all = texts.join("\n---\n");
  for (const s of SECRETS) { const hit = texts.find((t) => t.includes(s)); expect(hit ? `${s.slice(0, 12)} @ ${hit.slice(0, 1500)}` : null).toBeNull(); }
  expect(all).not.toMatch(/\/(f|record)\/[A-Za-z0-9]{6,}/);
}

/** HTML Telegram: кроме разрешённых тегов — ни одного «<» (иначе Telegram отвергнет сообщение, например «<3»). */
function assertTelegramHtml(texts: string[]) {
  for (const t of texts) expect(t.replace(/<\/?(b|i|code|pre)>|<a href="[^"<>]*">|<\/a>/g, ""), t.slice(0, 200)).not.toContain("<");
}

beforeEach(async () => {
  tg = new Tg();
  store = new MemoryBotStore();
  await store.upsertUser({ tg_id: 1, name: "Данил", github_login: "prokodan", role: "danil" });
});

describe("тест-сторож приватности (P1a)", () => {
  for (const v2 of [false, true]) {
    it(`ни один вывод бота не содержит имени, токена, текста, телефона и id семьи (bot_v2 ${v2 ? "вкл" : "выкл"})`, async () => {
      const b = makeBot(v2);
      // сводка
      await b.handleNotify({ event: "digest" });
      // все команды — в группе и в личке
      const product = [...Object.keys(PRODUCT_COMMANDS), "/funnel day", "/funnel 30", "/unit day", "/unit week", "/unit quarter", "/unit year", "/unit мусор"];
      const commands = ["/start", "/menu", "/help", "/akcc", "/status", "/costs", "/flags", "/work", ...product, "/take 5", "/prompt 5", "/release 5", "/iam prokodan"];
      for (const c of commands) {
        await b.handleUpdate(cmd(c));
        await b.handleUpdate(cmd(c, 1, "private"));
      }
      // все кнопки меню (и подменю)
      const buttons = [...MENU_V2.flat().map((x) => x.callback_data!), "digest:last", "digest:now", "help:danil", "help:vlad", "balance", "pref:alerts", "run:smoke", "run:ai-models"];
      for (const d of buttons) {
        await b.handleUpdate(press(d));
        await b.handleUpdate(press(d, 1, "private"));
      }
      // все уведомления — с токеном, ссылкой семьи, id и телефоном в тексте
      for (const ev of EVENTS) {
        await b.handleNotify({ event: ev, status: "failed", text: `упало у /f/${TOKEN} (${FAMILY_ID}) звонить ${PHONE} токен ${TOKEN}`, url: `https://kniga.example/record/${TOKEN}` });
      }
      // заход тревог и недельный отчёт (P1b)
      await b.alertsTick({ ok: false, http: 503, json: { status: "error", db: "error" } });
      await b.weekly();
      // ошибка внутри обработки — текст ошибки с токеном
      const broken = new Gh();
      broken.listIssues = async () => {
        throw new Error(`select failed for ${FAMILY_ID} token=${TOKEN}`);
      };
      await makeBot(v2, { gh: broken }).handleUpdate(press("progress"));

      expect(tg.out.length).toBeGreaterThan(20);
      assertClean(tg.out.map((o) => o.html + JSON.stringify(o.opts?.keyboard ?? [])));
      assertTelegramHtml(tg.out.map((o) => o.html));
      // Т16: /akcc — в обоих режимах; группы 1–2 («<3»), минуты голоса при 2 ответах скрыты; в сводке — строка воронки (v2)
      const akcc = tg.out.map((o) => o.html).filter((h) => h.includes("Тест семей АКНЦ"));
      expect(akcc.length).toBeGreaterThan(0);
      expect(akcc[0]).toContain("Книг по ссылке центра: <b>7</b> · за сутки <b>&lt;3</b>");
      expect(akcc[0]).toContain("минут: <b>—</b>");
      expect(akcc[0]).not.toContain("9,5");
      if (v2) {
        const all = tg.out.map((o) => o.html).join("\n");
        expect(all).toContain("🧭 Тест АКНЦ: книг <b>7</b>");
        expect(all).toContain("Статус сервиса");
        expect(all).toContain("Тревога");
        expect(all).toContain("📈 Продукт · вчера");
        expect(all).toContain("Неделя");
        expect(all).toContain("Себестоимость записанной книги");
        // порог k: группы 1 и 2 — «<3» (в HTML «&lt;3»), не числом
        expect(all).toContain("Новые семьи: <b>7</b>\n"); // киоск = 2 → без разбивки (иначе 7 − 5 = 2)
        expect(all).not.toContain("семья 5");
        expect(all).toMatch(/Книга записана\s+&lt;3/);
        expect(all).not.toMatch(/Оплачено\s+2\b/);
      }
    });
  }

  it("ops не выбирает чувствительные колонки (фейковая база запрещает select(*))", async () => {
    const ops = createOps(fakeDb());
    const json = JSON.stringify([
      await ops.demoCount!(),
      await ops.newFamilies!(ago(24 * 60)),
      await ops.queue!(NOW),
      await ops.aiHour!(NOW),
      await ops.costRows!(ago(30 * 24 * 60)),
      await ops.limits!(),
      await ops.product!({ from: new Date(ago(7 * 24 * 60)), to: NOW }, NOW),
      await ops.unitBooks!({ from: new Date(ago(30 * 24 * 60)), to: NOW }, NOW),
    ]);
    for (const s of SECRETS) expect(json).not.toContain(s);
  });
});

describe("псевдоним, порог k, scrub", () => {
  it("pseudo: стабилен при той же соли, разный при разной; без соли — отказ (null)", () => {
    const a = pseudo(FAMILY_ID, "s1");
    expect(a).toMatch(/^fam-[a-z2-9]{6}$/);
    expect(pseudo(FAMILY_ID.toUpperCase(), "s1")).toBe(a);
    expect(pseudo(FAMILY_ID, "s2")).not.toBe(a);
    expect(pseudo(FAMILY_ID, undefined)).toBeNull();
    expect(familyLabel(FAMILY_ID, undefined)).not.toContain(FAMILY_ID);
    expect(a).not.toContain(FAMILY_ID.slice(0, 6));
  });

  it("kCount: меньше K_MIN — «<3», 0 — 0", () => {
    expect(K_MIN).toBe(3);
    expect(kCount(0)).toBe("0");
    expect(kCount(1)).toBe("<3");
    expect(kCount(2)).toBe("<3");
    expect(kCount(3)).toBe("3");
  });

  it("scrub: токены, ссылки семьи, id, почта, телефоны; ссылки GitHub, SHA и даты — не трогает", () => {
    const out = scrub(`/f/${TOKEN} /record/${TOKEN}/q ${FAMILY_ID} mail a.b@c.kz ${PHONE} 8(701)2345678 ghp_abcdefghijklmnop1234 ${TOKEN}`, "s");
    for (const s of [TOKEN, FAMILY_ID, "a.b@c.kz", PHONE, "8(701)2345678", "ghp_abcdefghijklmnop1234"]) expect(out).not.toContain(s);
    expect(out).toContain(pseudo(FAMILY_ID, "s")!);
    expect(scrub(`${FAMILY_ID}`)).toBe("•••");
    const keep = "PR #901 https://github.com/prokodan/kniga-semyi/actions/runs/12345678901 commit 0123456789abcdef0123456789abcdef01234567 2026-12-07 09:00 latency 312 мс";
    expect(scrub(keep)).toBe(keep);
  });
});
