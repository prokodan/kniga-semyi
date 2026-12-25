// #1925: подстраховка таймера и главы, которые ждут бюджета ИИ: свой счёт, раз в час, без failed и без траты попыток.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryPipelineOps } from "@/lib/db/pipeline/memory";
import type { StoryStatus } from "@/lib/types";
import { BUDGET_WAIT, STORAGE_WAIT } from "./wait-mark";

vi.mock("server-only", () => ({}));
let ops = new MemoryPipelineOps();
vi.mock("@/lib/db/pipeline", () => ({ pipelineOps: () => ops }));
import { runKick } from "./kick";

const NOW = Date.now();
const ago = (min: number) => new Date(NOW - min * 60_000).toISOString();
function add(id: string, o: { status?: StoryStatus; error?: string | null; min: number; tries?: number }) {
  ops.stories.set(id, { id, family_id: "f1", status: o.status ?? "editing", kick_attempts: o.tries ?? 0, parent_story_id: null, error: o.error ?? null, updated_at: ago(o.min), created_at: ago(o.min + 10), step_started_at: null });
}

describe("runKick", () => {
  const called: string[] = [];
  let reply: Record<string, unknown> = {};
  beforeEach(() => {
    ops = new MemoryPipelineOps();
    called.length = 0;
    vi.stubEnv("CRON_SECRET", "test-cron-secret");
    vi.stubGlobal("fetch", async (url: string) => {
      called.push(url.split("/").at(-2)!);
      return Response.json(reply);
    });
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("ждёт бюджета: пробуем раз в час, счётчик попыток не растёт, failed не ставим", async () => {
    reply = { ran: "edit", status: "editing", queued: true, waiting: "budget" };
    add("old", { error: BUDGET_WAIT, min: 61, tries: 3 });
    add("recent", { error: BUDGET_WAIT, min: 30 });
    const r = await runKick("https://site.test", { now: NOW });
    expect(called).toEqual(["old"]);
    expect(r).toMatchObject({ found: 1, kicked: 1, failed: 0 });
    expect(ops.stories.get("old")).toMatchObject({ status: "editing", kick_attempts: 3 });
  });

  it("много ждущих бюджета не вытесняют застрявшие", async () => {
    reply = { ran: "edit", status: "translating" };
    for (let i = 0; i < 20; i++) add(`b${i}`, { error: BUDGET_WAIT, min: 200 + i });
    add("stuck", { min: 6 });
    await runKick("https://site.test", { now: NOW });
    expect(called).toContain("stuck");
    expect(called.length).toBeLessThanOrEqual(8);
  });

  it("#1914: хранилище не отвечало три попытки подряд → failed с этой причиной, дальше — поздние попытки", async () => {
    add("s", { status: "transcribing", error: STORAGE_WAIT, min: 6, tries: 3 });
    const r = await runKick("https://site.test", { now: NOW });
    expect(r.failed).toBe(1);
    expect(ops.stories.get("s")!.error).toContain("хранилище записей не отвечало");
  });
});
