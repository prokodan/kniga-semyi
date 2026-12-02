// ОТК: прогон ОДНОЙ книги (одной личности eval) → результат по схеме lib/otk/result.ts (docs/v2/QUALITY_OTK.md §6).
//
// Тот же путь, что у семьи с флагами book_assembler + judge_pairwise: истории после edit v2 → шаг assemble → проверки
// кодом (lib/book/assemble/checks.ts) → попарное сравнение «глава против рассказов» (lib/otk/pairwise.ts) → уровень книги
// (связки, противоречия, вставки, оценщик книги). Что видит читатель, решают те же правила, что в продукте.
// Прежнего прогона «без флага» (истории edit v1 + их оценка) здесь нет: на главный вопрос отвечает попарное сравнение,
// и это половина вызовов. Рубрика «Связность 1–5» — диагностика «где чинить».
// Личности независимы: каждую можно гнать отдельным процессом и складывать JSON в одну папку (buildQualityReport).
import type { AiRouter } from "@/lib/ai/router";
import { AiUnavailableError } from "@/lib/ai/types";
import { JudgeUnratedError, assembleWithRetry, judgeChapter, readerText } from "@/lib/book/assemble/chapter";
import { namesMetricWithLadders, type ChapterChecks, type Composed } from "@/lib/book/assemble/checks";
import { namesMetric, voiceMetric } from "@/lib/book/assemble/metrics";
import { chapterTitle, orderStories, thinChapter, type ChapterSource } from "@/lib/book/assemble/source";
import { translateChapter } from "@/lib/book/assemble/translate";
import { chapterPieces, type ReadyChapter } from "@/lib/book/chapters";
import { bookLevel } from "@/lib/book/level";
import { narratorWords } from "@/lib/book/level/link";
import { makeLink } from "@/lib/book/level/link-run";
import { insertsCheck, judgeBook, linksCheck, seededConflicts, type BookChapterText, type LinkToCheck } from "@/lib/otk/book";
import { judgePairwise, storiesText } from "@/lib/otk/pairwise";
import { OTK_RESULT_VERSION, otkPersonaResult, type OtkChapter, type OtkPersonaResult, type PairwiseResult } from "@/lib/otk/result";
import { BOOK_VERSION } from "@/lib/otk/spec";
import { namesForTranslate } from "@/lib/pipeline/entities";
import { namesForTranslateKk, requiredSpellingsKk } from "@/lib/pipeline/kk";
import { requiredSpellings } from "@/lib/pipeline/names";
import { DEFAULT_CULTURE_PACKS, LIFE_BLOCKS, type BookLang, type FamilyEntity, type LifeBlock } from "@/lib/types";
import { storiesFromScript, storiesFromSimulation, type AsmStory } from "../assembler";
import { cards, toSource } from "../assembler-after";
import { SimBudgetError, withBudget } from "../sim/budget";
import { checkFacts, tally } from "../sim/facts";
import type { Persona } from "../sim/persona";
import { perBlockBank, type SetMember } from "./sets";

type Ai = Pick<AiRouter, "run">;
type JudgeAi = Ai & Partial<Pick<AiRouter, "runWithMeta">>;

