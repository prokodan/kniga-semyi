// А1 (#1519): звук аудиокниги настоящим ffmpeg (ffmpeg-static или PATH; нет — тесты с ffmpeg пропускаются вне CI):
// чистка ответа (паузы > 1,5 с ужимаются), глава (порядок кусков, −16 LUFS, m4a + mp3), .m4b с метками глав.
import { spawnSync } from "node:child_process";
import { readFile, rm } from "node:fs/promises";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { makeAudio } from "./audiobook-fixtures";
import {
  AB_LUFS,
  answerFilter,
  buildChapterAudio,
  buildM4b,
  chapterArgs,
  chaptersMeta,
  cleanAnswer,
  concatLine,
  measureLufs,
  metaEscape,
  mp4Duration,
} from "./audiobook";
import { findFfmpeg, resetFfmpegForTests, runFfmpeg, scratchDir } from "./ffmpeg";

function hasFfmpegSync(): boolean {
  for (const b of [join(process.cwd(), "node_modules/ffmpeg-static/ffmpeg"), "ffmpeg"]) {
    if (spawnSync(b, ["-version"], { stdio: "ignore" }).status === 0) return true;
  }
  return false;
}
const withFfmpeg = it.skipIf(!process.env.CI && !hasFfmpegSync());

let bin = "";
let dir = "";
beforeAll(async () => {
  resetFfmpegForTests();
  bin = (await findFfmpeg()) ?? "";
  dir = await scratchDir("ab-test");
}, 30_000);
afterAll(async () => {
  if (dir) await rm(dir, { recursive: true, force: true });
});

describe("А1 аргументы ffmpeg (чистые)", () => {
  it("шумоподавление — только у ответа B; паузы > 1,5 с — silenceremove; без сетевых протоколов", () => {
    expect(answerFilter({ denoise: true })).toContain("afftdn");
    expect(answerFilter({ denoise: false })).not.toContain("afftdn");
    expect(answerFilter({ denoise: true })).toContain("stop_duration=1.5");
    const args = chapterArgs([{ kind: "clip", file: "/x/q.mp3" }, { kind: "answer", file: "/x/a.m4a" }], { m4a: "/x/c.m4a", mp3: "/x/c.mp3" }, { title: "Глава 1", track: 1 });
    expect(args.filter((a) => a === "-protocol_whitelist").length).toBe(2);
    expect(args.join(" ")).toContain(`loudnorm=I=${AB_LUFS}`);
    expect(args).toContain("libmp3lame");
    expect(() => chapterArgs([], { m4a: "a", mp3: "b" }, { title: "", track: 1 })).toThrow();
  });

  it("метки глав: время подряд, экранирование ffmetadata", () => {
    expect(metaEscape("a=b;c#d\\e\nf")).toBe("a\\=b\\;c\\#d\\\\e f");
    const m = chaptersMeta("Книга", [{ title: "Глава 1. Корни", durationSec: 10 }, { title: "Глава 2", durationSec: 5.5 }]);
    expect(m.startsWith(";FFMETADATA1\n")).toBe(true);
    expect(m).toContain("START=0\nEND=10000\ntitle=Глава 1. Корни");
    expect(m).toContain("START=10000\nEND=15500");
    expect(concatLine("/t/it's.m4a")).toBe("file '/t/it'\\''s.m4a'");
  });
});

describe("А1 сборка звука (ffmpeg)", () => {
  withFfmpeg("ответ: пауза 4 с ужимается до 1,5 с, шум не мешает; длительность ≈ 1 + 1,5 + 2", async () => {
    const src = join(dir, "ans.webm");
    await makeAudio(bin, src, [{ tone: 300, sec: 1 }, { silence: 4 }, { tone: 300, sec: 2 }], { noise: true });
    const out = join(dir, "ans.clean.m4a");
    const d = await cleanAnswer(src, out, { timeoutMs: 30_000 });
    expect(d).toBeGreaterThan(4.2);
    expect(d).toBeLessThan(5.0);
  });

  withFfmpeg("глава: клип + ответ → m4a и mp3, −16 LUFS ± 1,5, длительность = сумма с паузами; .m4b с двумя главами по порядку", async () => {
    const clip = join(dir, "q.mp3");
    const a1 = join(dir, "a1.m4a");
    const a2 = join(dir, "a2.m4a");
    await makeAudio(bin, clip, [{ tone: 880, sec: 1, gain: 0.05 }]);
    await makeAudio(bin, a1, [{ tone: 220, sec: 3, gain: 0.8 }]);
    await makeAudio(bin, a2, [{ tone: 440, sec: 2, gain: 0.1 }]);
    const ch1 = { m4a: join(dir, "ch1.m4a"), mp3: join(dir, "ch1.mp3") };
    const ch2 = { m4a: join(dir, "ch2.m4a"), mp3: join(dir, "ch2.mp3") };
    const d1 = await buildChapterAudio([{ kind: "clip", file: clip }, { kind: "answer", file: a1 }], ch1, { title: "Глава 1", track: 1 }, { timeoutMs: 60_000 });
    const d2 = await buildChapterAudio([{ kind: "clip", file: clip }, { kind: "answer", file: a2 }], ch2, { title: "Глава 2", track: 2 }, { timeoutMs: 60_000 });
    expect(d1).toBeGreaterThan(1 + 3 + 1.0);
    expect(d1).toBeLessThan(1 + 3 + 1.6);
    expect(d2).toBeGreaterThan(1 + 2 + 1.0);
    expect((await readFile(ch1.mp3)).subarray(0, 3).toString("latin1")).toBe("ID3");
    for (const f of [ch1.m4a, ch2.m4a, ch1.mp3]) {
      const lufs = await measureLufs(f, { timeoutMs: 30_000 });
      expect(lufs).not.toBeNull();
      expect(Math.abs(lufs! - AB_LUFS)).toBeLessThanOrEqual(1.5);
    }
    const book = join(dir, "book.m4b");
    const total = await buildM4b(dir, [{ title: "Глава 1", durationSec: d1, file: ch1.m4a }, { title: "Глава 2", durationSec: d2, file: ch2.m4a }], "Аудиокнига", book, { timeoutMs: 60_000 });
    expect(Math.abs(total - (d1 + d2))).toBeLessThan(0.3);
    expect(await mp4Duration(book)).toBeCloseTo(total, 3);
    // метки глав — ffmetadata из .m4b обратно
    const meta = join(dir, "back.meta");
    await runFfmpeg(bin, ["-hide_banner", "-loglevel", "error", "-i", book, "-f", "ffmetadata", "-y", meta], 30_000);
    const back = await readFile(meta, "utf8");
    const titles = [...back.matchAll(/^title=(.*)$/gm)].map((m) => m[1]);
    expect(titles).toEqual(expect.arrayContaining(["Глава 1", "Глава 2"]));
    expect(titles.indexOf("Глава 1")).toBeLessThan(titles.indexOf("Глава 2"));
    expect((back.match(/\[CHAPTER\]/g) ?? []).length).toBe(2);
  }, 60_000);
});
