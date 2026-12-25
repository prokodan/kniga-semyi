"use client";
// Сессия киоска: на ландшафтном планшете (lg) — две колонки без прокрутки, на телефоне и планшете стоя — одна
// колонка с прокруткой (#200): согласие галочкой (+ галочка «в архив АКНЦ») →
// вопросы крупно с озвучкой → запись → следующий вопрос. Запись и загрузка — общие компоненты I1
// (components/recorder) и те же ручки семьи (/api/upload-url, /api/consent/agree, /api/stories) по токену семьи,
// который сервер отдаёт только вошедшему по PIN планшету. Интервью-агент I10 — /api/sessions с mode = 'kiosk'
// и volunteer_id; интервью по костяку ведёт только сервер — недоступен, экран «Попробовать ещё раз».
// Чат 2C-7: веток «выкл» нет — хороший голос (#572), экран под голос (U2), запись до 20 минут (#677 D), согласие галочкой
// и интервью по костяку (#587) у всех; голосового согласия и банка v1 на планшете больше нет.
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Recorder, useLongRecord, usePostJson, type Take } from "@/components/recorder";
import type { BookPlan, LifeBlock } from "@/lib/types";
import { InterviewProgress } from "@/app/(family)/_ui/InterviewProgress";
import type { InterviewProgressView } from "@/app/(family)/_ui/progress-line";
import { ListenLabel } from "@/app/(family)/_ui/ListenLabel";
import {
  canSpeak,
  setSpeechLang,
  speak,
  speakAck,
  stopSpeaking,
  useQuestionVoice,
  useSpeechBlocked,
  useSpeechState,
  useVoicePreload,
  useVoiceListening,
  useVoiceSync,
  voiceStage,
  voiceSyncGate,
  voiceTurnOver,
} from "@/app/(family)/_ui/speak";
import { spokenOfAnswer } from "@/components/recorder/voice-sync";
import { WaitSkip } from "@/app/(family)/_ui/WaitSkip";
import { spokenPrompt } from "@/app/(family)/record/[token]/kk-voice";
import { QuestionLines, useQuestionLine, type LineLang } from "@/app/(family)/record/[token]/question-line";
import { ConsentCheck } from "@/components/legal/ConsentCheck";
import { CrossBorderCheck, type CrossBorderText } from "@/components/legal/CrossBorderCheck";
import { agreesWord } from "@/lib/consent/rules";
import { AppHeader } from "@/components/ui/AppHeader";
import { cardCls } from "@/components/ui/Card";
import { kDark, kGhost, kioskPost, kPrimary, kQuiet, kRecorderWrap } from "./ui";
import { DOT, KV3, KV3_CONSENT, KV3_RECORDER, KV3_TEXT } from "./v3";
import { cardCls as cardV3 } from "@/components/ui/v3/Card";
import { useCenterName } from "@/components/center/CenterName";
import { clearDraft } from "@/components/recorder/draft";
import { ASK_FIT, useAskFit } from "@/components/recorder/ask-fit";
import { tabletDraft } from "@/lib/centers/kiosk/pass";
import { useT } from "@/lib/i18n/client";
import { blockNameIn } from "@/lib/i18n/tails";
import type { Key, Vars } from "@/lib/i18n/translate";
import { errorText } from "@/lib/net-error";
import { FailNote } from "@/components/ui/form";
import type { TabletAsk } from "@/lib/centers/kiosk/ask";
import { CenterConsent } from "./center/CenterConsent";
import { Done } from "./center/Done";

/** Название раздела: движок отдаёт его на языках сайта (как экрану записи семьи) */
type BlockTitleView = { ru: string; ko: string; kk?: string; en?: string; uk?: string; tr?: string };

interface QuestionView {
  id: string;
  block: LifeBlock;
  blockTitle: BlockTitleView;
  ru: string;
  ko: string;
  /** #485: вопрос прозвучал формулировкой, корейская строка — перевод вопроса банка по смыслу */
  koGist?: boolean;
  /** #1840: вопрос банка по-казахски — строка под вопросом на планшете центра */
  kk?: string;
  /** #553: вопрос звучит формулировкой — экран просит её перевод и заменяет им строку «≈» */
  formulated?: boolean;
}

type P = { progress?: InterviewProgressView };
type AnswerResult =
  | ({ type: "followup"; questionId: string; text: string; storyId: string | null } & P)
  | ({ type: "nextQuestion"; question: QuestionView; bridge: string; pause: boolean } & P)
  | ({ type: "blockDone"; message: string; nextQuestion: QuestionView | null; bridge: string } & P)
  | ({ type: "finished"; message: string } & P);

interface Current {
  question: QuestionView;
  prompt: string;
  kind: "question" | "followup";
  bridge?: string;
  pause?: boolean;
  mainStoryId?: string | null;
  /** #101: прогресс от движка (вопрос N из M в разделе, уточнения) */
  progress?: InterviewProgressView;
}

type Phase = "consent" | "loading" | "ask" | "waiting" | "finished" | "offline";

const POLL_TRIES = 6;
const POLL_MS = 2500;
// Поправка 02.12: расшифровку ждёт сервер (ручка answer — до 8 с, проверка каждые 300 мс) и
// отвечает сразу, как она готова; экран повторяет через 0,5 с, а не спит 2,5 с. Общий срок ожидания прежний (≈ 50 с).
const ANSWER_WAIT_MS = 8000;
const POLL_FAST_MS = 500;
const POLL_TOTAL_MS = POLL_TRIES * POLL_MS;
const MAX_STEPS = 6;
/** Повторный приход: сколько уже рассказанных вопросов пролистать (раньше — длина банка v1). */
const MAX_SKIP_ON_RESUME = 60;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const asQuestion = (q: QuestionView, extra: Partial<Current> = {}): Current => ({ question: q, prompt: q.ru, kind: "question", ...extra });

