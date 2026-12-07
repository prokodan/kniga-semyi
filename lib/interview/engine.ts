// Интервью-агент: после каждого ответа проверяет полноту (ai.run("completeness")), задаёт до 3 тёплых
// уточнений про конкретный пробел, умеет «пропустить / вернуться позже», засчитывает рассказ «не по теме»
// в подходящий блок и выбирает следующий вопрос (ai.run("next_question")). Состояние — sessions.state.
// Один механизм для семьи и киоска (sessions.mode). Без базы и ключей работает на Memory + mock.
//
// Здесь нет server-only: движок собирается из зависимостей, чтобы его гоняли тесты и симулятор (I15).
// Боевая сборка с ai-роутером и Supabase — lib/interview/index.ts.
import type { AiRouter } from "@/lib/ai/router";
import { AiUnavailableError, type AiInput, type AiOutput } from "@/lib/ai/types";
import { GENERAL_MIXED_ASR } from "@/content/packs/general/asr";
import { normalizePacks } from "@/content/packs";
import { DEFAULT_CULTURE_PACKS, LIFE_BLOCKS, type LifeBlock, type Question, type Session, type SessionMode, type Story, type StoryTouched } from "@/lib/types";
import { bankForPacks, getQuestionBank, type QuestionBank } from "./bank";
import {
  SHORT_ANSWER_WORDS,
  addUnique,
  blockResume,
  blockTransition,
  candidateQuestions,
  cleanBridge,
  coveredBlocks,
  decideAfterCompleteness,
  detectSignal,
  isBlockDone,
  isClosed,
  KNOWN_ANSWER_CHARS,
  KNOWN_ANSWERS,
  MAX_FOLLOWUPS,
  fallbackFollowups,
  isRepeatFollowup,
  pushAsked,
  pushRecent,
  REFUSE_STORY_WORDS,
  removeValue,
  wordCount,
  type SessionState,
} from "./policy";
import { applyName, confirmKey, confirmText, findUncertain, isCommonWord, resolveName, soundUncertain } from "./names";
import {
  FREE_BLOCK,
  PAYWALL,
  absorbAnswer,
  applySlots,
  askable,
  baseQuestionId,
  asksName,
  asksPlace,
  RECIPE_FOLLOWUP,
  bankText,
  confirmedSpelling,
  detectHomeWord,
  detectName,
  followupNote,
  freeMustDone,
  heardBefore,
  isNameNeed,
  isRecipe,
  itemKnown,
  knownFacts,
  NAME_ITEMS,
  NAME_NEED,
  markHeard,
  nameStep,
  nextSpineInput,
  noFollowups,
  openSlots,
  placeKnown,
  primaryItem,
  questionText,
  recallText,
  slotId,
  spineCandidates,
  spineOf,
  type Ask,
  type SpineCtx,
  type SpineState,
} from "./spine";
import { GAPS_PER_SESSION, GAP_PHRASES, gapNote, gapQueue, yearFromAnswer, type GapAsk, type GapKind } from "./gaps";
import { applyTouched, countExcursion, followupTopic, guardNames, keepUnnamed, mergeTouched, multiOn, nameKnown, reconcileSlots, slotsTold, namesFromWords, withTopic, needKinds, normalizeTouch, pickExcursion, spineAllInput, storyDigest, touchItems, touchWorthy, withStoryIds, type Excursion, type TouchMark } from "./multi";
import { translateLine, type LineLang, type NamePair, type QuestionLine } from "./question-line";
import { settledChapter } from "./edited";
import { familyAlias, inventsFacts } from "./fact-check";
import { isResumable, type DeferredAsk, type InterviewRepo, type PastProgress } from "./repo";
import { EMPTY_ANKETA, anketaCovered, anketaLines, anketaNote, anketaOf, asksAnketa, withoutAnketaSlots, type Anketa } from "./anketa";

export type InterviewErrorCode = "bad_request" | "forbidden" | "not_found" | "finished" | "not_ready";

export class InterviewError extends Error {
  constructor(
    readonly code: InterviewErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "InterviewError";
  }
}

export interface QuestionView {
  id: string;
  block: LifeBlock;
  blockTitle: { ru: string; ko: string };
  ru: string;
  ko: string;
  /**
   * #485: вопрос звучит формулировкой (имя вплетено, уточнение вместо вопроса заново), а `ko` — перевод вопроса банка:
   * экран показывает его как перевод по смыслу («≈ …»). Нет — `ru` и есть вопрос банка.
   */
  koGist?: true;
  /**
   * #553: `ru` — не текст банка (формулировка модели, уточнение к рассказу): экран просит перевод того, что прозвучало
   * (POST /api/sessions/:id/line), и показывает его вместо «≈» банка. Только у сессии по костяку.
   */
  formulated?: true;
  /** #553: вопрос банка по-казахски (если есть в банке) — строка под вопросом для рассказчика, говорящего по-казахски */
  kk?: string;
  /**
   * #492: это вопрос по пробелу собранной главы (empty — вопрос пункта, которого в главе нет; name / year — уточнение
   * к уже записанному рассказу). Экран показывает его как обычный вопрос; поле нужно симулятору и отчётам.
   */
  gap?: GapKind;
}

export interface Progress {
  blocksDone: number;
  blocksTotal: number;
  questionsDone: number;
  questionsTotal: number;
  /** #101: разделы, пройденные целиком (✓ в полосе разделов) */
  doneBlocks: LifeBlock[];
  /** #101: «Вопрос 2 из 5 в разделе» — место текущего вопроса в его разделе; null — интервью завершено */
  block: { id: LifeBlock; position: number; total: number } | null;
  /** #101: «уточнение 1 из 3» — сколько уточнений по текущему вопросу уже задано и сколько можно всего */
  followups: { asked: number; max: number };
}

export type AnswerResult =
  | { type: "followup"; questionId: string; text: string; followupsLeft: number; storyId: string | null; progress: Progress }
  | {
      type: "nextQuestion";
      question: QuestionView;
      bridge: string;
      /** Трудная тема: UI показывает тёплую паузу и кнопку «вернуться позже» */
      pause: boolean;
      storyId: string | null;
      progress: Progress;
      /** #446: must-пункты бесплатной главы пройдены — предложить продолжить книгу (демо-оплата); разговор не останавливает */
      offer?: BookOffer;
    }
  | {
      type: "blockDone";
      block: LifeBlock;
      blockTitle: { ru: string; ko: string };
      message: string;
      /** Предложить собрать главу из историй блока (I3) */
      suggestChapter: true;
      nextQuestion: QuestionView | null;
      bridge: string;
      storyId: string | null;
      progress: Progress;
      offer?: BookOffer;
      /**
       * #446: бесплатная глава записана, книга не оплачена — следующего вопроса нет (nextQuestion = null), экран ведёт на
       * демо-оплату. Сессия не завершена: после оплаты она продолжится с первого вопроса следующей главы.
       */
      paywall?: BookOffer;
    }
  | { type: "finished"; message: string; storyId: string | null; progress: Progress };

/** #446 (флаг book_assembler, решение Данила 01.12): бесплатно — глава «Корни», дальше — книга через демо-оплату. */
export interface BookOffer {
  kind: "book";
  message: string;
}

/**
 * #894 (флаг record_loop): с чего начать новую сессию по выбору семьи. `block` — глава («Дополнить рассказ» или
 * «Ответить на пропущенное» по главе — тогда `skipped`: пропущенные вопросы главы снова в пуле); `questionId` — один
 * пропущенный вопрос (мисклик, передумали).
 */
export interface StartTarget {
  block?: LifeBlock;
  questionId?: string;
  skipped?: boolean;
}

export interface StartResult {
  sessionId: string;
  mode: SessionMode;
  question: QuestionView;
  greeting: string;
  progress: Progress;
  /**
   * #413: продолжили открытую сессию (другое устройство, перезагрузка) — экран не пролистывает «уже отвеченные»
   * вопросы: текущий вопрос / уточнение берём как есть. Нет — новая сессия, как раньше.
   */
  resumed?: true;
  /** #413: сессия стояла на уточнении — показать его, ответ пишется к основной истории */
  followup?: { text: string; storyId: string };
  /** #413: фраза перед уточнением («Продолжим с того места…») */
  bridge?: string;
  /** #446: сессия ждёт оплату книги (бесплатная глава записана) — экран показывает предложение, а не вопрос */
  paywall?: BookOffer;
  /** #894: сессия начата с выбранной главы / вопроса — экран не пролистывает «уже отвеченные» (вопрос выбран нарочно) */
  target?: true;
}

export type AnswerInput = { text: string; storyId?: undefined } | { storyId: string; text?: undefined };

export interface InterviewDeps {
  ai: Pick<AiRouter, "run">;
  repo: InterviewRepo;
  /** Свой банк (тесты, симулятор): тогда пакеты семьи не читаются — всегда он. */
  bank?: QuestionBank;
  /**
   * #105 п. 1–2 (флаг lang_kk): меньше вызовов ИИ на ответ — полнота и следующий вопрос одним вызовом, короткий
   * первый ответ — уточнение по шаблону без ИИ. Нет / false / ошибка — как до #105 (симулятор eval — тоже как до).
   */
  fewerCalls?: (familyId: string) => Promise<boolean>;
  /** Часы (тесты): отметка времени уточнения (#296) и возраст главы (#149). Нет — Date.now. */
  now?: () => number;
  /**
   * #446 (флаг book_assembler): интервью по костяку глав — банк v2, must → nice, слоты и имена, окна по году рождения,
   * бесплатная глава (lib/interview/spine.ts). Решается при старте сессии и запоминается в sessions.state.spine.
   * Нет / false / ошибка — как до #446: банк v1, те же входы ИИ и ключи ai_cache.
   */
  bookAssembler?: (familyId: string) => Promise<boolean>;
  /**
   * #492 (подфлаг gap_questions, только вместе с book_assembler): вопросы по пробелам собранных глав — до двух за сессию,
   * после обязательных пунктов раздела (lib/interview/gaps.ts). Решается при старте сессии (sessions.state.spine.gap_on).
   * Нет / false / ошибка — вопросов по пробелам нет, интервью по костяку идёт как до #492.
   */
  gapQuestions?: (familyId: string) => Promise<boolean>;
  /**
   * #677 (флаг multi_topic, только вместе с book_assembler): «один ответ — несколько историй» — разметка ответа по всем
   * главам, углубление вместо повтора, одна экскурсия (lib/interview/multi.ts). Решается при старте сессии
   * (sessions.state.spine.multi_on). Нет / false / ошибка — интервью по костяку как до #677, входы ИИ байт в байт.
   */
  multiTopic?: (familyId: string) => Promise<boolean>;
  /**
   * #851 (флаг touch_name_guard, только вместе с multi_topic): мама, папа, бабушки и дедушки, супруг — full по разметке
   * только с именем человека в куске ответа (lib/interview/multi.ts → guardNames). Решается при старте сессии
   * (sessions.state.spine.name_guard). Нет / false / ошибка — разметка как до #851, байт в байт.
   */
  touchNameGuard?: (familyId: string) => Promise<boolean>;
  /**
   * #894 (флаг record_loop): новая сессия наследует пропущенное и рассказанное всех прошлых сессий рассказчика, пункт
   * костяка с заполненными слотами не спрашивается заново; старт с выбранной главы или вопроса («Дополнить рассказ»,
   * «Ответить на пропущенное»). Решается при старте сессии. Нет / false / ошибка — как до #894.
   */
  recordLoop?: (familyId: string) => Promise<boolean>;
  /**
   * #711: держать функцию живой, пока доработает вызов ИИ, которого ответ интервью не ждёт (разметка шага `touch`):
   * в продукте — `after()` Next.js. Нет — вызов просто доработает в этом процессе (тесты, симулятор eval).
   */
  background?: (work: Promise<unknown>) => void;
  /**
   * #492: откуда брать вопрос пробела, если его нет в банке сессии. В продукте не нужен (банк сессии — весь банк семьи);
   * симулятор «полная книга» ведёт интервью по три вопроса на раздел, а пробелы спрашивает из полного банка.
   */
  gapBank?: QuestionBank;
  /**
   * #553: на какие языки из запрошенных экраном семье можно переводить строку вопроса (ko — книга с корейским, kk — флаг
   * spoken_kk). Нет — как запрошено (тесты); ошибка — ни на какие.
   */
  lineLangs?: (familyId: string, wanted: readonly LineLang[]) => Promise<LineLang[]>;
}

/** #105 п. 1: следующий вопрос, выбранный заодно с проверкой полноты, и кандидаты, из которых выбирали. */
interface PrePick {
  ids: string[];
  pick: NonNullable<AiOutput<"completeness">["next"]>;
}

/**
 * #711: вызов шага `touch` в пути. `marks()` — undefined, пока ответа нет; null — шаг не ответил (ИИ недоступен);
 * массив — разметка. `ms()` — сколько шёл вызов (для замера «успел ли к ответу интервью»).
 */
interface TouchRun {
  input: AiInput<"touch">;
  done: Promise<TouchMark[] | null>;
  marks: () => TouchMark[] | null | undefined;
  ms: () => number | undefined;
}

/**
 * #733 (решение Данила 03.12, вариант 2): после длинного ответа (от TOUCH_MIN_WORDS слов — только на него шаг touch и
 * зовётся) ответ интервью ждёт разметку touch не дольше стольких мс СВЕРХ проверки полноты. Шаг медленнее проверки
 * полноты на ≈ 0,5 с (замер #724): без ожидания к ответу успевала треть вызовов, и вопрос сразу после монолога выбирался
 * по слабой разметке. Не успел и за это время — как раньше: разметка со следующего хода.
 */
export const TOUCH_GRACE_MS = 700;
/**
 * Решение Данила 04.12 (по прогону 47173527943: «Мама» задана заново сразу после монолога — разметка не успела и за
 * 700 мс): после ответа от TOUCH_LONG_WORDS слов ждём touch до TOUCH_GRACE_LONG_MS. Чем длиннее рассказ, тем дольше его
 * размечает модель и тем обиднее вопрос о только что рассказанном; на фоне рассказа в минуту и больше полторы секунды
 * незаметны. Короче — как раньше, TOUCH_GRACE_MS.
 */
export const TOUCH_LONG_WORDS = 80;
export const TOUCH_GRACE_LONG_MS = 1500;
/** Сколько ждать touch сверх проверки полноты после реплики `latest`. */
export const touchGrace = (latest: string): number => (wordCount(latest) >= TOUCH_LONG_WORDS ? TOUCH_GRACE_LONG_MS : TOUCH_GRACE_MS);

/** #711: сколько ходов ждём опоздавшую разметку (ответ берём из кэша ИИ), потом забываем. */
export const TOUCH_WAIT_TURNS = 2;

/** #321: отметка уточнения «семья ушла» — давно в прошлом, конвейер главу не держит (holdsStory). */
export const LEFT_AT = new Date(0).toISOString();

export const PHRASES = {
  greeting: "Здравствуйте! Мы будем просто разговаривать — отвечайте, как вам удобно. Любой вопрос можно пропустить.",
  // #108: рассказчик уже отвечал раньше — продолжаем с первого неотвеченного вопроса
  welcomeBack: "Здравствуйте! Рады снова вас слышать. Продолжим с того места, где остановились. Любой вопрос можно пропустить.",
  // Начало фразы — как в eval/prompt-checks.ts (ENGINE_BRIDGES): фраза движка, а не модели.
  refused: "Хорошо, не будем об этом — это ваше право, и спасибо, что сказали. Давайте о другом.",
  skip: "Хорошо, давайте о другом.",
  later: "Хорошо, вернёмся к этому, когда захотите.",
  // #107: запись сохранена, расшифровка ещё идёт — ответ засчитан, идём дальше без уточнений
  saved: "Спасибо, рассказ сохранён. Давайте дальше.",
  // #140: уточнение, отложенное после поздней расшифровки, — в конце раздела (этой или следующей сессии)
  backTo: (question: string) => `Давайте ненадолго вернёмся к вопросу «${question}» — хочу кое-что уточнить.`,
  pause: "Спасибо, что поделились этим. Давайте немного передохнём — к этой теме можно вернуться позже, когда захотите.",
  blockDone: (title: string) => `Глава «${title}» собрана. Можно собрать её сейчас или продолжить разговор.`,
  finished: "Спасибо вам огромное! Все вопросы позади — теперь из ваших рассказов соберём книгу.",
  // #413: продолжили сессию на уточнении (другое устройство / вернулись позже)
  resumeFollowup: (question: string) => `Продолжим с того места, где остановились. Это уточнение к вопросу «${question}».`,
};

