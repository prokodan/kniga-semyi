// Л4d (#1314): «Живой диалог» — смоделированное интервью персонажа eval движком Л2a. Реплики ведущего — на языке рассказа
// (модель или шаблон каталога, если модель ответила не на нём — как в проде); ответы — сценарий персонажа.
import { describe, expect, it, vi } from "vitest";
import type { AiInput, AiStep } from "@/lib/ai/types";
import { inLang } from "@/lib/interview/phrases";
import { DIALOG_SIM_TAG, simulateDialog } from "./dialog-sim";
import { mockAi, usdLabel } from "./meter";
import { personasOf } from "./personas";

vi.mock("server-only", () => ({}));

describe("«Живой диалог»: симуляция Л2a", () => {
  it("заглушка ИИ: на 4 языках реплики ведущего на языке, ответы персонажа, без повторов", async () => {
    for (const lang of ["kk", "ko", "en", "uk", "tr"] as const) {
      const p = personasOf(lang)[0]!;
      const d = await simulateDialog(p, { ai: mockAi(), real: false });
      expect(d.mode).toBe("mock");
      expect(d.turns.filter((t) => t.group === "question").length, lang).toBeGreaterThanOrEqual(2);
      expect(d.turns.some((t) => t.group === "bridge"), lang).toBe(true);
      for (const t of d.turns) expect(inLang(t.text, lang), `${lang}: ${t.text}`).toBe(true);
      expect(new Set(d.turns.map((t) => t.ref)).size).toBe(d.turns.length);
      for (const t of d.turns.filter((x) => x.group === "question")) expect(t.said.trim()).not.toBe("");
    }
    expect(DIALOG_SIM_TAG).toBe("dialog:sim");
  });

  it("модель: уточнение и мостик на языке — звучат как есть; вход completeness с lang; цена считается", async () => {
    const p = personasOf("en")[0]!;
    const seen: AiInput<"completeness">[] = [];
    const ai = {
      async run<S extends AiStep>(step: S, input: AiInput<S>) {
        expect(step).toBe("completeness");
        seen.push(input as AiInput<"completeness">);
        return { complete: false, followup: "And who was there with you that day?", next: { questionId: "x", bridge: "Thank you, that was lovely to hear." } } as never;
      },
    };
    const d = await simulateDialog(p, { ai, real: true });
    expect(d.mode).toBe("real");
    expect(seen[0]!.lang).toBe("en");
    expect(d.turns.find((t) => t.group === "reask")).toMatchObject({ text: "And who was there with you that day?", template: false });
    expect(d.turns.find((t) => t.group === "bridge")).toMatchObject({ text: "Thank you, that was lovely to hear.", template: false });
    expect(d.calls).toBe(seen.length);
    expect(d.usd).toBeGreaterThan(0);
    expect(usdLabel(d.usd)).toMatch(/\$/);
  });

  it("модель ответила по-русски — звучит шаблон каталога (как сторож движка в проде)", async () => {
    const p = personasOf("ko")[0]!;
    const ai = { run: async () => ({ complete: false, followup: "А кто был рядом?", next: { questionId: "x", bridge: "Спасибо, очень интересно." } }) as never };
    const d = await simulateDialog(p, { ai, real: true });
    const fu = d.turns.find((t) => t.group !== "question")!;
    expect(fu.template).toBe(true);
    expect(inLang(fu.text, "ko")).toBe(true);
  });

  it("ИИ недоступен — уточнений нет, мостики — шаблоны", async () => {
    const p = personasOf("uk")[0]!;
    const d = await simulateDialog(p, { ai: { run: async () => Promise.reject(new Error("down")) }, real: true });
    expect(d.turns.some((t) => t.group === "reask")).toBe(false);
    expect(d.turns.filter((t) => t.group === "bridge").every((t) => t.template)).toBe(true);
  });
});
