// S3b: задание с timeoutMs больше бюджета тика /api/cron/tick не захватывается никогда (runTick берёт только задания,
// которые успевают до конца бюджета) — так «Экспорт книги» и удаление по сроку (S2d) не выполнялись при jobs_v2.
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { memoryJobStore } from "./memory-store";
import { jobRegistry } from "./registry";

const route = readFileSync(path.join(process.cwd(), "app/api/cron/tick/route.ts"), "utf8");
const budget = Number(/const BUDGET_MS = ([\d_]+);/.exec(route)?.[1]?.replaceAll("_", "") ?? NaN);

describe("реестр заданий", () => {
  it("бюджет тика прочитан из ручки", () => {
    expect(budget).toBeGreaterThan(10_000);
  });

  it("каждое задание помещается в бюджет одного тика", () => {
    const store = memoryJobStore();
    const over = jobRegistry(() => store)
      .all()
      .filter((d) => d.timeoutMs > budget)
      .map((d) => `${d.name}: ${d.timeoutMs} мс`);
    expect(over).toEqual([]);
  });
});
