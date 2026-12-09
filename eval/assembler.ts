// eval сборщика книги 2.0 (#425, docs/v2/BOOK_ASSEMBLER.md §3.5, §3.8, §4): метрики главы = раздела и база «до».
//
// Глава здесь — раздел карты жизни («Корни», «Детство»…), как её увидит читатель. «До» (сегодняшний конвейер) — истории
// раздела карточками подряд: заголовок + текст каждой истории, порядок — как спрашивали. «После» (волна 2a) — сплошной текст
// шага assemble; метрики те же, чтобы сравнить.
//
// Метрики:
// — «Связность 1–5» — отдельная модель-оценщик (шаг judge, промпт eval/judge.coherence.md, маршрут judge — не та модель, что
//   собирала): пять осей §3.5 — швы «уточнение ↔ ответ», ход внутри истории, порядок и связки, непротиворечивость, повторы;
// — «Перечень имён» — доля абзацев, где появляются ≥ 3 новых человека главы (цель 0), без ИИ: люди из раздела персонажа «Люди»;
// — «Голос» — доля предложений главы, почти дословно взятых из ответов рассказчика (порог ~70 % — подобрать на eval), без ИИ;
// — «Длина» — слов в главе / слов в ответах рассказчика (§3.8: 0,85–1,2 от суммы историй — для «после»).
//
// Истории: у тестовых личностей из «Тестовых личностей» (раздел персонажа «Ответы по вопросам») — ответы и уточнения из таблиц,
// edit как в конвейере (lib/pipeline/steps/edit.ts: повторы из ранних глав убираются, словарь семьи во входе), без ИИ-персонажа;
// у прочих персонажей — интервью-симулятор (eval/sim/run.ts) на первых N вопросах.
import { evalConcurrency, mapLimit } from "./concurrency";
import { resolveBank } from "@/content/packs";
import { BLOCKS } from "@/content/questions/blocks";
import type { AiRouter } from "@/lib/ai/router";
import type { QuestionBank } from "@/lib/interview/bank";
import { AiUnavailableError } from "@/lib/ai/types";
import { entitiesForEdit, entitiesFromChapter, mergeEntities } from "@/lib/pipeline/entities";
import { spineItemsForQuestion } from "@/content/questions/spine";
import type { NamePair } from "@/lib/pipeline/names";
import { dropRepeats, joinParts } from "@/lib/pipeline/sources";
import { editInputV2, finishEditV2 } from "@/lib/pipeline/edit-v2";
import { DEFAULT_CULTURE_PACKS, LIFE_BLOCKS, type FamilyEntity, type LifeBlock, type StoryFact } from "@/lib/types";
import { readTouched, type Touched } from "@/lib/book/assemble/fragments";
import { SimBudgetError, withBudget } from "./sim/budget";
import { checkFacts, tally, type FactCheck } from "./sim/facts";
import type { Persona } from "./sim/persona";
import { runSimulation } from "./sim/run";

// ---------------- данные ----------------

export interface AsmStory {
  id: string;
  questionId: string | null;
  block: LifeBlock | null;
  question: string;
  answer: string;
  followups: { q: string; a: string }[];
  title?: string;
  text_ru?: string;
  quote?: string;
  /** #447: facts истории (ответ edit) — их сверяет проверка главы «ничего не потеряно» */
  facts?: StoryFact[];
  /** #495: рассказ по-казахски — оригинал на языке рассказа (text_ru тогда — перевод kk → ru) */
  text_kk?: string;
  /** Повтор рассказа из ранней главы — отдельной истории нет (как StepSkip конвейера) */
  skipped?: string;
  error?: string;
  /** #689 (только с multiTopic): разметка рассказа и его записей-уточнений (stories.touched) — для раскладки кусков по главам */
  touched?: Touched[];
}

export interface AsmChapter {
  block: LifeBlock;
  title: string;
  stories: AsmStory[];
  /** Глава так, как её видит читатель: «до» — истории карточками подряд */
  text: string;
  /** Абзацы прозы главы (без заголовков историй) — для «Перечня имён» */
  paragraphs: string[];
}

