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
import { JudgeUnratedError, assembleWithRetry, judgeChapter, readerText, type OriginSource } from "@/lib/book/assemble/chapter";
import { namesMetricWithLadders, type ChapterChecks, type Composed } from "@/lib/book/assemble/checks";
import { voiceMetric } from "@/lib/book/assemble/metrics";
import { chapterTitle, orderStories, spineItemOf, thinChapter, type ChapterSource } from "@/lib/book/assemble/source";
import { adjacentRepeats, shortRuns } from "@/lib/book/assemble/q1";
import { SELF_ITEMS, subjectOf } from "@/lib/book/assemble/subject";
import { envFlags, isOn } from "@/lib/flags/core";
import { chapterPieces, type ReadyChapter } from "@/lib/book/chapters";
import { chapterPieces as tellerPieces, tellerCuts, type TellerStory } from "@/lib/book/assemble/multi-topic";
import { sentencesOf } from "@/lib/book/assemble/fragments";
import { bookLevel } from "@/lib/book/level";
import { narratorWords } from "@/lib/book/level/link";
import { spineFor } from "@/content/questions/spine";
import { primaryItem } from "@/lib/interview/spine";
import { makeLink } from "@/lib/book/level/link-run";
import { insertsCheck, judgeBook, linksCheck, seededConflicts, type BookChapterText, type LinkToCheck } from "@/lib/otk/book";
import { judgePairwise, judgeSides, pairwiseInput, storiesText } from "@/lib/otk/pairwise";
import { newWordSentences, polishChapter } from "@/lib/book/assemble/polish";
import { OTK_RESULT_VERSION, otkPersonaResult, type OtkChapter, type OtkPersonaResult, type PairwiseResult } from "@/lib/otk/result";
import { BOOK_VERSION } from "@/lib/otk/spec";
import { TRANSLATION_POLICY } from "@/lib/book/assemble/translate-policy";
import { DEFAULT_CULTURE_PACKS, LIFE_BLOCKS, type BookLang, type FamilyEntity, type LifeBlock } from "@/lib/types";
import type { NamePair } from "@/lib/pipeline/names";
import { storiesFromScript, storiesFromSimulation, type AsmStory } from "../assembler";
import { cards, toSource } from "../assembler-after";
import { translateAssembled, translateBudget } from "../assembler-translate";
import { SimBudgetError, withBudget } from "../sim/budget";
import { checkFacts, tally } from "../sim/facts";
import type { Persona } from "../sim/persona";
import { perBlockBank, type SetMember } from "./sets";
import { chapterLostBlocks, factBlocks, namesBlocks, pieceBlock, pieceNeedsText, worseBlock, type DiagBlock } from "./diag";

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
  /** Вход оценщика книги (главы и связки так, как их видит читатель) — для калибровки его шума (#610) */
  onBook?: (x: { persona: string; chapters: BookChapterText[] }) => void;
  /** Не звать попарного судью (калибровка зовёт его сама, мимо кэша) */
  pairwise?: boolean;
  /** Сколько глав судья оценивает одновременно (настоящий ИИ — 4; по умолчанию 1) */
  judgeConcurrency?: number;
  /** Оценщик книги (по умолчанию да) */
  bookJudge?: boolean;
  /**
   * Чат D (#850): книга как у семьи с флагом chapter_polish — глава, показанная главой, идёт в литературную запись
   * (lib/book/assemble/polish.ts: модель → проверки кодом → судья фактов); применённая запись — то, что видит читатель
   * дальше (факты, перевод, книга). Плюс попарный судья «запись против текущей главы».
   */
  polish?: boolean;
  /** Роутер записи (маршрут polish прода); нет — роутер сборки */
  polishAi?: Ai;
  /**
   * Перевод глав на языки книги и его проверка обратным переводом — теми же функциями, что в продукте
   * (eval/assembler-translate.ts, #567). Набор «Языки»; по умолчанию нет — quick считает только язык рассказа.
   */
  translate?: boolean;
  /**
   * #600: роутер повтора перевода главы — полный маршрут translate прода (следующая модель после Flash-Lite), и его
   * модели по порядку (avoidModels повтора). Нет — повтор идёт роутером историй (mock, тесты).
   */
  translateRetryAi?: Ai;
  translateLadder?: readonly string[];
  /**
   * #689 (#677 E, ворота «ОТК на остальных персонажах»): книга как у семьи с флагом multi_topic — интервью симулятора
   * размечает ответы по всем главам, источник главы = свои истории минус унесённые куски + чужие куски о ней (та же
   * раскладка, что на сервере: lib/book/assemble/multi-topic.ts). У личностей из таблиц интервью нет — их книги не меняются.
   */
  multiTopic?: boolean;
  /**
   * Чат Q1 (флаг assembler_q1, #1083 #1084 #1085): книга как у семьи с флагом — раздел по субъекту истории (раскладка
   * сервера: рассказ о родственнике на вопрос о рассказчике уходит в раздел родственника) и правки главы кодом. Нет поля —
   * как решает окружение (FLAGS_ON; в CI и локально без FLAGS_ON — включён, `FLAGS_ON=none` — выключен).
   */
  q1?: boolean;
  /** #689: что разложила раскладка кусков (только с multiTopic у личности симулятора) */
  onPieces?: (x: MultiTopicPieces) => void;
  /**
   * «Разбор красного» (eval/otk/diag.ts): что стоит за красным — абзац-перечень целиком, потерянный факт и текст вокруг,
   * глава хуже рассказов, кусок, не найденный в тексте после редактора. Только личности eval — CLI печатает в журнал.
   */
  onDiag?: (blocks: DiagBlock[]) => void;
  commit?: string;
  variant?: string;
  /** Счётчики прогона на момент вызова: живые вызовы, кэш, цена — результат пишет разницу «после − до» */
  meter?: () => { live: number; cached: number; usd: number | null };
  models?: () => { stories: string[]; assemble: string[]; judge: string[] };
  now?: () => number;
}

