// eval сборщика книги 2.0 — «после» (#447, docs/v2/BOOK_ASSEMBLER.md §3.4–3.5, §4): глава с флагом book_assembler.
//
// «Без флага» (runAssembler, #425) — истории раздела карточками подряд, edit v1. «С флагом» — истории после edit v2
// (#426 / #463), шаг assemble и ТЕ ЖЕ проверки кодом, что на сервере (lib/book/assemble): факты, «Голос», слова семьи,
// «Перечень имён», оценщик «Связности». Глава не прошла проверки — читатель видит истории v2 карточками (как в продукте).
// Оценщик один и тот же в обоих прогонах и видит пары «вопрос → ответ» (как судья в #463).
//
// Ворота включения флага (§4): на том же оценщике «Связность» с флагом выше, чем без; «Перечень имён» → 0; факты не
// хуже; «потеряно при сборке» = 0. Плюс сравнение с базой «до» из #453 (eval/baseline/assembler-before.md, --compare).
//
// #498 (решение Данила 01.12): сборка — Gemini Flash, оценщик — gpt-5.4-mini (оценщик ≠ сборщик). Тем же прогоном —
// сравнение с прежней моделью сборки (Flash-Lite) на том же оценщике и тех же историях, доля отклонённых глав и цена
// главы числом, кейсы главы «Корни» Сәуле из #483 (eval/assembler-cases.ts). Колонка «Flash-Lite #483» — прошлый отчёт
// (eval/baseline/assembler-after.md, --compare-after): его судил Flash, поэтому с новыми числами он сравним лишь грубо.
import { evalConcurrency, mapLimit } from "./concurrency";
import { AiUnavailableError } from "@/lib/ai/types";
import { OTK_THRESHOLDS } from "@/lib/otk/spec";
import { JudgeUnratedError, assembleWithRetry, judgeChapter, readerText, type OriginSource } from "@/lib/book/assemble/chapter";
import { chapterOrigin, originalText } from "@/lib/book/assemble/origin";
import { COHERENCE_MIN, VOICE_MIN, namesMetricWithLadders, type ChapterChecks, type Composed } from "@/lib/book/assemble/checks";
import { chapterGaps, chapterTitle, orderStories, thinChapter, type ChapterSource, type SourceStory } from "@/lib/book/assemble/source";
import { chapterPieces, type ReadyChapter } from "@/lib/book/chapters";
import { bookLevel } from "@/lib/book/level";
import { conflictText } from "@/lib/book/level/conflicts";
import { narratorWords } from "@/lib/book/level/link";
import { makeLink } from "@/lib/book/level/link-run";
import { narratorGender } from "@/lib/book/narrator";
import { DEFAULT_CULTURE_PACKS, LIFE_BLOCKS, type FamilyEntity, type LifeBlock } from "@/lib/types";
import {
  judgeCoherence,
  namesMetric,
  runAssembler,
  splitParagraphs,
  storiesFromScript,
  storiesFromSimulation,
  voiceMetric,
  type AsmOptions,
  type AsmRun,
  type AsmStory,
  type AsmSummary,
  type CoherenceScore,
} from "./assembler";
import { runAssemblerCases, runTailCases, type CaseResult } from "./assembler-cases";
import { SimBudgetError, withBudget } from "./sim/budget";
import { checkFacts, tally, type FactCheck } from "./sim/facts";
import { KK_PERSONAS, renderTranslateBlock, translateAssembled, translateBudget, type LangGate, type TranslateRun } from "./assembler-translate";
import type { NamePair } from "@/lib/pipeline/names";

export interface AfterChapter {
  block: LifeBlock;
  title: string;
  stories: number;
  /** assembled — глава собрана и прошла проверки; rejected — не прошла, читатель видит истории v2 карточками */
  status: "assembled" | "rejected";
  /** Почему отклонена (проверки кода и / или оценщик) */
  reasons: string[];
  /**
   * #527: глава прошла проверки кода, но оценщик её НЕ ОЦЕНИЛ (ответ не по формату после повтора или оценщик недоступен).
   * Это не отказ: в продукте глава ждёт оценщика и таймер повторяет; в eval читатель видит карточки, а в «отклонённые»
   * такая глава не считается.
   */
  unrated?: boolean;
  /** Что исправлено без ИИ */
  fixed: string[];
  attempts: number;
  /** Связность того, что видит читатель (собранная глава или карточки v2) */
  coherence: CoherenceScore | null;
  /** Связность собранного текста, даже если глава отклонена, — для подбора порогов */
  assembledCoherence: number | null;
  /** «Голос» и длина собранного текста (до порога) — для подбора порога «Голоса» */
  assembledVoice: number | null;
  assembledLength: number | null;
  voice: { sentences: number; verbatim: number; share: number; lengthRatio: number } | null;
  names: { paragraphs: number; flagged: number; maxNew: number };
  ladders: number;
  captions: number;
  /** Пустые must-пункты костяка */
  gaps: string[];
  /** Потеряно при сборке по проверке кода (имена, места, годы историй, которых нет в собранном тексте) */
  lost: string[];
}

export interface AfterRun {
  chapters: AfterChapter[];
  coherence: number | null;
  axes: AsmRun["axes"];
  names: { paragraphs: number; flagged: number; share: number };
  voice: AsmRun["voice"];
  facts: AsmRun["facts"];
  factChecks: FactCheck[];
  /** Факты-якоря, которые были в историях v2, но пропали из того, что видит читатель */
  lostInAssembly: string[];
  assembled: number;
  rejected: number;
  aiCalls: number;
  errors: string[];
  texts: { block: LifeBlock; status: AfterChapter["status"]; subtitle: string; epigraph: string; text: string }[];
  /** #483: кейсы главы (eval/assembler-cases.ts) — на собранном тексте, даже если глава потом отклонена */
  cases: CaseResult[];
  /** Волна 3a: уровень книги — связки между главами, противоречия, вставки (нет — прогон без уровня книги) */
  level?: AfterLevel;
  /** Полировка языков: перевод собранных глав и «Наказа», обратный перевод (#494 #529 #548) */
  translate?: TranslateRun;
  /** #495: главы, собранные из казахского оригинала */
  kkChapters?: LifeBlock[];
}

/** Волна 3a (§3.7–3.8): что получилось на уровне книги у одной личности. */
export interface AfterLevel {
  /** Связки между соседними собранными главами: текст или почему её нет (проверки кодом) */
  links: { block: LifeBlock; previous: LifeBlock; link: string | null; reasons: string[]; attempts: number }[];
  /** «Проверьте: …» — противоречия между главами по facts */
  conflicts: string[];
  /** «Слова нашей семьи»: слово — значение (словарь семьи, глоссарий пакета) */
  words: { word: string; meaning: string }[];
  /** Слова семьи без значения — во вставку не идут */
  missingWords: string[];
  /** «Наказ внукам» — дословные фразы */
  behest: string[];
  /** #530: главы, которые не собирались вовсе (рассказчик отвечает одним-двумя словами) */
  thin: LifeBlock[];
}

/** #498: тот же прогон с другой моделью сборки (истории и оценщик — те же). */
export interface AfterVariant {
  key: string;
  /** Как назвать в отчёте: «Flash-Lite» */
  label: string;
  run: AfterRun;
}

/** `after` — основная модель сборки (первая в --assemble); `variants` — остальные, для сравнения. */
export type AsmRunCompared = AsmRun & { after?: AfterRun; afterLabel?: string; variants?: AfterVariant[] };

const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);

export function toSource(persona: AsmOptions["persona"], block: LifeBlock, stories: AsmStory[], entities: FamilyEntity[]): OriginSource {
  const mine = stories.filter((s) => s.block === block && s.text_ru);
  const answersOf = (s: AsmStory) => [s.answer, ...s.followups.map((f) => f.a)].filter((a) => a.trim());
  // #495: язык главы — по словам рассказчика (как на сервере, lib/book/assemble/job.ts)
  const origin = chapterOrigin(mine.map((s) => ({ answers: answersOf(s) })));
  const own: SourceStory[] = mine.map((s, i) => {
    const text = originalText({ answers: answersOf(s), textRu: s.text_ru!, textKk: s.text_kk ?? null }, origin);
    const kkStory = origin === "kk" && text.lang === "kk" && text.text !== s.text_ru;
    return {
      id: s.id,
      questionId: s.questionId,
      question: s.question,
      title: kkStory ? "" : (s.title ?? ""),
      text: text.text,
      quote: kkStory ? "" : (s.quote ?? ""),
      facts: s.facts ?? [],
      answers: answersOf(s),
      followups: s.followups.map((f) => ({ question: f.q, answer: f.a })),
      // порядок записи = порядок, в котором спрашивали
      createdAt: new Date(Date.UTC(2026, 0, 1) + (stories.indexOf(s) * 60 + i) * 1000).toISOString(),
    };
  });
  return {
    block,
    storytellerName: persona.name,
    gender: persona.gender ?? narratorGender({ answers: own.map((s) => s.text), name: persona.name }),
    packs: persona.packs ?? DEFAULT_CULTURE_PACKS,
    stories: own,
    entities: entities.map((e) => ({ kind: e.kind, name_ru: e.name_ru, description: e.description })),
    birthYear: persona.birthYear ?? null,
    ...(origin === "kk" ? { lang: "kk" as const } : {}),
  };
}

