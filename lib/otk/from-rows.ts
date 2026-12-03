// ОТК: «Паспорт книги» семьи (docs/v2/QUALITY_OTK.md §7) — тот же результат lib/otk/result.ts, что пишет прогон eval,
// но собранный из строк book_chapters одного рассказчика. Дальше — те же passport() и criterionRows(), что в отчёте eval.
// Чистая функция без базы: её зовёт /admin/chapters и проверяют тесты.
import { BLOCKS } from "@/content/questions/blocks";
import { readBack } from "@/lib/book/assemble/back";
import { readyChapters } from "@/lib/book/chapters";
import type { BookLevel } from "@/lib/book/level";
import { linkable } from "@/lib/book/level/link";
import { isMainRow, isShownChapter } from "@/lib/book/level/review";
import { LIFE_BLOCKS, type BookChapter, type BookLang } from "@/lib/types";
import { OTK_RESULT_VERSION, otkPersonaResult, pairwiseResult, rubricResult, type OtkPersonaResult } from "./result";
import { OTK_THRESHOLDS } from "./spec";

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
  // #495: главная строка главы — сама сборка: русская или, у рассказа по-казахски, казахская (русская тогда — её перевод)
  const mains = mine.filter((r) => isMainRow(r)).sort((a, b) => LIFE_BLOCKS.indexOf(a.block) - LIFE_BLOCKS.indexOf(b.block));
  // что семья видит на самом деле — тем же правилом, что страница семьи и PDF
  const ready = readyChapters(mine, o.storytellerId);
  const own: BookLang = mains[0]?.lang ?? o.langs[0] ?? "ru";
  const langs = [own, ...o.langs.filter((l) => l !== own)];
  const chapters = mains.map((r) => {
    const s = (r.scores ?? {}) as { voice?: { share?: number; sentences?: number; verbatim?: number }; lengthRatio?: number; names?: { paragraphs?: number; flagged?: number }; facts?: { lost?: string[] }; pairwise?: unknown; coherence?: unknown; attempts?: number };
    const fails = (r.checks ?? []).filter((c) => c.severity === "fail");
    const codeFails = [...new Set(fails.map((c) => c.check).filter((c) => !JUDGE_CHECKS.includes(c)))];
    const shown = ready.has(r.block);
    // сборка готова, но книга читается по-русски: глава из казахского оригинала ждёт русского перевода
    const waiting = !shown && (IN_WORK.includes(r.status) || isShownChapter(r));
    const pair = pairwiseResult.safeParse(s.pairwise);
    const rubric = rubricResult.safeParse(s.coherence);
    return {
      block: r.block,
      title: title(r.block),
      stories: r.story_order?.length ?? 0,
      shown: shown ? ("chapter" as const) : waiting ? ("unrated" as const) : ("stories" as const),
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
      langs: langs.slice(1).map((lang) => {
        const tr = mine.find((x) => x !== r && x.lang === lang && x.block === r.block && x.source_hash === r.source_hash);
        const ok = Boolean(ready.get(r.block)?.texts[lang]);
        // #494: обратный перевод главы другой моделью (scores.back) и имена не по словарю (#529)
        const back = tr ? readBack(tr.scores) : null;
        const why = tr ? [...(tr.checks ?? []).filter((c) => c.severity === "fail").map((c) => `${c.check}: ${c.detail}`), ...(back?.review ? [`обратный перевод: смысл ${back.meaning ?? "—"}, major ${back.major.length} — «проверить перевод»`] : [])] : ["перевода главы нет"];
        return {
          lang,
          shown: ok ? ("chapter" as const) : ("stories" as const),
          meaning: back?.meaning ?? null,
          major: back && !back.error ? back.major.length : null,
          namesWrong: tr ? (tr.checks ?? []).filter((c) => c.check === "name:dict").length : null,
          reasons: ok ? [] : why.map((x) => x.slice(0, 200)),
          // #615: причина одним словом — «Паспорт книги» раскладывает долю перевода главой так же, как eval
          ...(ok
            ? {}
            : {
                why: !shown
                  ? ("base_stories" as const)
                  : tr && (tr.checks ?? []).some((c) => c.severity === "fail")
                    ? ("rules" as const)
                    : back?.review
                      ? back.major.length > OTK_THRESHOLDS.translation.majorMax
                        ? ("major" as const)
                        : ("meaning" as const)
                      : ("error" as const),
              }),
        };
      }),
    };
  });
  // пар соседних показанных глав (перед «Словами внукам» связки не бывает) и сколько связок показано
  const shownBlocks = [...ready.keys()].sort((a, b) => LIFE_BLOCKS.indexOf(a) - LIFE_BLOCKS.indexOf(b));
  const pairs = shownBlocks.filter((b, i) => i > 0 && linkable(b)).length;
  const made = mains.filter((r) => ready.has(r.block) && r.link?.trim()).length;
  const level = o.level;
  return otkPersonaResult.parse({
    version: OTK_RESULT_VERSION,
    persona: o.storytellerId,
    name: o.name,
    sets: [],
    source: "family",
    aiMode: "prod",
    langs,
    startedAt: mains.map((r) => r.updated_at).sort().at(-1) ?? new Date(0).toISOString(),
    storiesPerBlock: Object.fromEntries(mains.map((r) => [r.block, r.story_order?.length ?? 0])),
    chapters,
    book: level
      ? {
          links: { total: pairs, made: Math.min(made, pairs), violations: [] },
          conflicts: { found: level.conflicts.length, seeded: 0, seededFound: 0, missed: [] },
          // вставки строит код из текста книги — здесь показываем, сколько их; дословность сверяет eval (book.inserts)
          inserts: { behest: level.behest.length, behestVerbatim: level.behest.length, words: level.words.words.length, wordsInText: level.words.words.length, missingWords: level.words.missing.length },
        }
      : null,
    facts: null,
  });
}