/**
 * #233 (флаг culture_packs): у каждой семьи свой банк вопросов — по её культурным пакетам (repo.culturePacks).
 * Пакеты читаются один раз при старте сессии и запоминаются в sessions.state.packs: смена пакетов семьи или флага
 * посреди разговора не ломает текущий вопрос (его id есть в банке сессии). Нет пакетов — банк V0, как сейчас.
 */
export function createInterview(deps: InterviewDeps) {
  const base = deps.bank ?? getQuestionBank();
  const cores = new Map<QuestionBank, Core>();

  function coreFor(packs: readonly string[] | null | undefined, v2 = false): Core {
    let bank = base;
    if (!deps.bank && (packs?.length || v2)) {
      try {
        bank = bankForPacks(packs, "ru", { bookAssembler: v2 });
      } catch (e) {
        console.warn("[interview] банк по пакетам семьи:", (e as Error).message); // битый пакет — банк V0
      }
    }
    let core = cores.get(bank);
    if (!core) {
      core = createCore(deps, bank);
      cores.set(bank, core);
    }
    return core;
  }

  async function familyPacks(familyId: string): Promise<string[] | null> {
    if (deps.bank || !deps.repo.culturePacks) return null;
    try {
      return await deps.repo.culturePacks(familyId);
    } catch (e) {
      console.warn("[interview] пакеты семьи:", (e as Error).message);
      return null; // база не ответила — банк V0, как до #233
    }
  }

  /** #413: открытая сессия рассказчика этой семьи (только mode family). Ошибка — null: новая сессия, как раньше. */
  async function openSession(input: { familyId: string; storytellerId: string; mode?: SessionMode }): Promise<Session | null> {
    if ((input.mode ?? "family") !== "family" || !deps.repo.resumableSession) return null;
    try {
      const s = await deps.repo.resumableSession(input.storytellerId);
      return isResumable(s) && s.family_id === input.familyId && s.storyteller_id === input.storytellerId ? s : null;
    } catch (e) {
      console.warn("[interview] открытая сессия:", (e as Error).message);
      return null;
    }
  }

  /** Сессия читается один раз: по state.packs (и state.spine — банк v2, #446) выбираем банк, дальше её же использует load(). */
  async function withSession<T>(sessionId: string, run: (core: Core, session: Session | null) => Promise<T>): Promise<T> {
    const session = await deps.repo.getSession(sessionId);
    const state = session?.state as SessionState | undefined;
    return run(coreFor(state?.packs, Boolean(state?.spine)), session);
  }

  /** #446: включён ли семье флаг book_assembler. Ошибка — нет (как до #446). */
  async function bookAssembler(familyId: string): Promise<boolean> {
    if (!deps.bookAssembler) return false;
    try {
      return await deps.bookAssembler(familyId);
    } catch (e) {
      console.warn("[interview] флаг book_assembler:", (e as Error).message);
      return false;
    }
  }

  /** #492: включён ли семье подфлаг gap_questions. Ошибка — нет. */
  async function gapQuestions(familyId: string): Promise<boolean> {
    if (!deps.gapQuestions) return false;
    try {
      return await deps.gapQuestions(familyId);
    } catch (e) {
      console.warn("[interview] флаг gap_questions:", (e as Error).message);
      return false;
    }
  }

  /** #851: включён ли семье флаг touch_name_guard. Ошибка — нет. */
  async function touchNameGuard(familyId: string): Promise<boolean> {
    if (!deps.touchNameGuard) return false;
    try {
      return await deps.touchNameGuard(familyId);
    } catch (e) {
      console.warn("[interview] флаг touch_name_guard:", (e as Error).message);
      return false;
    }
  }

  /** #894: включён ли семье флаг record_loop. Ошибка — нет. */
  async function recordLoop(familyId: string): Promise<boolean> {
    if (!deps.recordLoop) return false;
    try {
      return await deps.recordLoop(familyId);
    } catch (e) {
      console.warn("[interview] флаг record_loop:", (e as Error).message);
      return false;
    }
  }

  /** #677: включён ли семье флаг multi_topic. Ошибка — нет. */
  async function multiTopic(familyId: string): Promise<boolean> {
    if (!deps.multiTopic) return false;
    try {
      return await deps.multiTopic(familyId);
    } catch (e) {
      console.warn("[interview] флаг multi_topic:", (e as Error).message);
      return false;
    }
  }

  /**
   * #446: костяк новой сессии — пакеты семьи, пол и год рождения рассказчика (карточка /start), а слоты, дети и темы —
   * из его прошлой сессии: уже известное имя не спрашиваем заново. Сбой чтения — пустой костяк (спросим ещё раз).
   */
  async function initialSpine(input: { familyId: string; storytellerId: string }, packs: readonly string[] | null): Promise<SpineState> {
    const { repo } = deps;
    const safe = async <T>(what: string, run: (() => Promise<T>) | undefined): Promise<T | null> => {
      if (!run) return null;
      try {
        return await run();
      } catch (e) {
        console.warn(`[interview] костяк, ${what}:`, (e as Error).message);
        return null;
      }
    };
    const own = packs?.length ? packs : await safe("пакеты", repo.culturePacks ? () => repo.culturePacks!(input.familyId) : undefined);
    const card = await safe("карточка", repo.storytellerCard ? () => repo.storytellerCard!(input.storytellerId) : undefined);
    const last = await safe("прошлая сессия", repo.lastSpine ? () => repo.lastSpine!(input.storytellerId) : undefined);
    // #486: темы, прозвучавшие в прошлых рассказах и facts глав (и до флага) — вопрос темы станет уточнением
    const answers = await safe("прошлые ответы", repo.earlierAnswers ? () => repo.earlierAnswers!(input.storytellerId) : undefined);
    const events = await safe("события глав", repo.earlierEvents ? () => repo.earlierEvents!(input.storytellerId) : undefined);
    const told: SpineState = {
      ...(last?.heard ? { heard: last.heard } : {}),
      ...(last?.heard_cue ? { heard_cue: last.heard_cue } : {}),
    };
    markHeard(told, heardBefore(answers ?? [], events ?? []));
    return {
      packs: normalizePacks(own?.length ? own : DEFAULT_CULTURE_PACKS),
      gender: card?.gender ?? last?.gender ?? null,
      birth_year: card?.birthYear ?? last?.birth_year ?? null,
      // QA-аудит 04.12, п. 1.3: место рождения из анкеты — известное, уточнение о нём не задаём
      ...((card?.birthPlace?.trim() || last?.birth_place) ? { birth_place: card?.birthPlace?.trim() || last!.birth_place! } : {}),
      ...(last?.children ? { children: last.children } : {}),
      ...(last?.slots ? { slots: last.slots } : {}),
      ...(last?.name_asked ? { name_asked: last.name_asked } : {}),
      ...(last?.name_confirmed ? { name_confirmed: last.name_confirmed } : {}),
      ...(told.heard?.length ? { heard: told.heard } : {}),
      ...(told.heard_cue ? { heard_cue: told.heard_cue } : {}),
      ...(last?.unsure_asked ? { unsure_asked: last.unsure_asked } : {}),
      ...(last?.offer_shown ? { offer_shown: true } : {}),
      // #492: о каких пробелах уже спрашивали — во всех сессиях рассказчика (счётчик сессии и текущий пробел — нет)
      ...(last?.asked?.length ? { asked: last.asked } : {}),
    };
  }

  return {
    /** Банк по умолчанию (V0 или переданный в deps) — симулятор берёт из него вопросы глав. */
    bank: base,

    async startSession(input: Parameters<Core["startSession"]>[0]): Promise<StartResult> {
      // #894: флаг record_loop — один раз на сессию; без флага выбор главы / вопроса не действует
      const loop = await recordLoop(input.familyId);
      const target = loop ? cleanTarget(input.target) : null;
      // #413: семья открыла запись на другом устройстве (или localStorage пуст) — продолжаем её открытую сессию
      // с того же места (висящее уточнение / текущий вопрос), а не заводим новую с первого неотвеченного вопроса.
      const open = await openSession(input);
      if (open && target) {
        // #894: семья сама выбрала главу или пропущенный вопрос — открытую сессию закрываем и начинаем с выбранного
        try {
          await deps.repo.saveState(open.id, (open.state ?? {}) as SessionState, true);
        } catch (e) {
          console.warn("[interview] закрыть открытую сессию:", (e as Error).message);
        }
      } else if (open) {
        const st = open.state as SessionState | undefined;
        const resumed = await coreFor(st?.packs, Boolean(st?.spine)).resume(open, input);
        if (resumed) return resumed;
      }
      const packs = await familyPacks(input.familyId);
      // #446: флаг book_assembler решается здесь, один раз на сессию — банк v2 и костяк в sessions.state.spine
      const v2 = await bookAssembler(input.familyId);
      const spine = v2 ? await initialSpine(input, packs) : undefined;
      // #492: подфлаг gap_questions — тоже один раз на сессию
      if (spine && (await gapQuestions(input.familyId))) spine.gap_on = true;
      // #677: флаг multi_topic — тоже один раз на сессию
      if (spine && (await multiTopic(input.familyId))) spine.multi_on = true;
      // #851: флаг touch_name_guard — тоже один раз на сессию, только вместе с multi_topic
      if (spine?.multi_on && (await touchNameGuard(input.familyId))) spine.name_guard = true;
      // #893 (флаг record_loop): углубление не повторяет вопрос банка — тоже один раз на сессию
      if (spine && loop) spine.record_loop = true;
      return coreFor(packs, v2).startSession(input, packs, spine, loop ? { recordLoop: true, ...(target ? { target } : {}) } : undefined);
    },

    async submitAnswer(sessionId: string, input: AnswerInput, opts: { token?: string } = {}): Promise<AnswerResult> {
      return withSession(sessionId, (core, session) => core.submitAnswer(sessionId, input, opts, session));
    },

    async skip(sessionId: string, action: "skip" | "later", opts: { token?: string; storyId?: string } = {}): Promise<AnswerResult> {
      return withSession(sessionId, (core, session) => core.skip(sessionId, action, opts, session));
    },

    /** #321: семья закрыла страницу записи на уточнении — не держать главу. */
    async leave(sessionId: string, opts: { token?: string } = {}): Promise<{ storyId: string | null }> {
      return withSession(sessionId, (core, session) => core.leave(sessionId, opts, session));
    },

    /** #553: перевод формулировки вопроса, которая сейчас на экране, — на языки семьи (ko, kk). */
    async questionLine(sessionId: string, opts: { token?: string; langs: readonly LineLang[] }): Promise<QuestionLine> {
      return withSession(sessionId, (core, session) => core.questionLine(sessionId, opts, session));
    },
  };
}

/** #894: выбор семьи из запроса — только известная глава и id вопроса без мусора. Пусто — null. */
function cleanTarget(t: StartTarget | null | undefined): StartTarget | null {
  if (!t) return null;
  const block = t.block && (LIFE_BLOCKS as readonly string[]).includes(t.block) ? t.block : undefined;
  const questionId = t.questionId && /^[a-z0-9-]{1,60}$/.test(t.questionId) ? t.questionId : undefined;
  if (!block && !questionId) return null;
  return { ...(block ? { block } : {}), ...(questionId ? { questionId } : {}), ...(t.skipped && block ? { skipped: true } : {}) };
}

type Core = ReturnType<typeof createCore>;

