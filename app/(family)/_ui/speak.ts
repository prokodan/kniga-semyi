"use client";
// Озвучка вопроса. Во время записи озвучка заблокирована (#100): старт записи сам глушит её и ждёт тишины — см.
// components/recorder/silence.ts.
//
// #572 (флаг question_voice): вопрос звучит одним хорошим голосом — обработанными MP3 (HTMLAudioElement, файлы из
// памяти браузера). Решение Данила (#593): ВСЕ вопросы — синтезом, голос браузера — только при поломке. Пока голос
// готовится — status "preparing" (кнопка «Вопрос · голос готовится»).
//  - Рассказчик закончил ответ (нажал «Отправить») — сразу короткий отклик из библиотеки (speakAck: «Спасибо.»,
//    «Понимаю…»), пока идут расшифровка и next_question.
//  - Персональный мостик модели и вопрос — два запроса сразу (синтез на сервере начат, как готов текст). Вопрос, совпадающий
//    с текстом банка, — из библиотеки (предзагружен). Оба готовы — один склеенный MP3: мостик → вопрос без паузы.
//  - Живой мостик не готов за LIVE_WAIT_MS (8 с) — нейтральный мостик из библиотеки, затем вопрос. Пора говорить, а нечего
//    — фраза-ожидание («Так… сейчас спрошу дальше»). Живой вопрос не готов за 8 с с его очереди / упал / файл не скачался
//    → голос браузера (поломка).
//  - Фраза-ожидание — от нажатия «Отправить» (поправка 02.12): текста следующего вопроса нет спустя PRE_TEXT_FILLER_MS
//    (3 с) — звучит фраза-ожидание, не дожидаясь текста; до мостика — не больше двух, подряд одна и та же не звучит.
//    Вторая: текста всё нет — через SILENCE_MS (2,5 с) тишины; текст уже пришёл — посередине ожидаемой тишины до
//    мостика (BRIDGE_EXPECT_MS), чтобы мостик не ждал, пока она договорит.
//  - Каждый вопрос — замер в /admin/voice: синтезом или браузером, время до первого звука и до вопроса (sendBeacon);
//    после «Отправить» — ещё и этапы от нажатия: загрузка → текст → отклик → мостик → вопрос (voiceStage, stages).
// Без флага — только голос браузера (ru-RU), всё как было. Флаг включает экран: useQuestionVoice(on, token) и
// useVoicePreload(on, token, session, вопрос). speak(text, { bridge }) — мостик отдельно (начало text).
//
// #169: одна озвучка за раз.
//  - Перед любым speak — cancel (и пауза аудио); у каждого запуска свой номер: события старой фразы (onend / onerror
//    после cancel, «ended» старого файла) новую не трогают.
//  - Автоозвучка нового вопроса (auto) того же текста не повторяется: эффект React может сработать дважды.
//  - Браузер может не дать звук без жеста пользователя (iOS Safari, Android Chrome): фраза тогда висит в очереди
//    и потом играет вместе с ручным нажатием — вопрос звучал дважды. Если автоозвучка не стартовала за
//    AUTO_START_MS — снимаем её из очереди и показываем «▶ Прослушать вопрос» (status = "blocked").
//  - #413: iPhone Safari без жеста не играет, но `speechSynthesis.speaking` при этом уже true, а onstart не приходит —
//    раньше это принималось за «звучит», и вопрос молчал без заметной кнопки. На WebKit верим только onstart.
//    Ошибка автоозвучки до старта («not-allowed» и т. п., кроме нашей отмены) — тоже «blocked», а не тихий idle.
//  - #572: у аудио то же: play() без жеста → NotAllowedError → «blocked»; верим только событию playing. Звук
//    разблокируем на первом жесте страницы (тихий файл на том же элементе) и в нажатии «▶ Прослушать вопрос».
//  - #556: на экран интервью приходят и с другого экрана (после оплаты — «Продолжить запись»): жест был там, а
//    разблокировать некому — вопрос молчал до «▶». Тот экран зовёт primeVoice() в нажатии и переходит без перезагрузки.
//
// U2 (флаг voice_sync, поверх question_voice): «экран появляется под голос, без наложений» — одна очередь звука на ход
// после «Отправить»: отклик → не больше двух фраз-ожиданий (пауза 1,5–2 с, потом тихое «Слушаю…») → экран следующего
// вопроса меняется, только когда готов звук мостика и стихла звучащая фраза (voiceSyncGate) → через 0,4 с мостик и сразу
// вопрос. Мостик не готов за 3 с после текста — экран без мостика, звучит вопрос. Правила — components/recorder/voice-sync.ts.
// Без флага (setVoiceSync не звали) — прежний путь, ни одна его строка не меняется.
import { useEffect, useSyncExternalStore } from "react";
import { isAppleWebKit } from "@/components/recorder/mime";
import { isSpeechBlocked, onSpeechBlocked, setVoiceAudio } from "@/components/recorder/silence";
import { viaTablet } from "@/lib/centers/kiosk/pass";
import { normalizeText, segmentWith } from "@/lib/voice/segment";
import {
  canStartFiller,
  fillerGap,
  gateDecision,
  pickFiller,
  SYNC_FALLBACK_MS,
  SYNC_FIRST_FILLER_MS,
  SYNC_MAX_FILLERS,
  SYNC_SCREEN_TO_BRIDGE_MS,
  type GateOutcome,
  type SyncLog,
} from "@/components/recorder/voice-sync";

/** Столько ждём старта автоозвучки, потом — кнопка «▶ Прослушать вопрос» */
export const AUTO_START_MS = 1000;
/**
 * #593: живой мостик модели ждём столько с показа вопроса (потом — нейтральный мостик из библиотеки); живой вопрос —
 * столько с момента, когда подошла его очередь (с фразой-ожиданием; потом — голос браузера, поломка). Было 4 с на глаз.
 */
export const LIVE_WAIT_MS = 8000;
/** #593: пора говорить (показан вопрос), а нечего — спустя столько звучит фраза-ожидание из библиотеки */
export const FILLER_AFTER_MS = 600;
/**
 * Фразы-ожидания (#593, поправка 02.12): до мостика — не больше двух (считая ту, что прозвучала ещё до прихода текста);
 * после прозвучавшего мостика, пока ждём вопрос, — ещё одна.
 */
const MAX_FILLERS_BEFORE_BRIDGE = 2;
const MAX_FILLERS_AFTER_BRIDGE = 1;
/** Нажали «Отправить», а текста следующего вопроса нет спустя столько — фраза-ожидание (отсчёт от нажатия, не от текста) */
export const PRE_TEXT_FILLER_MS = 3000;
/** Следующая фраза-ожидание — не раньше чем через столько тишины после прошлой (цель — тишина не дольше ≈ 2,5 с подряд) */
export const SILENCE_MS = 2500;
/**
 * Сколько обычно проходит от прихода текста до готового живого мостика (синтез на сервере начат вместе с ответом):
 * медиана синтеза gemini-3.8-flash-tts 4,0 с (ai_usage, 02.12) + ≈ 0,3 с на доставку файла. По этому сроку вторая
 * фраза-ожидание ставится ПОСЕРЕДИНЕ ожидаемой тишины — чтобы не было ни долгой паузы, ни мостика, который ждёт, пока
 * она договорит. Сменили голос на заметно более быстрый или медленный — поправить (этапы в /admin/voice покажут).
 */