// ---------------- метрики без ИИ ----------------
// #447: «Перечень имён» и «Голос» живут в lib/book/assemble/metrics.ts — их же считает проверка главы в продукте.
import { namesMetric, splitParagraphs, voiceMetric, type NamesMetric, type VoiceMetric } from "@/lib/book/assemble/metrics";
export { fold, namesMetric, splitParagraphs, splitSentences, tokens, VERBATIM_SENTENCE, voiceMetric, type NamesMetric, type VoiceMetric } from "@/lib/book/assemble/metrics";

// ---------------- «Связность» ----------------

export interface CoherenceScore {
  id: string;
  seams: number;
  flow: number;
  order: number;
  consistency: number;
  repeats: number;
  comment: string;
  avg: number;
}

export const COHERENCE_AXES = ["seams", "flow", "order", "consistency", "repeats"] as const;
export const AXIS_RU: Record<(typeof COHERENCE_AXES)[number], string> = {
  seams: "швы",
  flow: "ход",
  order: "порядок",
  consistency: "противоречия",
  repeats: "повторы",
};

/** Глава «до»: истории раздела карточками подряд — заголовок и текст, как на странице семьи и в PDF сейчас. */
export function chaptersBefore(stories: AsmStory[]): AsmChapter[] {
  const out: AsmChapter[] = [];
  for (const block of LIFE_BLOCKS) {
    const own = stories.filter((s) => s.block === block && s.text_ru);
    if (!own.length) continue;
    const text = own.map((s) => `## ${s.title ?? ""}\n\n${s.text_ru}`).join("\n\n");
    out.push({
      block,
      title: BLOCKS.find((b) => b.id === block)!.ru,
      stories: own,
      text,
      paragraphs: own.flatMap((s) => splitParagraphs(s.text_ru!)),
    });
  }
  return out;
}

/** Оценщик: одна глава — один вызов judge (кэшируется по входу; надёжнее большого JSON). */
export async function judgeCoherence(ai: Pick<AiRouter, "run">, ch: AsmChapter): Promise<CoherenceScore> {
  const res = await ai.run("judge", {
    storytellerName: "",
    manner: "",
    chapters: [],
    coherence: {
      chapters: [
        {
          id: ch.block,
          title: ch.title,
          text: ch.text,
          stories: ch.stories.slice(0, 20).map((s) => ({
            id: s.id,
            question: s.question,
            answer: s.answer,
            followups: s.followups.slice(0, 8).map((f) => ({ question: f.q, answer: f.a })),
          })),
        },
      ],
    },
  });
  const c = res.coherence?.find((x) => x.id === ch.block) ?? res.coherence?.[0];
  if (!c) throw new AiUnavailableError("judge", [{ provider: "—", model: "—", reason: `нет оценки связности для «${ch.title}»` }]);
  const avg = (c.seams + c.flow + c.order + c.consistency + c.repeats) / 5;
  return { ...c, id: ch.block, avg };
}

// ---------------- истории ----------------

/** #605: начало отсчёта «времени» словаря семьи в eval — записи истории N получают ENTITY_EPOCH + N минут (воспроизводимо). */
export const ENTITY_EPOCH = Date.UTC(2026, 0, 1);