export interface OtkRunOptions {
  persona: Persona;
  /** Наборы и способ получить истории (eval/otk/sets.ts) */
  member: SetMember;
  /** Истории: интервью-симулятор, edit, перевод главы */
  ai: Ai;
  /** Сборка главы и связки — своей моделью (как в продукте); нет — тот же роутер */
  assembleAi?: Ai;
  /** Судья: попарное сравнение, рубрика, оценщик книги — НЕ модель сборки; нет — тот же роутер */
  judgeAi?: JudgeAi;
  aiMode?: string;
  /** Лимит вызовов на истории (симулятор и edit; считаются и попадания в кэш) */
  maxCalls?: number;
  /** Рубрика-диагностика собранных глав (по умолчанию да) */
  rubric?: boolean;
  /** Собранная глава, прошедшая проверки кодом (вход судьи) — для калибровки шума (eval/otk/calibrate.ts) */
  onChapter?: (x: { persona: string; block: LifeBlock; title: string; src: ChapterSource; text: string }) => void;
  /** Не звать попарного судью (калибровка зовёт его сама, мимо кэша) */
  pairwise?: boolean;
  /** Сколько глав судья оценивает одновременно (настоящий ИИ — 4; по умолчанию 1) */
  judgeConcurrency?: number;
  /** Оценщик книги (по умолчанию да) */
  bookJudge?: boolean;
  /** Перевод глав на языки книги (набор «Языки»; по умолчанию нет — quick считает только язык рассказа) */
  translate?: boolean;
  commit?: string;
  variant?: string;
  /** Счётчики прогона на момент вызова: живые вызовы, кэш, цена — результат пишет разницу «после − до» */
  meter?: () => { live: number; cached: number; usd: number | null };
  models?: () => { stories: string[]; assemble: string[]; judge: string[] };
  now?: () => number;
}

const softError = (e: unknown): e is AiUnavailableError | SimBudgetError => e instanceof AiUnavailableError || e instanceof SimBudgetError;

interface Built {
  block: LifeBlock;
  src: ChapterSource;
  composed: Composed | null;
  chapter: OtkChapter;
  /** Что видит читатель */
  reader: string;
}

