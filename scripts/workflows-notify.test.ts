import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// #1535: шаг оповещения о сбое (`if: failure()`) не должен зависеть от checkout. Локальный action
// (`uses: ./.github/…`) берётся из рабочей копии — если упал сам checkout (сеть раннера), файла action.yml нет,
// и оповещение не уходит именно тогда, когда оно нужнее всего. Такие шаги шлют curl прямо из `run`.
const DIR = ".github/workflows";

type Step = { file: string; name: string; cond: string; uses: string };

function steps(file: string): Step[] {
  const out: Step[] = [];
  let cur: Step | null = null;
  for (const line of readFileSync(join(DIR, file), "utf8").split("\n")) {
    const start = line.match(/^\s*- (name|uses|run|id|if):\s*(.*)$/);
    if (start && /^\s{6}- /.test(line)) {
      if (cur) out.push(cur);
      cur = { file, name: "", cond: "", uses: "" };
    }
    if (!cur) continue;
    const kv = line.match(/^\s{6}(?:- |\s{2})(name|if|uses):\s*(.*)$/);
    if (!kv) continue;
    if (kv[1] === "name") cur.name = kv[2]!;
    if (kv[1] === "if") cur.cond = kv[2]!;
    if (kv[1] === "uses") cur.uses = kv[2]!;
  }
  if (cur) out.push(cur);
  return out;
}

describe("workflows: оповещения о сбое без checkout (#1535)", () => {
  const files = readdirSync(DIR).filter((f) => f.endsWith(".yml"));
  const all = files.flatMap(steps);

  it("разбор видит шаги с failure()", () => {
    expect(all.filter((s) => s.cond.includes("failure()")).length).toBeGreaterThan(5);
  });

  it("ни один шаг `if: failure()` не берёт локальный action", () => {
    const bad = all.filter((s) => s.cond.includes("failure()") && s.uses.startsWith("./"));
    expect(bad.map((s) => `${s.file}: ${s.name}`)).toEqual([]);
  });

  it("staging-sync: при сбое — сначала бот, затем напрямую в Telegram", () => {
    const sync = steps("staging-sync.yml").filter((s) => s.cond.includes("failure()"));
    expect(sync.map((s) => s.name)).toEqual(["Бот — staging не обновился", "Telegram — staging не обновился"]);
    expect(sync[1]!.cond).toContain("steps.bot.outputs.sent != 'true'");
  });
});
