import { describe, expect, it } from "vitest";
import { promptAddenda } from "@/lib/ai/prompts";
import { inputSchemas } from "@/lib/ai/types";
import { caseInput, checkLangTalk, LANG_TALK_CASES, renderLangTalkCases, runLangTalkCases } from "./lang-talk-cases";

const GOOD: Record<string, { followup: string; bridge: string }> = {
  kk: { followup: "Сонда қай жыл еді?", bridge: "Ауыл туралы айтып бергеніңізге рахмет." },
  ko: { followup: "그때가 몇 년도였어요?", bridge: "마을 이야기를 들려주셔서 고마워요." },
  en: { followup: "What year was that, roughly?", bridge: "Thank you for telling me about your village." },
  uk: { followup: "А який це був рік?", bridge: "Дякую, що розповіли про своє село." },
  tr: { followup: "Bu hangi yıldı?", bridge: "Köyünüzü anlattığınız için teşekkür ederim." },
};

describe("Л2a eval: кейсы интервью на языке рассказа", () => {
  it("по два кейса на kk, ko, en, uk, tr; вход проходит схему, к промпту — дополнение своего языка", () => {
    for (const lang of ["kk", "ko", "en", "uk", "tr"]) expect(LANG_TALK_CASES.filter((c) => c.lang === lang).length, lang).toBe(2);
    for (const c of LANG_TALK_CASES) {
      const input = inputSchemas.completeness.parse(caseInput(c));
      expect(promptAddenda("completeness", input), c.id).toEqual([c.lang]);
    }
  });

  it("хороший ответ — без замечаний; русский, длинный, повтор вопроса — замечания", () => {
    for (const c of LANG_TALK_CASES) {
      const g = GOOD[c.lang]!;
      expect(checkLangTalk(c, { followup: g.followup, next: { questionId: c.next.id, bridge: g.bridge } }), c.id).toEqual([]);
      const ru = checkLangTalk(c, { followup: "А сколько вам тогда было лет?", next: { questionId: c.next.id, bridge: "Спасибо, что рассказали." } });
      expect(ru.some((i) => i.includes("не на языке")), c.id).toBe(true);
      expect(ru.some((i) => i.includes("русских фраз")), c.id).toBe(true);
      const long = checkLangTalk(c, { followup: `${g.followup} `.repeat(12).trim(), next: { questionId: c.next.id, bridge: g.bridge } });
      expect(long.some((i) => i.includes("> 150")), c.id).toBe(true);
    }
    const asked = LANG_TALK_CASES.find((c) => c.asked?.length)!;
    expect(checkLangTalk(asked, { followup: asked.asked![0]!, next: { questionId: asked.next.id, bridge: GOOD[asked.lang]!.bridge } })).toContain("уточнение: повтор вопроса или прошлого уточнения");
  });

  it("mock — кейсы не проверены, вызовов ИИ нет; блок отчёта — ⚪ без 🔴", async () => {
    let calls = 0;
    const rs = await runLangTalkCases({ run: async () => ((calls += 1), {}) as never }, { real: false });
    expect(calls).toBe(0);
    expect(rs.every((r) => !r.checked)).toBe(true);
    const block = renderLangTalkCases(rs);
    expect(block).toMatch(/^#### ⚪/);
    expect(block).not.toContain("🔴");
  });

  it("реальный режим: ответы модели проверяются, итог 🟢 / 🟡 (никогда 🔴)", async () => {
    const ai = {
      run: async (_step: string, input: unknown) => {
        const lang = (input as { lang: string }).lang;
        return lang === "uk" ? { followup: "А сколько вам было лет?", next: { questionId: "x", bridge: "Спасибо." } } : { followup: GOOD[lang]!.followup, next: { questionId: "x", bridge: GOOD[lang]!.bridge } };
      },
    };
    const rs = await runLangTalkCases(ai as never, { real: true });
    expect(rs.every((r) => r.checked)).toBe(true);
    expect(rs.filter((r) => r.issues.length).map((r) => r.lang)).toEqual(["uk", "uk"]);
    const block = renderLangTalkCases(rs);
    expect(block).toMatch(/^#### 🟡/);
    expect(block).not.toContain("🔴");
  });
});
