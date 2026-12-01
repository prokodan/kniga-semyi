import "server-only";
// #355 (docs/v2/QUALITY_LOOP.md §3.4–3.5): данные вкладок «Изменения» и «История» — quality_proposals + находки (staging,
// service-ключ) и PR в GitHub (REST). Слияние и закрытие PR — только токеном QUALITY_MERGE_TOKEN из Vercel Env
// (fine-grained: этот репозиторий, Pull requests + Contents — read and write). Читать PR и проверки можно и GITHUB_TOKEN
// сайта, и без токена (репозиторий публичный).
import { getDbOrNull } from "@/lib/db";
import { rejectedFindingsPatch, type FindingComponent, type FindingSeverity, type QualityProposal, type RejectFindings } from "@/lib/quality/findings";
import type { CheckState, PrState } from "@/lib/quality/proposal-eval";

const REPO = process.env.GITHUB_REPO ?? "prokodan/kniga-semyi";

const P_COLS =
  "id, pair, findings, components, branch, pr_number, pr_url, files, issues, summary, eval_before, eval_after, status, reject_reason, trigger, run_id, error, created_at, updated_at";

export interface FindingBrief {
  id: string;
  pair: string;
  component: FindingComponent;
  severity: FindingSeverity;
  summary: string;
  count: number;
  feedback_ids: string[];
  /** #465: «было → стало» в карточке PR */
  fix?: { wrong?: string; right?: string } | null;
}

type G = { __proposalsMemory?: QualityProposal[]; __findingsMemory?: { id: string; status: string; proposal_id: string | null }[] };

/** Предложения (новые сверху) и их находки. Без базы — память (локально; пусто, пока сами не положите). */
export async function loadProposals(opts: { pair?: string; statuses?: string[]; limit?: number } = {}): Promise<{
  proposals: QualityProposal[];
  findings: Map<string, FindingBrief>;
  memory: boolean;
}> {
  const db = getDbOrNull();
  if (!db) {
    const g = globalThis as G;
    const all = (g.__proposalsMemory ??= []).filter((p) => (!opts.pair || p.pair === opts.pair) && (!opts.statuses || opts.statuses.includes(p.status)));
    return { proposals: all.slice(0, opts.limit ?? 50), findings: new Map(), memory: true };
  }
  let q = db.from("quality_proposals").select(P_COLS).order("created_at", { ascending: false }).limit(opts.limit ?? 50);
  if (opts.pair) q = q.eq("pair", opts.pair);
  if (opts.statuses?.length) q = q.in("status", opts.statuses);
  const { data, error } = await q;
  if (error) throw new Error(`quality_proposals: ${error.message}`);
  const proposals = (data ?? []) as QualityProposal[];
  const ids = [...new Set(proposals.flatMap((p) => p.findings ?? []))];
  const findings = new Map<string, FindingBrief>();
  for (let i = 0; i < ids.length; i += 100) {
    const { data: fs, error: e2 } = await db
      .from("quality_findings")
      .select("id, pair, component, severity, summary, count, feedback_ids, fix")
      .in("id", ids.slice(i, i + 100));
    if (e2) throw new Error(`quality_findings: ${e2.message}`);
    for (const f of (fs ?? []) as FindingBrief[]) findings.set(f.id, { ...f, feedback_ids: f.feedback_ids ?? [] });
  }
  return { proposals, findings, memory: false };
}

export async function getProposal(id: string): Promise<QualityProposal | null> {
  const db = getDbOrNull();
  if (!db) return ((globalThis as G).__proposalsMemory ?? []).find((p) => p.id === id) ?? null;
  const { data, error } = await db.from("quality_proposals").select(P_COLS).eq("id", id).maybeSingle();
  if (error) throw new Error(`quality_proposals: ${error.message}`);
  return (data as QualityProposal | null) ?? null;
}

export async function updateProposal(id: string, patch: Partial<Pick<QualityProposal, "status" | "reject_reason" | "error">>): Promise<void> {
  const db = getDbOrNull();
  if (!db) {
    const p = ((globalThis as G).__proposalsMemory ?? []).find((x) => x.id === id);
    if (p) Object.assign(p, patch, { updated_at: new Date().toISOString() });
    return;
  }
  const { error } = await db.from("quality_proposals").update(patch).eq("id", id);
  if (error) throw new Error(`quality_proposals: ${error.message}`);
}

/**
 * #388: находки отклонённого предложения → скрыть (dismissed) или вернуть в новые (new, proposal_id = null).
 * Трогаем только находки, что ещё привязаны к этому предложению (уже ушедшие в новое — не трогаем). Возвращает, сколько.
 */
