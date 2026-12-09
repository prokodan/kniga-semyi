// Клиент GitHub REST (без GraphQL) с кэшем чтения на 60 с.
// Без токена работает «только чтение» по публичному репозиторию; запись бросает GithubReadOnlyError.
import { CI_WORKFLOW, summarizeRequired, type RunJob, type WorkflowRun } from "./checks";
import type { GhIssue, GhPull } from "./tasks";

export class GithubReadOnlyError extends Error {
  constructor() {
    super("GITHUB_TOKEN не задан — бот работает только на чтение");
    this.name = "GithubReadOnlyError";
  }
}

export class GithubError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = "GithubError";
  }
}

export type GhRun = {
  id: number;
  name: string;
  path?: string;
  event: string;
  status: string;
  conclusion: string | null;
  html_url: string;
  created_at: string;
};

/** Последнее превью Vercel (GitHub Deployments): адрес и коммит. */
export type Preview = { url: string; ref: string; sha: string; created_at: string };

/** P1e: раннер репозитория (GET /actions/runners). */
export type GhRunner = { id: number; name: string; status: "online" | "offline"; busy: boolean; labels: { name: string }[] };

/** P1e: job в очереди «Waiting for a runner». */
export type QueuedJob = { runId: number; jobId: number; labels: string[]; createdAt: string };

export type Milestone = { number: number; title: string; open_issues: number; closed_issues: number; html_url: string };

export interface GithubApi {
  readonly canWrite: boolean;
  readonly repo: string;
  listIssues(): Promise<GhIssue[]>;
  listPulls(): Promise<GhPull[]>;
  findMilestone(title: string): Promise<Milestone | null>;
  dispatch(workflow: string, inputs?: Record<string, string>): Promise<void>;
  /** Запуски workflows на main с момента since (ISO). */
  listMainRuns(since: string): Promise<GhRun[]>;
  /** Последнее успешное превью (environment «Preview…» в GitHub Deployments) или null. */
  latestPreview(): Promise<Preview | null>;
  /**
   * /work: обязательные проверки PR (ci, e2e, e2e-prod, flag-line) из прогонов Actions по head_sha.
   * null — статус недоступен (GitHub ответил 403 / 404: у токена нет права Actions: Read или прогонов не видно).
   */
  checksFor(sha: string): Promise<Checks | null>;
  /** P1a /status: голова main — sha и время коммита. */
  mainHead(): Promise<{ sha: string; at: string | null } | null>;
  /** P1e: раннеры репозитория (нужно Administration: Read). 403 → GithubError(403). Без кэша. */
  listRunners(): Promise<GhRunner[]>;
  /** P1e: значение переменной репозитория; null — переменной нет (404). 403 → GithubError(403). */
  getVariable(name: string): Promise<string | null>;
  /** P1e: PATCH переменной (нужно Variables: Read and write). */
  setVariable(name: string, value: string): Promise<void>;
  /** P1e: job в статусе queued у незавершённых прогонов (queued + in_progress), с метками. */
  listQueuedJobs(): Promise<QueuedJob[]>;
  /** P1e: отмена прогона, затем (когда он остановился) перезапуск упавших и отменённых job. */
  cancelRun(runId: number): Promise<void>;
  /** completed — прогон остановился и его можно перезапускать. */
  runStatus(runId: number): Promise<string | null>;
  rerunFailedJobs(runId: number): Promise<void>;
}

/** Сводка обязательных проверок PR: сколько зелёных, красных, ещё идут (из 4); имена красных. */
export type Checks = { success: number; failure: number; pending: number; failed: string[] };

const TTL_MS = 60_000;
type CacheEntry = { at: number; value: unknown };
const cache = new Map<string, CacheEntry>();

export function clearGithubCache() {
  cache.clear();
}