/** Истории тестовой личности из её сценария: ответы и уточнения из таблиц, edit как в конвейере (lib/pipeline/steps/edit.ts). */
export async function storiesFromScript(
  persona: Persona,
  ai: Pick<AiRouter, "run">,
  o: { blocks?: readonly LifeBlock[]; now?: () => Date; /** #447: edit v2 (флаг book_assembler) — пары «уточнение → ответ», как в конвейере */ v2?: boolean; /** #447: словарь семьи, накопленный по историям, — сюда */ entitiesOut?: FamilyEntity[] } = {},
): Promise<AsmStory[]> {
  const now = o.now ?? (() => new Date());
  // банк v1 (как у семьи сегодня): порядок историй = порядок, в котором спрашивают
  const bank = resolveBank(persona.packs ?? DEFAULT_CULTURE_PACKS, "ru");
  const byId = new Map(persona.script.map((s) => [s.questionId, s]));
  const stories: AsmStory[] = [];
  const entities: FamilyEntity[] = [];
  for (const q of bank) {
    if (o.blocks && !o.blocks.includes(q.block)) continue;
    const s = byId.get(q.id);
    if (!s) continue;
    const story: AsmStory = { id: `${persona.key}:${q.id}`, questionId: q.id, block: q.block, question: q.ru, answer: s.answer, followups: s.followups };
    stories.push(story);
    // #98: предложения, уже рассказанные в более ранней истории, в эту не идут (dropRepeats конвейера)
    const parts = [s.answer, ...s.followups.map((f) => f.a)];
    const earlier = stories.filter((x) => x !== story && !x.skipped).map((x) => ({ id: x.id, source: joinParts([x.answer, ...x.followups.map((f) => f.a)]) }));
    const deduped = dropRepeats(parts, earlier);
    const transcript = joinParts(deduped.parts);
    if (!transcript) {
      story.skipped = "повтор рассказа из другой истории";
      continue;
    }
    const ents = entitiesForEdit(entities);
    try {
      const base = { storytellerName: persona.name, questionText: q.ru, block: q.block, ...(ents.length ? { entities: ents } : {}) };
      let out: { title: string; text_ru: string; quote: string; facts: StoryFact[] };
      if (o.v2) {
        // #447: как lib/pipeline/steps/edit.ts с флагом book_assembler (#426 / #463)
        const fu = s.followups.map((f) => ({ question: f.q }));
        const people = entities.filter((e) => e.kind === "person").map((e) => e.name_ru);
        const done = finishEditV2(await ai.run("edit", editInputV2(base, deduped.parts, fu)), { source: transcript, questions: fu.map((f) => f.question), people, ancestors: spineItemsForQuestion(q.id).some((i) => /жеті ата|жети ата|колен/i.test(i.title)) });
        out = { title: done.title, text_ru: done.text_ru, quote: done.quote ?? "", facts: done.facts };
      } else out = await ai.run("edit", { transcript, ...base });
      Object.assign(story, { title: out.title, text_ru: out.text_ru, quote: out.quote, facts: out.facts });
      const { inserts, updates } = mergeEntities(entities, entitiesFromChapter(out), "asm", story.id);
      for (const u of updates) Object.assign(entities.find((e) => e.id === u.id)!, u.patch);
      // #605: время записи словаря — по номеру истории, а не по часам. rankEntities при равном числе историй ставит
      // «свежее» первым: с часами порядок подсказок во входе edit зависел от того, шёл ответ из кэша (записи в одну
      // миллисекунду) или живым вызовом, — вход менялся, кэш промахивался, и прогон «из кэша» шёл в живые вызовы.
      const stamp = o.now ? now() : new Date(ENTITY_EPOCH + stories.length * 60_000);
      for (const i of inserts) entities.push({ ...i, id: `ent-${entities.length + 1}`, updated_at: stamp.toISOString() } as FamilyEntity);
    } catch (e) {
      if (!(e instanceof AiUnavailableError || e instanceof SimBudgetError)) throw e;
      story.error = e.message;
    }
  }
  if (o.entitiesOut) o.entitiesOut.push(...entities);
  return stories;
}

