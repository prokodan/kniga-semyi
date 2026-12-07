"use client";
// Интервью голосом: вопрос крупно + озвучка → запись → загрузка → история `uploaded` → следующий вопрос.
// Конвейер I2 гоняем отсюда: POST /api/stories/:id/process по шагу (расшифровка → редактура → перевод),
// пока next !== null и не queued. Очередь вопросов ведёт интервью-агент I10 (/api/sessions): ему нужна
// расшифровка — ждём её недолго и идём дальше (рассказ уже сохранён). Без API интервью — идём по банку сами.
import Link from "next/link";
import { AppHeader } from "@/components/ui/AppHeader";
import { buttonCls, MAIN } from "@/components/ui/Button";
import { cardCls } from "@/components/ui/Card";
import { useCallback, useEffect, useRef, useState } from "react";
import { QUESTIONS } from "@/content/questions/bank";
import { BLOCKS } from "@/content/questions/blocks";
import { clearDraft, postJson, Recorder, UploadError, useLongRecord, type DraftMeta, type Take } from "@/components/recorder";
import { dropMic } from "@/components/recorder/mic";
import { MicHint } from "@/components/recorder/MicHint";
import type { LifeBlock } from "@/lib/types";
import { InterviewProgress } from "../../_ui/InterviewProgress";
import { localProgress, type InterviewProgressView } from "../../_ui/progress-line";
import { finishedProgress, localDoneBlocks } from "./finished-progress";
import { ListenLabel } from "../../_ui/ListenLabel";
import {
  canSpeak,
  speak,
  speakAck,
  stopSpeaking,
  useQuestionVoice,
  useSpeechBlocked,
  useSpeechState,
  useVoiceListening,
  useVoicePreload,
  useVoiceSync,
  voiceStage,
  voiceSyncGate,
  voiceTurnOver,
} from "../../_ui/speak";
import { spokenOfAnswer } from "@/components/recorder/voice-sync";
import { WaitSkip } from "../../_ui/WaitSkip";
import { finishedChapter, type ChapterMode, type ChapterUnit } from "./chapter-unit";
import { SAVED_SHORT, followupBridge, rootQuestion, savedFull } from "./followup-line";
import { QuestionLines, useQuestionLine, type LineLang } from "./question-line";

interface QuestionView {
  id: string;
  block: LifeBlock;
  blockTitle: { ru: string; ko: string };
  ru: string;
  ko: string;
  /** #485: вопрос прозвучал формулировкой, корейская строка — перевод вопроса банка по смыслу */
  koGist?: boolean;
  /** #553: вопрос звучит формулировкой — экран просит её перевод и заменяет им строку «≈» */
  formulated?: boolean;
  /** #553: вопрос банка по-казахски */
  kk?: string;
}

type P = { progress?: InterviewProgressView; storyId?: string | null };
/** #446 (флаг book_assembler): бесплатно — глава «Корни»; дальше — книга через демо-оплату (/checkout/<токен>). */
type BookOffer = { kind: "book"; message: string };
type AnswerResult =
  | ({ type: "followup"; questionId: string; text: string; storyId: string | null } & P)
  | ({ type: "nextQuestion"; question: QuestionView; bridge: string; pause: boolean; offer?: BookOffer } & P)
  | ({ type: "blockDone"; message: string; nextQuestion: QuestionView | null; bridge: string; block?: LifeBlock; blockTitle?: { ru: string; ko: string }; offer?: BookOffer; paywall?: BookOffer } & P)
  | ({ type: "finished"; message: string } & P);

/** #413: ответ POST /api/sessions — новая или продолженная сессия */
type StartResponse = {
  sessionId: string;
  question: QuestionView;
  resumed?: true;
  followup?: { text: string; storyId: string };
  bridge?: string;
  /** #446: сессия ждёт оплату книги — показываем предложение, а не вопрос */
  paywall?: BookOffer;
  /** #894: сессия начата с выбранной главы / вопроса */
  target?: true;
} & P;

interface Current {
  question: QuestionView;
  /** Что показываем и озвучиваем: вопрос или уточнение агента */
  prompt: string;
  kind: "question" | "followup";
  bridge?: string;
  pause?: boolean;
  /** Для уточнения: основная история вопроса — ответ пишется с parent_story_id */
  mainStoryId?: string | null;
  /** #101: прогресс от движка (вопрос N из M в разделе, уточнения) */
  progress?: InterviewProgressView;
  /** #446: must-пункты «Корней» записаны — предложение продолжить книгу над вопросом (разговор не останавливает) */
  offer?: string;
  /** #851 п. 3: для уточнения — вопрос, к которому оно (связка «Это уточнение к вопросу «…»») */
  root?: string;
}

interface StepResult {
  next: string | null;
  queued: boolean;
  running?: boolean;
  status: string;
}

