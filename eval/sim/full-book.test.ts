// #492: симулятор «полная книга» — три числа ворот считаются и в mock (без ключей): повторов нет, обязательные пункты
// «Корней», которых нет в банке прогона (по три вопроса на раздел), закрывают вопросы по пробелам — не больше двух.
import { describe, expect, it } from "vitest";
import { perBlockBank } from "@/eval/otk/sets";
import { createRouter } from "@/lib/ai/router";
import { MemoryStore } from "@/lib/ai/store";
import { GAPS_PER_SESSION } from "@/lib/interview/gaps";
import { fullBookLine, fullBookReport } from "./full-book";
import { loadPersona } from "./persona";
import { runSimulation } from "./run";

const run = (key: string, gapQuestions: boolean) => {
  const persona = loadPersona(key);
  return runSimulation({ persona, ai: createRouter({ store: new MemoryStore(), mode: () => "mock" }), bank: perBlockBank(persona.packs, 3), bookAssembler: true, gapQuestions });
};

describe("#492 симулятор «полная книга»: ворота интервью", () => {
  it("pak (корё-сарам): повторов 0, обязательные пункты покрыты, пробелов закрыто 2 из 2", async () => {
    const r = await run("pak", true);
    const s = r.fullBook!;
    expect(s.repeats).toEqual([]);
    expect(s.gaps.asked).toEqual(["R4:empty", "R5:empty"]);
    expect(s.gaps.closed).toEqual(["R4:empty", "R5:empty"]);
    expect(s.must.missing).toEqual([]);
    expect(fullBookLine(s)).toBe(`повторов вопросов 0 · обязательные пункты ${s.must.total} из ${s.must.total} · пробелов закрыто 2 из 2`);
    // вопросы по пробелам звучат после обязательных пунктов следующего раздела и не подряд одной фразой
    const bridges = r.turns.filter((t) => t.role === "agent" && /к главе «Корни»|к этой главе/.test(t.text)).map((t) => t.text);
    expect(bridges).toHaveLength(2);
    expect(bridges[0]).toContain("Давайте ненадолго вернёмся к главе «Корни»");
    expect(bridges[1]).toContain("И ещё один вопрос к этой главе.");
    expect(fullBookReport(s).join("\n")).toContain("пробелов закрыто 2 из 2");
  });

  it(`serik (kz, в «Корнях» шесть обязательных): закрыто ${GAPS_PER_SESSION} из 3 — лимит сессии, причина в отчёте`, async () => {
    const s = (await run("serik", true)).fullBook!;
    expect(s.repeats).toEqual([]);
    expect(s.gaps.found).toHaveLength(3);
    expect(s.gaps.closed).toHaveLength(GAPS_PER_SESSION);
    expect(s.gaps.left).toEqual([{ key: "R6:empty", why: `лимит ${GAPS_PER_SESSION} за сессию` }]);
    expect(s.must.missing.map((m) => m.item)).toEqual(["R6"]);
  });

  it("без gapQuestions прогон прежний: вопросов по пробелам и блока fullBook нет", async () => {
    const r = await run("pak", false);
    expect(r.fullBook).toBeUndefined();
    expect(r.questions.map((q) => q.id)).not.toContain("roots-03");
  });
});