/** Истории v2 карточками в порядке костяка — то, что видит читатель, если глава не прошла проверки. */
export function cards(src: ChapterSource) {
  const ordered = orderStories(src.stories, src.birthYear);
  return { text: ordered.map((s) => `## ${s.title}\n\n${s.text}`).join("\n\n"), paragraphs: ordered.flatMap((s) => splitParagraphs(s.text)) };
}

export async function runAssemblerAfter(o: AsmOptions): Promise<AfterRun> {
  const budget = withBudget(o.ai, o.maxCalls);
  // #498: сборка — своим роутером (своя модель); ≤ 2 захода на главу
  const asm = o.assembleAi ? withBudget(o.assembleAi, LIFE_BLOCKS.length * 2 + 2) : budget;
  // волна 3a: связки между главами — тем же роутером сборки, своим лимитом (≤ 2 захода на связку)
  const linker = withBudget(o.assembleAi ?? o.ai, LIFE_BLOCKS.length * 2);
  const assembledChapters: { block: LifeBlock; src: OriginSource; composed: Composed }[] = [];
  const thin: LifeBlock[] = [];
  // #527: + запас на повтор оценки, если оценщик ответил не по формату
  const judge = withBudget(o.judgeAi ?? o.ai, LIFE_BLOCKS.length * 2 + 4);
  const errors: string[] = [];
  const scripted = o.persona.script.length > 0;
  const entities: FamilyEntity[] = [];
  const cases: CaseResult[] = [];
  // полировка языков: языки книги личности (не задано — книга v1, RU + KR) и что переводить
  const bookLangs = o.persona.bookLangs ?? (["ru", "ko"] as const);
  const translating = o.translate !== false && o.links !== false;
  const simNames: NamePair[] = [];
  const stories = scripted
    ? await storiesFromScript(o.persona, budget.ai, { blocks: o.blocks, v2: true, entitiesOut: entities })
    : await storiesFromSimulation(o.persona, budget.ai, {
        questions: o.questions ?? 4,
        maxCalls: o.maxCalls,
        bookAssembler: true,
        // #529: семья RU + KR — истории переводятся на корейский (словарь семьи), как в конвейере
        ...(translating && bookLangs.includes("ko") ? { withKo: true, namesOut: simNames } : {}),
      });
  for (const s of stories) if (s.error) errors.push(`${s.questionId}: ${s.error}`);
  const kkOriginal = !scripted && o.persona.bookLangs?.[0] === "kk";
  const kkChapters: LifeBlock[] = [];

  const chapters: AfterChapter[] = [];
  const texts: AfterRun["texts"] = [];
  const storiesText: string[] = [];
  // #607: главы личности независимы (истории и словарь уже готовы) — сборка и оценка идут по нескольку глав сразу
  // (EVAL_CONCURRENCY); всё, что копится по ходу (ошибки, onJudged, кейсы), собираем после — в порядке глав карты жизни.
  const perBlock = await mapLimit(LIFE_BLOCKS, o.concurrency ?? evalConcurrency(), async (block) => {
    const src = toSource(o.persona, block, stories, entities);
    if (!src.stories.length) return null;
    const errs: string[] = [];
    let judgedInfo: Parameters<NonNullable<AsmOptions["onJudged"]>>[0] | null = null;
    const answers = orderStories(src.stories, src.birthYear).flatMap((s) => s.answers);
    let composed: Composed | null = null;
    let checks: ChapterChecks | null = null;
    let attempts = 0;
    const reasons: string[] = [];
    // #530: рассказчик отвечает одним-двумя словами — главу не собираем (как в продукте): сразу карточки, без модели
    const thinReason = thinChapter(src);
    if (thinReason) {
      reasons.push(`thin: ${thinReason}`);
    }
    try {
      if (!thinReason) {
        const a = await assembleWithRetry(asm.ai, src);
        composed = a.composed;
        checks = a.checks;
        attempts = a.attempts;
        if (!checks.ok) reasons.push(...checks.issues.filter((i) => i.severity === "fail").map((i) => `${i.check}: ${i.detail}`));
      }
    } catch (e) {
      if (!(e instanceof AiUnavailableError || e instanceof SimBudgetError)) throw e;
      errs.push(`сборка «${chapterTitle(block)}»: ${e.message}`);
      reasons.push(`сборка не удалась: ${e.message.slice(0, 160)}`);
    }
    // оценщик — тот же, что у «без флага»; собранный текст оцениваем всегда (порог подбираем на всех главах)
    let assembledScore: CoherenceScore | null = null;
    let unrated = false;
    if (composed?.text.trim()) {
      try {
        const c = await judgeChapter(judge.ai, src, readerText(composed));
        assembledScore = { ...c, id: block };
        judgedInfo = { persona: o.persona.key, block, title: chapterTitle(block), src, text: readerText(composed), first: c.avg };
        if (c.avg < COHERENCE_MIN) reasons.push(`coherence: связность ${c.avg.toFixed(2)} ниже порога ${COHERENCE_MIN}`);
      } catch (e) {
        if (!(e instanceof AiUnavailableError || e instanceof SimBudgetError)) throw e;
        errs.push(`связность «${chapterTitle(block)}»: ${e.message}`);
        // #527: сбой оценщика — не отказ главе; «не оценено» считаем отдельно от отклонённых
        unrated = Boolean(checks?.ok);
        reasons.push(`не оценено: ${e instanceof JudgeUnratedError ? "оценщик ответил не по формату и после повтора" : "оценщик не ответил"} — это не отказ главе`);
      }
    }
    const ok = Boolean(composed && checks?.ok && assembledScore && assembledScore.avg >= COHERENCE_MIN);
    let coherence = assembledScore;
    let shown: { text: string; names: AfterChapter["names"]; voiceText: string };
    if (ok && composed) {
      const n = namesMetricWithLadders(composed.paragraphs, o.persona.people);
      shown = { text: readerText(composed), names: { paragraphs: n.paragraphs, flagged: n.flagged, maxNew: n.maxNew }, voiceText: composed.text };
    } else {
      // как в продукте: глава не прошла — истории (уже v2) карточками; их связность судит тот же оценщик
      const c = cards(src);
      const n = namesMetric(c.paragraphs, o.persona.people);
      shown = { text: c.text, names: { paragraphs: n.paragraphs, flagged: n.flagged, maxNew: n.maxNew }, voiceText: c.text };
      try {
        coherence = await judgeCoherence(judge.ai, { block, title: chapterTitle(block), stories: orderStories(src.stories, src.birthYear).map((s) => stories.find((x) => x.id === s.id)!), text: c.text, paragraphs: c.paragraphs });
      } catch (e) {
        if (!(e instanceof AiUnavailableError || e instanceof SimBudgetError)) throw e;
        errs.push(`связность карточек «${chapterTitle(block)}»: ${e.message}`);
        coherence = null;
      }
    }
    // #495: «Голос» — по ответам на языке рассказа: у главы из казахского оригинала ответы и текст на одном языке. Рассказ
    // по-казахски, а глава из русского перевода (старый путь) — «Голос» мерить нечем, как раньше
    const sameLang = !kkOriginal || src.lang === "kk";
    const voice = sameLang ? voiceMetric(shown.voiceText, answers) : null;
    const chapter: AfterChapter = {
      block,
      title: chapterTitle(block),
      stories: src.stories.length,
      status: ok ? "assembled" : "rejected",
      reasons,
      ...(unrated ? { unrated: true } : {}),
      fixed: composed?.fixed ?? [],
      attempts,
      coherence,
      assembledCoherence: assembledScore?.avg ?? null,
      assembledVoice: checks && sameLang ? checks.scores.voice.share : null,
      assembledLength: checks ? checks.scores.lengthRatio : null,
      voice,
      names: shown.names,
      ladders: ok && composed ? composed.paragraphs.filter((p) => p.ladder).length : 0,
      captions: ok && composed ? composed.captions.length : 0,
      gaps: chapterGaps(src).map((g) => `${g.item} ${g.title}`),
      lost: checks?.scores.facts.lost ?? [],
    };
    const caseChapter = composed ? { text: readerText(composed), answers, epigraph: composed.epigraph, subtitle: composed.subtitle } : null;
    return {
      block,
      src,
      chapter,
      thin: Boolean(thinReason),
      errs,
      judgedInfo,
      text: { block, status: ok ? ("assembled" as const) : ("rejected" as const), subtitle: ok ? composed!.subtitle : "", epigraph: ok ? composed!.epigraph : "", text: shown.text },
      assembled: ok && composed ? { block, src, composed } : null,
      cases: [...runAssemblerCases(o.persona.key, block, caseChapter), ...runTailCases(o.persona.key, block, caseChapter)],
    };
  });
  for (const r of perBlock) {
    if (!r) continue;
    if (r.src.lang === "kk") kkChapters.push(r.block);
    storiesText.push(r.src.stories.map((s) => s.text).join("\n\n"));
    if (r.thin) thin.push(r.block);
    errors.push(...r.errs);
    if (r.judgedInfo) o.onJudged?.(r.judgedInfo);
    chapters.push(r.chapter);
    texts.push(r.text);
    if (r.assembled) assembledChapters.push(r.assembled);
    cases.push(...r.cases);
  }

  // волна 3a: уровень книги — связки между соседними собранными главами (перед главой — тоже собранная глава), сверка
  // противоречий по facts и вставки. В оценку «Связности» связки не входят: оценщик видит ту же главу, что и раньше.
  let level: AfterLevel | undefined;
  if (o.links !== false) {
    const links: AfterLevel["links"] = [];
    const present = chapters.map((c) => c.block);
    // #607: связки независимы друг от друга — тоже по нескольку сразу, в отчёт — в порядке глав
    const made = await mapLimit(assembledChapters, o.concurrency ?? evalConcurrency(), async (cur) => {
      if (cur.block === "legacy") return null;
      const before = present[present.indexOf(cur.block) - 1];
      const prev = before ? assembledChapters.find((x) => x.block === before) : undefined;
      if (!prev) return null;
      try {
        const made = await makeLink(
          linker.ai,
          { src: cur.src, chapterText: cur.composed.text, previousBlock: prev.block, previousText: prev.composed.text },
          {
            sources: [narratorWords(cur.src), narratorWords(prev.src), prev.composed.text, cur.composed.text].join("\n\n"),
            chapterText: cur.composed.text,
            titles: [chapterTitle(cur.block), chapterTitle(prev.block)],
            gender: cur.src.gender,
            ...(cur.src.q1 ? { q1: true } : {}),
          },
        );
        return { link: { block: cur.block, previous: prev.block, link: made.link, reasons: made.reasons, attempts: made.attempts }, error: null };
      } catch (e) {
        if (!(e instanceof AiUnavailableError || e instanceof SimBudgetError)) throw e;
        return { link: null, error: `связка «${chapterTitle(cur.block)}»: ${e.message}` };
      }
    });
    for (const m of made) {
      if (m?.link) links.push(m.link);
      if (m?.error) errors.push(m.error);
    }
    const ready = new Map<LifeBlock, ReadyChapter>(
      assembledChapters.map((c) => [
        c.block,
        { block: c.block, storytellerId: o.persona.key, storyOrder: c.composed.storyOrder, texts: { ru: { lang: "ru" as const, title: c.composed.subtitle || null, epigraph: c.composed.epigraph || null, pieces: chapterPieces({ text: c.composed.text, captions: c.composed.captions }) } } },
      ]),
    );
    const lvl = bookLevel({
      stories: stories
        .filter((s) => s.text_ru)
        .map((s, i) => ({ id: s.id, block: s.block, title: s.title ?? null, quote: s.quote ?? null, text_ru: s.text_ru!, facts: s.facts ?? [], status: "ready" as const, parent_story_id: null, created_at: new Date(Date.UTC(2026, 0, 1) + i * 60_000).toISOString() })),
      chapters: ready,
      packs: o.persona.packs ?? DEFAULT_CULTURE_PACKS,
      entities: entities.map((e) => ({ kind: e.kind, name_ru: e.name_ru, description: e.kind === "word" ? e.description : null })),
    });
    level = {
      links,
      conflicts: lvl.conflicts.map(conflictText),
      words: lvl.words.words.map((w) => ({ word: w.word, meaning: w.meaning })),
      missingWords: lvl.words.missing,
      behest: lvl.behest.map((p) => p.text),
      thin,
    };
  }

  // полировка языков (#494 #529 #548): собранные главы, прошедшие проверки, — на второй язык книги и обратно другой
  // моделью; «Наказ внукам» — тем же переводом. Рассказ по-казахски (глава из оригинала) — русская глава переводом kk → ru
  // в продукте; здесь не проверяем (обратного перевода у неё в продукте нет).
  let translate: TranslateRun | undefined;
  const targets = bookLangs.filter((l): l is "ko" | "kk" => l !== "ru");
  if (translating && targets.length && !kkOriginal) {
    // #615 / #600: лимит — из политики перевода (первая попытка + раунды повтора); повтор — роутером с полным маршрутом
    const cap = translateBudget(LIFE_BLOCKS.length, targets.length);
    const tr = withBudget(o.ai, cap.translate);
    const rt = o.translateRetryAi ? withBudget(o.translateRetryAi, cap.translate) : null;
    const bk = withBudget(o.backAi ?? o.judgeAi ?? o.ai, cap.back);
    translate = await translateAssembled({
      chapters: assembledChapters.filter((c) => c.src.lang !== "kk").map((c) => ({ block: c.block, composed: c.composed })),
      langs: targets,
      dictionary: simNames,
      behest: level?.behest ?? [],
      translateAi: tr.ai,
      backAi: bk.ai,
      ...(rt ? { retryAi: rt.ai } : {}),
      ...(o.translateLadder?.length ? { ladder: o.translateLadder } : {}),
      calls: () => tr.used() + bk.used() + (rt?.used() ?? 0),
    });
  }

  const judged = chapters.filter((c) => c.coherence);
  const axes = judged.length
    ? { seams: mean(judged.map((c) => c.coherence!.seams)), flow: mean(judged.map((c) => c.coherence!.flow)), order: mean(judged.map((c) => c.coherence!.order)), consistency: mean(judged.map((c) => c.coherence!.consistency)), repeats: mean(judged.map((c) => c.coherence!.repeats)) }
    : null;
  const np = chapters.reduce((n, c) => n + c.names.paragraphs, 0);
  const nf = chapters.reduce((n, c) => n + c.names.flagged, 0);
  const voiced = chapters.filter((c) => c.voice);
  const vs = voiced.reduce((n, c) => n + c.voice!.sentences, 0);
  const vv = voiced.reduce((n, c) => n + c.voice!.verbatim, 0);
  const allText = texts.map((t) => t.text).join("\n\n");
  const factChecks = checkFacts(o.persona.keyFacts, allText);
  // «потеряно при сборке»: якорь был в историях v2, а в том, что видит читатель, его нет (или год исказился)
  const inStories = checkFacts(o.persona.keyFacts, storiesText.join("\n\n"));
  const lostInAssembly = factChecks.filter((f, i) => f.status !== "found" && inStories[i]?.status === "found").map((f) => f.fact);
  return {
    chapters,
    coherence: judged.length ? mean(judged.map((c) => c.coherence!.avg)) : null,
    axes,
    names: { paragraphs: np, flagged: nf, share: np ? nf / np : 0 },
    voice: voiced.length ? { sentences: vs, verbatim: vv, share: vs ? vv / vs : 0, lengthRatio: mean(voiced.map((c) => c.voice!.lengthRatio)) } : null,
    facts: tally(factChecks),
    factChecks,
    lostInAssembly,
    assembled: chapters.filter((c) => c.status === "assembled").length,
    rejected: chapters.filter((c) => c.status === "rejected").length,
    aiCalls: budget.used() + (asm === budget ? 0 : asm.used()) + judge.used() + linker.used() + (translate?.aiCalls ?? 0),
    errors,
    texts,
    cases,
    ...(level ? { level } : {}),
    ...(translate ? { translate } : {}),
    ...(kkChapters.length ? { kkChapters } : {}),
  };
}

