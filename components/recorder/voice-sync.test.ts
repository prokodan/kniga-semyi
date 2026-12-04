// U2 (флаг voice_sync): правила одной очереди звука — каждый переход отдельно.
import { describe, expect, it } from "vitest";
import { canStartFiller, fillerGap, gateDecision, pickFiller, spokenOfAnswer, SYNC_FALLBACK_MS, SYNC_MAX_FILLERS } from "./voice-sync";

describe("U2: когда менять экран (gateDecision)", () => {
  const base = { headReady: false, headFailed: false, sinceText: 0, playing: false };
  it("звук мостика готов раньше фразы-ожидания — сразу", () => {
    expect(gateDecision({ ...base, headReady: true, sinceText: 400 })).toBe("ready");
  });
  it("звук готов во время фразы-ожидания — ждём её конца, потом экран", () => {
    expect(gateDecision({ ...base, headReady: true, playing: true })).toBeNull();
    expect(gateDecision({ ...base, headReady: true, playing: false })).toBe("ready");
  });
  it("мостик опоздал — страховка ровно через 3 с после текста (и тоже после звучащей фразы)", () => {
    expect(gateDecision({ ...base, sinceText: SYNC_FALLBACK_MS - 1 })).toBeNull();
    expect(gateDecision({ ...base, sinceText: SYNC_FALLBACK_MS })).toBe("fallback");
    expect(gateDecision({ ...base, sinceText: SYNC_FALLBACK_MS + 500, playing: true })).toBeNull();
  });
  it("синтез упал — сразу, мостик пропускаем", () => {
    expect(gateDecision({ ...base, headFailed: true, sinceText: 100 })).toBe("failed");
  });
});

describe("U2: фразы-ожидания", () => {
  it("не начинаем: звук мостика готов, экран сменился, звучит другая, лимит две", () => {
    const s = { fillers: 0, headReady: false, shown: false, playing: false };
    expect(canStartFiller(s)).toBe(true);
    expect(canStartFiller({ ...s, headReady: true })).toBe(false);
    expect(canStartFiller({ ...s, shown: true })).toBe(false);
    expect(canStartFiller({ ...s, playing: true })).toBe(false);
    expect(canStartFiller({ ...s, fillers: SYNC_MAX_FILLERS })).toBe(false);
    expect(SYNC_MAX_FILLERS).toBe(2);
  });
  it("пауза между ними — 1,5–2 с", () => {
    expect(fillerGap(() => 0)).toBe(1500);
    expect(fillerGap(() => 1)).toBe(2000);
    for (let i = 0; i < 100; i++) {
      const g = fillerGap();
      expect(g).toBeGreaterThanOrEqual(1500);
      expect(g).toBeLessThanOrEqual(2000);
    }
  });
  it("выбор: не подряд, не из прошлого ожидания; пул мал — лишь бы не подряд; пусто — null", () => {
    expect(pickFiller(["a", "b", "c"], new Set(["a"]), new Set(["b"]), () => 0)).toBe("c");
    expect(pickFiller(["a", "b"], new Set(["a"]), new Set(["b"]), () => 0)).toBe("b");
    expect(pickFiller([], new Set(), new Set())).toBeNull();
  });
});

describe("U2: что прозвучит (spokenOfAnswer) — тот же текст, что озвучит экран", () => {
  it("вопрос с мостиком, глава закончена с вопросом, уточнение; конец и оплата — ничего", () => {
    expect(spokenOfAnswer({ type: "nextQuestion", question: { ru: "Где вы родились?" }, bridge: "Спасибо." })).toEqual({ text: "Спасибо. Где вы родились?", bridge: "Спасибо." });
    expect(spokenOfAnswer({ type: "nextQuestion", question: { ru: "Где вы родились?" }, bridge: "" })).toEqual({ text: "Где вы родились?", bridge: null });
    expect(spokenOfAnswer({ type: "blockDone", nextQuestion: { ru: "Q?" }, bridge: "B." })).toEqual({ text: "B. Q?", bridge: "B." });
    expect(spokenOfAnswer({ type: "blockDone", nextQuestion: null, bridge: "B." })).toBeNull();
    expect(spokenOfAnswer({ type: "blockDone", nextQuestion: { ru: "Q?" }, bridge: "B.", paywall: { kind: "book" } })).toBeNull();
    expect(spokenOfAnswer({ type: "followup", text: "А потом?" })).toEqual({ text: "А потом?", bridge: null });
    expect(spokenOfAnswer({ type: "finished" })).toBeNull();
  });
});