export const BRIDGE_EXPECT_MS = 4300;
/** Меньше такой паузы вокруг фразы-ожидания не оставляем: иначе она сливается с соседним звуком */
const MIN_GAP_MS = 700;
/** Текст пришёл (voiceStage("text")), а вопрос не начали озвучивать за столько — ход закончился не вопросом (глава, оплата) */
const TURN_ADOPT_MS = 3000;
/** Нажатие «Отправить» старше — уже не «ход» этого вопроса */
const TURN_TTL_MS = 90_000;
/** MP3 библиотеки и живого синтеза — 64 кбит/с: 8 байт на миллисекунду (длительность мостика в склеенном файле) */
const MP3_BYTES_PER_MS = 8;
/** #593: мостик готов, а вопрос докачивается — столько ждём, чтобы сыграть их одним MP3 */
const JOIN_GRACE_MS = 250;
/** #572: дольше файл библиотеки не качаем — это уже поломка сети, тогда голос браузера */
export const LIBRARY_WAIT_MS = 30_000;
/** Сколько сервер держит один запрос, дожидаясь живого синтеза (меньше LIVE_WAIT_MS — успеть повторить) */
const SERVER_WAIT_MS = 3500;
/** Повторное нажатие быстрее этого, пока фраза стартует, — то же нажатие (двойной тап) */
const DOUBLE_TAP_MS = 400;

/** preparing — #572: хороший голос готовится (синтез / скачивание файла); starting — play() вызван, ждём звука */
export type SpeechStatus = "idle" | "preparing" | "starting" | "speaking" | "blocked";
export interface SpeechState {
  status: SpeechStatus;
  text: string | null;
}

const IDLE: SpeechState = { status: "idle", text: null };
let state: SpeechState = IDLE;
let gen = 0;
let startedAt = 0;
let timer: ReturnType<typeof setTimeout> | null = null;
const listeners = new Set<() => void>();

function set(next: SpeechState) {
  state = next;
  for (const l of listeners) l();
}

function clearTimer() {
  if (timer) clearTimeout(timer);
  timer = null;
}

/**
 * Л4c (#1352): язык речи экрана — язык вопросов рассказчика (ko / en / uk; ТР4 — tr); ru — как было. Облаку уходит во тело
 * /api/voice/speak (живой синтез — текст как есть, без русских правил произношения), голосу браузера — свой язык.
 */
export type SpeechLang = "ru" | "ko" | "en" | "uk" | "tr";
const BROWSER_LANG: Record<SpeechLang, string> = { ru: "ru-RU", ko: "ko-KR", en: "en-US", uk: "uk-UA", tr: "tr-TR" };
let speechLang: SpeechLang = "ru";
export function setSpeechLang(lang: SpeechLang | null | undefined): void {
  speechLang = lang ?? "ru";
}
export const currentSpeechLang = (): SpeechLang => speechLang;

function ruVoice(): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis.getVoices();
  const tag = BROWSER_LANG[speechLang];
  const pre = tag.slice(0, 2).toLowerCase();
  return voices.find((v) => v.lang === tag && v.localService) ?? voices.find((v) => v.lang.toLowerCase().startsWith(pre));
}

function appleWebKit(): boolean {
  return typeof navigator !== "undefined" && isAppleWebKit(navigator.userAgent, navigator.maxTouchPoints);
}

function hasSynth(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

function hasAudio(): boolean {
  return typeof window !== "undefined" && typeof window.Audio === "function";
}

// ---------------- #572: хороший голос (аудио с сервера) ----------------

/** Включено экраном (флаг question_voice) — токен семьи для /api/voice/speak. null — только голос браузера. */
let cloud: { token: string } | null = null;
let audio: HTMLAudioElement | null = null;
let unlocked = false;
let silentUri: string | null = null;
/** Куски библиотеки, которые браузер уже знает: нормализованный текст → постоянная ссылка (предзагрузка, ответы сервера). */
const known = new Map<string, string>();
/** Файлы в памяти браузера: ссылка → Blob. Играем из памяти: без сети в момент вопроса и без Range-запросов Safari. */
const blobs = new Map<string, Promise<Blob>>();
/** blob-URL того, что играет сейчас (вопрос из нескольких файлов — одним склеенным MP3, без паузы между ними) */
let playingUrl: string | null = null;
const BLOB_MAX = 40;
/** Ссылки на весь вопрос (повтор, «▶ Прослушать») — без нового запроса; подписанные живут час, берём 50 мин. */
const urlCache = new Map<string, { urls: string[]; at: number }>();
const URL_TTL_MS = 50 * 60 * 1000;
/** Замер: о каждом вопросе — один раз */
const reported = new Set<string>();

/** Тихий WAV (50 мс, 8 кГц) — разблокировать элемент в жесте пользователя. */
function silentWavUri(): string {
  const samples = 400;
  const b = new Uint8Array(44 + samples * 2);
  const v = new DataView(b.buffer);
  const str = (o: number, s: string) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  str(0, "RIFF");
  v.setUint32(4, 36 + samples * 2, true);
  str(8, "WAVE");
  str(12, "fmt ");
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 1, true);
  v.setUint32(24, 8000, true);
  v.setUint32(28, 16000, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  str(36, "data");
  v.setUint32(40, samples * 2, true);
  let bin = "";
  for (const x of b) bin += String.fromCharCode(x);
  return `data:audio/wav;base64,${btoa(bin)}`;
}

function audioEl(): HTMLAudioElement {
  if (!audio) {
    audio = new Audio();
    audio.preload = "auto";
    audio.setAttribute("playsinline", "");
    setVoiceAudio(audio); // старт записи глушит и его (silence.ts)
  }
  return audio;
}

/**
 * Разблокировать звук: вызывать только из обработчика жеста (нажатие, касание). WebKit снимает запрет на звук элемента,
 * как только play() вызван в жесте, — дальше тот же элемент играет и без жеста. Уже звучит — не трогаем.
 */
function unlockAudio(): void {
  if (unlocked || !hasAudio()) return;
  const a = audioEl();
  if (!a.paused) {
    unlocked = true;
    return;
  }
  const silent = (silentUri ??= silentWavUri());
  try {
    a.src = silent;
    const p = a.play();
    unlocked = true;
    void p
      ?.then(() => {
        if (a.src === silent) a.pause(); // настоящий вопрос мог уже заменить тихий файл — его не трогаем
      })
      .catch(() => {}); // AbortError — src уже сменил вопрос
  } catch {
    // нет звука на устройстве — останется голос браузера
  }
}

/**
 * #556: нажатие на экране ПЕРЕД интервью («Продолжить запись» после оплаты) — жест. Разблокируем звук прямо в его
 * обработчике; переход на /record — клиентский (документ и этот элемент аудио те же), поэтому первый вопрос прозвучит
 * сам, без «▶ Прослушать вопрос». Вызывать только из обработчика нажатия и только семье с флагом question_voice.
 */
export function primeVoice(): void {
  unlockAudio();
}

const GESTURES = ["touchend", "click", "keydown"] as const;
let gestureHooked = false;
function hookFirstGesture(): void {
  if (gestureHooked || typeof document === "undefined") return;
  gestureHooked = true;
  const onGesture = () => {
    unlockAudio();
    if (unlocked) for (const g of GESTURES) document.removeEventListener(g, onGesture, true);
  };
  for (const g of GESTURES) document.addEventListener(g, onGesture, true);
}

/** Скачать файл в память (предзагрузка или перед проигрыванием). Повтор — тот же промис; ошибка — забываем. */
export function loadAudio(url: string): Promise<Blob> {
  let p = blobs.get(url);
  if (p) return p;
  p = fetch(url, { cache: "force-cache" }).then((r) => {
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return r.blob();
  });
  p.catch(() => blobs.delete(url));
  blobs.set(url, p);
  while (blobs.size > BLOB_MAX) blobs.delete(blobs.keys().next().value as string);
  return p;
}

/** Куски вопроса → один MP3 (кадры MP3 одной частоты и битрейта склеиваются как есть): мостик → вопрос без паузы. */
function joined(parts: Blob[]): string {
  if (playingUrl) URL.revokeObjectURL(playingUrl);
  playingUrl = URL.createObjectURL(parts.length === 1 ? parts[0]! : new Blob(parts, { type: "audio/mpeg" }));
  return playingUrl;
}

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error("timeout")), ms);
    p.then(
      (v) => (clearTimeout(t), resolve(v)),
      (e) => (clearTimeout(t), reject(e)),
    );
  });
}

