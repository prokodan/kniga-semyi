"use client";
// Запись голоса через MediaRecorder. Главное правило: ничего не терять молча.
// - данные копятся кусками раз в секунду (start(1000)) — при обрыве есть всё до последней секунды;
// - экран гаснет / вкладка сворачивается / пришёл звонок → ставим на паузу и честно говорим об этом;
// - iOS отобрал микрофон (track ended) → завершаем запись с тем, что успели, и предлагаем прослушать;
// - Wake Lock держит экран включённым во время записи (iOS 16.4+, Android Chrome);
// - #413 → откат 01.12 (#437): поток микрофона НЕ переиспользуется — на iPhone это ломало запись и озвучку;
// - #65: с `draftKey` куски сразу пишутся в черновик на телефоне (draft.ts) — закрыли вкладку посреди записи или
//   до отправки, при следующем открытии запись предлагается прослушать и отправить. Без `draftKey` — как раньше.
// - #677 D (флаг long_record): с `partSec` запись идёт файлами-частями. Каждые partSec секунд рекордер части
//   останавливается (получается самостоятельный файл — его можно расшифровать отдельно) и на том же потоке
//   микрофона сразу стартует следующий; готовая часть уходит в `onPart` (экран грузит её, пока рассказ идёт).
//   Поток при этом живой и не простаивает — это не случай #437 (там новый рекордер садился на поток, оставленный
//   после прошлой записи). Не получилось начать следующую часть — мягко завершаем запись с тем, что есть.
//   Без `partSec` — один рекордер и один файл, как раньше.
import { useCallback, useEffect, useRef, useState } from "react";
import { recorderNow } from "./clock";
import { clearDraft, loadDraft, startDraft, type DraftMeta } from "./draft";
import { lastPartSec, partDue } from "./long";
import { acquireMic, dropMic } from "./mic";
import { blobType, browserMime, formatTime, isAppleWebKit } from "./mime";
import { setSpeechBlocked, silenceSpeech } from "./silence";

export type RecorderState = "idle" | "requesting" | "recording" | "paused" | "stopped" | "error";

/** #677 D: файл-часть длинной записи */
export interface TakePart {
  blob: Blob;
  url: string;
  mime: string;
  durationSec: number;
}

export interface Take {
  /** Запись; у записи частями — её первая часть */
  blob: Blob;
  url: string;
  mime: string;
  durationSec: number;
  source: "mic" | "file";
  /** #65: запись восстановлена из черновика — что записал в него экран (вопрос и т. п.) */
  restored?: DraftMeta;
  /** #677 D: запись длиннее одной части — все части по порядку (две и больше); у обычной записи поля нет */
  parts?: TakePart[];
}

type RawPart = { blob: Blob; mime: string; durationSec: number };

/** Дубль из готовых частей: одна — обычная запись одним файлом, несколько — `parts`. */
function takeOf(raw: RawPart[], durationSec: number, restored?: DraftMeta): Take {
  const parts = raw.map((p) => ({ ...p, url: URL.createObjectURL(p.blob) }));
  const first = parts[0]!;
  return {
    blob: first.blob,
    url: first.url,
    mime: first.mime,
    durationSec,
    source: "mic",
    ...(restored ? { restored } : {}),
    ...(parts.length > 1 ? { parts } : {}),
  };
}

function revoke(t: Take | null) {
  if (!t) return;
  URL.revokeObjectURL(t.url);
  for (const p of t.parts ?? []) if (p.url !== t.url) URL.revokeObjectURL(p.url);
}

/** Рекордер одной части и её данные */
interface Segment {
  index: number;
  chunks: Blob[];
  startMs: number;
  endMs: number | null;
  /** true — это последняя часть: по её onstop собирается дубль */
  final: boolean;
  closed: () => void;
}

export interface RecorderOptions {
  maxSec?: number;
  draftKey?: string;
  draftMeta?: DraftMeta;
  /** #677 D: длина файла-части, секунд. Не задана — запись одним файлом. */
  partSec?: number;
  /** #677 D: часть (не последняя) готова, запись продолжается */
  onPart?: (part: { blob: Blob; mime: string; durationSec: number }, index: number) => void;
}

type WakeLockSentinelLike = { release: () => Promise<void> };

const now = recorderNow;