/** #689: итог раскладки кусков по главам книги одной личности. */
export interface MultiTopicPieces {
  persona: string;
  /** историй с разметкой / всего историй */
  marked: number;
  stories: number;
  /** записей разметки (touched) */
  touched: number;
  /** перенесённые куски: «откуда → куда: пункты» */
  moved: string[];
  /** куски, оставшиеся на месте, с причиной */
  kept: string[];
  /** #727: пунктов костяка по разделам — рассказано или задето (по ним считается «Полная книга» с флагом) */
  spinePerBlock: Record<string, number>;
  /** историй по разделам после раскладки (свои минус унесённое + пришедшие куски) — раздел с 0 остаётся без главы (#735) */
  noChapter: string[];
  /**
   * #745: чужие куски глазами читателя. `total` — сколько кусков пришло в главы; `oneSentence` — куски из одного
   * предложения; `chaptersWith` — глав, куда пришёл хотя бы один кусок; `openedBy` — главы, которые чужим куском
   * ОТКРЫВАЮТСЯ (первый рассказ главы: у собранной — по порядку текста, у показанной рассказами — по порядку карточек).
   */
  foreign: {
    total: number;
    oneSentence: { from: string; to: string; items: string[]; text: string }[];
    chaptersWith: number;
    openedBy: { block: string; shown: "chapter" | "stories" | "unrated"; from: string; items: string[]; sentences: number; text: string }[];
  };
}

const softError = (e: unknown): e is AiUnavailableError | SimBudgetError => e instanceof AiUnavailableError || e instanceof SimBudgetError;

interface Built {
  block: LifeBlock;
  src: OriginSource;
  composed: Composed | null;
  chapter: OtkChapter;
  /** Что видит читатель */
  reader: string;
}

/**
 * F2 (#782, #785): «Абзац-перечень имён» в том, что видит читатель. Глава (composed) — абзацы главы, лесенка построчно, с
 * правилом короткого перечисления (namesMetric → isShortList). Раздел, показанный рассказами (null), — слова рассказчика:
 * абзацев в счёте нет (так же считает lib/otk/from-rows.ts у живых семей).
 */
