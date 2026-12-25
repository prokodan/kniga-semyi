import { beforeEach, describe, expect, it } from "vitest";
import { evaluateAlerts, nextTrendSamples, planAlerts, refreshClosedGrowth } from "./alerts";
import { ALERTS } from "./config";
import { summarizeRequired, type RunJob, type WorkflowRun } from "./checks";
import { clearGithubCache, createGithub } from "./github";
import { checksBadge } from "./v2";

const run = (id: number, name: string, status: string, conclusion: string | null, at = "2026-12-09T10:00:00Z"): WorkflowRun => ({
  id,
  name,
  status,
  conclusion,
  created_at: at,
});
const job = (name: string, status: string, conclusion: string | null): RunJob => ({ name, status, conclusion });
const okJobs = [job("ci", "completed", "success"), job("e2e", "completed", "success"), job("e2e-prod", "completed", "success")];

describe("разбор прогонов Actions → обязательные проверки", () => {
  it("всё зелёное — 4/4", () => {
    const c = summarizeRequired([run(1, "ci", "completed", "success"), run(2, "flag-line", "completed", "success")], okJobs);
    expect(c).toEqual({ success: 4, failure: 0, pending: 0, failed: [] });
    expect(checksBadge(c)).toBe("🟢 4/4");
  });

  it("красный e2e — 3/4 и имя проверки", () => {
    const c = summarizeRequired(
      [run(1, "ci", "completed", "failure"), run(2, "flag-line", "completed", "success")],
      [job("ci", "completed", "success"), job("e2e", "completed", "failure"), job("e2e-prod", "completed", "success")],
    );
    expect(c).toEqual({ success: 3, failure: 1, pending: 0, failed: ["e2e"] });
    expect(checksBadge(c)).toBe("🔴 3/4 · e2e");
  });

  it("в процессе — 2/4 ⏳; job, которого ещё нет, считается идущим", () => {
    const c = summarizeRequired(
      [run(1, "ci", "in_progress", null), run(2, "flag-line", "completed", "success")],
      [job("ci", "completed", "success"), job("e2e", "in_progress", null)],
    );
    expect(c).toEqual({ success: 2, failure: 0, pending: 2, failed: [] });
    expect(checksBadge(c)).toBe("⏳ 2/4");
  });

  it("нет данных: прогонов нет — «нет данных», не «зелёный»", () => {
    const c = summarizeRequired([run(9, "eval", "completed", "success")], null);
    expect(c).toEqual({ success: 0, failure: 0, pending: 0, failed: [] });
    expect(checksBadge(c)).toBe("⚪️ нет данных");
    expect(checksBadge(null)).toBe("⚪️ статус недоступен");
  });

  it("повторный прогон ci: берётся последний; посторонние workflow и job игнорируются", () => {
    const c = summarizeRequired(
      [
        run(1, "ci", "completed", "failure", "2026-12-09T09:00:00Z"),
        run(3, "ci", "completed", "success", "2026-12-09T11:00:00Z"),
        run(2, "eval", "completed", "failure"),
        run(4, "flag-line", "completed", "success"),
      ],
      [...okJobs, job("notify", "completed", "failure")],
    );
    expect(c.success).toBe(4);
    expect(c.failure).toBe(0);
  });

  it("flag-line красный, ci ещё без jobs: красный ci без jobs не оставляет вечное ⏳", () => {
    const c = summarizeRequired([run(1, "ci", "completed", "failure"), run(2, "flag-line", "completed", "failure")], []);
    expect(c.failure).toBe(4);
  });
});

describe("checksFor через REST", () => {
  beforeEach(() => clearGithubCache());
  const respond = (status: number, body: unknown) => new Response(JSON.stringify(body), { status });

  it("читает /actions/runs?head_sha и jobs последнего ci", async () => {
    const urls: string[] = [];
    const gh = createGithub({
      repo: "x/y",
      token: "t",
      fetchImpl: (async (u: string) => {
        urls.push(u);
        if (u.includes("/jobs")) return respond(200, { jobs: okJobs });
        return respond(200, { workflow_runs: [run(7, "ci", "completed", "success"), run(8, "flag-line", "completed", "success")] });
      }) as unknown as typeof fetch,
    });
    expect(await gh.checksFor("abc")).toEqual({ success: 4, failure: 0, pending: 0, failed: [] });
    expect(urls[0]).toContain("/repos/x/y/actions/runs?head_sha=abc");
    expect(urls[1]).toContain("/actions/runs/7/jobs");
    expect(urls.some((u) => u.includes("check-runs"))).toBe(false);
  });

  it.each([403, 404])("%i → null («статус недоступен»), без исключения", async (status) => {
    const gh = createGithub({
      repo: "x/y",
      token: "t",
      fetchImpl: (async () => respond(status, { message: "nope" })) as unknown as typeof fetch,
    });
    expect(await gh.checksFor(`sha${status}`)).toBeNull();
  });

  it("другая ошибка (500) пробрасывается — её ловит /work и показывает «недоступен»", async () => {
    const gh = createGithub({ repo: "x/y", token: "t", fetchImpl: (async () => respond(500, {})) as unknown as typeof fetch });
    await expect(gh.checksFor("zzz")).rejects.toThrow();
  });
});

