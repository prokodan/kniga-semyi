// Конвейер истории: uploaded → transcribing → editing → translating → ready | failed.
// Один вызов runStep = один шаг (укладывается в лимит функции Vercel 60 с). Какой шаг следующий — решают
// сохранённые данные, а не статус: нет transcript → transcribe, нет text_ru → edit, нет text_ko → translate.
// Поэтому перезапуск (в том числе после failed) не пересчитывает уже сохранённое, а ответы моделей
// дополнительно кэшируются роутером (ai_cache) — повтор не стоит денег.
//
// Договорённости I10 (PR #22):
//  - текстовый ответ приходит с готовым transcript → шаг transcribe пропускается;
//  - голосовой ответ на уточнение (parent_story_id) только расшифровывается и сразу ready, главой не становится.
//
// AiUnavailableError → статус остаётся на шаге, ответ { queued: true, retryInMinutes }. #1914: хранилище записей не
// ответило (StepRetry) — так же. #1925: кончился бюджет ИИ — { queued: true, waiting: "budget" }, дальше раз в час (kick.ts).
// Здесь нет server-only: движок собирается из зависимостей (тесты, симулятор). Боевая сборка — index.ts.
import { isRecipeAnswer } from "@/content/questions/recipe";
import { isKinAnswer } from "@/content/questions/kin";
import { DEFAULT_PROVIDERS } from "@/lib/ai/config";
import type { AiRouter } from "@/lib/ai/router";
import { AiUnavailableError } from "@/lib/ai/types";
import { errorText, isBudgetRefusal, isConsentRefusal } from "@/lib/ai/error-code";
import { bankForPacks, getQuestionBank, type QuestionBank } from "@/lib/interview/bank";
import { SETTLED_CHAPTER_MS } from "@/lib/interview/edited";
import type { BookLang, Story, StoryStatus } from "@/lib/types";
import type { PipelinePatch, PipelineRepo, TextFields } from "./repo";
import { textHash } from "@/lib/book/texts";
import { checkDeferred, needsDeferredCheck } from "./deferred";
import { dictionaryWords } from "./asr";
import { entitiesFromChapter } from "./entities";
import { pendingTranslations, translatingMessage } from "./langs";
import { nativeStoryLang, nativeTargets, type NativeStoryCtx } from "./native";
import { attachChildren, fullSource, represented } from "./sources";
import { PIPELINE_STEPS, StepError, StepRetry, StepSkip, type PipelineStep, type PlannedStory, type StepFn } from "./steps/context";
import { edit } from "./steps/edit";
import { transcribe } from "./steps/transcribe";
import { transcribeBook } from "./steps/transcribe-book";
import { translate } from "./steps/translate";
import { BUDGET_MESSAGE, BUDGET_WAIT, CONSENT_MESSAGE, CONSENT_WAIT, isBudgetWait, isConsentWait, publicError, STORAGE_WAIT } from "./wait-mark";

export { PIPELINE_STEPS, type PipelineStep } from "./steps/context";

export const STEP_STATUS: Record<PipelineStep, StoryStatus> = {
  transcribe: "transcribing",
  transcribe_book: "transcribing", // asr_v2: вторая расшифровка для книги — для семьи это ещё «слушаем и записываем»
  edit: "editing",
  translate: "translating",
};

const STEP_LABEL: Record<PipelineStep, string> = {
  transcribe: "расшифровка",
  transcribe_book: "расшифровка для книги",
  edit: "редактура",
  translate: "перевод",
};

/** Что показать на экране ожидания (I1/I3) */
export const STATUS_MESSAGE: Record<StoryStatus, string> = {
  uploaded: "Запись получена, начинаем",
  transcribing: "Слушаем и записываем рассказ…",
  editing: "Бережно собираем главу…",
  translating: "Переводим главу на корейский…",
  ready: "Глава готова",
  failed: "Не получилось собрать главу",
  skipped: "Вопрос пропущен — глава не собирается",
};

/** #293: подпись статуса по языкам книги — translating «на корейский / на казахский». Языки не известны — STATUS_MESSAGE. */
export function statusMessage(status: StoryStatus, langs?: readonly BookLang[] | null): string {
  return status === "translating" && langs ? translatingMessage(langs) : STATUS_MESSAGE[status];
}

