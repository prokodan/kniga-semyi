"use client";
// Интервью голосом: вопрос крупно + озвучка → запись → загрузка → история `uploaded` → следующий вопрос.
// Конвейер I2 гоняем отсюда: POST /api/stories/:id/process по шагу (расшифровка → редактура → перевод),
// пока next !== null и не queued. Очередь вопросов ведёт интервью-агент I10 (/api/sessions): ему нужна
// расшифровка — ждём её недолго и идём дальше (рассказ уже сохранён). Без API интервью — идём по банку сами.
import { useT } from "@/lib/i18n/client";
import { errorText } from "@/lib/net-error";
import { FailNote } from "@/components/ui/form";
import Link from "next/link";
import { AppHeader } from "@/components/ui/AppHeader";
import { buttonCls, MAIN } from "@/components/ui/Button";
import { cardCls } from "@/components/ui/Card";
import { useCallback, useEffect, useRef, useState } from "react";
import { QUESTIONS } from "@/content/questions/bank";
import { BLOCKS } from "@/content/questions/blocks";
import { clearDraft, Recorder, UploadError, useLongRecord, usePostJson, type DraftMeta, type Take } from "@/components/recorder";
import { dropMic } from "@/components/recorder/mic";
import { MicHint } from "@/components/recorder/MicHint";
import { REC_V3 } from "@/components/recorder/record-v3";
import { ASK_FIT, intoView, useAskFit } from "@/components/recorder/ask-fit";
import { buttonCls as v3Button } from "@/components/ui/v3/Button";
import { SiteHeaderV3 } from "@/components/ui/v3/SiteHeaderV3";
import type { LifeBlock } from "@/lib/types";
import { InterviewProgress } from "../../_ui/InterviewProgress";
import { localProgress, type InterviewProgressView } from "../../_ui/progress-line";
import { finishedProgress, localDoneBlocks } from "./finished-progress";
import { ListenLabel } from "../../_ui/ListenLabel";
import { setBrowserFallback,
  setSpeechLang,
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
import { finishedChapter, type ChapterUnit } from "./chapter-unit";
import { savedShort, rootQuestion, savedFull, SAVED_TOAST_MS } from "./followup-line";
import { stripServiceNotes } from "@/lib/interview/phrases/meta";
import { createLeaveOnce } from "./leave-once";
import { spokenPrompt } from "./kk-voice";
import { QuestionLines, useQuestionLine, type LineLang } from "./question-line";
import { RecipeInvite } from "./RecipeInvite";
import { PaywallCard, useNarratorFinish } from "./PaywallCard";
import { StoryLocale } from "./StoryLocale";
import type { Locale } from "@/lib/i18n/locales";
import type { EditionCard } from "@/components/edition/edition-view";

/** З1 (#2): плашка после записи — поверх экрана сверху (под вырезом iPhone), не сдвигает вёрстку. */
const SAVED_TOAST_POS = "pointer-events-none fixed inset-x-0 top-[max(0.75rem,env(safe-area-inset-top))] z-50 mx-auto w-[calc(100%-2.5rem)] max-w-xl";
/** З1 (#2): низ экрана с записью — закреплён над нижней панелью Safari (safe-area), фон экрана под ним. */
const RECORD_DOCK = "sticky bottom-0 z-10 -mx-5 flex flex-col gap-5 bg-paper px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]";

/** Л3b (#1327): название раздела — ru / ko и (с движка) kk / en / uk; на экране — на языке интерфейса. */
type BlockTitleView = { ru: string; ko: string; kk?: string; en?: string; uk?: string; tr?: string };

interface QuestionView {
  id: string;
  block: LifeBlock;
  blockTitle: BlockTitleView;
  ru: string;
  ko: string;
  /** #485: вопрос прозвучал формулировкой, корейская строка — перевод вопроса банка по смыслу */
  koGist?: boolean;
  /** #553: вопрос звучит формулировкой — экран просит её перевод и заменяет им строку «≈» */
  formulated?: boolean;
  /** #553: вопрос банка по-казахски */
  kk?: string;
  /** В2a (#1487, флаг book_editions): вопрос прислали родные — подпись «спрашивает <имя>» */
  kin?: { by: string; age: number | null };
}

/** В1a (флаг book_editions): версию книги повысили — заметка «В главе «…» добавилось N вопросов» (один раз, к ответу). */
type P = { progress?: InterviewProgressView; storyId?: string | null; upgrade?: { message: string } };
/** #446 (флаг book_assembler): бесплатно — глава «Корни»; дальше — книга через демо-оплату (/checkout/<токен>). */
type BookOffer = { kind: "book"; message: string };
type AnswerResult =
  | ({ type: "followup"; questionId: string; text: string; storyId: string | null } & P)
  | ({ type: "nextQuestion"; question: QuestionView; bridge: string; pause: boolean; offer?: BookOffer } & P)
  | ({ type: "blockDone"; message: string; nextQuestion: QuestionView | null; bridge: string; block?: LifeBlock; blockTitle?: BlockTitleView; offer?: BookOffer; paywall?: BookOffer } & P)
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

const MAX_STEPS = 6;
// Ждём расшифровку до ~50 с (цепочка моделей transcribe может занять 20–45 с): раньше через 25 с вопрос
// «пропускался» без проверки полноты, и короткий ответ сразу становился главой (пункт 4).
// Поправка 02.12: расшифровку ждёт сервер (ручка answer — до 8 с, проверка каждые 300 мс) и отвечает сразу, как она
// готова; экран повторяет через 0,5 с.
const ANSWER_WAIT_MS = 8000;
const POLL_FAST_MS = 500;
const POLL_TOTAL_MS = 50_000;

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
  /** #553: казахская строка под вопросом — рассказчик говорит по-казахски (флаг spoken_kk) */
  showKk?: boolean;
  /** Д9: казахский голос вопросов («По-казахски», готовые клипы) — lib/voice/kk.ts */
  kkVoice?: Record<string, string>;
  /** Д3a (флаг design_v3): вид v3 — тёмный экран, крупный вопрос, круглая кнопка записи внизу. Не задан — прежняя разметка. */
  v3?: boolean;
  /** Д8b (флаг family_recipe_v2): после «Спасибо» — приглашение записать рецепт семьи. Не задано — как раньше. */
  recipeInvite?: boolean;
  /** Л2d (флаги spoken_en / spoken_uk): вопросы только текстом — у языка нет голоса (реестр). Не задан — как раньше. */
  textOnly?: boolean;
  /**
   * Л4c (#1352): язык вопросов рассказчика ko / en / uk (ТР4 — tr) с голосом — вопрос, отклики и ожидания звучат на нём (клипы
   * библиотеки, остальное живым синтезом — как у ru, тот же порог ожидания). Не задан — ru, как раньше.
   */
  askLang?: "ko" | "en" | "uk" | "tr";
  /** Л1d (флаг lang_live): чип «Вопросы: <язык> ▾» с листом выбора (QuestionLangChip). Не задан — как раньше. */
  langChip?: React.ReactNode;
  /**
   * В1d (флаг book_editions): стена оплаты после «Корней» — карточки трёх версий книги и пример разворота (кнопка карточки
   * ведёт на оплату с этим тарифом). Не задано — стена как сейчас.
   */
  editionWall?: EditionCard[];
  /**
   * #1677 (решение Данила 21.12): стена оплаты — на языке интерфейса (платит тот, кто завёл книгу), остальной экран — на языке
   * рассказа. text — `paywall:locked` на этом языке (движок отдаёт его на языке рассказа). Не задан — флаг выключен: как было.
   */
  payIn?: { locale: Locale; text: string };
  /** #816 (флаг send_on_done): «Готово» само отправляет рассказ через 10 секунд. Не задан — как раньше. */
  autoSend?: boolean;
}) {
  // 2C-2: поведение флагов v2+ — без условия: «Посмотреть главу» после законченной главы-раздела и подсказка про микрофон
  // (#414, interview_ux), хороший голос вопроса (#572, question_voice) и экран под голос (U2, voice_sync), запись до
  // 20 минут частями (#677 D, long_record), «Это уточнение к вопросу «…»» и «Записали.» перед уточнением (#851 п. 3)
  const { token, familyId, storyteller } = props;
  // Л2d: textOnly — облачного голоса нет совсем (ни вопроса, ни отклика «Спасибо», ни фраз-ожиданий). Л4c: у ko / en / uk
  // голос есть — язык речи экрана (облако и голос браузера); меняется на лету вместе с чипом «Вопросы» (router.refresh)
  useSpeechLangOf(props.askLang);
  useQuestionVoice(!props.textOnly, token); // #572
  useVoiceSync(!props.textOnly); // U2
  const { t: tr, locale } = useT();
  const kinBy = (k: { by: string; age: number | null }) => (k.age ? tr("kin.byAge", { name: k.by, age: k.age }) : tr("kin.by", { name: k.by }));
  const postJson = usePostJson(); // Л11c (#1459): ошибки загрузки — на языке экрана
  // З1: язык экрана рассказчика меняется на лету вместе с чипом «Вопросы» (router.refresh) — обработчики сессии читают словарь
  // через ref, иначе смена языка пересоздала бы start() и экран записи начал бы сессию заново
  const trRef = useRef(tr);
  useEffect(() => {
    trRef.current = tr;
  });
  const listening = useVoiceListening(); // U2: фразы-ожидания кончились — тихое «Слушаю…»
  const draftKey = `story:${storyteller.id}`;
  const long = useLongRecord({ token, storytellerId: storyteller.id, draftKey }); // #677 D
  // Л4c: вопросы по-корейски — корейская строка под вопросом повторила бы сам вопрос
  const showKo = (props.showKo ?? true) && props.askLang !== "ko";
  // Л3b (#1327): раздел на языке интерфейса (i18n_v1); нет названия на нём (старая сессия) — по-русски, как было
  const blockName = (b: BlockTitleView) => (locale !== "ru" ? b[locale] : undefined) || b.ru;
  const koTail = (b: BlockTitleView) => showKo && locale !== "ko" && b.ko;
  const storageKey = `ks:interview:${storyteller.id}`;

  const [phase, setPhase] = useState<Phase>("loading");
  const [current, setCurrent] = useState<Current | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);
  // З1 (#2): плашка «Записали.» / «Спасибо! …» — поверх экрана (без сдвига вёрстки) и сама исчезает через 2,5 с
  useEffect(() => {
    if (!saved) return;
    const id = setTimeout(() => setSaved(null), SAVED_TOAST_MS);
    return () => clearTimeout(id);
  }, [saved]);
  const [error, setError] = useState<string | null>(null);
  const [take, setTake] = useState(0); // ключ Recorder — новый вопрос = чистая запись
  const recording = useSpeechBlocked(); // #100: идёт запись — «Прослушать вопрос» недоступна
  // #65: готовая, но не отправленная запись — «Пропустить» сначала переспрашивает
  const [pending, setPending] = useState<Take | null>(null);
  const [autoBusy, setAutoBusy] = useState(false); // #816: «Отправляем… Отменить» или сама отправка
  const [confirmSkip, setConfirmSkip] = useState<"skip" | "later" | null>(null);
  // #414 п. 5: законченная глава — кнопка «Посмотреть главу» и «Следующий вопрос» (продолжение отложено в then)
  const [chapter, setChapter] = useState<{ unit: ChapterUnit; then: () => void; last: boolean } | null>(null);
  // #446: бесплатная глава записана, книга не выбрана — экран с кнопкой на демо-оплату
  const [paywall, setPaywall] = useState<string | null>(null);
  const finishHere = useNarratorFinish();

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
        msg ?? (q ? null : trRef.current("record.allDone")),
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
            kind: "followup",
            mainStoryId: r.storyId ?? prev.mainStoryId ?? null,
            progress: r.progress ?? prev.progress,
            root,
            // З1 (#4): над уточнением — только цитата из ответа рассказчика (она в самом тексте углубления, #1649) или ничего:
            // служебной связки «Это уточнение к вопросу «…».» больше нет; пояснения модели снимает фильтр (и движок, и экран)
            prompt: stripServiceNotes(r.text) || r.text,
          });
        }
        case "nextQuestion":
          return show(asQuestion(r.question, { bridge: r.bridge, pause: r.pause, progress: r.progress, offer: r.offer?.message }), r.upgrade?.message || null);
        case "blockDone":
          if (r.paywall) return showPaywall(r.paywall.message);
          return show(
            r.nextQuestion ? asQuestion(r.nextQuestion, { bridge: r.bridge, progress: r.progress, offer: r.offer?.message }) : null,
            r.upgrade?.message ? `${r.upgrade.message} ${r.message}` : r.message,
            r.progress,
          );
        case "finished":
          return show(null, r.message, r.progress);
      }
    },
    [show, showPaywall],
  );

  /**
   * Ответ интервью → экран. #414 п. 5: глава-раздел закончена — сначала «Посмотреть главу», следующий вопрос — по кнопке.
   * `gated` — ответ после «Отправить»: экран меняем под голос (U2).
   */
  const apply = useCallback(
    (r: AnswerResult, prev: Current, gated = false) => {
      if (r.type !== "followup") {
        const unit = finishedChapter(
          { type: r.type, pause: r.type === "nextQuestion" ? r.pause : false, block: r.type === "blockDone" ? (r.block ?? prev.question.block) : undefined, blockTitle: r.type === "blockDone" ? (r.blockTitle ?? prev.question.blockTitle) : undefined },
          { token, t: trRef.current },
        );
        // П1 (флаг narrator_link): дальше бесплатной главы платит владелец — рассказчику сразу «Глава записана, на сегодня всё»
        if (unit && finishHere && r.type === "blockDone" && r.paywall) return applyNow(r, prev);
        if (unit) {
          stopSpeaking();
          setMessage(null);
          setChapter({ unit, then: () => applyNow(r, prev), last: r.type === "finished" });
          setPhase("chapter");
          return;
        }
      }
      // U2: ответ после «Отправить» — экран меняем, когда готов звук мостика и стихла фраза-ожидание
      const spoken = gated ? spokenOfAnswer(r) : null;
      if (spoken) return void voiceSyncGate(spoken.text, spoken.bridge).then(() => applyNow(r, prev));
      applyNow(r, prev);
    },
    [applyNow, finishHere, token],
  );

  const sessionCall = useCallback(
    async (path: string, body: Record<string, unknown>) => postJson<AnswerResult>(`/api/sessions/${session.current}/${path}`, token, body),
    [postJson, token],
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
          // Р2б: пока сервер отвечал, человек мог уйти (например, в другую книгу) — чужой адрес не переписываем
          const here = `/record/${encodeURIComponent(token)}`;
          if (window.location.pathname === here) window.history.replaceState(null, "", `${here}?resume=1`);
        } catch {
          /* старый браузер — адрес остаётся */
        }
      }
      if (res.paywall) return showPaywall(res.paywall.message);
      if (res.resumed) {
        if (res.followup) {
          // З1 (#4): «Продолжим с того места, где остановились.» остаётся, служебное «Это уточнение к вопросу «…».» — нет
          const back = res.bridge ? stripServiceNotes(res.bridge) || undefined : undefined;
          return show({ question: res.question, prompt: stripServiceNotes(res.followup.text) || res.followup.text, kind: "followup", mainStoryId: res.followup.storyId, ...(back ? { bridge: back } : {}), progress: res.progress });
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
  }, [apply, familyId, nextLocal, postJson, sessionCall, show, showPaywall, stored, storyteller.id, token]);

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
    const send = () => {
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
    // #965: при закрытии вкладки приходят и hidden, и pagehide — «ушли» шлём один раз, до следующего visible
    const once = createLeaveOnce(send);
    const onVisibility = () => (document.visibilityState === "hidden" ? once.leave() : once.back());
    const leave = () => once.leave();
    const back = () => once.back();
    window.addEventListener("pagehide", leave);
    window.addEventListener("pageshow", back);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("pagehide", leave);
      window.removeEventListener("pageshow", back);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [onFollowup, token]);

  // #169: каждый новый вопрос озвучивается сам, один раз (ключ — текст, а не объект вопроса). Браузер не дал звук
  // без нажатия — через ~1 с кнопка становится «▶ Прослушать вопрос» (useSpeechState → blocked).
  // Д9: «По-казахски» — вместо русского вопроса звучит казахский клип; на экране всё как было
  const voiced = current ? spokenPrompt({ kind: current.kind, prompt: current.prompt, kk: current.question.kk }, props.kkVoice) : null;
  // Л2d: textOnly — озвучки нет совсем (ни облачной, ни голосом браузера): вопрос на экране текстом
  const questionText = current && phase === "ask" && !props.textOnly ? [current.bridge, voiced].filter(Boolean).join(" ") : null;
  const russianText = current && voiced !== current.prompt ? [current.bridge, current.prompt].filter(Boolean).join(" ") : null;
  const questionBridge = current && phase === "ask" ? (current.bridge ?? null) : null; // #593: мостик — отдельным запросом
  const speech = useSpeechState();
  const speechBlocked = Boolean(questionText) && speech.status === "blocked" && speech.text === questionText;
  useEffect(() => {
    if (!questionText) return;
    if (russianText) setBrowserFallback(questionText, russianText); // нет сети — голос браузера читает по-русски
    speak(questionText, { auto: true, bridge: questionBridge });
  }, [questionText, questionBridge]);
  useVoicePreload(true, token, () => session.current, questionText); // #572: пока отвечают — качаем следующий вопрос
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
    [postJson, token],
  );

  // Главу после уточнений собирает сервер (/api/sessions/:id/answer → releaseAfterInterview), здесь ничего не нужно.

  /** После сохранения рассказа — запустить конвейер и спросить агента, что дальше. */
  async function advanceAfter(storyId: string, prev: Current) {
    void drive(storyId);
    if (!session.current) {
      local.current.done.add(prev.question.id);
      setSaved(savedFull(prev.kind, tr));
      return nextLocal();
    }
    dontWait.current = false;
    try {
      const t0 = Date.now();
      // по времени: запрос сам ждёт до 8 с
      while (Date.now() - t0 < POLL_TOTAL_MS && !dontWait.current) {
        try {
          const r = await sessionCall("answer", { storyId, waitMs: ANSWER_WAIT_MS });
          voiceStage("text"); // замер: ответ интервью пришёл; фразы-ожидания «до текста» больше не нужны
          // #851 п. 3: перед уточнением — «Записали.», перед новым вопросом — полная плашка
          setSaved(r.type === "followup" ? savedShort(tr) : savedFull(prev.kind, tr));
          return apply(r, prev, true);
        } catch (e) {
          if ((e as { code?: string }).code !== "not_ready") throw e;
          await sleep(POLL_FAST_MS);
        }
      }
      // Расшифровки пока нет (I2) — рассказ сохранён: засчитываем его ответом (#107) и идём дальше без уточнений.
      const skipped = await sessionCall("skip", { action: "skip", storyId });
      voiceStage("text");
      setSaved(savedFull(prev.kind, tr));
      apply(skipped, prev, true);
    } catch (e) {
      if (isGone(e)) {
        persist(null);
        session.current = null;
        local.current.done.add(prev.question.id);
        setPhase("loading");
        return void start();
      }
      console.warn("[record] агент не ответил, идём по банку:", e instanceof Error ? e.message : e);
      setSaved(savedFull(prev.kind, tr));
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
    // #677 D: у записи частями ранние части уже на сервере — ждём только последнюю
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
      setSaved(str(m.prompt) ? tr("record.savedTo", { prompt: str(m.prompt)! }) : tr("record.saved"));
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
    // #851 п. 3: плашку ставит ответ интервью (уточнение или новый вопрос) — пока ждём, её нет
    setSaved(null);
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
      return nextLocal(action === "later" ? tr("record.laterAck") : null);
    }
    setPhase("loading");
    try {
      const r = await sessionCall("skip", { action });
      // «хватит уточнять» на уточнении — глава по основной истории закончена (#414 п. 5)
      apply(r, prev); // фразу «вернёмся позже» агент отдаёт в bridge
    } catch (e) {
      if (isGone(e)) {
        persist(null);
        setPhase("loading");
        return void start();
      }
      setError(errorText(e, tr("act.err.net"), tr("record.err.move")));
      setPhase("ask");
    }
  }

  // А3 (#1876): вопрос и «Прослушать вопрос» видны целиком при любом размере экрана и длине вопроса
  const fitRef = useAskFit(phase === "ask" && current ? `${take}|${current.prompt}` : null, recording);
  const wide = phase === "ask" || phase === "loading" || phase === "waiting"; // лёжа — две колонки: вопрос и запись

  function listen() {
    if (!current || recording || props.textOnly) return;
    speak([current.bridge, voiced].filter(Boolean).join(" "), { bridge: current.bridge });
  }

  // #1677: стена оплаты — одна на обе ветки, на языке интерфейса (payIn); без payIn — на языке экрана, как было
  const wall = (
    <StoryLocale locale={props.payIn?.locale ?? null}>
      <PaywallCard token={token} text={props.payIn?.text ?? paywall} {...(props.editionWall ? { cards: props.editionWall } : {})} v3={Boolean(props.v3)} />
    </StoryLocale>
  );

  // Д3a (флаг design_v3): экран записи v3 (макет docs/design/v3/source/Product.html, левый телефон): шапка семьи → «← К книге»
  // и прогресс по вопросам темы → крупный вопрос → внизу, в зоне большого пальца, запись. Состояния, кнопки, их порядок,
  // тексты и data-testid — те же, что в прежней разметке ниже (её не трогаем: без флага HTML тот же). Меняете поведение
  // экрана — меняйте обе ветки, пока v3 не станет единственной.
  if (props.v3) {
    return (
      <div className={REC_V3.page} data-testid="record-v3" data-design="v3">
        {/* без переключателя языка: экран рассказчика — без лишних действий во время записи (его не было и раньше) */}
        <SiteHeaderV3 variant="family" tone="dark" locale={false} />
        <main ref={fitRef} className={`${REC_V3.main} ${ASK_FIT.root} ${ASK_FIT.record3} ${wide ? ASK_FIT.wide : ""}`}>
          <div className={REC_V3.top}>
            {/* З1 (#3, флаг lang_live): чип «Вопросы: <язык> ▾» — в строке «← К книге», справа; без чипа — как было */}
            {props.langChip ? (
              <div className="flex items-center justify-between gap-3">
                <Link href={`/f/${token}`} className={REC_V3.back}>
                  {tr("nav.backToBook")}
                </Link>
                {props.langChip}
              </div>
            ) : (
              <Link href={`/f/${token}`} className={REC_V3.back}>
                {tr("nav.backToBook")}
              </Link>
            )}
            <InterviewProgress
              v3
              current={current && phase !== "finished" ? { block: current.question.block, title: blockName(current.question.blockTitle) } : null}
              progress={current?.progress ?? (phase === "finished" ? doneAtEnd : null)}
              kind={current?.kind ?? "question"}
              showLine={phase === "ask"}
            />
          </div>
          {saved && phase !== "loading" && (
            <p className={REC_V3.toast} role="status" aria-live="polite" data-testid="record-saved">
              {saved}
            </p>
          )}
          {message && <p className={REC_V3.info}>{message}</p>}
          {error && <FailNote text={error} className={REC_V3.error} />}

          {phase === "loading" && <p className={REC_V3.soft}>{tr("record.loading")}</p>}

          {phase === "waiting" && (
            <div className={`${REC_V3.card} ${ASK_FIT.narrow}`}>
              <p className={REC_V3.text}>{tr("record.thinking")}</p>
              {listening && (
                <p data-voice-listening className={`text-center ${REC_V3.soft}`} aria-live="polite">
                  {tr("record.listening")}
                </p>
              )}
              <WaitSkip
                onSkip={() => {
                  dontWait.current = true;
                }}
                className={REC_V3.secondary}
              />
            </div>
          )}

          {phase === "chapter" && chapter && (
            <section className={REC_V3.card} aria-labelledby="chapter-done">
              <h2 id="chapter-done" className={REC_V3.h2}>
                {chapter.unit.lead}
              </h2>
              <p className={REC_V3.text}>{chapter.unit.note ?? tr("record.chapter.note")}</p>
              <Link href={chapter.unit.href} className={REC_V3.primary}>
                {chapter.unit.label}
              </Link>
              <button data-testid="chapter-next" type="button" onClick={chapter.then} className={REC_V3.secondary}>
                {chapter.last ? tr("record.next") : tr("record.nextQuestion")}
              </button>
            </section>
          )}

          {phase === "paywall" && wall}

          {phase === "finished" && (
            <div className="flex flex-col gap-4">
              <p className={REC_V3.thanks}>{tr("record.thanks", { name: storyteller.name })}</p>
              {props.recipeInvite && <RecipeInvite token={token} v3 {...(props.askLang ? { lang: props.askLang } : {})} />}
              <Link href={`/f/${token}`} className={REC_V3.primary}>
                {tr("nav.toBook")}
              </Link>
            </div>
          )}

          {phase === "ask" && current && (
            <div className={ASK_FIT.body}>
              <div className={ASK_FIT.left}>
              {current.offer && !finishHere && current.kind === "question" && (
                <aside className={REC_V3.card} aria-label={tr("record.offer.aria")}>
                  <p className={REC_V3.text}>{current.offer}</p>
                  <Link href={`/checkout/${token}?from=record`} className={REC_V3.secondary}>
                    {tr("record.chooseBook")}
                  </Link>
                </aside>
              )}
              <section className={REC_V3.question} data-ask="question">
                <p className={REC_V3.blockTitle} data-block-title>
                  {blockName(current.question.blockTitle)}
                  {koTail(current.question.blockTitle) && <span lang="ko"> · {current.question.blockTitle.ko}</span>}
                </p>
                {current.bridge && <p className={REC_V3.bridge}>{current.bridge}</p>}
                {current.pause && <p className={REC_V3.note}>{tr("record.pause")}</p>}
                <h1 className={REC_V3.h1}>{current.prompt}</h1>
                {current.kind === "question" && current.question.kin && <p className={REC_V3.line} data-testid="record-kin">{kinBy(current.question.kin)}</p>}
                {current.kind === "question" && <QuestionLines question={current.question} line={line} langs={lineLangs} className={REC_V3.line} />}
                {/* Л2d: en / uk — вопросы только текстом (голоса нет до Л3): вместо «Прослушать» — пометка */}
                {props.textOnly && <p className={REC_V3.soft} data-testid="record-text-only">{tr("lang.live.textOnly")}</p>}
                {canSpeak() && !props.textOnly && (
                  <button
                    data-testid="record-listen"
                    type="button"
                    onClick={listen}
                    disabled={recording}
                    title={recording ? tr("record.speakBlocked") : undefined}
                    className={speechBlocked ? REC_V3.primary : v3Button("secondary", "lg", "dark", "self-start")}
                  >
                    <ListenLabel v3 speech={speech} text={questionText} blocked={tr("record.listenBlocked")} idle={tr("record.listenIdle")} />
                  </button>
                )}
                {canSpeak() && speechBlocked && <p className={`-mt-1 ${REC_V3.soft}`}>{tr("record.tapToHear")}</p>}
              </section>
              </div>

              <div className={ASK_FIT.notes} data-ask="notes">
              {pending?.restored && !sameQuestion(pending.restored, current) && typeof pending.restored.prompt === "string" && (
                <p className={REC_V3.info}>{tr("record.restored", { prompt: pending.restored.prompt })}</p>
              )}

              <MicHint v3 />
              </div>

              {/* З1 (#2): запись — закреплена внизу экрана над панелью Safari (safe-area): кнопка видна без прокрутки */}
              <div className={REC_V3.bottom} data-testid="record-dock" data-ask="dock">
                <Recorder v3 key={take} {...long.recorder} onSend={onSend} sendLabel={tr("record.sendStory")} draftKey={draftKey} draftMeta={draftMetaOf(current)} onTakeChange={setPending} autoSend={props.autoSend} onAutoSend={setAutoBusy} />

                {confirmSkip ? (
                  <div ref={intoView} className={REC_V3.confirm} role="alertdialog" aria-label={tr("record.notSent")}>
                    <p className={REC_V3.text}>{confirmSkip === "later" ? tr("record.confirm.later") : tr("record.confirm.skip")}</p>
                    <div className="grid grid-cols-2 gap-3">
                      <button data-testid="record-skip-cancel" type="button" onClick={() => setConfirmSkip(null)} className={REC_V3.primary}>
                        {tr("record.confirm.no")}
                      </button>
                      <button data-testid="record-skip-confirm" type="button" onClick={() => void skip(confirmSkip, true)} className={REC_V3.secondary}>
                        {tr("record.confirm.yes")}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    {/* «Пропустить» и «Вернуться позже» — тихие кнопки (текстом), второй план после записи; во время записи недоступны */}
                    <button data-testid="record-skip" type="button" onClick={() => void skip("skip")} disabled={recording || autoBusy} className={REC_V3.quiet}>
                      {tr("record.skip")}
                    </button>
                    <button data-testid="record-later" type="button" onClick={() => void skip("later")} disabled={recording || autoBusy} className={REC_V3.quiet}>
                      {tr("record.later")}
                    </button>
                    {recording && <p className={`col-span-2 ${REC_V3.soft}`}>{tr("record.recordingNote")}</p>}
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    );
  }

  return (
    <main ref={fitRef} className={`mx-auto flex min-h-dvh max-w-xl flex-col gap-5 px-5 py-6 ${ASK_FIT.root} ${ASK_FIT.record} ${wide ? ASK_FIT.wide : ""}`}>
      <AppHeader back={{ href: `/f/${token}`, label: tr("nav.backToBook") }}>
        <InterviewProgress
          current={current && phase !== "finished" ? { block: current.question.block, title: blockName(current.question.blockTitle) } : null}
          progress={current?.progress ?? (phase === "finished" ? doneAtEnd : null)}
          kind={current?.kind ?? "question"}
          showLine={phase === "ask"}
        />
      </AppHeader>
      {props.langChip && <div className="flex justify-end">{props.langChip}</div>}

      {/* З1 (#2): плашка поверх экрана, без сдвига вёрстки; исчезает сама через 2,5 с */}
      {saved && phase !== "loading" && (
        <p className={`${cardCls("paper", "sm", "text-success", "border-success/40")} ${SAVED_TOAST_POS} shadow-card`} role="status" aria-live="polite" data-testid="record-saved">
          {saved}
        </p>
      )}
      {message && <p className={cardCls("deep", "md", "text-ink")}>{message}</p>}
      {error && <FailNote text={error} className={cardCls("paper", "md", "text-danger", "border-danger/40")} />}

      {phase === "loading" && <p className="text-elder text-muted">{tr("record.loading")}</p>}

      {phase === "waiting" && (
        <div className={cardCls("deep", "md", `flex flex-col gap-4 ${ASK_FIT.narrow}`)}>
          <p className="text-elder">{tr("record.thinking")}</p>
          {/* U2: фразы-ожидания кончились — тишина и тихий индикатор */}
          {listening && (
            <p data-voice-listening className="text-center text-muted" aria-live="polite">
              {tr("record.listening")}
            </p>
          )}
          {/* #630 (б): кнопка появляется через ≈ 10 с ожидания, до этого — индикатор */}
          <WaitSkip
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
          <p className="text-ink-soft">{chapter.unit.note ?? tr("record.chapter.note")}</p>
          <Link href={chapter.unit.href} className={`button ${buttonCls("primary", "lg", MAIN)}`}>
            {chapter.unit.label}
          </Link>
          <button data-testid="chapter-next" type="button" onClick={chapter.then} className={buttonCls("secondary")}>
            {chapter.last ? tr("record.next") : tr("record.nextQuestion")}
          </button>
        </section>
      )}

      {phase === "paywall" && wall}

      {phase === "finished" && (
        <div className="flex flex-col gap-4">
          <p className="font-serif text-2xl">{tr("record.thanks", { name: storyteller.name })}</p>
          {props.recipeInvite && <RecipeInvite token={token} {...(props.askLang ? { lang: props.askLang } : {})} />}
          <Link href={`/f/${token}`} className={`button ${buttonCls("primary", "lg", MAIN)}`}>
            {tr("nav.toBook")}
          </Link>
        </div>
      )}

      {phase === "ask" && current && (
        <div className={ASK_FIT.body}>
          <div className={ASK_FIT.left}>
          {current.offer && !finishHere && current.kind === "question" && (
            <aside className={cardCls("paper", "md", "flex flex-col gap-3")} aria-label={tr("record.offer.aria")}>
              <p className="text-ink">{current.offer}</p>
              <Link href={`/checkout/${token}?from=record`} className={buttonCls("secondary", "md", "font-semibold text-seal", "border-seal")}>
                {tr("record.chooseBook")}
              </Link>
            </aside>
          )}
          <section className="flex flex-col gap-3" data-ask="question">
            <p className="text-sm text-muted">
              {blockName(current.question.blockTitle)}
              {koTail(current.question.blockTitle) && <span lang="ko"> · {current.question.blockTitle.ko}</span>}
            </p>
            {current.bridge && <p className="text-ink-soft italic">{current.bridge}</p>}
            {current.pause && (
              <p className={cardCls("paper", "sm", "text-ink-soft", "border-jade/40")}>
                {tr("record.pause")}
              </p>
            )}
            <h1 className="font-serif text-elder leading-snug sm:text-kiosk">{current.prompt}</h1>
            {current.kind === "question" && current.question.kin && <p className="text-ink-soft" data-testid="record-kin">{kinBy(current.question.kin)}</p>}
            {/* #233: корейская строка — только у семей с пакетом корё-сарам (у остальных банк отдаёт ko пустым); #304 — и с корейским в книге */}
            {/* #553: вопрос звучит формулировкой — сначала «≈» и вопрос банка, потом перевод самой формулировки */}
            {current.kind === "question" && <QuestionLines question={current.question} line={line} langs={lineLangs} />}
            {props.textOnly && <p className="text-sm text-muted" data-testid="record-text-only">{tr("lang.live.textOnly")}</p>}
            {canSpeak() && !props.textOnly && (
              <button data-testid="record-listen"
                type="button"
                onClick={listen}
                disabled={recording}
                title={recording ? tr("record.speakBlocked") : undefined}
                className={`press rounded-button disabled:opacity-50 ${
                  // #413: телефон не дал включить звук сам (iPhone Safari без нажатия) — большая заметная кнопка, а не тишина
                  // #556: с хорошим голосом — ещё крупнее, для пожилого человека (≥ 56 px); звучит файл, не голос браузера
                  speechBlocked
                    ? "w-full bg-seal px-6 py-4 font-semibold text-paper shadow-card min-h-16 text-elder"
                    : "min-h-12 self-start border border-line bg-paper px-5 py-3 active:bg-paper-deep"
                }`}
              >
                <ListenLabel speech={speech} text={questionText} blocked={tr("record.listenBlocked")} idle={tr("record.listenIdle")} />
              </button>
            )}
            {canSpeak() && speechBlocked && <p className="-mt-1 text-sm text-muted">{tr("record.tapToHear")}</p>}
          </section>
          </div>

          <div className={ASK_FIT.notes} data-ask="notes">
          {pending?.restored && !sameQuestion(pending.restored, current) && typeof pending.restored.prompt === "string" && (
            <p className={cardCls("deep", "md", "text-ink-soft")}>{tr("record.restored", { prompt: pending.restored.prompt })}</p>
          )}

          <MicHint />
          </div>

          {/* З1 (#2): запись — закреплена внизу экрана над панелью Safari (safe-area): кнопка видна без прокрутки */}
          <div className={RECORD_DOCK} data-testid="record-dock" data-ask="dock">
          <Recorder key={take} {...long.recorder} onSend={onSend} sendLabel={tr("record.sendStory")} draftKey={draftKey} draftMeta={draftMetaOf(current)} onTakeChange={setPending} autoSend={props.autoSend} onAutoSend={setAutoBusy} />

          {confirmSkip ? (
            <div className={cardCls("paper", "md", "mt-2 flex flex-col gap-3", "border-warning/40")} ref={intoView} role="alertdialog" aria-label={tr("record.notSent")}>
              <p className="text-ink">{confirmSkip === "later" ? tr("record.confirm.later") : tr("record.confirm.skip")}</p>
              <div className="grid grid-cols-2 gap-3">
                <button data-testid="record-skip-cancel" type="button" onClick={() => setConfirmSkip(null)} className={buttonCls("primary")}>
                  {tr("record.confirm.no")}
                </button>
                <button data-testid="record-skip-confirm" type="button" onClick={() => void skip(confirmSkip, true)} className={buttonCls("secondary", "md", "text-ink-soft")}>
                  {tr("record.confirm.yes")}
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {/* D2: «Пропустить» и «Вернуться позже» — тихие кнопки (текстом), второй план после записи */}
              {/* #65: во время записи пропустить нельзя — иначе запись сбрасывалась */}
              <button data-testid="record-skip"
                type="button"
                onClick={() => void skip("skip")}
                disabled={recording || autoBusy}
                className={buttonCls("quiet")}
              >
                {tr("record.skip")}
              </button>
              <button data-testid="record-later"
                type="button"
                onClick={() => void skip("later")}
                disabled={recording || autoBusy}
                className={buttonCls("quiet")}
              >
                {tr("record.later")}
              </button>
              {recording && <p className="col-span-2 text-sm text-muted">{tr("record.recordingNote")}</p>}
            </div>
          )}
          </div>
        </div>
      )}
    </main>
  );
}

/** Л4c (#1352): язык речи экрана записи — пока экран открыт; ушли с экрана — снова ru (другие экраны говорят по-русски). */
function useSpeechLangOf(lang: "ko" | "en" | "uk" | "tr" | undefined): void {
  useEffect(() => {
    setSpeechLang(lang ?? "ru");
    return () => setSpeechLang("ru");
  }, [lang]);
}
