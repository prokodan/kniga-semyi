// Цикл симуляции: персонаж (ai.run("persona_reply")) ↔ интервью-агент I10 (createInterview),
// затем главы из собранных историй (edit + translate) и сверка «Ключевых фактов».
// Всё в памяти: MemoryInterviewRepo, без базы. ИИ — только через переданный роутер.
import type { AiRouter } from "@/lib/ai/router";
import { AiUnavailableError, translateInput, type AiStep } from "@/lib/ai/types";
import { bankForPacks, type QuestionBank } from "@/lib/interview/bank";
import { createInterview, type AnswerResult, type InterviewDeps } from "@/lib/interview/engine";
import { isClosed, type SessionState } from "@/lib/interview/policy";
import { MemoryInterviewRepo } from "@/lib/interview/repo";
import { fixCyrillic } from "@/lib/pipeline/cyrillic";
import { editInputV2, finishEditV2 } from "@/lib/pipeline/edit-v2";
import { fixKoOut, retryKoIfFlagged } from "@/lib/pipeline/ko-guard";
import { entitiesFromChapter, mergeEntities, namesForTranslate } from "@/lib/pipeline/entities";
import { finishKk, learnSpellingsKk, namesForTranslateKk, requiredSpellingsKk } from "@/lib/pipeline/kk";
import { translateKk } from "@/lib/pipeline/kk-translate";
import { dictNameNote, enforceDictNames, guardSpelling } from "@/lib/pipeline/name-dict";
import { applySpellings, learnSpellings, requiredSpellings, type NamePair } from "@/lib/pipeline/names";
import type { BookLang, FamilyEntity, LifeBlock, Story, StoryFact } from "@/lib/types";
import { SimBudgetError, withBudget } from "./budget";
import { checkFacts, type FactCheck } from "./facts";
import { fullBookStats, repeatCheck, simChapters, type FullBookStats } from "./full-book";
import { isMultiTopic, replyBehavior, type Persona } from "./persona";

/** Вызовов ИИ на один ход интервью: persona_reply + completeness + next_question. */
const TURN_COST = 3;
/** Вызовов ИИ на одну главу: edit + translate. */
const CHAPTER_COST = 2;
const HISTORY_MAX = 40; // контракт persona_reply

export type TurnRole = "agent" | "followup" | "persona" | "note";

export interface Turn {
  role: TurnRole;
  text: string;
  questionId?: string;
  /** #677: ответ — сценарный монолог профиля multi-topic (дословно из персонажа, без ИИ) */
  scripted?: true;
  /** #677: чей это монолог — id вопроса-триггера (совпадает с questionId, кроме запасного пути: триггер закрыт без вопроса) */
  monologue?: string;
}

/** #677: один ход интервью глазами наблюдателя — что спросили, что ответили, чем ответил движок и состояние сессии после. */
export interface SimStep {
  /** Основной вопрос, к которому относится ход (у уточнения — вопрос, к которому оно задано) */
  questionId: string;
  block: LifeBlock;
  /** Что услышал рассказчик: вопрос со связкой или уточнение */
  asked: string;
  /** Ход — ответ на уточнение (а не на основной вопрос) */
  followup: boolean;
  answer: string;
  scripted: boolean;
  result: AnswerResult;
  /** Состояние сессии после ответа (копия) */
  state: SessionState;
}

export type QuestionOutcome = "answered" | "skipped" | "later" | "offtopic" | "not_finished";

export interface QuestionStat {
  id: string;
  block: LifeBlock;
  text: string;
  followups: number;
  outcome: QuestionOutcome;
}