type Kind = "library" | "live" | "mixed";
type Reason = "timeout" | "failed" | "network";
type Resolved = { ok: true; blobs: Blob[]; kind: Kind } | { ok: false; reason: Reason; kind: Kind };
/** Срок ожидания куска: число можно сдвинуть, пока ждём (вопросу срок ставится, когда подошла его очередь) */
interface Deadline {
  at: number;
}

interface SpeakPart {
  kind: "library" | "live";
  text: string;
  url: string | null;
  failed?: boolean;
}

async function askServer(text: string, token: string, waitMs: number): Promise<SpeakPart[] | null> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), LIBRARY_WAIT_MS);
  try {
    const res = await fetch(viaTablet("/api/voice/speak", token), {
      method: "POST",
      headers: { "content-type": "application/json", "x-family-token": token },
      body: JSON.stringify({ text, waitMs, ...(speechLang !== "ru" ? { lang: speechLang } : {}) }),
      signal: ctrl.signal,
      cache: "no-store",
    });
    if (!res.ok) return null;
    const j = (await res.json()) as { parts?: SpeakPart[] };
    if (!Array.isArray(j.parts) || !j.parts.length) return null;
    for (const p of j.parts) if (p.kind === "library" && p.url) known.set(normalizeText(p.text), p.url); // запомнить
    return j.parts;
  } catch {
    return null;
  } finally {
    clearTimeout(t);
  }
}

/**
 * Файлы одного куска речи (мостика или вопроса). Целиком из известных кусков библиотеки — без сервера. Иначе сервер:
 * библиотека — сразу, живой синтез — ждём до срока `dl` (запрос повторяем). Готовые файлы скачиваем в память.
 */
async function resolveAudio(text: string, token: string, dl: Deadline): Promise<Resolved> {
  const cached = urlCache.get(text);
  if (cached && Date.now() - cached.at < URL_TTL_MS) return load(cached.urls, "library");
  const local = segmentWith(text, (t) => known.has(t));
  if (local.length && local.every((p) => p.kind === "library")) return load(local.map((p) => known.get(normalizeText(p.text))!), "library");

  let kind: Kind = "live";
  for (;;) {
    const parts = await askServer(text, token, Math.max(0, Math.min(SERVER_WAIT_MS, dl.at - Date.now() - 300)));
    if (!parts) return { ok: false, reason: "network", kind };
    const live = parts.filter((p) => p.kind === "live");
    kind = live.length === 0 ? "library" : live.length === parts.length ? "live" : "mixed";
    if (parts.every((p) => p.url)) {
      const urls = parts.map((p) => p.url!);
      urlCache.set(text, { urls, at: Date.now() });
      return load(urls, kind);
    }
    if (live.some((p) => p.failed)) return { ok: false, reason: "failed", kind };
    for (const p of parts) if (p.url) void loadAudio(p.url).catch(() => {}); // готовые куски — в память, пока ждём живое
    if (dl.at - Date.now() <= 0) return { ok: false, reason: "timeout", kind };
  }

  async function load(urls: string[], k: Kind): Promise<Resolved> {
    try {
      return { ok: true, blobs: await withTimeout(Promise.all(urls.map(loadAudio)), LIBRARY_WAIT_MS), kind: k };
    } catch {
      return { ok: false, reason: "network", kind: k };
    }
  }
}

/** Промис + «уже готов?» без ожидания */
function track<T>(p: Promise<T>): { p: Promise<T>; done: () => T | undefined } {
  let v: T | undefined;
  void p.then((x) => (v = x));
  return { p, done: () => v };
}

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, Math.max(0, ms)));

/** Замер (#572, #593): как прозвучал вопрос; время до первого звука и до самого вопроса; фраза-ожидание; нейтральный мостик. */
function report(
  text: string,
  token: string,
  m: { outcome: "synth" | "browser"; kind: Kind; waitMs: number; totalMs: number; filler: boolean; bridgeNeutral: boolean; reason?: string; stages?: Stages | null },
): void {
  if (reported.has(text)) return;
  reported.add(text);
  const body = JSON.stringify({
    token,
    outcome: m.outcome,
    kind: m.kind,
    waitMs: Math.round(m.waitMs),
    totalMs: Math.round(m.totalMs),
    filler: m.filler,
    bridgeNeutral: m.bridgeNeutral,
    ...(m.reason ? { reason: m.reason } : {}),
    ...(m.stages && Object.keys(m.stages).length ? { stages: m.stages } : {}),
  });
  try {
    if (typeof navigator !== "undefined" && navigator.sendBeacon?.("/api/voice/metric", new Blob([body], { type: "application/json" }))) return;
    void fetch("/api/voice/metric", { method: "POST", headers: { "content-type": "application/json" }, body, keepalive: true }).catch(() => {});
  } catch {
    // замер не мешает интервью
  }
}

function stopAudio(): void {
  try {
    audio?.pause();
  } catch {
    // нечего глушить
  }
}

/** Фраза из набора библиотеки (отклик, фраза-ожидание, нейтральный мостик): случайная, не та же, что в прошлый раз. */
interface Pool {
  urls: string[];
  last: string | null;
}
const fillerPool: Pool = { urls: [], last: null };
const ackPool: Pool = { urls: [], last: null };
const neutralPool: Pool = { urls: [], last: null };
/** #1277: язык фраз, на котором собраны пулы (ответ /api/voice/upcoming; нет поля — ru). */
let poolLang = "ru";

/** Выбрать фразу, но ещё не считать её прозвучавшей (её могут так и не сыграть): файл и «отметить сыгранной». */
async function choose(pool: Pool): Promise<{ blob: Blob; used: () => void } | null> {
  const rest = pool.urls.filter((u) => u !== pool.last);
  const url = rest[Math.floor(Math.random() * rest.length)] ?? pool.urls[0];
  if (!url) return null;
  try {
    const blob = await withTimeout(loadAudio(url), 300);
    return { blob, used: () => void (pool.last = url) };
  } catch {
    return null;
  }
}

/** Только уже скачанная (или почти) — ждать такую фразу нельзя; нет — null. */
async function pickFrom(pool: Pool): Promise<Blob | null> {
  const c = await choose(pool);
  c?.used();
  return c?.blob ?? null;
}

/**
 * Сыграть промежуточный звук (отклик, фраза-ожидание, мостик до готовности вопроса) и дождаться конца. Результат:
 * ended — отзвучал; blocked — без жеста не пустили (iPhone): «▶ Прослушать вопрос»; stopped — заглушили / перебили.
 */
function playClip(my: () => boolean, blobs: Blob[], onSound: () => void): Promise<"ended" | "blocked" | "stopped"> {
  return new Promise((resolve) => {
    const a = audioEl();
    const done = (r: "ended" | "blocked" | "stopped") => {
      a.onplaying = a.onended = a.onerror = a.onpause = null;
      resolve(r);
    };
    a.onplaying = () => (my() ? onSound() : undefined);
    a.onended = () => done("ended");
    a.onerror = () => done("ended"); // не сыгралось — идём дальше, это не вопрос
    a.onpause = () => (a.ended ? undefined : done("stopped"));
    a.src = joined(blobs);
    let p: Promise<void> | undefined;
    try {
      p = a.play();
    } catch {
      return done("ended");
    }
    void p?.catch((err: unknown) => {
      const name = (err as { name?: string } | null)?.name;
      if (name === "NotAllowedError") return done("blocked");
      if (name === "AbortError") return done("stopped");
      done("ended");
    });
  });
}

/** #593: играет отклик после ответа или фраза-ожидание до прихода текста — новый вопрос ждёт конца, а не обрывает. */
let ackPlaying: Promise<unknown> | null = null;

function prelude(p: Promise<unknown>): void {
  const q = p.finally(() => {
    if (ackPlaying === q) ackPlaying = null;
  });
  ackPlaying = q;
}

/** Этапы от нажатия «Отправить», мс: загрузка готова → текст пришёл → отклик → (фраза-ожидание) → мостик → вопрос. */
export interface Stages extends SyncLog {
  upload?: number;
  text?: number;
  ack?: number;
  filler?: number;
  bridge?: number;
  question?: number;
}

