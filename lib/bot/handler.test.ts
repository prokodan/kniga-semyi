import type { RegionHealthRow } from "./alerts";
import { beforeEach, describe, expect, it } from "vitest";
import { normalizeMetrics, type ProductMetrics } from "@/lib/analytics/metrics";
import type { BotConfig } from "./config";
import type { DigestStats } from "./digest";
import { aiLine, buildDigest, greeting, redChecks } from "./digest";
import { type Checks, type GhRun, type GhRunner, type GithubApi, type Preview } from "./github";
import { createBot } from "./handler";
import { HEALTH, MENU, MENU_V2 } from "./keyboards";
import { DEFAULT_PREFS, decide, isQuietTime } from "./notify";
import type { Ops } from "./ops";
import { MemoryBotStore } from "./store";
import { buildOverview, type GhIssue, type GhPull } from "./tasks";
import type { SendOptions, TelegramApi, TgUpdate } from "./telegram";

const GROUP = -1001234567890;

const cfg: BotConfig = {
  telegramToken: "123:SECRET-TOKEN",
  chatId: String(GROUP),
  webhookSecret: "wh",
  notifySecret: "ns",
  githubToken: "ghp_test",
  repo: "prokodan/kniga-semyi",
  prodUrl: "https://kniga.example",
  vercelUrl: "https://vercel.com/prokodan/kniga-semyi",
  limits: { dbBytes: 500 * 1024 * 1024, storageBytes: 1024 * 1024 * 1024 },
  vercelEnv: "production",
  runnerOfflineMin: 20,
  oracleUrl: "https://cloud.oracle.com/compute/instances",
};

const DEMO_TOKEN = "demo-token-secret-123";

type Sent = { chatId: number | string; html: string; opts?: SendOptions };

class FakeTg implements TelegramApi {
  sent: Sent[] = [];
  answers: string[] = [];
  async send(chatId: number | string, html: string, opts?: SendOptions) {
    this.sent.push({ chatId, html, opts });
  }
  async edit(chatId: number | string, _id: number, html: string, opts?: SendOptions) {
    this.sent.push({ chatId, html, opts });
  }
  async answer(id: string) {
    this.answers.push(id);
  }
}

function body(deps: string, zone: string) {
  return `**Зона:** ${zone}\n## Файлы\n\`\`\`\nlib/book/pdf/* — x\n\`\`\`\n## Зависит от\n${deps}\n`;
}
const ISSUES: GhIssue[] = [
  { number: 9, title: "[I5] Книга PDF", body: body("I2", "Z3"), state: "open", html_url: "u9", labels: [{ name: "owner:claude" }], assignees: [], milestone: { number: 1, title: "MLP 27.11" } },
  { number: 12, title: "[I7] Демо-оплата", body: body("W0", "Z4") + "## Для промпта\nЦены — только из PRICES_KZT.\n", state: "open", html_url: "u12", labels: [{ name: "owner:codex" }], assignees: [], milestone: { number: 1, title: "MLP 27.11" } },
  { number: 20, title: "[Z6] Носителю: вычитать корейский", body: body("—", "Z6"), state: "open", html_url: "u20", labels: [{ name: "owner:human" }, { name: "zone:Z6" }], assignees: [], milestone: null },
  { number: 11, title: "[I6] Черновик", body: body("I5", "Z3"), state: "open", html_url: "u11", labels: [], assignees: [], milestone: { number: 1, title: "MLP 27.11" } },
  { number: 3, title: "[I2] Конвейер", body: body("—", "Z2"), state: "closed", html_url: "u3", labels: [], assignees: [], milestone: { number: 1, title: "MLP 27.11" } },
];

class FakeGh implements GithubApi {
  repo = cfg.repo;
  issues = structuredClone(ISSUES);
  calls: string[] = [];
  runs: GhRun[] = [];
  preview: Preview | null = null;
  pulls: GhPull[] = [];
  checks: Checks | null = { success: 4, failure: 0, pending: 0, failed: [] };
  constructor(public canWrite = true) {}
  async checksFor() {
    return this.checks;
  }
  runners: GhRunner[] = [];
  variables: Record<string, string> = {};
  async listRunners() {
    return this.runners;
  }
  async getVariable(name: string) {
    return this.variables[name] ?? null;
  }
  async setVariable(name: string, value: string) {
    this.variables[name] = value;
  }
  async listQueuedJobs() {
    return [];
  }
  async cancelRun() {}
  async runStatus() {
    return null;
  }
  async rerunFailedJobs() {}
  async mainHead() {
    return { sha: "abcdef1234567890", at: "2026-12-07T05:00:00Z" };
  }
  async listMainRuns() {
    return this.runs;
  }
  async latestPreview() {
    return this.preview;
  }
  async listIssues() {
    return this.issues;
  }
  async listPulls(): Promise<GhPull[]> {
    return this.pulls;
  }
  async findMilestone() {
    return null;
  }
  async dispatch(wf: string) {
    this.calls.push(`dispatch ${wf}`);
  }
}

const msg = (chatId: number, fromId: number, text: string, type: "private" | "supergroup" = "supergroup"): TgUpdate => ({
  update_id: 1,
  message: { message_id: 1, chat: { id: chatId, type }, from: { id: fromId, first_name: "Данил" }, text },
});
const press = (chatId: number, fromId: number, data: string): TgUpdate => ({
  update_id: 2,
  callback_query: { id: "cb", from: { id: fromId, first_name: "Влад" }, data, message: { message_id: 5, chat: { id: chatId, type: "supergroup" } } },
});

let tg: FakeTg, gh: FakeGh, store: MemoryBotStore;
const NOON = new Date("2026-11-23T07:00:00Z"); // 12:00 Алматы

const STATS: DigestStats = {
  ai: { prod: { yesterday: 0.25, today: 0.1, month: 1.75 } },
  budget: { day: 2, month: 10 },
  stuck: { count: 0, oldest_min: null },
  new_families: 0,
};
let stats: DigestStats | null = STATS;
let regionsHealth: RegionHealthRow[] = [];
let previewEnv: string | null = null;

let ops: Ops;
let v2on = false;

