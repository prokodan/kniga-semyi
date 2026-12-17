// U2: синтез мостика и вопроса — двумя кусками, параллельно, сразу по готовности текста.
import { beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
vi.mock("next/server", () => ({ after: (f: () => unknown) => void f() }));

const calls: { text: string; at: number }[] = [];
let labs: string[] | null = ["question_voice", "voice_sync"];
vi.mock("./family", () => ({
  voiceFamily: async () => ({ id: "fam-1", labs }),
  voiceOn: (f: unknown) => Boolean(f),
}));
vi.mock("./synth", () => ({
  prepareSpeech: async (text: string) => {
    calls.push({ text, at: Date.now() });
    await new Promise((r) => setTimeout(r, 50));
  },
}));

const BRIDGE = "Спасибо, что рассказали о Күләш-апа.";
const Q = "Где вы родились?";
const NEXT = { type: "nextQuestion", question: { id: "q", ru: Q }, bridge: BRIDGE, pause: false };

describe("U2: prepareInterviewVoice", () => {
  beforeEach(() => {
    calls.length = 0;
    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv("FLAGS_ON", "none");
  });

  it("с voice_sync — мостик и вопрос отдельными кусками и одновременно", async () => {
    labs = ["question_voice", "voice_sync"];
    const { prepareInterviewVoice } = await import("./prefetch");
    prepareInterviewVoice(NEXT, "t".repeat(32));
    await vi.waitFor(() => expect(calls).toHaveLength(2));
    expect(calls.map((c) => c.text).sort()).toEqual([BRIDGE, Q].sort());
    expect(Math.abs(calls[0]!.at - calls[1]!.at)).toBeLessThan(30); // не друг за другом
  });

  it("splitSpoken: уточнение без мостика, глава закончена, оплата — не делим", async () => {
    const { splitSpoken } = await import("./prefetch");
    expect(splitSpoken(NEXT)).toEqual({ bridge: BRIDGE, question: Q });
    expect(splitSpoken({ type: "followup", text: "А что было потом?" })).toBeNull();
    expect(splitSpoken({ type: "blockDone", nextQuestion: { ru: Q }, bridge: BRIDGE, paywall: { kind: "book" } })).toBeNull();
    expect(splitSpoken({ type: "finished" })).toBeNull();
    expect(splitSpoken({ question: { ru: Q } })).toBeNull(); // старт сессии — как было
  });
});

describe("Л4c (#1352): язык заблаговременного синтеза по тексту", () => {
  it("en / ko / uk — как есть; русский (и с казахскими именами) — по русским правилам", async () => {
    const { speechLangOfText } = await import("./prefetch");
    expect(speechLangOfText("Where were you born?")).toBe("en");
    expect(speechLangOfText("어디에서 태어나셨어요?")).toBe("ko");
    expect(speechLangOfText("Де ви народилися? Розкажіть про своє село.")).toBe("uk");
    expect(speechLangOfText("Що ви пам’ятаєте?")).toBe("uk");
    expect(speechLangOfText("Где вы родились?")).toBeUndefined();
    expect(speechLangOfText("Спасибо, что рассказали о Күләш-апа.")).toBeUndefined();
    expect(speechLangOfText("Сіз қай жерде тудыңыз?")).toBeUndefined();
    expect(speechLangOfText("…")).toBeUndefined();
  });
});