/** Ход: от нажатия «Отправить» до звука следующего вопроса. */
interface Turn {
  /** Когда нажали */
  at: number;
  /** Фраз-ожиданий уже прозвучало (до мостика) и когда стихла последняя */
  fillers: number;
  lastFillerEnd: number | null;
  /** Ответ интервью пришёл (voiceStage("text")) — фразы-ожидания «до текста» больше не нужны */
  textAt: number | null;
  /** Следующий вопрос уже озвучивается — ход его */
  taken: boolean;
  stages: Stages;
  timer: ReturnType<typeof setTimeout> | null;
  /** U2 (voice_sync): ход одной очереди звука — фразы этого ожидания и сменился ли уже экран */
  sync?: { thisWait: Set<string>; shown: boolean };
}
let turn: Turn | null = null;

function dropTurn(): void {
  if (turn?.timer) clearTimeout(turn.timer);
  turn = null;
  prepared = null; // U2
  setListening(false);
}

/** Вопрос начинает озвучиваться: если он — продолжение нажатия «Отправить», забрать ход (счётчик фраз, этапы). */
function adoptTurn(now: number): Turn | null {
  const t = turn;
  if (!t || t.taken) return null;
  if (t.timer) clearTimeout(t.timer);
  t.timer = null;
  const fresh = t.textAt !== null ? now - t.textAt < TURN_ADOPT_MS : now - t.at < TURN_TTL_MS;
  if (!fresh) {
    turn = null;
    return null;
  }
  t.taken = true;
  t.stages.text ??= now - t.at;
  return t;
}

/**
 * Этап хода для замера (/admin/voice → «Как прозвучали вопросы»): экран зовёт после загрузки записи ("upload") и когда
 * пришёл ответ интервью ("text"). С приходом текста фразы-ожидания «до текста» прекращаются. Без нажатия — ничего.
 */
export function voiceStage(stage: "upload" | "text"): void {
  const t = turn;
  if (!t || t.taken) return;
  const now = Date.now();
  t.stages[stage] ??= now - t.at;
  if (stage !== "text") return;
  t.textAt ??= now;
  if (t.timer) clearTimeout(t.timer);
  t.timer = null;
  // U2: текст пришёл, а экран следом не позвал voiceSyncGate (глава закончена, интервью кончилось) — ожидание окончено
  if (t.sync) queueMicrotask(() => turn === t && prepared?.turn !== t && endWait(t));
}

/**
 * Ход закончился без следующего вопроса (запись не загрузилась; сохранили запись к другому вопросу): фразы-ожидания
 * больше не нужны. Уже звучащий отклик договаривает.
 */
export function voiceTurnOver(): void {
  dropTurn();
}

/**
 * #593 (поправка Данила): рассказчик закончил ответ (нажал «Отправить») — сразу короткий отклик из библиотеки («Спасибо.»,
 * «Понимаю…»), пока идут расшифровка и next_question. Подряд один и тот же не звучит. Только с хорошим голосом.
 * Отсюда же — отсчёт хода: текста следующего вопроса нет спустя PRE_TEXT_FILLER_MS — фраза-ожидание, не дожидаясь текста
 * (и ещё одна через SILENCE_MS тишины; всего до мостика — не больше MAX_FILLERS_BEFORE_BRIDGE).
 */
export function speakAck(): void {
  if (!cloud || !hasAudio() || isSpeechBlocked()) return;
  unlockAudio(); // нажатие «Отправить» — жест
  const my = ++gen;
  clearTimer();
  dropTurn();
  if (hasSynth()) window.speechSynthesis.cancel();
  set({ status: "idle", text: null });
  const t: Turn = { at: Date.now(), fillers: 0, lastFillerEnd: null, textAt: null, taken: false, stages: {}, timer: null };
  turn = t;
  if (ackPool.urls.length) {
    prelude(pickFrom(ackPool).then((b) => (b && my === gen && !isSpeechBlocked() ? playClip(() => my === gen, [b], () => (t.stages.ack ??= Date.now() - t.at)) : null)));
  }
  if (sync) return syncWait(t, my); // U2: фразы-ожидания ведёт одна очередь — до смены экрана, а не до прихода текста
  /** всё ещё ждём текст этого хода: вопрос не начался, ответ не пришёл, ничего не перебило */
  const waiting = () => turn === t && !t.taken && t.textAt === null && my === gen && !isSpeechBlocked();
  const arm = (at: number) => {
    t.timer = setTimeout(
      () => {
        t.timer = null;
        void (async () => {
          if (ackPlaying) await ackPlaying; // отклик договаривает
          if (!waiting() || t.fillers >= MAX_FILLERS_BEFORE_BRIDGE) return;
          const f = await pickFrom(fillerPool);
          if (!f || !waiting()) return;
          t.fillers++;
          const p = playClip(() => turn === t, [f], () => (t.stages.filler ??= Date.now() - t.at)).then((r) => {
            t.lastFillerEnd = Date.now();
            return r;
          });
          prelude(p);
          await p;
          if (waiting() && t.fillers < MAX_FILLERS_BEFORE_BRIDGE) arm(Date.now() + SILENCE_MS);
        })();
      },
      Math.max(0, at - Date.now()),
    );
  };
  arm(t.at + PRE_TEXT_FILLER_MS);
}

/**
 * Хорошим голосом (#593): мостик и вопрос — два запроса сразу (на сервере синтез обоих уже идёт с момента, как готов
 * текст). Оба готовы — один склеенный MP3 без паузы: мостик → вопрос. Живой мостик не готов за LIVE_WAIT_MS — нейтральный
 * мостик из библиотеки. Пора говорить, а нечего — фраза-ожидание (до мостика — не больше двух, считая прозвучавшую до
 * прихода текста; между ними — не меньше SILENCE_MS тишины). Живой вопрос не готов за LIVE_WAIT_MS с его очереди или
 * поломка — голос браузера (только вопрос, если мостик уже прозвучал).
 */
