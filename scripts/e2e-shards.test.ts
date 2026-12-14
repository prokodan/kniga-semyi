// Д5а (#1241): e2e в CI идёт тремя шардами (ci.yml → action e2e-scope). Проверяем настоящий скрипт action: вместе шарды
// дают все проекты Playwright, без повторов и без пустых наборов — иначе проект молча выпал бы из CI.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import config from "../playwright.config";

const action = readFileSync(".github/actions/e2e-scope/action.yml", "utf8");
const script = action.slice(action.indexOf("      run: |\n") + "      run: |\n".length).replace(/^ {8}/gm, "");
const shards = readFileSync(".github/workflows/ci.yml", "utf8").match(/shard: \[([^\]]+)\]/)![1]!.split(",").map((s) => s.trim());

/** Проекты, которые action выберет для шарда на «не PR» (полный набор). */
function projects(shard: string): string[] {
  const dir = mkdtempSync(join(tmpdir(), "e2e-scope-"));
  const out = join(dir, "output");
  try {
    execFileSync("bash", ["-c", script], { env: { ...process.env, EVENT: "push", PR: "", SHARD: shard, GITHUB_OUTPUT: out }, stdio: "pipe" });
    const args = readFileSync(out, "utf8").match(/^args=(.*)$/m)![1]!;
    return args.split(" ").map((a) => a.replace("--project=", ""));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

describe("шарды e2e", () => {
  const all = config.projects!.map((p) => p.name!).filter((n) => n !== "setup"); // setup приходит зависимостью

  it("вместе дают все проекты Playwright, каждый ровно один раз", () => {
    const union = shards.flatMap(projects);
    expect([...union].sort()).toEqual([...all].sort());
  });

  it("без шарда — тот же полный набор", () => {
    expect(projects("").sort()).toEqual([...all].sort());
  });

  it("неизвестный шард — ошибка, а не пустой список", () => {
    expect(() => projects("нет-такого")).toThrow();
  });
});