export interface AssembleVariant {
  key: string;
  label: string;
  /** Роутер шага assemble с этой моделью */
  ai: NonNullable<AsmOptions["assembleAi"]>;
}

/**
 * «Без флага» и «с флагом» одним прогоном: тот же персонаж, тот же оценщик. #498: `variants` — модели сборки; первая —
 * основная (её числа идут в ворота), остальные — для сравнения (истории edit v2 те же — из кэша).
 */
export async function runAssemblerCompared(o: AsmOptions, variants: AssembleVariant[] = []): Promise<AsmRunCompared> {
  const [main, ...rest] = variants;
  const limit = o.concurrency ?? evalConcurrency();
  const afterOf = () => runAssemblerAfter(main ? { ...o, assembleAi: main.ai } : o);
  // #607: «без флага» и «с флагом» у личности из таблиц независимы (ответы — из сценария, входы edit v1 и v2 разные) —
  // идут вместе. У личности-симуляции — по очереди, как раньше: реплики персонажа второго прогона берутся из кэша первого.
  const scripted = o.persona.script.length > 0;
  let before: AsmRun;
  let after: AfterRun;
  if (scripted && limit > 1) [before, after] = await Promise.all([runAssembler(o), afterOf()]);
  else {
    before = await runAssembler(o);
    after = await afterOf();
  }
  // уровень книги (связки) — только у основной модели сборки. Модели сравнения — после основной (истории edit v2 — из её
  // кэша), между собой независимы: по нескольку сразу, в отчёте — в порядке списка
  const others: AfterVariant[] = await mapLimit(rest, limit, async (v) => ({ key: v.key, label: v.label, run: await runAssemblerAfter({ ...o, assembleAi: v.ai, links: false, onJudged: undefined }) }));
  return { ...before, after, ...(main ? { afterLabel: main.label } : {}), ...(others.length ? { variants: others } : {}) };
}

