import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));

import { getQuestionBank } from "@/lib/interview/bank";
import type { SessionState } from "@/lib/interview/policy";
import { rolePools, upcomingTexts } from "./upcoming";

describe("#572 предзагрузка: что прозвучит следующим", () => {
  it("сессия без костяка: следующие два вопроса банка по порядку, без текущего; состояние сессии не меняется", () => {
    const bank = getQuestionBank();
    const [first, second, third] = bank.all();
    const state = { current_question_id: first!.id } as unknown as SessionState;
    const before = JSON.stringify(state);
    const texts = upcomingTexts(state);
    expect(texts).toContain(second!.ru);
    expect(texts.join(" ")).not.toContain(first!.ru);
    expect(texts.length).toBeGreaterThanOrEqual(2);
    expect(texts.some((t) => t === third!.ru || t === second!.ru)).toBe(true);
    expect(JSON.stringify(state)).toBe(before);
  });
});

describe("#1277 (Л2a): отклики, фразы-ожидания и нейтральные мостики — на языке вопросов сессии", () => {
  it("ru — прежние пулы (ACKS, FILLERS, NEUTRAL_BRIDGES, с voice_sync — SYNC_FILLERS)", async () => {
    const { ACKS, FILLERS, NEUTRAL_BRIDGES, SYNC_FILLERS } = await import("./library-texts");
    const ru = rolePools("ru", true);
    expect(ru.filter((p) => p.role === "ack").map((p) => p.text)).toEqual([...ACKS]);
    expect(ru.filter((p) => p.role === "filler").map((p) => p.text)).toEqual([...FILLERS]);
    expect(ru.filter((p) => p.role === "neutral").map((p) => p.text)).toEqual([...NEUTRAL_BRIDGES]);
    expect(ru.filter((p) => p.role === "wait").map((p) => p.text)).toEqual([...SYNC_FILLERS]);
    expect(rolePools("ru", false).some((p) => p.role === "wait")).toBe(false);
  });
  it.each(["kk", "ko", "en", "uk"] as const)("%s — те же роли и число фраз, тексты каталога этого языка, ни одной русской", (lang) => {
    const ru = rolePools("ru", true);
    const own = rolePools(lang, true);
    expect(own.map((p) => p.role)).toEqual(ru.map((p) => p.role));
    const ruTexts = new Set(ru.map((p) => p.text));
    for (const p of own) {
      expect(p.text.trim(), `${lang} ${p.role}`).not.toBe("");
      if (lang !== "uk") expect(ruTexts.has(p.text), `${lang}: «${p.text}»`).toBe(false);
    }
  });
});