export interface Chapter {
  storyId: string;
  questionId: string | null;
  block: LifeBlock | null;
  transcript: string;
  title?: string;
  text_ru?: string;
  quote?: string;
  title_ko?: string;
  text_ko?: string;
  quote_ko?: string;
  /** #231: казахский текст главы — перевод ru → kk (книга ru,kk) или оригинал (книга kk,ru: рассказ по-казахски) */
  title_kk?: string;
  text_kk?: string;
  quote_kk?: string;
  /** #231: kk — оригинал (рассказ по-казахски), ru — перевод kk → ru; иначе ru — оригинал */
  original?: "ru" | "kk";
  /** #121: как переводчик написал имена главы (после приведения к словарю) */
  names?: NamePair[];
  /** #426: вопросы интервью для судьи голоса — основной вопрос и пары «уточнение → ответ» (как у edit v2), в обоих прогонах */
  questionText?: string;
  followups?: { followupQuestion: string; answer: string }[];
  /** #447: facts главы (ответ edit) — для проверок сборщика */
  facts?: StoryFact[];
  error?: string;
}

export interface SimResult {
  persona: Persona;
  behavior: string | undefined;
  mode: string;
  startedAt: string;
  turns: Turn[];
  questions: QuestionStat[];
  chapters: Chapter[];
  /** Факты в главах (то, что попадёт в книгу) */
  factsInChapters: FactCheck[];
  /** Факты в самом разговоре — чтобы отличить «не рассказал» от «потерял редактор» */
  factsInDialog: FactCheck[];
  aiCalls: { used: number; limit: number; byStep: Partial<Record<AiStep, number>> };
  /** Почему остановились раньше конца банка (null — интервью завершено агентом) */
  stoppedBy: null | "questions" | "budget" | "ai_unavailable";
  stopDetail?: string;
  /** #121: словарь семьи после прогона — люди и места с корейским написанием (как в конвейере) */
  names?: NamePair[];
  /** #492 (только с gapQuestions): повторы вопросов, покрытие обязательных пунктов, «пробелов закрыто N из M» */
  fullBook?: FullBookStats;
  /** #677 (только с keepRaw): состояние сессии и истории после прогона — метрики «говоруна» читают touched / fragments / deepen */
  raw?: { state: SessionState; stories: Story[] };
}

export interface SimOptions {
  persona: Persona;
  behavior?: string;
  /** Сколько основных вопросов задать (по умолчанию — весь банк, если хватает лимита) */
  maxQuestions?: number;
  /** Лимит вызовов ИИ на прогон (по умолчанию без лимита — для mock) */
  maxCalls?: number;
  ai: Pick<AiRouter, "run">;
  /** Свой банк (тесты); по умолчанию — по пакетам персонажа (#282), без них — content/questions (банк V0) */
  bank?: QuestionBank;
  mode?: string;
  now?: () => Date;
  /**
   * #231: языки книги (по умолчанию — из персонажа, иначе ru, ko). ru,kk — edit → translate ru → kk; kk,ru — рассказ
   * по-казахски: оригинал главы — сам рассказ, русский — translate kk → ru (редактура kk-рассказа — #234); ru — без перевода.
   */
  bookLangs?: BookLang[];
  /**
   * #275 (#105 п. 1–2): режим «меньше вызовов», как у семьи с флагом lang_kk — completeness + следующий вопрос одним
   * вызовом, короткий первый ответ — уточнение по шаблону без ИИ. По умолчанию выключен (как в проде).
   */
  fewerCalls?: boolean;
  /**
   * #426: флаг book_assembler — edit как у семьи с флагом: пары «уточнение → ответ» (prompts/edit.v2.md) и правки без ИИ
   * (lib/pipeline/edit-v2.ts). По умолчанию выключен (как в проде RU+KR до 6.12): вход edit прежний.
   * #446: и интервью как у семьи с флагом — банк v2 и костяк глав (must → nice, слоты и имена, окна по году рождения;
   * prompts/next_question.v2.md, completeness.v2.md / completeness.nextv2.md). Бесплатная глава в симуляторе не ограничивает.
   */
  bookAssembler?: boolean;
  /**
   * #492: подфлаг gap_questions (вместе с bookAssembler) — интервью спрашивает о пробелах «собранных» глав: раздел,
   * который интервью закрыло, считается собранным, пробелы — функцией сборщика (eval/sim/full-book.ts). Вопрос пробела,
   * которого нет в банке прогона («полная книга» — по три вопроса на раздел), берётся из полного банка v2 личности.
   * В результате — `fullBook`. По умолчанию выключен: прогон и входы ИИ как раньше (общий кэш eval не трогается).
   */
  gapQuestions?: boolean;
  /**
   * #677: главы (edit + translate) не собирать (false) или собирать только для выбранных историй (функция) — прогон
   * меряет интервью, лимит вызовов идёт на разговор. По умолчанию собираем все, как раньше.
   */
  chapters?: boolean | ((story: Story) => boolean);
  /** #677: наблюдатель — после каждого ответа рассказчика (ход интервью и состояние сессии после него) */
  onStep?: (step: SimStep) => void;
  /** #677: вернуть в результате состояние сессии и истории (`raw`) */
  keepRaw?: boolean;
  /**
   * #677: дополнительные зависимости интервью — флаги, которых симулятор ещё не знает по имени (multi_topic после M1).
   * Накладываются поверх собранных здесь.
   */
  deps?: Partial<InterviewDeps>;
}