/** Истории персонажа без сценария — интервью-симулятор на первых `questions` вопросах (как обычный eval). */
export async function storiesFromSimulation(
  persona: Persona,
  ai: Pick<AiRouter, "run">,
  o: {
    questions: number;
    maxCalls?: number;
    /** #447: edit v2 (флаг book_assembler) */
    bookAssembler?: boolean;
    /**
     * #529: перевести истории и на корейский — как конвейер семьи RU + KR: словарь семьи получает корейские написания
     * (для проверки имён в переводе главы). Нет — только русский, как раньше.
     */
    withKo?: boolean;
    /** #529: словарь семьи после прогона (ru → ko) */
    namesOut?: NamePair[];
    /** ОТК #599: свой банк интервью — «полная книга» по N вопросов на раздел (eval/otk/sets.ts perBlockBank) */
    bank?: QuestionBank;
    /**
     * #689: интервью с флагом multi_topic (#677) — ответ размечается по всем главам; разметка историй возвращается в
     * `touched`. Нет — интервью и его входы ИИ как раньше (кэш прежний).
     */
    multiTopic?: boolean;
  },
): Promise<AsmStory[]> {
  const kkOriginal = persona.bookLangs?.[0] === "kk";
  const sim = await runSimulation({
    persona,
    maxQuestions: o.questions,
    maxCalls: o.maxCalls,
    ai,
    ...(o.bank ? { bank: o.bank } : {}),
    // перевод для связности не нужен (русский текст); рассказ по-казахски — русский текст = перевод kk → ru, как в конвейере
    bookLangs: kkOriginal ? ["kk", "ru"] : o.withKo ? ["ru", "ko"] : ["ru"],
    ...(o.bookAssembler ? { bookAssembler: true } : {}),
    // 2C-2: multi_topic у интервью — всегда; нужна только разметка историй
    ...(o.multiTopic ? { keepRaw: true } : {}),
  });
  // #689: разметка истории вместе с записями-уточнениями (ответ на экскурсию пишет свою) — как сервер (lib/book/assemble/job.ts)
  const raw = sim.raw?.stories ?? [];
  const touchedOf = (storyId: string): Touched[] => {
    const list = raw.filter((x) => x.id === storyId || x.parent_story_id === storyId).flatMap((x) => readTouched(x.touched));
    return list.filter((t, i) => list.findIndex((u) => u.item === t.item && u.quote.start === t.quote.start && u.quote.end === t.quote.end) === i);
  };
  if (o.namesOut) o.namesOut.push(...(sim.names ?? []));
  return sim.chapters.map((c) => {
    const turns = sim.turns.filter((t) => t.questionId === c.questionId && (t.role === "persona" || t.role === "followup"));
    const firstPersona = turns.findIndex((t) => t.role === "persona");
    const followups: { q: string; a: string }[] = [];
    for (let i = firstPersona + 1; i < turns.length; i++) {
      if (turns[i]!.role === "followup" && turns[i + 1]?.role === "persona") followups.push({ q: turns[i]!.text, a: turns[i + 1]!.text });
    }
    const q = sim.questions.find((x) => x.id === c.questionId);
    return {
      id: `${persona.key}:${c.storyId}`,
      questionId: c.questionId,
      block: c.block,
      question: q?.text ?? "",
      answer: firstPersona >= 0 ? turns[firstPersona]!.text : c.transcript,
      followups,
      title: c.title,
      text_ru: c.text_ru,
      quote: c.quote,
      ...(c.original === "kk" && c.text_kk ? { text_kk: c.text_kk } : {}),
      ...(c.facts ? { facts: c.facts } : {}),
      ...(c.error ? { error: c.error } : {}),
      ...(o.multiTopic ? { touched: touchedOf(c.storyId) } : {}),
    };
  });
}

// ---------------- прогон ----------------

export interface AsmChapterResult {
  block: LifeBlock;
  title: string;
  stories: number;
  followups: number;
  coherence: CoherenceScore | null;
  names: NamesMetric;
  /** null — рассказ по-казахски: русский текст — перевод, дословность не меряем */
  voice: VoiceMetric | null;
}

export interface AsmRun {
  persona: string;
  name: string;
  source: "script" | "simulation";
  mode: string;
  chapters: AsmChapterResult[];
  stories: { id: string; questionId: string | null; block: LifeBlock | null; title?: string; skipped?: string; error?: string }[];
  /** Среднее «Связности» по главам */
  coherence: number | null;
  axes: Record<(typeof COHERENCE_AXES)[number], number> | null;
  names: { paragraphs: number; flagged: number; share: number };
  voice: { sentences: number; verbatim: number; share: number; lengthRatio: number } | null;
  facts: Record<"found" | "distorted" | "lost", number>;
  factChecks: FactCheck[];
  aiCalls: number;
  errors: string[];
  /** Тексты глав «до» — для чтения вслух (Сәуле «Корни») и сравнения с «после» */
  texts: { block: LifeBlock; text: string }[];
}