export async function releaseFindings(proposal: Pick<QualityProposal, "id" | "findings">, choice: RejectFindings): Promise<number> {
  const ids = proposal.findings ?? [];
  if (!ids.length) return 0;
  const patch = rejectedFindingsPatch(choice);
  const db = getDbOrNull();
  if (!db) {
    let n = 0;
    for (const f of (globalThis as G).__findingsMemory ?? [])
      if (ids.includes(f.id) && f.proposal_id === proposal.id) {
        Object.assign(f, patch);
        n++;
      }
    return n;
  }
  const { data, error } = await db.from("quality_findings").update(patch).in("id", ids).eq("proposal_id", proposal.id).select("id");
  if (error) throw new Error(`quality_findings: ${error.message}`);
  return (data ?? []).length;
}

/** Сколько отзывов за находками предложения (уникальные отзывы; у находки без списка — её count). */
export function reviewsOf(p: Pick<QualityProposal, "findings">, findings: Map<string, FindingBrief>): number {
  const ids = new Set<string>();
  let extra = 0;
  for (const id of p.findings ?? []) {
    const f = findings.get(id);
    if (!f) continue;
    if (f.feedback_ids.length) for (const x of f.feedback_ids) ids.add(x);
    else extra += f.count || 1;
  }
  return ids.size + extra;
}

// ---------------- GitHub ----------------

/** Токен слияния — только он может «Одобрить» и закрыть PR. */
export const mergeToken = () => process.env.QUALITY_MERGE_TOKEN?.trim() || "";
const readToken = () => mergeToken() || process.env.GITHUB_TOKEN?.trim() || "";

async function gh<T>(method: string, path: string, opts: { body?: unknown; token?: string } = {}): Promise<T> {
  const token = opts.token ?? readToken();
  const res = await fetch(`https://api.github.com/repos/${REPO}${path}`, {
    method,
    cache: "no-store",
    headers: {
      accept: "application/vnd.github+json",
      "x-github-api-version": "2022-11-28",
      "user-agent": "kniga-semyi-quality-changes",
      ...(token ? { authorization: `Bearer ${token}` } : {}),
      ...(opts.body ? { "content-type": "application/json" } : {}),
    },
    body: opts.body ? JSON.stringify(opts.body) : undefined,
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) {
    let msg = res.statusText;
    try {
      msg = ((await res.json()) as { message?: string }).message ?? msg;
    } catch {}
    throw new Error(`GitHub ${res.status}: ${msg}`.slice(0, 200));
  }
  return (res.status === 204 ? undefined : await res.json()) as T;
}

export async function prState(n: number): Promise<PrState> {
  const pr = await gh<{ state: "open" | "closed"; merged: boolean; draft: boolean; head: { sha: string }; mergeable: boolean | null }>("GET", `/pulls/${n}`);
  return { state: pr.state, merged: pr.merged, draft: pr.draft, head_sha: pr.head.sha, mergeable: pr.mergeable };
}

export async function prChecks(sha: string): Promise<CheckState[]> {
  const r = await gh<{ check_runs: { id: number; name: string; status: string; conclusion: string | null }[] }>("GET", `/commits/${sha}/check-runs?per_page=100`);
  // старые сверху → latestCheck берёт последний запуск с этим именем
  return [...r.check_runs].sort((a, b) => a.id - b.id).map((c) => ({ name: c.name, status: c.status, conclusion: c.conclusion }));
}

/** PR и проверки последнего коммита; ошибка GitHub → null (кнопка неактивна с причиной). */
export async function prInfo(n: number | null): Promise<{ pr: PrState | null; checks: CheckState[] | null }> {
  if (!n) return { pr: null, checks: null };
  try {
    const pr = await prState(n);
    const checks = await prChecks(pr.head_sha).catch(() => null);
    return { pr, checks };
  } catch (e) {
    console.error("[admin/quality/changes] GitHub:", e instanceof Error ? e.message : e);
    return { pr: null, checks: null };
  }
}

/** «Одобрить» = слить PR (squash), только если голова всё ещё та, что проверили. */
export async function mergePr(n: number, sha: string, title: string): Promise<void> {
  const token = mergeToken();
  if (!token) throw new Error("нет QUALITY_MERGE_TOKEN");
  await gh("PUT", `/pulls/${n}/merge`, { token, body: { merge_method: "squash", sha, commit_title: `${title} (#${n})`.slice(0, 250) } });
}

/** «Отклонить» = комментарий с причиной + PR закрыт. */
export async function closePr(n: number, reason: string): Promise<void> {
  const token = mergeToken();
  if (!token) throw new Error("нет QUALITY_MERGE_TOKEN");
  await gh("POST", `/issues/${n}/comments`, { token, body: { body: `✖️ Отклонено во вкладке «Изменения» (/admin/quality/changes): ${reason}` } });
  await gh("PATCH", `/pulls/${n}`, { token, body: { state: "closed" } });
}