function speakCloud(text: string, opts: { auto?: boolean; onEnd?: () => void; bridge?: string | null }, token: string): void {
  if (sync && prepared && prepared.text === text && prepared.decided) return speakSync(prepared, text, opts, token); // U2
  const my = ++gen;
  const mine = () => my === gen;
  clearTimer();
  if (hasSynth()) window.speechSynthesis.cancel();
  if (!ackPlaying) stopAudio(); // отклик после ответа договаривает (около секунды)
  if (!opts.auto) unlockAudio(); // нажатие «▶ Прослушать» — жест: файл заиграет и после ожидания
  const since = Date.now();
  startedAt = since;
  set({ status: "preparing", text });
  // вопрос — продолжение нажатия «Отправить»: счётчик фраз-ожиданий и этапы замера — от нажатия
  const t = adoptTurn(since);
  const stage = (k: keyof Stages, at = Date.now()) => {
    if (t) t.stages[k] ??= Math.max(0, Math.round(at - t.at));
  };

  const b = opts.bridge?.trim();
  const split = b && text.startsWith(b) && text.length > b.length ? { bridge: b, question: text.slice(b.length).trim() } : null;
  const bridgeDl: Deadline = { at: since + LIVE_WAIT_MS };
  const questionDl: Deadline = { at: since + LIBRARY_WAIT_MS }; // точный срок — когда подойдёт очередь вопроса
  // два запроса сразу — параллельно
  const bridgeR = split ? track(resolveAudio(split.bridge, token, bridgeDl)) : null;
  const questionR = track(resolveAudio(split ? split.question : text, token, questionDl));

  let firstSound: number | null = null;
  const sound = () => (firstSound ??= Date.now());
  let preFillers = t?.fillers ?? 0;
  let postFillers = 0;
  let lastFillerEnd: number | null = null;
  let bridgeNeutral = false;
  let bridgeSounded = false;
  let blocked = false;

  const block = () => {
    blocked = true;
    clearTimer();
    gen++;
    set({ status: "blocked", text });
  };
  /**
   * Пора говорить, а кусок не готов — фраза-ожидание; играет до конца. true — прозвучала (можно ждать следующую).
   * post — мостик уже прозвучал, ждём вопрос: сразу. pre — до мостика: первая — спустя FILLER_AFTER_MS с показа вопроса;
   * следующая — посередине ожидаемой тишины между прошлой фразой и мостиком (since + BRIDGE_EXPECT_MS): паузы до и
   * после равны и мостик её не ждёт; если места нет (мостик уже должен быть, а его нет) — после SILENCE_MS тишины.
   */
  const fillIfWaiting = async (r: { p: Promise<unknown>; done: () => unknown }, phase: "pre" | "post"): Promise<boolean> => {
    const can = () => (phase === "pre" ? preFillers < MAX_FILLERS_BEFORE_BRIDGE : postFillers < MAX_FILLERS_AFTER_BRIDGE);
    if (!can() || r.done()) return false;
    const picked = await choose(fillerPool); // длительность фразы нужна до того, как решим, когда ей звучать
    if (!picked) return false;
    const f = picked.blob;
    let due = 0;
    if (phase === "pre") {
      due = since + FILLER_AFTER_MS;
      if (lastFillerEnd !== null) {
        const room = (since + BRIDGE_EXPECT_MS - lastFillerEnd - f.size / MP3_BYTES_PER_MS) / 2;
        due = Math.max(due, lastFillerEnd + (room >= MIN_GAP_MS ? Math.min(room, SILENCE_MS) : SILENCE_MS));
      }
    }
    if (!r.done()) await Promise.race([r.p, sleep(due - Date.now())]);
    if (r.done() || !mine() || !can() || isSpeechBlocked()) return false;
    if (phase === "pre") preFillers++;
    else postFillers++;
    picked.used();
    const res = await playClip(mine, [f], () => {
      sound();
      stage("filler");
    });
    lastFillerEnd = Date.now();
    if (res === "blocked" && mine()) block();
    return res === "ended";
  };
  /** до мостика: фразы-ожидания одна за другой (через тишину), пока кусок не готов и лимит не исчерпан */
  const fillUntilReady = async (r: { p: Promise<unknown>; done: () => unknown }): Promise<void> => {
    while (!r.done() && mine() && !blocked && (await fillIfWaiting(r, "pre")));
  };

  void (async () => {
    if (ackPlaying) await ackPlaying;
    if (!mine()) return;
    lastFillerEnd = t?.lastFillerEnd ?? null; // фраза-ожидание до прихода текста могла только что доиграть

    // 1. мостик
    let bridgeBlobs: Blob[] = [];
    let bridgeKind: Kind | null = null;
    if (bridgeR) {
      await fillUntilReady(bridgeR);
      const r = await bridgeR.p;
      if (!mine()) return;
      if (r.ok) {
        bridgeBlobs = r.blobs;
        bridgeKind = r.kind;
      } else {
        const n = await pickFrom(neutralPool); // живой мостик не успел / упал — нейтральный из библиотеки
        if (n) {
          bridgeBlobs = [n];
          bridgeKind = "library";
          bridgeNeutral = true;
        }
      }
      if (!mine()) return;
      // вопрос вот-вот будет (файл докачивается) — подождать чуть-чуть и сыграть одним MP3, без паузы
      if (bridgeBlobs.length && !questionR.done()) await Promise.race([questionR.p, sleep(JOIN_GRACE_MS)]);
      if (!mine()) return;
      if (bridgeBlobs.length && !questionR.done()?.ok) {
        // вопрос ещё не готов — мостик звучит сам, вопрос — следом
        set({ status: "speaking", text });
        const res = await playClip(mine, bridgeBlobs, () => {
          sound();
          stage("bridge");
        });
        if (res === "blocked" && mine()) return block();
        if (!mine()) return;
        bridgeSounded = res === "ended";
        bridgeBlobs = [];
        set({ status: "preparing", text });
      }
    }

    // 2. вопрос: его очередь — с этого момента LIVE_WAIT_MS
    const turn = Date.now();
    questionDl.at = Math.min(questionDl.at, turn + LIVE_WAIT_MS);
    if (bridgeSounded) await fillIfWaiting(questionR, "post");
    else await fillUntilReady(questionR);
    const q = await questionR.p;
    if (!mine() || blocked) return; // перебили: новый вопрос, стоп, нажатие, блокировка звука
    if (isSpeechBlocked()) return set({ status: "idle", text }); // пока готовили, началась запись

    const kinds = [bridgeKind, q.kind].filter((k): k is Kind => k !== null);
    const kind: Kind = kinds.every((k) => k === "library") ? "library" : kinds.every((k) => k === "live") ? "live" : "mixed";
    const base = () => ({ kind, filler: preFillers + postFillers > 0, bridgeNeutral, stages: t?.stages ?? null });
    if (!q.ok) {
      const now = Date.now();
      stage("question", now);
      report(text, token, { outcome: "browser", ...base(), waitMs: (firstSound ?? now) - since, totalMs: now - since, reason: q.reason });
      // поломка: синтез вопроса не готов / упал / файл не скачался — голос браузера, только то, что ещё не прозвучало
      return speakBrowser(split && bridgeSounded ? split.question : text, { ...opts, display: text });
    }
    const bridgeMs = bridgeBlobs.reduce((n, x) => n + x.size, 0) / MP3_BYTES_PER_MS;
    playUrls([joined([...bridgeBlobs, ...q.blobs])], my, text, opts, () => {
      const now = Date.now();
      // мостик и вопрос одним MP3: мостик зазвучал сейчас, вопрос — после его длительности (по размеру файла)
      if (bridgeBlobs.length) stage("bridge", now);
      stage("question", now + bridgeMs);
      report(text, token, { outcome: "synth", ...base(), waitMs: (firstSound ?? now) - since, totalMs: now - since });
    }, () => {
      const now = Date.now();
      report(text, token, { outcome: "browser", ...base(), waitMs: (firstSound ?? now) - since, totalMs: now - since, reason: "error" });
    });
  })();
}

/**
 * Ф1 (staging 11.12): файл хорошего голоса скачан, но не заиграл (ошибка декодера, пустой ответ) — раньше голос браузера
 * включался молча, без замера, и такой «робот» в /admin/voice не был виден. Теперь до голоса браузера — `onFail`
 * (замер «browser / error»).
 */
function playUrls(
  urls: string[],
  my: number,
  text: string,
  opts: { auto?: boolean; onEnd?: () => void },
  onFirstSound?: () => void,
  onFail?: () => void,
): void {
  const a = audioEl();
  let i = 0;
  let started = false;
  set({ status: "starting", text });
  const finish = () => {
    clearTimer();
    set({ status: "idle", text });
    opts.onEnd?.();
  };
  const fallback = () => {
    if (my !== gen) return;
    if (started) return finish(); // уже звучало хорошим голосом — не дочитывать браузером
    onFail?.();
    speakBrowser(text, opts);
  };
  const blocked = () => {
    clearTimer();
    gen++;
    stopAudio();
    set({ status: "blocked", text });
  };
  a.onplaying = () => {
    if (my !== gen) return;
    if (!started) onFirstSound?.();
    started = true;
    clearTimer();
    if (state.status !== "speaking") set({ status: "speaking", text });
  };
  a.onended = () => {
    if (my !== gen) return;
    i += 1;
    if (i < urls.length) return playNext();
    finish();
  };
  a.onpause = () => {
    // заглушили снаружи (старт записи — silence.ts): «звучит» больше не правда; своё «ended» сюда не попадает
    if (my !== gen || a.ended || !urls.includes(a.src) || state.status !== "speaking") return;
    clearTimer();
    set({ status: "idle", text });
  };
  a.onerror = () => {
    if (my !== gen || !urls.includes(a.src)) return; // ошибка тихого файла разблокировки — не наша
    fallback();
  };
  const playNext = () => {
    if (my !== gen) return;
    a.src = urls[i]!;
    let p: Promise<void> | undefined;
    try {
      p = a.play();
    } catch {
      return fallback();
    }
    void p?.catch((err: unknown) => {
      if (my !== gen) return;
      // #413 для аудио: без жеста iPhone не играет — «▶ Прослушать вопрос»
      if ((err as { name?: string } | null)?.name === "NotAllowedError") return blocked();
      if ((err as { name?: string } | null)?.name === "AbortError") return; // src сменили — новый запуск
      fallback();
    });
  };
  if (opts.auto) {
    timer = setTimeout(() => {
      timer = null;
      if (my !== gen || state.status !== "starting") return;
      blocked(); // не стартовал — не дать заиграть позже вместе с ручным нажатием
    }, AUTO_START_MS);
  }
  playNext();
}