export interface AsmOptions {
  /**
   * #527: собранный и оценённый текст главы прогона «с флагом» (прошла она проверки кода или нет) — для замера шума
   * оценщика (теперь его меряет eval/otk/calibrate.ts). В отчёт и JSON не попадает.
   */
  onJudged?: (x: { persona: string; block: LifeBlock; title: string; src: import("@/lib/book/assemble/source").ChapterSource; text: string; first: number }) => void;
  persona: Persona;
  ai: Pick<AiRouter, "run">;
  mode?: string;
  /** Персонажам без сценария — сколько вопросов интервью (по умолчанию 4, как обычный eval) */
  questions?: number;
  /** Тестовым личностям — какие главы (по умолчанию все 8) */
  blocks?: readonly LifeBlock[];
  /** Лимит вызовов ИИ на прогон персонажа (истории; оценщик — сверху, ≤ 8 на личность) */
  maxCalls?: number;
  /**
   * Оценщик связности — другая модель, чем та, что писала истории (§3.5). В eval все шаги идут на Flash-Lite (квота), поэтому
   * scripts/eval-assembler.ts даёт сюда роутер на Flash прода. Нет — тот же роутер.
   */
  judgeAi?: Pick<AiRouter, "run">;
  /**
   * #498: роутер шага assemble — модель сборки меняется отдельно от историй (истории — Flash-Lite, как в проде; сборка —
   * Flash или Flash-Lite для сравнения). Нет — тот же роутер, что у историй.
   */
  assembleAi?: Pick<AiRouter, "run">;
  /**
   * Волна 3a: уровень книги — связки между собранными главами (тем же роутером сборки, ≤ 2 захода на связку), сверка
   * противоречий, вставки. По умолчанию — да; у моделей сравнения (не основной) выключаем: связки — только у основной.
   */
  links?: boolean;
  /**
   * Полировка языков (#494 #529 #548): перевод собранных глав на второй язык книги и обратный перевод — этим роутером
   * (другая модель, чем перевод; scripts/eval-assembler.ts даёт роутер оценщика). Нет — роутер оценщика (judgeAi).
   */
  backAi?: Pick<AiRouter, "run">;
  /** #600: роутер повтора перевода главы — полный маршрут translate прода; модели маршрута по порядку — translateLadder */
  translateRetryAi?: Pick<AiRouter, "run">;
  translateLadder?: readonly string[];
  /** Переводить главы (по умолчанию — да, вместе со связками; у моделей сравнения выключено) */
  translate?: boolean;
  /** #607: сколько глав личности считать сразу (сборка, оценка, связки). Не задано — EVAL_CONCURRENCY (по умолчанию 3); 1 — по очереди */
  concurrency?: number;
}

