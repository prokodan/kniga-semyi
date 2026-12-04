"use client";
import { useEffect, useMemo, useRef } from "react";
import { prevStory, secondsIntoStory, storyOfPart, storyShares, storySpans } from "./voice-chain";
import { buttonCls } from "@/components/ui/Button";
import { cardCls } from "@/components/ui/Card";
import { fmt, useVoiceChain, VoiceControls, VoiceFailed, type VoicePart } from "./VoicePlayer";

// #516 (флаг book_assembler — страница /listen/chapter существует только с ним): голоса главы одним плеером.
// Сверху — какой рассказ звучит («Рассказ 2 из 5» и его название), большая кнопка, перемотка по главе, полоса главы
// по рассказам, «Назад» / «Дальше». Ниже — рассказы по порядку: звучащий подсвечен, нажатие на строку включает рассказ
// с начала; у каждого — ссылка на его отдельную страницу голоса (/listen/<id>). На iPhone играет подряд без нажатий.
export interface ChapterVoiceItem {
  storyId: string;
  title: string | null;
  caption: string | null;
  /** #550: подпись пункта на втором языке базовой пары книги (KZ / KR) — второй строкой; нет — только русская */
  captionSecond?: { lang: string; text: string } | null;
  /** /listen/<id>?s=… — отдельная страница голоса рассказа */
  href: string;
  seconds: number | null;
  parts: VoicePart[];
  /** #684 (флаг multi_topic): чужой кусок главы — «Из рассказа «…» (глава «…»)»; у своих рассказов поля нет */
  source?: string;
}

