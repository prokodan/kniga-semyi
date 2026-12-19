// П4: workflow flags-set — план «было → стало», защиты и прогон через Vercel API (сеть подменена).
import { describe, expect, it } from "vitest";
import { FLAG_NAMES } from "../lib/flags/registry";
import { expectedHealthFlags, formatFlagsOn, planFlags, summaryMd } from "./flags-set.plan";
import { pickVar, run, type Deps, type VercelEnvVar } from "./flags-set";

describe("flags-set · план", () => {
  it("добавляет и снимает имена; порядок — по алфавиту, без повторов", () => {
    const p = planFlags({ target: "prod", current: "jobs_v2,bot_v2", add: "book_editions, audiobook_v1", remove: "bot_v2" });
    expect(p.error).toBeNull();
    expect(p.after).toBe("audiobook_v1,book_editions,jobs_v2");
    expect(p).toMatchObject({ added: ["book_editions", "audiobook_v1"], removed: ["bot_v2"], changed: true, before: "jobs_v2,bot_v2" });
    expect(formatFlagsOn(["b", "*", "a", "b"])).toBe("*,a,b");
  });

  it("book_native_lang не добавляется никогда — ни в прод, ни в staging", () => {
    for (const target of ["prod", "staging"] as const) {
      const p = planFlags({ target, current: "jobs_v2", add: "book_editions,book_native_lang" });
      expect(p.error).toMatch(/book_native_lang/);
      expect(p.after).toBe("jobs_v2");
      expect(p.changed).toBe(false);
    }
    // стоит руками — любой запуск, кроме снятия, отказывает
    expect(planFlags({ target: "prod", current: "book_native_lang", add: "jobs_v2" }).error).toMatch(/book_native_lang/);
    expect(planFlags({ target: "prod", current: "book_native_lang,jobs_v2", remove: "book_native_lang" })).toMatchObject({ error: null, after: "jobs_v2" });
  });

  it("отказ: пустой выбор, неизвестное имя, одно имя в add и remove, «*» в прод, снять одно имя из «*»", () => {
    expect(planFlags({ target: "prod", current: null }).error).toMatch(/ничего не выбрано/);
    expect(planFlags({ target: "prod", current: null, add: "audiobok_v1" }).error).toMatch(/нет такого флага: audiobok_v1/);
    expect(planFlags({ target: "prod", current: null, add: "jobs_v2", remove: "jobs_v2" }).error).toMatch(/и в add, и в remove/);
    expect(planFlags({ target: "prod", current: null, add: "*" }).error).toMatch(/«\*» в прод/);
    expect(planFlags({ target: "staging", current: "*", remove: "bot_v2" }).error).toMatch(/FLAGS_ON=\*/);
    expect(planFlags({ target: "prod", current: null, add: "none" }).error).toMatch(/none/);
  });

  it("уже так — без изменений; прод без флагов — переменная не задана, staging — none", () => {
    expect(planFlags({ target: "prod", current: "jobs_v2", add: "jobs_v2" })).toMatchObject({ changed: false, noop: ["jobs_v2"], after: "jobs_v2" });
    expect(planFlags({ target: "staging", current: "*", add: "audiobook_v1" })).toMatchObject({ changed: false, noop: ["audiobook_v1"], after: "*" });
    expect(planFlags({ target: "prod", current: "jobs_v2", remove: "jobs_v2" }).after).toBeNull();
    expect(planFlags({ target: "staging", current: "jobs_v2", remove: "jobs_v2" }).after).toBe("none");
    expect(planFlags({ target: "staging", current: "*", remove: "*", add: "jobs_v2,bot_v2" })).toMatchObject({ error: null, after: "bot_v2,jobs_v2" });
  });

  it("ожидание /api/health — как envFlags: не задано в проде — пусто, в превью — все; «*» — все", () => {
    expect(expectedHealthFlags(null, "prod")).toEqual([]);
    expect(expectedHealthFlags(null, "staging")).toEqual([...FLAG_NAMES].sort());
    expect(expectedHealthFlags("*", "prod")).toEqual([...FLAG_NAMES].sort());
    expect(expectedHealthFlags("jobs_v2,bot_v2", "prod")).toEqual(["bot_v2", "jobs_v2"]);
    expect(expectedHealthFlags("none", "staging")).toEqual([]);
  });

  it("Summary — было → стало, без лишнего", () => {
    const md = summaryMd(planFlags({ target: "prod", current: "jobs_v2", add: "book_editions" }), { target: "prod", dryRun: true });
    expect(md).toContain("FLAGS_ON было | `jobs_v2`");
    expect(md).toContain("FLAGS_ON стало | `book_editions,jobs_v2`");
    expect(md).toContain("dry run");
  });
});

describe("flags-set · переменная окружения", () => {
  const envs: VercelEnvVar[] = [
    { id: "p", key: "FLAGS_ON", target: ["production"] },
    { id: "pv", key: "FLAGS_ON", target: ["preview"] },
    { id: "st", key: "FLAGS_ON", target: ["preview"], gitBranch: "staging" },
    { id: "x", key: "OTHER", target: ["production"] },
  ];
  it("prod — production; staging — preview ветки staging, без неё — общая Preview только для чтения", () => {
    expect(pickVar(envs, "prod").own?.id).toBe("p");
    expect(pickVar(envs, "staging")).toMatchObject({ own: { id: "st" }, inherited: { id: "pv" } });
    expect(pickVar(envs.filter((e) => e.id !== "st"), "staging")).toMatchObject({ own: null, inherited: { id: "pv" } });
  });
});