const STEP_FNS: Record<PipelineStep, StepFn> = { transcribe, transcribe_book: transcribeBook, edit, translate };

/** Поля, которые очищаются при пересборке с шага (и всех следующих). */
const STEP_FIELDS: Record<PipelineStep, PipelinePatch> = {
  transcribe: { transcript: null },
  // asr_v2: колонки второй расшифровки чистит rebuild сам и только если они заполнены (без флага патч как раньше)
  transcribe_book: {},
  edit: { text_ru: null, title: null, quote: null, facts: [] },
  translate: { text_ko: null, title_ko: null, quote_ko: null },
};

export type PipelineErrorCode = "not_found" | "forbidden" | "bad_request";

export class PipelineError extends Error {
  constructor(
    readonly code: PipelineErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "PipelineError";
  }
}

export interface StepResult {
  storyId: string;
  /** Шаг уже выполняет другой вызов (аренда step_started_at) — этот ничего не делал */
  running?: boolean;
  /**
   * interview — главу собирать рано: интервью ещё на этом вопросе (уточнения), продолжит ручка интервью.
   * budget (#1925) — кончился бюджет ИИ: глава ждёт, продолжит подстраховка раз в час.
   * consent (#1715) — семья не согласилась на передачу данных за рубеж: рассказ ждёт её решения, так же раз в час.
   */
  waiting?: "interview" | "budget" | "consent";
  status: StoryStatus;
  /** Шаг, выполненный этим вызовом (null — делать было нечего) */
  ran: PipelineStep | null;
  /** Следующий шаг (null — история готова или упала) */
  next: PipelineStep | null;
  done: boolean;
  queued: boolean;
  retryInMinutes?: number;
  /** #98: запись-уточнение пришла после сборки главы — основную пересобираем с edit (её id; дальше её ведёт сервер) */
  rebuildParent?: string;
  error: string | null;
  message: string;
}

/**
 * Следующий нужный шаг по сохранённым данным. #231: `pending_langs` (план перевода по языкам книги) — каких переводов
 * ещё нет; не задан — как до #231 (перевод нужен, пока нет text_ko). Книга «только русский» — перевода нет вовсе.
 */
export function nextStep(
  story: Pick<Story, "transcript" | "text_ru" | "text_ko" | "parent_story_id"> &
    Partial<Pick<Story, "transcript_live" | "audio_url" | "audio_parts" | "status" | "question_id">> & { pending_langs?: readonly BookLang[]; text_lang?: BookLang },
): PipelineStep | null {
  if (!story.transcript?.trim()) return "transcribe";
  if (story.parent_story_id) return null; // ответ на уточнение: только расшифровка
  if (isRecipeAnswer(story.question_id) || isKinAnswer(story.question_id)) return null; // В2a: и ответ родным. Д8b: ответ блока «Рецепт семьи» — только расшифровка, главой не становится
  if (needsBookAsr(story)) return "transcribe_book";
  // Л4e: история на языке рассказа отредактирована, когда есть её оригинал (text_lang) — русского текста у неё может не быть
  if (!story.text_ru && !story.text_lang) return "edit";
  if (story.pending_langs ? story.pending_langs.length > 0 : !story.text_ko) return "translate";
  return null;
}

/**
 * asr_v2 (с 2C-3 — у всех): нужна ли вторая расшифровка для книги — запись одним файлом, главы ещё нет, вторая
 * расшифровка ещё не шла (transcript_live пуст: шаг пишет его и при сбое), история ещё на расшифровке. Пересборка с
 * edit (поздний ответ, правка уточнений) ставит «editing» — старую главу второй расшифровкой не трогаем.
 */
export function needsBookAsr(
  story: Partial<Pick<Story, "transcript_live" | "audio_url" | "audio_parts" | "text_ru" | "parent_story_id" | "status" | "question_id">>,
): boolean {
  if (!story.audio_url || story.audio_parts?.length || story.parent_story_id || story.text_ru || isRecipeAnswer(story.question_id) || isKinAnswer(story.question_id)) return false;
  if (story.transcript_live != null) return false;
  return story.status === undefined || story.status === "uploaded" || story.status === "transcribing";
}