export function readerNames(chapter: Pick<Composed, "paragraphs"> | null, people: string[][]): { paragraphs: number; flagged: number } {
  if (!chapter) return { paragraphs: 0, flagged: 0 };
  const m = namesMetricWithLadders(chapter.paragraphs as Composed["paragraphs"], people);
  return { paragraphs: m.paragraphs, flagged: m.flagged };
}

/**
 * Чат Q1 (#1083 #1084 #1085): метрики собранного текста главы — повторы соседнего абзаца (фразы), серии из ≥ 3 коротких
 * абзацев подряд и рассказы / куски о родственнике в пункте о самом рассказчике (их место — раздел родственника).
 */
export function q1Metrics(src: Pick<OriginSource, "block" | "stories">, composed: Pick<Composed, "paragraphs">): NonNullable<OtkChapter["q1"]> {
  const kinInSelf = src.stories
    .filter((s) => {
      const items = s.from ? s.from.items : [spineItemOf(s.questionId, src.block)?.id ?? ""];
      return items.some((i) => SELF_ITEMS.has(i)) && subjectOf(s.text, s.from ? 1 : 2).kind === "kin";
    })
    .map((s) => `${src.block} · ${s.questionId ?? "—"}${s.from ? ` (кусок из «${s.from.block}»)` : ""}`);
  return { repeats: adjacentRepeats(composed.paragraphs).map((r) => r.sentence.slice(0, 160)), shortRuns: shortRuns(composed.paragraphs), kinInSelf };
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
  const simNames: NamePair[] = [];
  let stories: AsmStory[];
  if (scripted) stories = await storiesFromScript(persona, budget.ai, { v2: true, entitiesOut: entities });
  else {
    const bank = member.perBlock ? perBlockBank(persona.packs, member.perBlock) : undefined;
    stories = await storiesFromSimulation(persona, budget.ai, {
      questions: bank ? bank.all().length : (member.questions ?? 4),
      maxCalls: o.maxCalls,
      bookAssembler: true,
      ...(bank ? { bank } : {}),
      ...(o.multiTopic ? { multiTopic: true } : {}),
      // #529: семья RU + KR — истории переводятся на корейский (словарь семьи), как в конвейере
      ...(o.translate && langs.includes("ko") ? { withKo: true, namesOut: simNames } : {}),
    });
  }
  for (const s of stories) if (s.error) errors.push(`${s.questionId}: ${s.error}`);

  const asm = withBudget(o.assembleAi ?? o.ai, LIFE_BLOCKS.length * 2 + 2);
  const linker = withBudget(o.assembleAi ?? o.ai, LIFE_BLOCKS.length * 2);
  // попарно — два захода на главу (+ повторы формата), рубрика — один, книга — один
  const judgeRouter: JudgeAi = o.judgeAi ?? o.ai;

  // ---- главы: сначала сборка всех разделов (модель сборки, свой темп), потом судья по всем главам ----
  interface Draft {
    block: LifeBlock;
    src: OriginSource;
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
    aiFailure?: "assemble" | "judge";
    /** Чат D: литературная запись (только с o.polish) */
    polish?: OtkChapter["polish"];
    /** Текст главы до записи — для фактов «без записи» */
    baseText?: string;
  }
  const drafts: Draft[] = [];
  const diags: DiagBlock[] = [];
  const storiesPerBlock: Record<string, number> = {};
  // #689 (флаг multi_topic): источник главы — из всех рассказов рассказчика, раскладкой сервера (job.ts): свои истории
  // минус унесённые куски + чужие куски о главе. Без флага и у личностей из таблиц — свои истории раздела, как было.
  const own = new Map(LIFE_BLOCKS.map((b) => [b, toSource(persona, b, stories, entities)] as const));
  let piecesOf: ((block: LifeBlock) => OriginSource["stories"]) | null = null;
  let spinePerBlock: Record<string, number> | undefined;
  let piecesInfo: Omit<MultiTopicPieces, "foreign"> | null = null;
  // «q1:off» в подписи прогона (поле label в Actions → env LABEL) — тот же прогон без флага: «до» для метрик Q1 на тех же
  // ответах модели из кэша (вход сборки флаг не меняет — меняются только правки кодом)
  const q1 = o.q1 ?? (/(^|\s)q1:off(\s|$)/.test(process.env.LABEL ?? "") ? false : isOn("assembler_q1", envFlags(process.env.VERCEL_ENV === "production" ? "production" : "development", process.env.FLAGS_ON)));
  if (o.multiTopic && !scripted) {
    const touchedOf = new Map(stories.map((s) => [s.id, s.touched ?? []] as const));
    const teller: TellerStory[] = LIFE_BLOCKS.flatMap((b) => own.get(b)!.stories.map((s) => ({ ...s, block: b, touched: touchedOf.get(s.id) ?? [] })));
    const opts = { question: (q: string) => stories.find((s) => s.questionId === q)?.question ?? "", originOf: (b: LifeBlock) => own.get(b)!.lang ?? "ru", ...(q1 ? { q1 } : {}) };
    const cuts = tellerCuts(teller, opts);
    const laid = new Map(LIFE_BLOCKS.map((b) => [b, tellerPieces(b, teller, opts, cuts)] as const));
    piecesOf = (b) => laid.get(b)!.stories;
    // #727: «Полная книга» с флагом — по пунктам костяка: свой рассказ на вопрос пункта или пункт задет в другом ответе
    const packs = persona.packs ?? DEFAULT_CULTURE_PACKS;
    const items = spineFor(packs);
    const told = new Map(LIFE_BLOCKS.map((b) => [b, new Set<string>()] as const));
    for (const s of stories) {
      if (!s.block || !s.text_ru) continue;
      const own = s.questionId ? primaryItem(s.questionId, packs) : null;
      if (own && own.block === s.block) told.get(s.block)!.add(own.id);
      for (const t of s.touched ?? []) {
        const b = items.find((i) => i.id === t.item)?.block;
        if (b) told.get(b)!.add(t.item);
      }
    }
    spinePerBlock = Object.fromEntries(LIFE_BLOCKS.map((b) => [b, told.get(b)!.size]));
    // разбор: кусок остался на месте, потому что не нашёлся в тексте, — цитата и текст после редактора вокруг места
    for (const b of LIFE_BLOCKS) {
      for (const k of laid.get(b)!.kept) {
        if (!pieceNeedsText(k.reason)) continue;
        const st = teller.find((x) => x.id === k.storyId);
        const mark = st?.touched.find((t) => t.item === k.item);
        if (st) diags.push(pieceBlock({ persona: persona.key, block: b, item: k.item, reason: k.reason, questionId: st.questionId, quote: mark?.quote ?? null, cue: mark?.cue ?? null, text: st.text, answers: st.answers }));
      }
    }
    piecesInfo = {
      persona: persona.key,
      marked: teller.filter((s) => s.touched.length).length,
      stories: teller.length,
      touched: teller.reduce((n, s) => n + s.touched.length, 0),
      moved: LIFE_BLOCKS.flatMap((b) => laid.get(b)!.in.map((p) => `${p.block} → ${b}: ${p.items.join(", ")}`)),
      kept: LIFE_BLOCKS.flatMap((b) => laid.get(b)!.kept.map((k) => `${b} · ${k.item}: ${k.reason}`)),
      spinePerBlock,
      noChapter: LIFE_BLOCKS.filter((b) => laid.get(b)!.stories.length === 0),
    };
  }
  // Q1 (#1084): без multi_topic (личности из таблиц, симулятор без разметки) — раскладка сервера только по субъекту истории
  if (q1 && !piecesOf) {
    const teller: TellerStory[] = LIFE_BLOCKS.flatMap((b) => own.get(b)!.stories.map((s) => ({ ...s, block: b, touched: [] })));
    const opts = { question: (q: string) => stories.find((s) => s.questionId === q)?.question ?? "", originOf: (b: LifeBlock) => own.get(b)!.lang ?? "ru", q1 };
    const laid = new Map(LIFE_BLOCKS.map((b) => [b, tellerPieces(b, teller, opts)] as const));
    piecesOf = (b) => laid.get(b)!.stories;
  }
  for (const block of LIFE_BLOCKS) {
    const base: OriginSource = piecesOf ? { ...own.get(block)!, stories: piecesOf(block) } : own.get(block)!;
    const src: OriginSource = q1 ? { ...base, q1 } : base;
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
        // #576: сбой ИИ на сборке («ответ не JSON», «неверный формат», лимит) — не отказ главе: в продукте шаг повторит
        // таймер. Раздел — «не оценён», а не «рассказами»; в долю отклонённых не идёт
        d.unrated = true;
        d.aiFailure = "assemble";
        errors.push(`сборка «${d.title}»: ${e.message.slice(0, 200)}`);
        d.reasons.push(`не собрана: сбой ИИ на сборке — это не отказ главе (${e.message.slice(0, 160)})`);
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
          d.aiFailure = "judge";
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

  // ---- чат D (#850, флаг chapter_polish): литературная запись глав, показанных главой (русская глава) ----
  if (o.polish) {
    const pol = withBudget(o.polishAi ?? o.assembleAi ?? o.ai, LIFE_BLOCKS.length * 3);
    for (const d of drafts) {
      if (!d.composed || !d.text || !d.checks?.ok || d.unrated || !d.pairwise || d.pairwise.verdict === "stories" || d.src.lang === "kk") continue;
      d.baseText = d.text;
      try {
        const r = await polishChapter(pol.ai, judgeRouter, d.src, d.composed);
        const after = r.polished ? readerText(r.polished) : "";
        let pw: PairwiseResult | null = null;
        if (r.applied && after) {
          const base = pairwiseInput(d.src, { chapter: "-", stories: "-" }, "chapter").pairwise!;
          try {
            pw = await judgeSides(judgeRouter, { id: base.id, title: base.title, stories: base.stories }, { chapter: after, stories: d.text });
          } catch (e) {
            if (!softError(e)) throw e;
            errors.push(`запись против главы «${d.title}»: ${e.message.slice(0, 200)}`);
          }
        }
        const kinds: Record<string, number> = {};
        for (const x of r.facts?.issues ?? []) kinds[x.kind] = (kinds[x.kind] ?? 0) + 1;
        d.polish = {
          applied: r.applied,
          reasons: r.issues.map((i) => `${i.rule}: ${i.detail}`.slice(0, 300)),
          lengthRatio: r.lengthRatio,
          facts: r.facts ? { issues: r.facts.issues.length, kinds } : null,
          pairwise: pw,
          newWords: r.applied ? newWordSentences(d.text, after) : [],
          ...(after ? { before: d.text, after } : {}),
        };
        if (r.applied && r.polished) {
          d.composed = { ...d.composed, paragraphs: r.polished.paragraphs, captions: r.polished.captions, text: r.polished.text };
          d.text = after;
        }
      } catch (e) {
        if (!softError(e)) throw e;
        errors.push(`литературная запись «${d.title}»: ${e.message.slice(0, 200)}`);
        d.polish = { applied: false, reasons: [`сбой ИИ: ${e.message.slice(0, 200)}`], lengthRatio: null, facts: null, pairwise: null, newWords: [] };
      }
    }
  }

  const built: Built[] = drafts.map((d) => {
    const { block, src, composed, checks } = d;
    const asCards = cards(src);
    const shown: OtkChapter["shown"] = d.unrated ? "unrated" : d.text && checks?.ok && d.pairwise && d.pairwise.verdict !== "stories" ? "chapter" : "stories";
    const isChapter = shown === "chapter" && composed !== null;
    // F2 (#782, #785): «Абзац-перечень имён» — критерий собранной главы. Раздел, показанный рассказами, — слова самого
    // рассказчика (как у живых семей в lib/otk/from-rows.ts): в нём абзацы не считаем и разбора не печатаем. В главе —
    // то же правило короткого перечисления, что у проверки главы (namesMetric → isShortList: меньше пяти названных по
    // имени, в том числе с хвостом фразы, — не перечень).
    const names = readerNames(isChapter ? composed : null, persona.people);
    if (isChapter && names.flagged > 0) {
      // те же абзацы, что считала метрика: у главы лесенка-перечень идёт построчно (её люди — «виденные»)
      const paragraphs = composed!.paragraphs.flatMap((p) => (p.ladder ? p.text.split("\n") : [p.text]));
      diags.push(...namesBlocks({ persona: persona.key, block, shown, reasons: d.reasons, paragraphs, people: persona.people }));
    }
    if (d.pairwise?.verdict === "stories" && d.text) diags.push(worseBlock({ persona: persona.key, block, reason: d.pairwise.reason, axes: d.pairwise.axes, judge: d.pairwise.judge ?? null, chapterText: d.text }));
    if (checks?.scores.facts.lost.length && d.text) diags.push(...chapterLostBlocks({ persona: persona.key, block, lost: checks.scores.facts.lost, chapterText: d.text, storiesText: storiesText(src), shown, reasons: d.reasons }));
    // #495: «Голос» — по ответам на языке рассказа: у главы из казахского оригинала ответы и текст на одном языке;
    // рассказ по-казахски, а глава из русского перевода — мерить нечем
    const sameLang = !kkOriginal || src.lang === "kk";
    const voice = sameLang ? voiceMetric(isChapter ? composed!.text : asCards.text, d.answers) : null;
    const chapter: OtkChapter = {
      block,
      title: d.title,
      stories: src.stories.length,
      shown,
      reasons: d.reasons,
      thin: Boolean(d.thin),
      ...(d.unrated && d.aiFailure ? { aiFailure: d.aiFailure } : {}),
      code: {
        ok: Boolean(checks?.ok),
        failed: checks ? [...new Set(checks.issues.filter((i) => i.severity === "fail").map((i) => i.check))] : d.thin ? ["structure"] : [],
        voice: checks && sameLang ? checks.scores.voice.share : null,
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
      ...(d.polish ? { polish: d.polish } : {}),
      ...(composed ? { q1: q1Metrics(src, composed) } : {}),
    };
    return { block, src, composed, chapter, reader: isChapter ? d.text : asCards.text };
  });

  // #745 (флаг multi_topic): чужие куски глазами читателя — сколько глав открывается чужим куском и сколько кусков из
  // одного предложения. Считаем по тому, что показано: у собранной главы первый рассказ — по порядку её текста.
  if (piecesInfo) {
    // одной строкой (абзацы куска — через « ⏎ »): пример идёт пунктом списка в отчёте
    const cut = (raw: string) => {
      const t = raw.replace(/\s*\n+\s*/g, " ⏎ ").replace(/[ \t]+/g, " ").trim();
      return t.length <= 200 ? t : `${t.slice(0, 200).replace(/\s+\S*$/u, "")}…`;
    };
    const foreign: MultiTopicPieces["foreign"] = { total: 0, oneSentence: [], chaptersWith: 0, openedBy: [] };
    for (const b of built) {
      const pieces = b.src.stories.filter((s) => s.from);
      if (!pieces.length) continue;
      foreign.total += pieces.length;
      foreign.chaptersWith += 1;
      for (const s of pieces) if (sentencesOf(s.text).length === 1) foreign.oneSentence.push({ from: s.from!.block, to: b.block, items: s.from!.items, text: cut(s.text) });
      const firstId = b.chapter.shown === "chapter" && b.composed?.storyOrder.length ? b.composed.storyOrder[0] : orderStories(b.src.stories, b.src.birthYear)[0]?.id;
      const first = b.src.stories.find((s) => s.id === firstId);
      if (first?.from) foreign.openedBy.push({ block: b.block, shown: b.chapter.shown, from: first.from.block, items: first.from.items, sentences: sentencesOf(first.text).length, text: cut(first.text) });
    }
    o.onPieces?.({ ...piecesInfo, foreign });
  }

  // ---- уровень книги ----
  const shownChapters = built.filter((b) => b.chapter.shown === "chapter" && b.composed);
  const links: LinkToCheck[] = [];
  let linkFailures = 0;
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
        { sources, chapterText: cur.composed!.text, titles: [chapterTitle(cur.block), chapterTitle(prev.block)], gender: cur.src.gender, ...(cur.src.q1 ? { q1: true } : {}) },
      );
      links.push({ block: cur.block, link: made.link, sources, chapterText: cur.composed!.text, gender: cur.src.gender });
    } catch (e) {
      if (!softError(e)) throw e;
      errors.push(`связка «${chapterTitle(cur.block)}»: ${e.message.slice(0, 200)}`);
      links.push({ block: cur.block, link: null, sources });
      linkFailures += 1; // #576: сбой ИИ, а не «связка не прошла проверку»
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
  let readable: NonNullable<OtkPersonaResult["book"]>["readable"] = null;
  const chaptersForJudge: BookChapterText[] = built.map((b) => ({ block: b.block, title: b.chapter.title, link: links.find((l) => l.block === b.block)?.link ?? "", text: b.reader, assembled: b.chapter.shown === "chapter" }));
  if (built.length >= 2) o.onBook?.({ persona: persona.key, chapters: chaptersForJudge });
  if (o.bookJudge !== false && built.length >= 2) {
    try {
      readable = await judgeBook(judgeRouter, chaptersForJudge);
      if (!readable) errors.push("оценщик книги: ответ без оценки");
    } catch (e) {
      if (!softError(e)) throw e;
      errors.push(`оценщик книги: ${e.message.slice(0, 200)}`);
    }
  }

  // ---- перевод глав на языки книги (набор «Языки»): перевод целиком, обратный перевод другой моделью, имена по словарю ----
  const targets = langs.filter((l): l is "ko" | "kk" => l !== "ru" && l !== langs[0]);
  if (o.translate && langs.length > 1) {
    // рассказ по-казахски: русская глава в продукте — перевод казахской (kk → ru), обратным переводом не проверяется
    if (kkOriginal) for (const b of built) b.chapter.langs.push({ lang: "ru", shown: b.chapter.shown === "chapter" ? "chapter" : "stories", meaning: null, major: null, namesWrong: null, reasons: ["рассказ по-казахски: русская глава — перевод казахской, обратным переводом не проверяется"] });
    else if (targets.length) {
      const toTranslate = shownChapters.filter((c) => c.src.lang !== "kk");
      // #615: лимит вызовов — из политики перевода (первая попытка + раунды повтора, обратный перевод + второй взгляд):
      // прежний «глав × языков + 4» первый проход съедал целиком, и повторы абзацев обрывались бы на «лимит eval»
      const cap = translateBudget(LIFE_BLOCKS.length, targets.length);
      const tr = withBudget(o.ai, cap.translate);
      const rt = o.translateRetryAi ? withBudget(o.translateRetryAi, cap.translate) : null;
      const bk = withBudget(judgeRouter, cap.back);
      try {
        const t = await translateAssembled({
          chapters: toTranslate.map((c) => ({ block: c.block, composed: c.composed! })),
          langs: targets,
          dictionary: simNames,
          behest: level.behest.map((p) => p.text),
          translateAi: tr.ai,
          backAi: bk.ai,
          ...(rt ? { retryAi: rt.ai } : {}),
          ...(o.translateLadder?.length ? { ladder: o.translateLadder } : {}),
          calls: () => tr.used() + bk.used() + (rt?.used() ?? 0),
        });
        for (const b of built) {
          for (const lang of targets) {
            const c = t.chapters.find((x) => x.block === b.block && x.lang === lang);
            if (!c) {
              // #615: это знаменатель, а не качество перевода — раздел и на языке рассказа показан рассказами
              // (или рассказ по-казахски: казахская глава — оригинал, а не перевод)
              const kkStory = b.src.lang === "kk" && lang === "kk";
              b.chapter.langs.push({ lang, shown: "stories", meaning: null, major: null, namesWrong: null, reasons: [kkStory ? "рассказ по-казахски — казахский текст раздела не перевод" : "раздел показан рассказами — переводить главой нечего"], why: "base_stories" });
              continue;
            }
            const shown = c.ok && !c.held && !c.error;
            const low = c.meaning !== null && c.meaning <= TRANSLATION_POLICY.meaningHide;
            const why = shown ? undefined : c.error ? ("error" as const) : !c.ok ? ("rules" as const) : c.backMajor.length > TRANSLATION_POLICY.majorMax ? ("major" as const) : low ? ("meaning" as const) : ("error" as const);
            b.chapter.langs.push({
              lang,
              shown: shown ? "chapter" : "stories",
              meaning: c.meaning,
              major: c.backMajor.length,
              namesWrong: c.nameErrors.length,
              reasons: shown
                ? []
                : [...c.ruleMajor.map((x) => `правила: ${x}`), ...c.backMajor.map((x) => `обратный перевод: ${x}`), ...(low ? [`смысл ${c.meaning} из 5 (порог показа — больше ${TRANSLATION_POLICY.meaningHide})`] : []), ...(c.retryError ? [`повтор перевода не состоялся: ${c.retryError}`] : []), ...(c.error ? [c.error] : [])]
                    .map((x) => x.slice(0, 200))
                    .slice(0, 6),
              ...(why ? { why } : {}),
              ...(c.rounds ? { rounds: c.rounds } : {}),
              ...(c.retryError ? { retryError: c.retryError.slice(0, 300) } : {}),
            });
            if (c.retryError) errors.push(`повтор перевода «${b.chapter.title}» → ${lang} не состоялся: ${c.retryError.slice(0, 200)}`);
            if (c.error) errors.push(`перевод «${b.chapter.title}» → ${lang}: ${c.error.slice(0, 200)}`);
          }
        }
      } catch (e) {
        if (!softError(e)) throw e;
        errors.push(`перевод глав: ${e.message.slice(0, 200)}`);
        for (const b of built) for (const lang of targets) b.chapter.langs.push({ lang, shown: "stories", meaning: null, major: null, namesWrong: null, reasons: [`перевод не удался: ${e.message.slice(0, 120)}`], why: b.chapter.shown === "chapter" ? "error" : "base_stories" });
      }
    }
  }

  // ---- эталонные факты личности в том, что видит читатель ----
  const factChecks = checkFacts(persona.keyFacts, built.map((b) => b.reader).join("\n\n"));
  const inStories = checkFacts(persona.keyFacts, built.map((b) => b.src.stories.map((s) => s.text).join("\n\n")).join("\n\n"));
  const lostInAssembly = factChecks.filter((f, i) => f.status !== "found" && inStories[i]?.status === "found").map((f) => f.fact);
  const facts = tally(factChecks);
  // чат D: те же факты в книге без литературной записи — чтобы видеть, не потеряла ли запись то, что было в главе
  const polishFacts = o.polish && persona.keyFacts.length
    ? (() => {
        const baseOf = (b: Built) => drafts.find((d) => d.block === b.block)?.baseText ?? b.reader;
        const base = tally(checkFacts(persona.keyFacts, built.map((b) => (b.chapter.polish?.applied ? baseOf(b) : b.reader)).join("\n\n")));
        return { base: { found: base.found, distorted: base.distorted, lost: base.lost }, polished: { found: facts.found, distorted: facts.distorted, lost: facts.lost } };
      })()
    : null;
  diags.push(
    ...factBlocks({
      persona: persona.key,
      checks: factChecks,
      reader: built.map((b) => ({ block: b.block, text: b.reader })),
      stories: built.map((b) => ({ block: b.block, text: b.src.stories.map((s) => s.text).join("\n\n") })),
      // слова рассказчика — по всем историям прогона (и тем, что в книгу не попали)
      answers: LIFE_BLOCKS.map((b) => ({ block: b, text: stories.filter((s) => s.block === b).flatMap((s) => [s.answer, ...s.followups.map((f) => f.a)]).join("\n\n") })),
      lostInAssembly,
    }),
  );
  if (diags.length) o.onDiag?.(diags);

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
    ...(spinePerBlock ? { spinePerBlock } : {}),
    chapters: built.map((b) => b.chapter),
    book: {
      readable,
      links: { ...linksCheck(links), ...(linkFailures ? { aiFailed: linkFailures } : {}) },
      conflicts: { found: level.conflicts.length, seeded: seeds.seeded, seededFound: seeds.seededFound, missed: seeds.missed },
      inserts: { behest: inserts.behest, behestVerbatim: inserts.behestVerbatim, words: inserts.words, wordsInText: inserts.wordsInText, missingWords: inserts.missingWords },
    },
    facts: persona.keyFacts.length ? { found: facts.found, distorted: facts.distorted, lost: facts.lost, lostInAssembly } : null,
    errors,
    ...(polishFacts ? { polishFacts } : {}),
  });
}