/** Подмена Vercel API и сайта: запоминает запросы, отвечает по таблице. */
function fakeVercel(o: { prodValue: string | null; healthFlags: string[]; deployState?: string }) {
  const calls: { method: string; url: string; body?: unknown }[] = [];
  let value = o.prodValue;
  const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
  const f = (async (input: string | URL | Request, init?: RequestInit) => {
    const url = String(input);
    const method = init?.method ?? "GET";
    const body = init?.body ? JSON.parse(String(init.body)) : undefined;
    calls.push({ method, url, body });
    if (url.endsWith("/api/health")) return json({ flags_on: o.healthFlags });
    if (url.includes("/v10/projects/prj/env") && method === "GET") return json({ envs: value === null ? [] : [{ id: "e1", key: "FLAGS_ON", target: ["production"] }] });
    if (url.includes("/v1/projects/prj/env/e1")) return json({ id: "e1", key: "FLAGS_ON", value });
    if (url.includes("/v9/projects/prj/env/e1") && method === "PATCH") return ((value = body.value), json({}));
    if (url.includes("/v10/projects/prj/env") && method === "POST") return ((value = body.value), json({}));
    if (url.includes("/v6/deployments")) return json({ deployments: [{ uid: "dpl_old", name: "kniga-semyi", target: "production" }] });
    if (url.includes("/v13/deployments") && method === "POST") return json({ id: "dpl_new" });
    if (url.includes("/v13/deployments/dpl_new")) return json({ readyState: o.deployState ?? "READY" });
    return json({ error: { code: "not_found" } }, 404);
  }) as typeof fetch;
  let t = 0;
  const deps: Deps = { fetch: f, sleep: async (ms) => void (t += ms), log: () => {}, now: () => t };
  return { deps, calls, value: () => value };
}

const base = { token: "t", projectId: "prj", teamId: "team", target: "prod" as const, siteUrl: "https://site.test" };

describe("flags-set · прогон", () => {
  it("dry run — только чтение: ни PATCH, ни POST, ни redeploy", async () => {
    const v = fakeVercel({ prodValue: "jobs_v2", healthFlags: ["jobs_v2"] });
    const r = await run({ ...base, add: "book_editions", remove: "", apply: false }, v.deps);
    expect(r.ok).toBe(true);
    expect(r.plan.after).toBe("book_editions,jobs_v2");
    expect(v.calls.filter((c) => c.method !== "GET")).toEqual([]);
    expect(v.value()).toBe("jobs_v2");
  });

  it("apply — PATCH значения, redeploy последней прод-выкладки, ждём READY и /api/health → flags_on", async () => {
    const v = fakeVercel({ prodValue: "jobs_v2", healthFlags: ["book_editions", "jobs_v2"] });
    const r = await run({ ...base, add: "book_editions", remove: "", apply: true }, v.deps);
    expect(r.ok).toBe(true);
    expect(v.value()).toBe("book_editions,jobs_v2");
    const redeploy = v.calls.find((c) => c.method === "POST" && c.url.includes("/v13/deployments"))!;
    expect(redeploy.body).toEqual({ name: "kniga-semyi", deploymentId: "dpl_old", target: "production" });
    expect(redeploy.url).toContain("teamId=team");
    expect(r.md).toContain("🟢");
  });

  it("переменной в проде нет — создаём (production, encrypted)", async () => {
    const v = fakeVercel({ prodValue: null, healthFlags: ["audiobook_v1"] });
    const r = await run({ ...base, add: "audiobook_v1", remove: "", apply: true }, v.deps);
    expect(r.ok).toBe(true);
    expect(v.calls.find((c) => c.method === "POST" && c.url.includes("/env"))!.body).toEqual({ key: "FLAGS_ON", value: "audiobook_v1", type: "encrypted", target: ["production"] });
  });

  it("/api/health не показал новые флаги — не ok (🟡), выкладка упала — не ok с причиной", async () => {
    const lag = fakeVercel({ prodValue: "jobs_v2", healthFlags: ["jobs_v2"] });
    const r1 = await run({ ...base, add: "book_editions", remove: "", apply: true, healthTimeoutMs: 30_000 }, lag.deps);
    expect(r1.ok).toBe(false);
    expect(r1.md).toContain("🟡");
    const err = fakeVercel({ prodValue: "jobs_v2", healthFlags: [], deployState: "ERROR" });
    const r2 = await run({ ...base, add: "book_editions", remove: "", apply: true }, err.deps);
    expect(r2.ok).toBe(false);
    expect(r2.plan.error).toMatch(/ERROR/);
  });

  it("book_native_lang — отказ до любой записи", async () => {
    const v = fakeVercel({ prodValue: "jobs_v2", healthFlags: [] });
    const r = await run({ ...base, add: "book_native_lang", remove: "", apply: true }, v.deps);
    expect(r.ok).toBe(false);
    expect(v.calls.filter((c) => c.method !== "GET")).toEqual([]);
  });
});