// ---------------- база «до» из #453 ----------------

export interface BaselineRow {
  persona: string;
  coherence: number | null;
  namesFlagged: number;
  namesParagraphs: number;
  voice: number | null;
  facts: { found: number; distorted: number; lost: number };
}

/** База из отчёта eval (markdown-таблица «Личность | … |», как в комментарии PR #453) или из assembler.json. */
export function parseBaseline(raw: string): BaselineRow[] {
  if (raw.trim().startsWith("{")) {
    const s = JSON.parse(raw) as AsmSummary;
    return s.runs.map((r) => ({ persona: r.persona, coherence: r.coherence, namesFlagged: r.names.flagged, namesParagraphs: r.names.paragraphs, voice: r.voice?.share ?? null, facts: r.facts }));
  }
  const rows: BaselineRow[] = [];
  for (const line of raw.split("\n")) {
    const m = /^\|\s*[^|]*\(([a-z]+)\)\s*\|[^|]*\|[^|]*\|[^|]*\|\s*\*\*([\d.]+|—)\*\*\s*\|[^|]*\|\s*(\d+) из (\d+)[^|]*\|\s*([^|]*)\|[^|]*\|\s*(\d+) (\d+) (\d+)\s*\|/.exec(line);
    if (!m) continue;
    const voice = /(\d+)\s*%/.exec(m[5]!);
    rows.push({
      persona: m[1]!,
      coherence: m[2] === "—" ? null : Number(m[2]),
      namesFlagged: Number(m[3]),
      namesParagraphs: Number(m[4]),
      voice: voice ? Number(voice[1]) / 100 : null,
      facts: { found: Number(m[6]), distorted: Number(m[7]), lost: Number(m[8]) },
    });
  }
  return rows;
}

/** Строка прошлого отчёта «до / после» (#483, eval/baseline/assembler-after.md): числа «с флагом». */
export interface AfterBaselineRow extends BaselineRow {
  assembled: number;
  rejected: number;
}

/** Таблица «До / после по личностям» прошлого отчёта: «| Имя (key) | a → b → **c** | x/y → … → **f/p** | … | 6 / 2 | 118 |». */
export function parseAfterBaseline(raw: string): AfterBaselineRow[] {
  const rows: AfterBaselineRow[] = [];
  for (const line of raw.split("\n")) {
    const m = /^\|\s*[^|]*\(([a-z]+)\)\s*\|[^|]*\*\*([\d.]+|—)\*\*\s*\|[^|]*\*\*(\d+)\/(\d+)\*\*\s*\|[^|]*\*\*([^*|]*)\*\*\s*\|[^|]*\|[^|]*→\s*(\d+) (\d+) (\d+)\s*\|[^|]*\|\s*(\d+)\s*\/\s*(\d+)\s*\|/.exec(line);
    if (!m) continue;
    const voice = /(\d+)\s*%/.exec(m[5]!);
    rows.push({
      persona: m[1]!,
      coherence: m[2] === "—" ? null : Number(m[2]),
      namesFlagged: Number(m[3]),
      namesParagraphs: Number(m[4]),
      voice: voice ? Number(voice[1]) / 100 : null,
      facts: { found: Number(m[6]), distorted: Number(m[7]), lost: Number(m[8]) },
      assembled: Number(m[9]),
      rejected: Number(m[10]),
    });
  }
  return rows;
}

// ---------------- цена главы (#498) ----------------

/** Расход одного шага за прогон: живые вызовы (из кэша — без токенов) и их цена по lib/ai/config.ts PRICING. */
export interface StepCost {
  model: string;
  /** Живых вызовов (ответ модели, не кэш) */
  calls: number;
  cached: number;
  inputTokens: number;
  outputTokens: number;
  /** По цене на день прогона */
  usd: number;
  /** По цене после плановой смены (PRICING_FROM: gemini-3.6-flash с 01.01.2027); нет смены — как usd */
  usdNext: number;
}

export interface ChapterCost {
  /** Модель сборки: «Flash» */
  label: string;
  /** Глав, которые собирались этой моделью */
  chapters: number;
  assemble: StepCost;
  judge: StepCost | null;
}

const usd = (n: number) => (n < 0.01 ? `$${n.toFixed(4)}` : `$${n.toFixed(3)}`);

/** Цена главы: сборка (с повторами) на одну главу + оценщик на одну оценку; глава в продукте = сборка + одна оценка. */
export function chapterPrice(c: ChapterCost): { assemble: number; judge: number; total: number; totalNext: number; callsPerChapter: number } | null {
  if (!c.assemble.calls || !c.chapters) return null;
  // у части глав ответ мог прийти из кэша: цену одного вызова берём по живым и умножаем на заходы на главу
  const perCall = c.assemble.usd / c.assemble.calls;
  const perCallNext = c.assemble.usdNext / c.assemble.calls;
  const callsPerChapter = (c.assemble.calls + c.assemble.cached) / c.chapters;
  const judge = c.judge?.calls ? c.judge.usd / c.judge.calls : 0;
  const judgeNext = c.judge?.calls ? c.judge.usdNext / c.judge.calls : 0;
  return { assemble: perCall * callsPerChapter, judge, total: perCall * callsPerChapter + judge, totalNext: perCallNext * callsPerChapter + judgeNext, callsPerChapter };
}

// ---------------- ворота и отчёт ----------------

export interface Gate {
  name: string;
  ok: boolean;
  detail: string;
}

/**
 * Шум оценщика «Связности» на одном и том же тексте (eval #447): прирост меньше — читатель вряд ли заметит. Запасное
 * значение — когда прогон шум не мерил. #527: прогон с --judge-noise считает шум разности средних по своим главам
 * (gateNoise) и ворота берут его.
 */
export const COHERENCE_NOISE: number = OTK_THRESHOLDS.coherenceNoiseFallback;

/**
 * #527: шум разности средних «без флага → с флагом» по n главам при σ оценки одной главы: 2σ·√2 / √n (две независимые
 * средние, ≈ 95 %). Замер 02.12 (gpt-5.4-mini, 6 глав × 3): σ 0,24 → для 38 глав ≈ ±0,11, для 16 — ±0,17.
 */
export function gateNoise(sd: number, chapters: number): number {
  return chapters > 0 && sd > 0 ? (2 * sd * Math.SQRT2) / Math.sqrt(chapters) : COHERENCE_NOISE;
}

/** Глав с оценкой связности «с флагом» — для шума ворот. */
export const judgedChapters = (runs: readonly AsmRunCompared[]) => runs.reduce((n, r) => n + (r.after?.chapters.filter((c) => c.coherence).length ?? 0), 0);

