// ОТК: маленькие результаты книг для тестов отчёта и статистики (eval/otk/*.test.ts, lib/otk/*.test.ts). Не данные прогона.
import { LIFE_BLOCKS } from "@/lib/types";
import { OTK_RESULT_VERSION, type OtkPersonaResultInput, type PairwiseVerdict } from "@/lib/otk/result";

const TITLES: Record<string, string> = { roots: "Корни", childhood: "Детство", youth: "Юность", work: "Работа", love: "Любовь", hardship: "Трудные времена", traditions: "Традиции", legacy: "Слова внукам" };

/** Книга из восьми разделов: `verdicts` — ответ попарного судьи по разделам (null — раздел рассказами из-за проверок кодом). */
export function fakeBook(persona: string, verdicts: readonly (PairwiseVerdict | null)[], o: { sets?: string[]; stories?: number; aiMode?: string; langs?: ("ru" | "ko" | "kk")[] } = {}): OtkPersonaResultInput {
  const n = o.stories ?? 5;
  return {
    version: OTK_RESULT_VERSION,
    persona,
    name: persona,
    sets: o.sets ?? ["full-book"],
    source: "script",
    aiMode: o.aiMode ?? "gemini",
    langs: o.langs ?? ["ru"],
    startedAt: "2026-12-02T10:00:00.000Z",
    durationMs: 1000,
    storiesPerBlock: Object.fromEntries(LIFE_BLOCKS.map((b) => [b, n])),
    calls: { live: 3, cached: 10, usd: 0.01 },
    chapters: LIFE_BLOCKS.slice(0, verdicts.length).map((block, i) => {
      const v = verdicts[i] ?? null;
      const same = { coherence: v ?? "tie", order: v ?? "tie", voice: "tie" as const, repeats: v ?? "tie" };
      return {
        block,
        title: TITLES[block]!,
        stories: n,
        shown: v === null || v === "stories" ? ("stories" as const) : ("chapter" as const),
        reasons: v === null ? ["voice: голос 40 %"] : v === "stories" ? ["pairwise: судья предпочёл рассказы"] : [],
        code: { ok: v !== null, failed: v === null ? ["voice"] : [], voice: v === null ? 0.4 : 0.8, lengthRatio: 1 },
        reader: { voice: { sentences: 20, verbatim: 17 }, names: { paragraphs: 6, flagged: 0 } },
        pairwise:
          v === null
            ? null
            : { verdict: v, agreed: true, orders: [{ first: "chapter" as const, winner: v, axes: same, reason: "" }, { first: "stories" as const, winner: v, axes: same, reason: "" }], axes: same, reason: "причина судьи", judge: "gpt-test" },
        rubric: v === null ? null : { seams: 3, flow: 4, order: 3, consistency: 4, repeats: 3, avg: 3.4, comment: "" },
      };
    }),
    book: { links: { total: 7, made: 5, violations: [] }, conflicts: { found: 1, seeded: 3, seededFound: 3 }, inserts: { behest: 3, behestVerbatim: 3, words: 6, wordsInText: 6, missingWords: 1 } },
    facts: { found: 9, distorted: 1, lost: 0, lostInAssembly: [] },
  };
}