/** Движок интервью на одном банке вопросов. */
function createCore(deps: InterviewDeps, bank: QuestionBank) {
  const { ai, repo } = deps;
  const now = deps.now ?? Date.now;
  /** Вопрос по id: банк сессии, а вопрос по пробелу (#492) — ещё и из deps.gapBank (в продукте это один и тот же банк). */
  const lookup = (id: string): Question | undefined => bank.get(id) ?? deps.gapBank?.get(id);
  /** #492: вопрос банка семьи по id из костяка — у пакетного слоя id может быть «traditions-01-koryo». */
  const byItemQuestion = (id: string): Question | undefined => {
    const hit = (b: QuestionBank) => b.get(id) ?? b.all().find((q) => baseQuestionId(q.id) === id);
    return hit(bank) ?? (deps.gapBank ? hit(deps.gapBank) : undefined);
  };

  /**
   * #296: уточнение задано — запомнить когда. Конвейер держит главу (interviewHold) только пока уточнение свежее
   * (FOLLOWUP_IDLE_MS): семья ушла со страницы записи — глава собирается через минуты, а не через 20.
   */
  function markFollowup(state: SessionState) {
    state.followup_at = new Date(now()).toISOString();
  }

  /**
   * #149: какую главу отпустить на пересборку (releaseAfterInterview → edit). Уже собранная глава старше 30 мин или
   * поправленная семьёй — нет: ответ на (отложенное) уточнение уже дописан в followups и войдёт при следующей
   * пересборке, правка семьи не перетирается. Сбой чтения — как до #149 (отпускаем).
   */
  async function releasable(storyId: string | null): Promise<string | null> {
    if (!storyId) return null;
    try {
      const story = await repo.getStory(storyId);
      if (!story?.text_ru) return storyId;
      const edited = repo.familyEdited ? await repo.familyEdited(storyId) : false;
      return settledChapter(story, edited, now()) ? null : storyId;
    } catch (e) {
      console.warn("[interview] глава после уточнения:", (e as Error).message);
      return storyId;
    }
  }

  /**
   * #320: ответ дописан в followups, а глава уже собрана — в её тексте дополнения нет. Отметка для плашки
   * «Есть новое дополнение — пересобрать?»; свежую главу интервью и так отпустит на пересборку — тогда отметку
   * снимет миграция-триггер (text_ru → null). Отдельной записью: до migrate колонки нет — ответ не теряется.
   */
  async function markAddition(story: Story) {
    if (!story.text_ru || story.addition_pending) return;
    try {
      await repo.updateStory(story.id, { addition_pending: true });
    } catch (e) {
      console.warn("[interview] отметка дополнения:", (e as Error).message);
    }
  }

  /**
   * #485: формулировка, которая прозвучала (по костяку — её написал next_question или уточнение #486), — к основному
   * рассказу; null — снять (рассказ ушёл в другой раздел). Только у сессии по костяку. Отдельной записью: до migrate
   * колонки нет — ответ не теряется, глава берёт вопрос банка, как раньше.
   */
  async function keepAsked(storyId: string, state: SessionState, text: string | null = spineOf(state)?.spine.question_text?.trim() || null) {
    if (!state.spine) return;
    try {
      await repo.updateStory(storyId, { question_text: text });
    } catch (e) {
      console.warn("[interview] формулировка вопроса:", (e as Error).message);
    }
  }

  /** `text` — формулировка вопроса по костяку (#446): её написал next_question; нет — текст банка. */
  const view = (q: Question, text?: string | null, v2 = false): QuestionView => {
    const ru = text?.trim() || q.ru;
    // текст банка (+ бережная фраза пункта) — перевод точный; иначе корейская строка — смысл вопроса банка (#485)
    const exact = ru.startsWith(q.ru.trim());
    return {
      id: q.id,
      block: q.block,
      blockTitle: bank.blockTitle(q.block),
      ru,
      ko: q.ko,
      ...(exact || !q.ko ? {} : { koGist: true as const }),
      // #553: только у сессии по костяку (v2) — пометка «это формулировка» и казахский текст вопроса банка
      ...(v2 && !exact ? { formulated: true as const } : {}),
      ...(v2 && q.kk?.trim() ? { kk: q.kk.trim() } : {}),
    };
  };

  /**
   * #553: на экране вместо вопроса банка — уточнение (отложенное #140 или по пробелу #492). У сессии по костяку перевод
   * вопроса банка под ним не показываем: строку даст перевод самого текста (questionLine), до него — пусто.
   */
  const detailLine = (state: SessionState, q: Question): Partial<QuestionView> =>
    state.spine ? { ...(q.ko ? { ko: "", koGist: true as const } : {}), formulated: true as const, kk: undefined } : {};

  /** #553: на экране как вопрос стоит уточнение к рассказу — отложенное (#140) или по пробелу (#492). */
  const detailShown = (state: SessionState): boolean =>
    Boolean(state.pending_followup && state.current_story_id) &&
    (/:(name|year)$/.test(state.spine?.gap?.key ?? "") || (state.deferred_asked ?? []).includes(state.current_story_id!));

  // ── #446: интервью по костяку (только у сессии со state.spine — флаг book_assembler на её старте) ──

  /** Сколько историй уже записано в главе (для «если в „Юности“ ещё есть место»). */
  const answeredIn = (state: SessionState, block: LifeBlock) => bank.inBlock(block).filter((q) => (state.answered_question_ids ?? []).includes(q.id)).length;

  /** Пункт костяка и «как спрашивать» для вопроса; вопрос этой семье не задаём — пункт без пометок. */
  const askOf = (q: Question, state: SessionState, sp: SpineCtx): Ask =>
    askable(q, sp, answeredIn(state, q.block)) ?? { question: q, item: primaryItem(q.id, sp.packs), level: "nice" };

  /** Кандидаты по костяку; вопросы «не для этой семьи» в исчерпанной главе засчитываются пройденными. */
  function spinePool(state: SessionState, sp: SpineCtx, excludeId?: string, block?: LifeBlock): Ask[] {
    const r = spineCandidates(bank, state, sp, excludeId, block);
    for (const id of r.closed) state.covered_question_ids = addUnique(state.covered_question_ids, id);
    return r.asks;
  }

  /**
   * #894: пройденное рассказчиком во всех прошлых сессиях — только вопросы этого банка. Выбранное семьёй снова открыто:
   * вопрос `questionId` — и пропуск, и «уже рассказано»; глава со `skipped` — пропуски главы. Сбой — как без флага.
   */
  async function pastOf(storytellerId: string, target?: StartTarget): Promise<PastProgress | null> {
    if (!repo.pastProgress) return null;
    let past: PastProgress;
    try {
      past = await repo.pastProgress(storytellerId);
    } catch (e) {
      console.warn("[interview] прошлые сессии:", (e as Error).message);
      return null;
    }
    const inBank = (id: string) => Boolean(bank.get(id));
    const reopened = (id: string) => id === target?.questionId || Boolean(target?.skipped && target.block && bank.get(id)?.block === target.block);
    return {
      skipped: past.skipped.filter((id) => inBank(id) && !reopened(id)),
      covered: past.covered.filter((id) => inBank(id) && id !== target?.questionId),
      blocks: past.blocks,
    };
  }

  /** Книга оплачена (демо-заказ). Нет реализации в хранилище или сбой — не ограничиваем: лучше лишний вопрос, чем стена. */
  async function bookPaid(familyId: string): Promise<boolean> {
    if (!repo.bookPaid) return true;
    try {
      // флаг семье выключили посреди сессии (откат) — стены нет: выключенный флаг не должен останавливать запись
      if (deps.bookAssembler && !(await deps.bookAssembler(familyId))) return true;
      return await repo.bookPaid(familyId);
    } catch (e) {
      console.warn("[interview] оплата книги:", (e as Error).message);
      return true;
    }
  }

  /** Бесплатная глава записана, книга не оплачена: следующего вопроса не даём, экран ведёт на демо-оплату. */
  function paywallResult(state: SessionState, storyId: string | null): AnswerResult {
    return {
      type: "blockDone",
      block: FREE_BLOCK,
      blockTitle: bank.blockTitle(FREE_BLOCK),
      message: PAYWALL.locked,
      suggestChapter: true,
      nextQuestion: null,
      bridge: "",
      storyId,
      progress: progress(state),
      paywall: { kind: "book", message: PAYWALL.locked },
    };
  }

  /**
   * Сессия ждёт оплату? Оплатили — снимаем отметку (вопрос следующей главы уже выбран) и продолжаем; нет — true.
   * Состояние сохраняет вызывающий (или следующий шаг разговора).
   */
  async function stillLocked(state: SessionState, familyId: string): Promise<boolean> {
    if (!state.spine?.locked) return false;
    if (!(await bookPaid(familyId))) return true;
    state.spine.locked = false;
    state.spine.paid = true;
    return false;
  }

  /**
   * #492: вопрос по пробелу собранной главы — или null. Когда спрашивать, решает движок без ИИ:
   *   • подфлаг был включён на старте сессии, в сессии задано меньше GAPS_PER_SESSION таких вопросов, не после трудной темы;
   *   • обязательные пункты текущего раздела позади (впереди в нём — только желательные или ничего);
   *   • момент — граница: только что закрыли обязательный пункт, раздел (или интервью) закончился, вернулись с пробела;
   *   • пока книга не оплачена — только по бесплатной главе.
   * О чём спрашивать — gapQueue (собранные главы, без тяжёлых тем, без отказов и повторов). Сбой чтения — без вопроса.
   */
  async function pickGap(
    state: SessionState,
    sp: SpineCtx,
    o: { prev: Question; home: LifeBlock; asks: readonly Ask[]; leftGap: boolean; pause: boolean; storytellerId: string },
  ): Promise<GapAsk | null> {
    const s = sp.spine;
    if (!s.gap_on || o.pause || !repo.gapSource || (s.gap_count ?? 0) >= GAPS_PER_SESSION) return null;
    const first = o.asks[0];
    if (first && first.level === "must" && first.question.block === o.home) return null;
    const boundary = !first || first.question.block !== o.home;
    const prevMust = primaryItem(o.prev.id, sp.packs)?.level === "must";
    if (!o.leftGap && !prevMust && !boundary) return null;
    try {
      const source = await repo.gapSource(o.storytellerId);
      if (source.chapters.length === 0) return null;
      const freeOnly = Boolean(s.paywall && !s.paid && repo.bookPaid);
      return (
        gapQueue({ source, state, ctx: sp, find: byItemQuestion, inSession: (id) => Boolean(bank.get(id)) }).find(
          (g) => !freeOnly || g.item.block === FREE_BLOCK,
        ) ?? null
      );
    } catch (e) {
      console.warn("[interview] пробелы глав:", (e as Error).message);
      return null;
    }
  }

  function progress(state: SessionState): Progress {
    const all = bank.all();
    const blocks = new Set(all.map((q) => q.block));
    const doneBlocks = coveredBlocks(bank, state);
    const current = state.current_question_id ? lookup(state.current_question_id) : undefined;
    let block: Progress["block"] = null;
    if (current && !state.finished) {
      const inBlock = bank.inBlock(current.block);
      const closed = inBlock.filter((q) => q.id !== current.id && isClosed(state, q.id)).length;
      block = { id: current.block, position: Math.min(closed + 1, inBlock.length), total: inBlock.length };
    }
    return {
      blocksDone: doneBlocks.length,
      blocksTotal: blocks.size,
      questionsDone: all.filter((q) => isClosed(state, q.id)).length,
      questionsTotal: all.length,
      doneBlocks,
      block,
      followups: { asked: state.followups_asked ?? 0, max: MAX_FOLLOWUPS },
    };
  }

  /** `pre` — сессия, уже прочитанная createInterview (#233), чтобы не читать её второй раз. */
  async function load(sessionId: string, token?: string, pre?: Session | null) {
    const session = pre !== undefined ? pre : await repo.getSession(sessionId);
    if (!session) throw new InterviewError("not_found", "Сессия не найдена");
    if (token !== undefined && !(await repo.checkFamilyToken(session.family_id, token))) {
      throw new InterviewError("forbidden", "Ссылка семьи не подходит к этой сессии");
    }
    const state = structuredClone(session.state ?? {}) as SessionState;
    if (state.finished || session.ended_at) throw new InterviewError("finished", "Интервью уже завершено");
    const question = state.current_question_id ? lookup(state.current_question_id) : undefined;
    if (!question) throw new InterviewError("not_found", "Текущий вопрос не найден в банке");
    return { session, state, question };
  }

  /**
   * Всё, что сказал рассказчик по вопросу: основной ответ + ответы на уточнения. Тексты самих
   * уточнений не добавляем — иначе модель засчитает «где/когда» из нашего же вопроса.
   */
  function combinedAnswer(story: Story | null, fallback: string): string {
    if (!story) return fallback;
    const parts = [story.transcript ?? ""];
    for (const f of story.followups ?? []) parts.push(f.answer);
    return parts.filter((p) => p.trim()).join("\n\n") || fallback;
  }

  /** Прошлые ответы рассказчика (все сессии семьи, если хранилище умеет; иначе последние в сессии). */
  async function knownAnswers(storytellerId: string, state: SessionState): Promise<string[]> {
    // #677 B4 (флаг multi_topic): дайджест истории (начало ответа + cue всех touched + известное из слотов) вместо обрезки
    const sp = spineOf(state);
    if (multiOn(sp) && repo.earlierStories) {
      try {
        const facts = knownFacts(sp.packs, sp.spine);
        const digests = (await repo.earlierStories(storytellerId)).map((r) => storyDigest(r.answer, r.touched, facts)).filter(Boolean);
        if (digests.length > 0) return digests.slice(-KNOWN_ANSWERS);
      } catch (e) {
        console.warn("[interview] дайджест рассказов:", (e as Error).message);
      }
    }
    let list: string[] = [];
    if (repo.earlierAnswers) {
      try {
        list = await repo.earlierAnswers(storytellerId);
      } catch {
        list = [];
      }
    }
    if (list.length === 0) list = state.recent_answers ?? [];
    return list
      .map((a) => a.trim().slice(0, KNOWN_ANSWER_CHARS))
      .filter(Boolean)
      .slice(-KNOWN_ANSWERS);
  }

  /**
   * #893 (флаг record_loop): формулировка модели вплела факт — место, имя, год, число, — которого рассказчик об этом не
   * говорил (lib/interview/fact-check.ts), — её не берём: прозвучит вопрос банка (у углубления — вопрос о недостающем).
   * Счётчик — spine.fact_rejected, в лог — псевдоним семьи и id вопроса, без текста. Без флага — текст модели как есть.
   */
  async function factChecked(
    ask: Ask,
    modelText: string | null,
    sp: SpineCtx,
    o: { storyteller: string; storytellerId: string; familyId?: string; state: SessionState; said: readonly string[]; earlier?: readonly string[]; banks: readonly string[] },
  ): Promise<string | null> {
    if (!modelText || !sp.spine.record_loop) return modelText;
    const earlier = o.earlier ?? (await knownAnswers(o.storytellerId, o.state));
    const said = [...o.said, ...earlier, ...(ask.recall?.cue ? [ask.recall.cue] : []), ...(ask.note ? [ask.note] : [])];
    const known = [
      o.storyteller,
      ask.question.ru,
      ...o.banks,
      ...knownFacts(sp.packs, sp.spine),
      ...(ask.item ? itemKnown(ask.item, sp.spine).known : []),
      ...(sp.spine.birth_year ? [String(sp.spine.birth_year)] : []),
    ];
    if (!inventsFacts(ask, modelText, { said, known })) return modelText;
    sp.spine.fact_rejected = (sp.spine.fact_rejected ?? 0) + 1;
    console.info(`[interview] #893 проверка фактов: формулировка модели отклонена — семья ${familyAlias(o.familyId)}, вопрос ${ask.question.id}, за сессию ${sp.spine.fact_rejected}`);
    return null;
  }

  async function knownInput(storytellerId: string, state: SessionState): Promise<{ knownAnswers?: string[] }> {
    const known = await knownAnswers(storytellerId, state);
    return known.length > 0 ? { knownAnswers: known } : {};
  }

  /** #105: включён ли режим «меньше вызовов» семье. Ошибка — нет (как до #105). */
  async function fewerCalls(familyId: string): Promise<boolean> {
    if (!deps.fewerCalls) return false;
    try {
      return await deps.fewerCalls(familyId);
    } catch {
      return false;
    }
  }

  /** #140: первое отложенное конвейером уточнение, которое в этой сессии ещё не задавали. Ошибка / нет колонки — null. */
  async function pickDeferred(storytellerId: string, state: SessionState): Promise<{ ask: DeferredAsk; question: Question } | null> {
    if (!repo.deferredFollowups) return null;
    try {
      const asked = state.deferred_asked ?? [];
      for (const ask of await repo.deferredFollowups(storytellerId)) {
        const question = bank.get(ask.questionId);
        if (question && !asked.includes(ask.storyId)) return { ask, question };
      }
    } catch (e) {
      console.warn("[interview] отложенные уточнения:", (e as Error).message);
    }
    return null;
  }

  /** #140: сделать отложенное уточнение текущим: ответ на него допишется в followups своего рассказа (answeringFollowup). */
  function askDeferred(state: SessionState, d: { ask: DeferredAsk; question: Question }): QuestionView {
    state.current_question_id = d.question.id;
    state.current_story_id = d.ask.storyId;
    state.pending_followup = d.ask.text;
    state.followups_asked = 1;
    state.asked_followups = pushAsked(state, d.ask.text);
    state.answered_question_ids = addUnique(state.answered_question_ids, d.question.id);
    state.deferred_asked = addUnique(state.deferred_asked, d.ask.storyId);
    // Экран показывает и озвучивает question.ru — подставляем текст уточнения; вопрос целиком — в мосте.
    // #553: по костяку корейская строка вопроса банка под уточнением не к месту — её заменит перевод самого уточнения
    return { ...view(d.question, null, Boolean(state.spine)), ru: d.ask.text, ...detailLine(state, d.question) };
  }

  /** Переход к следующему вопросу (или blockDone / finished). Сбрасывает счётчики текущего вопроса. */
  async function advance(
    sessionId: string,
    state: SessionState,
    prev: Question,
    opts: {
      storyteller: string;
      storytellerId: string;
      bridge?: string;
      pause?: boolean;
      storyId: string | null;
      wasBlockDone: boolean;
      /** #204: семья — в ai_usage.family_id (расход next_question на книгу, #105 п. 6) */
      familyId?: string;
      /** #105 п. 1: следующий вопрос уже выбран вызовом полноты — next_question не нужен (если кандидаты те же) */
      prePick?: PrePick;
      /** #851 п. 2 (чат V): сказанное по истории целиком и её разметка — цитата углубления по слотам (reconcileSlots) */
      texts?: readonly string[];
      touched?: readonly StoryTouched[];
    },
  ): Promise<AnswerResult> {
    // #140: уходим с отложенного уточнения (ответили, пропустили, «позже») — больше его не задаём.
    const leaving = state.current_story_id;
    if (leaving && (state.deferred_asked ?? []).includes(leaving)) {
      try {
        await repo.updateStory(leaving, { deferred_followup: null });
      } catch (e) {
        console.warn("[interview] снять отложенное уточнение:", (e as Error).message);
      }
    }
    // #711: разметка touch, не успевшая к проверке полноты (этого или прошлого ответа), — если уже есть, применяем до
    // выбора следующего вопроса; нет — не ждём
    if (state.spine?.touch_wait) await applyLateTouch(state, { endOfTurn: true });
    state.followups_asked = 0;
    state.current_story_id = null;
    state.pending_followup = null;
    delete state.followup_at;
    // #492: уходим с вопроса по пробелу. К нему не возвращаемся, что бы ни ответили («позже», слёзы, мимо темы —
    // вопрос закрыт), а разговор продолжается в разделе, из которого к нему ушли.
    const leftGap = state.spine?.gap ?? null;
    // #677 B3: уходим с экскурсии (ответили, пропустили, отказ, слёзы) — следующий вопрос из домашней главы
    const leftExcursion = state.spine?.excursion ?? null;
    if (state.spine) {
      state.spine.asking = null;
      state.spine.checking = null;
      state.spine.gap = null;
      if (leftExcursion) state.spine.excursion = null;
    }
    if (leftGap) {
      state.later_question_ids = removeValue(state.later_question_ids, prev.id);
      if (!isClosed(state, prev.id)) state.skipped_question_ids = addUnique(state.skipped_question_ids, prev.id);
    }
    const home = leftGap?.from ?? leftExcursion?.home ?? prev.block;
    // #149: устоявшуюся главу (старше 30 мин / правка семьи) не пересобираем — ответ уже в её followups
    const storyId = await releasable(opts.storyId);
    state.emotional_pause = Boolean(opts.pause);
    state.covered_blocks = coveredBlocks(bank, state);
    const blockJustDone = !opts.wasBlockDone && isBlockDone(bank, state, prev.block);

    // #99: только вопросы текущего раздела; раздел закрыт — следующий по порядку фаз.
    // #446: по костяку — сначала пустые must главы, потом nice; пункты «не для этой семьи» не задаём.
    const sp = spineOf(state);
    // #892 (флаг touch_name_guard): имя бабушек и дедушек (мамы, папы, супруга), прозвучавшее в словах рассказчика, —
    // в слот до выбора вопроса: разметка могла опоздать, а «уже отвечено» без имени в слоте keepUnnamed не пропустит
    if (sp?.spine.name_guard) namesFromWords(sp.spine, [...(state.recent_answers ?? []), ...(opts.texts ?? [])]);
    let asks: Ask[] = sp ? spinePool(state, sp, prev.id, home) : [];
    let candidates = sp ? asks.map((a) => a.question) : candidateQuestions(bank, state, prev.id, prev.block);
    // Остался только отложенный «позже» текущий вопрос — предлагаем его снова (кроме трудной темы).
    if (candidates.length === 0 && !opts.pause && !isClosed(state, prev.id)) {
      candidates = [prev];
      if (sp) asks = [askOf(prev, state, sp)];
    }
    // #492: обязательные пункты раздела позади и у собранной главы есть пробел — следующим идёт вопрос о нём.
    // empty — вопрос банка этого пункта единственным кандидатом (формулирует модель, как всегда); name / year — без ИИ.
    // #677 B3: сразу после экскурсии — возврат в домашнюю главу, вопрос по пробелу другой главы не вклиниваем
    const gap = sp && !leftExcursion ? await pickGap(state, sp, { prev, home, asks, leftGap: Boolean(leftGap), pause: Boolean(opts.pause), storytellerId: opts.storytellerId }) : null;
    const gapTitle = gap ? bank.blockTitle(gap.item.block).ru : "";
    if (gap && sp && gap.kind === "empty") {
      const base = askOf(gap.question, state, sp);
      asks = [{ ...base, note: [gapNote(gapTitle), base.note].filter(Boolean).join("; ") }];
      candidates = [gap.question];
    }
    const gapDetail = gap && gap.kind !== "empty" ? gap : null;
    let next: Question | null = null;
    let modelBridge = "";
    let modelText: string | null = null;
    // #893: что модель видела во входе как «известные ответы» — для проверки фактов её формулировки
    let knownSaid: string[] | undefined;
    if (gapDetail) {
      next = gapDetail.question;
    } else if (candidates.length > 0) {
      next = candidates[0]!;
      try {
        const pre = opts.prePick && opts.prePick.ids.join("|") === candidates.map((q) => q.id).join("|") ? opts.prePick.pick : null;
        const pick =
          pre ??
          (await ai.run("next_question", {
            storytellerName: opts.storyteller,
            coveredBlocks: state.covered_blocks,
            recentAnswers: state.recent_answers ?? [],
            candidateQuestions: candidates.map((q) => ({ id: q.id, block: q.block, text: q.ru })),
            sameBlock: true,
            ...(await knownInput(opts.storytellerId, state).then((k) => ((knownSaid = k.knownAnswers ?? []), k))),
            ...(sp ? { spine: nextSpineInput(asks, sp, candidates[0]!.block) } : {}),
          }, opts.familyId ? { familyId: opts.familyId } : undefined));
        // #99 п. 2: уже отвеченное в прошлых рассказах не спрашиваем (не больше 2 за раз — страховка от ошибки модели).
        // #492: у вопроса по пробелу «уже отвечено» не слушаем — в собранной главе об этом ничего нет.
        // #851 п. 1 (чат V, флаг touch_name_guard): мама, папа, бабушки и дедушки, супруг без настоящего имени в слоте
        // «уже отвеченными» не бывают — прозвучат углублением с вопросом имени
        const answeredBefore = (gap ? [] : sp ? keepUnnamed(pick.alreadyAnswered ?? [], sp) : (pick.alreadyAnswered ?? []))
          .filter((id) => candidates.some((q) => q.id === id) && id !== prev.id)
          .slice(0, 2);
        // #735 п. 1 (флаг multi_topic): «уже рассказано» от модели не закрывает раздел целиком — в разделе без своих
        // ответов последний кандидат остаётся вопросом
        if (sp && multiOn(sp) && answeredBefore.length === candidates.length && answeredIn(state, candidates[0]!.block) === 0 && candidates[0]!.block !== prev.block) answeredBefore.pop();
        for (const id of answeredBefore) state.covered_question_ids = addUnique(state.covered_question_ids, id);
        const rest = candidates.filter((q) => !answeredBefore.includes(q.id));
        const chosen = rest.find((q) => q.id === pick.questionId);
        if (chosen) {
          next = chosen;
          modelBridge = cleanBridge(pick.bridge);
          modelText = pick.text ?? null;
        } else if (rest.length > 0) {
          next = rest[0]!; // id не из кандидатов — модель ошиблась, берём первый
        } else {
          // Весь остаток раздела уже рассказан — следующий раздел по порядку, без второго вызова ИИ.
          if (sp) asks = spinePool(state, sp, prev.id, home);
          const after = sp ? asks.map((a) => a.question) : candidateQuestions(bank, state, prev.id, prev.block);
          next = after[0] ?? null;
        }
      } catch (e) {
        if (!(e instanceof AiUnavailableError)) throw e; // ИИ недоступен — просто идём по порядку банка
      }
    }
    // #446: текст вопроса — формулировка модели (если она годится), иначе вопрос банка с бережной фразой пункта.
    // Вопрос, который текстом банка задавать нельзя («детей нет»), без формулировки модели пропускаем.
    let nextText: string | null = null;
    if (sp && next && !gapDetail) {
      const texts = [...(state.recent_answers ?? []), ...(opts.texts ?? [])];
      for (let guard = 0; next && guard < 12; guard++) {
        // #851 п. 1–2 (чат V, флаг touch_name_guard): о пункте известно по слотам — вопрос банка «как в первый раз» не
        // звучит: недостающее (первым — имя) — углублением «Вы рассказывали: «…»», недостающего нет — пропуск
        const bySlots = gap && next.id === gap.question.id ? null : reconcileSlots(state, sp, next, { find: byItemQuestion, texts, touched: opts.touched ?? [], storyId: opts.storyId, home: prev.block });
        if (bySlots === "skip") {
          modelText = null;
          asks = spinePool(state, sp, prev.id, home);
          next = asks[0]?.question ?? null;
          continue;
        }
        // углубление собрано только что — формулировка модели писалась без него: вопрос о недостающем без ИИ
        if (bySlots === "deepen" && !asks.find((a) => a.question.id === next!.id)?.recall) modelText = null;
        const ask: Ask = bySlots === "deepen" ? askOf(next, state, sp) : (asks.find((a) => a.question.id === next!.id) ?? askOf(next, state, sp));
        modelText = await factChecked(ask, modelText, sp, {
          storyteller: opts.storyteller,
          storytellerId: opts.storytellerId,
          ...(opts.familyId ? { familyId: opts.familyId } : {}),
          state,
          said: texts,
          ...(knownSaid ? { earlier: knownSaid } : {}),
          banks: candidates.map((q) => q.ru),
        });
        nextText = questionText(ask, modelText);
        // #851: углубление уже спросило имя — правило имён после ответа его второй раз не спрашивает
        if (nextText !== null && ask.item && ask.recall && "nameAsk" in ask.recall && ask.recall.nameAsk) sp.spine.name_asked = addUnique(sp.spine.name_asked, ask.item.id);
        if (nextText !== null) break;
        modelText = null;
        state.covered_question_ids = addUnique(state.covered_question_ids, next.id);
        asks = spinePool(state, sp, prev.id, home);
        next = asks[0]?.question ?? null;
      }
    }
    state.covered_blocks = coveredBlocks(bank, state);
    // #99 п. 4: при смене раздела — мост-переход движка; похвала прошлой теме — только внутри раздела.
    let bridge = opts.bridge ?? modelBridge;
    // #492: после вопроса по пробелу возвращаемся в раздел, который уже начат, — «Продолжим…», а не «Теперь давайте…»
    if (next && next.block !== prev.block) bridge = [opts.bridge, leftGap && next.block === home ? blockResume(next.block) : blockTransition(next.block)].filter(Boolean).join(" ");
    // #677 B3: после экскурсии — «Спасибо! Продолжим разговор о …» (глава ещё не кончилась) или обычный переход
    if (next && leftExcursion) bridge = [opts.bridge, next.block === home ? blockResume(home) : blockTransition(next.block)].filter(Boolean).join(" ");

    // #140: конец раздела (или всего интервью) — сначала уточнения, отложенные после поздней расшифровки (#107).
    // После трудной темы не давим.
    let nextView: QuestionView | null = next ? view(next, nextText, Boolean(sp)) : null;
    let deferred = false;
    if ((!next || next.block !== prev.block) && !opts.pause) {
      const d = await pickDeferred(opts.storytellerId, state);
      if (d) {
        nextView = askDeferred(state, d);
        next = d.question;
        deferred = true;
        nextText = null;
        bridge = [opts.bridge, PHRASES.backTo(d.question.ru)].filter(Boolean).join(" ");
      }
    }

    // #492: вопрос по пробелу действительно звучит (его не вытеснило отложенное уточнение) — запоминаем: второй раз о
    // том же не спросим, в лимит сессии засчитан, после ответа вернёмся в раздел `home`.
    if (sp && gap && next && nextView && !deferred && next.id === gap.question.id) {
      sp.spine.asked = addUnique(sp.spine.asked, gap.key);
      sp.spine.gap_count = (sp.spine.gap_count ?? 0) + 1;
      sp.spine.gap = { key: gap.key, from: home };
      // второй вопрос подряд о той же главе — короткая фраза вместо «Давайте ненадолго вернёмся…»
      const again = Boolean(leftGap) && gap.item.block === prev.block;
      if (gapDetail) {
        // Уточнение к уже записанному рассказу (как отложенное, #140): ответ допишется в его followups. Других уточнений
        // по нему не задаём — счётчик сразу на пределе.
        state.current_story_id = gapDetail.storyId!;
        state.pending_followup = gapDetail.text!;
        state.followups_asked = MAX_FOLLOWUPS;
        state.asked_followups = pushAsked(state, gapDetail.text!);
        state.answered_question_ids = addUnique(state.answered_question_ids, gapDetail.question.id);
        if (gapDetail.kind === "name") {
          sp.spine.asking = gapDetail.item.id;
          sp.spine.name_asked = addUnique(sp.spine.name_asked, gapDetail.item.id);
        }
        nextText = null;
        nextView = { ...view(gapDetail.question, null, true), ru: gapDetail.text!, ...detailLine(state, gapDetail.question), gap: gapDetail.kind };
        bridge = [opts.bridge, again ? GAP_PHRASES.more : GAP_PHRASES.detail(gapTitle)].filter(Boolean).join(" ");
      } else {
        nextView = { ...nextView, gap: "empty" };
        bridge = [opts.bridge, again ? GAP_PHRASES.more : GAP_PHRASES.back(gapTitle)].filter(Boolean).join(" ");
      }
    }

    // #446 (решение Данила 01.12): бесплатно — глава «Корни». Следующий вопрос уже из другой главы, а книга не оплачена —
    // интервью ждёт: вопрос запоминаем (после оплаты продолжим с него), экран ведёт на демо-оплату. Только семья.
    let offer: BookOffer | undefined;
    if (sp && next && nextView && !deferred && sp.spine.paywall && !sp.spine.paid && opts.familyId && repo.bookPaid) {
      const beyondFree = next.block !== FREE_BLOCK;
      const mustDone = beyondFree || freeMustDone(bank, state, sp.packs);
      if (beyondFree || (mustDone && !sp.spine.offer_shown)) {
        if (await bookPaid(opts.familyId)) sp.spine.paid = true;
      }
      if (!sp.spine.paid && (beyondFree || (mustDone && !sp.spine.offer_shown))) {
        if (beyondFree) {
          state.current_question_id = next.id;
          sp.spine.locked = true;
          sp.spine.offer_shown = true;
          sp.spine.question_text = nextText;
          state.covered_blocks = coveredBlocks(bank, state);
          await repo.saveState(sessionId, state);
          return paywallResult(state, storyId);
        }
        // must-пункты «Корней» позади — один раз предложить книгу; желательные вопросы «Корней» остаются бесплатными
        sp.spine.offer_shown = true;
        offer = { kind: "book", message: PAYWALL.offer };
      }
    }
    if (sp) sp.spine.question_text = nextText;
    // #677 B7: вопрос звучит углублением — ключ в spine.asked: вопрос-пробел (#492) о том же пункте не задаём
    if (multiOn(sp) && next && !deferred && !(gap && next.id === gap.question.id) && sp.spine.deepen?.[baseQuestionId(next.id)]) {
      const item = primaryItem(next.id, sp.packs);
      if (item) sp.spine.asked = addUnique(sp.spine.asked, `${item.id}:deepen`);
    }

    if (!next || !nextView) {
      state.finished = true;
      delete state.current_question_id;
      await repo.saveState(sessionId, state, true);
      return { type: "finished", message: PHRASES.finished, storyId, progress: progress(state) };
    }

    state.current_question_id = next.id;
    state.covered_blocks = coveredBlocks(bank, state);
    await repo.saveState(sessionId, state);
    if (blockJustDone) {
      const title = bank.blockTitle(prev.block);
      return {
        type: "blockDone",
        block: prev.block,
        blockTitle: title,
        message: PHRASES.blockDone(title.ru),
        suggestChapter: true,
        nextQuestion: nextView,
        bridge,
        storyId,
        progress: progress(state),
        ...(offer ? { offer } : {}),
      };
    }
    return { type: "nextQuestion", question: nextView, bridge, pause: Boolean(opts.pause), storyId, progress: progress(state), ...(offer ? { offer } : {}) };
  }

  const spineAnketa = (sp: SpineCtx): Anketa => anketaOf({ birthYear: sp.spine.birth_year ?? null, birthPlace: sp.spine.birth_place ?? null });

  /** QA-аудит 04.12, п. 1.3: анкета рассказчика — по костяку из его состояния, без костяка — из карточки (ошибка — пусто). */
  async function anketaFor(sp: SpineCtx | null, storytellerId: string): Promise<Anketa> {
    if (sp) return spineAnketa(sp);
    if (!repo.storytellerCard) return EMPTY_ANKETA;
    try {
      return anketaOf(await repo.storytellerCard(storytellerId));
    } catch (e) {
      console.warn("[interview] анкета:", (e as Error).message);
      return EMPTY_ANKETA;
    }
  }

  /** #446: вход проверки полноты по костяку — открытые слоты главы, известные факты, как уточнять. */
  function slotsInput(sp: SpineCtx, question: Question, ask: Ask | null) {
    // QA-аудит 04.12, п. 1.3: анкета (год и место рождения) — известное: строкой в known, её слоты R1 не открыты
    const anketa = spineAnketa(sp);
    const known = [...anketaLines(anketa), ...knownFacts(sp.packs, sp.spine, question.block)].slice(0, 40);
    const note = followupNote(ask, question.id, sp.spine);
    return {
      ...(sp.spine.gender ? { gender: sp.spine.gender } : {}),
      slots: withoutAnketaSlots(openSlots(sp.packs, question.block, sp.spine), anketa),
      ...(known.length ? { known } : {}),
      ...(note ? { note } : {}),
    };
  }

  /**
   * #446: имя и домашнее обращение близкого (мама, папа, супруг) без ИИ — запасной путь, когда модель не вернула слоты.
   * `nameAnswer` — последний ответ был на наш вопрос «…а как её звали?»: берём из него первое имя.
   */
  function fillPersonSlots(sp: SpineCtx, ask: Ask | null, answer: string, latest: string, nameAnswer: boolean) {
    const item = ask?.item;
    if (!item || !isPersonItem(item.id)) return;
    const slots = { ...(sp.spine.slots ?? {}) };
    const home = slotId(item.id, "home_name");
    const nameSlot = slotId(item.id, "name");
    if (!slots[home] && item.slots.some((x) => x.key === "home_name")) {
      const word = detectHomeWord(answer, item.id === "R3" ? "mother" : item.id === "R4" ? "father" : undefined);
      if (word) slots[home] = { value: word, sure: true };
    }
    if (!slots[nameSlot]) {
      const found = nameAnswer ? detectName(latest, true) : detectName(answer, false);
      if (found) slots[nameSlot] = { value: found, sure: true };
    }
    sp.spine.slots = slots;
    if (nameAnswer) sp.spine.asking = null;
  }

  const isPersonItem = (id: string | undefined) => id === "R3" || id === "R4" || id === "L1";

  /** #432: это имя / место уже переспрашивали в сессии — второй раз не спрашиваем (без давления). */
  const unsureAsked = (spine: SpineState, guess: string) => (spine.unsure_asked ?? []).includes(confirmKey(guess));

  /** #432: переспрос модели годится — «как записано» есть в ответе, догадка другая, это одно-два слова, а не обычное слово. */
  function unsureOk(u: { heard: string; guess: string }, answer: string): boolean {
    const heard = u.heard.trim();
    const guess = u.guess.trim();
    if (!heard || !guess || heard.toLowerCase() === guess.toLowerCase() || !answer.includes(heard)) return false;
    if (heard.split(/\s+/).length > 3 || guess.split(/\s+/).length > 3 || !/^[\p{L}\s’'-]+$/u.test(guess)) return false;
    // слова с казахскими буквами записаны так намеренно (расшифровка #300 / #418) — их не переспрашиваем
    if (!/^[А-Яа-яЁё\s-]+$/.test(heard)) return false;
    return !isCommonWord(heard) && !isCommonWord(guess);
  }

  /** #446: имена, подтверждённые семьёй в словаре, — их не переспрашиваем. Ошибка — пусто. */
  async function confirmedNames(storytellerId: string): Promise<string[]> {
    if (!repo.confirmedNames) return [];
    try {
      return await repo.confirmedNames(storytellerId);
    } catch (e) {
      console.warn("[interview] подтверждённые имена:", (e as Error).message);
      return [];
    }
  }

  /** Проверка полноты и решение: уточнение / уход в другую тему / ответ принят. */
  async function checkCompleteness(
    sessionId: string,
    state: SessionState,
    question: Question,
    main: Story,
    answer: string,
    ctx: {
      name: string;
      storytellerId: string;
      wasBlockDone: boolean;
      answeringFollowup: boolean;
      /** #446: последний ответ отдельно (без прошлых частей рассказа) и был ли он ответом на наш вопрос об имени */
      latest?: string;
      nameAnswer?: boolean;
      /** #677: запись последнего ответа (голос уточнения), если это не сама история — для stories.touched */
      latestId?: string;
    },
  ): Promise<AnswerResult> {
    const { name, storytellerId, wasBlockDone, answeringFollowup } = ctx;
    let res: AiOutput<"completeness">;
    // #446: интервью по костяку — слоты главы, известные факты, «как уточнять» (prompts/completeness.v2.md)
    const sp = spineOf(state);
    const ask = sp ? askOf(question, state, sp) : null;
    // #677 (флаг multi_topic): ответ размечается по всем главам — spineAll во входе, touched в ответе
    const multi = multiOn(sp);
    // Прошлые ответы (без текущего) — чтобы уточнение не спрашивало уже рассказанное.
    // #446 / #419: по костяку — рассказы всех глав (город и дом из «Корней», место работы), а не только последние в сессии.
    let earlier = (state.recent_answers ?? []).slice(0, -1).map((a) => a.slice(0, KNOWN_ANSWER_CHARS));
    if (sp) {
      const own = (main.transcript ?? "").trim().slice(0, 60);
      const all = (await knownAnswers(storytellerId, state)).filter((a) => !own || !a.startsWith(own));
      if (all.length > 0) earlier = all;
    }
    // QA-аудит 04.12, п. 1.3: год и место рождения из анкеты известны — без костяка строкой «Анкета: …» в earlierAnswers
    // (по костяку — в spine.known, см. slotsInput)
    const anketa = await anketaFor(sp, storytellerId);
    const anketaLine = sp ? null : anketaNote(anketa);
    if (anketaLine) earlier = [anketaLine, ...earlier].slice(0, 30);
    // #677: разметку touched знает промпт completeness.nextv2.md — с флагом multi_topic полнота и следующий вопрос всегда
    // одним вызовом (как у #105)
    const fewer = (await fewerCalls(main.family_id)) || multi;
    const asked = state.followups_asked ?? 0;
    let prePick: PrePick | undefined;
    // #711: вызов шага touch этого ответа и время проверки полноты (для замера) — задаются ниже, перед вызовом ИИ
    let touchRun: TouchRun | null = null;
    let checkMs = 0;
    // #105 п. 2: короткий первый ответ всё равно получит уточнение (decideAfterCompleteness, SHORT_ANSWER_WORDS) —
    // берём его из шаблона по минимуму вопроса без вызова ИИ. #446: по костяку шаблон вслепую не берём — он спрашивал
    // уже названное место (#419); полноту смотрит модель со слотами и известными фактами.
    if (!sp && fewer && !answeringFollowup && asked === 0 && asked < MAX_FOLLOWUPS && !state.emotional_pause && wordCount(answer) < SHORT_ANSWER_WORDS) {
      res = { covered: [], missing: [...question.minimum], followup: null, done: false, offTopicBlock: null };
      return decide(res);
    }
    // #105 п. 1: следующий вопрос — тем же вызовом: кандидаты те, что будут у advance(), если ответ примут.
    let next: AiInput<"completeness">["next"];
    if (fewer) {
      const accepted: SessionState = {
        ...state,
        answered_question_ids: addUnique(state.answered_question_ids, question.id),
        later_question_ids: removeValue(state.later_question_ids, question.id),
      };
      const covered = coveredBlocks(bank, accepted);
      const nextAsks = sp ? spineCandidates(bank, { ...accepted, covered_blocks: covered }, sp, question.id, question.block).asks : [];
      const candidates = sp ? nextAsks.map((a) => a.question) : candidateQuestions(bank, { ...accepted, covered_blocks: covered }, question.id, question.block);
      if (candidates.length > 0) {
        next = {
          storytellerName: name,
          coveredBlocks: covered,
          recentAnswers: state.recent_answers ?? [],
          candidateQuestions: candidates.map((q) => ({ id: q.id, block: q.block, text: q.ru })),
          ...(await knownInput(storytellerId, accepted)),
          ...(sp ? { spine: nextSpineInput(nextAsks, sp, candidates[0]!.block) } : {}),
        };
        prePick = { ids: candidates.map((q) => q.id), pick: { questionId: "", bridge: "" } };
      }
    }
    // #711: разметка длинного ответа — своим шагом, параллельно с проверкой полноты (её ответа не задерживает)
    touchRun = multi ? startTouch(state, sp, question, main, ctx.latest ?? answer) : null;
    const checkStarted = performance.now();
    try {
      res = await ai.run(
        "completeness",
        {
          ...(next ? { next } : {}),
          questionText: question.ru,
          block: question.block,
          minimum: question.minimum,
          answer: answer,
          followupsAsked: state.followups_asked ?? 0,
          maxFollowups: MAX_FOLLOWUPS,
          ...((state.asked_followups ?? []).length > 0 ? { askedFollowups: state.asked_followups } : {}),
          ...(earlier.length > 0 ? { earlierAnswers: earlier } : {}),
          ...(sp ? { spine: slotsInput(sp, question, ask) } : {}),
          ...(multi ? { spineAll: spineAllInput(byItemQuestion, state, sp, question) } : {}),
        },
        { storyId: main.id, familyId: main.family_id },
      );
    } catch (e) {
      if (!(e instanceof AiUnavailableError)) throw e;
      // ИИ недоступен — принимаем ответ как есть, разговор не останавливаем.
      // #99 п. 5: короткий ответ всё равно получает одно уточнение — запасное, без ИИ.
      res = { covered: [], missing: [], followup: null, done: true, offTopicBlock: null };
    }
    // модель выбрала следующий вопрос — advance() возьмёт его без next_question; не выбрала — вызовет как раньше
    prePick = prePick && res.next ? { ids: prePick.ids, pick: res.next } : undefined;
    checkMs = Math.round(performance.now() - checkStarted);
    return decide(res);

    async function decide(res: AiOutput<"completeness">): Promise<AnswerResult> {
      // #677 B5 (флаг multi_topic): «ушёл в другую тему», но на вопрос хоть что-то ответил — это ответ: другая тема уйдёт
      // в свою главу кусками (touched → fragments), а не всей историей
      if (multi && res.offTopicBlock && res.covered.length > 0) res = { ...res, offTopicBlock: null };
      // QA-аудит 04.12, п. 1.3 (после B5: «ответили ли на вопрос» решает сам ответ, а не анкета): пункты минимума, которые знает анкета (год и место рождения), закрыты — запасное
      // уточнение «А примерно в каком году это было?» о них не звучит
      const byAnketa = anketaCovered(question, anketa).filter((m) => !res.covered.includes(m));
      if (byAnketa.length) res = { ...res, covered: [...res.covered, ...byAnketa], missing: res.missing.filter((m) => !byAnketa.includes(m)) };
      let decision = decideAfterCompleteness(res, { question, state, answeringFollowup, bank, answer });
      // QA-аудит 04.12, п. 1.3: модель всё же спросила год или место рождения из анкеты — другое уточнение по пробелу или ничего
      if (decision.kind === "followup" && asksAnketa(decision.text, anketa, question.id)) {
        const already = state.asked_followups ?? [];
        const alt = fallbackFollowups(question, res.covered).find((t) => !asksAnketa(t, anketa, question.id) && !isRepeatFollowup(t, already));
        decision = alt && wordCount(answer) < SHORT_ANSWER_WORDS ? { kind: "followup", text: alt } : { kind: "accept" };
      }
      // #677 B1: разметка по всем главам — full больше не спрашиваем, partial углубим в своей главе; в stories.touched
      let storyTouched = main.touched ?? [];
      if (multi) {
        // #711: сначала опоздавшая разметка прошлого ответа, потом — этого (touch, если успел; иначе проверки полноты)
        await applyLateTouch(state, { main });
        const marks = await marksNow(state, sp, touchRun, res.touched, { storyId: main.id, questionId: question.id, ...(ctx.latestId ? { latestId: ctx.latestId } : {}), checkMs });
        storyTouched = await markTouched(state, sp, question, main, marks, { answer, latest: ctx.latest ?? answer, latestId: ctx.latestId });
      }

      if (sp) {
        // Слоты: из ответа модели, а имя близкого — ещё и запасным путём без ИИ (модель недоступна или промолчала).
        applySlots(sp.spine, res.slots, sp.packs, answer);
        fillPersonSlots(sp, ask, answer, ctx.latest ?? answer, Boolean(ctx.nameAnswer));
        const canAsk = (state.followups_asked ?? 0) < MAX_FOLLOWUPS && !state.emotional_pause;

        if (decision.kind !== "offtopic") {
          // #432: модель считает имя или место записанным с ошибкой («из-под Томбора») — один переспрос на историю
          const unsure = res.unsure;
          if (unsure && !state.emotional_pause && !(state.name_checked ?? []).includes(main.id) && unsureOk(unsure, answer) && !unsureAsked(sp.spine, unsure.guess)) {
            state.name_check = { storyId: main.id, heard: unsure.heard, guess: unsure.guess };
            state.name_checked = addUnique(state.name_checked, main.id);
            sp.spine.unsure_asked = addUnique(sp.spine.unsure_asked, confirmKey(unsure.guess));
            return askNow(confirmText(answer, unsure), { counts: false });
          }
          // Правило имён: только «апа / көке» или ничего — один явный вопрос; неуверенное — один переспрос
          const step = noFollowups(question.id, sp.spine) ? null : nameStep(ask?.item ?? null, sp.spine, await confirmedNames(storytellerId));
          if (step && step.kind === "confirm" && step.value && !state.emotional_pause) {
            sp.spine.name_confirmed = addUnique(sp.spine.name_confirmed, step.item);
            sp.spine.checking = step.slot;
            state.name_check = { storyId: main.id, heard: step.value, guess: step.value };
            return askNow(step.text, { counts: false });
          }
          if (step && step.kind === "ask" && canAsk) {
            sp.spine.name_asked = addUnique(sp.spine.name_asked, step.item);
            sp.spine.asking = step.item;
            return askNow(step.text, { counts: true });
          }
        }

        if (decision.kind === "followup") {
          // «Детей нет» — без уточнений. Имя спрашивает правило имён, а место, которое уже названо, не переспрашиваем (#419).
          const allowed = (t: string) => !(isPersonItem(ask?.item?.id) && asksName(t)) && !(asksPlace(t) && placeKnown(sp.packs, question.block, sp.spine, answer));
          if (noFollowups(question.id, sp.spine)) decision = { kind: "accept" };
          else if (!allowed(decision.text)) {
            const already = state.asked_followups ?? [];
            const alt = fallbackFollowups(question, res.covered).find((t) => allowed(t) && !asksName(t) && !asksPlace(t) && !isRepeatFollowup(t, already));
            decision = alt && wordCount(answer) < SHORT_ANSWER_WORDS ? { kind: "followup", text: alt } : { kind: "accept" };
          }
        }

        // Рецепт — хотя бы одно уточнение о том, как готовили (#419), даже если модель сочла ответ полным
        if (decision.kind === "accept" && canAsk && (state.followups_asked ?? 0) === 0 && isRecipe(ask) && !isRepeatFollowup(RECIPE_FOLLOWUP, state.asked_followups ?? [])) {
          decision = { kind: "followup", text: RECIPE_FOLLOWUP };
        }
      }

      if (decision.kind === "followup") return askNow(decision.text, { counts: true });

      /** Задать уточнение сейчас. `counts: false` — переспрос имени: в лимит уточнений не входит (как name_check до #446). */
      async function askNow(raw: string, o: { counts: boolean }): Promise<AnswerResult> {
        // #851 п. 3 (чат V, флаг touch_name_guard): общее уточнение называет тему вопроса — «…запомнилось о папе — …»
        const text = sp?.spine.name_guard ? withTopic(raw, followupTopic(ask?.item?.id, sp.spine)) : raw;
        state.pending_followup = text;
        if (o.counts) {
          state.asked_followups = pushAsked(state, text);
          state.followups_asked = (state.followups_asked ?? 0) + 1;
        }
        state.emotional_pause = false;
        markFollowup(state);
        await repo.saveState(sessionId, state);
        return {
          type: "followup",
          questionId: question.id,
          text,
          followupsLeft: MAX_FOLLOWUPS - (state.followups_asked ?? 0),
          storyId: main.id,
          progress: progress(state),
        };
      }

      if (decision.kind === "offtopic") {
        // Рассказ не теряем: он уходит в свой блок и не считается ответом на текущий вопрос.
        // #677 B5 (флаг multi_topic): историю целиком не переносим — она остаётся в текущей главе (куски о другой главе
        // уйдут через touched → fragments), ответ на «А если вернуться к вопросу…» допишется к ней же.
        if (!multi) {
          await repo.updateStory(main.id, { block: decision.block, question_id: null });
          await keepAsked(main.id, state, null);
          state.current_story_id = null;
        }
        state.offtopic_blocks = addUnique(state.offtopic_blocks, decision.block);
        if (decision.returnText) {
          state.followups_asked = (state.followups_asked ?? 0) + 1;
          // #677 B5: история осталась текущей — ответ на «А если вернуться к вопросу…» допишется к ней уточнением
          if (multi) state.pending_followup = decision.returnText;
          state.emotional_pause = false;
          markFollowup(state);
          await repo.saveState(sessionId, state);
          return {
            type: "followup",
            questionId: question.id,
            text: decision.returnText,
            followupsLeft: MAX_FOLLOWUPS - state.followups_asked,
            storyId: main.id,
            progress: progress(state),
          };
        }
        state.later_question_ids = addUnique(state.later_question_ids, question.id);
        return advance(sessionId, state, question, { storyteller: name, storytellerId, storyId: main.id, wasBlockDone, familyId: main.family_id });
      }

      state.answered_question_ids = addUnique(state.answered_question_ids, question.id);
      state.later_question_ids = removeValue(state.later_question_ids, question.id);
      // #677 B2: ответ принят — не больше одного уточнения по самой важной «чужой» истории, пока рассказчик «в ней».
      // Ответ на саму экскурсию сюда не приходит (excursionAnswer): вложенных экскурсий нет.
      if (multi && !answeringExcursion(state)) {
        let ex = pickExcursion(state, sp, question, storyTouched, byItemQuestion);
        // #446: экскурсия — вопрос мимо стены в advance(). Пока книга не оплачена (только семья; киоск и центр — без
        // ограничений), уводим только в бесплатную главу: оплату проверяем один раз, тем же bookPaid, что и стена.
        // Пункт платной главы остаётся частичным — прозвучит углублением «Вы рассказывали…» в своей главе после оплаты.
        if (ex && ex.item.block !== FREE_BLOCK && sp.spine.paywall && !sp.spine.paid && repo.bookPaid) {
          if (await bookPaid(main.family_id)) sp.spine.paid = true;
          else ex = pickExcursion(state, sp, question, storyTouched, byItemQuestion, FREE_BLOCK);
        }
        if (ex) return askExcursion(sessionId, state, question, main, ex, { name, storytellerId });
      }
      return advance(sessionId, state, question, { storyteller: name, storytellerId, storyId: main.id, wasBlockDone, familyId: main.family_id, prePick, texts: [answer], touched: storyTouched });
    }
  }

  // ── #677 (флаг multi_topic): «один ответ — несколько историй» (lib/interview/multi.ts) ──

  /** Сейчас звучит экскурсия — ответ на неё не порождает новой. */
  const answeringExcursion = (state: SessionState) => Boolean(state.spine?.excursion);

  /**
   * #677 B1: применить разметку ответа (full → пропуск, partial → углубление, отказ рядом → пропуск темы) и записать её в
   * stories.touched основной истории (слитно с прошлой разметкой). Отдельной записью: до migrate колонки нет — ответ не
   * теряется. Возвращает разметку истории целиком.
   */
  async function markTouched(
    state: SessionState,
    sp: SpineCtx,
    question: Question,
    main: Story,
    touched: readonly TouchMark[] | undefined,
    o: { answer: string; latest: string; latestId?: string; except?: readonly string[] },
  ): Promise<NonNullable<Story["touched"]>> {
    // #851 (флаг touch_name_guard): мама, папа, бабушки и дедушки, супруг без имени в куске — не full
    const marks = sp.spine.name_guard && touched?.length ? guardNames(touched, sp.spine, o.answer) : touched;
    // #892: full у мамы, папы, бабушек и дедушек, супруга с именем в словах — слот имени из них же, в том же шаге
    // (иначе «без имени» держал бы пункт: keepUnnamed, reconcileSlots — и вопрос звучал заново)
    if (sp.spine.name_guard && marks?.length) {
      const named = marks.filter((m) => m.level === "full" && NAME_ITEMS.includes(m.item)).map((m) => m.item);
      if (named.length) namesFromWords(sp.spine, [o.answer], named);
    }
    const applied = applyTouched(state, sp, marks, { find: byItemQuestion, question, answer: o.answer, storyId: main.id, ...(o.except ? { except: o.except } : {}) });
    const prev = main.touched ?? [];
    if (applied.entries.length === 0) return prev;
    const merged = mergeTouched(prev, withStoryIds(applied.entries, main, o.latest, o.latestId));
    main.touched = merged;
    try {
      await repo.updateStory(main.id, { touched: merged });
    } catch (e) {
      console.warn("[interview] разметка touched:", (e as Error).message);
    }
    return merged;
  }

  // ── #711 (флаг multi_topic): разметка длинного ответа отдельным шагом ИИ `touch` ──
  //
  // Проверка полноты (Flash-Lite) на монолог размечала треть пунктов. Разметку делает свой шаг с моделью сильнее; он идёт
  // ПАРАЛЛЕЛЬНО с completeness; ответ интервью ждёт его не дольше TOUCH_GRACE_MS сверх проверки полноты (#733): успел —
  // разметка применяется сразу
  // (по пункту главнее запись touch; пункты, которые отметила только проверка полноты, остаются), не успел — сейчас
  // работает разметка completeness, а разметка touch применяется со следующего хода (вход вызова — в spine.touch_wait,
  // ответ — из кэша ИИ: вызов дорабатывает в фоне).

  /** Вызовы touch этого запроса: по объекту состояния сессии (он свой у каждого запроса). */
  const touchRuns = new WeakMap<SessionState, TouchRun>();
  /**
   * Опоздавшие вызовы, которые ещё идут в ЭТОМ процессе, — по истории. Следующий ход того же процесса (симулятор eval,
   * тесты, «тёплая» функция) берёт сам вызов, а не начинает новый: пока рассказчик говорил следующий ответ, вызов давно
   * доработал. Другой процесс — вход из spine.touch_wait и кэш ИИ.
   */
  const touchFlights = new Map<string, TouchRun>();
  const TOUCH_FLIGHTS_MAX = 200;
  /** Сколько следующий ход ждёт опоздавший вызов своего процесса (в жизни он давно готов: рассказчик говорил дольше). */
  const TOUCH_FLIGHT_WAIT_MS = 8_000;

  function runTouch(input: AiInput<"touch">, ids: { storyId: string; familyId: string }, packs: SpineCtx["packs"]): TouchRun {
    let marks: TouchMark[] | null | undefined;
    let ms: number | undefined;
    const t0 = performance.now();
    const done = ai.run("touch", input, ids).then(
      (r) => normalizeTouch(r.touched, input.spineAll, input.answer, needKinds(byItemQuestion, packs)),
      (e: unknown) => {
        // ИИ недоступен — остаётся разметка проверки полноты; прочее — в лог, разговор не роняем
        if (!(e instanceof AiUnavailableError)) console.warn("[interview] разметка touch:", (e as Error).message);
        return null;
      },
    ).then((v) => {
      marks = v;
      ms = Math.round(performance.now() - t0);
      return v;
    });
    return { input, done, marks: () => marks, ms: () => ms };
  }

  /** Запустить разметку реплики `latest` (ответ от TOUCH_MIN_WORDS слов; короче — размечает проверка полноты). */
  function startTouch(state: SessionState, sp: SpineCtx, question: Question, main: Story, latest: string, exclude: readonly string[] = []): TouchRun | null {
    if (!touchWorthy(latest)) return null;
    const spineAll = touchItems(byItemQuestion, state, sp, question, exclude);
    if (spineAll.length === 0) return null;
    return runTouch({ questionText: question.ru, block: question.block, answer: latest.trim(), spineAll }, { storyId: main.id, familyId: main.family_id }, sp.packs);
  }

  /** Дать уже готовому ответу дойти (один оборот цикла событий) — без ожидания модели. */
  const tick = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

  /**
   * Разметка ответа: шаг touch, если он уже ответил (плюс пункты, отмеченные только проверкой полноты), иначе разметка
   * проверки полноты — а touch ждём к следующему ходу.
   * `checkMs` — сколько шла проверка полноты (в лог: по нему видно, что ответ интервью touch не ждал).
   */
  async function marksNow(
    state: SessionState,
    sp: SpineCtx,
    run: TouchRun | null,
    fromCheck: readonly TouchMark[] | undefined,
    o: { storyId: string; questionId: string; latestId?: string; checkMs: number },
  ): Promise<readonly TouchMark[] | undefined> {
    if (!run) return fromCheck;
    // #733: ждём touch не дольше touchGrace (700 мс; после ответа от 80 слов — 1500 мс) сверх проверки полноты;
    // `waited` — сколько ответ интервью ждал на деле
    const grace = touchGrace(run.input.answer);
    const waitStarted = performance.now();
    if (run.marks() === undefined) {
      let timer: ReturnType<typeof setTimeout> | undefined;
      await Promise.race([run.done, new Promise<void>((resolve) => (timer = setTimeout(resolve, grace)))]);
      clearTimeout(timer);
    }
    const waited = Math.round(performance.now() - waitStarted);
    const marks = run.marks();
    if (marks !== undefined) {
      console.info(`[interview] touch: ${run.ms()} мс, полнота ${o.checkMs} мс, ожидание ${waited} мс из ${grace} — успел: ${marks ? `записей ${marks.length}` : "шаг не ответил, разметка полноты"}`);
      if (!marks) return fromCheck;
      // по пункту — запись touch; что отметила только проверка полноты — добавляем (разметка не должна стать беднее)
      const own = new Set(marks.map((m) => m.item));
      return [...marks, ...(fromCheck ?? []).filter((m) => !own.has(m.item))];
    }
    console.info(`[interview] touch: ещё в пути, полнота ${o.checkMs} мс, ожидание ${waited} мс из ${grace} — дальше не ждём: разметка со следующего хода`);
    sp.spine.touch_wait = { storyId: o.storyId, questionId: o.questionId, ...(o.latestId ? { latestId: o.latestId } : {}), tries: 0, input: run.input };
    touchRuns.set(state, run);
    if (touchFlights.size >= TOUCH_FLIGHTS_MAX) touchFlights.delete(touchFlights.keys().next().value!);
    touchFlights.set(o.storyId, run);
    const work = run.done.then((v) => console.info(`[interview] touch: ответил через ${run.ms()} мс (после ответа интервью)${v ? `, записей ${v.length}` : " — без разметки"}`));
    try {
      deps.background?.(work);
    } catch (e) {
      console.warn("[interview] фоновая разметка touch:", (e as Error).message);
    }
    return fromCheck;
  }

  /** Начало хода: опоздавшая разметка прошлого ответа — вызов с тем же входом (ответ из кэша ИИ, если доработал). */
  function kickLateTouch(state: SessionState, familyId: string): void {
    const sp = spineOf(state);
    const wait = sp?.spine.touch_wait;
    if (!sp || !wait || touchRuns.has(state)) return;
    touchRuns.set(state, touchFlights.get(wait.storyId) ?? runTouch(wait.input, { storyId: wait.storyId, familyId }, sp.packs));
  }

  /**
   * Новый ответ рассказчика, а опоздавший вызов прошлого ответа ещё идёт в этом же процессе — дожидаемся его (не дольше
   * TOUCH_FLIGHT_WAIT_MS). В жизни ждать нечего: между ответами — рассказ на десятки секунд; ждёт только симулятор eval,
   * чей персонаж отвечает мгновенно, — так он и меряет то же, что увидит семья: разметка работает со следующего хода.
   */
  async function awaitTouchFlight(state: SessionState): Promise<void> {
    const wait = spineOf(state)?.spine.touch_wait;
    const flight = wait ? touchFlights.get(wait.storyId) : undefined;
    if (!flight || flight.marks() !== undefined) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    await Promise.race([flight.done, new Promise<void>((resolve) => (timer = setTimeout(resolve, TOUCH_FLIGHT_WAIT_MS)))]);
    clearTimeout(timer);
  }

  /**
   * Применить опоздавшую разметку, если она уже есть (не ждём): full — вопрос пункта не зададим, partial — углубим,
   * отказ — тема пропущена; запись — в stories.touched той истории. Вопрос, что звучит сейчас, не трогаем. Нет ответа —
   * оставляем до следующего хода (`endOfTurn` — ход кончился: считаем попытку; после TOUCH_WAIT_TURNS забываем).
   */
  async function applyLateTouch(state: SessionState, o: { endOfTurn?: boolean; main?: Story } = {}): Promise<void> {
    const sp = spineOf(state);
    const wait = sp?.spine.touch_wait;
    const run = touchRuns.get(state);
    if (!sp || !wait) return;
    if (run) await Promise.race([run.done, tick()]);
    const marks = run?.marks();
    if (marks === undefined) {
      if (o.endOfTurn) {
        if (wait.tries + 1 >= TOUCH_WAIT_TURNS) sp.spine.touch_wait = null;
        else sp.spine.touch_wait = { ...wait, tries: wait.tries + 1 };
      }
      return;
    }
    sp.spine.touch_wait = null;
    touchRuns.delete(state);
    touchFlights.delete(wait.storyId);
    if (!marks?.length) return;
    try {
      // История этого хода (уточнение к тому же рассказу) — берём её же объект: разметку хода запишут поверх него, и
      // свежая копия из базы потеряла бы записи опоздавшей разметки (в stories.touched их не оказалось бы)
      const story = o.main?.id === wait.storyId ? o.main : await repo.getStory(wait.storyId);
      const question = lookup(wait.questionId) ?? byItemQuestion(wait.questionId);
      if (!story || !question) return;
      const current = state.current_question_id;
      await markTouched(state, sp, question, story, marks, {
        answer: combinedAnswer(story, wait.input.answer),
        latest: wait.input.answer,
        ...(wait.latestId ? { latestId: wait.latestId } : {}),
        ...(current && current !== question.id ? { except: [current] } : {}),
      });
    } catch (e) {
      console.warn("[interview] опоздавшая разметка touch:", (e as Error).message);
    }
  }

  /**
   * #677: вход `next` для вызова полноты, когда вопрос уже принят (экскурсия, рассказ с отказом / слезами): по нему
   * выбирается промпт completeness.nextv2.md (он знает touched), а выбор следующего вопроса пригодится advance().
   */
  async function acceptedNext(state: SessionState, sp: SpineCtx, question: Question, name: string, storytellerId: string): Promise<{ next?: AiInput<"completeness">["next"]; prePick?: PrePick }> {
    const covered = coveredBlocks(bank, state);
    const asks = spineCandidates(bank, { ...state, covered_blocks: covered }, sp, question.id, question.block).asks;
    if (asks.length === 0) return {};
    const next = {
      storytellerName: name,
      coveredBlocks: covered,
      recentAnswers: state.recent_answers ?? [],
      candidateQuestions: asks.map((a) => ({ id: a.question.id, block: a.question.block, text: a.question.ru })),
      ...(await knownInput(storytellerId, state)),
      spine: nextSpineInput(asks, sp, asks[0]!.question.block),
    };
    return { next, prePick: { ids: asks.map((a) => a.question.id), pick: { questionId: "", bridge: "" } } };
  }

  /**
   * #677: рассказ принят без уточнений (длинный рассказ с отказом в конце, трудная тема) — только разметить его по главам,
   * чтобы рассказанное не спросить снова. Уточнений не задаём. Сбой ИИ — без разметки.
   */
  async function markOnly(state: SessionState, sp: SpineCtx, question: Question, main: Story, text: string, o: { name: string; storytellerId: string; latestId?: string }): Promise<PrePick | undefined> {
    const accepted: SessionState = { ...state, answered_question_ids: addUnique(state.answered_question_ids, question.id) };
    const { next, prePick } = await acceptedNext(accepted, sp, question, o.name, o.storytellerId);
    // #711: длинный рассказ — разметка своим шагом, параллельно с проверкой полноты
    const touchRun = startTouch(state, sp, question, main, text);
    const checkStarted = performance.now();
    await applyLateTouch(state, { main });
    try {
      const answer = combinedAnswer(main, text);
      const res = await ai.run(
        "completeness",
        {
          ...(next ? { next } : {}),
          questionText: question.ru,
          block: question.block,
          minimum: question.minimum,
          answer,
          followupsAsked: MAX_FOLLOWUPS,
          maxFollowups: MAX_FOLLOWUPS,
          spine: slotsInput(sp, question, askOf(question, state, sp)),
          spineAll: spineAllInput(byItemQuestion, state, sp, question),
        },
        { storyId: main.id, familyId: main.family_id },
      );
      applySlots(sp.spine, res.slots, sp.packs, answer);
      const marks = await marksNow(state, sp, touchRun, res.touched, { storyId: main.id, questionId: question.id, ...(o.latestId ? { latestId: o.latestId } : {}), checkMs: Math.round(performance.now() - checkStarted) });
      await markTouched(state, sp, question, main, marks, { answer, latest: text, latestId: o.latestId });
      return prePick && res.next ? { ids: prePick.ids, pick: res.next } : undefined;
    } catch (e) {
      if (!(e instanceof AiUnavailableError)) throw e;
      // проверка полноты недоступна — разметка шага touch всё равно пригодится (сейчас или со следующего хода)
      const marks = await marksNow(state, sp, touchRun, undefined, { storyId: main.id, questionId: question.id, ...(o.latestId ? { latestId: o.latestId } : {}), checkMs: Math.round(performance.now() - checkStarted) });
      if (marks?.length) await markTouched(state, sp, question, main, marks, { answer: combinedAnswer(main, text), latest: text, latestId: o.latestId });
      return undefined;
    }
  }

  /**
   * #677 B2: задать экскурсию — уточнение к ТОЙ ЖЕ истории о пункте другой главы: «Вы рассказывали: «…». <о недостающем>».
   * Формулирует next_question (кандидат — вопрос пункта, note углубления), запасной путь — recallText без ИИ. В лимит
   * уточнений (MAX_FOLLOWUPS) не входит. Основной вопрос уже принят: после ответа — назад в домашнюю главу.
   */
  async function askExcursion(sessionId: string, state: SessionState, home: Question, main: Story, ex: Excursion, o: { name: string; storytellerId: string }): Promise<AnswerResult> {
    const sp = spineOf(state)!;
    let modelText: string | null = null;
    try {
      const pick = await ai.run(
        "next_question",
        {
          storytellerName: o.name,
          coveredBlocks: coveredBlocks(bank, state),
          recentAnswers: state.recent_answers ?? [],
          candidateQuestions: [{ id: ex.question.id, block: ex.question.block, text: ex.question.ru }],
          sameBlock: true,
          ...(await knownInput(o.storytellerId, state)),
          spine: nextSpineInput([ex.ask], sp, ex.question.block),
        },
        { familyId: main.family_id },
      );
      modelText = pick.questionId === ex.question.id ? (pick.text ?? null) : null;
    } catch (e) {
      if (!(e instanceof AiUnavailableError)) throw e;
    }
    modelText = await factChecked(ex.ask, modelText, sp, { storyteller: o.name, storytellerId: o.storytellerId, familyId: main.family_id, state, said: [...(state.recent_answers ?? []), main.transcript ?? ""], banks: [ex.question.ru] });
    const text = questionText(ex.ask, modelText) ?? recallText(ex.ask)!;
    countExcursion(sp, home.block, ex, main.id);
    state.current_story_id = main.id;
    state.pending_followup = text;
    state.asked_followups = pushAsked(state, text);
    state.emotional_pause = false;
    markFollowup(state);
    await repo.saveState(sessionId, state);
    return { type: "followup", questionId: home.id, text, followupsLeft: MAX_FOLLOWUPS - (state.followups_asked ?? 0), storyId: main.id, progress: progress(state) };
  }

  /**
   * #677 B2–B3: ответ на экскурсию — уточнение к той же истории (уже дописан в followups). Проверка полноты по пункту
   * экскурсии: собран — вопрос пункта больше не задаём, нет — углубление с тем, чего не хватает; его touched тоже пишем,
   * но вторую экскурсию не задаём никогда. Затем — следующий вопрос домашней главы с мостиком blockResume(home).
   */
  async function excursionAnswer(sessionId: string, state: SessionState, home: Question, main: Story, text: string, o: { name: string; storytellerId: string; wasBlockDone: boolean; latestId?: string }): Promise<AnswerResult> {
    const sp = spineOf(state)!;
    const exc = sp.spine.excursion!;
    const eq = lookup(exc.questionId) ?? byItemQuestion(exc.questionId);
    let prePick: PrePick | undefined;
    if (eq) {
      const { next, prePick: pre } = await acceptedNext(state, sp, home, o.name, o.storytellerId);
      const answer = combinedAnswer(main, text);
      // #711: длинный ответ на экскурсию — тоже своим шагом (вторую экскурсию из него всё равно не задаём)
      const homeItem = primaryItem(home.id, sp.packs)?.id ?? "";
      const touchRun = startTouch(state, sp, eq, main, text, [homeItem]);
      const checkStarted = performance.now();
      await applyLateTouch(state, { main });
      try {
        const res = await ai.run(
          "completeness",
          {
            ...(next ? { next } : {}),
            questionText: eq.ru,
            block: eq.block,
            minimum: eq.minimum,
            answer,
            followupsAsked: MAX_FOLLOWUPS,
            maxFollowups: MAX_FOLLOWUPS,
            spine: slotsInput(sp, eq, askOf(eq, state, sp)),
            spineAll: spineAllInput(byItemQuestion, state, sp, eq, [homeItem]),
          },
          { storyId: main.id, familyId: main.family_id },
        );
        applySlots(sp.spine, res.slots, sp.packs, answer);
        const marks = await marksNow(state, sp, touchRun, res.touched, { storyId: main.id, questionId: eq.id, ...(o.latestId ? { latestId: o.latestId } : {}), checkMs: Math.round(performance.now() - checkStarted) });
        await markTouched(state, sp, eq, main, marks, { answer, latest: text, latestId: o.latestId });
        const key = baseQuestionId(eq.id);
        // #851 п. 1 (чат V): полнота «собрано», а имени мамы, папы, бабушек и дедушек, супруга нет — углубление с именем
        const unnamed = sp.spine.name_guard && NAME_ITEMS.includes(exc.item) && !nameKnown(exc.item, sp.spine);
        if (unnamed) {
          const was = sp.spine.deepen?.[key];
          sp.spine.deepen = { ...(sp.spine.deepen ?? {}), [key]: { cue: was?.cue ?? exc.cue, missing: [NAME_NEED, ...res.missing.filter((m) => !isNameNeed(m))].slice(0, 3), storyId: was?.storyId ?? main.id } };
        } else if (res.done || res.missing.length === 0) {
          state.covered_question_ids = addUnique(state.covered_question_ids, eq.id);
          if (sp.spine.deepen?.[key]) delete sp.spine.deepen[key];
          sp.spine.asked = addUnique(sp.spine.asked, `${exc.item}:told`);
        } else if (sp.spine.deepen?.[key]) {
          sp.spine.deepen[key] = { ...sp.spine.deepen[key]!, missing: res.missing.slice(0, 3) };
        }
        prePick = pre && res.next ? { ids: pre.ids, pick: res.next } : undefined;
      } catch (e) {
        if (!(e instanceof AiUnavailableError)) throw e;
      }
    }
    return advance(sessionId, state, home, { storyteller: o.name, storytellerId: o.storytellerId, storyId: main.id, wasBlockDone: o.wasBlockDone, familyId: main.family_id, prePick });
  }

  /**
   * #107: голосовой ответ записан, но расшифровка не успела (≈ 50 с) или нажали «не ждать». Это ответ, а не пропуск:
   * запись привязывается к вопросу (или к основной истории, если это ответ на уточнение), вопрос засчитан.
   * Уточнений нет — проверять полноту нечем. Главу соберёт конвейер, когда расшифровка будет готова
   * (вопрос закрыт → interviewHold её не держит).
   */
  async function skipRecorded(
    sessionId: string,
    ctx: { session: { id: string; family_id: string; storyteller_id: string }; state: SessionState; question: Question; name: string; wasBlockDone: boolean },
    recordedId: string,
  ): Promise<AnswerResult> {
    const { session, state, question, name, wasBlockDone } = ctx;
    const rec = await repo.getStory(recordedId);
    if (!rec || rec.family_id !== session.family_id) throw new InterviewError("not_found", "История не найдена");
    const mainId = state.current_story_id ?? null;
    let release: string | null;
    if (mainId && mainId !== rec.id) {
      // ответ на уточнение: основной рассказ уже есть — запись приклеивается к нему (конвейер #98 допишет её в главу)
      if (!rec.parent_story_id) await repo.updateStory(rec.id, { parent_story_id: mainId });
      release = mainId;
    } else {
      const patch = { question_id: rec.question_id ?? question.id, block: rec.block ?? question.block, parent_story_id: null };
      await repo.updateStory(rec.id, patch);
      if (patch.question_id === question.id) await keepAsked(rec.id, state);
      // #140: полноту проверит конвейер, когда будет расшифровка. Отдельной записью: колонки может ещё не быть
      // (до migrate) — тогда всё как в #107, без уточнения.
      try {
        await repo.updateStory(rec.id, { deferred_followup: { status: "pending", question_id: patch.question_id } });
      } catch (e) {
        console.warn("[interview] отложить проверку полноты:", (e as Error).message);
      }
      // ещё расшифровывается — главу запустит сам конвейер; уже расшифрована — собрать сейчас
      release = rec.transcript?.trim() ? rec.id : null;
    }
    state.answered_question_ids = addUnique(state.answered_question_ids, question.id);
    state.skipped_question_ids = removeValue(state.skipped_question_ids, question.id);
    state.later_question_ids = removeValue(state.later_question_ids, question.id);
    state.name_check = null;
    return advance(sessionId, state, question, { storyteller: name, storytellerId: session.storyteller_id, bridge: PHRASES.saved, storyId: release, wasBlockDone, familyId: session.family_id });
  }

  async function storytellerName(session: { storyteller_id: string }) {
    // Имя нужно только для фразы-связки; без него next_question работает.
    return repo.storytellerName ? await repo.storytellerName(session.storyteller_id) : "";
  }

  /** Проверка ссылки семьи и рассказчика — общая для новой и продолженной сессии. */
  async function checkStart(input: { familyId: string; storytellerId: string; token?: string }) {
    if (input.token !== undefined && !(await repo.checkFamilyToken(input.familyId, input.token))) {
      throw new InterviewError("forbidden", "Ссылка семьи не подходит");
    }
    if (!(await repo.storytellerBelongs(input.familyId, input.storytellerId))) {
      throw new InterviewError("forbidden", "Рассказчик не из этой семьи");
    }
  }

  return {
    /**
     * #413: продолжить открытую сессию — без вызова ИИ и без записи в базу. Сессия на уточнении → оно же (ответ уйдёт
     * к основной истории); иначе — её текущий вопрос. Отметку уточнения (#296 followup_at) не трогаем: глава, которую
     * уже отпустили («ушли со страницы»), не начинает ждать заново. null — текущего вопроса нет в банке: новая сессия.
     */
    async resume(session: Session, input: { familyId: string; storytellerId: string; token?: string }): Promise<StartResult | null> {
      await checkStart(input);
      const state = (session.state ?? {}) as SessionState;
      const question = state.current_question_id ? lookup(state.current_question_id) : undefined;
      if (!question || state.finished || session.ended_at) return null;
      // #446: по костяку — та же формулировка вопроса, что звучала (её написал next_question)
      const base: StartResult = { sessionId: session.id, mode: session.mode, question: view(question, state.spine?.question_text, Boolean(state.spine)), greeting: PHRASES.welcomeBack, progress: progress(state), resumed: true };
      // #446: сессия ждала оплату книги. Оплатили — продолжаем с первого вопроса следующей главы; нет — экран оплаты.
      if (state.spine?.locked) {
        const st = structuredClone(state);
        if (await stillLocked(st, session.family_id)) return { ...base, paywall: { kind: "book", message: PAYWALL.locked } };
        await repo.saveState(session.id, st);
        return { ...base, bridge: blockTransition(question.block) };
      }
      const text = state.pending_followup?.trim();
      if (text && state.current_story_id) {
        return { ...base, followup: { text, storyId: state.current_story_id }, bridge: PHRASES.resumeFollowup(question.ru) };
      }
      return base;
    },

    /**
     * Начать сессию без вызова ИИ: первый вопрос банка, а если рассказчик уже отвечал в прошлых сессиях (#108) —
     * первый неотвеченный по порядку фаз; отвеченные засчитаны в answered_question_ids.
     */
    async startSession(input: {
      familyId: string;
      storytellerId: string;
      mode?: SessionMode;
      volunteerId?: string | null;
      token?: string;
      target?: StartTarget | null;
    }, packs?: readonly string[] | null, spine?: SpineState, loop?: { recordLoop: true; target?: StartTarget }): Promise<StartResult> {
      await checkStart(input);
      let answered: string[] = [];
      if (repo.answeredQuestionIds) {
        try {
          const ids = new Set(await repo.answeredQuestionIds(input.storytellerId));
          answered = bank.all().filter((q) => ids.has(q.id)).map((q) => q.id);
        } catch {
          answered = []; // база не ответила — начинаем с первого вопроса, как раньше
        }
      }
      // #894 (флаг record_loop): пропущенное и рассказанное монологами — из ВСЕХ прошлых сессий рассказчика (как
      // lib/book/complete-db.ts собирает skipped). Без флага — как раньше: только отвеченное по stories.question_id.
      const past = loop ? await pastOf(input.storytellerId, loop.target) : null;
      const state: SessionState = {
        current_question_id: undefined,
        followups_asked: 0,
        covered_blocks: [],
        skipped_question_ids: past?.skipped ?? [],
        later_question_ids: [],
        answered_question_ids: answered,
        ...(past?.covered.length ? { covered_question_ids: past.covered } : {}),
        current_story_id: null,
        pending_followup: null,
        recent_answers: [],
        // #233: банк этой сессии — по пакетам семьи на момент старта (нет — банк V0)
        ...(packs?.length ? { packs: [...packs] } : {}),
      };
      const mode = input.mode ?? "family";
      // #446 (флаг book_assembler): костяк сессии; бесплатная глава ограничивает только семью (киоск АКНЦ — нет)
      if (spine) state.spine = { ...spine, paywall: mode === "family" };
      const sp = spineOf(state);
      // Всё уже рассказано — начинаем сначала: можно дополнить любой ответ.
      // #140: отложенные уточнения прошлых сессий здесь не задаём — телефон и киоск при старте сами пролистывают
      // уже отвеченные вопросы («skip»); их задаст advance() в конце первого же раздела.
      // #446: по костяку — первый пустой must первой незаконченной главы (без вызова ИИ: текст банка).
      // #894 (флаг record_loop): пункт костяка, о котором всё известно по слотам (R2: кто жил, братья и сёстры, кто
      // старше), заново не спрашиваем — засчитан рассказанным; выбранная семьёй глава или вопрос — первыми.
      const pick = (): Ask | null => {
        if (!sp) return null;
        for (let guard = 0; guard < 40; guard++) {
          const ask = spinePool(state, sp, undefined, loop?.target?.block)[0] ?? null;
          if (!ask || !loop || !ask.item || !slotsTold(ask.item, sp.spine) || ask.question.id === loop.target?.questionId) return ask;
          state.covered_question_ids = addUnique(state.covered_question_ids, ask.question.id);
        }
        return null;
      };
      const chosen = loop?.target?.questionId ? lookup(loop.target.questionId) : undefined;
      let firstAsk = chosen && sp ? askOf(chosen, state, sp) : pick();
      // «Дополнить рассказ»: в выбранной главе всё рассказано — первый вопрос главы, ответ допишется к книге
      const again = loop?.target?.block && (!firstAsk || firstAsk.question.block !== loop.target.block) ? bank.inBlock(loop.target.block)[0] : undefined;
      if (again && sp) firstAsk = askOf(again, state, sp);
      const fallback = chosen ?? again ?? (loop?.target?.block ? candidateQuestions(bank, state, undefined, loop.target.block)[0] : undefined);
      const first = firstAsk?.question ?? fallback ?? candidateQuestions(bank, state)[0] ?? bank.first();
      const firstText = sp ? (firstAsk ? bankText(firstAsk) : first.ru) : null;
      state.current_question_id = first.id;
      state.covered_blocks = coveredBlocks(bank, state);
      if (past) for (const b of past.blocks) if (bank.inBlock(b as LifeBlock).length > 0) state.covered_blocks = addUnique(state.covered_blocks, b as LifeBlock);
      let paywall: BookOffer | undefined;
      if (sp) {
        sp.spine.question_text = firstText;
        // бесплатная глава уже записана в прошлых сессиях, книга не оплачена — сразу экран оплаты
        if (sp.spine.paywall && repo.bookPaid && first.block !== FREE_BLOCK) {
          if (await bookPaid(input.familyId)) sp.spine.paid = true;
          else {
            sp.spine.locked = true;
            sp.spine.offer_shown = true;
            paywall = { kind: "book", message: PAYWALL.locked };
          }
        }
      }
      const session = await repo.createSession({
        family_id: input.familyId,
        storyteller_id: input.storytellerId,
        mode,
        volunteer_id: input.volunteerId ?? null,
        state,
      });
      const greeting = answered.length > 0 || Boolean(past && (past.skipped.length || past.covered.length)) ? PHRASES.welcomeBack : PHRASES.greeting;
      return { sessionId: session.id, mode, question: view(first, firstText, Boolean(sp)), greeting, progress: progress(state), ...(paywall ? { paywall } : {}), ...(loop?.target ? { target: true as const } : {}) };
    },

    /** Ответ на текущий вопрос или на уточнение: текстом или готовой историей (transcript после I2). */
    async submitAnswer(sessionId: string, input: AnswerInput, opts: { token?: string } = {}, pre?: Session | null): Promise<AnswerResult> {
      const { session, state, question } = await load(sessionId, opts.token, pre);
      // #711: опоздавшая разметка прошлого ответа — берём из кэша ИИ, пока идёт этот ход
      kickLateTouch(state, session.family_id);
      await awaitTouchFlight(state);

      let incoming: Story | null = null;
      let text: string;
      if (input.storyId) {
        incoming = await repo.getStory(input.storyId);
        if (!incoming || incoming.family_id !== session.family_id) throw new InterviewError("not_found", "История не найдена");
        if (!incoming.transcript?.trim()) throw new InterviewError("not_ready", "История ещё расшифровывается — попробуйте чуть позже");
        text = incoming.transcript;
      } else {
        text = input.text ?? "";
      }
      if (!text.trim()) throw new InterviewError("bad_request", "Пустой ответ");

      // #446: бесплатная глава записана, книга не оплачена — новых ответов не принимаем, экран ведёт на оплату
      if (await stillLocked(state, session.family_id)) return paywallResult(state, null);

      const name = await storytellerName(session);
      const wasBlockDone = isBlockDone(bank, state, question.block);
      const sp = spineOf(state);

      // Ответ на «Правильно ли я поняла: Уштобе?» — не часть рассказа: выбираем написание и исправляем им
      // расшифровку и уточнения, затем обычная проверка полноты (переспрос уточнением не считается).
      if (state.name_check && state.current_story_id === state.name_check.storyId) {
        const check = state.name_check;
        let main = await repo.getStory(check.storyId);
        if (!main) throw new InterviewError("not_found", "История текущего вопроса не найдена");
        // #446: переспрос имени из слота («Правильно ли я поняла: Кулаш?» — «Нет, Күләш») — берём названное имя
        const chosen = sp && check.heard === check.guess ? confirmedSpelling(text, check.guess) : resolveName(text, check, { anyLetters: Boolean(sp) });
        const transcript = applyName(main.transcript ?? "", check.heard, chosen);
        const followups = (main.followups ?? []).map((f) => ({ ...f, answer: applyName(f.answer, check.heard, chosen) }));
        await repo.updateStory(main.id, { transcript, followups });
        main = { ...main, transcript, followups };
        // голос «да, Уштобе» в главу и на страницу голоса не идёт
        if (incoming && incoming.id !== main.id) await repo.updateStory(incoming.id, { status: "skipped" });
        state.name_check = null;
        state.pending_followup = null;
        // #446: переспрашивали имя из слота костяка — теперь оно уверенное (и в том написании, что выбрали)
        if (sp) {
          const slots = { ...(sp.spine.slots ?? {}) };
          if (sp.spine.checking) slots[sp.spine.checking] = { value: chosen, sure: true };
          for (const [id, v] of Object.entries(slots)) {
            if (id !== sp.spine.checking && v.value.includes(check.heard)) slots[id] = { value: applyName(v.value, check.heard, chosen), sure: true };
          }
          sp.spine.slots = slots;
          sp.spine.checking = null;
        }
        return checkCompleteness(sessionId, state, question, main, combinedAnswer(main, text), {
          name,
          storytellerId: session.storyteller_id,
          wasBlockDone,
          answeringFollowup: followups.length > 0,
        });
      }

      const answeringFollowup = Boolean(state.pending_followup && state.current_story_id);
      const signal = detectSignal(text);

      // Отказ от темы — сразу дальше, без уточнений и без проверки полноты. Длинный рассказ с отказом
      // только в конце («…а про войну не хочу») — это рассказ: засчитываем ниже, но не уточняем.
      const refusesWhole = signal === "refuses" && (answeringFollowup || wordCount(text) <= REFUSE_STORY_WORDS);
      if (refusesWhole) {
        state.recent_answers = pushRecent(state, text);
        let storyId: string | null;
        if (answeringFollowup) {
          // Основной ответ уже есть — засчитываем его, по уточнению не давим. Голос «не хочу» в главу не идёт.
          state.answered_question_ids = addUnique(state.answered_question_ids, question.id);
          if (incoming && incoming.id !== state.current_story_id) await repo.updateStory(incoming.id, { status: "skipped" });
          storyId = state.current_story_id ?? null;
        } else {
          // Вопрос пропущен: запись сохраняем (status skipped), но главой она не становится.
          state.skipped_question_ids = addUnique(state.skipped_question_ids, question.id);
          if (incoming) await repo.updateStory(incoming.id, { status: "skipped", question_id: incoming.question_id ?? question.id, block: incoming.block ?? question.block });
          storyId = null;
        }
        state.later_question_ids = removeValue(state.later_question_ids, question.id);
        return advance(sessionId, state, question, { storyteller: name, storytellerId: session.storyteller_id, bridge: PHRASES.refused, storyId, wasBlockDone, familyId: session.family_id });
      }

      // Сохраняем сказанное до вызова ИИ: если модель упадёт, рассказ не потеряется.
      let main: Story | null;
      if (answeringFollowup) {
        main = await repo.getStory(state.current_story_id!);
        if (!main) throw new InterviewError("not_found", "История текущего вопроса не найдена");
        // #128: запись-уточнение помечаем story_id (#98) — конвейер, который приклеивает «опоздавшие» записи сам,
        // не допишет её второй раз; та же запись уже в followups — не дописываем.
        const recId = incoming && incoming.id !== main.id ? incoming.id : undefined;
        const already = recId !== undefined && (main.followups ?? []).some((f) => f.story_id === recId);
        if (!already) {
          // #715 (флаг multi_topic): ответ на экскурсию — отметка пункта другой главы, сборщику не нужно угадывать по тексту
          const exc = multiOn(sp) && sp.spine.excursion?.storyId === main.id ? sp.spine.excursion.item : undefined;
          const entry = { question: state.pending_followup!, answer: text.trim(), ...(recId ? { story_id: recId } : {}), ...(exc ? { excursion_item: exc } : {}) };
          const followups = [...(main.followups ?? []), entry];
          await repo.updateStory(main.id, { followups });
          main = { ...main, followups };
          await markAddition(main);
        }
        // Голосовой ответ на уточнение — отдельная запись; помечаем её, чтобы конвейер (I2) не делал из неё главу.
        if (incoming && incoming.id !== main.id && !incoming.parent_story_id) {
          await repo.updateStory(incoming.id, { parent_story_id: main.id });
        }
      } else if (incoming) {
        // #128: после offtopic-уточнения телефон шлёт запись с parentStoryId перенесённой истории, но это уже основной
        // ответ на вопрос — связь снимаем, иначе конвейер только расшифрует её и глава не соберётся.
        const patch = { question_id: incoming.question_id ?? question.id, block: incoming.block ?? question.block, parent_story_id: null };
        await repo.updateStory(incoming.id, patch);
        main = { ...incoming, ...patch };
        state.followups_asked = 0;
        if (patch.question_id === question.id) await keepAsked(incoming.id, state);
      } else {
        main = await repo.createStory({
          family_id: session.family_id,
          storyteller_id: session.storyteller_id,
          session_id: session.id,
          question_id: question.id,
          block: question.block,
          transcript: text.trim(),
        });
        state.followups_asked = 0;
        await keepAsked(main.id, state);
      }
      state.current_story_id = main.id;
      state.pending_followup = null;
      state.recent_answers = pushRecent(state, text);
      // #446: что прозвучало — исторические темы (окна «память семьи»), армия, дети, год рождения из R1
      const nameAnswer = Boolean(sp?.spine.asking && answeringFollowup);
      if (sp) absorbAnswer(sp.spine, text, question);
      // #492: ответ на вопрос о годе по пробелу — год в слот пункта (и год рождения, если спрашивали о нём)
      if (sp?.spine.gap?.key.endsWith(":year") && answeringFollowup) {
        const itemId = sp.spine.gap.key.split(":")[0]!;
        const y = yearFromAnswer(itemId, text);
        if (y && !sp.spine.slots?.[y.slot]?.sure) sp.spine.slots = { ...(sp.spine.slots ?? {}), [y.slot]: { value: String(y.year), sure: true } };
        if (y && itemId === "R1" && sp.spine.birth_year == null) sp.spine.birth_year = y.year;
      }

      // #677 (флаг multi_topic): запись ответа-уточнения, если это не сама история, — для stories.touched
      const latestId = incoming && incoming.id !== main.id ? incoming.id : undefined;
      const multi = multiOn(sp);

      // Трудная тема: тёплая пауза, предложение вернуться позже, никаких уточнений подряд.
      if (signal === "emotional") {
        state.later_question_ids = addUnique(state.later_question_ids, question.id);
        // #677: рассказанное всё равно размечаем по главам — чтобы не спросить его снова (уточнений нет)
        if (multi && !answeringExcursion(state)) await markOnly(state, sp, question, main, text, { name, storytellerId: session.storyteller_id, latestId });
        return advance(sessionId, state, question, { storyteller: name, storytellerId: session.storyteller_id, bridge: PHRASES.pause, pause: true, storyId: main.id, wasBlockDone, familyId: session.family_id });
      }

      if (signal === "refuses") {
        // Длинный рассказ, отказ — про часть: глава есть, уточнений нет.
        state.answered_question_ids = addUnique(state.answered_question_ids, question.id);
        state.later_question_ids = removeValue(state.later_question_ids, question.id);
        // #677: рассказ размечаем по главам (тема отказа рядом с куском — не уточняем и не углубляем), уточнений нет
        const prePick = multi && !answeringExcursion(state) ? await markOnly(state, sp, question, main, text, { name, storytellerId: session.storyteller_id, latestId }) : undefined;
        return advance(sessionId, state, question, { storyteller: name, storytellerId: session.storyteller_id, bridge: PHRASES.refused, storyId: main.id, wasBlockDone, familyId: session.family_id, ...(prePick ? { prePick } : {}) });
      }

      // #677 B2: ответ на экскурсию — уточнение к той же истории; дальше — назад в домашнюю главу
      if (multi && answeringFollowup && answeringExcursion(state)) {
        return excursionAnswer(sessionId, state, question, main, text, { name, storytellerId: session.storyteller_id, wasBlockDone, latestId });
      }

      // Имя или место распознано неуверенно («У штабе» ≈ Уштобе) — один раз переспросить.
      if (!(state.name_checked ?? []).includes(main.id) && repo.nameHints) {
        const hints = await repo.nameHints(session.storyteller_id);
        // #432 / #446: по костяку — ещё и по звучанию («из-под Томбора» ≈ Тамбов), с местами общих реалий (#418)
        const hit = findUncertain(text, hints) ?? (sp ? soundUncertain(text, [...hints, ...GENERAL_MIXED_ASR]) : null);
        // #432: по костяку — мягко («из-под Тамбова? Если не так — поправьте меня») и одно слово один раз за сессию
        if (hit && !(sp && unsureAsked(sp.spine, hit.guess))) {
          state.name_check = { storyId: main.id, ...hit };
          state.name_checked = addUnique(state.name_checked, main.id);
          if (sp) sp.spine.unsure_asked = addUnique(sp.spine.unsure_asked, confirmKey(hit.guess));
          state.pending_followup = sp ? confirmText(text, hit) : `Правильно ли я поняла: ${hit.guess}?`;
          state.emotional_pause = false;
          markFollowup(state);
          await repo.saveState(sessionId, state);
          return {
            type: "followup",
            questionId: question.id,
            text: state.pending_followup,
            followupsLeft: MAX_FOLLOWUPS - (state.followups_asked ?? 0),
            storyId: main.id,
            progress: progress(state),
          };
        }
      }

      return checkCompleteness(sessionId, state, question, main, combinedAnswer(main, text), {
        name,
        storytellerId: session.storyteller_id,
        wasBlockDone,
        answeringFollowup,
        latest: text,
        nameAnswer,
        ...(latestId ? { latestId } : {}),
      });
    },

    /**
     * #553: перевод того, что сейчас стоит на экране как вопрос, — на языки семьи. Текст берётся из состояния сессии
     * (экран его не присылает): формулировка вопроса по костяку или уточнение к рассказу (#140, #492). Переводить нечего
     * (вопрос банка — его перевод уже на экране; обычное уточнение; сессия без костяка) — пустой ответ без вызова ИИ.
     */
    async questionLine(
      sessionId: string,
      opts: { token?: string; langs: readonly LineLang[] },
      pre?: Session | null,
    ): Promise<QuestionLine> {
      const session = pre !== undefined ? pre : await repo.getSession(sessionId);
      if (!session) throw new InterviewError("not_found", "Сессия не найдена");
      if (opts.token !== undefined && !(await repo.checkFamilyToken(session.family_id, opts.token))) {
        throw new InterviewError("forbidden", "Ссылка семьи не подходит к этой сессии");
      }
      const state = (session.state ?? {}) as SessionState;
      const question = state.current_question_id ? lookup(state.current_question_id) : undefined;
      const none: QuestionLine = { questionId: question?.id ?? null, text: null, lines: {} };
      if (!state.spine || !question || state.finished || session.ended_at || state.spine.locked) return none;
      const detail = detailShown(state);
      const text = (detail ? state.pending_followup : state.pending_followup ? null : state.spine.question_text)?.trim();
      if (!text || (!detail && text.startsWith(question.ru.trim()))) return none;
      let langs = [...new Set(opts.langs)].filter((l) => l === "kk" || Boolean(question.ko || bank.blockTitle(question.block).ko));
      if (deps.lineLangs && langs.length) {
        try {
          langs = await deps.lineLangs(session.family_id, langs);
        } catch (e) {
          console.warn("[interview] языки строки вопроса:", (e as Error).message);
          langs = [];
        }
      }
      if (langs.length === 0) return { ...none, text };
      let names: Partial<Record<LineLang, NamePair[]>> = {};
      if (repo.lineNames) {
        try {
          names = await repo.lineNames(session.family_id, langs);
        } catch (e) {
          console.warn("[interview] словарь для строки вопроса:", (e as Error).message);
        }
      }
      const lines: QuestionLine["lines"] = {};
      await Promise.all(
        langs.map(async (lang) => {
          const line = await translateLine(ai, text, lang, { familyId: session.family_id, names: names[lang] });
          if (line) lines[lang] = line;
        }),
      );
      return { questionId: question.id, text, lines };
    },

    /**
     * #321: семья закрыла страницу записи на уточнении (pagehide / visibilitychange → sendBeacon). Держать главу
     * больше незачем: отметка уточнения становится «давней» — конвейер (interviewHold, FOLLOWUP_IDLE_MS) собирает
     * главу сразу, а не через 5 мин. Вопрос и уточнение остаются: вернулись и ответили — свежая глава пересоберётся
     * с ответом (как сейчас). Возвращает основную историю, которую стоит подтолкнуть, или null.
     */
    async leave(sessionId: string, opts: { token?: string } = {}, pre?: Session | null): Promise<{ storyId: string | null }> {
      const session = pre !== undefined ? pre : await repo.getSession(sessionId);
      if (!session) throw new InterviewError("not_found", "Сессия не найдена");
      if (opts.token !== undefined && !(await repo.checkFamilyToken(session.family_id, opts.token))) {
        throw new InterviewError("forbidden", "Ссылка семьи не подходит к этой сессии");
      }
      const state = structuredClone(session.state ?? {}) as SessionState;
      const storyId = state.current_story_id ?? null;
      if (session.ended_at || state.finished || !state.pending_followup || !storyId) return { storyId: null };
      if (state.followup_at !== LEFT_AT) {
        state.followup_at = LEFT_AT;
        await repo.saveState(sessionId, state);
      }
      return { storyId };
    },

    /**
     * «Пропустить» / «вернуться позже» — без уточнений. Если основной ответ уже записан и шли
     * уточнения, «пропустить» означает «хватит уточнять»: ответ засчитывается.
     */
    async skip(sessionId: string, action: "skip" | "later", opts: { token?: string; storyId?: string } = {}, pre?: Session | null): Promise<AnswerResult> {
      const { session, state, question } = await load(sessionId, opts.token, pre);
      kickLateTouch(state, session.family_id); // #711: опоздавшая разметка прошлого ответа
      // #446: сессия ждёт оплату книги — пропускать нечего
      if (await stillLocked(state, session.family_id)) return paywallResult(state, null);
      const name = await storytellerName(session);
      const wasBlockDone = isBlockDone(bank, state, question.block);
      if (action === "skip" && opts.storyId) return skipRecorded(sessionId, { session, state, question, name, wasBlockDone }, opts.storyId);
      const storyId = state.current_story_id ?? null;
      if (action === "skip" && storyId) {
        state.answered_question_ids = addUnique(state.answered_question_ids, question.id);
        state.later_question_ids = removeValue(state.later_question_ids, question.id);
      } else if (action === "skip") {
        state.skipped_question_ids = addUnique(state.skipped_question_ids, question.id);
        state.later_question_ids = removeValue(state.later_question_ids, question.id);
      } else {
        state.later_question_ids = addUnique(state.later_question_ids, question.id);
      }
      return advance(sessionId, state, question, {
        storyteller: name,
        storytellerId: session.storyteller_id,
        bridge: action === "later" ? PHRASES.later : PHRASES.skip,
        storyId,
        wasBlockDone,
        familyId: session.family_id,
      });
    },
  };
}

export type Interview = ReturnType<typeof createInterview>;