/** Адрес хранилища (Supabase) — preconnect при открытии экрана записи: первый файл не ждёт TLS. */
function storageOrigin(): string | null {
  try {
    const u = process.env.NEXT_PUBLIC_SUPABASE_URL;
    return u ? new URL(u).origin : null;
  } catch {
    return null;
  }
}

/** Предзагрузить то, что, скорее всего, прозвучит следующим (GET /api/voice/upcoming): ссылки запомнить, файлы — в память. */
export async function preloadVoice(token: string, session: string | null): Promise<number> {
  try {
    const q = session ? `?session=${encodeURIComponent(session)}` : "";
    const res = await fetch(viaTablet(`/api/voice/upcoming${q}`, token), { headers: { "x-family-token": token }, cache: "no-store" });
    if (!res.ok) return 0;
    const j = (await res.json()) as { items?: { text: string; url: string; role?: "ack" | "filler" | "neutral" | "wait" }[]; lang?: string };
    const items = Array.isArray(j.items) ? j.items : [];
    for (const it of items) known.set(normalizeText(it.text), it.url);
    // #1277 (Л2a, флаг interview_lang_full): сервер прислал пулы на другом языке фраз сессии — прежние (русские) больше не
    // звучат: для языка без клипов лучше тишина, чем русская фраза. Без поля lang — ru, как раньше.
    const lang = typeof j.lang === "string" && j.lang ? j.lang : "ru";
    if (lang !== poolLang) {
      for (const pool of [ackPool, fillerPool, neutralPool, waitPool]) {
        pool.urls = [];
        pool.last = null;
      }
      poolLang = lang;
    }
    // #593: отклики после ответа, фразы-ожидания, нейтральные мостики
    // U2: "wait" — фразы-ожидания одной очереди звука (сервер шлёт их только семье с флагом voice_sync)
    for (const [role, pool] of [["ack", ackPool], ["filler", fillerPool], ["neutral", neutralPool], ["wait", waitPool]] as const) {
      const urls = items.filter((it) => it.role === role).map((it) => it.url);
      if (urls.length) pool.urls = urls;
    }
    // по одному: не отнимать канал у файла текущего вопроса на медленной сети
    for (const it of items) await loadAudio(it.url).catch(() => {});
    return items.length;
  } catch {
    return 0;
  }
}

/**
 * #572 предзагрузка: экран с флагом зовёт при каждом новом вопросе (`at` — его текст). Через секунду после показа
 * (сначала — звук текущего вопроса) качаем следующий вопрос костяка, через одного, переход главы и частые мостики.
 * При открытии экрана — preconnect к хранилищу и приветствие.
 */
export function useVoicePreload(on: boolean | undefined, token: string, session: () => string | null, at: string | null): void {
  useEffect(() => {
    if (!on || typeof window === "undefined") return;
    const origin = storageOrigin();
    if (origin && !document.querySelector(`link[rel="preconnect"][href="${origin}"]`)) {
      const l = document.createElement("link");
      l.rel = "preconnect";
      l.href = origin;
      l.crossOrigin = "anonymous";
      document.head.appendChild(l);
    }
  }, [on]);
  useEffect(() => {
    if (!on) return;
    // сессия — в ref экрана: читаем в момент предзагрузки (она назначается раньше показа вопроса)
    const t = setTimeout(() => void preloadVoice(token, session()), at ? 1000 : 0);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- session — геттер ref, новая функция на каждом рендере
  }, [on, token, at]);
}

/**
 * Экран интервью включает хороший голос (флаг question_voice с сервера) для своей семьи. Выключен / ушли с экрана —
 * снова только голос браузера.
 */
export function useQuestionVoice(on: boolean | undefined, token: string): void {
  useEffect(() => {
    if (!on) return;
    setQuestionVoice(token);
    return () => {
      if (cloud?.token === token) setQuestionVoice(null);
    };
  }, [on, token]);
}

/** Включить (токен семьи) / выключить (null) хороший голос. Экран зовёт через useQuestionVoice; тесты — напрямую. */
export function setQuestionVoice(token: string | null): void {
  if (!token || !hasAudio()) {
    cloud = null;
    return;
  }
  cloud = { token };
  hookFirstGesture();
}

// ---------------- U2 (флаг voice_sync): одна очередь звука ----------------

/** Экран с флагом voice_sync включил очередь (useVoiceSync). Выключено — прежний путь, байт в байт. */
let sync = false;
/** Фразы-ожидания очереди (роль "wait" из /api/voice/upcoming); пусто — прежние фразы-ожидания (запасной путь) */
const waitPool: Pool = { urls: [], last: null };
/** Звучащую фразу (≤ 1,5 с) дослушиваем; если звук «завис» и не кончается — не дольше столько сверх страховки */
const SYNC_PLAYING_CAP_MS = 2000;
/** Фразы прошлого ожидания: одна и та же в соседних ожиданиях не звучит */
let prevWait = new Set<string>();
/** После последней фразы-ожидания — тишина и тихий индикатор «Слушаю…» на экране ожидания */
let listening = false;
const listeningListeners = new Set<() => void>();
function setListening(v: boolean): void {
  if (listening === v) return;
  listening = v;
  for (const l of listeningListeners) l();
}

type Tracked = { p: Promise<Resolved>; done: () => Resolved | undefined };
/** Звук следующего вопроса, который готовим, пока экран ожидания ещё на месте (voiceSyncGate → speakSync). */
interface Prepared {
  text: string;
  split: { bridge: string; question: string } | null;
  bridgeR: Tracked | null;
  questionR: Tracked;
  turn: Turn;
  /** экран сменился без мостика: не успел за 3 с или синтез упал */
  skipBridge: boolean;
  /** экран уже сменили — можно играть */
  decided: boolean;
}
let prepared: Prepared | null = null;

/** Экран включает очередь (флаг voice_sync) поверх хорошего голоса. Тесты зовут напрямую. */
export function setVoiceSync(on: boolean): void {
  sync = on;
  if (!on) {
    prepared = null;
    setListening(false);
  }
}

/** Экран интервью с флагом voice_sync (RecordFlow, киоск). Выключен / ушли с экрана — прежний путь. */
export function useVoiceSync(on: boolean | undefined): void {
  useEffect(() => {
    if (!on) return;
    setVoiceSync(true);
    return () => setVoiceSync(false);
  }, [on]);
}

function subscribeListening(l: () => void) {
  listeningListeners.add(l);
  return () => {
    listeningListeners.delete(l);
  };
}

/** true — фразы-ожидания кончились, ждём молча: экран показывает тихое «Слушаю…». */
export function useVoiceListening(): boolean {
  return useSyncExternalStore(subscribeListening, () => listening, () => false);
}

/** Для тестов: индикатор «Слушаю…» сейчас */
export function isVoiceListening(): boolean {
  return listening;
}

/** Звук того, что прозвучит первым (мостик, без мостика — вопрос), уже готов этому ходу? */
function headReady(t: Turn): boolean {
  const p = prepared;
  if (!p || p.turn !== t) return false;
  return Boolean((p.bridgeR ?? p.questionR).done()?.ok);
}

/**
 * Фразы-ожидания хода: первая — через SYNC_FIRST_FILLER_MS от «Отправить», следующая — через 1,5–2 с тишины; не больше
 * SYNC_MAX_FILLERS; не начинается, если звук мостика готов или экран уже сменился. После последней — «Слушаю…».
 */
