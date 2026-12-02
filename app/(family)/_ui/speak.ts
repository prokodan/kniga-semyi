"use client";
// Озвучка вопроса. Во время записи озвучка заблокирована (#100): старт записи сам глушит её и ждёт тишины — см.
// components/recorder/silence.ts.
//
// #572 (флаг question_voice): вопрос звучит одним хорошим голосом — аудиофайлом с сервера (HTMLAudioElement): куски из
// студийной библиотеки + живой синтез. Ссылки не пришли за VOICE_WAIT_MS (1,5 с), сети нет, файл не играет — голос
// браузера, как раньше; интервью не ждёт. Без флага — только голос браузера (ru-RU), всё как было. Флаг включает экран:
// useQuestionVoice(on, token). Сигнатура speak() прежняя.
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
import { useEffect, useSyncExternalStore } from "react";
import { isAppleWebKit } from "@/components/recorder/mime";
import { isSpeechBlocked, onSpeechBlocked, setVoiceAudio } from "@/components/recorder/silence";

/** Столько ждём старта автоозвучки, потом — кнопка «▶ Прослушать вопрос» */
export const AUTO_START_MS = 1000;
/** #572: столько ждём ссылки на аудио хорошим голосом, потом — голос браузера */
export const VOICE_WAIT_MS = 1500;
/** Повторное нажатие быстрее этого, пока фраза стартует, — то же нажатие (двойной тап) */
const DOUBLE_TAP_MS = 400;

export type SpeechStatus = "idle" | "starting" | "speaking" | "blocked";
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

function ruVoice(): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis.getVoices();
  return voices.find((v) => v.lang === "ru-RU" && v.localService) ?? voices.find((v) => v.lang.toLowerCase().startsWith("ru"));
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
/** Ссылки на аудио по тексту: повтор и «▶ Прослушать» — без запроса (подпись живёт час, берём 50 мин). */
const urlCache = new Map<string, { urls: string[]; at: number }>();
const URL_TTL_MS = 50 * 60 * 1000;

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

async function fetchUrls(text: string, token: string): Promise<string[] | null> {
  const hit = urlCache.get(text);
  if (hit && Date.now() - hit.at < URL_TTL_MS) return hit.urls;
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), VOICE_WAIT_MS);
  try {
    const res = await fetch("/api/voice/speak", {
      method: "POST",
      headers: { "content-type": "application/json", "x-family-token": token },
      body: JSON.stringify({ text }),
      signal: ctrl.signal,
      cache: "no-store",
    });
    if (!res.ok) return null;
    const j = (await res.json()) as { urls?: unknown };
    const urls = Array.isArray(j.urls) && j.urls.length && j.urls.every((u) => typeof u === "string") ? (j.urls as string[]) : null;
    if (urls) urlCache.set(text, { urls, at: Date.now() });
    return urls;
  } catch {
    return null; // таймаут 1,5 с или нет сети — голос браузера
  } finally {
    clearTimeout(t);
  }
}

function stopAudio(): void {
  try {
    audio?.pause();
  } catch {
    // нечего глушить
  }
}

/** Хорошим голосом: ссылки с сервера → файлы по порядку; не вышло — голос браузера (тот же запуск, без двойного звука). */
function speakCloud(text: string, opts: { auto?: boolean; onEnd?: () => void }, token: string): void {
  const my = ++gen;
  clearTimer();
  if (hasSynth()) window.speechSynthesis.cancel();
  stopAudio();
  if (!opts.auto) unlockAudio(); // нажатие «▶ Прослушать» — жест: файл заиграет и после ожидания ссылок
  startedAt = Date.now();
  set({ status: "starting", text });

  void fetchUrls(text, token).then((urls) => {
    if (my !== gen) return; // перебили: новый вопрос, стоп, нажатие
    if (isSpeechBlocked()) return set({ status: "idle", text }); // пока ждали ссылки, началась запись
    if (!urls) return speakBrowser(text, opts); // не успели / нет сети — голос браузера
    playUrls(urls, my, text, opts);
  });
}

function playUrls(urls: string[], my: number, text: string, opts: { auto?: boolean; onEnd?: () => void }): void {
  const a = audioEl();
  let i = 0;
  let started = false;
  const finish = () => {
    clearTimer();
    set({ status: "idle", text });
    opts.onEnd?.();
  };
  const fallback = () => {
    if (my !== gen) return;
    if (started) return finish(); // уже звучало хорошим голосом — не дочитывать браузером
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

// ---------------- голос браузера ----------------

/** Голос браузера (ru-RU). Без проверок повторов — их делает speak(); fallback хорошего голоса зовёт напрямую. */
function speakBrowser(text: string, opts: { auto?: boolean; onEnd?: () => void }): void {
  if (!hasSynth()) {
    set({ status: "idle", text });
    return;
  }
  const synth = window.speechSynthesis;
  const my = ++gen;
  clearTimer();
  synth.cancel();
  stopAudio();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "ru-RU";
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
export function speak(text: string, opts: { auto?: boolean; onEnd?: () => void } = {}): void {
  if (!canSpeak() || isSpeechBlocked()) return; // идёт запись — вопрос не должен попасть в неё
  const same = state.text === text;
  if (opts.auto && same && state.status !== "idle") return; // уже звучит / стартует / показали кнопку — без повторов
  if (!opts.auto && same && state.status === "starting" && Date.now() - startedAt < DOUBLE_TAP_MS) return;
  if (cloud && hasAudio()) return speakCloud(text, opts, cloud.token);
  speakBrowser(text, opts);
}

export function stopSpeaking(): void {
  gen++;
  clearTimer();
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
