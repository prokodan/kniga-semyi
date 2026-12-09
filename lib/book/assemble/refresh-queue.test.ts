import { describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { refreshQueueEmpty, runRefreshQueue } from "./refresh";

vi.mock("server-only", () => ({}));

// А1г № 2: таймер kick при пустой очереди пересборки делает один запрос count вместо delete + выборки созревших.
function recordingDb(opts: { count: number; countError?: boolean }) {
  const log: string[] = [];
  const db = {
    from(table: string) {
      let op = "select";
      const q: Record<string, unknown> = {};
      const chain = () => q;
      for (const m of ["select", "delete", "lt", "lte", "eq", "or", "order", "limit", "match"]) {
        q[m] = (...a: unknown[]) => {
          if (m === "delete") op = "delete";
          if (m === "select" && (a[1] as { head?: boolean } | undefined)?.head) op = "count";
          return chain();
        };
      }
      q.then = (res: (v: unknown) => unknown) => {
        log.push(`${table}.${op}`);
        return Promise.resolve(
          op === "count" ? { data: null, count: opts.count, error: opts.countError ? { message: "boom" } : null } : { data: [], error: null },
        ).then(res);
      };
      return q;
    },
  } as unknown as SupabaseClient;
  return { db, log };
}

describe("очередь пересборки в тике kick (А1г № 2)", () => {
  it("пустая очередь — один запрос count, без delete и выборки", async () => {
    const { db, log } = recordingDb({ count: 0 });
    expect(await refreshQueueEmpty(db)).toBe(true);
    log.length = 0;
    const r = await runRefreshQueue(db, "https://x.test", "s");
    expect(r).toEqual({ closed: 0, fired: 0, skipped: true });
    expect(log).toEqual(["chapter_refresh.count"]);
  });

  it("в очереди есть строки — прежний путь: count, delete брошенных, выборка созревших", async () => {
    const { db, log } = recordingDb({ count: 2 });
    const r = await runRefreshQueue(db, "https://x.test", "s");
    expect(r.skipped).toBe(false);
    expect(log).toEqual(["chapter_refresh.count", "chapter_refresh.delete", "chapter_refresh.select"]);
  });

  it("сбой count — не пропускаем работу (идём прежним путём)", async () => {
    const { db, log } = recordingDb({ count: 0, countError: true });
    expect(await refreshQueueEmpty(db)).toBe(false);
    const r = await runRefreshQueue(db, "https://x.test", "s");
    expect(r.skipped).toBe(false);
    expect(log).toContain("chapter_refresh.delete");
  });

  it("dryRun — ни одного запроса, как раньше", async () => {
    const { db, log } = recordingDb({ count: 5 });
    expect(await runRefreshQueue(db, "https://x.test", "s", { dryRun: true })).toEqual({ closed: 0, fired: 0, skipped: false });
    expect(log).toEqual([]);
  });
});