export function createGithub(opts: {
  repo: string;
  token?: string;
  fetchImpl?: typeof fetch;
  now?: () => number;
}): GithubApi {
  const f = opts.fetchImpl ?? fetch;
  const now = opts.now ?? Date.now;
  const base = `https://api.github.com/repos/${opts.repo}`;

  async function call<T>(method: string, path: string, body?: unknown): Promise<T> {
    if (method !== "GET" && !opts.token) throw new GithubReadOnlyError();
    const res = await f(`${base}${path}`, {
      method,
      headers: {
        accept: "application/vnd.github+json",
        "x-github-api-version": "2022-11-28",
        "user-agent": "kniga-semyi-bot",
        ...(opts.token ? { authorization: `Bearer ${opts.token}` } : {}),
        ...(body ? { "content-type": "application/json" } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
      cache: "no-store",
    });
    if (!res.ok) {
      // Только код и короткое сообщение GitHub — без заголовков и токена.
      let msg = res.statusText;
      try {
        msg = ((await res.json()) as { message?: string }).message ?? msg;
      } catch {}
      throw new GithubError(res.status, `GitHub ${res.status}: ${msg}`.slice(0, 200));
    }
    if (res.status === 204) return undefined as T;
    return (await res.json()) as T;
  }

  async function cachedGet<T>(path: string): Promise<T> {
    const hit = cache.get(`${opts.repo}${path}`);
    if (hit && now() - hit.at < TTL_MS) return hit.value as T;
    const value = await call<T>("GET", path);
    cache.set(`${opts.repo}${path}`, { at: now(), value });
    return value;
  }

  async function pages<T>(path: string, max = 3): Promise<T[]> {
    const out: T[] = [];
    for (let page = 1; page <= max; page++) {
      const batch = await cachedGet<T[]>(`${path}${path.includes("?") ? "&" : "?"}per_page=100&page=${page}`);
      out.push(...batch);
      if (batch.length < 100) break;
    }
    return out;
  }

  return {
    canWrite: Boolean(opts.token),
    repo: opts.repo,
    listIssues: () => pages<GhIssue>("/issues?state=all"),
    listPulls: () => pages<GhPull>("/pulls?state=all&sort=updated&direction=desc", 1),
    async findMilestone(title) {
      const list = await cachedGet<Milestone[]>("/milestones?state=all&per_page=100");
      return list.find((m) => m.title === title) ?? null;
    },
    async dispatch(workflow, inputs) {
      await call("POST", `/actions/workflows/${workflow}/dispatches`, { ref: "main", ...(inputs ? { inputs } : {}) });
    },
    async listMainRuns(since) {
      const day = since.slice(0, 10);
      const res = await cachedGet<{ workflow_runs: GhRun[] }>(`/actions/runs?branch=main&per_page=100&created=%3E%3D${day}`);
      return res.workflow_runs.filter((r) => r.created_at >= since);
    },
    async latestPreview() {
      type Dep = { id: number; ref: string; sha: string; environment: string; created_at: string };
      type St = { state: string; environment_url?: string; target_url?: string };
      const deps = await cachedGet<Dep[]>("/deployments?per_page=20");
      for (const d of deps.filter((x) => /^preview/i.test(x.environment))) {
        const st = await cachedGet<St[]>(`/deployments/${d.id}/statuses?per_page=5`);
        const ok = st.find((x) => x.state === "success" && (x.environment_url || x.target_url));
        const url = ok?.environment_url || ok?.target_url;
        if (url && /^https:\/\//.test(url)) return { url: url.replace(/\/+$/, ""), ref: d.ref, sha: d.sha, created_at: d.created_at };
      }
      return null;
    },
    async checksFor(sha) {
      try {
        const res = await cachedGet<{ workflow_runs: WorkflowRun[] }>(
          `/actions/runs?head_sha=${encodeURIComponent(sha)}&per_page=100`,
        );
        const runs = res.workflow_runs ?? [];
        const ci = runs.filter((r) => r.name === CI_WORKFLOW).sort((x, y) => (y.created_at ?? "").localeCompare(x.created_at ?? ""))[0];
        const jobs = ci
          ? (await cachedGet<{ jobs: RunJob[] }>(`/actions/runs/${ci.id}/jobs?filter=latest&per_page=100`)).jobs ?? []
          : null;
        return summarizeRequired(runs, jobs);
      } catch (err) {
        // Нет права или прогонов не видно — не ошибка команды: /work покажет «статус недоступен».
        if (err instanceof GithubError && (err.status === 403 || err.status === 404)) return null;
        throw err;
      }
    },
    async listRunners() {
      const res = await call<{ runners: GhRunner[] }>("GET", "/actions/runners?per_page=100");
      return res.runners ?? [];
    },
    async getVariable(name) {
      try {
        return (await call<{ value: string }>("GET", `/actions/variables/${encodeURIComponent(name)}`)).value;
      } catch (err) {
        if (err instanceof GithubError && err.status === 404) return null;
        throw err;
      }
    },
    async setVariable(name, value) {
      await call("PATCH", `/actions/variables/${encodeURIComponent(name)}`, { name, value });
    },
    async listQueuedJobs() {
      type Job = { id: number; status: string; labels?: string[]; created_at?: string };
      const out: QueuedJob[] = [];
      for (const status of ["queued", "in_progress"] as const) {
        const runs = await call<{ workflow_runs: { id: number }[] }>("GET", `/actions/runs?status=${status}&per_page=50`);
        for (const r of runs.workflow_runs ?? []) {
          const jobs = await call<{ jobs: Job[] }>("GET", `/actions/runs/${r.id}/jobs?filter=latest&per_page=100`);
          for (const j of jobs.jobs ?? []) {
            if (j.status === "queued" && j.created_at) out.push({ runId: r.id, jobId: j.id, labels: j.labels ?? [], createdAt: j.created_at });
          }
        }
      }
      return out;
    },
    async cancelRun(runId) {
      await call("POST", `/actions/runs/${runId}/cancel`);
    },
    async runStatus(runId) {
      try {
        return (await call<{ status: string }>("GET", `/actions/runs/${runId}`)).status;
      } catch (err) {
        if (err instanceof GithubError && err.status === 404) return null;
        throw err;
      }
    },
    async rerunFailedJobs(runId) {
      await call("POST", `/actions/runs/${runId}/rerun-failed-jobs`);
    },
    async mainHead() {
      try {
        const c = await cachedGet<{ sha: string; commit?: { committer?: { date?: string } } }>("/commits/main");
        return { sha: c.sha, at: c.commit?.committer?.date ?? null };
      } catch {
        return null;
      }
    },
  };
}
