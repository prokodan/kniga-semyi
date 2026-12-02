import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));

import { getQuestionBank } from "@/lib/interview/bank";
import type { SessionState } from "@/lib/interview/policy";
import { upcomingTexts } from "./upcoming";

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