type Phase = "loading" | "ask" | "waiting" | "chapter" | "finished" | "paywall";

// Ждём расшифровку до ~50 с (цепочка моделей transcribe может занять 20–45 с): раньше через 25 с вопрос
// «пропускался» без проверки полноты, и короткий ответ сразу становился главой (пункт 4).
const POLL_TRIES = 20;
const MAX_STEPS = 6;
const POLL_MS = 2500;
// Поправка 02.12 (флаг question_voice): расшифровку ждёт сервер (ручка answer — до 8 с, проверка каждые 300 мс) и
// отвечает сразу, как она готова; экран повторяет через 0,5 с, а не спит 2,5 с. Общий срок ожидания прежний (≈ 50 с).
const ANSWER_WAIT_MS = 8000;
const POLL_FAST_MS = 500;
const POLL_TOTAL_MS = POLL_TRIES * POLL_MS;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function bankView(q: (typeof QUESTIONS)[number]): QuestionView {
  const b = BLOCKS.find((x) => x.id === q.block);
  return { id: q.id, block: q.block, blockTitle: { ru: b?.ru ?? q.block, ko: b?.ko ?? "" }, ru: q.ru, ko: q.ko };
}

const asQuestion = (q: QuestionView, extra: Partial<Current> = {}): Current => ({ question: q, prompt: q.ru, kind: "question", ...extra });

/** #65: что кладём в черновик записи — чтобы восстановленная запись попала к своему вопросу. */
function draftMetaOf(c: Current): DraftMeta {
  return { questionId: c.question.id, block: c.question.block, kind: c.kind, mainStoryId: c.mainStoryId ?? null, prompt: c.prompt.slice(0, 300) };
}

/** Восстановленная запись — ответ на то, что сейчас на экране? */
function sameQuestion(meta: DraftMeta, c: Current): boolean {
  return meta.questionId === c.question.id && meta.kind === c.kind && (meta.mainStoryId ?? null) === (c.mainStoryId ?? null);
}

/** #894 (флаг record_loop): с чего начать запись по выбору семьи — глава или пропущенный вопрос. */
export interface RecordTarget {
  block?: LifeBlock;
  questionId?: string;
  skipped?: boolean;
}

