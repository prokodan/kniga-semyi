// П4: workflow flags-set — включить / выключить флаги окружением одной командой. Через Vercel API меняет FLAGS_ON в нужном
// окружении (prod — Production; staging — Preview ветки `staging`), делает redeploy последней готовой выкладки, ждёт
// готовности и проверяет /api/health → flags_on. В Summary — «было → стало». По умолчанию dry run: только чтение и план.
// Защиты — scripts/flags-set.plan.ts (book_native_lang — никогда, `*` в прод — никогда, неизвестное имя — отказ).
//   FLAGS_VC_TOKEN FLAGS_VC_PROJECT [FLAGS_VC_TEAM] SITE_URL FLAGS_TARGET=prod|staging FLAGS_ADD=a,b FLAGS_REMOVE=c
//   [FLAGS_APPLY=1] npx tsx scripts/flags-set.ts
// В лог — имена флагов, id выкладки и коды ответа; без токена и значений других переменных.
import { appendFileSync, writeFileSync } from "node:fs";
import { expectedHealthFlags, planFlags, summaryMd, type FlagsPlan, type FlagsTarget } from "./flags-set.plan";

const API = "https://api.vercel.com";
const KEY = "FLAGS_ON";
/** Ветка постоянного превью staging (workflow staging-sync) */
const STAGING_BRANCH = "staging";

export interface VercelEnvVar {
  id: string;
  key: string;
  value?: string;
  type?: string;
  target?: string[] | string;
  gitBranch?: string | null;
}

export interface Deps {
  fetch: typeof fetch;
  sleep: (ms: number) => Promise<void>;
  log: (line: string) => void;
  now: () => number;
}

export interface Options {
  token: string;
  projectId: string;
  teamId?: string;
  target: FlagsTarget;
  siteUrl: string;
  add: string;
  remove: string;
  apply: boolean;
  /** Сколько ждать выкладку (мс) */
  deployTimeoutMs?: number;
  /** Сколько ждать, пока /api/health покажет новые флаги (мс) */
  healthTimeoutMs?: number;
}

const targets = (v: VercelEnvVar) => (Array.isArray(v.target) ? v.target : v.target ? [v.target] : []);

/** Переменная FLAGS_ON этого окружения: prod — с целью production; staging — preview с веткой staging. */
export function pickVar(envs: readonly VercelEnvVar[], target: FlagsTarget): { own: VercelEnvVar | null; inherited: VercelEnvVar | null } {
  const flags = envs.filter((e) => e.key === KEY);
  if (target === "prod") return { own: flags.find((e) => targets(e).includes("production")) ?? null, inherited: null };
  return {
    own: flags.find((e) => targets(e).includes("preview") && e.gitBranch === STAGING_BRANCH) ?? null,
    // своей переменной у ветки нет — staging живёт на общей Preview (обычно `*`); новую пишем только для ветки staging
    inherited: flags.find((e) => targets(e).includes("preview") && !e.gitBranch) ?? null,
  };
}

class Vercel {
  constructor(
    private o: Options,
    private d: Deps,
  ) {}

  private url(path: string, q: Record<string, string> = {}) {
    const u = new URL(API + path);
    if (this.o.teamId) u.searchParams.set("teamId", this.o.teamId);
    for (const [k, v] of Object.entries(q)) u.searchParams.set(k, v);
    return u.toString();
  }

  async call<T>(method: string, path: string, q: Record<string, string> = {}, body?: unknown): Promise<T> {
    const res = await this.d.fetch(this.url(path, q), {
      method,
      headers: { authorization: `Bearer ${this.o.token}`, "content-type": "application/json" },
      ...(body ? { body: JSON.stringify(body) } : {}),
      signal: AbortSignal.timeout(30_000),
    });
    const json = (await res.json().catch(() => ({}))) as T & { error?: { code?: string; message?: string } };
    if (!res.ok) {
      const why = res.status === 403 || res.status === 401 ? " — токен не подходит к проекту (scope команды?)" : "";
      throw new Error(`Vercel ${method} ${path.replace(/\/env\/[^/]+$/, "/env/…")}: HTTP ${res.status} ${json.error?.code ?? ""}${why}`.trim());
    }
    return json;
  }

