// Л4e (#1323): набор «Языки двумя путями» на уровне историй — без ИИ (заглушка): какие вызовы идут каждым путём, что
// считается потерей факта и что пишет отчёт.
import { describe, expect, it } from "vitest";
import type { AiInput, AiStep } from "@/lib/ai/types";
import { loadLangPersona } from "./lang-paths";
import { renderStoryPaths, runStoryPaths } from "./story-paths";

type Call = { step: AiStep; input: Record<string, unknown> };

/** Редактор: на языке рассказа — расшифровка как есть; по-русски — «РУС»; перевод назад теряет всё, кроме первого ответа. */
function stub(calls: Call[]) {
  return {
    run: (async (step: AiStep, input: AiInput<AiStep>) => {
      calls.push({ step, input: input as Record<string, unknown> });
      if (step === "edit") {
        const i = input as AiInput<"edit">;
        const text = [i.transcript, ...(i.followups ?? []).map((f) => f.answer)].join("\n\n");
        return { text_ru: i.lang ? text : "РУС", title: "Т", quote: "", facts: [] };
      }
      if (step === "translate") return { text_ko: "перевод без фактов", title_ko: "", quote_ko: "", names: [] };
      throw new Error(step);
    }) as never,
  };
}

describe("Л4e: истории двумя путями", () => {
  it("на языке рассказа — редактор с lang, факты целы; через русский — редактор без lang и перевод ru → язык", async () => {
    const p = loadLangPersona("aigerim-kk");
    const one = { ...p, chapters: p.chapters.slice(0, 1) };
    const calls: Call[] = [];
    const r = await runStoryPaths(stub(calls), [one], { pair: false });
    const n = one.chapters[0]!.stories.length;
    expect(calls.filter((c) => c.step === "edit" && c.input.lang === "kk")).toHaveLength(n);
    expect(calls.filter((c) => c.step === "edit" && !("lang" in c.input))).toHaveLength(n);
    expect(calls.filter((c) => c.step === "translate").map((c) => `${c.input.from}>${c.input.to}`)).toEqual(Array(n).fill("ru>kk"));
    const ch = r.chapters[0]!;
    expect(ch.native.factsLost).toEqual([]);
    expect(ch.viaRu.factsLost.length).toBe(ch.factsTotal);
    expect(r.langs[0]).toMatchObject({ lang: "kk", gate: "pass" });
    expect(renderStoryPaths(r, true)).toMatch(/Истории двумя путями[\s\S]*🟢 0 из/);
  });

  it("сбой ИИ на всех главах языка — «нет данных», не «0 потерь»", async () => {
    const p = loadLangPersona("aigerim-kk");
    const down = { run: (async () => { throw new Error("402"); }) as never };
    const r = await runStoryPaths(down, [p]);
    expect(r.langs[0]).toMatchObject({ gate: "no-data" });
    expect(renderStoryPaths(r)).toMatch(/⚪ нет данных/);
    expect(renderStoryPaths(r)).not.toMatch(/🟢/);
  });

  it("Л6b: перевод с оригинала kk → ko по правилам языка назначения; пропал год — 🔴 в воротах, нашёлся — 🟢", async () => {
    const p = loadLangPersona("aigerim-kk");
    const one = { ...p, chapters: p.chapters.slice(0, 1) };
    const calls: Call[] = [];
    const r = await runStoryPaths(stub(calls), [one]);
    const pairs = calls.filter((c) => c.step === "translate" && c.input.from === "kk");
    expect(pairs.length).toBeGreaterThan(0);
    expect(pairs.every((c) => c.input.to === "ko")).toBe(true);
    const ch = r.chapters[0]!;
    expect(ch.pair).toMatchObject({ status: "ok", to: "ko" });
    const years = one.chapters[0]!.stories.some((s) => /(?<!\d)(1[89]\d\d|20[0-4]\d)(?!\d)/.test([s.answer, ...s.followups.map((f) => f.answer)].join(" ")));
    // заглушка переводит «без фактов»: год оригинала (если он есть) пропадает → повтор с замечанием и 🔴
    expect(r.langs[0]!.gate).toBe(years ? "fail" : "pass");
    expect(renderStoryPaths(r)).toMatch(/Перевод истории с оригинала[\s\S]*kk → ko/);
    // перевод сохраняет годы — ворота зелёные
    const keep = {
      run: (async (step: AiStep, input: AiInput<AiStep>) => {
        if (step === "translate") {
          const t = input as AiInput<"translate">;
          return { text_ko: t.text_ru, title_ko: t.title, quote_ko: t.quote, names: [] };
        }
        return (stub([]).run as unknown as (s: AiStep, i: AiInput<AiStep>) => Promise<unknown>)(step, input);
      }) as never,
    };
    const ok = await runStoryPaths(keep, [one]);
    expect(ok.chapters[0]!.pair).toMatchObject({ yearsLost: [] });
  });

  it("время вышло — главы в skipped", async () => {
    const p = loadLangPersona("aigerim-kk");
    const r = await runStoryPaths(stub([]), [p], { late: () => true });
    expect(r.chapters).toEqual([]);
    expect(r.skipped.length).toBe(p.chapters.length);
  });
});
