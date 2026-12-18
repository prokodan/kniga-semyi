"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { listenT } from "@/components/ui/v3/ListenParts";
import type { BookLang } from "@/lib/types";

// Плеер голоса: одна большая кнопка ▶ / ❚❚, полоса прогресса, время. Без библиотек.
// Глава — несколько записей (основной ответ + ответы на уточнения): играем подряд в одном <audio>,
// время и перемотка — по всей главе. preload="metadata" — страница открывается мгновенно.
// #516: логика — в useVoiceChain (её же берёт страница голосов главы ChapterVoices). Следующая запись включается
// прямо в обработчике `ended` (src + play() на том же <audio>), без ожидания loadedmetadata: iPhone Safari не грузит
// метаданные без нажатия, и прежняя цепочка «ждём loadedmetadata → play()» могла остановиться после первой записи.
export function fmt(sec: number) {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const m = Math.floor(sec / 60);
  return `${m}:${String(Math.floor(sec % 60)).padStart(2, "0")}`;
}

export interface VoicePart {
  src: string;
  durationSec: number | null;
  /**
   * #677 C.5 (флаг multi_topic): кусок записи — играем с startSec до endSec того же файла, без перекодирования (кусок
   * рассказа, перенесённый в другую главу). Нет полей — запись целиком, как всегда.
   */
  startSec?: number;
  endSec?: number;
  /**
   * #691 (флаг long_record): номер записи (0 — рассказ, дальше — ответы на уточнения), когда запись длиннее 5:00 лежит
   * несколькими файлами: подпись «Запись 2 из 3» считает записи, а не файлы. Нет поля — файл = запись.
   */
  rec?: number;
}

/** Подпись «Запись N из M»: по записям (rec), если они заданы, иначе по файлам. */
export function recordingOf(parts: readonly VoicePart[], index: number): { n: number; of: number } {
  if (!parts.some((p) => p.rec != null)) return { n: index + 1, of: parts.length };
  const recs = [...new Set(parts.map((p, i) => p.rec ?? `f${i}`))];
  const cur = parts[index];
  return { n: recs.indexOf(cur?.rec ?? `f${index}`) + 1, of: recs.length };
}

/** Длительность части: у куска — от startSec до endSec, иначе — из метаданных / базы. */
export const partLength = (p: VoicePart) => (p.startSec != null && p.endSec != null && p.endSec > p.startSec ? p.endSec - p.startSec : (p.durationSec ?? 0));
/** Начало части в файле, с. */
const startOf = (p: VoicePart | undefined) => p?.startSec ?? 0;

/** Часть и смещение для позиции `t` (с) по всей главе. */
export function locate(durations: number[], t: number): { index: number; offset: number } {
  let acc = 0;
  for (let i = 0; i < durations.length; i++) {
    const d = durations[i] ?? 0;
    if (t < acc + d || i === durations.length - 1) return { index: i, offset: Math.max(0, Math.min(t - acc, d || t - acc)) };
    acc += d;
  }
  return { index: 0, offset: 0 };
}

export interface VoiceChain {
  /** src первой записи — атрибут <audio> не меняется React'ом, дальше src ставит go() */
  initialSrc: string;
  index: number;
  playing: boolean;
  loading: boolean;
  failed: boolean;
  /** секунды внутри текущей записи */
  time: number;
  durations: number[];
  total: number;
  /** секунды от начала всей цепочки */
  global: number;
  toggle: () => Promise<void>;
  /** Перейти к записи `i` со смещением `offset`; play — играть сразу (нажатие пользователя или конец предыдущей). */
  go: (i: number, offset: number, play: boolean) => void;
  seekGlobal: (t: number) => void;
}

