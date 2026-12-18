"use client";
// Д3c (флаг design_v3): голоса главы на странице по QR — те же действия, тексты и data-testid, что у ChapterVoices;
// логика общая (useChapterVoices), здесь только тёмный вид. Полоса главы — SVG с атрибутами ширины (без style).
import type { ReactNode } from "react";
import type { ChapterVoiceItem } from "@/components/chapter/ChapterVoices";
import { useChapterVoices } from "@/components/chapter/use-chapter-voices";
import { fmt } from "@/components/chapter/VoicePlayer";
import { prevStory } from "@/components/chapter/voice-chain";
import s from "./Listen.module.css";
import { ListenControls, ListenDirectLinks, ListenFailed } from "./ListenPlayer";
import { listenT } from "./ListenParts";
import type { BookLang } from "@/lib/types";

export function ListenChapter({ items, artist, album, between, lang = "ru" }: { items: ChapterVoiceItem[]; artist: string; album: string; between?: ReactNode; lang?: BookLang }) {
  const t = listenT(lang);
  const { audio, chain, playable, parts, current, story, started, shares, into, storyLen, goStory, playIndex } = useChapterVoices(items, artist, album, t);
  const starts = shares.map((_, i) => shares.slice(0, i).reduce((a, b) => a + b, 0));

  return (
    <>
      {!parts.length ? (
        <p className={s.card}>{t("listen.soonMany")}</p>
      ) : (
        <div className={s.player}>
          <audio ref={audio} src={chain.initialSrc} preload="metadata" playsInline />
          <div className={s.nowBox} aria-live="polite" data-testid="chapter-now">
            <p className={s.eyebrow}>{t("listen.storyOf", { n: current + 1, of: playable.length })}</p>
            <p className={s.now}>{story?.title ?? t("listen.story")}</p>
            {story?.caption && <p className={s.sub}>{story.caption}</p>}
            {story?.caption && story.captionSecond && (
              <p className={s.sub} lang={story.captionSecond.lang} data-testid="chapter-now-caption-second">
                {story.captionSecond.text}
              </p>
            )}
            {story?.source && <p className={s.sub}>{story.source}</p>}
          </div>
          {chain.failed ? (
            <ListenFailed src={parts[chain.index]?.src ?? parts[0]!.src} lang={lang} />
          ) : (
            <ListenControls chain={chain} label={started ? t("listen.playOn") : t("listen.playChapter")} lang={lang} />
          )}

          {playable.length > 1 && (
            <svg className={s.progress} role="presentation" aria-hidden data-testid="chapter-progress">
              {shares.map((w, i) => {
                const fill = i < current ? 1 : i > current ? 0 : storyLen ? Math.min(1, into / storyLen) : 0;
                const x = `${(starts[i] ?? 0) * 100}%`;
                // щель между рассказами — полпроцента ширины
                const width = Math.max(0, w * 100 - 0.5);
                return (
                  <g key={i}>
                    <rect className={s.progressBack} x={x} y="0" width={`${width}%`} height="100%" rx="3" />
                    <rect className={s.progressFill} x={x} y="0" width={`${width * fill}%`} height="100%" rx="3" />
                  </g>
                );
              })}
            </svg>
          )}

          {playable.length > 1 ? (
            <div className={s.steps}>
              <button type="button" onClick={() => goStory(prevStory(current, into), true)} disabled={current === 0 && into <= 3} className={s.step}>
                {t("listen.prev")}
              </button>
              <button type="button" onClick={() => goStory(current + 1, true)} disabled={current >= playable.length - 1} className={s.step}>
                {t("listen.next")}
              </button>
            </div>
          ) : null}
          {!started && <p className={s.note}>{t("listen.chapterNote")}</p>}
          <ListenDirectLinks parts={parts} lang={lang} />
        </div>
      )}

      {between}

      <section className={s.list} aria-labelledby="voices-title">
        <h3 id="voices-title" className={s.eyebrow}>
          {t("listen.order")}
        </h3>
        <ol>
          {items.map((v, n) => {
            const pi = playIndex.get(v.storyId);
            const on = pi === current && pi != null;
            const label = `${n + 1}. ${v.title ?? t("listen.story")}`;
            return (
              <li key={v.storyId} data-testid="chapter-voice" aria-current={on ? "true" : undefined} className={on ? `${s.row} ${s.rowOn}` : s.row}>
                {pi != null ? (
                  <button type="button" onClick={() => goStory(pi, true)} aria-label={t("listen.playItem", { label })} className={s.rowMain}>
                    <Line v={v} label={label} />
                    <span className={s.rowTime}>{on && chain.playing ? t("listen.playing") : v.seconds ? `${fmt(v.seconds)} ▶` : "▶"}</span>
                  </button>
                ) : (
                  <div className={s.rowMain}>
                    <Line v={v} label={label} />
                    <span className={`${s.rowTime} ${s.rowSmall}`}>{t("listen.noRecording")}</span>
                  </div>
                )}
                <a href={v.href} aria-label={t("listen.openItem", { label })} className={s.open}>
                  <svg viewBox="0 0 24 24" width={20} height={20} fill="none" stroke="currentColor" strokeWidth={2} aria-hidden>
                    <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </a>
              </li>
            );
          })}
        </ol>
      </section>
    </>
  );
}

function Line({ v, label }: { v: ChapterVoiceItem; label: string }) {
  return (
    <span className={s.rowText}>
      {v.caption && <span className={s.rowCaption}>{v.caption}</span>}
      {v.caption && v.captionSecond && (
        <span className={s.rowSmall} lang={v.captionSecond.lang} data-testid="chapter-voice-caption-second">
          {v.captionSecond.text}
        </span>
      )}
      <span className={s.rowTitle}>{label}</span>
      {v.source && (
        <span className={s.rowSmall} data-testid="chapter-voice-source">
          {v.source}
        </span>
      )}
    </span>
  );
}
