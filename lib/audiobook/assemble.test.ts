// Х1 (#1521): длинная глава — частями по шагам функции, в конце склейка без перекодирования.
import { spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { readFile, rm } from "node:fs/promises";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { MemoryObjectStore } from "@/lib/db/storage/memory";
import { makeAudio } from "@/lib/media/audiobook-fixtures";
import { measureLufs, mp4Duration } from "@/lib/media/audiobook";
import { findFfmpeg, resetFfmpegForTests, scratchDir } from "@/lib/media/ffmpeg";
import { download } from "./build-b";
import { ASSEMBLE_BASE_MS, assembleChapter, splitParts, type Seg } from "./assemble";
import { AUDIOBOOK_BUCKET, chapterPaths } from "./types";

function hasFfmpegSync(): boolean {
  for (const b of [join(process.cwd(), "node_modules/ffmpeg-static/ffmpeg"), "ffmpeg"]) {
    if (spawnSync(b, ["-version"], { stdio: "ignore" }).status === 0) return true;
  }
  return false;
}
const withFfmpeg = it.skipIf(!process.env.CI && !hasFfmpegSync());

const FAM = randomUUID();
let bin = "";
let dir = "";
beforeAll(async () => {
  resetFfmpegForTests();
  bin = (await findFfmpeg()) ?? "";
  dir = await scratchDir("ab-assemble-test");
}, 30_000);
afterAll(async () => {
  if (dir) await rm(dir, { recursive: true, force: true });
});

const seg = (est: number, key = String(est)): Seg => ({ est, key, load: async () => [] });

describe("Х1 #1521: склейка длинной главы частями", () => {
  it("части — по оценке длительности, кусок не режется; короткая глава — одна часть", () => {
    expect(splitParts([seg(400), seg(400), seg(400), seg(1000), seg(10)], 900).map((p) => p.map((s) => s.est))).toEqual([[400, 400], [400], [1000], [10]]);
    expect(splitParts([seg(60), seg(60)], 900)).toHaveLength(1);
    expect(splitParts([], 900)).toEqual([]);
  });

  withFfmpeg("по шагу на часть, затем склейка без перекодирования; длительность — сумма; части убраны", async () => {
    const files = new MemoryObjectStore();
    const src: string[] = [];
    for (let i = 0; i < 3; i++) {
      const f = join(dir, `src-${i}.m4a`);
      await makeAudio(bin, f, [{ tone: 300 + i * 100, sec: 2 }]);
      const path = `${FAM}/audiobook/ru/b/work/src-${i}.m4a`;
      await files.put(AUDIOBOOK_BUCKET, path, new Uint8Array(await readFile(f)), { contentType: "audio/mp4", upsert: true });
      src.push(path);
    }
    let loads = 0;
    const segs: Seg[] = src.map((path, i) => ({
      est: 2,
      key: path,
      load: async (d) => {
        loads++;
        const f = join(d, `l-${i}-${loads}.m4a`);
        expect(await download(files, path, f)).toBe(true);
        return [{ kind: "answer", file: f }];
      },
    }));
    const c = { familyId: FAM, lang: "ru", track: "B" as const, n: 3, title: "Глава 3" };
    const states: string[] = [];
    let r;
    for (let step = 0; step < 6; step++) {
      // срок шага — на одну часть: вторая не влезает, склейка после части — тоже
      const d = { files, now: () => Date.now(), deadline: Date.now() + ASSEMBLE_BASE_MS + 50, bin };
      r = await assembleChapter(d, c, segs, await scratchDir("ab-asm-step"), false, { partSec: 3 });
      states.push(r.state);
      if (r.state === "done") break;
    }
    expect(states).toEqual(["more", "more", "more", "done"]);
    expect(r).toMatchObject({ state: "done", parts: 3 });
    expect(loads).toBe(3); // готовые части не пересобираются
    const out = join(dir, "final.m4a");
    expect(await download(files, chapterPaths(FAM, "ru", "B", 3).m4a, out)).toBe(true);
    const sec = await mp4Duration(out);
    expect(sec).toBeGreaterThan(7);
    expect(sec).toBeLessThan(9);
    expect(Math.abs((await measureLufs(out, { timeoutMs: 30_000, bin }))! + 16)).toBeLessThan(1.5);
    const left = await files.list(AUDIOBOOK_BUCKET, `${FAM}/audiobook/ru/b/work`);
    expect(left.map((o) => o.name).filter((k) => k.includes("ch-03-"))).toEqual([]);
  }, 60_000);
});