// ---------------------------------------------------------------- Т7б: тревоги #1033 и #1048
const NOW = new Date("2026-12-10T12:00:00Z");
const hAgo = (h: number) => new Date(NOW.getTime() - h * 3_600_000).toISOString();
const input = (over: Partial<Parameters<typeof evaluateAlerts>[0]> = {}) => ({ now: NOW, limitCfg: { dbBytes: 1, storageBytes: 1 }, ...over });

describe("#1925: кончился бюджет ИИ", () => {
  const q = { stuck: { count: 0, oldestMin: null }, failed: 0, refresh: null };
  it("главы ждут бюджета — срочная тревога с числом; никто не ждёт или нет данных — молчим", () => {
    const a = evaluateAlerts(input({ queue: { ...q, budget: 3 } }));
    expect(a).toHaveLength(1);
    expect(a[0]).toMatchObject({ key: "ai_budget", critical: true });
    expect(a[0]!.text).toContain("Бюджет ИИ кончился: рассказов ждут <b>3</b>");
    expect(evaluateAlerts(input({ queue: { ...q, budget: 0 } }))).toEqual([]);
    expect(evaluateAlerts(input({ queue: { ...q, budget: null } }))).toEqual([]);
    expect(evaluateAlerts(input({ queue: q }))).toEqual([]);
  });
});

describe("#1033: рост chapter_refresh_closed за сутки", () => {
  it("рост считается от последней точки не позже «сутки назад»", () => {
    const samples = [
      { at: hAgo(30), total: 2 },
      { at: hAgo(25), total: 4 }, // последняя не позже 24 ч назад — база
      { at: hAgo(12), total: 5 },
    ];
    expect(refreshClosedGrowth(samples, 7, NOW)).toBe(3);
  });

  it("точек за сутки ещё нет — берём самую старую (рост за то время, что есть); нет точек — 0", () => {
    expect(refreshClosedGrowth([{ at: hAgo(2), total: 5 }], 6, NOW)).toBe(1);
    expect(refreshClosedGrowth([], 6, NOW)).toBe(0);
    expect(refreshClosedGrowth(undefined, 6, NOW)).toBe(0);
  });

  it("счётчик уменьшился (сброшен) — не рост; битое время в точке игнорируется", () => {
    expect(refreshClosedGrowth([{ at: hAgo(30), total: 9 }], 3, NOW)).toBe(0);
    expect(refreshClosedGrowth([{ at: "мусор", total: 0 }], 3, NOW)).toBe(0);
  });

  it("точки: не чаще раза в час, старше базы «сутки назад» выбрасываются; сброс счётчика начинает заново", () => {
    let s = nextTrendSamples(undefined, 3, NOW);
    expect(s).toEqual([{ at: NOW.toISOString(), total: 3 }]);
    expect(nextTrendSamples(s, 4, new Date(NOW.getTime() + 5 * 60_000))).toEqual(s); // 5 минут — рано
    s = nextTrendSamples(s, 4, new Date(NOW.getTime() + 61 * 60_000));
    expect(s.map((x) => x.total)).toEqual([3, 4]);
    const old = [
      { at: hAgo(50), total: 1 },
      { at: hAgo(30), total: 2 },
      { at: hAgo(25), total: 3 },
      { at: hAgo(10), total: 4 },
    ];
    // всё, что старше базы «сутки назад» (последней точки не позже границы), выбрасывается; сама база остаётся
    expect(nextTrendSamples(old, 4, NOW).map((x) => x.total)).toEqual([3, 4, 4]);
    expect(nextTrendSamples([{ at: hAgo(3), total: 9 }], 2, NOW)).toEqual([{ at: NOW.toISOString(), total: 2 }]);
  });

  it("тревога refresh_closed: от порога и выше, ниже — тишина; в тексте только числа", () => {
    expect(evaluateAlerts(input({ refreshClosed: { total: 5, growthDay: 0 } }))).toEqual([]);
    expect(evaluateAlerts(input({ refreshClosed: null }))).toEqual([]);
    const a = evaluateAlerts(input({ refreshClosed: { total: 5, growthDay: ALERTS.refreshClosedGrowthDay } }));
    expect(a.map((x) => x.key)).toEqual(["refresh_closed"]);
    expect(a[0]!.critical).toBe(false);
    expect(a[0]!.text).toContain(`<b>${ALERTS.refreshClosedGrowthDay}</b>`);
    expect(a[0]!.text).toContain("всего 5");
  });

  it("дедупликация: одна отправка, повтор — не чаще repeatHours, «прошло» — когда рост за сутки ушёл", () => {
    const on = evaluateAlerts(input({ refreshClosed: { total: 5, growthDay: 2 } }));
    const p1 = planAlerts(on, {}, NOW);
    expect(p1.fire.map((x) => x.key)).toEqual(["refresh_closed"]);
    const soon = new Date(NOW.getTime() + 5 * 60_000);
    expect(planAlerts(on, p1.next, soon).fire).toEqual([]);
    const later = new Date(NOW.getTime() + ALERTS.repeatHours * 3_600_000);
    expect(planAlerts(on, p1.next, later).fire.map((x) => x.repeat)).toEqual([true]);
    const off = evaluateAlerts(input({ refreshClosed: { total: 5, growthDay: 0 } }));
    expect(planAlerts(off, p1.next, soon).resolved.map((x) => x.key)).toEqual(["refresh_closed"]);
  });
});

