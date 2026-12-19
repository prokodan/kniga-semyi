// Х1 (#1569, #1567): сторож аудиокниг — потерянные строки снова в очередь, готовая B дособирается после новых ответов.
import { describe, expect, it } from "vitest";
import type { EnqueueSpec } from "@/lib/jobs/types";
import { MemoryAudiobookStore } from "./store";
import { SWEEP_STALE_MS, sweepAudiobooks } from "./sweep";
import { chapterSkeleton } from "./build-b";
import type { TrackBPlan } from "./plan";

const FAM = "11111111-1111-4111-8111-111111111111";
const plan = (paths: string[]): TrackBPlan => ({
  lang: "ru",
  answers: paths.length,
  chapters: [{ n: 1, id: "roots", blocks: ["roots"], label: "Глава 1.", intro: ["Глава 1."], items: [{ storyId: FAM, lang: "ru", question: [], answers: paths.map((path, part) => ({ path, part, storyId: FAM, durationSec: 5 })) }] }],
});

describe("Х1 сторож аудиокниг", () => {
  it("потерянная строка «в очереди» — снова задание; свежая и с выключенным флагом — нет", async () => {
    const store = new MemoryAudiobookStore();
    const lost = (await store.ensure({ family_id: FAM, lang: "ru", track: "A", status: "queued" })).row;
    const fresh = (await store.ensure({ family_id: FAM, lang: "ko", track: "A", status: "queued" })).row;
    const t0 = Date.parse(lost.updated_at);
    // старим одну строку
    store.rows.get(lost.id)!.updated_at = new Date(t0 - SWEEP_STALE_MS - 60_000).toISOString();
    const q: EnqueueSpec[] = [];
    const deps = (on: boolean) => ({ store, region: null, now: t0, flagOn: async () => on, plan: async () => plan([]), enqueue: async (s: EnqueueSpec) => (q.push(s), "queued" as const), jobKind: "audiobook.build", jobKey: (id: string) => `audiobook.build:${id}` });
    expect(await sweepAudiobooks(deps(false))).toEqual({ requeued: 0, refreshed: 0 });
    expect(await sweepAudiobooks(deps(true))).toEqual({ requeued: 1, refreshed: 0 });
    expect(q.map((s) => s.payload?.id)).toEqual([lost.id]);
    expect(fresh.id).not.toBe(lost.id);
  });

  it("готовая B: новый ответ — снова в очереди (готовые главы с тем же составом остаются); без изменений — нет", async () => {
    const store = new MemoryAudiobookStore();
    const row = (await store.ensure({ family_id: FAM, lang: "ru", track: "B", status: "ready" })).row;
    const p1 = plan([`${FAM}/a/0.webm`]);
    const chapters = chapterSkeleton({ chapters: [] }, p1).chapters.map((c) => ({ ...c, done: true }));
    await store.update(FAM, row.id, { chapters }, ["ready"]);
    const r = store.rows.get(row.id)!;
    const later = Date.parse(r.updated_at) + 7 * 3_600_000;
    const q: EnqueueSpec[] = [];
    const deps = (p: TrackBPlan, now: number) => ({ store, region: null, now, flagOn: async () => true, plan: async () => p, enqueue: async (s: EnqueueSpec) => (q.push(s), "queued" as const), jobKind: "audiobook.build", jobKey: (id: string) => id });
    expect(await sweepAudiobooks(deps(p1, later))).toEqual({ requeued: 0, refreshed: 0 });
    expect((await store.get(FAM, row.id))!.status).toBe("ready");
    const r2 = store.rows.get(row.id)!;
    expect(await sweepAudiobooks(deps(plan([`${FAM}/a/0.webm`, `${FAM}/a/1.webm`]), Date.parse(r2.updated_at) + 7 * 3_600_000))).toEqual({ requeued: 0, refreshed: 1 });
    expect((await store.get(FAM, row.id))!.status).toBe("queued");
    expect(q).toHaveLength(1);
  });
});