export function ChapterVoices({
  items,
  artist,
  album,
  between,
}: {
  items: ChapterVoiceItem[];
  artist: string;
  album: string;
  /** между плеером и списком рассказов (эпиграф главы) */
  between?: React.ReactNode;
}) {
  const playable = useMemo(() => items.filter((v) => v.parts.length), [items]);
  const parts = useMemo(() => playable.flatMap((v) => v.parts), [playable]);
  const spans = useMemo(() => storySpans(playable.map((v) => v.parts.length)), [playable]);
  const [audio, chain] = useVoiceChain(parts);
  const current = storyOfPart(spans, chain.index);
  const story = playable[current];
  const started = chain.playing || chain.global > 0;
  const shares = storyShares(spans, chain.durations);
  const into = secondsIntoStory(spans, chain.durations, chain.index, chain.time);
  const storyLen = spans[current] ? chain.durations.slice(spans[current]!.from, spans[current]!.from + spans[current]!.count).reduce((a, b) => a + b, 0) : 0;

  const goStory = (i: number, play: boolean) => {
    const s = spans[i];
    if (s) chain.go(s.from, 0, play);
  };
  // для «назад / дальше» с экрана блокировки — свежие значения без пересоздания обработчиков
  const goRef = useRef(goStory);
  const stateRef = useRef({ current, into, playing: chain.playing });
  useEffect(() => {
    goRef.current = goStory;
    stateRef.current = { current, into, playing: chain.playing };
  });

  // Экран блокировки iPhone / наушники: название рассказа и «назад / дальше» по рассказам.
  useEffect(() => {
    if (typeof navigator === "undefined" || !("mediaSession" in navigator) || !story) return;
    try {
      navigator.mediaSession.metadata = new MediaMetadata({ title: story.title ?? "Рассказ", artist, album });
    } catch {}
  }, [story, artist, album]);
  useEffect(() => {
    if (typeof navigator === "undefined" || !("mediaSession" in navigator)) return;
    const ms = navigator.mediaSession;
    const set = (a: MediaSessionAction, fn: (() => void) | null) => {
      try {
        ms.setActionHandler(a, fn);
      } catch {}
    };
    set("previoustrack", () => {
      const { current: c, into: t, playing } = stateRef.current;
      goRef.current(prevStory(c, t), playing);
    });
    set("nexttrack", () => {
      const { current: c, playing } = stateRef.current;
      if (c < spans.length - 1) goRef.current(c + 1, playing);
    });
    return () => {
      set("previoustrack", null);
      set("nexttrack", null);
    };
  }, [spans.length]);


  const playIndex = new Map(playable.map((v, i) => [v.storyId, i]));

  return (
    <div className="flex w-full flex-col items-center gap-7">
      {!parts.length ? (
        <p className={cardCls("deep", "none", "px-5 py-4 text-ink-soft")}>Записи скоро появятся здесь.</p>
      ) : (
      <div className="flex w-full flex-col items-center gap-4">
        <audio ref={audio} src={chain.initialSrc} preload="metadata" playsInline />
        <div className="flex min-h-20 flex-col items-center gap-1" aria-live="polite" data-testid="chapter-now">
          <p className="text-sm tracking-widest text-seal uppercase">
            Рассказ {current + 1} из {playable.length}
          </p>
          <p className="font-serif text-xl leading-snug">{story?.title ?? "Рассказ"}</p>
          {story?.caption && <p className="text-sm text-muted">{story.caption}</p>}
          {story?.caption && story.captionSecond && (
            <p className="text-sm text-muted" lang={story.captionSecond.lang} data-testid="chapter-now-caption-second">
              {story.captionSecond.text}
            </p>
          )}
          {story?.source && <p className="text-sm text-muted">{story.source}</p>}
        </div>
        {chain.failed ? (
          <VoiceFailed src={parts[chain.index]?.src ?? parts[0]!.src} />
        ) : (
          <VoiceControls chain={chain} label={started ? "Слушать дальше" : "Слушать главу"} />
        )}

        {playable.length > 1 && (
          <div className="flex w-full gap-1" role="presentation" aria-hidden data-testid="chapter-progress">
            {shares.map((w, i) => {
              const fill = i < current ? 1 : i > current ? 0 : storyLen ? Math.min(1, into / storyLen) : 0;
              return (
                <div key={i} className="h-1.5 overflow-hidden rounded-full bg-line" style={{ flexGrow: w, flexBasis: 0 }}>
                  <div className="h-full rounded-full bg-seal" style={{ width: `${Math.round(fill * 100)}%` }} />
                </div>
              );
            })}
          </div>
        )}

        {playable.length > 1 ? (
          <div className="grid w-full grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => goStory(prevStory(current, into), true)}
              disabled={current === 0 && into <= 3}
              className={buttonCls("secondary", "md", "disabled:opacity-40")}
            >
              ← Предыдущий
            </button>
            <button
              type="button"
              onClick={() => goStory(current + 1, true)}
              disabled={current >= playable.length - 1}
              className={buttonCls("secondary", "md", "disabled:opacity-40")}
            >
              Следующий →
            </button>
          </div>
        ) : null}
        {!started && <p className="text-ink-soft">Нажмите — рассказы главы прозвучат один за другим</p>}
      </div>
      )}

      {between}

      <section className="flex w-full flex-col gap-2 text-left" aria-labelledby="voices-title">
        <h3 id="voices-title" className="text-sm tracking-widest text-muted uppercase">
          Рассказы главы по порядку
        </h3>
        <ol className="flex flex-col gap-2">
          {items.map((v, n) => {
            const pi = playIndex.get(v.storyId);
            const on = pi === current && pi != null;
            const label = `${n + 1}. ${v.title ?? "Рассказ"}`;
            return (
              <li
                key={v.storyId}
                data-testid="chapter-voice"
                aria-current={on ? "true" : undefined}
                className={`press flex items-stretch overflow-hidden rounded-card border ${on ? "border-seal bg-paper-deep" : "border-line bg-paper"}`}
              >
                {pi != null ? (
                  <button
                    type="button"
                    onClick={() => goStory(pi, true)}
                    aria-label={`Слушать: ${label}`}
                    className="flex min-h-12 min-w-0 flex-1 items-center justify-between gap-3 px-4 py-3 text-left"
                  >
                    <StoryLine caption={v.caption} second={v.captionSecond} label={label} source={v.source} />
                    <span className={`shrink-0 text-sm ${on ? "text-seal" : "text-ink-soft"}`}>
                      {on && chain.playing ? "звучит" : v.seconds ? `${fmt(v.seconds)} ▶` : "▶"}
                    </span>
                  </button>
                ) : (
                  <div className="flex min-h-12 min-w-0 flex-1 items-center justify-between gap-3 px-4 py-3">
                    <StoryLine caption={v.caption} second={v.captionSecond} label={label} source={v.source} />
                    <span className="shrink-0 text-sm text-muted">нет записи</span>
                  </div>
                )}
                <a
                  href={v.href}
                  aria-label={`Открыть отдельно: ${label}`}
                  className="flex min-h-12 w-12 shrink-0 items-center justify-center border-l border-line text-ink-soft"
                >
                  <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden>
                    <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </a>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}

function StoryLine({ caption, second, label, source }: { caption: string | null; second?: { lang: string; text: string } | null | undefined; label: string; source?: string | undefined }) {
  return (
    <span className="flex min-w-0 flex-col">
      {caption && <span className="text-xs tracking-widest text-seal uppercase">{caption}</span>}
      {/* #550: вторая строка подписи — на языке базовой пары книги; без uppercase и разрядки: хангыль и казахский читаются как есть */}
      {caption && second && (
        <span className="text-xs text-ink-soft" lang={second.lang} data-testid="chapter-voice-caption-second">
          {second.text}
        </span>
      )}
      <span className="font-serif text-lg leading-snug">{label}</span>
      {/* #684: чужой кусок главы — откуда он */}
      {source && (
        <span className="text-xs text-ink-soft" data-testid="chapter-voice-source">
          {source}
        </span>
      )}
    </span>
  );
}