describe("#1048: dead у book.pdf и family.export", () => {
  it("по тревоге на каждый вид; остальные виды и нули молчат", () => {
    const a = evaluateAlerts(input({ jobs: { deadKinds: { "book.pdf": 2, "family.export": 1, "chapter.refresh": 5 } } }));
    expect(a.map((x) => x.key)).toEqual(["jobs_dead:book.pdf", "jobs_dead:family.export"]);
    expect(a[0]!.text).toContain("<b>2</b>");
    expect(a[1]!.text).toContain("<b>1</b>");
    expect(evaluateAlerts(input({ jobs: { deadKinds: { "chapter.refresh": 5, "book.pdf": 0 } } }))).toEqual([]);
    expect(evaluateAlerts(input({ jobs: null }))).toEqual([]);
    expect(evaluateAlerts(input({}))).toEqual([]);
  });

  it("в тексте нет id, имён и ссылок: только вид задания, подпись и число", () => {
    const [a] = evaluateAlerts(input({ jobs: { deadKinds: { "book.pdf": 3 } } }));
    expect(a!.text.replace(/<\/?b>/g, "")).toBe("☠️ Задания «PDF книги» (book.pdf) ушли в dead за сутки: 3 — человеку показано «не получилось»");
  });

  it("#1896: сверка оплат упала — тревога, что оплаченное может быть не выдано; про «не получилось» не говорим", () => {
    const [a] = evaluateAlerts(input({ jobs: { deadKinds: { "payments.reconcile": 80 } } }));
    expect(a?.key).toBe("jobs_dead:payments.reconcile");
    expect(a?.text.replace(/<\/?b>/g, "")).toBe("☠️ Задания «сверка оплат» (payments.reconcile) ушли в dead за сутки: 80 — оплаченное могло не выдаться, смотреть логи «[payments] сверка»");
  });

  it("один вид пропал из dead — «прошло» только по нему", () => {
    const both = evaluateAlerts(input({ jobs: { deadKinds: { "book.pdf": 1, "family.export": 1 } } }));
    const p = planAlerts(both, {}, NOW);
    const onlyExport = evaluateAlerts(input({ jobs: { deadKinds: { "family.export": 1 } } }));
    expect(planAlerts(onlyExport, p.next, new Date(NOW.getTime() + 60_000)).resolved.map((x) => x.key)).toEqual(["jobs_dead:book.pdf"]);
  });
});

