// Д5a (#1241), Р0 (#1888): e2e в CI идёт четырьмя шардами (ci.yml → action e2e-scope). Проверяем настоящий скрипт action: вместе шарды
// дают все проекты Playwright, без повторов и без пустых наборов — иначе проект молча выпал бы из CI.
import { execFileSync } from "node:child_process";
import { chmodSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import config from "../playwright.config";

const action = readFileSync(".github/actions/e2e-scope/action.yml", "utf8");
const script = action.slice(action.indexOf("      run: |\n") + "      run: |\n".length).replace(/^ {8}/gm, "");
const shards = readFileSync(".github/workflows/ci.yml", "utf8").match(/shard: \[([^\]]+)\]/)![1]!.split(",").map((s) => s.trim());

/** Проекты, которые action выберет для шарда: без pr — «не PR» (полный набор), с pr — PR с такими файлами. */
function projects(shard: string, pr?: { files: string }): string[] {
  const dir = mkdtempSync(join(tmpdir(), "e2e-scope-"));
  const out = join(dir, "output");
  try {
    // подмена gh: список файлов PR — из FILES, меток нет
    writeFileSync(join(dir, "gh"), '#!/bin/sh\ncase "$2" in */files) printf "%s\\n" "$FILES" ;; esac\n');
    chmodSync(join(dir, "gh"), 0o755);
    const env = { ...process.env, PATH: `${dir}:${process.env.PATH}`, EVENT: pr ? "pull_request" : "push", PR: pr ? "1" : "", REPO: "o/r", FILES: pr?.files ?? "", SHARD: shard, GITHUB_OUTPUT: out };
    execFileSync("bash", ["-c", script], { env, stdio: "pipe" });
    const args = readFileSync(out, "utf8").match(/^args=(.*)$/m)![1]!;
    return args.split(" ").map((a) => a.replace("--project=", ""));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

describe("шарды e2e", () => {
  const all = config.projects!.map((p) => p.name!).filter((n) => n !== "setup" && n !== "voice-library"); // эти приходят зависимостью

  it("вместе дают все проекты Playwright, каждый ровно один раз", () => {
    const union = shards.flatMap((s) => projects(s));
    expect([...union].sort()).toEqual([...all].sort());
  });

  it("на PR без киоска и голоса («ядро») ни один шард не пуст", () => {
    for (const shard of shards) expect(projects(shard, { files: "lib/mail/index.ts" }).length, shard).toBeGreaterThan(0);
  });

  it("без шарда — тот же полный набор", () => {
    expect(projects("").sort()).toEqual([...all].sort());
  });

  it("неизвестный шард — ошибка, а не пустой список", () => {
    expect(() => projects("нет-такого")).toThrow();
  });
});