/** Цепочка записей в одном <audio>: `const [audio, chain] = useVoiceChain(parts)` → `<audio ref={audio} src={chain.initialSrc} …>`. */
export function useVoiceChain(parts: VoicePart[]): [React.RefObject<HTMLAudioElement | null>, VoiceChain] {
  const audio = useRef<HTMLAudioElement>(null);
  const [initialSrc] = useState(() => parts[0]?.src ?? "");
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0); // внутри текущей части
  const [durations, setDurations] = useState<number[]>(() => parts.map(partLength));
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(false);
  // смещение (секунды файла), которое поставить, когда запись загрузит метаданные; кусок с первой части — с его начала
  const want = useRef<number | null>(parts[0]?.startSec ? parts[0].startSec : null);
  const idx = useRef(0);
  const partsRef = useRef(parts);
  useEffect(() => {
    partsRef.current = parts;
  }, [parts]);

  const before = durations.slice(0, index).reduce((a, b) => a + b, 0);
  const total = durations.reduce((a, b) => a + b, 0);
  const global = before + time;

  const go = useCallback((i: number, offset: number, play: boolean) => {
    const a = audio.current;
    const p = partsRef.current[i];
    if (!a || !p) return;
    const at = startOf(p) + offset; // секунды файла (у куска — от его начала)
    if (i === idx.current && a.readyState >= 1) {
      a.currentTime = at;
      setTime(offset);
    } else {
      idx.current = i;
      setIndex(i);
      setTime(offset);
      want.current = at > 0 ? at : null;
      a.src = p.src;
    }
    if (play) {
      setLoading(true);
      void a.play().catch(() => setLoading(false));
    }
  }, []);

  useEffect(() => {
    const a = audio.current;
    if (!a) return;
    const on = (ev: string, fn: () => void) => (a.addEventListener(ev, fn), () => a.removeEventListener(ev, fn));
    const setDur = () => {
      if (!Number.isFinite(a.duration) || a.duration <= 0) return;
      // у куска длина — от startSec до endSec, а не длина файла
      if (partsRef.current[idx.current]?.endSec != null) return;
      setDurations((d) => (Math.abs((d[idx.current] ?? 0) - a.duration) < 0.3 ? d : d.map((x, i) => (i === idx.current ? a.duration : x))));
    };
    // конец части: следующая запись — без паузы и без нового нажатия (iPhone: тот же <audio>, play() прямо здесь)
    const finish = () => {
      const n = partsRef.current.length;
      if (idx.current < n - 1) go(idx.current + 1, 0, true);
      else {
        if (!a.paused) a.pause();
        setPlaying(false);
        if (idx.current !== 0 || startOf(partsRef.current[0]) > 0) go(0, 0, false);
        else setTime(0);
      }
    };
    const offs = [
      on("timeupdate", () => {
        const p = partsRef.current[idx.current];
        // #677 C.5: кусок кончился — дальше, как по концу записи
        if (p?.endSec != null && a.currentTime >= p.endSec && !a.paused) return finish();
        setTime(Math.max(0, a.currentTime - startOf(p)));
      }),
      on("loadedmetadata", () => {
        setDur();
        const w = want.current;
        if (w != null) {
          want.current = null;
          a.currentTime = w;
        }
      }),
      on("durationchange", setDur),
      on("play", () => setPlaying(true)),
      on("playing", () => setLoading(false)),
      on("waiting", () => setLoading(true)),
      on("pause", () => setPlaying(false)),
      on("ended", finish),
      on("error", () => (setFailed(true), setLoading(false))),
    ];
    return () => offs.forEach((off) => off());
  }, [go]);

  const toggle = useCallback(async () => {
    const a = audio.current;
    if (!a) return;
    if (!a.paused) return a.pause();
    setLoading(true);
    try {
      await a.play();
    } catch {
      setLoading(false);
    }
  }, []);

  const seekGlobal = useCallback(
    (t: number) => {
      const a = audio.current;
      if (!a) return;
      const { index: i, offset } = locate(durations, t);
      go(i, offset, !a.paused);
    },
    [durations, go],
  );

  return [audio, { initialSrc, index, playing, loading, failed, time, durations, total, global, toggle, go, seekGlobal }];
}

/** Большая кнопка ▶ / ❚❚ и полоса перемотки по всей цепочке. */
export function VoiceControls({ chain, label, lang = "ru" }: { chain: VoiceChain; label?: string; lang?: BookLang }) {
  const t = listenT(lang);
  const { playing, loading, total, global } = chain;
  const progress = total ? Math.min(1000, Math.round((global / total) * 1000)) : 0;
  return (
    <>
      <button
        type="button"
        onClick={() => void chain.toggle()}
        aria-label={playing ? t("listen.pause") : (label ?? t("listen.playVoice"))}
        className="flex size-24 items-center justify-center rounded-full bg-seal text-paper shadow-card transition-transform active:scale-95 active:bg-seal-dark"
      >
        {playing ? (
          <svg viewBox="0 0 24 24" className="size-10" fill="currentColor" aria-hidden>
            <rect x="6" y="5" width="4" height="14" rx="1" />
            <rect x="14" y="5" width="4" height="14" rx="1" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" className={`ml-1 size-11 ${loading ? "animate-pulse" : ""}`} fill="currentColor" aria-hidden>
            <path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5Z" />
          </svg>
        )}
      </button>
      <div className="flex w-full items-center gap-3 text-sm text-muted tabular-nums">
        <span className="w-10 text-right">{fmt(global)}</span>
        <input
          type="range"
          min={0}
          max={1000}
          value={progress}
          onChange={(e) => total && chain.seekGlobal((Number(e.target.value) / 1000) * total)}
          aria-label={t("listen.seek")}
          className="h-12 flex-1 accent-seal"
          disabled={!total}
        />
        <span className="w-10">{fmt(total)}</span>
      </div>
    </>
  );
}

/** Отказ телефона воспроизвести запись: ссылка на файл текущей записи. */
export function VoiceFailed({ src, lang = "ru" }: { src: string; lang?: BookLang }) {
  const t = listenT(lang);
  return (
    <div className="flex flex-col items-center gap-2 text-center">
      <p className="text-ink-soft">{t("listen.failed")}</p>
      <a href={src} className="inline-flex min-h-12 items-center text-seal underline underline-offset-4">
        {t("listen.openRecording")}
      </a>
    </div>
  );
}

export function VoicePlayer({ parts, lang = "ru" }: { parts: VoicePart[]; lang?: BookLang }) {
  const t = listenT(lang);
  const [audio, chain] = useVoiceChain(parts);
  if (chain.failed) return <VoiceFailed src={parts[chain.index]?.src ?? parts[0]!.src} lang={lang} />;

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <audio ref={audio} src={chain.initialSrc} preload="metadata" playsInline />
      <VoiceControls chain={chain} lang={lang} />
      {!chain.playing && chain.global === 0 && <p className="text-ink-soft">{t("listen.tap")}</p>}
      {recordingOf(parts, chain.index).of > 1 && (
        <p className="text-sm text-muted">
          {t("listen.partOf", { n: recordingOf(parts, chain.index).n, of: recordingOf(parts, chain.index).of })}
        </p>
      )}
    </div>
  );
}