export function useRecorder({ maxSec = 300, draftKey, draftMeta, partSec, onPart }: RecorderOptions = {}) {
  const [state, setState] = useState<RecorderState>("idle");
  const [elapsed, setElapsed] = useState(0);
  const [take, setTake] = useState<Take | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const rec = useRef<MediaRecorder | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const seg = useRef<Segment | null>(null); // часть, которая пишется сейчас
  const acc = useRef(0); // накопленные мс записи без пауз
  const segStart = useRef<number | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const wake = useRef<WakeLockSentinelLike | null>(null);
  const stopReason = useRef<"user" | "limit" | "interrupted">("user");
  const metaRef = useRef<DraftMeta | undefined>(draftMeta);
  const stateRef = useRef<RecorderState>("idle");
  const onPartRef = useRef(onPart);
  useEffect(() => {
    onPartRef.current = onPart;
    metaRef.current = draftMeta;
    stateRef.current = state;
  });



  const releaseWake = useCallback(() => {
    wake.current?.release().catch(() => undefined);
    wake.current = null;
  }, []);

  const requestWake = useCallback(async () => {
    try {
      const nav = navigator as Navigator & { wakeLock?: { request: (t: "screen") => Promise<WakeLockSentinelLike> } };
      if (nav.wakeLock && document.visibilityState === "visible") wake.current = await nav.wakeLock.request("screen");
    } catch {
      // нет разрешения или не поддерживается — работаем без него, пауза при блокировке всё равно сработает
    }
  }, []);

  const cleanup = useCallback(() => {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
    // Блокер 01.12 (#437): поток после записи НЕ держим. На iPhone открытый микрофон ломал две вещи — озвучка вопроса
    // после согласия не стартовала, а новый MediaRecorder на старом потоке писал пустой файл («Запись не сохранилась»).
    // Как до #413: каждая запись — свой getUserMedia, после записи дорожки гасим.
    stream.current?.getTracks().forEach((t) => {
      try {
        t.stop();
      } catch {
        /* уже остановлена */
      }
    });
    dropMic();
    stream.current = null;
    releaseWake();
  }, [releaseWake]);

  const stop = useCallback((reason: "user" | "limit" | "interrupted" = "user") => {
    const r = rec.current;
    if (!r || r.state === "inactive") return;
    stopReason.current = reason;
    if (segStart.current != null) {
      acc.current += now() - segStart.current;
      segStart.current = null;
    }
    try {
      r.stop(); // onstop соберёт блоб
    } catch {
      // уже остановлен системой — onstop всё равно придёт или уже пришёл
    }
  }, []);

  const pause = useCallback((why?: string) => {
    const r = rec.current;
    if (!r || r.state !== "recording") return;
    try {
      r.pause();
      r.requestData(); // сбросить буфер: данные не должны жить только внутри рекордера
    } catch {
      /* ignore */
    }
    if (segStart.current != null) {
      acc.current += now() - segStart.current;
      segStart.current = null;
    }
    setElapsed(acc.current / 1000);
    setState("paused");
    releaseWake();
    if (why) setNotice(why);
  }, [releaseWake]);

  const resume = useCallback(() => {
    const r = rec.current;
    const track = stream.current?.getAudioTracks()[0];
    if (!r || r.state !== "paused") return;
    if (!track || track.readyState === "ended") {
      // iOS забрал микрофон, пока экран был выключен — дописать нельзя, отдаём то, что есть
      setNotice("Телефон отключил микрофон, пока экран был выключен. Мы сохранили то, что успели записать — прослушайте и отправьте.");
      stop("interrupted");
      return;
    }
    r.resume();
    segStart.current = now();
    setState("recording");
    setNotice(null);
    void requestWake();
  }, [requestWake, stop]);

  const start = useCallback(async () => {
    setError(null);
    setNotice(null);
    if (typeof window === "undefined" || !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setError("Этот браузер не умеет записывать звук. Загрузите запись из диктофона кнопкой ниже.");
      setState("error");
      return;
    }
    setState("requesting");
    // #100: озвучка вопроса не должна попасть в запись — глушим и ждём фактической остановки.
    setSpeechBlocked(true);
    await silenceSpeech();
    let s: MediaStream;
    try {
      s = await acquireMic({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    } catch (e) {
      const name = e instanceof DOMException ? e.name : "";
      setError(
        name === "NotAllowedError"
          ? "Нет доступа к микрофону. Разрешите его в настройках браузера (Safari: «аА» в адресной строке → Настройки веб-сайта → Микрофон) и нажмите ещё раз."
          : "Не получилось включить микрофон. Попробуйте ещё раз или загрузите запись файлом.",
      );
      setState("error");
      return;
    }
    stream.current = s;
    const apple = isAppleWebKit(navigator.userAgent, navigator.maxTouchPoints);
    const mime = browserMime();
    acc.current = 0;
    stopReason.current = "user";
    const limits = { maxSec, partSec };
    const elapsedMs = () => acc.current + (segStart.current != null ? now() - segStart.current : 0);
    const finished: (RawPart | undefined)[] = []; // закрытые части по номеру
    const closing: Promise<void>[] = []; // части, чей файл ещё собирается (onstop не пришёл)
    let writer: ReturnType<typeof startDraft> | null = null;

    /** Дубль из всех частей: последняя часть остановлена, предыдущие уже собраны. */
    const finish = (last: Segment, type: string) => {
      const blob = new Blob(last.chunks, { type });
      cleanup();
      const durationSec = Math.round(acc.current / 100) / 10;
      const earlier = finished.filter((p): p is RawPart => Boolean(p));
      const all = blob.size > 0 ? [...earlier, { blob, mime: type, durationSec: lastPartSec(durationSec, earlier.map((p) => p.durationSec)) }] : earlier;
      if (all.length === 0) {
        dropMic(); // пустой файл — следующая попытка только со свежим микрофоном
        if (draftKey) void clearDraft(draftKey);
        setError("Запись не сохранилась. Попробуйте ещё раз или загрузите файл.");
        setState("error");
        return;
      }
      writer?.finish(durationSec, type);
      setElapsed(durationSec);
      setTake(takeOf(all, durationSec));
      if (stopReason.current === "limit") setNotice(`Прошло ${Math.round(maxSec / 60)} минут — запись остановлена. Продолжение можно записать следующим рассказом.`);
      setState("stopped");
    };

    /** Рекордер файла-части на потоке микрофона (ещё не запущен). */
    const spawn = (index: number, startMs: number) => {
      let r: MediaRecorder;
      try {
        r = new MediaRecorder(s, mime ? { mimeType: mime, audioBitsPerSecond: 64_000 } : undefined);
      } catch {
        r = new MediaRecorder(s); // формат не принят — пусть браузер выберет сам
      }
      const mine: Segment = { index, chunks: [], startMs, endMs: null, final: true, closed: () => undefined };
      r.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          mine.chunks.push(e.data);
          writer?.append(e.data, elapsedMs() / 1000, blobType(r.mimeType || mime, apple), index);
        }
      };
      r.onerror = () => {
        if (rec.current !== r) return; // часть уже закрыта — её данные собраны
        setNotice("Запись прервалась. Мы сохранили то, что успели — прослушайте и отправьте или запишите заново.");
        stop("interrupted");
      };
      r.onstop = () => {
        const type = blobType(r.mimeType || mime, apple);
        if (!mine.final) {
          // #677 D: часть закрыта по ходу записи — файл готов, запись уже идёт в следующую
          const blob = new Blob(mine.chunks, { type });
          if (blob.size > 0) {
            const part = { blob, mime: type, durationSec: Math.round(((mine.endMs ?? mine.startMs) - mine.startMs) / 100) / 10 };
            finished[index] = part;
            onPartRef.current?.(part, index);
          }
          mine.closed();
          return;
        }
        if (segStart.current != null) {
          acc.current += now() - segStart.current;
          segStart.current = null;
        }
        // ждём файлы закрытых частей (обычно уже готовы); не пришли за 3 с — собираем дубль из того, что есть
        void Promise.race([Promise.all(closing), new Promise((resolve) => setTimeout(resolve, 3000))]).then(() => finish(mine, type));
      };
      return { r, mine };
    };

    /** #677 D: закрыть текущую часть и сразу писать следующую на том же потоке. */
    const rotate = () => {
      const old = rec.current;
      const prev = seg.current;
      if (!old || !prev || old.state !== "recording") return;
      const at = elapsedMs();
      const giveUp = () => {
        // следующую часть начать не удалось: текущая становится последней, запись мягко завершается
        setNotice("Телефон не дал продолжить запись. Мы сохранили то, что вы рассказали, — прослушайте и отправьте, а продолжение запишите следующим рассказом.");
        stop("interrupted");
      };
      let next: ReturnType<typeof spawn>;
      try {
        next = spawn(prev.index + 1, at);
      } catch {
        return giveUp();
      }
      prev.final = false;
      prev.endMs = at;
      try {
        old.stop(); // onstop соберёт файл части (приходит отдельной задачей — флаги выше уже стоят)
      } catch {
        /* уже остановлен системой */
      }
      try {
        next.r.start(1000);
      } catch {
        prev.final = true; // её onstop ещё не пришёл — он и соберёт дубль
        stopReason.current = "interrupted";
        if (segStart.current != null) {
          acc.current += now() - segStart.current;
          segStart.current = null;
        }
        setNotice("Телефон не дал продолжить запись. Мы сохранили то, что вы рассказали, — прослушайте и отправьте, а продолжение запишите следующим рассказом.");
        return;
      }
      closing.push(new Promise<void>((resolve) => (prev.closed = resolve)));
      rec.current = next.r;
      seg.current = next.mine;
    };

    const first = spawn(0, 0);
    const r = first.r;
    rec.current = r;
    seg.current = first.mine;
    writer = draftKey ? startDraft(draftKey, blobType(r.mimeType || mime, apple), metaRef.current ?? {}) : null;

    const track = s.getAudioTracks()[0];
    if (track) {
      track.onended = () => {
        if (rec.current && rec.current.state !== "inactive") {
          setNotice("Микрофон отключился (звонок или блокировка экрана). Мы сохранили то, что успели — прослушайте и отправьте.");
          stop("interrupted");
        }
      };
      track.onmute = () => pause("Запись на паузе: телефон занял микрофон (звонок или другое приложение). Нажмите «Продолжить».");
    }

    r.start(1000);
    segStart.current = now();
    setElapsed(0);
    setState("recording");
    void requestWake();
    timer.current = setInterval(() => {
      const sec = elapsedMs() / 1000;
      setElapsed(sec);
      if (sec >= maxSec) stop("limit");
      else if (seg.current && partDue(sec, seg.current.index, limits)) rotate();
    }, 250);
  }, [cleanup, draftKey, maxSec, partSec, pause, requestWake, stop]);

  /** Выбросить дубль и вернуться к началу (и черновик — отправлен или «записать заново»). */
  const reset = useCallback(() => {
    if (draftKey) void clearDraft(draftKey);
    setTake((t) => {
      revoke(t);
      return null;
    });
    setElapsed(0);
    setError(null);
    setNotice(null);
    setState("idle");
  }, [draftKey]);

  // #65: при открытии — незаконченная / неотправленная запись из черновика (только пока ничего не начато)
  useEffect(() => {
    if (!draftKey) return;
    let alive = true;
    void loadDraft(draftKey).then((d) => {
      if (!alive || !d || stateRef.current !== "idle") return;
      // #677 D: черновик длинной записи — частями, как их писал телефон (каждая — свой файл)
      const raw = d.parts?.length ? d.parts.map((p) => ({ blob: p.blob, mime: d.mime, durationSec: p.durationSec })) : [{ blob: d.blob, mime: d.mime, durationSec: d.durationSec }];
      setTake(takeOf(raw, d.durationSec, d.meta));
      setElapsed(d.durationSec);
      setNotice(
        `Нашли запись, которую вы не успели отправить${d.durationSec > 0 ? ` (${formatTime(d.durationSec)})` : ""}. Прослушайте и отправьте — или запишите заново.`,
      );
      setState("stopped");
    });
    return () => {
      alive = false;
    };
  }, [draftKey]);

  /** Дубль из файла (диктофон, галерея) */
  const loadFile = useCallback((t: Take) => {
    if (draftKey) void clearDraft(draftKey); // выбрали файл вместо записи — старый черновик больше не нужен
    setTake((old) => {
      revoke(old);
      return t;
    });
    setElapsed(t.durationSec);
    setError(null);
    setNotice(null);
    setState("stopped");
  }, [draftKey]);

  // #100: пока микрофон включается / идёт запись / пауза — озвучка заблокирована; иначе снова можно.
  const blockedByMe = useRef(false);
  useEffect(() => {
    const active = state === "requesting" || state === "recording" || state === "paused";
    if (active) {
      blockedByMe.current = true;
      setSpeechBlocked(true);
    } else if (blockedByMe.current) {
      blockedByMe.current = false;
      setSpeechBlocked(false);
    }
  }, [state]);
  useEffect(
    () => () => {
      if (blockedByMe.current) setSpeechBlocked(false);
    },
    [],
  );

  // Экран погас / вкладку свернули / уходим со страницы
  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        pause("Запись на паузе: экран погас или вы переключились в другое приложение. Всё, что записано, сохранено.");
      } else if (rec.current?.state === "paused") {
        const track = stream.current?.getAudioTracks()[0];
        if (!track || track.readyState === "ended") {
          setNotice("Телефон отключил микрофон, пока экран был выключен. Мы сохранили то, что успели записать — прослушайте и отправьте.");
          stop("interrupted");
        }
      }
    };
    const onPageHide = () => stop("interrupted");
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", onPageHide);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", onPageHide);
    };
  }, [pause, stop]);

  // Уход со страницы — отпускаем микрофон
  useEffect(
    () => () => {
      try {
        if (rec.current && rec.current.state !== "inactive") rec.current.stop();
      } catch {
        /* ignore */
      }
      cleanup();
    },
    [cleanup],
  );

  return { state, elapsed, take, error, notice, start, pause: () => pause(), resume, stop: () => stop("user"), reset, loadFile, setError };
}