  async envs(): Promise<VercelEnvVar[]> {
    const r = await this.call<{ envs?: VercelEnvVar[] }>("GET", `/v10/projects/${this.o.projectId}/env`);
    return r.envs ?? [];
  }

  /** Значение одной переменной (расшифрованное). Тип sensitive Vercel не отдаёт — тогда null. */
  async value(id: string): Promise<string | null> {
    const r = await this.call<VercelEnvVar>("GET", `/v1/projects/${this.o.projectId}/env/${id}`);
    return typeof r.value === "string" ? r.value : null;
  }

  async write(own: VercelEnvVar | null, value: string): Promise<void> {
    if (own) {
      await this.call("PATCH", `/v9/projects/${this.o.projectId}/env/${own.id}`, {}, { value });
      return;
    }
    const body = this.o.target === "prod" ? { key: KEY, value, type: "encrypted", target: ["production"] } : { key: KEY, value, type: "encrypted", target: ["preview"], gitBranch: STAGING_BRANCH };
    await this.call("POST", `/v10/projects/${this.o.projectId}/env`, { upsert: "true" }, body);
  }

  async remove(own: VercelEnvVar): Promise<void> {
    await this.call("DELETE", `/v9/projects/${this.o.projectId}/env/${own.id}`);
  }

  /** Последняя готовая выкладка окружения: прод — target production; staging — превью ветки staging. */
  async latest(): Promise<{ uid: string; name: string; url?: string } | null> {
    const q: Record<string, string> = { projectId: this.o.projectId, state: "READY", limit: this.o.target === "prod" ? "1" : "40" };
    if (this.o.target === "prod") q.target = "production";
    const r = await this.call<{ deployments?: { uid: string; name: string; url?: string; target?: string | null; meta?: Record<string, string> }[] }>("GET", "/v6/deployments", q);
    const list = r.deployments ?? [];
    const hit = this.o.target === "prod" ? list[0] : list.find((x) => x.meta?.githubCommitRef === STAGING_BRANCH && x.target !== "production");
    return hit ? { uid: hit.uid, name: hit.name, ...(hit.url ? { url: hit.url } : {}) } : null;
  }

  async redeploy(from: { uid: string; name: string }): Promise<string> {
    const body = { name: from.name, deploymentId: from.uid, ...(this.o.target === "prod" ? { target: "production" } : {}) };
    const r = await this.call<{ id: string }>("POST", "/v13/deployments", { forceNew: "1" }, body);
    return r.id;
  }

  async state(id: string): Promise<string> {
    const r = await this.call<{ readyState?: string; status?: string }>("GET", `/v13/deployments/${id}`);
    return r.readyState ?? r.status ?? "UNKNOWN";
  }
}

async function healthFlags(o: Options, d: Deps): Promise<string[] | null> {
  try {
    const res = await d.fetch(`${o.siteUrl.replace(/\/+$/, "")}/api/health`, { signal: AbortSignal.timeout(20_000), headers: { "cache-control": "no-cache" } });
    if (!res.ok) return null;
    const j = (await res.json()) as { flags_on?: string[] };
    return Array.isArray(j.flags_on) ? [...j.flags_on].sort() : null;
  } catch {
    return null;
  }
}

export interface RunResult {
  plan: FlagsPlan;
  md: string;
  ok: boolean;
}