function bot(over: Partial<{ gh: GithubApi; now: Date; cfg: BotConfig }> = {}) {
  return createBot({
    cfg: over.cfg ?? cfg,
    tg,
    gh: over.gh ?? gh,
    store,
    now: () => over.now ?? NOON,
    ops,
    v2: () => v2on,
    flags: () => ({ on: ["bot_v2", "kiosk_v2", "lang_kk"], source: "FLAGS_ON", env: "production" }),
    fetchHealth: async () => ({ ok: true, http: 200, json: { status: "ok", db: "ok", ai_mode: "auto", commit: "abcdef1" } }),
    fetchRegionsHealth: async () => regionsHealth,
    fetchUrlHealth: async () => ({ ok: true, http: 200, json: previewEnv ? { status: "ok", env: previewEnv } : { status: "ok" } }),
  });
}

beforeEach(async () => {
  tg = new FakeTg();
  gh = new FakeGh();
  store = new MemoryBotStore();
  stats = STATS;
  previewEnv = null;
  v2on = false;
  ops = { stats: async () => stats, demoCount: async () => 2 };
  await store.upsertUser({ tg_id: 1, name: "Данил", github_login: "prokodan", role: "danil" });
  await store.upsertUser({ tg_id: 2, name: "Влад", github_login: "vlad-gh", role: "vlad" });
});

describe("доступ", () => {
  it("отвечает в группе и в личке участника", async () => {
    await bot().handleUpdate(msg(GROUP, 1, "/menu@kniga_bot"));
    await bot().handleUpdate(msg(2, 2, "/menu", "private"));
    expect(tg.sent).toHaveLength(2);
  });

  it("чужим — молчит: другая группа и личка незнакомца", async () => {
    await bot().handleUpdate(msg(-100999, 1, "/menu"));
    await bot().handleUpdate(msg(777, 777, "/menu", "private"));
    await bot().handleUpdate(press(-100999, 1, "queue"));
    expect(tg.sent).toHaveLength(0);
    expect(tg.answers).toHaveLength(0);
  });

  it("первый вход в группе: спрашивает «Данил или Влад?», потом логин", async () => {
    await bot().handleUpdate(msg(GROUP, 55, "/menu"));
    expect(tg.sent[0]!.html).toContain("Данил или Влад");
    await bot().handleUpdate(press(GROUP, 55, "role:vlad"));
    expect((await store.getUser(55))?.role).toBe("vlad");
    await bot().handleUpdate(msg(GROUP, 55, "/iam vlad-real"));
    expect((await store.getUser(55))?.github_login).toBe("vlad-real");
  });
});

describe("уведомления", () => {
  it("выключенное уведомление не приходит", async () => {
    await bot().handleUpdate(press(GROUP, 1, "pref:ci_failed"));
    expect((await store.getPrefs(cfg.chatId!)).ci_failed).toBe(false);
    const r = await bot().handleNotify({ event: "ci_failed", text: "🔴 CI упал на main" });
    expect(r.delivered).toBe(false);
    expect(tg.sent.filter((s) => s.html.includes("CI упал на main"))).toHaveLength(0);
  });

  it("включённое — приходит в группу, ночью без звука", async () => {
    const night = new Date("2026-11-23T19:00:00Z"); // 00:00 Алматы
    const r = await bot({ now: night }).handleNotify({ event: "pr_opened", text: "👀 PR #30 <script>", url: "https://github.com/x/pull/30" });
    expect(r).toEqual({ delivered: true, silent: true });
    expect(tg.sent[0]!.chatId).toBe(cfg.chatId);
    expect(tg.sent[0]!.html).toContain("&lt;script&gt;");
    expect(tg.sent[0]!.opts?.silent).toBe(true);
  });

  it("сводка собирается ботом: приветствие по времени Алматы, дела людей, расход ИИ", async () => {
    const r = await bot({ now: new Date("2026-11-27T04:00:00Z") }).handleNotify({ event: "digest" });
    expect(r.delivered).toBe(true);
    const html = tg.sent[0]!.html;
    expect(html).toContain("Доброе утро");
    expect(html).not.toContain("🎯"); // вехи прошли — отсчёта нет (P1a)
    expect(html).toContain("Дела людей (1)");
    expect(html).toContain("ИИ: вчера $0.25 · месяц $1.75 из $10 (18%)");
    expect(html).not.toContain(DEMO_TOKEN);
  });

  it("опоздавшая сводка не говорит «доброе утро» вечером", async () => {
    await bot({ now: new Date("2026-11-27T13:38:00Z") }).handleNotify({ event: "digest" }); // 18:38 Алматы
    expect(tg.sent[0]!.html).toContain("Добрый вечер");
    expect(tg.sent[0]!.html).not.toContain("Доброе утро");
  });

  it("тихие часы 23:00–08:00 Алматы", () => {
    expect(isQuietTime(new Date("2026-11-23T18:00:00Z"))).toBe(true); // 23:00
    expect(isQuietTime(new Date("2026-11-23T02:59:00Z"))).toBe(true); // 07:59
    expect(isQuietTime(new Date("2026-11-23T04:00:00Z"))).toBe(false); // 09:00 — сводка
    expect(decide("digest", { ...DEFAULT_PREFS, digest: false }, NOON)).toMatchObject({ deliver: false });
  });
});

describe("секреты", () => {
  it("токены не попадают в сообщения даже при ошибке", async () => {
    const broken = new FakeGh();
    broken.listIssues = async () => {
      throw new Error("GitHub 500: boom");
    };
    await bot({ gh: broken }).handleUpdate(press(GROUP, 1, "progress"));
    const all = tg.sent.map((s) => s.html).join("\n");
    expect(all).toContain("Не получилось");
    expect(all).not.toContain(cfg.telegramToken!);
    expect(all).not.toContain(cfg.githubToken!);
  });
});

