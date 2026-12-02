import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { isOtkMode, loadCalibration, readResults, runOtkMode } from "./cli";
import { fakeBook } from "./fixtures";
import { buildQualityReport } from "./report";

const dir = () => mkdtempSync(path.join(tmpdir(), "otk-"));
const win = ["chapter", "chapter", "tie", "chapter", "tie", "chapter", "chapter", "tie"] as const;

describe("ОТК: режимы CLI", () => {
  it("режимы: quick, full, rescore, ab, calibrate", () => {
    for (const m of ["quick", "full", "rescore", "ab", "calibrate"]) expect(isOtkMode(m)).toBe(true);
    expect(isOtkMode("fast")).toBe(false);
    expect(isOtkMode(undefined)).toBe(false);
  });

  it("readResults: папка с <личность>.json, артефакт {results}, массив и один результат", () => {
    const d = dir();
    const a = fakeBook("a", win);
    const b = fakeBook("b", win);
    mkdirSync(path.join(d, "results"));
    writeFileSync(path.join(d, "results", "a.json"), JSON.stringify(a));
    writeFileSync(path.join(d, "results", "b.json"), JSON.stringify(b));
    writeFileSync(path.join(d, "results", "notes.txt"), "не результат");
    writeFileSync(path.join(d, "artifact.json"), JSON.stringify({ mode: "full", results: [a, b] }));
    writeFileSync(path.join(d, "array.json"), JSON.stringify([a]));
    expect(readResults(path.join(d, "results"))).toHaveLength(2);
    expect(readResults(path.join(d, "artifact.json"))).toHaveLength(2);
    expect(readResults(path.join(d, "array.json"))).toHaveLength(1);
    expect(readResults(path.join(d, "results", "a.json"))).toHaveLength(1);
    expect(() => readResults(path.join(d, "nope"))).toThrow(/нет файла/);
  });

  it("rescore: вердикт по артефакту — тот же, что у отчёта прогона, и без единого вызова ИИ", async () => {
    const d = dir();
    const books = [fakeBook("a", win), fakeBook("b", win)];
    writeFileSync(path.join(d, "full.json"), JSON.stringify({ results: books }));
    const code = await runOtkMode({ mode: "rescore", from: path.join(d, "full.json"), out: path.join(d, "rescore.md"), strict: true });
    expect(code).toBe(0);
    const artifact = JSON.parse(readFileSync(path.join(d, "rescore.json"), "utf8")) as { verdict: string; results: unknown[] };
    expect(artifact.verdict).toBe(buildQualityReport(books, { calibration: loadCalibration() }).verdict);
    expect(artifact.results).toHaveLength(2);
    expect(readFileSync(path.join(d, "rescore.md"), "utf8")).toContain("без вызовов ИИ");
    expect(readFileSync(path.join(d, "rescore.html"), "utf8")).toContain("Паспорт качества книги");
    // «хуже» со --strict — код выхода 1 (ворота в CI)
    const lose = Array.from({ length: 8 }, () => "stories" as const);
    writeFileSync(path.join(d, "bad.json"), JSON.stringify({ results: [fakeBook("a", lose), fakeBook("b", lose)] }));
    expect(await runOtkMode({ mode: "rescore", from: path.join(d, "bad.json"), out: path.join(d, "bad.md"), strict: true })).toBe(1);
  });

  it("калибровка: нет файла, битый файл или запасная — null (ворота скажут «не откалибровано»)", () => {
    const d = dir();
    expect(loadCalibration(path.join(d, "none.json"))).toBeNull();
    writeFileSync(path.join(d, "bad.json"), "{");
    expect(loadCalibration(path.join(d, "bad.json"))).toBeNull();
    writeFileSync(path.join(d, "fallback.json"), JSON.stringify({ source: "fallback", chapters: 0, repeats: 0, sd: 0, flipShare: 0 }));
    expect(loadCalibration(path.join(d, "fallback.json"))).toBeNull();
    writeFileSync(path.join(d, "ok.json"), JSON.stringify({ source: "measured", chapters: 6, repeats: 3, sd: 0.2, flipShare: 0.3 }));
    expect(loadCalibration(path.join(d, "ok.json"))).toMatchObject({ sd: 0.2 });
  });

  it("калибровка в репозитории — замер, а не запасное число: судья, дата, σ и ссылка на прогон", () => {
    const c = loadCalibration();
    expect(c).not.toBeNull();
    expect(c).toMatchObject({ source: "measured", judge: expect.any(String), measuredAt: expect.stringMatching(/^20\d\d-/), run: expect.stringContaining("/actions/runs/") });
    expect(c!.chapters).toBeGreaterThanOrEqual(5);
    expect(c!.repeats).toBeGreaterThanOrEqual(3);
    expect(c!.sd).toBeGreaterThan(0);
    expect(c!.sd).toBeLessThan(0.5);
  });
});