export interface PipelineDeps {
  ai: Pick<AiRouter, "run">;
  repo: PipelineRepo;
  bank?: QuestionBank;
  /** Через сколько минут повторить, если ИИ недоступен */
  retryInMinutes?: number;
  now?: () => number;
  /**
   * Л4e (#1323, флаг book_any_lang): флаги, ступени языков, языки книги и язык рассказа семьи истории — решение, не
   * редактировать ли историю на языке рассказа (lib/pipeline/native.ts). Нет / null / флаг выключен — путь через русский.
   */
  native?: (story: Story) => Promise<NativeStoryCtx | null>;
}

/** Бюджет одного шага на все вызовы ИИ: функция Vercel живёт 60 с, остальное — на чтение аудио и запись. */
export const STEP_BUDGET_MS = 48_000;
/** Аренда шага: пока шаг идёт меньше этого, второй вызов его не дублирует. Больше — функцию убили, можно снова. */
export const STEP_LEASE_MS = 65_000;
/**
 * Сколько ждать интервью перед сборкой главы (пункт 4): глава собирается, когда закрыт минимум полноты,
 * исчерпаны 3 уточнения или вопрос отложен. Разговор бросили на середине — через 20 мин собираем как есть.
 */
export const INTERVIEW_HOLD_MS = 20 * 60_000;
/**
 * #98: запись-уточнение расшифровалась, когда глава уже собрана (интервью не дождалось расшифровки и пошло дальше).
 * Свежую главу (≤ 30 мин) пересобираем с её ответом; старше — только приклеиваем ответ к уточнениям: семья могла
 * уже поправить черновик, его не перетираем (ответ войдёт при следующей пересборке).
 */
export const LATE_CHILD_REBUILD_MS = SETTLED_CHAPTER_MS;

