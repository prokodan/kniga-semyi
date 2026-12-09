import { beforeEach, describe, expect, it } from "vitest";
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