function syncWait(t: Turn, my: number): void {
  const s = (t.sync = { thisWait: new Set<string>(), shown: false });
  const alive = () => turn === t && !s.shown && my === gen && !isSpeechBlocked();
  void (async () => {
    await sleep(t.at + SYNC_FIRST_FILLER_MS - Date.now());
    while (alive()) {
      if (ackPlaying) await ackPlaying; // отклик договаривает
      if (!alive() || !canStartFiller({ fillers: t.fillers, headReady: headReady(t), shown: s.shown, playing: false })) return;
      const pool = waitPool.urls.length ? waitPool : fillerPool;
      const url = pickFiller(pool.urls, s.thisWait, prevWait);
      if (!url) return;
      let blob: Blob;
      try {
        blob = await withTimeout(loadAudio(url), 300); // фразы предзагружены; ждать файл фразы нельзя
      } catch {
        return;
      }
      if (!alive() || headReady(t)) return; // пока доставали файл, звук мостика стал готов
      s.thisWait.add(url);
      pool.last = url;
      t.fillers++;
      t.stages.fillers = t.fillers;
      const p = playClip(alive, [blob], () => (t.stages.filler ??= Date.now() - t.at));
      prelude(p); // экран ждёт её конца (voiceSyncGate)
      const r = await p;
      t.lastFillerEnd = Date.now();
      if (r !== "ended") return;
      if (t.fillers >= SYNC_MAX_FILLERS) {
        if (alive()) setListening(true);
        return;
      }
      await sleep(fillerGap());
    }
  })();
}

/** Экран сменился: ожидание закончено — его фразы не повторяем в следующем, индикатор гасим. */
function endWait(t: Turn): void {
  if (!t.sync || t.sync.shown) return;
  t.sync.shown = true;
  prevWait = t.sync.thisWait;
  setListening(false);
}

/**
 * U2: пришёл текст следующего вопроса — экран ещё НЕ меняем. Сразу и параллельно готовим звук мостика и вопроса; промис
 * разрешается, когда экран пора сменить: звук мостика (без мостика — вопроса) готов и звучащая фраза дослушана, или
 * страховка — не готов через SYNC_FALLBACK_MS после текста / синтез упал (мостик тогда пропускаем). Не тот ход, флаг
 * выключен, нет хорошего голоса — null сразу: экран меняется, как раньше.
 */
export function voiceSyncGate(text: string, bridge?: string | null): Promise<GateOutcome | null> {
  const t = turn;
  if (!sync || !cloud || !hasAudio() || !t || t.taken || !t.sync || t.sync.shown) return Promise.resolve(null);
  const token = cloud.token;
  const textAt = Date.now();
  t.textAt ??= textAt;
  t.stages.text ??= textAt - t.at;
  const b = bridge?.trim();
  const split = b && text.startsWith(b) && text.length > b.length ? { bridge: b, question: text.slice(b.length).trim() } : null;
  // мостик ждать дольше страховки незачем (+ 0,3 с: последний запрос к серверу успевает дождаться синтеза); вопрос — не
  // дольше, чем раньше: без мостика — LIVE_WAIT_MS от текста, с мостиком — LIVE_WAIT_MS после страховки (было — после 8 с)
  const bridgeR = split ? track(resolveAudio(split.bridge, token, { at: textAt + SYNC_FALLBACK_MS + 300 })) : null;
  const questionR = track(resolveAudio(split ? split.question : text, token, { at: textAt + (split ? SYNC_FALLBACK_MS : 0) + LIVE_WAIT_MS }));
  const head = bridgeR ?? questionR;
  void head.p.then((r) => {
    if (r.ok) t.stages.textBridge ??= Date.now() - textAt;
  });
  const p: Prepared = { text, split, bridgeR, questionR, turn: t, skipBridge: false, decided: false };
  prepared = p;
  return new Promise((resolve) => {
    const check = () => {
      if (prepared !== p || turn !== t) {
        endWait(t);
        return resolve(null); // перебили: стоп, новый ход
      }
      const h = head.done();
      const o = gateDecision({
        headReady: Boolean(h?.ok),
        headFailed: Boolean(h && !h.ok && h.reason !== "timeout"),
        sinceText: Date.now() - textAt,
        // звучащую фразу дослушиваем, но не дольше SYNC_PLAYING_CAP_MS сверх страховки (файл «завис» — не ждём вечно)
        playing: ackPlaying !== null && Date.now() - textAt < SYNC_FALLBACK_MS + SYNC_PLAYING_CAP_MS,
      });
      if (!o) return void setTimeout(check, 50);
      p.decided = true;
      p.skipBridge = Boolean(bridgeR) && !bridgeR!.done()?.ok;
      t.stages.fallback = o === "ready" ? 0 : 1;
      t.stages.fillers = t.fillers;
      endWait(t);
      resolve(o);
    };
    check();
  });
}

/** U2: экран сменился (voiceSyncGate) — через SYNC_SCREEN_TO_BRIDGE_MS мостик и сразу вопрос; без мостика — вопрос. */
function speakSync(p: Prepared, text: string, opts: { auto?: boolean; onEnd?: () => void }, token: string): void {
  const my = ++gen;
  const mine = () => my === gen;
  clearTimer();
  if (hasSynth()) window.speechSynthesis.cancel();
  stopAudio();
  if (!opts.auto) unlockAudio();
  const since = Date.now();
  startedAt = since;
  set({ status: "preparing", text });
  prepared = null; // одноразово: «▶ Прослушать» потом — прежним путём (ссылки и файлы уже в памяти)
  const t = p.turn;
  if (turn === t) {
    t.taken = true;
    if (t.timer) clearTimeout(t.timer);
    t.timer = null;
  }
  const stage = (k: keyof Stages, at = Date.now()) => void (t.stages[k] ??= Math.max(0, Math.round(at - t.at)));
  let firstSound: number | null = null;
  const sound = (at = Date.now()) => {
    if (firstSound !== null) return;
    firstSound = at;
    stage("voice", at); // «Отправить» → первый звук следующего вопроса
  };

  void (async () => {
    await sleep(SYNC_SCREEN_TO_BRIDGE_MS);
    if (!mine()) return;
    if (isSpeechBlocked()) return set({ status: "idle", text }); // уже идёт запись
    const br = p.bridgeR && !p.skipBridge ? p.bridgeR.done() : undefined;
    let bridgeBlobs: Blob[] = br?.ok ? br.blobs : [];
    // вопрос вот-вот будет — подождать чуть-чуть и сыграть одним MP3, без паузы
    if (bridgeBlobs.length && !p.questionR.done()) await Promise.race([p.questionR.p, sleep(JOIN_GRACE_MS)]);
    if (!mine()) return;
    let bridgeSounded = false;
    if (bridgeBlobs.length && !p.questionR.done()?.ok) {
      set({ status: "speaking", text });
      const res = await playClip(mine, bridgeBlobs, () => {
        sound();
        stage("bridge");
      });
      if (!mine()) return;
      if (res === "blocked") {
        gen++;
        return set({ status: "blocked", text });
      }
      bridgeSounded = res === "ended";
      bridgeBlobs = [];
      set({ status: "preparing", text });
    }
    const q = await p.questionR.p;
    if (!mine()) return;
    if (isSpeechBlocked()) return set({ status: "idle", text });
    const kinds = [br?.ok ? br.kind : null, q.kind].filter((k): k is Kind => k !== null);
    const kind: Kind = kinds.every((k) => k === "library") ? "library" : kinds.every((k) => k === "live") ? "live" : "mixed";
    const base = () => ({ kind, filler: t.fillers > 0, bridgeNeutral: false, stages: t.stages });
    if (!q.ok) {
      const now = Date.now();
      stage("question", now);
      sound(now);
      report(text, token, { outcome: "browser", ...base(), waitMs: (firstSound ?? now) - since, totalMs: now - since, reason: q.reason });
      // поломка синтеза вопроса — голос браузера; мостик (прозвучавший или пропущенный) не повторяем
      return speakBrowser(p.split && (bridgeSounded || p.skipBridge) ? p.split.question : text, { ...opts, display: text });
    }
    const bridgeMs = bridgeBlobs.reduce((n, x) => n + x.size, 0) / MP3_BYTES_PER_MS;
    playUrls([joined([...bridgeBlobs, ...q.blobs])], my, text, opts, () => {
      const now = Date.now();
      sound(now);
      if (bridgeBlobs.length) stage("bridge", now);
      stage("question", now + bridgeMs);
      report(text, token, { outcome: "synth", ...base(), waitMs: (firstSound ?? now) - since, totalMs: now - since });
    }, () => {
      const now = Date.now();
      report(text, token, { outcome: "browser", ...base(), waitMs: (firstSound ?? now) - since, totalMs: now - since, reason: "error" });
    });
  })();
}