export async function runAssembler(o: AsmOptions): Promise<AsmRun> {
  const budget = withBudget(o.ai, o.maxCalls);
  const judge = withBudget(o.judgeAi ?? o.ai, LIFE_BLOCKS.length);
  const errors: string[] = [];
  const scripted = o.persona.script.length > 0;
  const stories = scripted
    ? await storiesFromScript(o.persona, budget.ai, { blocks: o.blocks })
    : await storiesFromSimulation(o.persona, budget.ai, { questions: o.questions ?? 4, maxCalls: o.maxCalls });
  for (const s of stories) if (s.error) errors.push(`${s.questionId}: ${s.error}`);
  // «до»: порядок историй в главе — как спрашивали (lib/book/order.ts: created_at). «После» (2a) — по костяку (spineOrder).
  const kkOriginal = !scripted && o.persona.bookLangs?.[0] === "kk";
  const chapters: AsmChapterResult[] = [];
  // #607: оценки глав независимы — по нескольку сразу (EVAL_CONCURRENCY), результаты и ошибки — в порядке глав
  const before = chaptersBefore(stories);
  const judged0 = await mapLimit(before, o.concurrency ?? evalConcurrency(), async (ch) => {
    try {
      return { coherence: await judgeCoherence(judge.ai, ch), error: null };
    } catch (e) {
      if (!(e instanceof AiUnavailableError || e instanceof SimBudgetError)) throw e;
      return { coherence: null, error: `связность «${ch.title}»: ${e.message}` };
    }
  });
  for (const [i, ch] of before.entries()) {
    const coherence: CoherenceScore | null = judged0[i]!.coherence;
    if (judged0[i]!.error) errors.push(judged0[i]!.error!);
    const answers = ch.stories.flatMap((s) => [s.answer, ...s.followups.map((f) => f.a)]);
    chapters.push({
      block: ch.block,
      title: ch.title,
      stories: ch.stories.length,
      followups: ch.stories.reduce((n, s) => n + s.followups.length, 0),
      coherence,
      names: namesMetric(ch.paragraphs, o.persona.people),
      voice: kkOriginal ? null : voiceMetric(ch.text, answers),
    });
  }
  const judged = chapters.filter((c) => c.coherence);
  const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
  const axes = judged.length
    ? (Object.fromEntries(COHERENCE_AXES.map((a) => [a, mean(judged.map((c) => c.coherence![a]))])) as AsmRun["axes"])
    : null;
  const np = chapters.reduce((n, c) => n + c.names.paragraphs, 0);
  const nf = chapters.reduce((n, c) => n + c.names.flagged, 0);
  const voiced = chapters.filter((c) => c.voice);
  const vs = voiced.reduce((n, c) => n + c.voice!.sentences, 0);
  const vv = voiced.reduce((n, c) => n + c.voice!.verbatim, 0);
  const allText = chaptersBefore(stories).map((c) => c.text).join("\n\n");
  const factChecks = checkFacts(o.persona.keyFacts, allText);
  return {
    persona: o.persona.key,
    name: o.persona.name,
    source: scripted ? "script" : "simulation",
    mode: o.mode ?? "mock",
    chapters,
    stories: stories.map(({ id, questionId, block, title, skipped, error }) => ({ id, questionId, block, title, skipped, error })),
    coherence: judged.length ? mean(judged.map((c) => c.coherence!.avg)) : null,
    axes,
    names: { paragraphs: np, flagged: nf, share: np ? nf / np : 0 },
    voice: voiced.length
      ? {
          sentences: vs,
          verbatim: vv,
          share: vs ? vv / vs : 0,
          lengthRatio: mean(voiced.map((c) => c.voice!.lengthRatio)),
        }
      : null,
    facts: tally(factChecks),
    factChecks,
    aiCalls: budget.used() + judge.used(),
    errors,
    texts: chaptersBefore(stories).map((c) => ({ block: c.block, text: c.text })),
  };
}

// ---------------- отчёт ----------------

const f1 = (n: number | null | undefined) => (n === null || n === undefined ? "—" : n.toFixed(2));
const pct = (n: number) => `${Math.round(n * 100)} %`;

export interface AsmSummary {
  startedAt: string;
  mode: string;
  label: string;
  commit?: string;
  /** Модели, которые реально отвечали (не из кэша): истории, оценщик и (#498) сборка — по вариантам */
  models?: { edit: string[]; judge: string[]; assemble?: { label: string; models: string[] }[] };
  runs: AsmRun[];
}