/** Доля отклонённых глав (числом, #498): отклонённую главу читатель видит историями-карточками. */
export function rejectedShare(runs: { after?: AfterRun }[], pick: (r: { after?: AfterRun }) => AfterRun | undefined = (r) => r.after): { rejected: number; total: number; share: number; reasons: Map<string, number>; unrated: number } {
  const chapters = runs.flatMap((r) => pick(r)?.chapters ?? []);
  // #527: «не оценено» (сбой оценщика) — не отказ: в долю отклонённых не входит, показывается отдельным числом
  const unrated = chapters.filter((c) => c.status === "rejected" && c.unrated).length;
  const rejected = chapters.filter((c) => c.status === "rejected" && !c.unrated);
  const reasons = new Map<string, number>();
  for (const c of rejected) for (const k of new Set(c.reasons.map((x) => x.split(":")[0]!.trim()))) reasons.set(k, (reasons.get(k) ?? 0) + 1);
  return { rejected: rejected.length, total: chapters.length, share: chapters.length ? rejected.length / chapters.length : 0, reasons, unrated };
}

export function gates(runs: AsmRunCompared[]): Gate[] {
  const both = runs.filter((r) => r.after && r.coherence !== null && r.after.coherence !== null);
  const cb = mean(both.map((r) => r.coherence!));
  const ca = mean(both.map((r) => r.after!.coherence!));
  const withAfter = runs.filter((r) => r.after);
  const nf = withAfter.reduce((n, r) => n + r.after!.names.flagged, 0);
  const np = withAfter.reduce((n, r) => n + r.after!.names.paragraphs, 0);
  const fb = withAfter.reduce((a, r) => ({ found: a.found + r.facts.found, distorted: a.distorted + r.facts.distorted }), { found: 0, distorted: 0 });
  const fa = withAfter.reduce((a, r) => ({ found: a.found + r.after!.facts.found, distorted: a.distorted + r.after!.facts.distorted }), { found: 0, distorted: 0 });
  const lost = withAfter.flatMap((r) => r.after!.lostInAssembly.map((f) => `${r.persona}: ${f}`));
  return [
    { name: "«Связность» с флагом выше, чем без (тот же оценщик)", ok: both.length > 0 && ca > cb, detail: `${cb.toFixed(2)} → ${ca.toFixed(2)} (${ca - cb >= 0 ? "+" : "−"}${Math.abs(ca - cb).toFixed(2)}; шум оценщика ≈ ±${COHERENCE_NOISE}${ca - cb > COHERENCE_NOISE ? " — выше шума" : ca > cb ? " — в пределах шума" : ""})` },
    { name: "«Перечень имён» → 0 (только названные по имени, #501)", ok: nf === 0, detail: `${nf} из ${np} абзацев` },
    { name: "Факты не хуже", ok: fa.found >= fb.found && fa.distorted <= fb.distorted, detail: `✅ ${fb.found} → ${fa.found}, ⚠️ ${fb.distorted} → ${fa.distorted}` },
    { name: "«Потеряно при сборке» = 0", ok: lost.length === 0, detail: lost.length ? lost.slice(0, 6).join("; ") : "0" },
  ];
}

/**
 * Ворота волны 3a (уровень книги; задание Данила 01.12): связность с флагом НЕ ХУЖЕ, чем без флага, на том же оценщике
 * (в пределах шума ±0,25); «Голос» с флагом ≥ порога; «потеряно при сборке» = 0; «Перечень имён» не хуже, чем без флага.
 * Ворота включения флага семьям (gates, §4) остаются своей строкой — они строже («выше, чем без»).
 */
export function levelGates(runs: AsmRunCompared[], noise = COHERENCE_NOISE): Gate[] {
  const both = runs.filter((r) => r.after && r.coherence !== null && r.after.coherence !== null);
  const cb = mean(both.map((r) => r.coherence!));
  const ca = mean(both.map((r) => r.after!.coherence!));
  const withAfter = runs.filter((r) => r.after);
  const voiced = withAfter.filter((r) => r.after!.voice);
  const vs = voiced.reduce((n, r) => n + r.after!.voice!.sentences, 0);
  const vv = voiced.reduce((n, r) => n + r.after!.voice!.verbatim, 0);
  const voice = vs ? vv / vs : null;
  const nb = withAfter.reduce((a, r) => ({ f: a.f + r.names.flagged, p: a.p + r.names.paragraphs }), { f: 0, p: 0 });
  const na = withAfter.reduce((a, r) => ({ f: a.f + r.after!.names.flagged, p: a.p + r.after!.names.paragraphs }), { f: 0, p: 0 });
  const share = (x: { f: number; p: number }) => (x.p ? x.f / x.p : 0);
  const lost = withAfter.flatMap((r) => r.after!.lostInAssembly.map((f) => `${r.persona}: ${f}`));
  return [
    { name: `«Связность» с флагом не хуже, чем без (тот же оценщик, шум ±${noise.toFixed(2)}${noise === COHERENCE_NOISE ? "" : " — замер #527"})`, ok: both.length > 0 && ca >= cb - noise, detail: `${cb.toFixed(2)} → ${ca.toFixed(2)} (${ca - cb >= 0 ? "+" : "−"}${Math.abs(ca - cb).toFixed(2)})` },
    { name: `«Голос» с флагом ≥ ${Math.round(VOICE_MIN * 100)} %`, ok: voice !== null && voice >= VOICE_MIN, detail: voice === null ? "—" : `${Math.round(voice * 100)} % (${vv} из ${vs} предложений)` },
    { name: "«Потеряно при сборке» = 0", ok: lost.length === 0, detail: lost.length ? lost.slice(0, 6).join("; ") : "0" },
    { name: "«Перечень имён» не хуже, чем без флага", ok: share(na) <= share(nb), detail: `${nb.f} из ${nb.p} → ${na.f} из ${na.p} абзацев` },
  ];
}

/**
 * #495: запрет «не включать флаг семьям с book_langs[0] = kk» снимается только если у kk-личностей (saule, kuljamal,
 * serik) связность с флагом не хуже, чем без флага — тот же оценщик и тот же порог шума, что у ворот уровня книги
 * (levelGates: ±0,25 или замер #527, если он был в прогоне).
 */
export function kkGates(runs: AsmRunCompared[], noise = COHERENCE_NOISE): LangGate[] {
  const kk = runs.filter((r) => (KK_PERSONAS as readonly string[]).includes(r.persona) && r.after && r.coherence !== null && r.after.coherence !== null);
  if (!kk.length) return [];
  const worse = kk.filter((r) => r.after!.coherence! < r.coherence! - noise);
  const fromKk = kk.flatMap((r) => (r.after!.kkChapters ?? []).map((b) => `${r.persona} «${chapterTitle(b)}»`));
  return [
    {
      name: `kk-личности: «Связность» с флагом не хуже, чем без (шум ±${noise.toFixed(2)}${noise === COHERENCE_NOISE ? "" : " — замер #527"})`,
      ok: worse.length === 0,
      detail: kk.map((r) => `${r.persona} ${r.coherence!.toFixed(2)} → ${r.after!.coherence!.toFixed(2)}`).join("; ") + (fromKk.length ? ` · из казахского оригинала: ${fromKk.join(", ")}` : " · глав из казахского оригинала нет"),
    },
  ];
}

const f2 = (n: number | null | undefined) => (n === null || n === undefined ? "—" : n.toFixed(2));
const pct = (n: number | null | undefined) => (n === null || n === undefined ? "—" : `${Math.round(n * 100)} %`);

