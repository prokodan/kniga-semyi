"use client";
// Озвучка вопроса. Во время записи озвучка заблокирована (#100): старт записи сам глушит её и ждёт тишины — см.
// components/recorder/silence.ts.
//
// #572 (флаг question_voice): вопрос звучит одним хорошим голосом — обработанными MP3 (HTMLAudioElement, файлы из
// памяти браузера): куски студийной библиотеки + живой синтез. Решение Данила 02.12: голос браузера — только запасной,
// на поломку. Пока синтез готовится — status "preparing" (кнопка «Вопрос · голос готовится»).
//  - Вопрос целиком из библиотеки: файлы уже предзагружены (useVoicePreload) или скачиваются — ждём их, без запасного
//    голоса (запасной — только если файл не скачался: поломка сети).
//  - Есть живой кусок (уточнение, имя): синтез стартовал на сервере, как только готов текст; ждём до LIVE_WAIT_MS (4 с)
//    с показа вопроса — не готов или упал → голос браузера.
//  - Каждый вопрос — замер в /admin/voice: прозвучал синтезом или браузером (navigator.sendBeacon).
// Без флага — только голос браузера (ru-RU), всё как было. Флаг включает экран: useQuestionVoice(on, token) и
// useVoicePreload(on, token, session, вопрос). Сигнатура speak() прежняя.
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
import { normalizeText, segmentWith } from "@/lib/voice/segment";

/** Столько ждём старта автоозвучки, потом — кнопка «▶ Прослушать вопрос» */
export const AUTO_START_MS = 1000;
/** #572: столько с показа вопроса ждём живой синтез (уточнение, имя), потом — голос браузера */
export const LIVE_WAIT_MS = 4000;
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
/** Куски библиотеки, которые браузер уже знает: нормализованный текст → постоянная ссылка (предзагрузка, ответы сервера). */
const known = new Map<string, string>();
/** Файлы в памяти браузера: ссылка → blob-URL. Играем из памяти: без сети в момент вопроса и без Range-запросов Safari. */
const blobs = new Map<string, Promise<string>>();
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
export function loadAudio(url: string): Promise<string> {
  let p = blobs.get(url);
  if (p) return p;
  p = fetch(url, { cache: "force-cache" })
    .then((r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return r.blob();
    })
    .then((b) => URL.createObjectURL(b));
  p.catch(() => blobs.delete(url));
  blobs.set(url, p);
  while (blobs.size > BLOB_MAX) {
    const [oldUrl, old] = blobs.entries().next().value as [string, Promise<string>];
    blobs.delete(oldUrl);
    void old.then((u) => URL.revokeObjectURL(u)).catch(() => {});
  }
  return p;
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
type Resolved = { ok: true; urls: string[]; kind: Kind } | { ok: false; reason: "timeout" | "failed" | "network"; kind: Kind };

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
    const res = await fetch("/api/voice/speak", {
      method: "POST",
      headers: { "content-type": "application/json", "x-family-token": token },
      body: JSON.stringify({ text, waitMs }),
      signal: ctrl.signal,
      cache: "no-store",
    });
    if (!res.ok) return null;
    const j = (await res.json()) as { parts?: SpeakPart[] };
    if (!Array.isArray(j.parts) || !j.parts.length) return null;
    for (const p of j.parts) if (p.kind === "library" && p.url) known.set(normalizeText(p.text), p.url); // запомнить и предзагрузить
    return j.parts;
  } catch {
    return null;
  } finally {
    clearTimeout(t);
  }
}

/**
 * Ссылки на файлы вопроса. Весь вопрос из известных кусков библиотеки — без сервера. Иначе сервер: библиотека — сразу,
 * живой синтез — ждём до LIVE_WAIT_MS с показа вопроса (запрос повторяем). Готовые файлы скачиваем в память.
 */
async function resolveAudio(text: string, token: string, since: number): Promise<Resolved> {
  const cached = urlCache.get(text);
  if (cached && Date.now() - cached.at < URL_TTL_MS) return load(cached.urls, "library");
  const local = segmentWith(text, (t) => known.has(t));
  if (local.length && local.every((p) => p.kind === "library")) return load(local.map((p) => known.get(normalizeText(p.text))!), "library");

  let kind: Kind = "live";
  for (;;) {
    const left = since + LIVE_WAIT_MS - Date.now();
    const parts = await askServer(text, token, Math.max(0, Math.min(SERVER_WAIT_MS, left - 300)));
    if (!parts) return { ok: false, reason: "network", kind };
    const live = parts.filter((p) => p.kind === "live");
    kind = live.length === 0 ? "library" : live.length === parts.length ? "live" : "mixed";
    if (parts.every((p) => p.url)) {
      const urls = parts.map((p) => p.url!);
      urlCache.set(text, { urls, at: Date.now() });
      return load(urls, kind);
    }
    if (live.some((p) => p.failed)) return { ok: false, reason: "failed", kind };
    if (since + LIVE_WAIT_MS - Date.now() <= 0) return { ok: false, reason: "timeout", kind };
  }

  async function load(urls: string[], k: Kind): Promise<Resolved> {
    try {
      return { ok: true, urls: await withTimeout(Promise.all(urls.map(loadAudio)), LIBRARY_WAIT_MS), kind: k };
    } catch {
      return { ok: false, reason: "network", kind: k };
    }
  }
}

/** Замер (#572): вопрос прозвучал синтезом или голосом браузера — один раз на вопрос. */
function report(text: string, token: string, outcome: "synth" | "browser", kind: Kind, waitMs: number, reason?: string): void {
  if (reported.has(text)) return;
  reported.add(text);
  const body = JSON.stringify({ token, outcome, kind, waitMs: Math.round(waitMs), ...(reason ? { reason } : {}) });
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

/** Хорошим голосом: файлы по порядку из памяти; не вышло — голос браузера (тот же запуск, без двойного звука). */
function speakCloud(text: string, opts: { auto?: boolean; onEnd?: () => void }, token: string): void {
  const my = ++gen;
  clearTimer();
  if (hasSynth()) window.speechSynthesis.cancel();
  stopAudio();
  if (!opts.auto) unlockAudio(); // нажатие «▶ Прослушать» — жест: файл заиграет и после ожидания
  const since = Date.now();
  startedAt = since;
  set({ status: "preparing", text });

  void resolveAudio(text, token, since).then((r) => {
    if (my !== gen) return; // перебили: новый вопрос, стоп, нажатие
    if (isSpeechBlocked()) return set({ status: "idle", text }); // пока готовили, началась запись
    if (!r.ok) {
      report(text, token, "browser", r.kind, Date.now() - since, r.reason);
      return speakBrowser(text, opts); // синтез не готов за 4 с / упал / файл не скачался — запасной голос
    }
    playUrls(r.urls, my, text, opts, () => report(text, token, "synth", r.kind, Date.now() - since));
  });
}

function playUrls(urls: string[], my: number, text: string, opts: { auto?: boolean; onEnd?: () => void }, onFirstSound?: () => void): void {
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
    const res = await fetch(`/api/voice/upcoming${q}`, { headers: { "x-family-token": token }, cache: "no-store" });
    if (!res.ok) return 0;
    const j = (await res.json()) as { items?: { text: string; url: string }[] };
    const items = Array.isArray(j.items) ? j.items : [];
    for (const it of items) known.set(normalizeText(it.text), it.url);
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
  // #572: нажали «Вопрос», пока голос готовится, — не начинать заново (4 с не сбрасываем), только разблокировать звук
  if (!opts.auto && same && state.status === "preparing") return unlockAudio();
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
