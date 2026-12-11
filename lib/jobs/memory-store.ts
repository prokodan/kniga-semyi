// А2б: очередь в памяти — те же правила, что у таблицы jobs (./sql-store.ts, lib/db/jobs.ts). Для тестов и локального
// запуска без базы. Захват — синхронно внутри вызова (JS однопоточный), поэтому двух владельцев у задания не бывает.
import type { EnqueueRow, Job, JobStats, JobStore, KindStats } from "./types";

type Row = Job & { lastError: string | null; result: Record<string, unknown> | null; finishedAt: number | null; updatedAt: number };

let n = 0;
const id = () => `00000000-0000-4000-8000-${(++n).toString(16).padStart(12, "0")}`;

export function memoryJobStore(): JobStore & { rows: Map<string, Row> } {
  const rows = new Map<string, Row>();
  const byKey = (key: string) => [...rows.values()].find((r) => r.key === key);
  const live = (r: Row) => r.status === "queued" || r.status === "running";
  const mine = (job: Job) => {
    const r = rows.get(job.id);
    return r && r.status === "running" && r.lockedBy === job.lockedBy ? r : null;
  };
  const copy = (r: Row): Job => ({
    id: r.id,
    kind: r.kind,
    key: r.key,
    payload: structuredClone(r.payload),
    status: r.status,
    availableAt: r.availableAt,
    attempts: r.attempts,
    maxAttempts: r.maxAttempts,
    lockedBy: r.lockedBy,
    createdAt: r.createdAt,
  });

  return {
    rows,
    async enqueue(row: EnqueueRow, now) {
      if (byKey(row.key)) return "duplicate";
      const r: Row = {
        id: id(),
        kind: row.kind,
        key: row.key,
        payload: structuredClone(row.payload),
        status: "queued",
        availableAt: row.availableAt,
        attempts: 0,
        maxAttempts: row.maxAttempts,
        lockedBy: null,
        createdAt: now,
        updatedAt: now,
        lastError: null,
        result: null,
        finishedAt: null,
      };
      rows.set(r.id, r);
      return "queued";
    },
    async claim({ now, kinds, limit, leaseMs }) {
      const ready = [...rows.values()]
        .filter((r) => live(r) && r.availableAt <= now && kinds.includes(r.kind))
        .sort((a, b) => a.availableAt - b.availableAt || a.createdAt - b.createdAt)
        .slice(0, limit);
      for (const r of ready) {
        r.status = "running";
        r.attempts += 1;
        r.lockedBy = id();
        r.availableAt = now + leaseMs(r.kind);
        r.updatedAt = now;
      }
      return ready.map(copy);
    },
    async complete(job, { now, result, freeKey }) {
      const r = mine(job);
      if (!r) return false;
      r.status = "done";
      r.lockedBy = null;
      r.result = result ?? null;
      r.finishedAt = now;
      r.updatedAt = now;
      if (freeKey) r.key = `${r.key}#${r.id}`;
      return true;
    },
    async retry(job, { now, at, error, count }) {
      const r = mine(job);
      if (!r) return false;
      r.status = "queued";
      r.lockedBy = null;
      r.availableAt = at;
      r.updatedAt = now;
      if (!count) r.attempts = Math.max(0, r.attempts - 1);
      if (error) r.lastError = error;
      return true;
    },
    async dead(job, { now, error, freeKey }) {
      const r = mine(job);
      if (!r) return false;
      r.status = "dead";
      r.lockedBy = null;
      r.lastError = error;
      r.finishedAt = now;
      r.updatedAt = now;
      if (freeKey) r.key = `${r.key}#${r.id}`;
      return true;
    },
    async nextAt(kinds) {
      const q = [...rows.values()].filter((r) => r.status === "queued" && kinds.includes(r.kind)).map((r) => r.availableAt);
      return q.length ? Math.min(...q) : null;
    },
    async kindStats(kind, now): Promise<KindStats> {
      const mineKind = [...rows.values()].filter((r) => r.kind === kind);
      const pending = mineKind.filter(live);
      const dead = mineKind.filter((r) => r.status === "dead" && (r.finishedAt ?? 0) >= now - 24 * 3600_000);
      return {
        pending: pending.length,
        oldestPendingMin: pending.length ? Math.max(0, Math.floor((now - Math.min(...pending.map((r) => r.createdAt))) / 60_000)) : null,
        deadDay: dead.length,
      };
    },
    async stats(now): Promise<JobStats> {
      const all = [...rows.values()];
      const day = now - 24 * 3600_000;
      const ready = all.filter((r) => r.status === "queued" && r.availableAt <= now);
      const dead = all.filter((r) => r.status === "dead" && (r.finishedAt ?? 0) >= day);
      const deadKinds: Record<string, number> = {};
      for (const r of dead) deadKinds[r.kind] = (deadKinds[r.kind] ?? 0) + 1;
      const finished = all.map((r) => r.finishedAt).filter((x): x is number => x !== null);
      return {
        ready: ready.length,
        delayed: all.filter((r) => r.status === "queued" && r.availableAt > now).length,
        running: all.filter((r) => r.status === "running").length,
        oldestReadyMin: ready.length ? Math.floor((now - Math.min(...ready.map((r) => r.availableAt))) / 60_000) : null,
        deadDay: dead.length,
        doneDay: all.filter((r) => r.status === "done" && (r.finishedAt ?? 0) >= day).length,
        lastFinishedAt: finished.length ? Math.max(...finished) : null,
        deadKinds,
      };
    },
    async cleanup({ doneBefore, deadBefore, limit }) {
      let removed = 0;
      for (const r of [...rows.values()]) {
        if (removed >= limit) break;
        const before = doneBefore[r.kind] ?? doneBefore.default ?? 0;
        if ((r.status === "done" && (r.finishedAt ?? Infinity) < before) || (r.status === "dead" && (r.finishedAt ?? Infinity) < deadBefore)) {
          rows.delete(r.id);
          removed++;
        }
      }
      return removed;
    },
  };
}
