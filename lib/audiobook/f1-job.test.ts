// Ф1 (#1620): задание сборки — новая версия подменила прежнюю → уборка файлов прежней ставится через 7 дней тем же видом
// задания со своим ключом; само задание уборки удаляет файлы в хранилище региона семьи. Шаг сборки — заглушка.
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const io = vi.hoisted(() => ({ files: null as unknown }));
vi.mock("@/lib/db/storage/server", async (orig) => ({ ...(await orig<typeof import("@/lib/db/storage/server")>()), objectStoreFor: () => io.files }));
vi.mock("./build-a", async (orig) => ({
  ...(await orig<typeof import("./build-a")>()),
  buildStepA: async () => ({ state: "ready", note: { chapters: 1 }, retire: ["__OLD__"], retireVer: 0 }),
}));
vi.mock("./index", async (orig) => ({ ...(await orig<typeof import("./index")>()), audiobookFlagOn: async () => true }));
import { audiobookStore } from "@/lib/db/audiobook";
import { MemoryObjectStore } from "@/lib/db/storage/memory";
import type { JobCtx } from "@/lib/jobs/types";
import { runAudiobookJob } from "./job";
import { AUDIOBOOK_BUCKET, chapterPaths, RETIRE_AFTER_MS } from "./types";

const ctx = (now: number): JobCtx => ({ now: () => now, deadline: now + 60_000, attempt: 1 }) as unknown as JobCtx;

describe("Ф1 #1620 · задание: уборка прежней версии", () => {
  it("готова новая версия → then: уборка через 7 дней; запуск уборки удаляет неиспользуемые файлы", async () => {
    const f = crypto.randomUUID();
    const { row } = await audiobookStore()!.ensure({ family_id: f, lang: "ru", track: "A", status: "building" });
    const old = chapterPaths(f, "ru", "A", 1, 0).m4a;
    const now = Date.parse("2026-12-20T10:00:00Z");
    const r = await runAudiobookJob({ family: f, id: row.id }, ctx(now));
    expect(r.then).toHaveLength(1);
    const spec = r.then![0]!;
    expect(spec).toMatchObject({ kind: "audiobook.build", key: `audiobook.build:${row.id}:retire:0`, runAt: now + RETIRE_AFTER_MS });
    expect(spec.payload).toMatchObject({ family: f, id: row.id, ver: 0, retire: ["__OLD__"] });

    const fl = new MemoryObjectStore();
    io.files = fl;
    await fl.put(AUDIOBOOK_BUCKET, old, new Uint8Array([1]), { contentType: "audio/mp4" });
    const done = await runAudiobookJob({ ...spec.payload!, retire: [old] }, ctx(now + RETIRE_AFTER_MS));
    expect(done.note).toMatchObject({ state: "retired", deleted: 1 });
    expect(await fl.head(AUDIOBOOK_BUCKET, old)).toBeNull();
    // чужой путь в payload — задание ничего не удаляет
    expect((await runAudiobookJob({ ...spec.payload!, retire: ["other/audiobook/ru/a/ch-01.m4a"] }, ctx(now))).note).toMatchObject({ skipped: "retire_payload" });
  });
});
