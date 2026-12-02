import { describe, expect, it } from "vitest";
import { percentile, summarizeEvents, SYNTH_TARGET } from "./metrics";

describe("#593 замер озвучки", () => {
  it("перцентиль: медиана и 90-й по возрастанию, пусто — null", () => {
    expect(percentile([], 0.5)).toBeNull();
    expect(percentile([5], 0.9)).toBe(5);
    const v = [10, 1, 9, 2, 8, 3, 7, 4, 6, 5];
    expect(percentile(v, 0.5)).toBe(5);
    expect(percentile(v, 0.9)).toBe(9);
    expect(v[0]).toBe(10); // вход не меняется
  });

  it("доля синтезом, время до первого звука и до вопроса, фразы-ожидания, причины", () => {
    const rows = [
      ...Array.from({ length: 9 }, (_, i) => ({ outcome: "synth", kind: "library", wait_ms: 100 + i * 10 })),
      { outcome: "synth", kind: "live", wait_ms: 700, filler: true, total_ms: 6200, bridge_neutral: true },
      { outcome: "browser", kind: "live", wait_ms: 8000, filler: true, total_ms: 8000, reason: "timeout" },
    ];
    const s = summarizeEvents(rows);
    expect(s).toMatchObject({ total: 11, synth: 10, browser: 1, fillers: 2, neutralBridges: 1, reasons: { timeout: 1 } });
    expect(s.synthShare).toBeCloseTo(10 / 11);
    expect(s.synthShare! >= SYNTH_TARGET).toBe(true);
    expect(s.firstSoundP50).toBe(150);
    expect(s.firstSoundP90).toBe(700);
    expect(s.questionP90).toBe(6200);
    expect(s.byKind[0]).toEqual({ kind: "library", synth: 9, browser: 0 });
  });

  it("нет событий — доли нет", () => {
    expect(summarizeEvents([]).synthShare).toBeNull();
  });
});
