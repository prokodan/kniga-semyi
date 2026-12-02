// ОТК: прогон одной книги на заглушке ИИ (без ключей и сети) — форма результата, наборы, «полная книга» симулятора.
import { describe, expect, it } from "vitest";
import { createRouter } from "@/lib/ai/router";
import { AiUnavailableError } from "@/lib/ai/types";
import { MemoryStore } from "@/lib/ai/store";
import { parseOtkResult } from "@/lib/otk/result";
import { OTK_THRESHOLDS } from "@/lib/otk/spec";
import { LIFE_BLOCKS } from "@/lib/types";
import { listPersonas, loadPersona } from "../sim/persona";
import { buildQualityReport } from "./report";
import { runOtkPersona } from "./run";
import { OTK_PERSONAS, memberOf, perBlockBank, personasOfSet, resolvePersonas } from "./sets";

const ai = () => createRouter({ store: new MemoryStore(), mode: () => "mock" });

describe("ОТК: наборы личностей", () => {
  it("«Полная книга» — 4–6 личностей, «Языки» — ru+ko, ru+kk и kk первым, «Трудные» — отдельно; все личности существуют", () => {
    const known = listPersonas();
    for (const m of OTK_PERSONAS) expect(known, m.persona).toContain(m.persona);
    const full = personasOfSet("full-book");
    expect(full.length).toBeGreaterThanOrEqual(4);
    expect(full.length).toBeLessThanOrEqual(6);
    const langs = personasOfSet("langs").map((p) => loadPersona(p).bookLangs?.join(","));
    expect(langs).toEqual(expect.arrayContaining(["ru,ko", "ru,kk", "kk,ru"]));
    // трудные в ворота не входят
    for (const p of personasOfSet("hard")) expect(full).not.toContain(p);
  });

  it("тестовые личности из таблиц — полные книги: в каждом разделе ≥ 3 историй", () => {
    for (const key of personasOfSet("full-book")) {
      const p = loadPersona(key);
      if (!p.script.length) continue;
      expect(memberOf(key).perBlock, key).toBeUndefined();
    }
  });

  it("--personas понимает наборы: @full-book, @langs, @hard, @all и ключи вперемешку", () => {
    const known = listPersonas();
    expect(resolvePersonas("@full-book", known)).toEqual(personasOfSet("full-book"));
    expect(resolvePersonas("@langs,tsoi,saule", known)).toEqual(["saule", "lyudmila", "kuljamal", "tsoi"]);
    expect(resolvePersonas("@all", known)).toHaveLength(OTK_PERSONAS.length);
    expect(() => resolvePersonas("@nope", known)).toThrow(/нет набора/);
    expect(() => resolvePersonas("nobody", known)).toThrow(/нет персонажа/);
  });

  it("банк «полная книга»: по три вопроса в каждом из восьми разделов, сначала обязательные пункты костяка", () => {
    for (const packs of [undefined, ["general", "kz"], ["general", "koryo"]]) {
      const bank = perBlockBank(packs, 3);
      for (const b of LIFE_BLOCKS) expect(bank.inBlock(b), `${packs?.join("+")} ${b}`).toHaveLength(3);
      expect(bank.all()).toHaveLength(24);
    }
    expect(perBlockBank(undefined, 1).all()).toHaveLength(8);
  });
});

describe("ОТК: прогон одной книги (mock)", () => {
  it("личность из таблиц: восемь разделов, результат проходит схему, отчёт собирается одной функцией", async () => {
    const router = ai();
    const r = await runOtkPersona({ persona: loadPersona("saule"), member: memberOf("saule"), ai: router, aiMode: "mock" });
    expect(() => parseOtkResult(JSON.parse(JSON.stringify(r)))).not.toThrow();
    expect(r.source).toBe("script");
    expect(r.sets).toEqual(["full-book", "langs"]);
    expect(r.chapters).toHaveLength(8);
    for (const b of LIFE_BLOCKS) expect(r.storiesPerBlock[b], b).toBeGreaterThanOrEqual(OTK_THRESHOLDS.fullBookMinStories);
    // заглушка-судья отвечает «равно»: где проверки кодом чистые — глава показана
    for (const c of r.chapters) {
      if (c.code.ok) expect(c.pairwise?.verdict, c.block).toBe("tie");
      expect(c.shown, c.block).toBe(c.code.ok ? "chapter" : "stories");
      if (c.texts) expect(c.texts.stories).toContain("## ");
    }
    expect(r.book).not.toBeNull();
    expect(r.book!.conflicts.seeded).toBeGreaterThanOrEqual(0);
    expect(r.facts).not.toBeNull();
    const report = buildQualityReport([r]);
    expect(report.gate.personas).toEqual(["saule"]);
    expect(report.markdown).toContain("mock — оценка не показательна");
  }, 60_000);

  it("симулятор в режиме «полная книга» проходит все восемь разделов, а не первые вопросы «Корней»", async () => {
    const router = ai();
    const r = await runOtkPersona({ persona: loadPersona("serik"), member: memberOf("serik"), ai: router, aiMode: "mock", rubric: false, bookJudge: false });
    expect(r.source).toBe("simulation");
    expect(Object.values(r.storiesPerBlock).filter((n) => n > 0).length).toBe(8);
    for (const b of LIFE_BLOCKS) expect(r.storiesPerBlock[b], b).toBe(3);
  }, 60_000);

  it("«одна история в главе» (набор «Трудные») в ворота не идёт: отчёт без голосования", async () => {
    const router = ai();
    const r = await runOtkPersona({ persona: loadPersona("kim"), member: memberOf("kim"), ai: router, aiMode: "mock", rubric: false, bookJudge: false });
    expect(r.sets).toEqual(["hard"]);
    expect(Math.max(...Object.values(r.storiesPerBlock))).toBe(1);
    const report = buildQualityReport([r]);
    expect(report.gate.personas).toEqual([]);
    expect(report.verdict).toBe("insufficient");
    expect(report.reports.find((s) => s.id === "hard")?.personas).toEqual(["kim"]);
  }, 60_000);

  it("#576: сбой ИИ на сборке («ответ не JSON») — раздел «не оценён», а не «рассказами»; в отчёте отдельно от отклонённых", async () => {
    const router = ai();
    // сборка первой главы падает как в прогоне 46811004635; остальное — заглушка
    let failed = 0;
    const assembleAi = {
      run: (async (step: string, input: never, opts?: never) => {
        if (step === "assemble" && failed++ < 3) throw new AiUnavailableError("assemble", [{ provider: "gemini", model: "gemini-3.5-flash-lite", reason: "error: ответ не JSON" }]);
        return router.run(step as never, input, opts);
      }) as typeof router.run,
    };
    const r = await runOtkPersona({ persona: loadPersona("saule"), member: memberOf("saule"), ai: router, assembleAi, aiMode: "mock" });
    const broken = r.chapters.filter((c) => c.aiFailure === "assemble");
    expect(broken.length).toBeGreaterThanOrEqual(1);
    for (const c of broken) {
      expect(c.shown).toBe("unrated");
      expect(c.reasons.join(" ")).toContain("сбой ИИ на сборке");
    }
    const report = buildQualityReport([r]);
    expect(report.gate.passport.shown.aiFailed.assemble).toBe(broken.length);
    expect(report.gate.passport.shown.stories).toBe(r.chapters.filter((c) => c.shown === "stories").length);
    expect(report.markdown).toContain("сбой ИИ, не оценено");
    expect(report.markdown).toContain("это не отклонённые главы");
  }, 60_000);
});
