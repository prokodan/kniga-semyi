// /work: статус обязательных проверок PR из прогонов Actions (не из Checks API:
// у fine-grained токена нет права Checks: Read). Чистый разбор — без сети.
import type { Checks } from "./github";

/** Обязательные для слияния проверки (AGENTS.md): job в workflow `ci` и отдельный workflow `flag-line`. */
export const CI_WORKFLOW = "ci";
export const CI_JOBS = ["ci", "e2e", "e2e-prod"] as const;
export const FLAG_LINE = "flag-line";
export const REQUIRED = [...CI_JOBS, FLAG_LINE] as const;

export type WorkflowRun = {
  id: number;
  name?: string | null;
  status: string | null;
  conclusion: string | null;
  created_at?: string;
};
export type RunJob = { name: string; status: string | null; conclusion: string | null };

type State = "success" | "failure" | "pending";

const BAD = ["failure", "timed_out", "action_required", "startup_failure", "cancelled", "stale"];

export function stateOf(x: { status: string | null; conclusion: string | null }): State {
  if (x.status !== "completed") return "pending";
  return BAD.includes(x.conclusion ?? "") ? "failure" : "success";
}

/** Последний прогон workflow с таким именем (по created_at, при равенстве — больший id). */
export function latestRun(runs: WorkflowRun[], name: string): WorkflowRun | null {
  let best: WorkflowRun | null = null;
  for (const r of runs) {
    if (r.name !== name) continue;
    if (!best || (r.created_at ?? "") > (best.created_at ?? "") || ((r.created_at ?? "") === (best.created_at ?? "") && r.id > best.id)) best = r;
  }
  return best;
}

/**
 * Сводка по четырём обязательным проверкам. Нет прогонов совсем — «нет данных» (все нули).
 * Проверка, которой ещё нет среди jobs (прогон только стартовал), считается идущей.
 * Повторы job с одним именем — берём последний в списке (GitHub отдаёт filter=latest).
 */
export function summarizeRequired(runs: WorkflowRun[], ciJobs: RunJob[] | null): Checks {
  const empty: Checks = { success: 0, failure: 0, pending: 0, failed: [] };
  const ci = latestRun(runs, CI_WORKFLOW);
  const flag = latestRun(runs, FLAG_LINE);
  if (!ci && !flag) return empty;

  const states = new Map<string, State>();
  if (ci) {
    for (const j of ciJobs ?? []) if ((CI_JOBS as readonly string[]).includes(j.name)) states.set(j.name, stateOf(j));
    // jobs не пришли, но весь workflow уже красный — красными считаем недостающие, чтобы не было «⏳» вечно
    if (stateOf(ci) === "failure") for (const n of CI_JOBS) if (!states.has(n)) states.set(n, "failure");
  }
  if (flag) states.set(FLAG_LINE, stateOf(flag));

  const out: Checks = { ...empty, failed: [] };
  for (const name of REQUIRED) {
    const s = states.get(name) ?? "pending";
    out[s === "success" ? "success" : s === "failure" ? "failure" : "pending"]++;
    if (s === "failure") out.failed.push(name);
  }
  return out;
}
