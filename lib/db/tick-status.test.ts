import { beforeEach, describe, expect, it } from "vitest";
import type { JobStats } from "@/lib/jobs/types";
import { resetTickStatusCache, tickStatus, TICK_STATUS_TTL_MS } from "./tick-status";

// #966: health не читает очередь на каждый запрос — ответ живёт 60 с; возраст тика считается от jobs.finished_at.
const NOW = Date.parse("2026-12-10T12:00:00Z");
const stats = (over: Partial<JobStats> = {}): JobStats => ({
  ready: 2, delayed: 0, running: 0, oldestReadyMin: null, deadDay: 1, doneDay: 10, lastFinishedAt: NOW - 3 * 60_000, deadKinds: {}, ...over,
});

describe("tickStatus (health, #966)", () => {
  beforeEach(() => resetTickStatusCache());

  it("возраст последнего выполненного задания, готовые и упавшие за сутки", async () => {
    expect(await tickStatus(async () => stats(), { now: NOW })).toEqual({ age_min: 3, ready: 2, dead_day: 1 });
  });

  it("заданий не было — age_min null", async () => {
    expect(await tickStatus(async () => stats({ lastFinishedAt: null }), { now: NOW })).toMatchObject({ age_min: null });
  });

  it("кэш 60 с; fresh — мимо кэша; после TTL — заново", async () => {
    let n = 0;
    const read = async () => (n++, stats());
    await tickStatus(read, { now: NOW });
    await tickStatus(read, { now: NOW + TICK_STATUS_TTL_MS - 1 });
    expect(n).toBe(1);
    await tickStatus(read, { now: NOW + 1000, fresh: true });
    expect(n).toBe(2);
    await tickStatus(read, { now: NOW + 2 * TICK_STATUS_TTL_MS });
    expect(n).toBe(3);
  });

  it("таблицы нет (null) или сбой — null, и это не кэшируется", async () => {
    expect(await tickStatus(async () => null, { now: NOW })).toBeNull();
    expect(await tickStatus(async () => { throw new Error("x"); }, { now: NOW })).toBeNull();
    expect(await tickStatus(async () => stats(), { now: NOW + 1 })).not.toBeNull();
  });
});