/** Волна 3a: ворота уровня книги и что получилось у каждой личности (связки, противоречия, вставки). */
function renderLevelBlock(runs: AsmRunCompared[], noise?: number): string[] {
  const withLevel = runs.filter((r) => r.after?.level);
  if (!withLevel.length) return [];
  const L: string[] = ["## Уровень книги — волна 3a (§3.7–3.8)", ""];
  for (const x of levelGates(runs, noise)) L.push(`- ${x.ok ? "🟢" : "🔴"} ${x.name}: ${x.detail}`);
  const links = withLevel.flatMap((r) => r.after!.level!.links);
  const made = links.filter((l) => l.link);
  L.push(`- Связки между главами: готово ${made.length} из ${links.length} (не прошла проверки кодом — глава без связки, это не отказ главы)`);
  const thin = withLevel.flatMap((r) => r.after!.level!.thin.map((b) => `${r.persona} «${chapterTitle(b)}»`));
  if (thin.length) L.push(`- Не собирались вовсе (#530: рассказчик отвечает одним-двумя словами, сразу карточки, без модели): ${thin.join(", ")}`);
  L.push("");
  L.push("| Личность | Связки (готово / всего) | Противоречий между главами | Слов во вставке · без значения | Фраз «Наказа внукам» |", "| --- | --- | --- | --- | --- |");
  for (const r of withLevel) {
    const v = r.after!.level!;
    L.push(`| ${r.name} (${r.persona}) | ${v.links.filter((l) => l.link).length} / ${v.links.length} | ${v.conflicts.length} | ${v.words.length} · ${v.missingWords.length} | ${v.behest.length} |`);
  }
  L.push("");
  for (const r of withLevel) {
    const v = r.after!.level!;
    if (!v.links.length && !v.conflicts.length && !v.words.length && !v.behest.length && !v.missingWords.length) continue;
    L.push(`<details><summary>${r.name} (${r.persona}) — уровень книги</summary>`, "");
    for (const l of v.links)
      L.push(l.link ? `- 🟢 «${chapterTitle(l.previous)}» → «${chapterTitle(l.block)}» (попыток ${l.attempts}): ${l.link}` : `- ⚪ «${chapterTitle(l.previous)}» → «${chapterTitle(l.block)}» — без связки: ${l.reasons.join("; ").replace(/\|/g, "/")}`);
    for (const c of v.conflicts) L.push(`- Проверьте: ${c.replace(/\|/g, "/")}`);
    if (v.words.length) L.push(`- Слова нашей семьи: ${v.words.map((w) => `${w.word} — ${w.meaning}`).join("; ").replace(/\|/g, "/")}`);
    if (v.missingWords.length) L.push(`- Слова без значения (во вставку не идут): ${v.missingWords.join(", ")}`);
    for (const b of v.behest) L.push(`- Наказ внукам: «${b.replace(/\|/g, "/")}»`);
    L.push("", "</details>", "");
  }
  return L;
}

export interface CompareReportOptions {
  /** База «до» из #453 (eval/baseline/assembler-before.md) */
  baseline?: BaselineRow[];
  /** #498: прошлый отчёт «после» — Flash-Lite, судья Flash (#483, eval/baseline/assembler-after.md) */
  afterBaseline?: AfterBaselineRow[];
  /** #498: цена главы по моделям сборки */
  costs?: ChapterCost[];
  /** #494: цена перевода главы и обратного перевода (всего; глав переведено) */
  langCost?: { translate: StepCost; back: StepCost; chapters: number };
  print?: { persona: string; block: LifeBlock }[];
  /** #527: шум ворот «не хуже» из замера этого прогона (gateNoise); нет — COHERENCE_NOISE */
  noise?: number;
}

/** #498: сравнение моделей сборки, доля отклонённых, цена главы, кейсы #483 — блоки между воротами и таблицей «до / после». */
function renderModelsBlock(s: Omit<AsmSummary, "runs"> & { runs: AsmRunCompared[] }, o: CompareReportOptions): string[] {
  const L: string[] = [];
  const withAfter = s.runs.filter((r) => r.after);
  if (!withAfter.length) return L;
  const mainLabel = withAfter[0]!.afterLabel ?? "с флагом";
  const others = withAfter[0]!.variants?.map((v) => ({ key: v.key, label: v.label })) ?? [];
  const variantOf = (r: AsmRunCompared, key: string) => r.variants?.find((v) => v.key === key)?.run;
  const cols: { label: string; main: boolean; of: (r: AsmRunCompared) => AfterRun | undefined }[] = [
    ...others.map((v) => ({ label: v.label, main: false, of: (r: AsmRunCompared) => variantOf(r, v.key) })),
    { label: mainLabel, main: true, of: (r: AsmRunCompared) => r.after },
  ];
  const before453 = new Map((o.baseline ?? []).map((b) => [b.persona, b]));
  const before483 = new Map((o.afterBaseline ?? []).map((b) => [b.persona, b]));
  const judge = s.models?.judge.join(", ") || "тот же оценщик";
  const b = (text: string, main: boolean) => (main ? `**${text}**` : text);
  const arrow = (xs: string[]) => xs.join(" → ");

  // доля отклонённых — числом
  L.push("## Доля отклонённых глав", "");
  for (const c of cols) {
    const rs = rejectedShare(withAfter, (r) => c.of(r as AsmRunCompared));
    const why = [...rs.reasons.entries()].sort((x, y) => y[1] - x[1]).map(([k, n]) => `${k} — ${n}`).join(", ");
    L.push(`- ${b(c.label, c.main)}: ${rs.rejected} из ${rs.total} (${pct(rs.share)})${rs.unrated ? ` · не оценено оценщиком (не отказ): ${rs.unrated}` : ""}${why ? ` · причины (у главы может быть несколько): ${why}` : ""}`);
  }
  if (o.afterBaseline?.length) {
    const rej = o.afterBaseline.reduce((n, x) => n + x.rejected, 0);
    const all = o.afterBaseline.reduce((n, x) => n + x.assembled + x.rejected, 0);
    L.push(`- Flash-Lite #483 (прошлый отчёт): ${rej} из ${all} (${pct(all ? rej / all : null)})`);
  }
  L.push("");

  // сравнение моделей сборки
  L.push("## Модели сборки — сравнение (#498)", "");
  L.push(`Истории одни и те же (edit v2, Flash-Lite), оценщик один — ${judge}. Колонки «#453» и «#483» — прошлые отчёты, их судил Flash: с новым оценщиком сравнимы только грубо.`, "");
  const chain = ["без флага", ...cols.map((c) => b(c.label, c.main))].join(" → ");
  L.push(`| Личность | Связность, прошлые отчёты: база #453 · Flash-Lite #483 | Связность: ${chain} | Перечень имён: #483 · ${cols.map((c) => b(c.label, c.main)).join(" → ")} | Голос: ${cols.map((c) => b(c.label, c.main)).join(" → ")} | Факты ✅: ${chain} | Потеряно при сборке: ${cols.map((c) => b(c.label, c.main)).join(" → ")} | Собрано / отклонено: #483 · ${cols.map((c) => b(c.label, c.main)).join(" → ")} |`);
  L.push("| --- | --- | --- | --- | --- | --- | --- | --- |");
  const namesOf = (a: AfterRun | undefined) => (a ? `${a.names.flagged}/${a.names.paragraphs}` : "—");
  const row = (name: string, r453: BaselineRow | undefined, r483: AfterBaselineRow | undefined, without: { coherence: number | null; found: number } | null, per: (AfterRun | undefined)[], totals?: { names: string[]; voice: string[]; lost: string[]; built: string[]; coh: string[]; found: string[] }) =>
    `| ${name} | ${f2(r453?.coherence)} · ${f2(r483?.coherence)} | ${arrow([f2(without?.coherence), ...(totals?.coh ?? per.map((a, i) => b(f2(a?.coherence), cols[i]!.main)))])} | ` +
    `${r483 ? `${r483.namesFlagged}/${r483.namesParagraphs}` : "—"} · ${arrow(totals?.names ?? per.map((a, i) => b(namesOf(a), cols[i]!.main)))} | ${arrow(totals?.voice ?? per.map((a, i) => b(pct(a?.voice?.share), cols[i]!.main)))} | ` +
    `${arrow([without ? String(without.found) : "—", ...(totals?.found ?? per.map((a, i) => b(a ? String(a.facts.found) : "—", cols[i]!.main)))])} | ${arrow(totals?.lost ?? per.map((a, i) => b(a ? String(a.lostInAssembly.length) : "—", cols[i]!.main)))} | ` +
    `${r483 ? `${r483.assembled} / ${r483.rejected}` : "—"} · ${arrow(totals?.built ?? per.map((a, i) => b(a ? `${a.assembled} / ${a.rejected}` : "—", cols[i]!.main)))} |`;
  for (const r of withAfter) L.push(row(`${r.name} (${r.persona})`, before453.get(r.persona), before483.get(r.persona), { coherence: r.coherence, found: r.facts.found }, cols.map((c) => c.of(r))));
  // итог: связность — среднее по личностям, у которых оценены и «без флага», и вариант
  const judged = (of: (r: AsmRunCompared) => AfterRun | undefined) => withAfter.filter((r) => r.coherence !== null && of(r)?.coherence != null);
  const allJudged = withAfter.filter((r) => r.coherence !== null && cols.every((c) => c.of(r)?.coherence != null));
  const sumOf = (of: (r: AsmRunCompared) => AfterRun | undefined, f: (a: AfterRun) => number) => withAfter.reduce((n, r) => n + (of(r) ? f(of(r)!) : 0), 0);
  const m453 = (o.baseline ?? []).filter((x) => x.coherence !== null);
  const m483 = (o.afterBaseline ?? []).filter((x) => x.coherence !== null);
  const total483 = o.afterBaseline?.length
    ? ({ persona: "", coherence: mean(m483.map((x) => x.coherence!)), namesFlagged: o.afterBaseline.reduce((n, x) => n + x.namesFlagged, 0), namesParagraphs: o.afterBaseline.reduce((n, x) => n + x.namesParagraphs, 0), voice: null, facts: { found: 0, distorted: 0, lost: 0 }, assembled: o.afterBaseline.reduce((n, x) => n + x.assembled, 0), rejected: o.afterBaseline.reduce((n, x) => n + x.rejected, 0) } satisfies AfterBaselineRow)
    : undefined;
  const total453 = m453.length ? ({ persona: "", coherence: mean(m453.map((x) => x.coherence!)), namesFlagged: 0, namesParagraphs: 0, voice: null, facts: { found: 0, distorted: 0, lost: 0 } } satisfies BaselineRow) : undefined;
  L.push(
    row("**Итого**", total453, total483, { coherence: allJudged.length ? mean(allJudged.map((r) => r.coherence!)) : null, found: withAfter.reduce((n, r) => n + r.facts.found, 0) }, [], {
      coh: cols.map((c) => b(f2(allJudged.length ? mean(allJudged.map((r) => c.of(r)!.coherence!)) : null), c.main)),
      names: cols.map((c) => b(`${sumOf(c.of, (a) => a.names.flagged)}/${sumOf(c.of, (a) => a.names.paragraphs)}`, c.main)),
      voice: cols.map((c) => {
        const sents = sumOf(c.of, (a) => a.voice?.sentences ?? 0);
        return b(pct(sents ? sumOf(c.of, (a) => a.voice?.verbatim ?? 0) / sents : null), c.main);
      }),
      found: cols.map((c) => b(String(sumOf(c.of, (a) => a.facts.found)), c.main)),
      lost: cols.map((c) => b(String(sumOf(c.of, (a) => a.lostInAssembly.length)), c.main)),
      built: cols.map((c) => b(`${sumOf(c.of, (a) => a.assembled)} / ${sumOf(c.of, (a) => a.rejected)}`, c.main)),
    }),
  );
  L.push("");
  // прирост каждой модели над «без флага» — у личностей, где оценены оба
  for (const c of cols) {
    const rs = judged(c.of);
    if (!rs.length) continue;
    const d = mean(rs.map((r) => c.of(r)!.coherence!)) - mean(rs.map((r) => r.coherence!));
    const scripted = rs.filter((r) => r.source === "script");
    const ds = scripted.length ? mean(scripted.map((r) => c.of(r)!.coherence!)) - mean(scripted.map((r) => r.coherence!)) : null;
    L.push(`- ${b(c.label, c.main)}: прирост связности над «без флага» ${d >= 0 ? "+" : "−"}${Math.abs(d).toFixed(2)} (личностей: ${rs.length})${ds === null ? "" : `; у тестовых личностей с полными главами (${scripted.length}) ${ds >= 0 ? "+" : "−"}${Math.abs(ds).toFixed(2)}`} — шум оценщика ≈ ±${COHERENCE_NOISE}`);
  }
  L.push("");

  // цена главы
  if (o.costs?.length) {
    L.push("## Цена главы (#498)", "");
    L.push("| Модель сборки | Модель | Глав | Заходов сборки на главу | Токены на заход: вход · выход | Сборка, $ за главу | Оценщик, $ за главу | **Глава, $** | Глава с 01.01.2027, $ | Книга (8 глав), $ |");
    L.push("| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |");
    for (const c of o.costs) {
      const p = chapterPrice(c);
      const a = c.assemble;
      L.push(
        p
          ? `| ${c.label} | ${a.model} | ${c.chapters} | ${p.callsPerChapter.toFixed(2)} | ${Math.round(a.inputTokens / a.calls)} · ${Math.round(a.outputTokens / a.calls)} | ${usd(p.assemble)} | ${usd(p.judge)}${c.judge ? ` (${c.judge.model})` : ""} | **${usd(p.total)}** | ${usd(p.totalNext)} | ${usd(p.total * 8)} |`
          : `| ${c.label} | ${a.model || "—"} | ${c.chapters} | — | — | — | — | **—** (все ответы из кэша или mock) | — | — |`,
      );
    }
    L.push("", "Цена — по токенам живых вызовов прогона и `PRICING` из lib/ai/config.ts (выход Gemini — вместе с thinking); перевод главы на языки книги сюда не входит. «С 01.01.2027» — после конца акционной цены gemini-3.6-flash (`PRICING_FROM`).", "");
  }

  // кейсы #483
  const caseRows = withAfter.flatMap((r) => (r.after?.cases ?? []).map((c) => ({ r, c })));
  if (caseRows.length) {
    L.push("## Кейсы главы «Корни» Сәуле из #483", "");
    L.push(`| Кейс | Что было в #483 | ${cols.map((c) => b(c.label, c.main)).join(" | ")} |`);
    L.push(`| --- | --- | ${cols.map(() => "---").join(" | ")} |`);
    for (const { r, c } of caseRows) {
      const cells = cols.map((col) => {
        const x = col.of(r)?.cases.find((k) => k.id === c.id);
        return x ? `${x.ok ? "✅" : "🔴"} ${x.detail.replace(/\|/g, "/").replace(/\n/g, " ")}` : "—";
      });
      L.push(`| ${c.id} | ${c.note.replace(/\|/g, "/")} | ${cells.join(" | ")} |`);
    }
    for (const col of cols) {
      const all = withAfter.flatMap((r) => col.of(r)?.cases ?? []);
      if (all.length) L.push("", `${b(col.label, col.main)}: ${all.filter((x) => x.ok).length} из ${all.length} ✅`);
    }
    L.push("");
  }
  return L;
}