describe("#1128: недосланные записи глобального индекса", () => {
  const health = (index_retry: unknown) => ({ ok: true, http: 200, json: { status: "ok", regions: { index_retry } } });
  const keys = (r: unknown) => evaluateAlerts(input({ health: health(r) })).map((x) => x.key);

  it("очередь пуста, нет поля или данных — молчим", () => {
    expect(keys({ pending: 0, oldest_min: null, dead_day: 0 })).toEqual([]);
    expect(keys(null)).toEqual([]);
    expect(evaluateAlerts(input({ health: { ok: true, http: 200, json: { status: "ok" } } }))).toEqual([]);
    expect(evaluateAlerts(input({ health: null }))).toEqual([]);
  });

  it("недослано, но меньше часа — ещё не тревога; час и больше — тревога", () => {
    expect(keys({ pending: 3, oldest_min: ALERTS.indexRetryMin - 1, dead_day: 0 })).toEqual([]);
    const a = evaluateAlerts(input({ health: health({ pending: 3, oldest_min: ALERTS.indexRetryMin, dead_day: 0 }) }));
    expect(a.map((x) => x.key)).toEqual(["index_retry"]);
    expect(a[0]!.critical).toBe(false);
    expect(a[0]!.text).toContain("<b>3</b>");
  });

  it("досылка сдалась (dead за сутки) — критичная тревога сразу, не дожидаясь часа", () => {
    const a = evaluateAlerts(input({ health: health({ pending: 0, oldest_min: null, dead_day: 2 }) }));
    expect(a.map((x) => [x.key, x.critical])).toEqual([["index_retry_dead", true]]);
    expect(keys({ pending: 1, oldest_min: 200, dead_day: 1 })).toEqual(["index_retry_dead", "index_retry"]);
  });

  it("в тексте только числа: ни семей, ни HMAC, ни регионов", () => {
    const a = evaluateAlerts(input({ health: health({ pending: 1, oldest_min: 75, dead_day: 1, family: "abc", hmac: "ff".repeat(32) }) }));
    for (const x of a) expect(x.text).not.toMatch(/abc|ffff/);
  });

  it("мусор вместо чисел не ломает проверку", () => {
    expect(keys({ pending: "x", oldest_min: "y", dead_day: null })).toEqual([]);
    expect(keys("плохо")).toEqual([]);
  });

  it("«прошло», когда очередь опустела", () => {
    const on = evaluateAlerts(input({ health: health({ pending: 2, oldest_min: 80, dead_day: 0 }) }));
    const p = planAlerts(on, {}, NOW);
    expect(p.fire.map((x) => x.key)).toEqual(["index_retry"]);
    const off = evaluateAlerts(input({ health: health({ pending: 0, oldest_min: null, dead_day: 0 }) }));
    expect(planAlerts(off, p.next, new Date(NOW.getTime() + 60_000)).resolved.map((x) => x.key)).toEqual(["index_retry"]);
  });
});

describe("#1719: копия базы и тик региона Казахстан", () => {
  const kz = (upkeep: unknown, o: { ok?: boolean; http?: number | null } = {}) => ({ region: "kz1", health: { ok: o.ok ?? true, http: o.http === undefined ? 200 : o.http, json: { status: "ok", regions: { upkeep } } } });
  const alerts = (...rows: Parameters<typeof kz>[]) => evaluateAlerts(input({ regions: rows.map((r) => kz(...r)) }));
  const keys = (...rows: Parameters<typeof kz>[]) => alerts(...rows).map((x) => [x.key, x.critical]);

  it("регионов нет, всё свежо или прежняя версия без поля — молчим", () => {
    expect(evaluateAlerts(input({}))).toEqual([]);
    expect(evaluateAlerts(input({ regions: [] }))).toEqual([]);
    expect(keys([{ backup: "ok", backup_h: 25.9, tick_min: 1 }])).toEqual([]);
    expect(keys([{ backup: "ok", backup_h: 26, tick_min: 0 }])).toEqual([]);
    expect(keys([undefined])).toEqual([]);
  });
  it("копия старше 26 часов или её нет вовсе — тревога", () => {
    expect(keys([{ backup: "ok", backup_h: 26.1, tick_min: 1 }])).toEqual([["region_backup:kz1", true]]);
    expect(keys([{ backup: "none", backup_h: null, tick_min: 1 }])).toEqual([["region_backup:kz1", true]]);
    expect(alerts([{ backup: "ok", backup_h: 50.7, tick_min: 1 }])[0]!.text).toContain("<b>50 ч</b>");
    expect(keys([{ backup: "error", backup_h: null, tick_min: 1 }])).toEqual([["region_backup_unknown:kz1", false]]);
  });
  it("фон стоит, сайт не отвечает — тоже тревога: тишина не значит «всё хорошо»", () => {
    expect(keys([{ backup: "ok", backup_h: 2, tick_min: ALERTS.regionTickMin }])).toEqual([["region_tick:kz1", false]]);
    expect(keys([null, { ok: false, http: 503 }])).toEqual([["region_health:kz1", true]]);
    expect(evaluateAlerts(input({ regions: [{ region: "kz1", health: null }] })).map((x) => x.key)).toEqual(["region_health:kz1"]);
  });
});