/** Весь прогон; сеть — только через deps (тесты). */
export async function run(o: Options, d: Deps): Promise<RunResult> {
  const vc = new Vercel(o, d);
  const envs = await vc.envs();
  const { own, inherited } = pickVar(envs, o.target);
  const src = own ?? inherited;
  let current: string | null = null;
  if (src) {
    current = await vc.value(src.id);
    if (current === null) {
      const plan = planFlags({ target: o.target, current: null, add: o.add, remove: o.remove });
      const bad = { ...plan, error: "FLAGS_ON в Vercel — тип sensitive: значение не прочитать. Пересоздайте переменную обычной (Encrypted)" };
      return { plan: bad, md: summaryMd(bad, { target: o.target, dryRun: !o.apply }), ok: false };
    }
  }
  const plan = planFlags({ target: o.target, current, add: o.add, remove: o.remove });
  d.log(`FLAGS_ON (${o.target}${own ? "" : inherited ? ", общая Preview" : ", нет"}): ${plan.before ?? "—"} → ${plan.after ?? "—"}`);
  if (plan.error || !o.apply || !plan.changed) return { plan, md: summaryMd(plan, { target: o.target, dryRun: !o.apply }), ok: !plan.error };

  // запись: прод без флагов — переменную убираем (не задано = ничего, как сейчас); иначе — новое значение
  if (plan.after === null) {
    if (own) await vc.remove(own);
  } else await vc.write(own, plan.after);
  d.log("FLAGS_ON записан");

  const base = await vc.latest();
  if (!base) {
    const p = { ...plan, error: "FLAGS_ON записан, но готовой выкладки для redeploy не нашлось — сделайте Redeploy в Vercel руками" };
    return { plan: p, md: summaryMd(p, { target: o.target, dryRun: false }), ok: false };
  }
  const id = await vc.redeploy(base);
  d.log(`redeploy ${base.uid.slice(0, 12)} → ${id.slice(0, 12)}`);
  const deadline = d.now() + (o.deployTimeoutMs ?? 15 * 60_000);
  let state = "QUEUED";
  while (d.now() < deadline) {
    state = await vc.state(id);
    if (["READY", "ERROR", "CANCELED"].includes(state)) break;
    await d.sleep(15_000);
  }
  if (state !== "READY") {
    const p = { ...plan, error: `выкладка ${id.slice(0, 12)}: ${state} — FLAGS_ON уже записан, повторите redeploy в Vercel` };
    return { plan: p, md: summaryMd(p, { target: o.target, dryRun: false, deployment: `${id.slice(0, 12)} · ${state}` }), ok: false };
  }

  const want = expectedHealthFlags(plan.after, o.target);
  const hDeadline = d.now() + (o.healthTimeoutMs ?? 5 * 60_000);
  let got: string[] | null = null;
  while (d.now() < hDeadline) {
    got = await healthFlags(o, d);
    if (got && JSON.stringify(got) === JSON.stringify(want)) break;
    await d.sleep(10_000);
  }
  const ok = Boolean(got && JSON.stringify(got) === JSON.stringify(want));
  const md = summaryMd(plan, { target: o.target, dryRun: false, deployment: `${id.slice(0, 12)} · READY`, health: { ok, flags: got ?? [] } });
  return { plan, md, ok };
}

async function main() {
  const need = (n: string) => process.env[n] || (console.error(`::error::Нужен ${n}`), process.exit(1));
  const target = process.env.FLAGS_TARGET === "prod" ? "prod" : process.env.FLAGS_TARGET === "staging" ? "staging" : null;
  if (!target) throw new Error("FLAGS_TARGET — prod или staging");
  const r = await run(
    {
      // секреты VERCEL_TOKEN / VERCEL_PROJECT_ID / VERCEL_TEAM_ID приходят под своими именами (VERCEL_* читает только lib/hosting)
      token: need("FLAGS_VC_TOKEN"),
      projectId: need("FLAGS_VC_PROJECT"),
      ...(process.env.FLAGS_VC_TEAM ? { teamId: process.env.FLAGS_VC_TEAM } : {}),
      target,
      siteUrl: need("SITE_URL"),
      add: process.env.FLAGS_ADD ?? "",
      remove: process.env.FLAGS_REMOVE ?? "",
      apply: process.env.FLAGS_APPLY === "1",
    },
    { fetch, sleep: (ms) => new Promise((ok) => setTimeout(ok, ms)), log: (l) => console.log(l), now: Date.now },
  );
  console.log(`\n${r.md}`);
  writeFileSync("flags-set.md", r.md);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${r.md}\n`);
  if (!r.ok) {
    console.error(`::error::${r.plan.error ?? "/api/health не показал новые флаги — проверьте выкладку"}`);
    process.exit(1);
  }
}

if (process.argv[1]?.endsWith("flags-set.ts")) {
  main().catch((e) => {
    console.error(`::error::${(e as Error).message}`);
    process.exit(1);
  });
}
