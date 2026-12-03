import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { KK_TERM_CASES, promptTargets, renderKkTermCases, runKkTermCases } from "./kk-term-cases";

describe("#479: кейсы терминов ru → kk", () => {
  it("промпт теперь велит один перевод «трудармии»; старый (две строки) — противоречие", () => {
    const now = readFileSync("prompts/translate.kk.md", "utf8");
    expect(promptTargets(now, KK_TERM_CASES[0]!.ru)).toEqual(["еңбек әскері"]);
    const old = "- Советские реалии: фронт → майдан; трудармия → еңбек армиясы; целина → тың.\n- Глоссарий: «трудармия» → еңбек әскері (не «еңбек армиясы»).";
    expect(promptTargets(old, ["трудармия"])).toEqual(["еңбек армиясы", "еңбек әскері"]);
  });

  it("с ИИ: верный перевод 🟢, калька 🔴; mock — не проверено", async () => {
    const ai = (text: string) => ({ run: async () => ({ text_ko: text, title: "", quote: "" }) }) as never;
    const terms = <T extends object>(rs: T[]) => rs.filter((r) => !("to" in r));
    const ok = await runKkTermCases(ai("Әкемді 1942 жылы еңбек әскеріне алды."), { real: true });
    expect(terms(ok)).toHaveLength(KK_TERM_CASES.length);
    expect(terms(ok).every((r) => r.ok)).toBe(true);
    const bad = await runKkTermCases(ai("Әкемді еңбек армиясына алды."), { real: true });
    expect(bad[0]).toMatchObject({ ok: false, wrong: ["еңбек армия"] });
    expect(renderKkTermCases(bad, ok)).toContain("🔴");
    const mock = await runKkTermCases(ai(""), { real: false });
    expect(mock.every((r) => !r.checked)).toBe(true);
    expect(renderKkTermCases(mock)).toMatch(/^#### 🟢/);
  });
});
