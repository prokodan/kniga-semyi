// ОТК: «Паспорт книги» семьи (docs/v2/QUALITY_OTK.md §7) — тот же результат lib/otk/result.ts, что пишет прогон eval,
// но собранный из строк book_chapters одного рассказчика. Дальше — те же passport() и criterionRows(), что в отчёте eval.
// Чистая функция без базы: её зовёт /admin/chapters и проверяют тесты.
import { BLOCKS } from "@/content/questions/blocks";
import { readyChapters } from "@/lib/book/chapters";
import type { BookLevel } from "@/lib/book/level";
import { linkable } from "@/lib/book/level/link";
import { isShownChapter } from "@/lib/book/level/review";
import { LIFE_BLOCKS, type BookChapter, type BookLang } from "@/lib/types";
import { OTK_RESULT_VERSION, otkPersonaResult, pairwiseResult, rubricResult, type OtkPersonaResult } from "./result";

/** Проверки кодом (не судья): отказ по ним — «проверки кодом», а не мнение оценщика. */
const JUDGE_CHECKS = ["coherence", "pairwise"];
const IN_WORK: readonly string[] = ["assembling", "checking", "translating"];
const title = (b: string) => BLOCKS.find((x) => x.id === b)?.ru ?? b;

export interface FamilyBookRows {
  /** id рассказчика — ключ книги */
  storytellerId: string;
  name: string;
  /** Языки книги семьи, первый — язык рассказа */
  langs: readonly BookLang[];
  /** Все строки book_chapters семьи (берём строки этого рассказчика) */
  rows: readonly BookChapter[];
  /** Уровень книги (getBookLevel); null — не посчитан */
  level?: Pick<BookLevel, "conflicts" | "words" | "behest"> | null;
}

export function resultFromRows(o: FamilyBookRows): OtkPersonaResult {
  const mine = o.rows.filter((r) => r.storyteller_id === o.storytellerId);
  const ru = mine.filter((r) => r.lang === "ru").sort((a, b) => LIFE_BLOCKS.indexOf(a.block) - LIFE_BLOCKS.indexOf(b.block));
  const shownBlocks = [...readyChapters(mine, o.storytellerId).keys()];
  const others = o.langs.filter((l) => l !== "ru");
  const chapters = ru.map((r) => {
    const s = (r.scores ?? {}) as { voice?: { share?: number; sentences?: number; verbatim?: number }; lengthRatio?: number; names?: { paragraphs?: number; flagged?: number }; facts?: { lost?: string[] }; pairwise?: unknown; coherence?: unknown; attempts?: number };
    const fails = (r.checks ?? []).filter((c) => c.severity === "fail");
    const codeFails = [...new Set(fails.map((c) => c.check).filter((c) => !JUDGE_CHECKS.includes(c)))];
    const shown = isShownChapter(r);
    const pair = pairwiseResult.safeParse(s.pairwise);
    const rubric = rubricResult.safeParse(s.coherence);
    return {
      block: r.block,
      title: title(r.block),
      stories: r.story_order?.length ?? 0,
      shown: shown ? ("chapter" as const) : IN_WORK.includes(r.status) ? ("unrated" as const) : ("stories" as const),
      reasons: shown ? [] : fails.map((c) => `${c.check}: ${c.detail}`.slice(0, 300)),
      thin: r.status === "rejected" && !r.text?.trim() && (r.attempts ?? 0) === 0,
      code: {
        ok: codeFails.length === 0 && Boolean(r.text?.trim()),
        failed: codeFails,
        voice: typeof s.voice?.share === "number" ? s.voice.share : null,
        lengthRatio: typeof s.lengthRatio === "number" ? s.lengthRatio : null,
        lost: s.facts?.lost ?? [],
        fixed: (r.checks ?? []).filter((c) => c.severity === "fixed").length,
        attempts: r.attempts ?? 0,
      },
      reader: {
        // «Голос» и «Перечень имён» знаем только у собранного текста: раздел рассказами в сводку голоса не идёт
        voice: shown && typeof s.voice?.sentences === "number" && typeof s.voice?.verbatim === "number" ? { sentences: s.voice.sentences, verbatim: s.voice.verbatim } : null,
        names: shown ? { paragraphs: s.names?.paragraphs ?? 0, flagged: s.names?.flagged ?? 0 } : { paragraphs: 0, flagged: 0 },
      },
      pairwise: pair.success ? pair.data : null,
      rubric: rubric.success ? rubric.data : null,
      langs: others.map((lang) => {
        const tr = mine.find((x) => x.lang === lang && x.block === r.block && x.source_hash === r.source_hash);
        const ok = shown && tr?.status === "ready";
        return { lang, shown: ok ? ("chapter" as const) : ("stories" as const), reasons: ok ? [] : tr ? (tr.checks ?? []).filter((c) => c.severity === "fail").map((c) => `${c.check}: ${c.detail}`.slice(0, 200)) : ["перевода главы нет"] };
      }),
    };
  });
  // пар соседних показанных глав (перед «Словами внукам» связки не бывает) и сколько связок показано
  const pairs = shownBlocks.filter((b, i) => i > 0 && linkable(b)).length;
  const made = ru.filter((r) => isShownChapter(r) && r.link?.trim()).length;
  const level = o.level;
  return otkPersonaResult.parse({
    version: OTK_RESULT_VERSION,
    persona: o.storytellerId,
    name: o.name,
    sets: [],
    source: "family",
    aiMode: "prod",
    langs: [...o.langs],
    startedAt: ru.map((r) => r.updated_at).sort().at(-1) ?? new Date(0).toISOString(),
    storiesPerBlock: Object.fromEntries(ru.map((r) => [r.block, r.story_order?.length ?? 0])),
    chapters,
    book: level
      ? {
          links: { total: pairs, made: Math.min(made, pairs), violations: [] },
          conflicts: { found: level.conflicts.length, seeded: 0, seededFound: 0 },
          // вставки строит код из текста книги — здесь показываем, сколько их; дословность сверяет eval (book.inserts)
          inserts: { behest: level.behest.length, behestVerbatim: level.behest.length, words: level.words.words.length, wordsInText: level.words.words.length, missingWords: level.words.missing.length },
        }
      : null,
    facts: null,
  });
}
