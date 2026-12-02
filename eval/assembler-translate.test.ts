// eval сборщика, полировка языков: перевод главы и обратный перевод (#494), имена по словарю (#529), «Наказ» (#548).
// ИИ по сценарию — без ключей и сети.
import { describe, expect, it } from "vitest";
import type { Composed } from "@/lib/book/assemble/checks";
import { langGates, renderTranslateBlock, translateAssembled } from "./assembler-translate";

const composed = (text: string): Composed => ({
  text,
  paragraphs: text.split(/\n{2,}/).map((t) => ({ text: t, ladder: false, stories: ["s1"] })),
  captions: [],
  epigraph: "",
  subtitle: "",
  storyOrder: ["s1"],
  fixed: [],
  missingStories: [],
});

const ROOTS = "Мама растила нас одна.\n\nМладший брат Гешка всё время болел, и я носила Гешку на спине.";

type Call = { step: string; input: Record<string, unknown> };

function router(reply: (c: Call) => unknown) {
  const calls: Call[] = [];
  return {
    calls,
    ai: {
      run: async (step: string, input: Record<string, unknown>) => {
        calls.push({ step, input });
        return reply({ step, input });
      },
    } as never,
  };
}

describe("eval: перевод главы и обратный перевод", () => {
  it("перевод — одним роутером, обратный перевод — другим; имя приведено к словарю; смысл и major — в колонке", async () => {
    // переводчик пишет имя с потерянным слогом в одном месте и по словарю в другом
    const tr = router(({ input }) => ({ text_ko: "어머니는 우리를 혼자 키우셨다.\n\n남동생 게시카는 늘 아팠고, 나는 게슈카를 업고 다녔다.", title_ko: "", quote_ko: "", names: [{ ru: "Гешка", ko: "게슈카" }], _in: input }));
    const bk = router(({ input }) => ({ chapters: (input.chapters as { id: string; text_ru: string }[]).map((c) => ({ id: c.id, back_ru: c.text_ru, meaning: 5, flags: [] })) }));
    const r = await translateAssembled({
      chapters: [{ block: "roots", composed: composed(ROOTS) }],
      langs: ["ko"],
      dictionary: [{ ru: "Гешка", ko: "게슈카" }],
      behest: [],
      translateAi: tr.ai,
      backAi: bk.ai,
      calls: () => tr.calls.length + bk.calls.length,
    });
    expect(tr.calls.every((c) => c.step === "translate")).toBe(true);
    expect(bk.calls.map((c) => c.step)).toEqual(["back_translate"]);
    // обратный перевод видит уже исправленное имя
    expect(String((bk.calls[0]!.input.chapters as { text_ko: string }[])[0]!.text_ko)).not.toContain("게시카");
    expect(r.chapters[0]).toMatchObject({ block: "roots", lang: "ko", ok: true, meaning: 5, backMajor: [], nameErrors: [], review: false });
    expect(langGates([{ persona: "pak", name: "Пак", translate: r }]).every((g) => g.ok)).toBe(true);
  });

  it("major обратного перевода и имя не по словарю — ворота красные, в отчёте видно что и где", async () => {
    const tr = router(() => ({ text_ko: "어머니는 우리를 혼자 키우셨다.\n\n남동생은 늘 아팠고, 나는 그를 업고 다녔다.", title_ko: "", quote_ko: "", names: [] }));
    const bk = router(({ input }) => ({ chapters: (input.chapters as { id: string }[]).map((c) => ({ id: c.id, back_ru: "…", meaning: 3, flags: [{ ko: "남동생은", back_ru: "младший брат", ru: "Гешка", issue: "имя брата пропало", severity: "major" }] })) }));
    const r = await translateAssembled({ chapters: [{ block: "roots", composed: composed(ROOTS) }], langs: ["ko"], dictionary: [{ ru: "Гешка", ko: "게슈카" }], behest: [], translateAi: tr.ai, backAi: bk.ai, calls: () => 0 });
    // имени нет вовсе — повтор перевода с замечанием (тот же ответ), осталось расхождение; потом major обратного
    // перевода — ещё одна попытка с его замечанием (и её повтор по имени): 4 вызова перевода, 2 обратного
    expect(tr.calls).toHaveLength(6); // #567: два раунда повтора, как в продукте
    expect(String(tr.calls[1]!.input.retry_note)).toMatch(/«Гешка» по словарю семьи пишется 게슈카/);
    expect(String(tr.calls[2]!.input.retry_note)).toMatch(/обратным переводом нашла расхождения.*имя брата пропало/);
    expect(bk.calls.filter((c) => !c.input.confirm)).toHaveLength(3); // #567: + второй взгляд на major (confirm)
    expect(r.chapters[0]!.retried).toEqual({ firstMajor: 1, firstMeaning: 3, kept: "second" });
    expect(r.chapters[0]!.text).toContain("남동생은");
    expect(r.chapters[0]).toMatchObject({ meaning: 3, review: true, nameErrors: ["Гешка → 게슈카"] });
    const g = langGates([{ persona: "pak", name: "Пак", translate: r }]);
    expect(g.find((x) => x.name.startsWith("KR major"))!.ok).toBe(false);
    expect(g.find((x) => x.name.startsWith("Имена"))!.ok).toBe(false);
    expect(g.find((x) => x.name.startsWith("Смысл"))!).toMatchObject({ ok: false });
    expect(renderTranslateBlock([{ persona: "pak", name: "Пак", translate: r }]).join("\n")).toMatch(/имя брата пропало/);
  });

  it("словарь пополняется из перевода первых глав — без искажённых написаний; «Наказ» — обратным переводом другой модели", async () => {
    const tr = router(({ input }) => {
      const n = (input.text_ru as string).split(/\n{2,}/).length;
      return { text_ko: Array.from({ length: n }, (_, i) => `${i + 1}번째 문단이다.`).join("\n\n"), title_ko: "", quote_ko: "", names: [{ ru: "Гешка", ko: "겐시" }] };
    });
    const bk = router(({ input }) => ({ chapters: (input.chapters as { id: string }[]).map((c) => ({ id: c.id, back_ru: "…", meaning: 5, flags: [] })) }));
    const r = await translateAssembled({
      chapters: [{ block: "childhood", composed: composed("В школу я пошла рано.\n\nУчительница меня любила.") }],
      langs: ["ko"],
      dictionary: [],
      behest: ["Берегите друг друга.", "Родной язык не забывайте."],
      translateAi: tr.ai,
      backAi: bk.ai,
      calls: () => 0,
    });
    expect(r.dictionary).toEqual([{ ru: "Гешка", ko: "게슈카" }]);
    expect(r.behest).toEqual([{ lang: "ko", total: 2, translated: 2, reasons: [] }]);
    // обратный перевод «Наказа» тоже ушёл в роутер проверки
    expect(bk.calls).toHaveLength(2);
    expect(tr.calls.some((c) => c.step === "back_translate")).toBe(false);
  });
});