const FAMILY = "sim-family";
const TOKEN = "sim-token";
const STORYTELLER = "sim-storyteller";

function combined(story: Story): string {
  return [story.transcript ?? "", ...(story.followups ?? []).map((f) => f.answer)].filter((p) => p.trim()).join("\n\n");
}

export async function runSimulation(opts: SimOptions): Promise<SimResult> {
  const now = opts.now ?? (() => new Date());
  const budget = withBudget(opts.ai, opts.maxCalls);
  const repo = new MemoryInterviewRepo();
  repo.addFamily(FAMILY, TOKEN, [STORYTELLER]);
  repo.names.set(STORYTELLER, opts.persona.name);
  // #282: банк по пакетам персонажа — как у семьи с флагом culture_packs (bankForPacks); нет строки «пакеты:» — банк V0
  const v2 = Boolean(opts.bookAssembler);
  const bank = opts.bank ?? (opts.persona.packs || v2 ? bankForPacks(opts.persona.packs ?? null, "ru", { bookAssembler: v2 }) : undefined);
  if (v2) {
    // #446: костяку нужны пакеты семьи и карточка рассказчика (пол, год рождения) — как у семьи с флагом
    if (opts.persona.packs) repo.packs.set(FAMILY, opts.persona.packs);
    repo.cards.set(STORYTELLER, { gender: opts.persona.gender ?? null, birthYear: opts.persona.birthYear ?? null });
  }
  const gapsOn = v2 && Boolean(opts.gapQuestions);
  const interview = createInterview({
    ai: budget.ai,
    repo,
    bank,
    ...(opts.fewerCalls ? { fewerCalls: async () => true } : {}),
    ...(v2 ? { bookAssembler: async () => true } : {}),
    ...(gapsOn ? { gapQuestions: async () => true, gapBank: bankForPacks(opts.persona.packs ?? null, "ru", { bookAssembler: true }) } : {}),
    ...opts.deps,
  });
  // #677: профиль multi-topic — на вопрос-триггер (в первый раз, как бы он ни был сформулирован) звучит сценарный
  // монолог без ИИ; на остальные вопросы и уточнения — persona_reply с профилем long. Запасной путь: интервью закрыло
  // вопрос-триггер, не задав его (с флагом multi_topic тема уже рассказана в других ответах), — монолог звучит на
  // ближайший основной вопрос того же раздела: иначе его золото осталось бы без замера.
  const monologues = new Map(isMultiTopic(opts.behavior) ? opts.persona.monologues.map((m) => [m.questionId, m.answer] as const) : []);
  const behavior = replyBehavior(opts.behavior);
  const wantsChapter = (story: Story) => (typeof opts.chapters === "function" ? opts.chapters(story) : opts.chapters !== false);
  // #492: «собранные» главы и их пробелы — на лету, по рассказам на эту минуту; что нашлось за прогон — в отчёт
  const reported = new Map<string, string>();
  const repeats = repeatCheck();
  if (gapsOn) {
    repo.chaptersResolver = (storytellerId) => {
      const rows = simChapters({ repo, storytellerId, bank: bank ?? interview.bank, packs: opts.persona.packs, gender: opts.persona.gender ?? null });
      for (const r of rows) for (const g of r.gaps) reported.set(g.item, r.block);
      return rows;
    };
  }
  const maxQuestions = opts.maxQuestions ?? Number.POSITIVE_INFINITY;

  const turns: Turn[] = [];
  const history: { q: string; a: string }[] = [];
  const stats = new Map<string, QuestionStat>();
  let stoppedBy: SimResult["stoppedBy"] = null;
  let stopDetail: string | undefined;

  const mainStories = () => [...repo.stories.values()].filter((s) => !s.parent_story_id);
  /** Агент задаёт основной вопрос (с фразой-связкой). Возвращает текст, который слышит рассказчик. */
  const ask = (q: { id: string; block: LifeBlock; ru: string; gap?: string }, bridge = "") => {
    if (gapsOn) {
      // состояние уже сохранено движком: закрытый вопрос, который звучит снова не как пробел и не как уточнение, — повтор
      const st = ([...repo.sessions.values()].at(-1)?.state ?? {}) as SessionState;
      repeats.ask(q, { closed: isClosed(st, q.id), detail: Boolean(q.gap) || Boolean(st.pending_followup) });
    }
    if (!stats.has(q.id)) stats.set(q.id, { id: q.id, block: q.block, text: q.ru, followups: 0, outcome: "not_finished" });
    const text = bridge ? `${bridge} ${q.ru}` : q.ru;
    turns.push({ role: "agent", text, questionId: q.id });
    return text;
  };

  const start = await interview.startSession({ familyId: FAMILY, storytellerId: STORYTELLER, mode: "family", token: TOKEN });
  turns.push({ role: "note", text: start.greeting });
  let questionId = start.question.id;
  let questionBlock = start.question.block;
  let asked = ask(start.question);
  let onFollowup = false;

  for (;;) {
    // Резерв на главы: каждая уже собранная история + та, что может появиться на этом ходу.
    const reserve = opts.chapters === false ? 0 : CHAPTER_COST * (mainStories().filter(wantsChapter).length + 1);
    if (budget.used() + TURN_COST + reserve > budget.limit) {
      stoppedBy = "budget";
      stopDetail = `осталось ${budget.remaining()} из ${budget.limit} запросов — оставлены на главы`;
      break;
    }

    let res: AnswerResult;
    try {
      const replyInput = { persona: opts.persona.markdown, behavior, question: asked, history: history.slice(-HISTORY_MAX) };
      let reply: { answer: string };
      let trigger: string | undefined;
      if (!onFollowup && monologues.size) {
        if (monologues.has(questionId)) trigger = questionId;
        else {
          const now = ((await repo.getSession(start.sessionId))?.state ?? {}) as SessionState;
          trigger = [...monologues.keys()].find((id) => interview.bank.get(id)?.block === questionBlock && isClosed(now, id));
        }
      }
      const monologue = trigger === undefined ? undefined : monologues.get(trigger);
      if (trigger !== undefined && monologue !== undefined) {
        monologues.delete(trigger);
        reply = { answer: monologue };
      } else {
        try {
          reply = await budget.ai.run("persona_reply", replyInput);
        } catch (e) {
          // #275: модель персонажа иногда отвечает не JSON (kuljamal на gemini-3.5-flash-lite) — один повтор, а не конец
          // интервью на 2-й главе. Неудачный ответ не кэшируется, повтор — новый вызов в пределах лимита прогона.
          if (!(e instanceof AiUnavailableError) || budget.used() + TURN_COST + reserve > budget.limit) throw e;
          turns.push({ role: "note", text: `(персонаж: повтор после «${e.message.slice(0, 80)}»)` });
          reply = await budget.ai.run("persona_reply", replyInput);
        }
      }
      const answer = reply.answer.trim() || "…";
      turns.push({ role: "persona", text: answer, questionId, ...(monologue !== undefined ? { scripted: true as const, monologue: trigger! } : {}) });
      history.push({ q: asked, a: answer });
      res = await interview.submitAnswer(start.sessionId, { text: answer }, { token: TOKEN });
      if (opts.onStep) {
        const state = structuredClone(((await repo.getSession(start.sessionId))?.state ?? {}) as SessionState);
        opts.onStep({ questionId, block: questionBlock, asked, followup: onFollowup, answer, scripted: monologue !== undefined, result: res, state });
      }
    } catch (e) {
      if (e instanceof AiUnavailableError || e instanceof SimBudgetError) {
        stoppedBy = e instanceof SimBudgetError ? "budget" : "ai_unavailable";
        stopDetail = e.message;
        break;
      }
      throw e;
    }

    if (res.type === "followup") {
      stats.get(questionId)!.followups += 1;
      turns.push({ role: "followup", text: res.text, questionId });
      asked = res.text;
      onFollowup = true;
      continue;
    }
    if (res.type === "finished") {
      turns.push({ role: "note", text: res.message });
      break;
    }

    const next = res.type === "nextQuestion" ? res.question : res.nextQuestion;
    if (res.type === "blockDone") turns.push({ role: "note", text: res.message });
    if (res.type === "nextQuestion" && res.pause) turns.push({ role: "note", text: "(тёплая пауза)" });
    if (!next) break;
    if (!stats.has(next.id) && stats.size >= maxQuestions) {
      stoppedBy = "questions";
      stopDetail = `задано ${stats.size} вопросов (--questions ${maxQuestions})`;
      break;
    }
    questionId = next.id;
    questionBlock = next.block;
    onFollowup = false;
    asked = ask(next, res.bridge);
  }

  // Исход по каждому вопросу — из состояния сессии агента.
  const session = await repo.getSession(start.sessionId);
  const state = (session?.state ?? {}) as SessionState;
  const offtopicQuestions = new Set(
    turns.filter((t) => t.role === "followup" && t.text.startsWith("Какая история!")).map((t) => t.questionId),
  );
  for (const s of stats.values()) {
    if (state.answered_question_ids?.includes(s.id)) s.outcome = "answered";
    else if (state.skipped_question_ids?.includes(s.id)) s.outcome = "skipped";
    else if (state.later_question_ids?.includes(s.id)) s.outcome = offtopicQuestions.has(s.id) ? "offtopic" : "later";
    else if (offtopicQuestions.has(s.id)) s.outcome = "offtopic";
  }

  // Главы: каждая основная история → edit → translate. Ответы на уточнения уже в followups.
  const chapters: Chapter[] = [];
  const entities: FamilyEntity[] = [];
  const langs = opts.bookLangs ?? opts.persona.bookLangs ?? ["ru", "ko"];
  for (const story of mainStories().filter(wantsChapter)) {
    const transcript = combined(story);
    const ch: Chapter = { storyId: story.id, questionId: story.question_id, block: story.block, transcript };
    // #426: судье — те же вопросы, что видит edit v2 (и без флага тоже: сравнение «выкл → вкл» одним судьёй)
    // #446: с флагом book_assembler вопрос звучит в формулировке next_question — судья видит то, что слышал рассказчик
    const qText = story.question_id ? ((v2 ? stats.get(story.question_id)?.text : undefined) ?? interview.bank.get(story.question_id)?.ru) : undefined;
    if (qText) ch.questionText = qText.slice(0, 400);
    const pairs = (story.followups ?? []).filter((f) => f.answer?.trim()).map((f) => ({ followupQuestion: (f.question ?? "").slice(0, 400), answer: f.answer }));
    if (pairs.length) ch.followups = pairs.slice(0, 12);
    chapters.push(ch);
    if (!transcript.trim()) continue;
    try {
      // #231: рассказ по-казахски (книга kk,ru) — оригинал главы = рассказ, русский — перевод kk → ru
      if (langs[0] === "kk") {
        const ru = await budget.ai.run("translate", translateInput("kk", "ru", { text_ru: transcript, title: "", quote: "" }));
        Object.assign(ch, { original: "kk", text_kk: transcript, title: ru.title_ko, text_ru: ru.text_ko, quote: ru.quote_ko });
        continue;
      }
      const q = story.question_id ? interview.bank.get(story.question_id) : undefined;
      const editBase = { storytellerName: opts.persona.name, questionText: q?.ru ?? "Рассказ вне вопроса", block: story.block };
      const editV2 = async () => {
        const parts = [story.transcript ?? "", ...(story.followups ?? []).map((f) => f.answer)];
        const raw = await budget.ai.run("edit", editInputV2(editBase, parts, story.followups ?? []));
        const done = finishEditV2(raw, { source: transcript, questions: (story.followups ?? []).map((f) => f.question) });
        return { ...done, quote: done.quote ?? "" };
      };
      const edited = opts.bookAssembler ? await editV2() : await budget.ai.run("edit", { transcript, ...editBase });
      Object.assign(ch, { title: edited.title, text_ru: edited.text_ru, quote: edited.quote, facts: edited.facts });
      // Словарь семьи — как в конвейере (#102, #121): после edit — люди и места главы, в translate — names,
      // после — приведение к словарю и запоминание написаний новых имён.
      const { inserts, updates } = mergeEntities(entities, entitiesFromChapter(edited), "sim", story.id);
      for (const u of updates) Object.assign(entities.find((e) => e.id === u.id)!, u.patch);
      // #605: время записи словаря — по номеру главы, а не по часам (иначе порядок подсказок во входе edit зависит от
      // того, пришёл ответ из кэша или живым вызовом, и прогон «из кэша» не воспроизводится)
      const stamp = opts.now ? now() : new Date(Date.UTC(2026, 0, 1) + chapters.length * 60_000);
      for (const i of inserts) entities.push({ ...i, id: `ent-${entities.length + 1}`, updated_at: stamp.toISOString() });
      // #231: книга ru,kk — перевод ru → kk (как конвейер для семьи с флагом lang_kk); ru — без перевода
      if (langs.includes("kk")) {
        // #298: как конвейер (lib/pipeline/steps/translate.ts → toKazakh): словарь семьи во входе, после — алфавит,
        // обращение к внукам, одно написание имён (lib/pipeline/kk.ts). Иначе eval покажет то, чего на проде нет.
        // #313: и тот же повтор с замечанием (translateKk), что у конвейера
        const t = await translateKk(
          (input) => budget.ai.run("translate", input),
          { text_ru: edited.text_ru, title: edited.title, quote: edited.quote },
          namesForTranslateKk(entities),
          requiredSpellingsKk(entities),
        );
        if (t.retry) turns.push({ role: "note", text: `(kk: повтор перевода с замечанием — оставлена ${t.retry.kept === "retry" ? "вторая" : "первая"} попытка)` });
        let kk = t.res.out;
        for (const l of learnSpellingsKk(entities, kk.text_ko, story.id)) Object.assign(entities.find((e) => e.id === l.id)!, { name_kk: l.name_kk });
        kk = finishKk(kk, edited.text_ru, requiredSpellingsKk(entities)).out;
        Object.assign(ch, { original: "ru", title_kk: kk.title_ko, text_kk: kk.text_ko, quote_kk: kk.quote_ko });
      }
      if (!langs.includes("ko")) continue;
      const names = namesForTranslate(entities);
      const koBase = { text_ru: edited.text_ru, title: edited.title, quote: edited.quote, ...(names.length ? { names } : {}) };
      let raw = await budget.ai.run("translate", koBase);
      // #468 (флаг book_assembler): как конвейер — годы и старшинство сверяются с оригиналом, один повтор с замечанием
      const ruSrc = { text: edited.text_ru, title: edited.title, quote: edited.quote };
      // #529 (флаг): имена — по словарю семьи; что код не заменит однозначно — в то же замечание того же повтора
      const ruAll = `${edited.title}\n${edited.text_ru}\n${edited.quote}`;
      const nameCheck = (o: typeof raw) => {
        const open = enforceDictNames(ruAll, applySpellings(o, requiredSpellings(entities)).out, requiredSpellings(entities)).open;
        return { note: dictNameNote(open), count: open.length };
      };
      if (opts.bookAssembler) raw = (await retryKoIfFlagged(ruSrc, raw, [...requiredSpellings(entities), ...names], (note) => budget.ai.run("translate", { ...koBase, retry_note: note }), nameCheck)).out;
      const tr = applySpellings(raw, requiredSpellings(entities)).out;
      // #529 (флаг): написание, потерявшее слог, в словарь не идёт (guardSpelling) — как в конвейере
      for (const l of learnSpellings(entities, raw.names, story.id, opts.bookAssembler ? guardSpelling : undefined)) Object.assign(entities.find((e) => e.id === l.id)!, { name_ko: l.name_ko });
      // #197: кириллица в KR — как в конвейере (lib/pipeline/steps/translate.ts, #163): словарь семьи, аббревиатуры,
      // транслитерация. Иначе eval показывает 🔴 «кириллица», которой на проде нет.
      let kr = fixCyrillic(applySpellings(tr, requiredSpellings(entities)).out, requiredSpellings(entities)).out;
      // #468: что осталось и однозначно — словами оригинала (как lib/pipeline/steps/translate.ts)
      if (opts.bookAssembler) kr = fixKoOut(ruSrc, kr, [...requiredSpellings(entities), ...(kr.names ?? []), ...names]).out;
      if (opts.bookAssembler) {
        const dn = enforceDictNames(ruAll, kr, requiredSpellings(entities));
        kr = dn.out;
        if (dn.fixed.length) turns.push({ role: "note", text: `(ko: имена по словарю семьи — ${dn.fixed.map((f) => `${f.from} → ${f.to}`).join(", ")})` });
        if (dn.open.length) turns.push({ role: "note", text: `(ko: имя не по словарю семьи — ${dn.open.map((i) => `${i.ru} (${i.ko})`).join(", ")})` });
      }
      Object.assign(ch, { title_ko: kr.title_ko, text_ko: kr.text_ko, quote_ko: kr.quote_ko, names: tr.names });
    } catch (e) {
      if (!(e instanceof AiUnavailableError || e instanceof SimBudgetError)) throw e;
      ch.error = e.message;
    }
  }

  const chapterText = chapters.map((c) => [c.title, c.text_ru, c.quote].filter(Boolean).join("\n")).join("\n\n");
  const dialogText = turns.filter((t) => t.role === "persona").map((t) => t.text).join("\n");

  return {
    persona: opts.persona,
    behavior: opts.behavior,
    mode: opts.mode ?? "mock",
    startedAt: now().toISOString(),
    turns,
    questions: [...stats.values()],
    chapters,
    factsInChapters: checkFacts(opts.persona.keyFacts, chapterText),
    factsInDialog: checkFacts(opts.persona.keyFacts, dialogText),
    aiCalls: { used: budget.used(), limit: budget.limit, byStep: budget.byStep() },
    stoppedBy,
    stopDetail,
    names: requiredSpellings(entities),
    ...(gapsOn ? { fullBook: fullBookStats({ repo, storytellerId: STORYTELLER, state, packs: opts.persona.packs, reported, repeats: repeats.repeats }) } : {}),
    ...(opts.keepRaw ? { raw: { state: structuredClone(state), stories: structuredClone([...repo.stories.values()]) } } : {}),
  };
}
