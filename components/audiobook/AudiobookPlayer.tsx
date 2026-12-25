"use client";
// А3 (флаг audiobook_v1, #1552): плеер аудиокниги по главам — обе дорожки («Голос рассказчика» / «Книга вслух»), язык дорожки A,
// продолжение с места (localStorage телефона), скорость 1× / 1,25×, следующая глава сама. Ссылки на главы — на час: истекла —
// обновляем страницу (сервер подпишет новые) и пробуем ещё раз. Подписи приходят готовыми строками (страница семьи — язык
// интерфейса, страница родных — язык книги). Кнопки ≥ 48 px, только токены v3.
import { useMemo, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { useRouter } from "next/navigation";
import { buttonCls } from "@/components/ui/v3/Button";
import { clock, lastListened, nextRate, nextReady, packPosition, parsePosition, parseRate, posKey, prevReady, RATE_KEY, startAt, type Position, type Rate } from "./player-state";
import type { PlayerTrack } from "./types";

export type PlayerLabels = Record<
  "trackB" | "trackA" | "lang" | "chapters" | "chapterWait" | "play" | "pause" | "prev" | "next" | "seek" | "speed" | "speed1" | "speed125" | "resume" | "failedPlay",
  string
>;

const never = () => () => {};

const store = {
  get(k: string): string | null {
    try {
      return window.localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set(k: string, v: string) {
    try {
      window.localStorage.setItem(k, v);
    } catch {
      /* приватный режим Safari — без памяти места */
    }
  },
};

export function AudiobookPlayer({ tracks, labels }: { tracks: PlayerTrack[]; labels: PlayerLabels }) {
  const router = useRouter();
  const playable = useMemo(() => tracks.filter((t) => t.chapters.some((c) => c.done && c.src)), [tracks]);
  const kinds = useMemo(() => [...new Set(playable.map((t) => t.track))], [playable]);
  const audio = useRef<HTMLAudioElement>(null);
  // память телефона читаем только в браузере (на сервере и при первой отрисовке — без неё, чтобы разметка совпала)
  const client = useSyncExternalStore(never, () => true, () => false);
  // дорожка: выбранная кнопками или та, что уже играла в этом сеансе; пока не выбрана — которую слушали последней (#1971)
  const [trackId, setTrackId] = useState<string | null>(null);
  const track = playable.find((t) => t.id === trackId) ?? (client ? lastListened(playable, store.get) : null) ?? playable[0] ?? null;
  const kind = track?.track ?? "B";
  const ofKind = playable.filter((t) => t.track === kind);
  // место, выбранное в этом сеансе (кнопки, конец главы); пока не выбрано — из памяти телефона или первая готовая глава
  const [chosen, setChosen] = useState<{ track: string; pos: Position } | null>(null);
  const saved = client && track && chosen?.track !== track.id ? parsePosition(store.get(posKey(track.id))) : null;
  const pos: Position | null = !track ? null : chosen?.track === track.id ? chosen.pos : startAt(track.chapters, saved);
  const resumed = saved && pos && pos.n === saved.n && pos.t > 5 ? pos : null;
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [dur, setDur] = useState(0);
  const [rateSet, setRate] = useState<Rate | null>(null);
  const rate: Rate = rateSet ?? (client ? parseRate(store.get(RATE_KEY)) : 1);
  // ошибка воспроизведения — своей главы; другая глава или дорожка — без старой ошибки
  const [failedAt, setFailedAt] = useState<string | null>(null);
  const retried = useRef<string | null>(null);
  const autoplay = useRef(false);
  const lastSave = useRef(0);

  const chapter = track && pos ? (track.chapters.find((c) => c.n === pos.n) ?? null) : null;
  const src = chapter?.src ?? null;
  const here = track && pos ? `${track.id}:${pos.n}` : "";
  const failed = failedAt === here;
  const setFailed = () => setFailedAt(here);

  // место пишем не чаще раза в 5 секунд звучания (и сразу — на паузе, при смене главы, в конце)
  const save = (t: number, force = false) => {
    if (!track || !pos) return;
    if (!force && Math.abs(t - lastSave.current) < 5) return;
    lastSave.current = t;
    store.set(posKey(track.id), packPosition({ n: pos.n, t }, Date.now()));
  };

  const go = (n: number, play: boolean) => {
    if (!track) return;
    if (audio.current && pos) save(audio.current.currentTime, true);
    autoplay.current = play;
    lastSave.current = 0;
    setTime(0);
    setChosen({ track: track.id, pos: { n, t: 0 } });
    store.set(posKey(track.id), packPosition({ n, t: 0 }, Date.now()));
  };

  const toggle = async () => {
    const a = audio.current;
    if (!a || !src) return;
    if (a.paused) {
      try {
        await a.play();
      } catch {
        setFailed();
      }
    } else a.pause();
  };

  if (!track || !pos) return null;
  const next = nextReady(track.chapters, pos.n);
  const prev = prevReady(track.chapters, pos.n);
  const seg = (active: boolean) =>
    `press flex min-h-12 flex-1 items-center justify-center rounded-button px-4 text-center font-semibold ${active ? "bg-walnut text-paper" : "border border-line bg-paper text-walnut"}`;

  return (
    <section className="flex flex-col gap-5" data-testid="ab-player">
      {kinds.length > 1 && (
        <div className="flex gap-2" role="tablist">
          {kinds.map((k) => (
            <button
              key={k}
              type="button"
              role="tab"
              aria-selected={k === kind}
              className={seg(k === kind)}
              data-testid={`ab-kind-${k}`}
              onClick={() => {
                const own = playable.filter((t) => t.track === k);
                setTrackId((lastListened(own, store.get) ?? own[0])?.id ?? null);
              }}
            >
              {k === "B" ? labels.trackB : labels.trackA}
            </button>
          ))}
        </div>
      )}
      {ofKind.length > 1 && (
        <div className="flex flex-wrap items-center gap-2" aria-label={labels.lang}>
          {ofKind.map((t) => (
            <button key={t.id} type="button" aria-pressed={t.id === track.id} className={seg(t.id === track.id)} data-testid={`ab-lang-${t.lang}`} onClick={() => setTrackId(t.id)}>
              {t.langName}
            </button>
          ))}
        </div>
      )}

      <div className="flex flex-col gap-4 rounded-card-v3 bg-walnut-deep p-6 text-paper">
        <p className="font-display text-2xl font-bold" data-testid="ab-now">
          {chapter?.title}
        </p>
        {resumed && (
          <p className="text-on-dark" data-testid="ab-resume">
            {labels.resume.replace("{n}", String(resumed.n)).replace("{time}", clock(resumed.t))}
          </p>
        )}
        <audio
          ref={audio}
          key={`${track.id}:${pos.n}`}
          src={src ?? undefined}
          preload="metadata"
          onLoadedMetadata={(e) => {
            const a = e.currentTarget;
            a.playbackRate = rate;
            setDur(a.duration || chapter?.durationSec || 0);
            if (pos.t > 0 && pos.t < (a.duration || Infinity)) a.currentTime = pos.t;
            if (autoplay.current) {
              autoplay.current = false;
              a.play().catch(setFailed);
            }
          }}
          onTimeUpdate={(e) => {
            setTime(e.currentTarget.currentTime);
            save(e.currentTarget.currentTime);
          }}
          onPlay={() => {
            setPlaying(true);
            // место из памяти фиксируем на сеанс: дальше его двигают только кнопки и конец главы
            setTrackId(track.id);
            if (chosen?.track !== track.id) setChosen({ track: track.id, pos });
          }}
          onPause={(e) => {
            setPlaying(false);
            save(e.currentTarget.currentTime, true);
          }}
          onEnded={() => {
            setPlaying(false);
            if (next) go(next.n, true);
            else save(dur, true);
          }}
          onError={() => {
            // ссылка на час истекла — один раз просим у сервера новые ссылки (страница перерисуется с теми же главами)
            const key = `${track.id}:${pos.n}:${src}`;
            if (retried.current !== key) {
              retried.current = key;
              autoplay.current = playing;
              router.refresh();
            } else setFailed();
          }}
        />
        <div className="flex items-center justify-center gap-4">
          <button type="button" className="press flex size-14 items-center justify-center rounded-full border border-line-dark text-paper disabled:opacity-40" aria-label={labels.prev} disabled={!prev} onClick={() => prev && go(prev.n, playing)}>
            <svg viewBox="0 0 24 24" width={24} height={24} fill="currentColor" aria-hidden>
              <path d="M6 5h2v14H6zM20 5v14L9 12z" />
            </svg>
          </button>
          <button type="button" className="press flex size-20 items-center justify-center rounded-full bg-copper text-on-copper" aria-label={playing ? labels.pause : labels.play} data-testid="ab-play" onClick={() => void toggle()}>
            {playing ? (
              <svg viewBox="0 0 24 24" width={36} height={36} fill="currentColor" aria-hidden>
                <rect x="6" y="5" width="4" height="14" rx="1" />
                <rect x="14" y="5" width="4" height="14" rx="1" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" width={40} height={40} fill="currentColor" aria-hidden>
                <path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5Z" />
              </svg>
            )}
          </button>
          <button type="button" className="press flex size-14 items-center justify-center rounded-full border border-line-dark text-paper disabled:opacity-40" aria-label={labels.next} disabled={!next} onClick={() => next && go(next.n, playing)}>
            <svg viewBox="0 0 24 24" width={24} height={24} fill="currentColor" aria-hidden>
              <path d="M16 5h2v14h-2zM4 5v14l11-7z" />
            </svg>
          </button>
        </div>
        <div className="flex items-center gap-3 text-on-dark">
          <span className="tabular-nums">{clock(time)}</span>
          <input
            type="range"
            min={0}
            max={Math.max(1, Math.round(dur))}
            value={Math.min(Math.round(time), Math.round(dur) || 0)}
            aria-label={labels.seek}
            data-testid="ab-seek"
            // #1981: системная полоса на тёмном не видна — дорожка своя: сыгранное медью, остальное светлой линией
            style={{ "--p": `${dur ? Math.min(100, (time / dur) * 100) : 0}%` } as CSSProperties}
            className="h-12 min-w-0 flex-1 cursor-pointer appearance-none bg-[linear-gradient(to_right,var(--v3-copper-light)_var(--p),var(--v3-on-dark-muted)_var(--p))] bg-[length:100%_6px] bg-center bg-no-repeat disabled:cursor-default [&::-moz-range-thumb]:size-6 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-copper-light [&::-webkit-slider-thumb]:size-6 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-copper-light"
            disabled={!dur}
            onChange={(e) => {
              if (audio.current) audio.current.currentTime = Number(e.target.value);
            }}
          />
          <span className="tabular-nums">{clock(dur || chapter?.durationSec)}</span>
        </div>
        <button
          type="button"
          className={buttonCls("secondary", "md", "dark", "self-center")}
          aria-label={`${labels.speed}: ${rate === 1 ? labels.speed1 : labels.speed125}`}
          data-testid="ab-speed"
          onClick={() => {
            const r = nextRate(rate);
            if (audio.current) audio.current.playbackRate = r; // идущая глава — сразу, новая — в onLoadedMetadata
            setRate(r);
            store.set(RATE_KEY, String(r));
          }}
        >
          {labels.speed} {rate === 1 ? labels.speed1 : labels.speed125}
        </button>
        {failed && (
          <p className="rounded-card-v3 bg-walnut-soft px-4 py-3 text-on-dark" role="alert">
            {labels.failedPlay}
          </p>
        )}
      </div>

      <h2 className="font-display text-2xl font-bold text-walnut">{labels.chapters}</h2>
      <ol className="flex flex-col gap-2" data-testid="ab-chapters">
        {track.chapters.map((c) => {
          const ready = c.done && Boolean(c.src);
          const current = c.n === pos.n;
          return (
            <li key={c.n}>
              <button
                type="button"
                disabled={!ready}
                aria-current={current ? "true" : undefined}
                onClick={() => go(c.n, true)}
                className={`press flex min-h-12 w-full items-center justify-between gap-3 rounded-card-v3 border px-4 py-3 text-left ${current ? "border-walnut bg-linen text-walnut" : "border-line bg-paper text-walnut"} disabled:opacity-60`}
              >
                <span className={current ? "font-semibold" : ""}>{c.title}</span>
                <span className="shrink-0 text-ink-soft tabular-nums">{ready ? (c.durationSec ? clock(c.durationSec) : "") : labels.chapterWait}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