/** #553: киоск АКНЦ показывает корейскую строку (казахской на киоске нет). */
const KIOSK_LINE_LANGS = ["ko"] as const;

export interface KioskSessionProps {
  token: string;
  familyId: string;
  /** gender — пол рассказчика: «согласна ли» / «согласен ли»; не указан — оба */
  storyteller: { id: string; name: string; consented: boolean; gender?: "f" | "m" | null };
  /** #1715 (флаг consent_v3): книга хранится в Казахстане, а второго согласия нет — текст для второй галочки; null — не спрашиваем */
  abroad?: CrossBorderText | null;
  archive: boolean;
  volunteerId: string | null;
  initialCovered: LifeBlock[];
  answeredQuestionIds: string[];
  familyUrl: string;
  familyQrSvg: string;
  /** Д4a (флаг design_v3): тёмный киоск v3 — те же шаги, кнопки, тексты, data-testid и порядок; меняется только вид */
  v3?: boolean;
  /**
   * Ц4 (флаг centers_v1): планшет центра. Ссылки семьи здесь нет (token — «tablet:<книга>»), слова — на языке старейшины, согласия спрошены
   * при начале книги, недоговорённая запись остаётся на планшете, экран «Готово» — свой.
   */
  center?: { orgId: string; plan: BookPlan; ask: TabletAsk };
  /** #1937: сколько рассказов этого человека уже записано сегодня — счётчик на экране начинается с этого числа */
  savedToday?: number;
  /**
   * #816 (флаг send_on_done): «Готово» само отправляет рассказ через 10 секунд — только планшет центра. На киоске с общим PIN записи
   * на планшете не остаются (чужая не должна всплыть у следующего старейшины), закрытая вкладка потеряла бы рассказ — там как раньше.
   */
  autoSend?: boolean;
}

