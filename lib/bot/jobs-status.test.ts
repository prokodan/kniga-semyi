// А2б: /status бота — строка очереди фона (jobs): длина очереди, упавшие за сутки по видам, когда работал тик.
import { describe, expect, it } from "vitest";
import type { JobStats } from "@/lib/jobs/types";
import { jobsLine, statusText } from "./v2";

const NOW = new Date("2026-12-10T10:00:00Z");
const base: JobStats = { ready: 0, delayed: 0, running: 0, oldestReadyMin: null, deadDay: 0, doneDay: 0, lastFinishedAt: null, deadKinds: {} };
const status = (jobs: JobStats | null) =>
  statusText({ now: NOW, health: null, mainHead: null, queue: null, ai: null, limits: null, limitCfg: { dbBytes: 1, storageBytes: 1 }, alerts: [], lastDigestAt: null, jobs });

describe("/status: очередь фона", () => {
  it("тик работает, всё выполнено — спокойная строка с числами", () => {
    const line = jobsLine({ ...base, doneDay: 288, lastFinishedAt: NOW.getTime() - 2 * 60_000 }, NOW);
    expect(line).toMatch(/^⚙️ Фон \(jobs\): в очереди <b>0<\/b>/);
    expect(line).toContain("упало за сутки <b>0</b>");
    expect(line).toContain("тик 2 мин назад");
  });

  it("упавшие и застрявшая очередь — 🟠, виды заданий (не id и не семьи)", () => {
    const line = jobsLine({ ...base, ready: 3, oldestReadyMin: 25, deadDay: 2, deadKinds: { "chapter.refresh": 2 }, lastFinishedAt: NOW.getTime() - 30 * 60_000 }, NOW);
    expect(line.startsWith("🟠")).toBe(true);
    expect(line).toContain("в очереди <b>3</b> (старейшее 25 мин)");
    expect(line).toContain("chapter.refresh ×2");
    expect(line).toContain("тик 30 мин назад");
  });

  it("флаг выключен (очередь пуста, тика не было) — строки нет; есть активность — есть", () => {
    expect(status(base)).not.toContain("Фон (jobs)");
    expect(status(null)).not.toContain("Фон (jobs)");
    expect(status({ ...base, lastFinishedAt: NOW.getTime() })).toContain("Фон (jobs)");
  });
});