export function RecordFlow(props: {
  token: string;
  /** #894: семья выбрала главу («Дополнить рассказ», «Ответить на пропущенное») или вопрос — новая сессия с него */
  target?: RecordTarget;
  familyId: string;
  storyteller: { id: string; name: string };
  /** Раньше — для полосы «глав начато»; после #101 полосу ведёт прогресс движка. Оставлено для совместимости страницы. */
  initialCovered: LifeBlock[];
  answeredQuestionIds: string[];
  /** #304: корейская строка вопроса и раздела — только у книги с корейским (RU + KR); не задано — как раньше */
  showKo?: boolean;
  /** #553: казахская строка под вопросом — рассказчик говорит по-казахски (флаги book_assembler + spoken_kk) */
  showKk?: boolean;
  /** #413 / #414 п. 5: флаг interview_ux — «Посмотреть главу» после законченной главы, подсказка про микрофон */
  ux?: boolean;
  /** #414 п. 5: что такое глава — история (сейчас) или раздел карты жизни (сборщик #407) */
  chapterMode?: ChapterMode;
  /** Чат T (флаг chapter_fast): глава-раздел собирается за 1–2 минуты — подпись под «Посмотреть главу «…»» */
  chapterFast?: boolean;
  /** #414 п. 5: основные истории рассказчика по порядку записи — номер главы в подписи кнопки */
  chapterIds?: string[];
  /** #572: флаг question_voice — вопрос звучит хорошим голосом (аудио с сервера), не голосом браузера */
  voice?: boolean;
  /** #677 D: флаг long_record — запись до 20 минут, кусок по 5 минут грузится по ходу записи. Без него — 5:00. */
  longRecord?: boolean;
  /** U2: флаг voice_sync (вместе с question_voice) — экран следующего вопроса появляется под голос, без наложений */
  voiceSync?: boolean;
  /**
   * #851 п. 3 (флаг touch_name_guard вместе с multi_topic): над уточнением — «Это уточнение к вопросу «…»», плашка перед
   * ним — «Записали.»; «Спасибо! Рассказ сохранён.» — только перед новым вопросом. Без флага — как было.
   */
  followupLine?: boolean;
}) {
  const { token, familyId, storyteller } = props;
  useQuestionVoice(props.voice, token); // #572
  const sync = Boolean(props.voice && props.voiceSync); // U2
  useVoiceSync(sync);
  const listening = useVoiceListening(); // U2: фразы-ожидания кончились — тихое «Слушаю…»
  const long = useLongRecord({ enabled: Boolean(props.longRecord), token, storytellerId: storyteller.id }); // #677 D
  const showKo = props.showKo ?? true;
  const storageKey = `ks:interview:${storyteller.id}`;
  const draftKey = `story:${storyteller.id}`;

  const [phase, setPhase] = useState<Phase>("loading");
  const [current, setCurrent] = useState<Current | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [take, setTake] = useState(0); // ключ Recorder — новый вопрос = чистая запись
  const recording = useSpeechBlocked(); // #100: идёт запись — «Прослушать вопрос» недоступна
  // #65: готовая, но не отправленная запись — «Пропустить» сначала переспрашивает
  const [pending, setPending] = useState<Take | null>(null);
  const [confirmSkip, setConfirmSkip] = useState<"skip" | "later" | null>(null);
  // #414 п. 5: законченная глава — кнопка «Посмотреть главу» и «Следующий вопрос» (продолжение отложено в then)
  const [chapter, setChapter] = useState<{ unit: ChapterUnit; then: () => void; last: boolean } | null>(null);
  const chapters = useRef<string[]>(props.chapterIds ?? []);
  // #446: бесплатная глава записана, книга не выбрана — экран с кнопкой на демо-оплату
  const [paywall, setPaywall] = useState<string | null>(null);

  const session = useRef<string | null>(null); // null — идём по банку сами
  const targetOnce = useRef<RecordTarget | undefined>(props.target); // #894: выбор семьи — только для первого старта
  const local = useRef<{ done: Set<string>; later: string[] }>({ done: new Set(props.answeredQuestionIds), later: [] });
  const dontWait = useRef(false);
  // #554: пройденные разделы для экрана «Спасибо»: вопроса уже нет, а полоса должна остаться с ✓ (progress последнего ответа)
  const [doneAtEnd, setDoneAtEnd] = useState<InterviewProgressView | null>(null);
  const lastProgress = useRef<InterviewProgressView | null>(null);

  const persist = useCallback(
    (c: Current | null) => {
      try {
        if (session.current && c) localStorage.setItem(storageKey, JSON.stringify({ sessionId: session.current, current: c }));
        else localStorage.removeItem(storageKey);
      } catch {
        /* приватный режим Safari — просто не запоминаем */
      }
    },
    [storageKey],
  );

  const show = useCallback(
    (c: Current | null, msg?: string | null, end?: InterviewProgressView | null) => {
      setMessage(msg ?? null);
      setPending(null);
      setConfirmSkip(null);
      setChapter(null);
      if (c?.progress) lastProgress.current = c.progress;
      if (!c) {
        setDoneAtEnd(finishedProgress(end, lastProgress.current));
        setCurrent(null);
        setPhase("finished");
        persist(null);
        return;
      }
      setCurrent(c);
      setPhase("ask");
      setTake((n) => n + 1);
      persist(c);
    },
    [persist],
  );

  /** #446: вместо вопроса — предложение выбрать книгу. Место в интервью помнит сервер: после оплаты продолжим с него. */
  const showPaywall = useCallback(
    (text: string) => {
      stopSpeaking();
      setMessage(null);
      setPending(null);
      setConfirmSkip(null);
      setChapter(null);
      setCurrent(null);
      setPaywall(text);
      setPhase("paywall");
      persist(null);
    },
    [persist],
  );

  /** Следующий вопрос по банку без агента (запасной путь). */
  const nextLocal = useCallback(
    (msg?: string | null) => {
      const { done, later } = local.current;
      const q = QUESTIONS.find((x) => !done.has(x.id) && !later.includes(x.id)) ?? QUESTIONS.find((x) => later.includes(x.id) && !done.has(x.id));
      if (q) local.current.later = later.filter((id) => id !== q.id);
      show(
        q ? asQuestion(bankView(q), { progress: localProgress(QUESTIONS, done, q) }) : null,
        msg ?? (q ? null : "Все вопросы позади — спасибо вам огромное!"),
        q ? null : { doneBlocks: localDoneBlocks(QUESTIONS, done) },
      );
    },
    [show],
  );

  const applyNow = useCallback(
    (r: AnswerResult, prev: Current) => {
      switch (r.type) {
        case "followup": {
          // #851 п. 3: связка к вопросу, а не к прошлому уточнению — второе уточнение подряд ссылается на тот же вопрос
          const root = prev.kind === "followup" ? (prev.root ?? rootQuestion(prev.question.ru, prev.question.ru)) : rootQuestion(prev.prompt, prev.question.ru);
          return show({
            question: prev.question,
            prompt: r.text,
            kind: "followup",
            mainStoryId: r.storyId ?? prev.mainStoryId ?? null,
            progress: r.progress ?? prev.progress,
            ...(props.followupLine ? { root, bridge: followupBridge(root) } : {}),
          });
        }
        case "nextQuestion":
          return show(asQuestion(r.question, { bridge: r.bridge, pause: r.pause, progress: r.progress, offer: r.offer?.message }));
        case "blockDone":
          if (r.paywall) return showPaywall(r.paywall.message);
          return show(r.nextQuestion ? asQuestion(r.nextQuestion, { bridge: r.bridge, progress: r.progress, offer: r.offer?.message }) : null, r.message, r.progress);
        case "finished":
          return show(null, r.message, r.progress);
      }
    },
    [show, showPaywall, props.followupLine],
  );

  /** Номер главы-истории у рассказчика по порядку записи; null — не знаем (запись не с этой страницы и не из списка). */
  const chapterNumber = useCallback((id: string | null): number | null => {
    const i = id ? chapters.current.indexOf(id) : -1;
    return i >= 0 ? i + 1 : null;
  }, []);

  /**
   * Ответ интервью → экран. #414 п. 5 (флаг interview_ux): глава закончена — сначала «Посмотреть главу», следующий вопрос
   * — по кнопке. `recorded` — основная история вопроса, который закрыли (сервер её не вернёт, пока идёт расшифровка).
   */
  const apply = useCallback(
    (r: AnswerResult, prev: Current, recorded: { storyId: string | null } = { storyId: null }, gated = false) => {
      if (props.ux && r.type !== "followup") {
        const id = r.storyId ?? recorded.storyId;
        const mode = props.chapterMode ?? "story";
        const unit = finishedChapter(
          { type: r.type, storyId: r.storyId ?? null, pause: r.type === "nextQuestion" ? r.pause : false, block: r.type === "blockDone" ? (r.block ?? prev.question.block) : undefined, blockTitle: r.type === "blockDone" ? (r.blockTitle ?? prev.question.blockTitle) : undefined },
          { mode, token, storyId: recorded.storyId, number: mode === "story" ? chapterNumber(id) : null, fast: props.chapterFast },
        );
        if (unit) {
          stopSpeaking();
          setMessage(null);
          setChapter({ unit, then: () => applyNow(r, prev), last: r.type === "finished" });
          setPhase("chapter");
          return;
        }
      }
      // U2 (флаг voice_sync): ответ после «Отправить» — экран меняем, когда готов звук мостика и стихла фраза-ожидание
      const spoken = gated && sync ? spokenOfAnswer(r) : null;
      if (spoken) return void voiceSyncGate(spoken.text, spoken.bridge).then(() => applyNow(r, prev));
      applyNow(r, prev);
    },
    [applyNow, chapterNumber, props.chapterMode, props.chapterFast, props.ux, sync, token],
  );

  const sessionCall = useCallback(
    async (path: string, body: Record<string, unknown>) => postJson<AnswerResult>(`/api/sessions/${session.current}/${path}`, token, body),
    [token],
  );

  /** Сессия кончилась или потерялась — начинаем новую. */
  const isGone = (e: unknown) => {
    const err = e as { status?: number; code?: string };
    return err.status === 404 || err.code === "finished";
  };

  /** Сохранённое на этом устройстве место (до #413 — единственный способ продолжить). */
  const stored = useCallback((): { sessionId: string; current: Current } | null => {
    try {
      const raw = localStorage.getItem(storageKey);
      const v = raw ? (JSON.parse(raw) as { sessionId: string; current: Current }) : null;
      return v?.sessionId && v.current?.question?.id ? v : null;
    } catch {
      return null; // битое значение / приватный режим
    }
  }, [storageKey]);

  // #413: место в интервью знает сервер, а не телефон: POST /api/sessions продолжает открытую сессию рассказчика
  // (висящее уточнение / текущий вопрос) — с любого устройства. Сервер недоступен — место из localStorage, иначе банк.
  const start = useCallback(async () => {
    try {
      const target = targetOnce.current;
      const res = await postJson<StartResponse>("/api/sessions", token, { familyId, storytellerId: storyteller.id, mode: "family", ...(target ? { target } : {}) });
      session.current = res.sessionId;
      if (target) {
        // #894: выбор отработал один раз — перезагрузка и повтор после сбоя продолжают эту сессию, а не начинают заново
        targetOnce.current = undefined;
        try {
          window.history.replaceState(null, "", `/record/${encodeURIComponent(token)}?resume=1`);
        } catch {
          /* старый браузер — адрес остаётся */
        }
      }
      if (res.paywall) return showPaywall(res.paywall.message);
      if (res.resumed) {
        if (res.followup) {
          return show({ question: res.question, prompt: res.followup.text, kind: "followup", mainStoryId: res.followup.storyId, bridge: res.bridge, progress: res.progress });
        }
        return show(asQuestion(res.question, { bridge: res.bridge, progress: res.progress }));
      }
      let c = asQuestion(res.question, { progress: res.progress });
      // Новая сессия начинает с первого вопроса — пролистываем те, на которые уже есть рассказы.
      // #894: вопрос, выбранный семьёй («Дополнить рассказ»), не пролистываем — он выбран нарочно.
      for (let i = 0; !res.target && i < QUESTIONS.length && local.current.done.has(c.question.id); i++) {
        const r = await sessionCall("skip", { action: "skip" });
        if (r.type === "nextQuestion") c = asQuestion(r.question, { progress: r.progress });
        else if (r.type === "blockDone" && r.nextQuestion) c = asQuestion(r.nextQuestion, { progress: r.progress });
        else return apply(r, c);
      }
      show(c);
    } catch (e) {
      const keep = stored();
      if (keep) {
        session.current = keep.sessionId;
        return show(keep.current);
      }
      console.warn("[record] интервью-агент недоступен, идём по банку:", e instanceof Error ? e.message : e);
      session.current = null;
      nextLocal();
    }
  }, [apply, familyId, nextLocal, sessionCall, show, showPaywall, stored, storyteller.id, token]);

  useEffect(() => {
    const t = setTimeout(() => void start(), 0); // после первой отрисовки: localStorage есть только в браузере
    return () => {
      clearTimeout(t);
      stopSpeaking();
    };
  }, [start]);

  // #413: ушли с экрана записи — микрофон гасим сразу (между вопросами он остаётся включённым, см. components/recorder/mic.ts)
  useEffect(() => () => dropMic(), []);

  // #321: закрыли страницу (или ушли в другое приложение) на уточнении — сказать серверу, чтобы глава не ждала
  // 5 мин: sendBeacon доходит и из закрывающейся вкладки. Вернулись и ответили — глава пересоберётся с ответом.
  const onFollowup = phase === "ask" && current?.kind === "followup";
  useEffect(() => {
    if (!onFollowup) return;
    const leave = () => {
      if (!session.current) return;
      const url = `/api/sessions/${encodeURIComponent(session.current)}/leave`;
      const body = JSON.stringify({ token }); // text/plain: beacon без заголовков и без preflight
      try {
        if (navigator.sendBeacon?.(url, body)) return;
      } catch {
        // нет beacon — ниже fetch keepalive
      }
      void fetch(url, { method: "POST", body, keepalive: true }).catch(() => {});
    };
    const onHidden = () => {
      if (document.visibilityState === "hidden") leave();
    };
    window.addEventListener("pagehide", leave);
    document.addEventListener("visibilitychange", onHidden);
    return () => {
      window.removeEventListener("pagehide", leave);
      document.removeEventListener("visibilitychange", onHidden);
    };
  }, [onFollowup, token]);

  // #169: каждый новый вопрос озвучивается сам, один раз (ключ — текст, а не объект вопроса). Браузер не дал звук
  // без нажатия — через ~1 с кнопка становится «▶ Прослушать вопрос» (useSpeechState → blocked).
  const questionText = current && phase === "ask" ? [current.bridge, current.prompt].filter(Boolean).join(" ") : null;
  const questionBridge = current && phase === "ask" ? (current.bridge ?? null) : null; // #593: мостик — отдельным запросом
  const speech = useSpeechState();
  const speechBlocked = Boolean(questionText) && speech.status === "blocked" && speech.text === questionText;
  useEffect(() => {
    if (questionText) speak(questionText, { auto: true, bridge: questionBridge });
  }, [questionText, questionBridge]);
  useVoicePreload(props.voice, token, () => session.current, questionText); // #572: пока отвечают — качаем следующий вопрос
  // #553: строка под вопросом — перевод формулировки (после показа вопроса; до него — «≈» и вопрос банка)
  const lineLangs: LineLang[] = [...(showKo ? (["ko"] as const) : []), ...(props.showKk ? (["kk"] as const) : [])];
  const line = useQuestionLine({
    token,
    sessionId: () => session.current,
    question: current?.question ?? null,
    prompt: current?.prompt ?? null,
    active: phase === "ask" && current?.kind === "question",
    langs: lineLangs,
  });

  /** Конвейер I2 по шагам. Ошибки не мешают интервью: история перезапускается с того же шага позже. */
  const drive = useCallback(
    async (storyId: string, from?: "edit") => {
      for (let i = 0; i < MAX_STEPS; i++) {
        try {
          const r = await postJson<StepResult>(`/api/stories/${storyId}/process`, token, i === 0 && from ? { from } : {});
          // running — шаг уже ведёт сервер (цепочка after() в /process): дальше он сам, экран можно закрыть
          if (!r.next || r.queued || r.running || r.status === "failed") return;
        } catch (e) {
          console.warn("[record] конвейер:", e instanceof Error ? e.message : e);
          return;
        }
      }
    },
    [token],
  );

  // Главу после уточнений собирает сервер (/api/sessions/:id/answer → releaseAfterInterview), здесь ничего не нужно.

  /** После сохранения рассказа — запустить конвейер и спросить агента, что дальше. */
  async function advanceAfter(storyId: string, prev: Current) {
    const recorded = { storyId: prev.kind === "followup" ? (prev.mainStoryId ?? null) : storyId };
    // новая основная история — новая глава рассказчика (номер для «Посмотреть вторую главу»)
    if (prev.kind === "question" && !chapters.current.includes(storyId)) chapters.current = [...chapters.current, storyId];
    void drive(storyId);
    if (!session.current) {
      local.current.done.add(prev.question.id);
      if (props.followupLine) setSaved(savedFull(prev.kind));
      return nextLocal();
    }
    dontWait.current = false;
    try {
      const t0 = Date.now();
      // с хорошим голосом — по времени (запрос сам ждёт до 8 с), без него — 20 опросов по 2,5 с, как было
      for (let i = 0; (props.voice ? Date.now() - t0 < POLL_TOTAL_MS : i < POLL_TRIES) && !dontWait.current; i++) {
        try {
          const r = await sessionCall("answer", props.voice ? { storyId, waitMs: ANSWER_WAIT_MS } : { storyId });
          voiceStage("text"); // замер: ответ интервью пришёл; фразы-ожидания «до текста» больше не нужны
          // #851 п. 3: перед уточнением — «Записали.», перед новым вопросом — полная плашка
          if (props.followupLine) setSaved(r.type === "followup" ? SAVED_SHORT : savedFull(prev.kind));
          return apply(r, prev, recorded, true);
        } catch (e) {
          if ((e as { code?: string }).code !== "not_ready") throw e;
          await sleep(props.voice ? POLL_FAST_MS : POLL_MS);
        }
      }
      // Расшифровки пока нет (I2) — рассказ сохранён: засчитываем его ответом (#107) и идём дальше без уточнений.
      const skipped = await sessionCall("skip", { action: "skip", storyId });
      voiceStage("text");
      if (props.followupLine) setSaved(savedFull(prev.kind));
      apply(skipped, prev, recorded, true);
    } catch (e) {
      if (isGone(e)) {
        persist(null);
        session.current = null;
        local.current.done.add(prev.question.id);
        setPhase("loading");
        return void start();
      }
      console.warn("[record] агент не ответил, идём по банку:", e instanceof Error ? e.message : e);
      if (props.followupLine) setSaved(savedFull(prev.kind));
      session.current = null;
      local.current.done.add(prev.question.id);
      nextLocal();
    }
  }

  async function onSend(t: Take, onProgress: (p: number) => void) {
    if (!current) return;
    stopSpeaking();
    speakAck(); // #593: сразу короткий отклик («Спасибо.»), пока идут расшифровка и выбор следующего вопроса
    setError(null);
    const prev = current;
    // #677 D (флаг long_record): у записи частями ранние части уже на сервере — ждём только последнюю
    const { path, parts } = await long.upload(t, onProgress).catch((e: unknown) => {
      voiceTurnOver(); // не загрузилось — следующего вопроса не будет, фразы-ожидания не нужны
      throw e;
    });
    voiceStage("upload"); // замер по этапам: запись загружена
    // #65: восстановленная запись к другому вопросу (интервью ушло дальше) — сохраняем к её вопросу, этот остаётся
    if (t.restored && !sameQuestion(t.restored, prev)) {
      const m = t.restored;
      const str = (v: unknown) => (typeof v === "string" && v ? v : null);
      const { storyId } = await postJson<{ storyId: string }>("/api/stories", token, {
        storytellerId: storyteller.id,
        path,
        ...(parts ? { parts } : {}),
        questionId: str(m.questionId),
        block: str(m.block),
        durationSec: t.durationSec || null,
        sessionId: null,
        parentStoryId: m.kind === "followup" ? str(m.mainStoryId) : null,
      });
      void drive(storyId);
      voiceTurnOver(); // запись — к другому вопросу: этот остаётся на экране, нового не будет
      await clearDraft(draftKey); // до новой чистой записи: она не должна снова найти этот черновик
      setSaved(str(m.prompt) ? `Спасибо! Запись к вопросу «${str(m.prompt)}» сохранена.` : "Спасибо! Запись сохранена.");
      setPending(null);
      setTake((n) => n + 1); // чистая запись для вопроса на экране
      return;
    }
    const { storyId } = await postJson<{ storyId: string }>("/api/stories", token, {
      storytellerId: storyteller.id,
      path,
      ...(parts ? { parts } : {}),
      questionId: prev.question.id,
      block: prev.question.block,
      durationSec: t.durationSec || null,
      sessionId: session.current,
      parentStoryId: prev.kind === "followup" ? (prev.mainStoryId ?? null) : null,
    }).catch((e: unknown) => {
      voiceTurnOver(); // история не создалась — следующего вопроса не будет
      throw e;
    });
    // #851 п. 3: с флагом плашку ставит ответ интервью (уточнение или новый вопрос) — пока ждём, её нет
    setSaved(props.followupLine ? null : savedFull(prev.kind));
    setPhase("waiting");
    void advanceAfter(storyId, prev);
  }

  async function skip(action: "skip" | "later", confirmed = false) {
    if (!current || recording) return;
    if (pending && !confirmed) return setConfirmSkip(action);
    if (pending) await clearDraft(draftKey);
    setPending(null);
    setConfirmSkip(null);
    stopSpeaking();
    setSaved(null);
    setError(null);
    const prev = current;
    if (!session.current) {
      if (action === "skip") local.current.done.add(prev.question.id);
      else local.current.later.push(prev.question.id);
      return nextLocal(action === "later" ? "Хорошо, вернёмся к этому позже." : null);
    }
    setPhase("loading");
    try {
      const r = await sessionCall("skip", { action });
      // «хватит уточнять» на уточнении — глава по основной истории закончена (#414 п. 5)
      apply(r, prev, { storyId: prev.kind === "followup" ? (prev.mainStoryId ?? null) : null }); // фразу «вернёмся позже» агент отдаёт в bridge
    } catch (e) {
      if (isGone(e)) {
        persist(null);
        setPhase("loading");
        return void start();
      }
      setError(e instanceof UploadError ? e.message : "Не получилось перейти к другому вопросу. Попробуйте ещё раз.");
      setPhase("ask");
    }
  }

  function listen() {
    if (!current || recording) return;
    speak([current.bridge, current.prompt].filter(Boolean).join(" "), { bridge: current.bridge });
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col gap-5 px-5 py-6">
      <AppHeader back={{ href: `/f/${token}`, label: "← К книге" }}>
        <InterviewProgress
          current={current && phase !== "finished" ? { block: current.question.block, title: current.question.blockTitle.ru } : null}
          progress={current?.progress ?? (phase === "finished" ? doneAtEnd : null)}
          kind={current?.kind ?? "question"}
          showLine={phase === "ask"}
        />
      </AppHeader>

      {saved && phase !== "loading" && <p className={cardCls("paper", "sm", "text-success", "border-success/40")}>{saved}</p>}
      {message && <p className={cardCls("deep", "md", "text-ink")}>{message}</p>}
      {error && <p className={cardCls("paper", "md", "text-danger", "border-danger/40")}>{error}</p>}

      {phase === "loading" && <p className="text-elder text-muted">Готовим вопрос…</p>}

      {phase === "waiting" && (
        <div className={cardCls("deep", "md", "flex flex-col gap-4")}>
          <p className="text-elder">Слушаем ваш рассказ и готовим следующий вопрос…</p>
          {/* U2 (флаг voice_sync): фразы-ожидания кончились — тишина и тихий индикатор */}
          {listening && (
            <p data-voice-listening className="text-center text-muted" aria-live="polite">
              Слушаю…
            </p>
          )}
          {/* #630 (б): с флагом question_voice кнопка появляется через ≈ 10 с ожидания, до этого — индикатор */}
          <WaitSkip
            voice={Boolean(props.voice)}
            onSkip={() => {
              dontWait.current = true;
            }}
            className={buttonCls("secondary")}
          />
        </div>
      )}

      {phase === "chapter" && chapter && (
        <section className={cardCls("paper", "md", "flex flex-col gap-4")} aria-labelledby="chapter-done">
          <h2 id="chapter-done" className="font-serif text-2xl">
            {chapter.unit.lead}
          </h2>
          <p className="text-ink-soft">{chapter.unit.note ?? "Глава соберётся за минуту-другую — её можно открыть сейчас и подождать на её странице."}</p>
          <Link href={chapter.unit.href} className={`button ${buttonCls("primary", "lg", MAIN)}`}>
            {chapter.unit.label}
          </Link>
          <button type="button" onClick={chapter.then} className={buttonCls("secondary")}>
            {chapter.last ? "Дальше" : "Следующий вопрос"}
          </button>
        </section>
      )}

      {phase === "paywall" && (
        <section className={cardCls("paper", "md", "flex flex-col gap-4")} aria-labelledby="paywall-title">
          <h2 id="paywall-title" className="font-serif text-2xl">
            Глава «Корни» записана
          </h2>
          <p className="text-elder text-ink">{paywall}</p>
          <Link href={`/checkout/${token}?from=record`} className={`button ${buttonCls("primary", "lg", MAIN)}`}>
            Выбрать книгу
          </Link>
          <Link href={`/f/${token}`} className={buttonCls("secondary")}>
            Посмотреть главу «Корни»
          </Link>
          <p className="text-sm text-muted">После выбора книги нажмите «Продолжить запись» — продолжим с того же места.</p>
        </section>
      )}

      {phase === "finished" && (
        <div className="flex flex-col gap-4">
          <p className="font-serif text-2xl">Спасибо, {storyteller.name}!</p>
          <Link href={`/f/${token}`} className={`button ${buttonCls("primary", "lg", MAIN)}`}>
            К книге
          </Link>
        </div>
      )}

      {phase === "ask" && current && (
        <>
          {current.offer && current.kind === "question" && (
            <aside className={cardCls("paper", "md", "flex flex-col gap-3")} aria-label="Продолжить книгу">
              <p className="text-ink">{current.offer}</p>
              <Link href={`/checkout/${token}?from=record`} className={buttonCls("secondary", "md", "font-semibold text-seal", "border-seal")}>
                Выбрать книгу
              </Link>
            </aside>
          )}
          <section className="flex flex-col gap-3">
            <p className="text-sm text-muted">
              {current.question.blockTitle.ru}
              {showKo && current.question.blockTitle.ko && <span lang="ko"> · {current.question.blockTitle.ko}</span>}
            </p>
            {current.bridge && <p className="text-ink-soft italic">{current.bridge}</p>}
            {current.pause && (
              <p className={cardCls("paper", "sm", "text-ink-soft", "border-jade/40")}>
                Можно передохнуть. Если тема тяжёлая — нажмите «Вернуться позже».
              </p>
            )}
            <h1 className="font-serif text-elder leading-snug sm:text-kiosk">{current.prompt}</h1>
            {/* #233: корейская строка — только у семей с пакетом корё-сарам (у остальных банк отдаёт ko пустым); #304 — и с корейским в книге */}
            {/* #553: вопрос звучит формулировкой — сначала «≈» и вопрос банка, потом перевод самой формулировки */}
            {current.kind === "question" && <QuestionLines question={current.question} line={line} langs={lineLangs} />}
            {canSpeak() && (
              <button
                type="button"
                onClick={listen}
                disabled={recording}
                title={recording ? "Во время записи вопрос не озвучивается" : undefined}
                className={`press rounded-button disabled:opacity-50 ${
                  // #413: телефон не дал включить звук сам (iPhone Safari без нажатия) — большая заметная кнопка, а не тишина
                  // #556: с хорошим голосом (флаг) — ещё крупнее, для пожилого человека (≥ 56 px); звучит файл, не голос браузера
                  speechBlocked
                    ? `w-full bg-seal px-6 py-4 font-semibold text-paper shadow-card ${props.voice ? "min-h-16 text-elder" : "min-h-14 text-lg"}`
                    : "min-h-12 self-start border border-line bg-paper px-5 py-3 active:bg-paper-deep"
                }`}
              >
                <ListenLabel speech={speech} text={questionText} blocked="▶ Прослушать вопрос" idle="🔊 Прослушать вопрос" />
              </button>
            )}
            {canSpeak() && speechBlocked && <p className="-mt-1 text-sm text-muted">Нажмите — и вопрос прозвучит.</p>}
          </section>

          {pending?.restored && !sameQuestion(pending.restored, current) && typeof pending.restored.prompt === "string" && (
            <p className={cardCls("deep", "md", "text-ink-soft")}>Эта запись — ответ на вопрос «{pending.restored.prompt}». Она сохранится к нему.</p>
          )}

          {props.ux && <MicHint />}

          <Recorder key={take} {...long.recorder} onSend={onSend} sendLabel="Отправить рассказ" draftKey={draftKey} draftMeta={draftMetaOf(current)} onTakeChange={setPending} />

          {confirmSkip ? (
            <div className={cardCls("paper", "md", "mt-2 flex flex-col gap-3", "border-warning/40")} role="alertdialog" aria-label="Запись не отправлена">
              <p className="text-ink">Запись не отправлена. {confirmSkip === "later" ? "Вернуться к вопросу позже" : "Пропустить вопрос"} и удалить её?</p>
              <div className="grid grid-cols-2 gap-3">
                <button type="button" onClick={() => setConfirmSkip(null)} className={buttonCls("primary")}>
                  Нет, отправлю
                </button>
                <button type="button" onClick={() => void skip(confirmSkip, true)} className={buttonCls("secondary", "md", "text-ink-soft")}>
                  Да, удалить
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {/* D2: «Пропустить» и «Вернуться позже» — тихие кнопки (текстом), второй план после записи */}
              {/* #65: во время записи пропустить нельзя — иначе запись сбрасывалась */}
              <button
                type="button"
                onClick={() => void skip("skip")}
                disabled={recording}
                className={buttonCls("quiet")}
              >
                Пропустить
              </button>
              <button
                type="button"
                onClick={() => void skip("later")}
                disabled={recording}
                className={buttonCls("quiet")}
              >
                Вернуться позже
              </button>
              {recording && <p className="col-span-2 text-sm text-muted">Идёт запись — чтобы перейти к другому вопросу, сначала нажмите «Готово».</p>}
            </div>
          )}
        </>
      )}
    </main>
  );
}