export async function runOtkPersona(o: OtkRunOptions): Promise<OtkPersonaResult> {
  const now = o.now ?? (() => Date.now());
  const t0 = now();
  const meter0 = o.meter?.();
  const { persona, member } = o;
  const errors: string[] = [];
  const scripted = persona.script.length > 0;
  const langs: BookLang[] = persona.bookLangs?.length ? persona.bookLangs : scripted ? ["ru"] : ["ru", "ko"];
  const kkOriginal = !scripted && langs[0] === "kk";

  // ---- истории (edit v2, как у семьи с флагом) ----
  const budget = withBudget(o.ai, o.maxCalls);
  const entities: FamilyEntity[] = [];
  let stories: AsmStory[];
  if (scripted) stories = await storiesFromScript(persona, budget.ai, { v2: true, entitiesOut: entities });
  else {
    const bank = member.perBlock ? perBlockBank(persona.packs, member.perBlock) : undefined;
    stories = await storiesFromSimulation(persona, budget.ai, { questions: bank ? bank.all().length : (member.questions ?? 4), maxCalls: o.maxCalls, bookAssembler: true, ...(bank ? { bank } : {}) });
  }
  for (const s of stories) if (s.error) errors.push(`${s.questionId}: ${s.error}`);

  const asm = withBudget(o.assembleAi ?? o.ai, LIFE_BLOCKS.length * 2 + 2);
  const linker = withBudget(o.assembleAi ?? o.ai, LIFE_BLOCKS.length * 2);
  // попарно — два захода на главу (+ повторы формата), рубрика — один, книга — один
  const judgeRouter: JudgeAi = o.judgeAi ?? o.ai;
  const translator = withBudget(o.ai, LIFE_BLOCKS.length * 2 * Math.max(1, langs.length - 1) + 4);

  // ---- главы: сначала сборка всех разделов (модель сборки, свой темп), потом судья по всем главам ----
  interface Draft {
    block: LifeBlock;
    src: ChapterSource;
    title: string;
    answers: string[];
    reasons: string[];
    composed: Composed | null;
    checks: ChapterChecks | null;
    attempts: number;
    thin: string | null;
    text: string;
    rubric: OtkChapter["rubric"];
    pairwise: PairwiseResult | null;
    unrated: boolean;
  }
  const drafts: Draft[] = [];
  const storiesPerBlock: Record<string, number> = {};
  for (const block of LIFE_BLOCKS) {
    const src = toSource(persona, block, stories, entities);
    storiesPerBlock[block] = src.stories.length;
    if (!src.stories.length) continue;
    const d: Draft = { block, src, title: chapterTitle(block), answers: orderStories(src.stories, src.birthYear).flatMap((s) => s.answers), reasons: [], composed: null, checks: null, attempts: 0, thin: thinChapter(src), text: "", rubric: null, pairwise: null, unrated: false };
    if (d.thin) d.reasons.push(`structure: ${d.thin}`);
    else {
      try {
        const a = await assembleWithRetry(asm.ai, src);
        d.composed = a.composed;
        d.checks = a.checks;
        d.attempts = a.attempts;
        if (!a.checks.ok) d.reasons.push(...a.checks.issues.filter((i) => i.severity === "fail").map((i) => `${i.check}: ${i.detail}`.slice(0, 300)));
      } catch (e) {
        if (!softError(e)) throw e;
        errors.push(`сборка «${d.title}»: ${e.message.slice(0, 200)}`);
        d.reasons.push(`сборка не удалась: ${e.message.slice(0, 160)}`);
      }
    }
    d.text = d.composed?.text.trim() ? readerText(d.composed) : "";
    drafts.push(d);
  }

  // судья — другая модель и другой провайдер: главы оцениваем по несколько сразу (результат от порядка не зависит)
  const judgeOne = async (d: Draft) => {
    if (!d.text) return;
    await Promise.all([
      // рубрика — диагностика «где чинить»: оцениваем собранный текст, даже если проверки кодом его не пропустили
      (async () => {
        if (o.rubric === false) return;
        try {
          const c = await judgeChapter(judgeRouter, d.src, d.text);
          d.rubric = { seams: c.seams, flow: c.flow, order: c.order, consistency: c.consistency, repeats: c.repeats, avg: c.avg, comment: c.comment };
        } catch (e) {
          if (!softError(e)) throw e;
          errors.push(`рубрика «${d.title}»: ${e.message.slice(0, 200)}`);
        }
      })(),
      // главный вопрос — только там, где его задаёт продукт: проверки кодом чистые
      (async () => {
        if (!d.checks?.ok) return;
        o.onChapter?.({ persona: persona.key, block: d.block, title: d.title, src: d.src, text: d.text });
        if (o.pairwise === false) return;
        try {
          d.pairwise = await judgePairwise(judgeRouter, d.src, d.text);
          if (d.pairwise.verdict === "stories") d.reasons.push(`pairwise: судья предпочёл рассказы — ${d.pairwise.reason}`.slice(0, 400));
        } catch (e) {
          if (!softError(e)) throw e;
          d.unrated = true;
          errors.push(`попарное сравнение «${d.title}»: ${e.message.slice(0, 200)}`);
          d.reasons.push(`не оценено: ${e instanceof JudgeUnratedError ? "судья ответил не по формату и после повтора" : "судья не ответил"} — это не отказ главе`);
        }
      })(),
    ]);
  };
  const queue = [...drafts];
  await Promise.all(Array.from({ length: Math.max(1, Math.min(o.judgeConcurrency ?? 1, queue.length)) }, async () => {
    for (let d = queue.shift(); d; d = queue.shift()) await judgeOne(d);
  }));

  const built: Built[] = drafts.map((d) => {
    const { block, src, composed, checks } = d;
    const asCards = cards(src);
    const shown: OtkChapter["shown"] = d.unrated ? "unrated" : d.text && checks?.ok && d.pairwise && d.pairwise.verdict !== "stories" ? "chapter" : "stories";
    const isChapter = shown === "chapter" && composed !== null;
    const names = isChapter ? namesMetricWithLadders(composed!.paragraphs, persona.people) : namesMetric(asCards.paragraphs, persona.people);
    const voice = kkOriginal ? null : voiceMetric(isChapter ? composed!.text : asCards.text, d.answers);
    const chapter: OtkChapter = {
      block,
      title: d.title,
      stories: src.stories.length,
      shown,
      reasons: d.reasons,
      thin: Boolean(d.thin),
      code: {
        ok: Boolean(checks?.ok),
        failed: checks ? [...new Set(checks.issues.filter((i) => i.severity === "fail").map((i) => i.check))] : d.thin ? ["structure"] : [],
        voice: checks && !kkOriginal ? checks.scores.voice.share : null,
        lengthRatio: checks ? checks.scores.lengthRatio : null,
        lost: checks?.scores.facts.lost ?? [],
        fixed: composed?.fixed.length ?? 0,
        attempts: d.attempts,
      },
      reader: { voice: voice ? { sentences: voice.sentences, verbatim: voice.verbatim } : null, names: { paragraphs: names.paragraphs, flagged: names.flagged } },
      pairwise: d.pairwise,
      rubric: d.rubric,
      langs: [],
      ...(d.text ? { texts: { chapter: d.text, stories: storiesText(src) } } : {}),
    };
    return { block, src, composed, chapter, reader: isChapter ? d.text : asCards.text };
  });

  // ---- перевод глав на языки книги (набор «Языки») ----
  if (o.translate && langs.length > 1) {
    for (const b of built) {
      for (const lang of langs.slice(1)) {
        if (b.chapter.shown !== "chapter" || !b.composed) {
          b.chapter.langs.push({ lang, shown: "stories", meaning: null, major: null, namesWrong: null, reasons: ["раздел показан рассказами — переводить главой нечего"] });
          continue;
        }
        if (lang === "ru") {
          // рассказ по-казахски: русская глава — уже перевод; глава из казахского оригинала — #567
          b.chapter.langs.push({ lang, shown: "chapter", meaning: null, major: null, namesWrong: null, reasons: ["русский текст — перевод рассказа (kk первым)"] });
          continue;
        }
        try {
          const t = await translateChapter(translator.ai, {
            lang,
            block: b.block,
            chapter: b.composed,
            names: lang === "ko" ? namesForTranslate(entities) : namesForTranslateKk(entities),
            required: lang === "ko" ? requiredSpellings(entities) : requiredSpellingsKk(entities),
          });
          b.chapter.langs.push({ lang, shown: t.ok ? "chapter" : "stories", meaning: null, major: null, namesWrong: null, reasons: t.ok ? [] : t.flags.filter((f) => f.severity === "major").map((f) => `${f.rule}: ${f.detail}`.slice(0, 200)).slice(0, 6) });
        } catch (e) {
          if (!softError(e)) throw e;
          errors.push(`перевод «${b.chapter.title}» → ${lang}: ${e.message.slice(0, 200)}`);
          b.chapter.langs.push({ lang, shown: "stories", meaning: null, major: null, namesWrong: null, reasons: [`перевод не удался: ${e.message.slice(0, 120)}`] });
        }
      }
    }
  }

  // ---- уровень книги ----
  const shownChapters = built.filter((b) => b.chapter.shown === "chapter" && b.composed);
  const links: LinkToCheck[] = [];
  const present = built.map((b) => b.block);
  for (const cur of shownChapters) {
    if (cur.block === "legacy") continue;
    const before = present[present.indexOf(cur.block) - 1];
    const prev = before ? shownChapters.find((x) => x.block === before) : undefined;
    if (!prev) continue;
    const sources = [narratorWords(cur.src), narratorWords(prev.src), prev.composed!.text, cur.composed!.text].join("\n\n");
    try {
      const made = await makeLink(
        linker.ai,
        { src: cur.src, chapterText: cur.composed!.text, previousBlock: prev.block, previousText: prev.composed!.text },
        { sources, chapterText: cur.composed!.text, titles: [chapterTitle(cur.block), chapterTitle(prev.block)], gender: cur.src.gender },
      );
      links.push({ block: cur.block, link: made.link, sources });
    } catch (e) {
      if (!softError(e)) throw e;
      errors.push(`связка «${chapterTitle(cur.block)}»: ${e.message.slice(0, 200)}`);
      links.push({ block: cur.block, link: null, sources });
    }
  }
  const ready = new Map<LifeBlock, ReadyChapter>(
    shownChapters.map((c) => [
      c.block,
      { block: c.block, storytellerId: persona.key, storyOrder: c.composed!.storyOrder, texts: { ru: { lang: "ru" as const, title: c.composed!.subtitle || null, epigraph: c.composed!.epigraph || null, pieces: chapterPieces({ text: c.composed!.text, captions: c.composed!.captions }) } } },
    ]),
  );
  const withText = stories.filter((s) => s.text_ru);
  const level = bookLevel({
    stories: withText.map((s, i) => ({ id: s.id, block: s.block, title: s.title ?? null, quote: s.quote ?? null, text_ru: s.text_ru!, facts: s.facts ?? [], status: "ready" as const, parent_story_id: null, created_at: new Date(Date.UTC(2026, 0, 1) + i * 60_000).toISOString() })),
    chapters: ready,
    packs: persona.packs ?? DEFAULT_CULTURE_PACKS,
    entities: entities.map((e) => ({ kind: e.kind, name_ru: e.name_ru, description: e.kind === "word" ? e.description : null })),
  });
  const seeds = seededConflicts(withText.map((s) => ({ id: s.id, block: s.block, title: s.title ?? null, facts: s.facts ?? [] })));
  const inserts = insertsCheck(level, { bookText: [...built.map((b) => b.reader), ...withText.map((s) => s.text_ru!)].join("\n\n"), legacyTexts: withText.filter((s) => s.block === "legacy").map((s) => s.text_ru!) });
  if (inserts.notVerbatim.length) errors.push(`вставки не дословны: ${inserts.notVerbatim.slice(0, 4).join("; ")}`);
  if (seeds.missed.length) errors.push(`посев противоречий не найден: ${seeds.missed.slice(0, 3).join("; ")}`);
  let readable: NonNullable<OtkPersonaResult["book"]>["readable"] = null;
  if (o.bookJudge !== false && built.length >= 2) {
    const chaptersForJudge: BookChapterText[] = built.map((b) => ({ block: b.block, title: b.chapter.title, link: links.find((l) => l.block === b.block)?.link ?? "", text: b.reader, assembled: b.chapter.shown === "chapter" }));
    try {
      readable = await judgeBook(judgeRouter, chaptersForJudge);
      if (!readable) errors.push("оценщик книги: ответ без оценки");
    } catch (e) {
      if (!softError(e)) throw e;
      errors.push(`оценщик книги: ${e.message.slice(0, 200)}`);
    }
  }

  // ---- эталонные факты личности в том, что видит читатель ----
  const factChecks = checkFacts(persona.keyFacts, built.map((b) => b.reader).join("\n\n"));
  const inStories = checkFacts(persona.keyFacts, built.map((b) => b.src.stories.map((s) => s.text).join("\n\n")).join("\n\n"));
  const lostInAssembly = factChecks.filter((f, i) => f.status !== "found" && inStories[i]?.status === "found").map((f) => f.fact);
  const facts = tally(factChecks);

  const meter1 = o.meter?.();
  return otkPersonaResult.parse({
    version: OTK_RESULT_VERSION,
    persona: persona.key,
    name: persona.name,
    sets: member.sets,
    source: scripted ? "script" : "simulation",
    aiMode: o.aiMode ?? "mock",
    bookVersion: BOOK_VERSION,
    langs,
    startedAt: new Date(t0).toISOString(),
    durationMs: Math.max(0, now() - t0),
    ...(o.commit ? { commit: o.commit } : {}),
    ...(o.variant ? { variant: o.variant } : {}),
    models: o.models?.() ?? { stories: [], assemble: [], judge: [] },
    calls: meter0 && meter1 ? { live: meter1.live - meter0.live, cached: meter1.cached - meter0.cached, usd: meter1.usd !== null && meter0.usd !== null ? meter1.usd - meter0.usd : null } : { live: 0, cached: 0, usd: null },
    storiesPerBlock,
    chapters: built.map((b) => b.chapter),
    book: {
      readable,
      links: linksCheck(links),
      conflicts: { found: level.conflicts.length, seeded: seeds.seeded, seededFound: seeds.seededFound },
      inserts: { behest: inserts.behest, behestVerbatim: inserts.behestVerbatim, words: inserts.words, wordsInText: inserts.wordsInText, missingWords: inserts.missingWords },
    },
    facts: persona.keyFacts.length ? { found: facts.found, distorted: facts.distorted, lost: facts.lost, lostInAssembly } : null,
    errors,
  });
}