export function renderAssemblerReport(s: AsmSummary): string {
  const L: string[] = [];
  L.push(`# Сборщик книги 2.0 — база «${s.label || "до"}» (#425)`, "");
  L.push(`- Дата: ${s.startedAt.slice(0, 16).replace("T", " ")} UTC · режим ИИ: ${s.mode}${s.commit ? ` · коммит ${s.commit.slice(0, 7)}` : ""}`);
  if (s.models) L.push(`- Модели: истории (edit) — ${s.models.edit.join(", ") || "кэш"}; оценщик связности (judge) — ${s.models.judge.join(", ") || "кэш"}`);
  if (s.mode === "mock") L.push("- ⚠️ **mock, оценка не показательна**: оценщик ставит 3, тексты — заглушка.");
  L.push("- Глава = раздел; «до» — истории раздела карточками подряд (сегодняшний конвейер). Как читать — eval/README.md, раздел «Сборщик».", "");
  L.push("| Личность | Источник | Глав | Историй | Связность 1–5 | швы · ход · порядок · противоречия · повторы | Перечень имён (абз. ≥ 3 новых) | Голос (почти дословно) | Длина к ответам | Факты ✅ ⚠️ ❌ | ИИ |");
  L.push("| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |");
  for (const r of s.runs) {
    const ax = r.axes ? `${f1(r.axes.seams)} · ${f1(r.axes.flow)} · ${f1(r.axes.order)} · ${f1(r.axes.consistency)} · ${f1(r.axes.repeats)}` : "—";
    const stories = r.stories.filter((x) => !x.skipped && !x.error).length;
    L.push(
      `| ${r.name} (${r.persona}) | ${r.source === "script" ? "таблица" : "симулятор"} | ${r.chapters.length} | ${stories} | **${f1(r.coherence)}** | ${ax} | ` +
        `${r.names.flagged} из ${r.names.paragraphs} (${pct(r.names.share)}) | ${r.voice ? `${pct(r.voice.share)} (${r.voice.verbatim}/${r.voice.sentences})` : "— (kk)"} | ` +
        `${r.voice ? r.voice.lengthRatio.toFixed(2) : "—"} | ${r.facts.found} ${r.facts.distorted} ${r.facts.lost} | ${r.aiCalls} |`,
    );
  }
  const judged = s.runs.filter((r) => r.coherence !== null);
  const meanOf = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
  const np = s.runs.reduce((n, r) => n + r.names.paragraphs, 0);
  const nf = s.runs.reduce((n, r) => n + r.names.flagged, 0);
  const vs = s.runs.reduce((n, r) => n + (r.voice?.sentences ?? 0), 0);
  const vv = s.runs.reduce((n, r) => n + (r.voice?.verbatim ?? 0), 0);
  L.push(
    `| **Итого** | | ${s.runs.reduce((n, r) => n + r.chapters.length, 0)} | ${s.runs.reduce((n, r) => n + r.stories.filter((x) => !x.skipped && !x.error).length, 0)} | ` +
      `**${f1(meanOf(judged.map((r) => r.coherence!)))}** | | ${nf} из ${np} (${pct(np ? nf / np : 0)}) | ${pct(vs ? vv / vs : 0)} (${vv}/${vs}) | | ` +
      `${s.runs.reduce((n, r) => n + r.facts.found, 0)} ${s.runs.reduce((n, r) => n + r.facts.distorted, 0)} ${s.runs.reduce((n, r) => n + r.facts.lost, 0)} | ${s.runs.reduce((n, r) => n + r.aiCalls, 0)} |`,
  );
  L.push("");
  for (const r of s.runs) {
    L.push(`## ${r.name} (${r.persona})`, "");
    L.push("| Глава | Историй | Уточнений | Связность | швы · ход · порядок · противоречия · повторы | Перечень имён | Голос | Комментарий оценщика |");
    L.push("| --- | --- | --- | --- | --- | --- | --- | --- |");
    for (const c of r.chapters) {
      const k = c.coherence;
      L.push(
        `| ${c.title} | ${c.stories} | ${c.followups} | ${k ? f1(k.avg) : "—"} | ${k ? `${k.seams} · ${k.flow} · ${k.order} · ${k.consistency} · ${k.repeats}` : "—"} | ` +
          `${c.names.flagged}/${c.names.paragraphs} (макс. ${c.names.maxNew}) | ${c.voice ? pct(c.voice.share) : "—"} | ${(k?.comment ?? "").replace(/\|/g, "/").replace(/\n/g, " ")} |`,
      );
    }
    const lost = r.factChecks.filter((x) => x.status !== "found");
    if (lost.length) L.push("", `Факты не на месте: ${lost.map((x) => `${x.status === "distorted" ? "⚠️" : "❌"} ${x.fact} (${x.detail})`).join("; ")}`);
    const ex = r.chapters.flatMap((c) => c.names.examples.map((e) => `«${c.title}»: ${e.people.join(", ")} — «${e.paragraph}…»`));
    if (ex.length) L.push("", `Перечни имён: ${ex.slice(0, 3).join(" · ")}`);
    if (r.errors.length) L.push("", `⚠️ ${r.errors.slice(0, 5).join(" · ")}`);
    L.push("");
  }
  return L.join("\n");
}