export function KioskSession(props: KioskSessionProps) {
  const org = useCenterName();
  const { t: tr, locale } = useT();
  const { center } = props;
  /** Слова: общий PIN — прежние русские, планшет центра — на языке, который выбрал старейшина. */
  const say = (ru: string, key: Key, vars?: Vars) => (center ? tr(key, vars) : ru);
  // #1840: вопросы, голос и подписи — на языке старейшины; общий PIN (ask нет) — по-русски с корейской строкой, как был
  const ask = center?.ask;
  const lineLangs: readonly LineLang[] = ask ? ask.lines : KIOSK_LINE_LANGS;
  // #2096: у книги без корейского раздел приходит без корейского имени (lib/interview/bank.ts) — берём из словаря разделов, а не русское
  const blockName = (b: BlockTitleView) => (center && locale !== "ru" ? b[locale] || blockNameIn(locale, b.ru) : b.ru);
  const koTail = (b: BlockTitleView) => (ask ? (ask.lines.includes("ko") && locale !== "ko" ? b.ko : "") : b.ko);
  const { token, familyId, storyteller, abroad = null } = props;
  const postJson = usePostJson(); // Л11c (#1459): ошибки загрузки — на языке киоска (провайдер ru), не браузера планшета
  useQuestionVoice(true, token); // #572: вопрос звучит хорошим голосом (аудио с сервера)
  useVoiceSync(true); // U2: экран следующего вопроса — под голос (та же очередь звука, что у семьи)
  const listening = useVoiceListening(); // #775: фразы-ожидания кончились — тихое «Слушаю…», как у семьи
  const storageKey = `ks:kiosk:${storyteller.id}`;

  const [phase, setPhase] = useState<Phase>(storyteller.consented && !abroad ? "loading" : "consent");
  const [archive, setArchive] = useState(props.archive);
  const [archiveError, setArchiveError] = useState<string | null>(null);
  const [current, setCurrent] = useState<Current | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [take, setTake] = useState(0);
  const recording = useSpeechBlocked(); // #100: идёт запись — «Озвучить» недоступна
  const [count, setCount] = useState(props.savedToday ?? 0);
  const [agreed, setAgreed] = useState(false);
  // #1715: вторая галочка — передача данных за рубеж; первая уже стоит (согласие дали раньше) — спрашиваем только её
  const [far, setFar] = useState(false);
  const consentReady = (storyteller.consented || agreed) && (!abroad || far);
  const consentHint =
    abroad && !storyteller.consented ? tr("consent.abroad.both") : say("Поставьте галочку согласия — тогда можно начать запись.", "ki.rec.consent.need");
  const [agreeBusy, setAgreeBusy] = useState(false);

  // Ц4: на планшете центра запись не пропадает, если его отключили посреди рассказа; всплывёт она только в этой же книге на этом же вопросе
  const draftKey = center && current ? tabletDraft(center.orgId, familyId, `${current.question.id}:${current.kind}`) : undefined;

  const long = useLongRecord({ token, storytellerId: storyteller.id, draftKey }); // #677 D: до 20 минут частями по 5
  const [autoBusy, setAutoBusy] = useState(false); // #816: «Отправляем… Отменить» или сама отправка
  const sendNowRef = useRef<(() => void) | null>(null);

  const session = useRef<string | null>(null);
  const local = useRef<{ done: Set<string> }>({ done: new Set(props.answeredQuestionIds) });
  const dontWait = useRef(false);
  const started = useRef(false);
  // Ц4: нажали «Завершить», пока сервер подбирал следующий вопрос, — его ответ уже не возвращает экран к вопросам (только киоск центра)
  const era = useRef(0);
  const lateCheck = useCallback(() => {
    const at = era.current;
    return () => Boolean(center) && era.current !== at;
  }, [center]);

  const persist = useCallback(
    (c: Current | null) => {
      try {
        if (session.current && c) localStorage.setItem(storageKey, JSON.stringify({ sessionId: session.current, current: c }));
        else localStorage.removeItem(storageKey);
      } catch {
        /* приватный режим — без восстановления */
      }
    },
    [storageKey],
  );

  const show = useCallback(
    (c: Current | null, msg?: string | null) => {
      setMessage(msg ?? null);
      if (!c) {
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

  /** Интервью-агент недоступен: интервью по костяку (#587) ведёт только сервер — экран «Попробовать ещё раз». */
  const agentDown = useCallback(() => {
    persist(null);
    setCurrent(null);
    setPhase("offline");
  }, [persist]);

  const apply = useCallback(
    (r: AnswerResult, prev: Current) => {
      switch (r.type) {
        case "followup":
          return show({
            question: prev.question,
            prompt: r.text,
            kind: "followup",
            mainStoryId: r.storyId ?? prev.mainStoryId ?? null,
            progress: r.progress ?? prev.progress,
          });
        case "nextQuestion":
          return show(asQuestion(r.question, { bridge: r.bridge, pause: r.pause, progress: r.progress }));
        case "blockDone":
          return show(r.nextQuestion ? asQuestion(r.nextQuestion, { bridge: r.bridge, progress: r.progress }) : null, r.message);
        case "finished":
          return show(null, r.message);
      }
    },
    [show],
  );

  const sessionCall = useCallback(
    (path: string, body: Record<string, unknown>) => postJson<AnswerResult>(`/api/sessions/${session.current}/${path}`, token, body),
    [postJson, token],
  );

  const startInterview = useCallback(async () => {
    const late = lateCheck();
    setPhase("loading");
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const stored = JSON.parse(raw) as { sessionId: string; current: Current };
        if (stored.sessionId && stored.current?.question?.id) {
          session.current = stored.sessionId;
          return show(stored.current);
        }
      }
    } catch {
      /* начнём заново */
    }
    try {
      const res = await postJson<{ sessionId: string; question: QuestionView } & P>("/api/sessions", token, {
        familyId,
        storytellerId: storyteller.id,
        mode: "kiosk",
        volunteerId: props.volunteerId,
      });
      if (late()) return;
      session.current = res.sessionId;
      let c = asQuestion(res.question, { progress: res.progress });
      // Повторный приход: пролистываем вопросы, на которые уже есть рассказы
      for (let i = 0; i < MAX_SKIP_ON_RESUME && local.current.done.has(c.question.id); i++) {
        const r = await sessionCall("skip", { action: "skip" });
        if (late()) return;
        if (r.type === "nextQuestion") c = asQuestion(r.question, { progress: r.progress });
        else if (r.type === "blockDone" && r.nextQuestion) c = asQuestion(r.nextQuestion, { progress: r.progress });
        else return apply(r, c);
      }
      show(c);
    } catch (e) {
      if (late()) return;
      console.warn("[kiosk] интервью-агент недоступен:", e instanceof Error ? e.message : e);
      session.current = null;
      agentDown();
    }
  }, [agentDown, apply, familyId, lateCheck, postJson, props.volunteerId, sessionCall, show, storageKey, storyteller.id, token]);

  useEffect(() => {
    if (phase !== "loading" || started.current) return;
    started.current = true;
    const t = setTimeout(() => void startInterview(), 0);
    return () => clearTimeout(t);
  }, [phase, startInterview]);

  useEffect(() => () => stopSpeaking(), []);
  const askLang = ask?.askLang;
  useEffect(() => {
    if (!askLang) return;
    setSpeechLang(askLang);
    return () => setSpeechLang("ru");
  }, [askLang]);

  // #169: каждый новый вопрос озвучивается сам, один раз (ключ — текст). Не стартовал за ~1 с — «▶ Прослушать вопрос».
  const voiced = current ? spokenPrompt({ kind: current.kind, prompt: current.prompt, kk: current.question.kk }, ask?.kkVoice) : null;
  const canVoice = !ask?.textOnly; // у языка нет голоса — вопрос только текстом
  const questionText = current && phase === "ask" && canVoice ? [current.bridge, voiced].filter(Boolean).join(" ") : null;
  const questionBridge = current && phase === "ask" ? (current.bridge ?? null) : null; // #593: мостик — отдельным запросом
  const speech = useSpeechState();
  const speechBlocked = Boolean(questionText) && speech.status === "blocked" && speech.text === questionText;
  useEffect(() => {
    if (questionText) speak(questionText, { auto: true, bridge: questionBridge });
  }, [questionText, questionBridge]);
  useVoicePreload(true, token, () => session.current, questionText); // #572: пока отвечают — качаем следующий вопрос
  // #553: корейская строка под вопросом — перевод формулировки (после показа вопроса; до него — «≈» и вопрос банка)
  const line = useQuestionLine({
    token,
    sessionId: () => session.current,
    question: current?.question ?? null,
    prompt: current?.prompt ?? null,
    active: phase === "ask" && current?.kind === "question",
    langs: lineLangs,
  });

  async function toggleArchive(next: boolean) {
    setArchive(next);
    setArchiveError(null);
    try {
      await kioskPost(`/api/kiosk/families/${familyId}/archive`, { consent: next });
    } catch (e) {
      setArchive(!next);
      setArchiveError(errorText(e, tr("ki.err.net"), "Не сохранилось. Нажмите ещё раз."));
    }
  }

  // #587: галочка согласия — та же ручка, что у запасного экрана семьи
  async function agreeConsent() {
    if (!consentReady || agreeBusy) return;
    setAgreeBusy(true);
    setError(null);
    try {
      await postJson("/api/consent/agree", token, { storytellerId: storyteller.id, agree: true, ...(abroad ? { abroad: true } : {}) });
      setPhase("loading");
    } catch (e) {
      setError(errorText(e, tr("ki.err.net"), say("Не сохранилось. Нажмите ещё раз.", "ki.err")));
    } finally {
      setAgreeBusy(false);
    }
  }

  function retry() {
    setError(null);
    started.current = false;
    setPhase("loading");
  }

  const drive = useCallback(
    async (storyId: string, from?: "edit") => {
      for (let i = 0; i < MAX_STEPS; i++) {
        try {
          const r = await postJson<{ next: string | null; queued: boolean; status: string }>(
            `/api/stories/${storyId}/process`,
            token,
            i === 0 && from ? { from } : {},
          );
          if (!r.next || r.queued || r.status === "failed") return;
        } catch (e) {
          console.warn("[kiosk] конвейер:", e instanceof Error ? e.message : e);
          return;
        }
      }
    },
    [postJson, token],
  );

  function rebuildIfFollowups(prev: Current, r: AnswerResult) {
    if (prev.kind === "followup" && prev.mainStoryId && r.type !== "followup") void drive(prev.mainStoryId, "edit");
  }

  const isGone = (e: unknown) => {
    const err = e as { status?: number; code?: string };
    return err.status === 404 || err.code === "finished";
  };

  function restart(prev: Current) {
    persist(null);
    session.current = null;
    local.current.done.add(prev.question.id);
    started.current = false;
    setPhase("loading");
  }

  async function advanceAfter(storyId: string, prev: Current, late: () => boolean) {
    void drive(storyId);
    if (!session.current) {
      local.current.done.add(prev.question.id);
      return late() ? undefined : agentDown();
    }
    dontWait.current = false;
    try {
      const t0 = Date.now();
      // по времени: запрос сам ждёт до 8 с
      while (Date.now() - t0 < POLL_TOTAL_MS && !dontWait.current) {
        try {
          const r = await sessionCall("answer", { storyId, waitMs: ANSWER_WAIT_MS });
          voiceStage("text"); // замер: ответ интервью пришёл; фразы-ожидания «до текста» больше не нужны
          rebuildIfFollowups(prev, r);
          const spoken = spokenOfAnswer(r); // U2: экран — под голос
          if (late()) return;
          if (spoken) await voiceSyncGate(spoken.text, spoken.bridge);
          if (late()) return;
          return apply(r, prev);
        } catch (e) {
          if ((e as { code?: string }).code !== "not_ready") throw e;
          await sleep(POLL_FAST_MS);
        }
      }
      const skipped = await sessionCall("skip", { action: "skip", storyId }); // расшифровки нет — рассказ засчитан ответом (#107), идём дальше
      voiceStage("text");
      const spokenSkip = spokenOfAnswer(skipped); // U2
      if (late()) return;
      if (spokenSkip) await voiceSyncGate(spokenSkip.text, spokenSkip.bridge);
      if (late()) return;
      apply(skipped, prev);
    } catch (e) {
      if (late()) return;
      if (isGone(e)) return restart(prev);
      console.warn("[kiosk] агент не ответил:", e instanceof Error ? e.message : e);
      session.current = null;
      local.current.done.add(prev.question.id);
      agentDown();
    }
  }

  async function onSend(t: Take, onProgress: (p: number) => void) {
    if (!current) return;
    const late = lateCheck();
    stopSpeaking();
    if (canVoice) speakAck(); // #593: сразу короткий отклик («Спасибо.»), пока идут расшифровка и выбор следующего вопроса
    setError(null);
    const prev = current;
    // #677 D: у записи частями ранние части уже на сервере — ждём только последнюю
    const { path, parts } = await long.upload(t, onProgress).catch((e: unknown) => {
      voiceTurnOver(); // не загрузилось — следующего вопроса не будет, фразы-ожидания не нужны
      throw e;
    });
    voiceStage("upload"); // замер по этапам: запись загружена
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
    if (prev.kind === "question") setCount((n) => n + 1);
    setSaved(prev.kind === "followup" ? say("Дополнение сохранено ✓", "ki.rec.saved.more") : say("Рассказ сохранён ✓", "ki.rec.saved"));
    if (!late()) setPhase("waiting");
    void advanceAfter(storyId, prev, late);
  }

  async function skip(action: "skip" | "later") {
    if (!current) return;
    stopSpeaking();
    setSaved(null);
    setError(null);
    const prev = current;
    if (draftKey && action === "skip") void clearDraft(draftKey);
    if (!session.current) {
      if (action === "skip") local.current.done.add(prev.question.id);
      return agentDown();
    }
    setPhase("loading");
    const late = lateCheck();
    try {
      const r = await sessionCall("skip", { action });
      rebuildIfFollowups(prev, r);
      if (late()) return;
      apply(r, prev);
    } catch (e) {
      if (late()) return;
      if (isGone(e)) return restart(prev);
      setError(say("Не получилось перейти к другому вопросу. Попробуйте ещё раз.", "ki.rec.err.next"));
      setPhase("ask");
    }
  }

  function listen() {
    if (!current || recording || !canVoice) return;
    speak([current.bridge, voiced].filter(Boolean).join(" "), { bridge: current.bridge });
  }

  function finish() {
    sendNowRef.current?.(); // #816: «Завершить» посреди «Отправляем…» — рассказ уходит сразу; не дошёл — остаётся на планшете
    era.current += 1;
    stopSpeaking();
    persist(null);
    setCurrent(null);
    setMessage(null);
    setPhase("finished");
  }

  // А3 (#1876): вопрос и «Озвучить» видны целиком; не помещается всё — страница прокручивается, а не обрезает кнопки
  const fitRef = useAskFit(phase === "ask" && current ? `${take}|${current.prompt}` : null, recording, "flow");

  // Д4a (флаг design_v3): вид v3. Ветка отдельная — прежняя разметка ниже не тронута (без флага HTML тот же).
  // Меняете шаги или кнопки — меняйте в обеих ветках.
  if (props.v3) {
    return (
      <main ref={fitRef} className={`mx-auto flex min-h-dvh max-w-7xl flex-col gap-5 px-5 py-4 sm:px-8 lg:h-dvh lg:overflow-hidden lg:py-6 ${ASK_FIT.root} ${ASK_FIT.kiosk3}`} data-kiosk-session-v3>
        <header className="flex shrink-0 flex-col gap-3 border-b border-line-dark pb-4">
          <div className="flex min-h-18 flex-wrap items-center gap-4 sm:gap-6">
            <div className="flex min-w-0 flex-1 basis-48 flex-col gap-1">
              <p className="font-display text-3xl leading-tight font-bold break-words text-paper sm:text-4xl lg:truncate">{storyteller.name}</p>
              <p className={KV3.soft}>{phase === "consent" ? say("Шаг 1 · согласие", "ki.rec.step") : say(`Записано рассказов сегодня: ${count}`, "ki.rec.count", { n: count })}</p>
            </div>
            {phase !== "finished" ? (
              <button data-testid="kiosk-finish" type="button" onClick={finish} className={KV3.secondary}>
                {say("Завершить", "ki.rec.finish")}
              </button>
            ) : center ? null : (
              <Link data-testid="kiosk-queue" href="/kiosk/queue" className={KV3.secondary}>
                Очередь дня
              </Link>
            )}
          </div>
        </header>

        {phase === "ask" && current && (
          <div className={`shrink-0 ${KV3_TEXT}`}>
            <InterviewProgress
              current={{ block: current.question.block, title: blockName(current.question.blockTitle) }}
              progress={current.progress}
              kind={current.kind}
              large
              v3
            />
          </div>
        )}

        {/* #587: согласие галочкой — как на /start; архив АКНЦ — отдельной галочкой, как раньше */}
        {phase === "consent" && (
          <div className="grid min-h-0 flex-1 grid-cols-1 gap-6 lg:grid-cols-[1.15fr_1fr] lg:gap-10">
            <section className={`flex min-h-0 flex-col gap-5${abroad ? " lg:overflow-y-auto" : ""}`}>
              <h1 className={KV3.h1Sm}>{storyteller.consented ? tr("consent.abroad.screen") : say("Согласие на запись", "ki.rec.consent")}</h1>
              <p className={KV3.lead}>
                {storyteller.consented ? null : center ? (
                  tr("ki.rec.consent.text", { name: storyteller.name })
                ) : (
                  <>
                    Расскажите, что рассказ запишется для книги семьи, и спросите, {agreesWord(storyteller.gender)} ли {storyteller.name}. Если да — поставьте галочку.
                  </>
                )}
              </p>
              {storyteller.consented ? null : center ? (
                <CenterConsent checked={agreed} onChange={setAgreed} from={`/kiosk/session/${familyId}`} />
              ) : (
                <div className={`${KV3.paper} ${KV3_CONSENT}`}>
                  <ConsentCheck checked={agreed} onChange={setAgreed} from={`/kiosk/session/${familyId}`} screen gender={storyteller.gender} />
                </div>
              )}
              {abroad && (
                <div className={`${KV3.paper} ${KV3_CONSENT}`}>
                  <CrossBorderCheck text={abroad} need="must" checked={far} onChange={setFar} />
                </div>
              )}
            </section>
            <section className="flex min-h-0 flex-col justify-center gap-6">
              <button data-testid="kiosk-consent-next" type="button" onClick={() => void agreeConsent()} disabled={!consentReady || agreeBusy} className={KV3.primary}>
                {agreeBusy ? say("Сохраняем…", "ki.rec.saving") : say("Дальше — к вопросам", "ki.rec.next")}
              </button>
              {!consentReady && <p className={`${KV3.soft} text-center`}>{consentHint}</p>}
              {error && <FailNote text={error} className={KV3.error} />}
              {/* Ц4: на планшете центра показ сотрудникам и общий экран спрашивают при начале книги (§4.4) */}
              {!center && (
                <label className={cardV3("dark", "md", "flex min-h-16 cursor-pointer items-center gap-4 text-elder")}>
                  <input type="checkbox" checked={archive} onChange={(e) => void toggleArchive(e.target.checked)} className="size-8 shrink-0 accent-copper" />
                  <span>
                    Семья согласна передать записи в архив {org.of}
                    <span className="block text-elder text-on-dark-muted">Отдельная галочка, по желанию. Можно изменить позже.</span>
                  </span>
                </label>
              )}
              {archiveError && <FailNote text={archiveError} className={KV3.error} />}
            </section>
          </div>
        )}

        {phase === "offline" && (
          <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-6 text-center">
            <p className="text-kiosk text-paper">{say("Не получилось получить следующий вопрос. Рассказы сохранены.", "ki.rec.offline")}</p>
            <p className={KV3.soft}>{say("Проверьте интернет и попробуйте ещё раз.", "ki.rec.offline.text")}</p>
            <button data-testid="kiosk-retry" type="button" onClick={retry} className={KV3.primary}>
              {say("Попробовать ещё раз", "ki.again")}
            </button>
          </div>
        )}

        {(phase === "loading" || phase === "waiting") && (
          <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-6 text-center">
            {saved && phase === "waiting" && (
              <p className="inline-flex items-center gap-3 text-kiosk text-paper">
                <span aria-hidden className={`${KV3.dot} ${DOT.ok}`} />
                {saved}
              </p>
            )}
            <p className="text-kiosk text-on-dark">{phase === "waiting" ? say("Слушаем рассказ и готовим следующий вопрос…", "ki.rec.waiting") : say("Готовим вопрос…", "ki.rec.loading")}</p>
            {/* #775: после двух фраз-ожиданий — тишина и тихий индикатор, крупным кеглем киоска */}
            {phase === "waiting" && listening && (
              <p data-voice-listening className="text-kiosk text-on-dark-muted" aria-live="polite">
                {say("Слушаю…", "ki.rec.listening")}
              </p>
            )}
            {/* #630 (б): кнопка появляется через ≈ 10 с ожидания, до этого — индикатор */}
            {phase === "waiting" && <WaitSkip onSkip={() => (dontWait.current = true)} className={KV3.secondary} size="kiosk" />}
          </div>
        )}

        {phase === "ask" && current && (
          <div className={`grid min-h-0 flex-1 grid-cols-1 gap-6 lg:grid-cols-[1.25fr_1fr] lg:grid-rows-[1fr_auto] lg:gap-x-10 lg:gap-y-4 ${ASK_FIT.kiosk}`}>
            <section className="flex min-h-0 flex-col gap-4 lg:col-start-1 lg:row-start-1" data-ask="question">
              <p className={KV3.eyebrow}>
                {blockName(current.question.blockTitle)}
                {koTail(current.question.blockTitle) && <span lang="ko"> · {current.question.blockTitle.ko}</span>}
              </p>
              {(message || current.bridge) && <p className="text-elder text-on-dark italic">{message ?? current.bridge}</p>}
              <h1 className="font-display text-4xl leading-tight font-bold break-words text-paper">{current.prompt}</h1>
              {/* #553: вопрос звучит формулировкой — сначала «≈» и вопрос банка, потом перевод самой формулировки */}
              {current.kind === "question" && <QuestionLines question={current.question} line={line} langs={lineLangs} className="text-elder text-on-dark-muted" />}
              {canSpeak() && canVoice && (
                <button
                  data-testid="kiosk-listen"
                  type="button"
                  onClick={listen}
                  disabled={recording}
                  className={`${speechBlocked ? KV3.primary : KV3.secondary} self-start disabled:opacity-50`}
                >
                  <ListenLabel speech={speech} text={questionText} blocked={say("▶ Прослушать", "ki.rec.play")} idle={say("🔊 Озвучить", "ki.rec.voice")} v3 />
                </button>
              )}
              {current.pause && <p className="text-elder text-copper-light">{say("Можно передохнуть. Тема тяжёлая — нажмите «Вернуться позже».", "ki.rec.pause")}</p>}
              {error && <FailNote text={error} className={KV3.error} />}
            </section>
            <section className={`flex min-h-0 flex-col justify-center lg:col-start-2 lg:row-span-2 lg:row-start-1 ${KV3_RECORDER}`} data-ask="dock">
              <Recorder key={take} {...long.recorder} onSend={onSend} sendLabel={say("Сохранить рассказ", "ki.rec.send")} allowFile={false} draftKey={draftKey} autoSend={Boolean(center && props.autoSend)} onAutoSend={setAutoBusy} sendNowRef={sendNowRef} v3 />
            </section>
            <div data-ask="more" className="flex flex-col gap-3 self-end sm:flex-row sm:flex-wrap lg:col-start-1 lg:row-start-2 lg:self-auto [&>button]:whitespace-nowrap sm:[&>button]:flex-auto">
              <button data-testid="kiosk-skip" type="button" onClick={() => void skip("skip")} disabled={autoBusy} className={`${KV3.quiet} disabled:opacity-50`}>
                {say("Пропустить", "ki.rec.skip")}
              </button>
              <button data-testid="kiosk-later" type="button" onClick={() => void skip("later")} disabled={autoBusy} className={`${KV3.quiet} disabled:opacity-50`}>
                {say("Вернуться позже", "ki.rec.later")}
              </button>
            </div>
          </div>
        )}

        {phase === "finished" && center && (
          <Done
            familyId={familyId}
            plan={center.plan}
            saved={count > 0}
            message={message}
            onMore={() => {
              started.current = false;
              setPhase("loading");
            }}
          />
        )}

        {phase === "finished" && !center && (
          <div className="grid min-h-0 flex-1 grid-cols-1 items-center gap-8 lg:grid-cols-[1fr_auto] lg:gap-12">
            <section className="flex flex-col gap-5">
              <h1 className="font-display text-5xl leading-tight font-bold break-words text-paper sm:text-6xl">Спасибо, {storyteller.name}!</h1>
              {message && <p className="text-kiosk text-on-dark">{message}</p>}
              <p className={KV3.lead}>
                Главы появятся в книге через несколько минут. Пусть родные наведут камеру телефона на код — откроется книга семьи, туда можно
                дописывать рассказы из дома.
              </p>
              <div className="flex flex-col gap-4 sm:flex-row">
                <Link data-testid="kiosk-next-elder" href="/kiosk/new" className={KV3.primary}>
                  Следующий старейшина
                </Link>
                <button
                  data-testid="kiosk-more"
                  type="button"
                  onClick={() => {
                    started.current = false;
                    setPhase("loading");
                  }}
                  className={KV3.secondary}
                >
                  Ещё вопрос
                </button>
              </div>
            </section>
            <a
              data-testid="kiosk-family-qr"
              href={props.familyUrl}
              target="_blank"
              rel="noreferrer"
              className="mx-auto block w-full max-w-72 rounded-card-v3 border border-line bg-paper p-3 text-walnut [&_svg]:block [&_svg]:h-auto [&_svg]:w-full"
              aria-label="Ссылка на книгу семьи"
              dangerouslySetInnerHTML={{ __html: props.familyQrSvg }}
            />
          </div>
        )}
      </main>
    );
  }

  return (
    <main ref={fitRef} className={`mx-auto flex min-h-dvh max-w-7xl flex-col gap-5 px-5 py-4 sm:px-8 lg:h-dvh lg:overflow-hidden lg:py-5 ${ASK_FIT.root} ${ASK_FIT.kiosk1}`}>
      <AppHeader
        size="kiosk"
        className="shrink-0"
        title={
          <>
            <p className="font-serif text-2xl break-words sm:text-3xl lg:truncate">{storyteller.name}</p>
            <p className="text-muted">{phase === "consent" ? "Шаг 1 · согласие" : `Записано рассказов сегодня: ${count}`}</p>
          </>
        }
        right={
          phase !== "finished" ? (
            <button data-testid="kiosk-finish" type="button" onClick={finish} className={kGhost}>
              Завершить
            </button>
          ) : (
            <Link data-testid="kiosk-queue" href="/kiosk/queue" className={kGhost}>
              Очередь дня
            </Link>
          )
        }
      />

      {phase === "ask" && current && (
        <div className="shrink-0">
          <InterviewProgress
            current={{ block: current.question.block, title: current.question.blockTitle.ru }}
            progress={current.progress}
            kind={current.kind}
            large
          />
        </div>
      )}

      {/* #587: согласие галочкой — как на /start; архив АКНЦ — отдельной галочкой, как раньше */}
      {phase === "consent" && (
        <div className="grid min-h-0 flex-1 grid-cols-1 gap-6 lg:grid-cols-[1.15fr_1fr] lg:gap-8">
          <section className={`flex min-h-0 flex-col gap-4${abroad ? " lg:overflow-y-auto" : ""}`}>
            <h1 className="font-serif text-3xl leading-tight sm:text-4xl">{storyteller.consented ? tr("consent.abroad.screen") : "Согласие на запись"}</h1>
            {!storyteller.consented && (
              <p className="text-elder text-ink-soft">
                Расскажите, что рассказ запишется для книги семьи, и спросите, {agreesWord(storyteller.gender)} ли {storyteller.name}. Если да — поставьте галочку.
              </p>
            )}
            {!storyteller.consented && (
              <div className="text-elder [&_input]:size-8">
                <ConsentCheck checked={agreed} onChange={setAgreed} from={`/kiosk/session/${familyId}`} screen gender={storyteller.gender} />
              </div>
            )}
            {abroad && (
              <div className="text-elder [&_input]:size-8">
                <CrossBorderCheck text={abroad} need="must" checked={far} onChange={setFar} />
              </div>
            )}
          </section>
          <section className="flex min-h-0 flex-col justify-center gap-6">
            <button data-testid="kiosk-consent-next" type="button" onClick={() => void agreeConsent()} disabled={!consentReady || agreeBusy} className={kPrimary}>
              {agreeBusy ? "Сохраняем…" : "Дальше — к вопросам"}
            </button>
            {!consentReady && <p className="text-center text-ink-soft">{consentHint}</p>}
            {error && <FailNote text={error} className="text-elder text-danger" />}
            <label className={cardCls("paper", "md", "flex min-h-16 cursor-pointer items-center gap-4 text-elder")}>
              <input type="checkbox" checked={archive} onChange={(e) => void toggleArchive(e.target.checked)} className="size-8 shrink-0 accent-jade" />
              <span>
                Семья согласна передать записи в архив {org.of}
                <span className="block text-base text-muted">Отдельная галочка, по желанию. Можно изменить позже.</span>
              </span>
            </label>
            {archiveError && <FailNote text={archiveError} className="text-danger" />}
          </section>
        </div>
      )}

      {phase === "offline" && (
        <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-6 text-center">
          <p className="text-kiosk text-ink-soft">Не получилось получить следующий вопрос. Рассказы сохранены.</p>
          <p className="text-elder text-muted">Проверьте интернет и попробуйте ещё раз.</p>
          <button data-testid="kiosk-retry" type="button" onClick={retry} className={kPrimary}>
            Попробовать ещё раз
          </button>
        </div>
      )}

      {(phase === "loading" || phase === "waiting") && (
        <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-6 text-center">
          {saved && phase === "waiting" && <p className="text-kiosk text-success">{saved}</p>}
          <p className="text-kiosk text-muted">{phase === "waiting" ? "Слушаем рассказ и готовим следующий вопрос…" : "Готовим вопрос…"}</p>
          {/* #775: после двух фраз-ожиданий — тишина и тихий индикатор, крупным кеглем киоска */}
          {phase === "waiting" && listening && (
            <p data-voice-listening className="text-kiosk text-muted" aria-live="polite">
              Слушаю…
            </p>
          )}
          {/* #630 (б): кнопка появляется через ≈ 10 с ожидания, до этого — индикатор */}
          {phase === "waiting" && <WaitSkip onSkip={() => (dontWait.current = true)} className={kGhost} size="kiosk" />}
        </div>
      )}

      {phase === "ask" && current && (
        <div className={`grid min-h-0 flex-1 grid-cols-1 gap-6 lg:grid-cols-[1.25fr_1fr] lg:grid-rows-[1fr_auto] lg:gap-x-8 lg:gap-y-4 ${ASK_FIT.kiosk}`}>
          <section className="flex min-h-0 flex-col gap-4 lg:col-start-1 lg:row-start-1" data-ask="question">
            <p className="text-elder text-muted">
              {current.question.blockTitle.ru}
              {current.question.blockTitle.ko && <span lang="ko"> · {current.question.blockTitle.ko}</span>}
            </p>
            {(message || current.bridge) && <p className="text-elder text-ink-soft italic">{message ?? current.bridge}</p>}
            <h1 className="font-serif text-kiosk leading-snug break-words lg:text-4xl lg:leading-snug">{current.prompt}</h1>
            {/* #553: вопрос звучит формулировкой — сначала «≈» и вопрос банка, потом перевод самой формулировки */}
            {current.kind === "question" && <QuestionLines question={current.question} line={line} langs={KIOSK_LINE_LANGS} className="text-elder text-ink-soft" />}
            {canSpeak() && (
              <button
                data-testid="kiosk-listen"
                type="button"
                onClick={listen}
                disabled={recording}
                className={`${speechBlocked ? kPrimary : kGhost} self-start disabled:opacity-50`}
              >
                <ListenLabel speech={speech} text={questionText} blocked="▶ Прослушать" idle="🔊 Озвучить" />
              </button>
            )}
            {current.pause && <p className="text-elder text-jade">Можно передохнуть. Тема тяжёлая — нажмите «Вернуться позже».</p>}
            {error && <FailNote text={error} className="text-elder text-danger" />}
          </section>
          <section className={`flex min-h-0 flex-col justify-center lg:col-start-2 lg:row-span-2 lg:row-start-1 ${kRecorderWrap}`} data-ask="dock">
            <Recorder key={take} {...long.recorder} onSend={onSend} sendLabel="Сохранить рассказ" allowFile={false} />
          </section>
          {/* self-end: на планшете стоя строка кнопок иначе растягивается на всю свободную высоту (кнопки — огромные овалы) */}
          <div data-ask="more" className="grid grid-cols-1 gap-3 self-end sm:grid-cols-2 lg:col-start-1 lg:row-start-2 lg:self-auto">
            <button data-testid="kiosk-skip" type="button" onClick={() => void skip("skip")} className={kQuiet}>
              Пропустить
            </button>
            <button data-testid="kiosk-later" type="button" onClick={() => void skip("later")} className={kQuiet}>
              Вернуться позже
            </button>
          </div>
        </div>
      )}

      {phase === "finished" && (
        <div className="grid min-h-0 flex-1 grid-cols-1 items-center gap-8 lg:grid-cols-[1fr_auto] lg:gap-10">
          <section className="flex flex-col gap-5">
            <h1 className="font-serif text-4xl leading-tight break-words sm:text-5xl">Спасибо, {storyteller.name}!</h1>
            {message && <p className="text-kiosk text-ink-soft">{message}</p>}
            <p className="text-elder text-ink-soft">
              Главы появятся в книге через несколько минут. Пусть родные наведут камеру телефона на код — откроется книга семьи, туда можно
              дописывать рассказы из дома.
            </p>
            <div className="flex flex-col gap-4 sm:flex-row">
              <Link data-testid="kiosk-next-elder" href="/kiosk/new" className={kPrimary}>
                Следующий старейшина
              </Link>
              <button
                data-testid="kiosk-more"
                type="button"
                onClick={() => {
                  started.current = false;
                  setPhase("loading");
                }}
                className={kDark}
              >
                Ещё вопрос
              </button>
            </div>
          </section>
          <a
            data-testid="kiosk-family-qr"
            href={props.familyUrl}
            target="_blank"
            rel="noreferrer"
            className="mx-auto block w-full max-w-72 rounded-card border border-line bg-paper p-2 text-ink [&_svg]:block [&_svg]:h-auto [&_svg]:w-full"
            aria-label="Ссылка на книгу семьи"
            dangerouslySetInnerHTML={{ __html: props.familyQrSvg }}
          />
        </div>
      )}
    </main>
  );
}