describe("ссылки (#212 → P1a)", () => {
  it("в группе — без токенов и ссылок семей; демо — числом и ссылкой на админку", async () => {
    await bot().handleUpdate(press(GROUP, 1, "links"));
    const html = tg.sent.at(-1)!.html;
    expect(html).not.toContain(DEMO_TOKEN);
    expect(html).not.toMatch(/\/f\//);
    expect(html).toContain("Демо-семьи: 2");
    for (const g of ["Продукт", "Админки", "Разработка", "Сервисы", "v2 / превью"]) expect(html).toContain(`<b>${g}</b>`);
    expect(html).toContain("https://kniga.example/admin/families");
    expect(html).toContain("https://vercel.com/prokodan/kniga-semyi/settings/environment-variables");
  });

  it("в личке Данила — тоже без ссылок с токеном (canSeeTokens убран)", async () => {
    await bot().handleUpdate({ ...press(1, 1, "links"), callback_query: { id: "cb", from: { id: 1 }, data: "links", message: { message_id: 5, chat: { id: 1, type: "private" } } } });
    const html = tg.sent.at(-1)!.html;
    expect(html).not.toContain(DEMO_TOKEN);
    expect(html).not.toMatch(/\/(f|record|book|extras)\/[A-Za-z0-9]/);
  });

  it("превью показывается, только когда его /api/health знает env (#211 слит)", async () => {
    gh.preview = { url: "https://kniga-semyi-git-x.vercel.app", ref: "z6/x", sha: "abcdef123", created_at: "2026-11-27T00:00:00Z" };
    await bot().handleUpdate(press(GROUP, 1, "links"));
    expect(tg.sent.at(-1)!.html).not.toContain("kniga-semyi-git-x");
    previewEnv = "preview";
    await bot().handleUpdate(press(GROUP, 1, "links"));
    expect(tg.sent.at(-1)!.html).toContain("https://kniga-semyi-git-x.vercel.app/api/health");
  });
});

describe("сводка: части (#212)", () => {
  const run = (name: string, conclusion: string, at: string): GhRun => ({
    id: 1, name, event: "push", status: "completed", conclusion, html_url: `https://gh/${name}`, created_at: at,
  });

  it("приветствие по часам Алматы", () => {
    expect(greeting(new Date("2026-11-27T04:00:00Z"))).toContain("утро"); // 09:00
    expect(greeting(new Date("2026-11-27T08:00:00Z"))).toContain("день"); // 13:00
    expect(greeting(new Date("2026-11-27T13:38:00Z"))).toContain("вечер"); // 18:38
    expect(greeting(new Date("2026-11-27T19:00:00Z"))).toContain("ночи"); // 00:00
  });

  it("красные — только если последний запуск workflow всё ещё красный", () => {
    const r = redChecks([
      run("ci", "failure", "2026-11-27T01:00:00Z"),
      run("ci", "success", "2026-11-27T02:00:00Z"),
      run("smoke", "failure", "2026-11-27T03:00:00Z"),
      run("e2e", "cancelled", "2026-11-27T03:00:00Z"),
    ]);
    expect(r.red.map((x) => x.name)).toEqual(["smoke"]);
    expect(r.fixed).toEqual(["ci"]);
  });

  it("расход ИИ: прод + staging (#211); #218 — бюджет прода только против расхода прода", () => {
    const line = aiLine({ ...STATS, ai: { staging: { yesterday: 0.05, today: 0, month: 0.5 }, prod: { yesterday: 0.25, today: 0, month: 8 } } });
    expect(line).toBe("🟠 ИИ: вчера $0.30 (prod $0.25 + staging $0.05) · месяц $8.50 (prod $8.00 + staging $0.50) · прод 80% из $10");
    const calm = aiLine({ ...STATS, ai: { staging: { yesterday: 0, today: 0, month: 5 }, prod: { yesterday: 0, today: 0, month: 3 } } });
    expect(calm.startsWith("🤖")).toBe(true);
  });

  it("#263: база staging настроена — прод и staging отдельными строками, у каждой свой бюджет", () => {
    const prodDb: DigestStats = { ...STATS, ai: { staging: { yesterday: 0.05, today: 0, month: 0.5 }, prod: { yesterday: 0.25, today: 0, month: 8 } } };
    const stagingDb: DigestStats = { ...STATS, ai: { staging: { yesterday: 0.1, today: 0, month: 4.2 } }, budget: { day: 1, month: 5 } };
    expect(aiLine(prodDb, stagingDb)).toBe("🟠 ИИ прод: вчера $0.25 · месяц $8.00 из $10 (80%)\n🟠 ИИ staging: вчера $0.10 · месяц $4.20 из $5.00 (84%)");
    const calm = aiLine(prodDb, { ...stagingDb, ai: { staging: { yesterday: 0, today: 0, month: 1 } } });
    expect(calm.split("\n")[1]).toBe("🧪 ИИ staging: вчера $0.00 · месяц $1.00 из $5.00 (20%)");
    // без бюджета staging — без процента
    expect(aiLine(prodDb, { ...stagingDb, budget: null }).split("\n")[1]).toBe("🧪 ИИ staging: вчера $0.10 · месяц $4.20");
    // не ответила — расход из отчёта прода, без бюджета
    expect(aiLine(prodDb, null).split("\n")[1]).toBe("⚪️ ИИ staging: база staging не ответила · по отчёту прода месяц $0.50");
    // не настроена — как раньше, одной строкой
    expect(aiLine(prodDb, undefined)).toBe(aiLine(prodDb));
  });

  it("#263: сводка берёт staging из ops.stagingStats", async () => {
    const empty = buildOverview([], [], NOON);
    const text = buildDigest({ now: NOON, overview: empty, runs: [], stats: STATS, staging: { ...STATS, ai: { staging: { yesterday: 0, today: 0, month: 2 } }, budget: { day: 1, month: 5 } }, repo: cfg.repo, who: (x) => x });
    expect(text).toContain("🤖 ИИ прод: вчера $0.25 · месяц $1.75 из $10 (18%)");
    expect(text).toContain("🧪 ИИ staging: вчера $0.00 · месяц $2.00 из $5.00 (40%)");
  });

  it("пусто — «всё спокойно»; зависшие главы и новые семьи — числом", () => {
    const empty = buildOverview([], [], NOON);
    const calm = buildDigest({ now: NOON, overview: empty, runs: [], stats: STATS, repo: cfg.repo, who: (x) => x });
    expect(calm).toContain("Всё спокойно");
    const busy = buildDigest({
      now: NOON, overview: empty, runs: [], repo: cfg.repo, who: (x) => x,
      stats: { ...STATS, stuck: { count: 2, oldest_min: 40 }, new_families: 3 },
    });
    expect(busy).toContain("Зависли главы > 15 мин: <b>2</b>, самая старая — 40 мин");
    expect(busy).toContain("Новых семей за сутки: <b>3</b>");
    expect(busy).not.toContain("Всё спокойно");
  });

});

describe("пульт: Сводка / Инструкции / Документация", () => {
  it("«Последняя» показывает утреннюю сводку, «Сейчас» собирает заново — в том же сообщении", async () => {
    await bot({ now: new Date("2026-11-29T04:00:00Z") }).handleNotify({ event: "digest" });
    const morning = tg.sent[0]!.html;
    expect((await store.getLastDigest())?.html).toBe(morning);
    tg.sent = [];
    await bot().handleUpdate(press(GROUP, 1, "digest"));
    expect(JSON.stringify(tg.sent[0]!.opts?.keyboard)).toContain("digest:last");
    await bot().handleUpdate(press(GROUP, 1, "digest:last"));
    expect(tg.sent[1]!.html).toContain("Сводка от 29.11, 09:00");
    expect(tg.sent[1]!.html).toContain(morning);
    await bot().handleUpdate(press(GROUP, 1, "digest:now"));
    expect(tg.sent[2]!.html).toContain("Сводка сейчас");
  });

  it("без сохранённой сводки — подсказка нажать «Сейчас»", async () => {
    await bot().handleUpdate(press(GROUP, 1, "digest:last"));
    expect(tg.sent[0]!.html).toContain("Ещё ни одной");
  });

  it("инструкции — за кнопкой «Инструкции», назад ведёт к выбору", async () => {
    await bot().handleUpdate(press(GROUP, 1, "help"));
    expect(JSON.stringify(tg.sent[0]!.opts?.keyboard)).toContain("help:vlad");
    await bot().handleUpdate(press(GROUP, 1, "help:vlad"));
    expect(JSON.stringify(tg.sent[1]!.opts?.keyboard)).toContain('"callback_data":"help"');
  });

  it("документация: инструкция тестирования и документы репозитория", async () => {
    await bot().handleUpdate(press(GROUP, 1, "docs"));
    const html = tg.sent[0]!.html;
    expect(html).toContain("https://claude.ai/artifact/YGfHMf84NpqNVuzjs3mSNW");
    expect(html).toContain("docs/v2/QUALITY_LOOP.md");
    expect(html).toContain("docs/v3/PLAN.md");
  });

  it("в главном меню нет отдельных кнопок инструкций", () => {
    const menu = JSON.stringify(MENU);
    expect(menu).not.toContain("help:danil");
    expect(menu).toContain('"callback_data":"digest"');
    expect(menu).toContain('"callback_data":"docs"');
  });
});

describe("А5-2 (#1120): сводка доступов к данным семей", () => {
  const FAM = "11111111-1111-4111-8111-111111111111";
  const withAccess = (rows: ((since: string) => Promise<{ action: string; family_id: string | null }[] | null>) | undefined, over: { v2?: boolean } = {}) =>
    createBot({ cfg, tg, gh, store, now: () => NOON, ops, v2: () => over.v2 ?? false, accessRows: rows });

  it("без зависимости (staff_v1 выключен) сводка прежняя — блока нет", async () => {
    expect(await withAccess(undefined).digestText()).not.toContain("Доступ к данным семей");
  });

  it("с зависимостью — блок за сутки только числами, перед строкой «Пульт»; запрашивается окно в 24 часа", async () => {
    let since = "";
    const rows = [
      { action: "grant_request", family_id: FAM },
      { action: "grant_open", family_id: FAM },
      { action: "read", family_id: FAM },
      { action: "read", family_id: FAM },
    ];
    for (const v2 of [false, true]) {
      const html = await withAccess(async (s) => ((since = s), rows), { v2 }).digestText();
      expect(html).toContain("🔐 Доступ к данным семей за сутки");
      expect(html).toContain("запросов break-glass 1 · открыто 1 · чтений 2 · семей &lt;3");
      expect(html).not.toContain(FAM);
      expect(Date.parse(NOON.toISOString()) - Date.parse(since)).toBe(86_400_000);
      if (v2) expect(html.indexOf("Доступ к данным семей")).toBeLessThan(html.indexOf("Пульт — /menu"));
    }
  });

  it("журнал не ответил или бросил — сводка уходит без блока", async () => {
    expect(await withAccess(async () => null).digestText()).not.toContain("Доступ к данным семей");
    expect(
      await withAccess(async () => {
        throw new Error("db");
      }).digestText(),
    ).not.toContain("Доступ к данным семей");
  });
});

describe("💰 Баланс ИИ", () => {
  const reply = (chatId: number, fromId: number, text: string, asked: string): TgUpdate => ({
    update_id: 2,
    message: {
      message_id: 7,
      chat: { id: chatId, type: "supergroup" },
      from: { id: fromId, first_name: "Данил" },
      text,
      reply_to_message: { message_id: 6, chat: { id: chatId, type: "supergroup" }, text: asked },
    },
  });

  it("✏️ просит сумму ответом; ответ сохраняется, расход вычитается, сводка показывает остаток", async () => {
    const spent: Record<string, number> = { gemini: 1.25, openai: 0 };
    const b = createBot({ cfg, tg, gh: new FakeGh(), store, now: () => new Date("2026-11-29T11:00:00Z"),
      ops: { stats: async () => null, spendSince: async (p) => spent[p] ?? 0 } });
    await b.handleUpdate(press(GROUP, 1, "balance:set:gemini"));
    const ask = tg.sent.at(-1)!;
    expect(ask.opts?.forceReply).toBeDefined();
    expect(ask.html.startsWith("💰 Баланс Gemini")).toBe(true);
    await b.handleUpdate(reply(GROUP, 1, "8,40", "💰 Баланс Gemini: ответьте на это сообщение суммой"));
    expect((await store.getBalances()).gemini?.usd).toBe(8.4);
    expect(tg.sent.at(-1)!.html).toContain("Gemini: ≈ $7.15");
    const digest = await b.digestText();
    expect(digest).toContain("💰 Баланс ИИ: Gemini ≈ $7.15");
  });

  it("мало денег — 🔴 «пора пополнить»; не сумма — переспрашивает; не указан — строки в сводке нет", async () => {
    const b = createBot({ cfg, tg, gh: new FakeGh(), store,
      ops: { stats: async () => null, spendSince: async () => 4.5 } });
    expect(await b.digestText()).not.toContain("Баланс ИИ");
    await b.handleUpdate(reply(GROUP, 1, "много", "💰 Баланс OpenAI: ответьте"));
    expect(tg.sent.at(-1)!.html).toContain("не похож на сумму");
    expect((await store.getBalances()).openai).toBeUndefined();
    await b.handleUpdate(reply(GROUP, 1, "$5", "💰 Баланс OpenAI: ответьте"));
    expect(tg.sent.at(-1)!.html).toContain("OpenAI: ≈ $0.50 — пора пополнить");
  });
});

describe("P1a: устаревшее убрано (без флага)", () => {
  it("нет кнопки «Подобрать модели» и запуска ai-models; нет очереди и /take /release /prompt", async () => {
    expect(JSON.stringify(HEALTH)).not.toContain("ai-models");
    expect(JSON.stringify(MENU)).not.toContain("queue");
    await bot().handleUpdate(press(GROUP, 1, "run:ai-models"));
    for (const c of ["/take I5", "/release I5", "/prompt I5"]) await bot().handleUpdate(msg(GROUP, 1, c));
    await bot().handleUpdate(press(GROUP, 1, "take:9"));
    expect(gh.calls).toEqual([]);
    expect(tg.sent).toHaveLength(0);
  });

  it("/help — без конкурса и без /take; без bot_v2 — команды сервиса молчат", async () => {
    await bot().handleUpdate(msg(GROUP, 1, "/help"));
    const help = tg.sent.at(-1)!.html;
    expect(help).not.toMatch(/take|полуфинал|финал|питч/i);
    tg.sent = [];
    for (const c of ["/status", "/costs", "/flags", "/work", "/today"]) await bot().handleUpdate(msg(GROUP, 1, c));
    expect(tg.sent).toHaveLength(0);
  });

  it("инструкции — про сервис, без конкурса", async () => {
    await bot().handleUpdate(press(GROUP, 1, "help:danil"));
    await bot().handleUpdate(press(GROUP, 1, "help:vlad"));
    const all = tg.sent.map((s) => s.html).join("\n");
    expect(all).toContain("пульт сервиса");
    expect(all).not.toMatch(/Очередь|«Взять»|полуфинал|питч/);
  });
});

describe("P1a: пульт сервиса (bot_v2)", () => {
  const T = new Date("2026-12-07T05:00:00Z"); // 10:00 Алматы
  const ago = (min: number) => new Date(T.getTime() - min * 60_000).toISOString();

  beforeEach(() => {
    v2on = true;
    ops = {
      stats: async () => ({ ...STATS, cron: { scheduled: true, schedule: "0 4 * * *", last_run: { at: ago(60), status: "succeeded" } } }),
      demoCount: async () => 2,
      newFamilies: async () => ({ family: 4, kiosk: 1 }),
      queue: async () => ({ stuck: { count: 0, oldestMin: null }, failed: 0, refresh: { count: 0, oldestMin: null } }),
      aiHour: async () => ({ calls: 20, failed: 1, costUsd: 0.12 }),
      limits: async () => ({ missing: true }),
      costRows: async () => [
        { step: "edit", cost: 0.5, at: ago(30), env: "prod" },
        { step: "edit", cost: 1, at: ago(3 * 24 * 60), env: "prod" },
        { step: "transcribe", cost: 2, at: ago(5 * 24 * 60), env: "prod" },
        { step: "edit", cost: 9, at: ago(5 * 24 * 60), env: "staging" },
      ],
    };
    gh.pulls = [
      { number: 901, title: "[P1a] Бот: приватность", body: null, state: "open", html_url: "https://github.com/x/pull/901", user: null, merged_at: null, created_at: ago(180), head: { sha: "s1" } },
      { number: 900, title: "Без кода", body: null, state: "open", draft: true, html_url: "https://github.com/x/pull/900", user: null, merged_at: null, created_at: ago(3 * 24 * 60), head: { sha: "s2" } },
      { number: 899, title: "[1B] слит", body: null, state: "closed", html_url: "u", user: null, merged_at: ago(10) },
    ];
  });

  it("меню с кнопками Статус / Расходы / Работа / Флаги", async () => {
    await bot().handleUpdate(msg(GROUP, 1, "/menu"));
    expect(tg.sent[0]!.opts?.keyboard).toEqual(MENU_V2);
  });

  it("/work — статус недоступен (checksFor → null): без ошибки, остальное на месте", async () => {
    gh.checks = null;
    await bot({ now: T }).handleUpdate(msg(GROUP, 1, "/work"));
    const html = tg.sent[0]!.html;
    expect(html).toContain("⚪️ статус недоступен");
    expect(html).toContain("<b>P1a</b>");
  });

  it("/work — код чата, номер, сколько висит, проверки; без заголовков", async () => {
    gh.checks = { success: 2, failure: 1, pending: 1, failed: ["e2e"] };
    await bot({ now: T }).handleUpdate(msg(GROUP, 1, "/work"));
    const html = tg.sent[0]!.html;
    expect(html).toContain("<b>P1a</b> <a href=\"https://github.com/x/pull/901\">#901</a> · 3 ч · 🔴 2/4 · e2e");
    expect(html).toContain("<b>—</b>");
    expect(html).toContain("3 дн · черновик");
    expect(html).not.toContain("#899");
    expect(html).not.toContain("приватность");
  });

  it("/costs — по шагам день / неделя / месяц, $ и ₸; staging отдельно", async () => {
    await bot({ now: T }).handleUpdate(msg(GROUP, 1, "/costs"));
    const html = tg.sent[0]!.html;
    expect(html).toMatch(/edit\s+0\.50\s+1\.50\s+1\.50/);
    expect(html).toMatch(/transcribe\s+—\s+2\.00\s+2\.00/);
    expect(html).toMatch(/итого\s+0\.50\s+3\.50\s+3\.50/);
    expect(html).toContain("месяц 1 680 ₸");
    expect(html).toContain("staging за месяц");
  });

  it("/status — здоровье, версия main, очередь, ИИ за час, лимиты (нужна функция), тревог нет", async () => {
    await store.saveLastDigest({ html: "x", at: ago(60) });
    await bot({ now: T }).handleUpdate(msg(GROUP, 1, "/status"));
    const html = tg.sent[0]!.html;
    expect(html).toContain("main <code>abcdef1</code> · на проде <code>abcdef1</code> ✅");
    expect(html).toContain("ИИ за час: 20 вызовов · неудачных 5%");
    expect(html).toContain("нужна функция bot_limits()");
    expect(html).toContain("✅ Тревог нет");
  });

  it("/flags — флаги окружения, без режимов и без семей (чат 2C-7)", async () => {
    await bot().handleUpdate(msg(GROUP, 1, "/flags"));
    const html = tg.sent[0]!.html;
    expect(html).toContain("<code>bot_v2</code> ✅");
    expect(html).toContain("<code>lang_kk</code>");
    expect(html).not.toMatch(/Режим|новая v2|book_nav|record_loop/);
    expect(html).not.toMatch(/fam-|семья Ким/i);
  });

  describe("P1b: метрики продукта", () => {
    const M = (over: Partial<ProductMetrics> = {}): ProductMetrics => ({
      ...normalizeMetrics({
        activity: { new_by_source: { family: 4, kiosk: 3 }, storytellers: 5, stories: 9, voice_min: 41.5, chapters_ready: 3, books_recorded: 3 },
        funnel: { created: 10, consent: 9, first_story: 7, roots: 3, paywall: 3, paid: 2, recorded: 1, pdf: 0 },
        stuck: { no_story: 4, roots_idle: 1 },
        paywall_conv: { d7: { roots: 5, paid: 3 }, d30: { roots: 10, paid: 4 } },
      }),
      ...over,
    });
    let windows: { from: string; to: string }[];
    beforeEach(() => {
      windows = [];
      ops.product = async (w) => {
        windows.push({ from: w.from.toISOString(), to: w.to.toISOString() });
        return M();
      };
      ops.unitBooks = async () => [0.2, 0.3, 0.4, 0.5, 2.5].map((usd, i) => ({ at: ago(60 * (i + 1)), usd }));
    });

    it("/today — сегодня с 00:00 Алматы, строка воронки за 7 полных суток, «застряли», k-порог", async () => {
      await bot({ now: T }).handleUpdate(msg(GROUP, 1, "/today"));
      const html = tg.sent[0]!.html;
      expect(windows).toContainEqual({ from: "2026-12-06T19:00:00.000Z", to: "2026-12-07T19:00:00.000Z" });
      expect(windows).toContainEqual({ from: "2026-11-29T19:00:00.000Z", to: "2026-12-06T19:00:00.000Z" });
      expect(html).toContain("Продукт · сегодня, 07.12");
      expect(html).toContain("Новые семьи: <b>7</b> (семья 4 · киоск 3)");
      expect(html).toContain("оплата &lt;3 → книга &lt;3 → PDF 0");
      expect(html).toContain("теряем: Первая история → «Корни» готовы: −57%");
      expect(html).toContain("7 дн тишины — <b>&lt;3</b>");
      expect(html).toContain("🔴 Себестоимость книги: p90"); // p90 $1.70 > 5 % от 14 900 ₸ = $1.55
    });

    it("/funnel — 7 дней по умолчанию, day = вчера, 30; % к предыдущему, «<3» без процента", async () => {
      await bot({ now: T }).handleUpdate(msg(GROUP, 1, "/funnel"));
      const html = tg.sent[0]!.html;
      expect(html).toContain("Воронка · 7 дней");
      expect(html).toContain("30.11–06.12");
      expect(html).toMatch(/Согласие\s+9\s+90%/);
      expect(html).toMatch(/Оплачено\s+&lt;3\s+—/);
      expect(html).toContain("Где теряем больше всего: <b>Первая история → «Корни» готовы: −57%</b>");
      await bot({ now: T }).handleUpdate(msg(GROUP, 1, "/funnel day"));
      expect(tg.sent[1]!.html).toContain("Воронка · вчера");
      expect(windows.at(-1)).toEqual({ from: "2026-12-05T19:00:00.000Z", to: "2026-12-06T19:00:00.000Z" });
      await bot({ now: T }).handleUpdate(msg(GROUP, 1, "/funnel 30"));
      expect(windows.at(-1)!.from).toBe("2026-11-06T19:00:00.000Z");
      await bot({ now: T }).handleUpdate(msg(GROUP, 1, "/funnel вчерашний"));
      expect(tg.sent.at(-1)!.html).toContain("Не понял период");
    });

    it("/unit — месяц по неделям по умолчанию, медиана / p90 / максимум, доля цены, тревога", async () => {
      await bot({ now: T }).handleUpdate(msg(GROUP, 1, "/unit"));
      const html = tg.sent[0]!.html;
      expect(html).toContain("этот месяц (01.12–07.12)");
      expect(html).toContain("Книг записано: <b>5</b>");
      expect(html).toContain("медиана <b>$0.40</b> (192 ₸, 1,3% цены)");
      expect(html).toContain("максимум $2.50");
      expect(html).toContain("01.12–06.12");
      expect(html).toMatch(/\n07\.12 +5 /);
      expect(html).toContain("🔴 <b>Тревога:</b> p90 $1.70 выше порога 5% цены = $1.55");
      await bot({ now: T }).handleUpdate(msg(GROUP, 1, "/unit quarter"));
      expect(tg.sent[1]!.html).toContain("этот квартал (01.10–07.12)");
      expect(tg.sent[1]!.html).toMatch(/окт\s+0/);
    });

    it("/unit: меньше K_MIN книг — без медианы", async () => {
      ops.unitBooks = async () => [{ at: ago(10), usd: 0.4 }];
      await bot({ now: T }).handleUpdate(msg(GROUP, 1, "/unit week"));
      const html = tg.sent[0]!.html;
      expect(html).toContain("Книг записано: <b>&lt;3</b>");
      expect(html).not.toContain("$0.40");
    });

    it("/week и недельный отчёт: прошлая неделя пн–вс против позапрошлой, рост, когорты", async () => {
      await bot({ now: T }).handleUpdate(msg(GROUP, 1, "/week"));
      const html = tg.sent[0]!.html;
      expect(windows).toContainEqual({ from: "2026-11-29T19:00:00.000Z", to: "2026-12-06T19:00:00.000Z" }); // 30.11–06.12
      expect(windows).toContainEqual({ from: "2026-11-22T19:00:00.000Z", to: "2026-11-29T19:00:00.000Z" });
      expect(html).toContain("Неделя 30.11–06.12");
      expect(html).toContain("Новые семьи: <b>7</b> (±0%)");
      expect(html).toContain("Когорта позапрошлой недели");
      for (const b of ["Продукт", "Воронка недели", "Застряли", "Качество", "Деньги", "Центры"]) expect(html).toContain(b);
      tg.sent = [];
      expect(await bot({ now: T }).weekly()).toMatchObject({ delivered: true });
      expect(tg.sent[0]!.html).toBe(html);
    });

    it("недельный отчёт без bot_v2 не уходит", async () => {
      v2on = false;
      expect(await bot({ now: T }).weekly()).toMatchObject({ delivered: false });
      expect(tg.sent).toHaveLength(0);
    });

    it("сводка 09:00: блок «Продукт» — вчера по Алматы и строка воронки", async () => {
      const html = await bot({ now: new Date("2026-12-07T04:00:00Z") }).digestText();
      expect(html).toContain("Продукт · вчера, 06.12");
      expect(html).toContain("🔻 Воронка 7 дн:");
      expect(windows).toContainEqual({ from: "2026-12-05T19:00:00.000Z", to: "2026-12-06T19:00:00.000Z" });
    });
  });

  it("сводка 09:00: Продукт (k-порог) → Тревоги → Деньги → Разработка; пустые блоки не показываются", async () => {
    gh.runs = [{ id: 1, name: "ci", event: "push", status: "completed", conclusion: "failure", html_url: "https://gh/ci", created_at: ago(30) }];
    ops.queue = async () => ({ stuck: { count: 2, oldestMin: 40 }, failed: 0, refresh: null });
    const html = await bot({ now: new Date("2026-12-07T04:00:00Z") }).digestText();
    const order = ["Продукт", "Тревоги", "Деньги", "Разработка"].map((b) => html.indexOf(`${b}</b>`));
    expect(order.every((i) => i > 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    expect(html).toContain("Новые семьи за сутки: <b>5</b> (family 4 · kiosk &lt;3)");
    expect(html).toContain("Истории в обработке дольше 15 мин: <b>2</b>");
    expect(html).toContain("ИИ вчера: <b>$0.25</b> (≈ 120 ₸)");
    expect(html).toContain("Красные на main");
    expect(html).toContain("P1a <a href=\"https://github.com/x/pull/901\">#901</a>");

    ops.newFamilies = async () => ({});
    ops.queue = async () => ({ stuck: null, failed: null, refresh: null });
    const calm = await bot({ now: new Date("2026-12-07T04:00:00Z") }).digestText();
    expect(calm).not.toContain("Продукт</b>");
    expect(calm).not.toContain("Тревоги</b>");
  });

  it("тревоги: новая — сразу, повтор не раньше 6 ч, «прошло», тихие часы — без звука для некритичных", async () => {
    ops.queue = async () => ({ stuck: { count: 1, oldestMin: 20 }, failed: 0, refresh: null });
    const night = new Date("2026-12-06T19:00:00Z"); // 00:00 Алматы
    const r1 = await bot({ now: night }).alertsTick({ ok: true, http: 200, json: { status: "ok" } });
    expect(r1).toMatchObject({ sent: true, active: 1 });
    expect(tg.sent[0]!.html).toContain("🚨 Тревога");
    expect(tg.sent[0]!.opts?.silent).toBe(true);
    // через 5 минут — молчит
    const r2 = await bot({ now: new Date(night.getTime() + 5 * 60_000) }).alertsTick({ ok: true, http: 200, json: {} });
    expect(r2.sent).toBe(false);
    // критичная (здоровье) ночью — со звуком
    await bot({ now: new Date(night.getTime() + 10 * 60_000) }).alertsTick({ ok: false, http: 500, json: { status: "error" } });
    expect(tg.sent.at(-1)!.html).toContain("/api/health не ok: HTTP 500");
    expect(tg.sent.at(-1)!.opts?.silent).toBe(false);
    // всё починилось
    ops.queue = async () => ({ stuck: { count: 0, oldestMin: null }, failed: 0, refresh: null });
    await bot({ now: new Date(night.getTime() + 15 * 60_000) }).alertsTick({ ok: true, http: 200, json: { status: "ok" } });
    expect(tg.sent.at(-1)!.html).toContain("✅ Прошло");
    expect(await store.getAlertState()).toEqual({});
  });

  it("#1719: старая копия базы kz1 доходит до чата и уходит, когда копию сняли", async () => {
    const at = (h: number) => [{ region: "kz1", health: { ok: true, http: 200, json: { status: "ok", regions: { upkeep: { backup: "ok", backup_h: h, tick_min: 0 } } } } }];
    regionsHealth = at(30);
    await bot({}).alertsTick({ ok: true, http: 200, json: {} });
    expect(tg.sent.at(-1)!.html).toContain("последней копии базы <b>30 ч</b>");
    regionsHealth = at(1);
    await bot({ now: new Date(NOON.getTime() + 5 * 60_000) }).alertsTick({ ok: true, http: 200, json: {} });
    expect(tg.sent.at(-1)!.html).toContain("✅ Прошло");
    regionsHealth = [];
  });

  it("тревоги: сводка не ушла к 09:15, ошибки и расход ИИ, лимиты 80 % → 90 %", async () => {
    const t = new Date("2026-12-07T04:20:00Z"); // 09:20 Алматы
    ops.aiHour = async () => ({ calls: 20, failed: 8, costUsd: 1.5 });
    ops.limits = async () => ({ dbBytes: 420 * 1024 * 1024, storageBytes: 100 });
    await bot({ now: t }).alertsTick(null);
    const html = tg.sent.at(-1)!.html;
    expect(html).toContain("Сводка 09:00 не ушла к 09:15");
    expect(html).toContain("Ошибки ИИ за час: <b>40%</b>");
    expect(html).toContain("Всплеск расхода ИИ за час: <b>$1.50 (≈ 720 ₸)</b>");
    expect(html).toContain("🟠 База Supabase: 420 МБ из 500 МБ (84%)");
    ops.limits = async () => ({ dbBytes: 460 * 1024 * 1024, storageBytes: 100 });
    await bot({ now: new Date(t.getTime() + 5 * 60_000) }).alertsTick(null);
    expect(tg.sent.at(-1)!.html).toContain("🔴 База Supabase: 460 МБ из 500 МБ (92%)");
    expect(tg.sent.at(-1)!.html).not.toContain("Прошло");
  });

  describe("Т7б: тревоги #1033 (рост закрытий предохранителя за сутки) и #1048 (dead у PDF и архива)", () => {
    const T0 = new Date("2026-12-10T01:00:00Z"); // 06:00 Алматы — до 09:15, тревога «сводка не ушла» молчит
    const min = (n: number) => new Date(T0.getTime() + n * 60_000);

    it("refresh_closed: первый тик заводит отсчёт без тревоги; рост за сутки — тревога один раз; дальше — повтор не раньше 6 ч; сводка тревогу не дублирует", async () => {
      v2on = true;
      let total = 4;
      ops.refreshClosed = async () => ({ total, lastAt: T0.toISOString() });
      await bot({ now: T0 }).alertsTick(null);
      expect(tg.sent).toHaveLength(0); // рост 0
      expect((await store.getTrends()).refreshClosed).toEqual([{ at: T0.toISOString(), total: 4 }]);

      total = 6; // два закрытия
      await bot({ now: min(5) }).alertsTick(null);
      expect(tg.sent).toHaveLength(1);
      expect(tg.sent[0]!.html).toContain("Предохранитель пересборки глав закрыл отметок за сутки: <b>2</b> (всего 6)");

      await bot({ now: min(10) }).alertsTick(null);
      expect(tg.sent).toHaveLength(1); // дедупликация
      await bot({ now: min(6 * 60 + 10) }).alertsTick(null);
      expect(tg.sent.at(-1)!.html).toContain("Всё ещё");

      const digest = await bot({ now: min(6 * 60 + 15) }).digestText();
      expect(digest).not.toContain("закрыл отметок за сутки");
    });

    it("refresh_closed: через сутки закрытий нет — «прошло»; отсчёт не пишет ни /status, ни сводка", async () => {
      v2on = true;
      let total = 4;
      ops.refreshClosed = async () => ({ total, lastAt: T0.toISOString() });
      await bot({ now: T0 }).alertsTick(null);
      total = 5;
      await bot({ now: min(5) }).alertsTick(null);
      expect(tg.sent.at(-1)!.html).toContain("🚨 Тревога");
      const before = JSON.stringify(await store.getTrends());
      await bot({ now: min(30) }).digestText();
      expect(JSON.stringify(await store.getTrends())).toBe(before);
      const day = 24 * 60;
      for (let m = 60; m <= day + 120; m += 60) await bot({ now: min(m) }).alertsTick(null); // за сутки точки ложатся раз в час
      await bot({ now: min(day + 125) }).alertsTick(null);
      expect(tg.sent.at(-1)!.html).toContain("✅ Прошло");
      expect(await store.getAlertState()).toEqual({});
    });

    it("jobs_dead: тревога по book.pdf и family.export; без семей; «прошло» после суток", async () => {
      v2on = true;
      ops.jobs = async () => ({ ready: 0, delayed: 0, running: 0, oldestReadyMin: null, deadDay: 3, doneDay: 10, lastFinishedAt: T0.getTime(), deadKinds: { "book.pdf": 2, "family.export": 1, "chapter.refresh": 7 } });
      await bot({ now: T0 }).alertsTick(null);
      const html = tg.sent.at(-1)!.html;
      expect(html).toContain("«PDF книги» (book.pdf) ушли в dead за сутки: <b>2</b>");
      expect(html).toContain("«архив семьи» (family.export) ушли в dead за сутки: <b>1</b>");
      expect(html).not.toContain("chapter.refresh");
      ops.jobs = async () => ({ ready: 0, delayed: 0, running: 0, oldestReadyMin: null, deadDay: 0, doneDay: 10, lastFinishedAt: T0.getTime(), deadKinds: {} });
      await bot({ now: min(5) }).alertsTick(null);
      expect(tg.sent.at(-1)!.html).toContain("✅ Прошло");
    });
  });

  describe("P1e: сторож раннера в тике тревог и /runner", () => {
    const heavyOffline = () => {
      gh.runners = [{ id: 1, name: "kniga-heavy-1", status: "offline", busy: false, labels: [{ name: "kniga-heavy" }] }];
      gh.variables = { HEAVY_RUNNER: "kniga-heavy" };
    };

    it("раннер офлайн дольше порога: тик переключает переменную и шлёт тревогу в группу (со звуком)", async () => {
      v2on = true;
      heavyOffline();
      await bot({ now: T }).alertsTick({ ok: true, http: 200, json: { status: "ok" } });
      await bot({ now: new Date(T.getTime() + 20 * 60_000) }).alertsTick({ ok: true, http: 200, json: { status: "ok" } });
      expect(gh.variables.HEAVY_RUNNER).toBe("ubuntu-latest");
      const m = tg.sent.find((x) => x.html.includes("🛑 Раннер"))!;
      expect(m.html).toContain("не в сети 20 мин. Проверки переключены в облако.");
      expect(m.html).toContain("cloud.oracle.com");
    });

    it("без bot_v2 и на staging сторож не работает", async () => {
      heavyOffline();
      v2on = false;
      await bot({ now: T }).alertsTick(null);
      await bot({ now: new Date(T.getTime() + 60 * 60_000) }).alertsTick(null);
      expect(gh.variables.HEAVY_RUNNER).toBe("kniga-heavy");
      v2on = true;
      const staging = { ...cfg, vercelEnv: "preview" };
      await bot({ now: T, cfg: staging }).alertsTick(null);
      await bot({ now: new Date(T.getTime() + 60 * 60_000), cfg: staging }).alertsTick(null);
      expect(gh.variables.HEAVY_RUNNER).toBe("kniga-heavy");
    });

    it("ошибка сторожа не ломает тик тревог сервиса", async () => {
      v2on = true;
      gh.listRunners = async () => {
        throw new Error("boom");
      };
      ops.queue = async () => ({ stuck: { count: 1, oldestMin: 20 }, failed: 0, refresh: null });
      expect((await bot({ now: T }).alertsTick(null)).sent).toBe(true);
    });

    it("/runner — статус раннеров и переменных; без bot_v2 молчит", async () => {
      heavyOffline();
      v2on = false;
      await bot().handleUpdate(msg(GROUP, 1, "/runner"));
      expect(tg.sent).toHaveLength(0);
      v2on = true;
      await bot().handleUpdate(msg(GROUP, 1, "/runner"));
      const html = tg.sent[0]!.html;
      expect(html).toContain("🔴 kniga-heavy-1 — не в сети");
      expect(html).toContain("HEAVY_RUNNER = <code>kniga-heavy</code> — не переключали");
    });
  });

  it("выключенные «Тревоги сервиса» — не шлёт; без флага — заход ничего не делает", async () => {
    ops.queue = async () => ({ stuck: { count: 1, oldestMin: 20 }, failed: 0, refresh: null });
    await store.savePrefs(cfg.chatId!, { ...DEFAULT_PREFS, alerts: false });
    expect((await bot({ now: T }).alertsTick(null)).sent).toBe(false);
    v2on = false;
    expect(await bot({ now: T }).alertsTick(null)).toMatchObject({ sent: false, reason: "флаг bot_v2 выключен" });
    expect(tg.sent).toHaveLength(0);
  });
});