// ---------------- голос браузера ----------------

/** Д9: что читать голосом браузера вместо текста: казахский русским голосом не читаем */
const browserFallbacks = new Map<string, string>();
export function setBrowserFallback(text: string, fallback: string): void {
  browserFallbacks.set(text, fallback);
}

/** Голос браузера (ru-RU). Без проверок повторов — их делает speak(); fallback хорошего голоса зовёт напрямую. */
function speakBrowser(spoken: string, opts: { auto?: boolean; onEnd?: () => void; display?: string }): void {
  const text = opts.display ?? spoken; // на экране и в состоянии кнопки — весь вопрос; вслух — что ещё не прозвучало
  if (!hasSynth()) {
    set({ status: "idle", text });
    return;
  }
  const synth = window.speechSynthesis;
  const my = ++gen;
  clearTimer();
  synth.cancel();
  stopAudio();
  const u = new SpeechSynthesisUtterance(browserFallbacks.get(text) ?? spoken);
  u.lang = BROWSER_LANG[speechLang]; // Л4c: ko / en / uk (ТР4 — tr) — свой язык браузера (ru — как было)
  u.rate = 0.9; // чуть медленнее — для старших
  const voice = ruVoice();
  if (voice) u.voice = voice;
  u.onstart = () => {
    if (my !== gen) return;
    clearTimer();
    set({ status: "speaking", text });
  };
  const done = () => {
    if (my === gen) {
      clearTimer();
      set({ status: "idle", text });
    }
    opts.onEnd?.();
  };
  u.onend = done;
  u.onerror = (e) => {
    const err = (e as SpeechSynthesisErrorEvent | undefined)?.error;
    // #413: автоозвучку не пустили (нет жеста) — показать «▶ Прослушать вопрос», а не замолчать
    if (opts.auto && my === gen && state.status === "starting" && err !== "canceled" && err !== "interrupted") {
      clearTimer();
      gen++;
      set({ status: "blocked", text });
      return;
    }
    done();
  };
  startedAt = Date.now();
  set({ status: "starting", text });
  synth.speak(u);
  if (synth.paused) synth.resume(); // Chrome иногда остаётся на паузе после cancel

  if (opts.auto) {
    timer = setTimeout(() => {
      timer = null;
      if (my !== gen || state.status !== "starting") return;
      // onstart не пришёл, но звучит (старый Chrome на Android). На WebKit speaking = true и у заблокированной фразы (#413).
      if (!appleWebKit() && synth.speaking && !synth.pending) return set({ status: "speaking", text });
      synth.cancel(); // не дать ей заиграть позже вместе с ручным нажатием
      gen++;
      set({ status: "blocked", text });
    }, AUTO_START_MS);
  }
}

// ---------------- чат G3 (флаг welcome_intro): приветствие рассказчика ----------------

export interface WelcomeHandlers {
  /** звук реально пошёл (событие playing) */
  playing: () => void;
  /** браузер не пустил звук без жеста (iPhone Safari: NotAllowedError) или файл не играется */
  notAllowed: () => void;
  paused: () => void;
  ended: () => void;
}

export interface WelcomePlayer {
  play: () => void;
  pause: () => void;
  /** Заглушить и отпустить элемент (уход со страницы, «К первому вопросу»). После stop плеер не оживает. */
  stop: () => void;
}

/**
 * Звук приветствия на том же элементе, что вопросы интервью: его разблокирует жест «Записать первый рассказ» (primeVoice) —
 * переход на экран приветствия клиентский, элемент тот же, и голос стартует сам. Перед стартом глушим всё остальное (#169:
 * одна озвучка за раз). Обработчики — через addEventListener и снимаются в stop(): плеер вопросов (on*) не задеваем.
 * Пауза и снова «▶» — с того же места; отзвучало — «▶» играет сначала.
 */
export function welcomePlayer(blob: Blob, on: WelcomeHandlers): WelcomePlayer {
  const url = URL.createObjectURL(blob);
  const el = audioEl();
  let active = true;
  const mine = () => active && el.src === url;
  const onPlaying = () => mine() && on.playing();
  const onPause = () => mine() && !el.ended && on.paused();
  const onEnded = () => mine() && on.ended();
  el.addEventListener("playing", onPlaying);
  el.addEventListener("pause", onPause);
  el.addEventListener("ended", onEnded);
  return {
    play() {
      if (!active) return;
      if (el.src !== url) {
        stopSpeaking(); // вопрос / голос браузера — молчат
        el.src = url;
      } else if (el.ended) el.currentTime = 0;
      let p: Promise<void> | undefined;
      try {
        p = el.play();
      } catch {
        return on.notAllowed();
      }
      void p?.catch((err: unknown) => {
        if (!mine()) return;
        if ((err as { name?: string } | null)?.name === "AbortError") return; // перебили паузой / stop
        on.notAllowed();
      });
    },
    pause() {
      if (mine()) el.pause();
    },
    stop() {
      if (!active) return;
      if (el.src === url && !el.paused) el.pause();
      active = false;
      el.removeEventListener("playing", onPlaying);
      el.removeEventListener("pause", onPause);
      el.removeEventListener("ended", onEnded);
      URL.revokeObjectURL(url);
    },
  };
}

// ---------------- общий вход ----------------

export function canSpeak(): boolean {
  return hasSynth() || (cloud !== null && hasAudio());
}

export function getSpeechState(): SpeechState {
  return state;
}

/**
 * Озвучить текст. `auto: true` — автоозвучка нового вопроса (без жеста пользователя): не повторяется для того же
 * текста и через AUTO_START_MS без старта снимается из очереди → status "blocked". Без auto — нажатие кнопки.
 */
export function speak(text: string, opts: { auto?: boolean; onEnd?: () => void; bridge?: string | null } = {}): void {
  if (!canSpeak() || isSpeechBlocked()) return; // идёт запись — вопрос не должен попасть в неё
  const same = state.text === text;
  if (opts.auto && same && state.status !== "idle") return; // уже звучит / стартует / показали кнопку — без повторов
  if (!opts.auto && same && state.status === "starting" && Date.now() - startedAt < DOUBLE_TAP_MS) return;
  // #572: нажали «Вопрос», пока голос готовится, — не начинать заново (сроки не сбрасываем), только разблокировать звук
  if (!opts.auto && same && state.status === "preparing") return unlockAudio();
  if (cloud && hasAudio()) return speakCloud(text, opts, cloud.token);
  speakBrowser(text, { auto: opts.auto, onEnd: opts.onEnd });
}

export function stopSpeaking(): void {
  gen++;
  clearTimer();
  dropTurn();
  if (hasSynth()) window.speechSynthesis.cancel();
  stopAudio();
  if (state.status !== "idle") set({ status: "idle", text: state.text });
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

/** Состояние озвучки для кнопки: blocked — автоозвучка не стартовала, показать «▶ Прослушать вопрос». */
export function useSpeechState(): SpeechState {
  return useSyncExternalStore(subscribe, getSpeechState, () => IDLE);
}

/** true, пока идёт запись: кнопку «Прослушать вопрос» делаем недоступной. */
export function useSpeechBlocked(): boolean {
  return useSyncExternalStore(onSpeechBlocked, isSpeechBlocked, () => false);
}