export function createPipeline(deps: PipelineDeps) {
  const { ai, repo } = deps;
  const base = deps.bank ?? getQuestionBank();
  const retryInMinutes = deps.retryInMinutes ?? DEFAULT_PROVIDERS.gemini.cooldown_minutes;
  const now = deps.now ?? Date.now;

  /**
   * #233: банк вопросов семьи (культурные пакеты) — текст вопроса для edit и вопрос отложенного
   * уточнения. Вопроса нет в банке семьи (пакеты сменили после записи) — ищем в банке V0. Сбой — банк V0, как до #233.
   */
  async function bankOf(story: Story): Promise<QuestionBank> {
    if (deps.bank || !repo.culturePacks) return base;
    try {
      const bank = bankForPacks(await repo.culturePacks(story));
      return bank === base ? base : { ...bank, get: (id: string) => bank.get(id) ?? base.get(id) };
    } catch (e) {
      console.warn(`[pipeline] пакеты семьи ${story.id.slice(0, 8)}:`, (e as Error).message);
      return base;
    }
  }

  async function load(storyId: string, token?: string, withPlan = true): Promise<PlannedStory> {
    const story = await repo.getStory(storyId);
    if (!story) throw new PipelineError("not_found", "История не найдена");
    if (token !== undefined && !(await repo.checkFamilyToken(story.family_id, token))) {
      throw new PipelineError("forbidden", "Ссылка семьи не подходит к этой истории");
    }
    return withPlan ? plan(story) : story;
  }

  /** #231: какие переводы главы ещё нужны (языки книги семьи, флаг lang_kk). Сбой — как до #231 (по text_ko). */
  async function plan(story: Story): Promise<PlannedStory> {
    if (!repo.translationPlan || story.parent_story_id || isRecipeAnswer(story.question_id) || isKinAnswer(story.question_id)) return story;
    try {
      const { langs, have } = await repo.translationPlan(story);
      const native = await nativePlan(story, langs);
      if (native) return native;
      return { ...story, pending_langs: pendingTranslations(langs, story, have) };
    } catch (e) {
      console.warn(`[pipeline] языки книги ${story.id.slice(0, 8)}:`, (e as Error).message);
      return story;
    }
  }

  /** Л4e: флаги и языки семьи для решения «на языке рассказа»; сбой — null (путь через русский, как до Л4e). */
  async function nativeCtx(story: Story): Promise<NativeStoryCtx | null> {
    if (!deps.native) return null;
    try {
      return await deps.native(story);
    } catch (e) {
      console.warn(`[pipeline] язык рассказа ${story.id.slice(0, 8)}:`, (e as Error).message);
      return null;
    }
  }

  /**
   * Л4e (#1323): план истории на языке рассказа. Есть оригинал (строка is_original) — переводы с него на языки книги,
   * которых ещё нет; нет оригинала и истории ещё нужен edit — решение, редактировать ли на языке рассказа (native_lang).
   * null — история идёт прежним путём (оригинал — text_ru), план — как до Л4e.
   */
  async function nativePlan(story: Story, langs: BookLang[]): Promise<PlannedStory | null> {
    if (!repo.storyTexts || !repo.saveText) return null;
    const rows = (await repo.storyTexts(story)).filter((r) => r.story_id === story.id);
    const orig = rows.find((r) => r.is_original && r.text?.trim());
    if (!orig) {
      if (story.text_ru || !story.transcript?.trim()) return null; // уже собрана по-русски или ещё нечего решать
      const ctx = await nativeCtx(story);
      const lang = nativeStoryLang(story, ctx);
      return lang && ctx ? { ...story, native_lang: lang, pending_langs: nativeTargets(ctx.langs, lang) } : null;
    }
    const ctx = await nativeCtx(story);
    const book = ctx?.any ? ctx.langs : langs;
    const has = (l: BookLang) => rows.some((r) => r.lang === l && r.text?.trim());
    return {
      ...story,
      text_lang: orig.lang,
      own: { title: orig.title, text: orig.text, quote: orig.quote },
      pending_langs: nativeTargets(book, orig.lang).filter((l) => !has(l)),
      kept_langs: rows.filter((r) => r.origin === "family" || r.origin === "proofread").map((r) => r.lang),
    };
  }

  function result(story: PlannedStory, ran: PipelineStep | null, extra: Partial<StepResult> = {}): StepResult {
    const next = story.status === "failed" || story.status === "skipped" ? null : nextStep(story);
    return {
      storyId: story.id,
      status: story.status,
      ran,
      next,
      done: story.status === "ready",
      queued: false,
      error: publicError(story.error),
      message: STATUS_MESSAGE[story.status],
      ...extra,
    };
  }

  async function save(story: PlannedStory, patch: PipelinePatch): Promise<PlannedStory> {
    await repo.updateStory(story.id, patch);
    return { ...story, ...patch } as PlannedStory;
  }

  /**
   * Выполнить один шаг: `step` — конкретный (он должен быть следующим по данным), без него — следующий нужный.
   * Ничего не делать → история помечается ready (если ещё не).
   * Шаг уже идёт в другом вызове (аренда < 65 с) → { running: true }, ничего не запускаем — без дублей и лишних трат.
   * `restart` — кнопка «Перезапустить сборку»: снять аренду и обнулить счётчик kick-stuck.
   */
  async function runStep(storyId: string, opts: { step?: PipelineStep; token?: string; restart?: boolean } = {}): Promise<StepResult> {
    let story = await load(storyId, opts.token);
    if (story.status === "skipped") return result(story, null); // ответ-отказ: не глава, ничего не делаем
    // #140: ответ засчитали до расшифровки (#107) — теперь расшифровка есть: проверить полноту отдельным вызовом
    // (свои 48 с), глава следующим. Сбой проверки — как до #140: просто собираем главу.
    if (needsDeferredCheck(story)) {
      let deferred = null;
      try {
        deferred = await checkDeferred(story, { ai, bank: await bankOf(story), deadline: now() + STEP_BUDGET_MS, now });
      } catch (e) {
        console.warn(`[pipeline] полнота ${story.id.slice(0, 8)}:`, (e as Error).message);
      }
      try {
        story = await save(story, { deferred_followup: deferred });
        return result(story, null);
      } catch (e) {
        console.warn(`[pipeline] deferred_followup ${story.id.slice(0, 8)}:`, (e as Error).message);
      }
    }
    const step = nextStep(story);
    if (opts.step && opts.step !== step) {
      if (step === null || PIPELINE_STEPS.indexOf(opts.step) < PIPELINE_STEPS.indexOf(step)) {
        throw new PipelineError("bad_request", `Шаг «${STEP_LABEL[opts.step]}» уже выполнен — для пересборки передайте from`);
      }
      throw new PipelineError("bad_request", `Сначала нужен шаг «${STEP_LABEL[step]}»`);
    }
    if (step === null) {
      if (story.status !== "ready" || story.step_started_at) story = await save(story, { status: "ready", error: null, step_started_at: null });
      return result(story, null);
    }
    if (
      step === "edit" &&
      !opts.restart &&
      repo.interviewHold &&
      now() - new Date(story.created_at).getTime() < INTERVIEW_HOLD_MS &&
      (await repo.interviewHold(story, now()))
    ) {
      return result(story, null, { waiting: "interview", next: "edit", message: "Ещё разговариваем об этом — глава соберётся после уточнений" });
    }
    const leased = story.step_started_at ? now() - new Date(story.step_started_at).getTime() < STEP_LEASE_MS : false;
    if (leased && !opts.restart) return result(story, null, { running: true, next: step, message: STATUS_MESSAGE[STEP_STATUS[step]] });

    const started = now();
    const lease = new Date(started).toISOString();
    story = await save(story, {
      status: STEP_STATUS[step],
      error: null,
      step_started_at: lease,
      ...(opts.restart ? { kick_attempts: 0 } : {}),
    });
    /** Пока шаг шёл, его перезапустили (пересборка, кнопка) — наш результат устарел, не перетираем. */
    async function superseded(): Promise<Story | null> {
      const fresh = await repo.getStory(storyId);
      // Сравниваем моменты, а не строки: Postgres отдаёт timestamptz как «…+00:00», а мы пишем «…Z».
      const theirs = fresh?.step_started_at ? new Date(fresh.step_started_at).getTime() : null;
      return fresh && (theirs !== started || fresh.status === "skipped") ? fresh : null;
    }
    try {
      // банк нужен edit (текст вопроса) и расшифровкам основной истории (asr_v2: вопрос в контекст)
      const bank = step === "edit" || (!story.parent_story_id && (step === "transcribe" || step === "transcribe_book")) ? await bankOf(story) : base;
      const patch = await STEP_FNS[step]({ story, ai, repo, bank, deadline: started + STEP_BUDGET_MS });
      const newer = await superseded();
      if (newer) return result(newer, null, { running: Boolean(newer.step_started_at) });
      if (step === "translate" && story.pending_langs) story = { ...story, pending_langs: [] }; // #231: все переводы плана сделаны
      let after = { ...story, ...patch } as PlannedStory;
      // Л4e: оригинал на языке рассказа шаг edit записал строкой story_texts — план заново (переводы с оригинала)
      if (step === "edit" && story.native_lang) after = { ...(await plan(after)), native_lang: undefined };
      const next = nextStep(after);
      story = await save(after, { ...patch, status: next ? STEP_STATUS[next] : "ready", error: null, step_started_at: null });
      // #102: глава собрана — люди, места и слова корё мар в словарь семьи (подсказки следующим главам).
      // Словарь — помощник: его сбой главу не роняет.
      if (step === "edit" && repo.saveEntities) {
        try {
          // #418 (флаг spoken_mixed): у семей с kz / ua — ещё слова пакетов из текста главы (без флага — пусто)
          const mixed = repo.mixedPacks ? await repo.mixedPacks(story).catch(() => null) : null;
          // #800: люди словаря семьи — глава дописывается им, даже если расшифровка записала имя со строчной
          const family = repo.familyEntities ? await repo.familyEntities(story).catch(() => []) : [];
          const people = family.filter((e) => e.kind === "person").map((e) => e.name_ru);
          await repo.saveEntities(story, entitiesFromChapter(story, dictionaryWords(mixed), fullSource(story), people));
        } catch (e) {
          console.warn(`[pipeline] словарь семьи ${story.id.slice(0, 8)}:`, (e as Error).message);
        }
      }
      // #265: древо семьи — в том же шаге, что словарь; сбой главу не роняет
      if (step === "edit" && repo.updateTree) {
        try {
          await repo.updateTree(story);
        } catch (e) {
          console.warn(`[pipeline] древо семьи ${story.id.slice(0, 8)}:`, (e as Error).message);
        }
      }
      const rebuildParent = step === "transcribe" && story.parent_story_id ? await lateChild(story) : null;
      return result(story, step, rebuildParent ? { rebuildParent } : {});
    } catch (e) {
      const newer = await superseded();
      if (newer) return result(newer, null, { running: Boolean(newer.step_started_at) });
      if (e instanceof StepSkip) {
        story = await save(story, { ...e.patch, status: "skipped", error: e.message, step_started_at: null });
        return result(story, step);
      }
      if (isConsentRefusal(e)) {
        // #1715: ничего не сломалось — семья не согласилась или передумала. Рассказ цел, продолжим после согласия
        story = await save(story, { step_started_at: null, error: CONSENT_WAIT });
        return result(story, step, { queued: true, waiting: "consent", next: step, message: CONSENT_MESSAGE });
      }
      if (isBudgetRefusal(e)) {
        // #1925: повторять через минуты бессмысленно — деньги появятся завтра или когда поднимут бюджет. Причина в логе — без текстов
        console.warn(`[pipeline] бюджет ИИ, шаг ${step} ${story.id.slice(0, 8)}: ${errorText(e)}`);
        story = await save(story, { step_started_at: null, error: BUDGET_WAIT });
        return result(story, step, { queued: true, waiting: "budget", next: step, message: BUDGET_MESSAGE });
      }
      if (e instanceof AiUnavailableError || e instanceof StepRetry) {
        // Работа не теряется: статус остаётся на шаге, повторный вызов (экран главы или kick-stuck) продолжит с него.
        if (e instanceof StepRetry) console.warn(`[pipeline] ${story.id.slice(0, 8)}: ${e.message}`);
        story = await save(story, { step_started_at: null, ...(e instanceof StepRetry ? { error: STORAGE_WAIT } : {}) });
        return result(story, step, { queued: true, retryInMinutes, next: step, message: `Глава будет готова примерно через ${retryInMinutes} минут` });
      }
      const reason = e instanceof StepError ? e.message : `Техническая ошибка (${errorText(e)})`; // А1в: код и описание, не текст исключения — в нём бывают куски расшифровки
      story = await save(story, { status: "failed", error: `Шаг «${STEP_LABEL[step]}»: ${reason}`, step_started_at: null });
      return result(story, step);
    }
  }

  /**
   * #98: расшифрована запись-уточнение. Если основная глава уже собрана без неё и интервью её не приклеило —
   * приклеить ответ и (для свежей главы) сбросить главу на edit. Возвращает id основной, если её надо вести дальше.
   */
  async function lateChild(child: Story): Promise<string | null> {
    const loaded = await repo.getStory(child.parent_story_id!);
    // Л4e: у истории на языке рассказа русского текста может не быть — собрана, если есть её оригинал (план)
    const parent: PlannedStory | null = loaded && !loaded.text_ru ? await plan(loaded) : loaded;
    if (!parent || parent.status === "skipped" || (!parent.text_ru && !parent.text_lang)) return null; // глава ещё не собрана — edit приклеит сам
    if (represented(parent.followups ?? [], child)) return null;
    if (repo.interviewHold && (await repo.interviewHold(parent, now()))) return null; // интервью ещё на вопросе — приклеит само
    const { followups } = attachChildren(parent.followups ?? [], [child]);
    // #458: интервью ещё не получило этот ответ, а потом увидит запись уже приклеенной и вопрос не допишет — берём
    // текст уточнения из сессии, иначе плашка «Есть новое дополнение» и пара в главе остаются без вопроса
    const mine = followups.find((f) => f.story_id === child.id);
    if (mine && !mine.question?.trim() && repo.pendingFollowup) {
      try {
        const question = await repo.pendingFollowup(parent, child);
        if (question) mine.question = question;
      } catch (e) {
        console.warn(`[pipeline] вопрос уточнения ${child.id.slice(0, 8)}:`, (e as Error).message);
      }
    }
    // #149: главу поправила семья — тоже только приклеиваем, правку не перетираем (Л4e: правка оригинала на языке рассказа)
    const ownEdited = Boolean(parent.text_lang && parent.kept_langs?.includes(parent.text_lang));
    if (now() - new Date(parent.created_at).getTime() > LATE_CHILD_REBUILD_MS || ownEdited || (await editedByFamily(parent))) {
      await repo.updateStory(parent.id, { followups });
      await markAddition(parent);
      return null;
    }
    const patch: PipelinePatch = { followups, status: STEP_STATUS.edit, error: null, step_started_at: null };
    for (const s of PIPELINE_STEPS.slice(PIPELINE_STEPS.indexOf("edit"))) Object.assign(patch, STEP_FIELDS[s]);
    await repo.updateStory(parent.id, patch);
    // Л4e: оригинал на языке рассказа и его переводы живут только в story_texts — убрать, иначе edit не пойдёт заново
    if (parent.text_lang && repo.dropTranslations) await repo.dropTranslations(parent, { native: true, original: true });
    return parent.id;
  }

  /**
   * #328 (= #320 в интервью): ответ приклеен к уже собранной главе, но в её тексте его нет — отметка для плашки
   * «Есть новое дополнение — пересобрать?» (плашка — за флагом followup_addition). Снимает триггер миграции
   * 20261128160000 при пересборке с edit. Отдельной записью: followups уже сохранены, сбой отметки их не теряет.
   */
  async function markAddition(parent: Story) {
    if (parent.addition_pending) return;
    try {
      await repo.updateStory(parent.id, { addition_pending: true });
    } catch (e) {
      console.warn(`[pipeline] отметка дополнения ${parent.id.slice(0, 8)}:`, (e as Error).message);
    }
  }

  /** #149: семья правила главу в черновике. Сбой — «не правили» (как до #149). */
  async function editedByFamily(story: Story): Promise<boolean> {
    if (!repo.familyEdited) return false;
    try {
      return await repo.familyEdited(story);
    } catch (e) {
      console.warn(`[pipeline] правка семьи ${story.id.slice(0, 8)}:`, (e as Error).message);
      return false;
    }
  }

  /** Пересобрать с шага `from` (и все следующие): например, после новых ответов на уточнения — from: "edit". */
  async function rebuild(storyId: string, from: PipelineStep, opts: { token?: string } = {}): Promise<StepResult> {
    let story = await load(storyId, opts.token);
    if (from === "transcribe" && !story.audio_url) {
      throw new PipelineError("bad_request", "У текстового ответа нет записи — расшифровывать нечего");
    }
    if ((story.parent_story_id || isRecipeAnswer(story.question_id) || isKinAnswer(story.question_id)) && from !== "transcribe") {
      throw new PipelineError("bad_request", "Ответ на уточнение не собирается в главу");
    }
    const patch: PipelinePatch = {};
    for (const s of PIPELINE_STEPS.slice(PIPELINE_STEPS.indexOf(from))) Object.assign(patch, STEP_FIELDS[s]);
    // asr_v2: заново со второй расшифровки — вернуть живую в transcript; с расшифровки — обе заново. Колонки пусты
    // (история до asr_v2) — патч как раньше.
    if (PIPELINE_STEPS.indexOf(from) <= PIPELINE_STEPS.indexOf("transcribe_book") && (story.transcript_live != null || story.asr_unsure != null)) {
      Object.assign(patch, { transcript_live: null, asr_unsure: null });
      const live = story.transcript_live ?? "";
      if (from === "transcribe_book" && live.trim()) patch.transcript = live;
    }
    story = await save(story, { ...patch, status: STEP_STATUS[from], error: null });
    // #231: переводы без колонок (kk) тоже заново — иначе в книге остался бы перевод старого текста
    // Л4e: у истории на языке рассказа — все переводы ИИ, а с edit и раньше — и оригинал (правки семьи — нет, кроме оригинала)
    if (repo.dropTranslations) {
      try {
        const editAgain = PIPELINE_STEPS.indexOf(from) <= PIPELINE_STEPS.indexOf("edit");
        if (story.text_lang) await repo.dropTranslations(story, { native: true, original: editAgain });
        else await repo.dropTranslations(story);
      } catch (e) {
        console.warn(`[pipeline] старые переводы ${story.id.slice(0, 8)}:`, (e as Error).message);
      }
    }
    // Пересборка важнее идущего шага со старыми данными: аренду не ждём.
    return runStep(story.id, { token: opts.token, restart: true });
  }

  /**
   * Л4e (#1322): правка семьи истории на языке рассказа — на любом языке книги, как у глав. Правка оригинала → переводы
   * ИИ заново (правки семьи на других языках остаются, с флажком «проверьте», если оригинал изменился); правка перевода —
   * строка с origin family и хэшем оригинала: перевод ИИ её больше не перетирает. Старая история (оригинал — text_ru) —
   * сюда не идёт: её правит saveDraft (components/draft/save.ts), как раньше.
   */
  async function editText(storyId: string, lang: BookLang, t: TextFields, opts: { token?: string } = {}): Promise<StepResult & { changed: boolean }> {
    const story = await load(storyId, opts.token);
    if (story.parent_story_id) throw new PipelineError("bad_request", "Это ответ на уточнение — правьте основную главу");
    if (!story.text_lang || !story.own || !repo.saveText || !repo.storyTexts) throw new PipelineError("bad_request", "Эта история правится по-русски");
    if (story.status === "transcribing" || story.status === "editing") throw new PipelineError("bad_request", "Глава ещё собирается — откройте правку, когда она будет готова");
    const cur = (await repo.storyTexts(story)).find((r) => r.lang === lang);
    const same = (a: string | null | undefined, b: string | null | undefined) => (a ?? "").trim() === (b ?? "").trim();
    if (cur && same(cur.text, t.text) && same(cur.title, t.title) && same(cur.quote, t.quote)) return { ...result(story, null), changed: false };
    const original = lang === story.text_lang;
    await repo.saveText(story, lang, t, { origin: "family", original, sourceHash: original ? null : textHash(story.own.text) });
    if (!original) return { ...result(story, null), changed: true };
    // новый оригинал — переводы ИИ заново (правки семьи остаются); следующий шаг по данным — translate
    if (repo.dropTranslations) await repo.dropTranslations(story, { native: true });
    await repo.updateStory(story.id, { status: "translating", error: null });
    return { ...(await runStep(story.id, { token: opts.token })), changed: true };
  }

  /** Прогнать все шаги подряд (тесты, симулятор, скрипты). В HTTP — по одному шагу на вызов. */
  async function processStory(storyId: string, opts: { token?: string; maxSteps?: number } = {}): Promise<StepResult> {
    let last: StepResult | null = null;
    for (let i = 0; i < (opts.maxSteps ?? PIPELINE_STEPS.length + 2); i++) {
      last = await runStep(storyId, { token: opts.token });
      if (last.done || last.queued || last.running || last.waiting || last.status === "failed" || last.next === null) break;
    }
    return last!;
  }

  /** Статус и результат для экрана ожидания. */
  async function view(storyId: string, opts: { token?: string } = {}) {
    // экран главы опрашивает часто — без плана языков (#231, лишний запрос); готовой главе шаг не нужен
    const s = await load(storyId, opts.token, false);
    const open = s.status !== "ready" && s.status !== "failed";
    const budget = open && isBudgetWait(s.error);
    const consent = open && isConsentWait(s.error);
    return {
      storyId: s.id,
      status: s.status,
      next: s.status === "failed" || s.status === "skipped" || s.status === "ready" ? null : nextStep(s),
      done: s.status === "ready",
      message: consent ? CONSENT_MESSAGE : budget ? BUDGET_MESSAGE : STATUS_MESSAGE[s.status],
      error: publicError(s.error),
      ...(budget || consent ? { waiting: consent ? ("consent" as const) : ("budget" as const) } : {}),
      isFollowup: Boolean(s.parent_story_id),
      parentStoryId: s.parent_story_id,
      questionId: s.question_id,
      block: s.block,
      transcript: s.transcript,
      text_ru: s.text_ru,
      title: s.title,
      quote: s.quote,
      facts: s.facts,
      text_ko: s.text_ko,
      title_ko: s.title_ko,
      quote_ko: s.quote_ko,
      updatedAt: s.updated_at,
    };
  }

  return { runStep, rebuild, processStory, view, editText };
}

export type Pipeline = ReturnType<typeof createPipeline>;
export type StoryView = Awaited<ReturnType<Pipeline["view"]>>;