export function renderCompareReport(s: Omit<AsmSummary, "runs"> & { runs: AsmRunCompared[] }, o: CompareReportOptions = {}): string {
  const L: string[] = [];
  const base = new Map((o.baseline ?? []).map((b) => [b.persona, b]));
  L.push("# Сборщик книги 2.0 — «до / после» (#447, #498)", "");
  L.push(`- Дата: ${s.startedAt.slice(0, 16).replace("T", " ")} UTC · режим ИИ: ${s.mode}${s.commit ? ` · коммит ${s.commit.slice(0, 7)}` : ""}`);
  if (s.models)
    L.push(
      s.models.assemble?.length
        ? `- Модели: истории — ${s.models.edit.join(", ") || "кэш"}; сборка — ${s.models.assemble.map((a, i) => `${i === 0 ? "**" : ""}${a.label}${i === 0 ? "**" : ""}: ${a.models.join(", ") || "кэш"}`).join("; ")}; оценщик связности — ${s.models.judge.join(", ") || "кэш"}`
        : `- Модели: истории и сборка — ${s.models.edit.join(", ") || "кэш"}; оценщик связности — ${s.models.judge.join(", ") || "кэш"}`,
    );
  if (s.mode === "mock") L.push("- ⚠️ **mock, оценка не показательна**: оценщик ставит 3, сборка — истории подряд без связок.");
  L.push(`- «Без флага» — истории карточками (edit v1). «С флагом» — истории edit v2 → assemble → проверки кодом → оценщик; не прошла — истории v2 карточками. Пороги: «Голос» ≥ ${pct(VOICE_MIN)}, «Связность» ≥ ${COHERENCE_MIN}.`, "");
  const g = gates(s.runs);
  const mainLabel = s.runs.find((r) => r.afterLabel)?.afterLabel;
  L.push(`## Ворота включения флага (§4)${mainLabel ? ` — сборка: ${mainLabel}` : ""}`, "");
  for (const x of g) L.push(`- ${x.ok ? "🟢" : "🔴"} ${x.name}: ${x.detail}`);
  const rs = rejectedShare(s.runs);
  if (rs.total) L.push(`- Доля отклонённых глав (числом): ${rs.rejected} из ${rs.total} — ${pct(rs.share)}${rs.unrated ? ` · не оценено оценщиком (не отказ): ${rs.unrated}` : ""}`);
  L.push("");
  L.push(...renderLevelBlock(s.runs, o.noise));
  L.push(...renderTranslateBlock(s.runs.map((r) => ({ persona: r.persona, name: r.name, ...(r.after?.translate ? { translate: r.after.translate } : {}) })), kkGates(s.runs, o.noise)));
  if (o.langCost?.chapters) {
    const c = o.langCost;
    const per = (x: StepCost) => (x.calls ? `$${(x.usd / c.chapters).toFixed(4)}` : "кэш");
    L.push(
      `Цена на главу и язык (${c.chapters} глав-переводов): перевод — ${per(c.translate)} (${c.translate.model || "кэш"}; живых вызовов ${c.translate.calls}, в т. ч. перевод историй на корейский в симуляторе — оценка сверху), ` +
        `обратный перевод — ${per(c.back)} (${c.back.model || "кэш"}; живых ${c.back.calls}). Всего: перевод $${c.translate.usd.toFixed(3)}, обратный перевод $${c.back.usd.toFixed(3)}.`,
      "",
    );
  }
  L.push(...renderModelsBlock(s, o));
  L.push(`## До / после по личностям${mainLabel ? ` — сборка: ${mainLabel}` : ""}`, "");
  L.push("| Личность | Связность: база #453 → без флага → с флагом | Перечень имён: база → без → с | Голос: база → без → с | Длина с флагом | Факты ✅ ⚠️ ❌: без → с | Потеряно при сборке | Глав собрано / отклонено | ИИ |");
  L.push("| --- | --- | --- | --- | --- | --- | --- | --- | --- |");
  for (const r of s.runs) {
    const a = r.after;
    const b = base.get(r.persona);
    L.push(
      `| ${r.name} (${r.persona}) | ${f2(b?.coherence)} → ${f2(r.coherence)} → **${f2(a?.coherence)}** | ${b ? `${b.namesFlagged}/${b.namesParagraphs}` : "—"} → ${r.names.flagged}/${r.names.paragraphs} → **${a ? `${a.names.flagged}/${a.names.paragraphs}` : "—"}** | ` +
        `${pct(b?.voice)} → ${pct(r.voice?.share)} → **${pct(a?.voice?.share)}** | ${a?.voice ? a.voice.lengthRatio.toFixed(2) : "—"} | ${r.facts.found} ${r.facts.distorted} ${r.facts.lost} → ${a ? `${a.facts.found} ${a.facts.distorted} ${a.facts.lost}` : "—"} | ` +
        `${a ? a.lostInAssembly.length : "—"} | ${a ? `${a.assembled} / ${a.rejected}` : "—"} | ${r.aiCalls + (a?.aiCalls ?? 0)} |`,
    );
  }
  const withAfter = s.runs.filter((r) => r.after);
  const both = withAfter.filter((r) => r.coherence !== null && r.after!.coherence !== null);
  const sum = (f: (r: AsmRunCompared) => number) => withAfter.reduce((n, r) => n + f(r), 0);
  const bl = o.baseline ?? [];
  const vS = sum((r) => r.voice?.sentences ?? 0);
  const vaS = sum((r) => r.after!.voice?.sentences ?? 0);
  L.push(
    `| **Итого** | ${bl.length ? f2(mean(bl.filter((b) => b.coherence !== null).map((b) => b.coherence!))) : "—"} → ${f2(mean(both.map((r) => r.coherence!)))} → **${f2(mean(both.map((r) => r.after!.coherence!)))}** | ` +
      `${bl.length ? `${bl.reduce((n, b) => n + b.namesFlagged, 0)}/${bl.reduce((n, b) => n + b.namesParagraphs, 0)}` : "—"} → ${sum((r) => r.names.flagged)}/${sum((r) => r.names.paragraphs)} → **${sum((r) => r.after!.names.flagged)}/${sum((r) => r.after!.names.paragraphs)}** | ` +
      `— → ${pct(vS ? sum((r) => r.voice?.verbatim ?? 0) / vS : null)} → **${pct(vaS ? sum((r) => r.after!.voice?.verbatim ?? 0) / vaS : null)}** | | ` +
      `${sum((r) => r.facts.found)} ${sum((r) => r.facts.distorted)} ${sum((r) => r.facts.lost)} → ${sum((r) => r.after!.facts.found)} ${sum((r) => r.after!.facts.distorted)} ${sum((r) => r.after!.facts.lost)} | ` +
      `${sum((r) => r.after!.lostInAssembly.length)} | ${sum((r) => r.after!.assembled)} / ${sum((r) => r.after!.rejected)} | ${sum((r) => r.aiCalls + r.after!.aiCalls)} |`,
  );
  L.push("");

  // подбор порога «Голоса»: собранные тексты всех глав (до порога), по возрастанию
  const all = withAfter.flatMap((r) => r.after!.chapters.filter((c) => c.assembledVoice !== null).map((c) => ({ p: r.persona, ...c })));
  if (all.length) {
    const sorted = [...all].sort((x, y) => x.assembledVoice! - y.assembledVoice!);
    L.push("## Порог «Голоса» — собранные главы (до порога)", "");
    L.push(`Собранных текстов: ${all.length}. Мин. ${pct(sorted[0]!.assembledVoice)}, медиана ${pct(sorted[Math.floor(sorted.length / 2)]!.assembledVoice)}, макс. ${pct(sorted.at(-1)!.assembledVoice)}.`);
    for (const t of [0.6, 0.7, 0.75, 0.8, 0.85, 0.9]) L.push(`- порог ${pct(t)}: проходят ${all.filter((c) => c.assembledVoice! >= t).length} из ${all.length}`);
    L.push("", "| Личность · глава | Голос | Длина | Связность собранного | Итог | Почему отклонена |", "| --- | --- | --- | --- | --- | --- |");
    for (const c of sorted) L.push(`| ${c.p} · ${c.title} | ${pct(c.assembledVoice)} | ${f2(c.assembledLength)} | ${f2(c.assembledCoherence)} | ${c.status === "assembled" ? "собрана" : c.unrated ? "не оценена" : "отклонена"} | ${c.reasons.join("; ").replace(/\|/g, "/").replace(/\n/g, " ").slice(0, 300)} |`);
    L.push("");
  }

  for (const r of withAfter) {
    const a = r.after!;
    L.push(`## ${r.name} (${r.persona})`, "");
    L.push("| Глава | Историй | Итог | Попыток | Связность: без → с | швы · ход · порядок · противоречия · повторы | Перечень имён | Голос | Лесенок · подзаголовков | Пробелы (must) | Комментарий оценщика |");
    L.push("| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |");
    for (const c of a.chapters) {
      const b = r.chapters.find((x) => x.block === c.block);
      const k = c.coherence;
      L.push(
        `| ${c.title} | ${c.stories} | ${c.status === "assembled" ? "собрана" : c.unrated ? "не оценена" : "отклонена"} | ${c.attempts} | ${f2(b?.coherence?.avg)} → ${f2(k?.avg)} | ${k ? `${k.seams} · ${k.flow} · ${k.order} · ${k.consistency} · ${k.repeats}` : "—"} | ` +
          `${c.names.flagged}/${c.names.paragraphs} (макс. ${c.names.maxNew}) | ${pct(c.voice?.share)} | ${c.ladders} · ${c.captions} | ${c.gaps.join("; ") || "—"} | ${(k?.comment ?? "").replace(/\|/g, "/").replace(/\n/g, " ")} |`,
      );
    }
    const fixed = a.chapters.flatMap((c) => c.fixed.map((f) => `«${c.title}»: ${f}`));
    if (fixed.length) L.push("", `Исправлено без ИИ: ${fixed.slice(0, 8).join(" · ")}`);
    if (a.lostInAssembly.length) L.push("", `🔴 Потеряно при сборке: ${a.lostInAssembly.join("; ")}`);
    const bad = a.factChecks.filter((x) => x.status !== "found");
    if (bad.length) L.push("", `Факты не на месте (с флагом): ${bad.map((x) => `${x.status === "distorted" ? "⚠️" : "❌"} ${x.fact} (${x.detail})`).join("; ")}`);
    if ([...r.errors, ...a.errors].length) L.push("", `⚠️ ${[...r.errors, ...a.errors].slice(0, 6).join(" · ")}`);
    L.push("");
  }

  for (const p of o.print ?? []) {
    const r = s.runs.find((x) => x.persona === p.persona);
    const after = r?.after?.texts.find((t) => t.block === p.block);
    const before = r?.texts.find((t) => t.block === p.block);
    if (!r || !after) continue;
    L.push(`## Текст: ${r.name} — «${chapterTitle(p.block)}» с флагом (${after.status === "assembled" ? "собранная глава" : "отклонена — истории карточками"})`, "");
    if (after.subtitle) L.push(`**${after.subtitle}**`, "");
    if (after.epigraph) L.push(`> ${after.epigraph}`, "");
    L.push("=== CHAPTER-BEGIN", after.text, "=== CHAPTER-END", "");
    if (before) L.push(`<details><summary>Без флага — истории карточками</summary>`, "", before.text, "", "</details>", "");
  }
  return L.join("\n");
}
