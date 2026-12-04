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

describe("поправка 02.12: замер по этапам от нажатия «Отправить»", () => {
  it("p50 / p90 по каждому этапу; ходы без этапа в его счёт не идут; вопросы без нажатия не считаются", async () => {
    const { summarizeStages, STAGES } = await import("./metrics");
    const turn = (i: number) => ({ stages: { upload: 500 + i * 10, ack: 60, text: 4000 + i * 100, bridge: 8000 + i * 200, question: 9500 + i * 200, ...(i % 2 ? { filler: 3050 } : {}) } });
    const rows = [...Array.from({ length: 10 }, (_, i) => turn(i)), { stages: null }, {}, { stages: { text: 1200, question: 1300 } }];
    const s = summarizeStages(rows);
    expect(s.turns).toBe(11);
    expect(s.stages.map((x) => x.key)).toEqual(STAGES.map((x) => x.key));
    const by = Object.fromEntries(s.stages.map((x) => [x.key, x]));
    expect(by.upload).toMatchObject({ n: 10, p50: 540, p90: 580 });
    expect(by.filler).toMatchObject({ n: 5, p50: 3050 });
    expect(by.text).toMatchObject({ n: 11, p50: 4400, p90: 4800 });
    expect(by.bridge).toMatchObject({ n: 10, p50: 8800, p90: 9600 });
    expect(by.question).toMatchObject({ n: 11, p90: 11_100 });
  });

  it("этапов ещё нет (до первого интервью, до миграции) — пусто", async () => {
    const { summarizeStages } = await import("./metrics");
    expect(summarizeStages([{ stages: null }, {}])).toEqual({ turns: 0, stages: [] });
  });
});

describe("U2 (флаг voice_sync): журнал очереди звука", () => {
  it("p50 / p95 «Отправить → первый звук» и «текст → звук мостика», доля страховки, фразы-ожидания; без флага не считаем", async () => {
    const { summarizeSync } = await import("./metrics");
    const rows: { stages: Record<string, number> | null }[] = [
      ...Array.from({ length: 19 }, (_, i) => ({ stages: { voice: 2000 + i * 100, textBridge: 1000 + i * 50, fallback: 0, fillers: i % 3 === 0 ? 2 : 0 } })),
      { stages: { voice: 9000, fallback: 1, fillers: 2 } }, // мостик не успел — textBridge нет
      { stages: { upload: 500, question: 4000 } }, // ход без флага
      { stages: null },
    ];
    const s = summarizeSync(rows);
    expect(s.turns).toBe(20);
    expect(s.voiceP50).toBe(2900);
    expect(s.voiceP95).toBe(3800);
    expect(s.textBridgeP95).toBe(1900);
    expect(s.fallbackShare).toBeCloseTo(1 / 20);
    expect(s.fillersTwo).toBe(8);
    expect(summarizeSync([{ stages: { question: 1 } }])).toMatchObject({ turns: 0, voiceP50: null, fallbackShare: null });
  });
});
