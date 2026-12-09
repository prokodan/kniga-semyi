import { beforeEach, describe, expect, it } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { CRON_STATUS_TTL_MS, cronKickStatus, resetCronStatusCache } from "./cron-status";

// А1г № 3: health не зовёт rpc cron_kick_status на каждый запрос — ответ живёт 60 с.
function fakeDb(reply: () => { data?: unknown; error?: { code?: string } | null } | Promise<never>) {
  const calls = { n: 0 };
  const db = {
    rpc: async (name: string) => {
      expect(name).toBe("cron_kick_status");
      calls.n++;
      return reply();
    },
  } as unknown as SupabaseClient;
  return { db, calls };
}

describe("cronKickStatus (health, А1г № 3)", () => {
  beforeEach(() => resetCronStatusCache());

  it("серия запросов health за минуту — один rpc; через минуту — второй", async () => {
    const { db, calls } = fakeDb(() => ({ data: { pg_cron: true, scheduled: true }, error: null }));
    const t0 = 1_000_000;
    for (let i = 0; i < 30; i++) expect(await cronKickStatus(db, { now: t0 + i * 1_000 })).toEqual({ pg_cron: true, scheduled: true });
    expect(calls.n).toBe(1);
    await cronKickStatus(db, { now: t0 + CRON_STATUS_TTL_MS + 1 });
    expect(calls.n).toBe(2);
  });

  it("fresh (?deep=1) читает без кэша", async () => {
    const { db, calls } = fakeDb(() => ({ data: { pg_cron: true }, error: null }));
    await cronKickStatus(db, { now: 1 });
    await cronKickStatus(db, { now: 2, fresh: true });
    expect(calls.n).toBe(2);
  });

  it("ошибка rpc и сбой сети не кэшируются и отдают код, как раньше", async () => {
    const bad = fakeDb(() => ({ data: null, error: { code: "42501" } }));
    expect(await cronKickStatus(bad.db, { now: 1 })).toEqual({ error: "42501" });
    expect(await cronKickStatus(bad.db, { now: 2 })).toEqual({ error: "42501" });
    expect(bad.calls.n).toBe(2);
    const down = fakeDb(() => Promise.reject(new Error("boom")));
    expect(await cronKickStatus(down.db, { now: 3 })).toEqual({ error: "fetch_failed" });
  });
});
