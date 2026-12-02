import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { isOtkMode, loadCalibration, mergeOtkParts, readResults, runOtkMode } from "./cli";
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
    // «хуже» или красный критерий-ворота со --strict — код выхода 1 (ворота в CI)
    const lost = fakeBook("a", win);
    lost.facts = { found: 8, distorted: 0, lost: 1, lostInAssembly: ["год"] };
    writeFileSync(path.join(d, "lost.json"), JSON.stringify({ results: [lost, fakeBook("b", win)] }));
    expect(await runOtkMode({ mode: "rescore", from: path.join(d, "lost.json"), out: path.join(d, "lost.md"), strict: true })).toBe(1);
    expect(await runOtkMode({ mode: "rescore", from: path.join(d, "lost.json"), out: path.join(d, "lost.md") })).toBe(0);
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

  it("матрица Actions: части личностей → один отчёт; частей ОТК нет — null (прежний отчёт); нет личности — код 1", () => {
    const d = dir();
    const parts = path.join(d, "parts");
    mkdirSync(parts);
    // так пишет задача личности: артефакт её прогона с одним результатом
    writeFileSync(path.join(parts, "a.json"), JSON.stringify({ mode: "full", results: [fakeBook("a", win)] }));
    writeFileSync(path.join(parts, "b.json"), JSON.stringify({ mode: "full", results: [fakeBook("b", win)] }));
    writeFileSync(path.join(parts, "a.md"), "отчёт личности");
    const out = path.join(d, "assembler.md");
    expect(mergeOtkParts({ parts, out, json: path.join(d, "assembler.json"), order: ["a", "b"] })).toBe(0);
    expect(readFileSync(out, "utf8")).toContain("ОТК книги — 🟢 лучше");
    expect(readFileSync(path.join(d, "assembler.html"), "utf8")).toContain("Паспорт качества книги");
    expect((JSON.parse(readFileSync(path.join(d, "assembler.json"), "utf8")) as { results: unknown[] }).results).toHaveLength(2);
    expect(mergeOtkParts({ parts, out, json: path.join(d, "assembler.json"), order: ["a", "b", "c"] })).toBe(1);
    expect(readFileSync(out, "utf8")).toContain("Нет личностей: c");
    // прогон без --mode: части прежнего формата
    const legacy = path.join(d, "legacy");
    mkdirSync(legacy);
    writeFileSync(path.join(legacy, "a.json"), JSON.stringify({ startedAt: "x", runs: [{ persona: "a" }] }));
    expect(mergeOtkParts({ parts: legacy, out, json: path.join(d, "x.json") })).toBeNull();
    expect(mergeOtkParts({ parts: path.join(d, "none"), out, json: path.join(d, "x.json") })).toBeNull();
  });
});
