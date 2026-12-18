"use client";
// #516: логика плеера голосов главы — общая для прежнего вида (ChapterVoices) и v3 (components/ui/v3/ListenChapter,
// Д3c, флаг design_v3): цепочка записей, какой рассказ звучит, «назад / дальше», экран блокировки. Вынесено из
// ChapterVoices без изменения поведения.
import { useEffect, useMemo, useRef } from "react";
import { prevStory, secondsIntoStory, storyOfPart, storyShares, storySpans } from "./voice-chain";
import { useVoiceChain } from "./VoicePlayer";
import type { ChapterVoiceItem } from "./ChapterVoices";
import type { T } from "@/lib/i18n/translate";

// Л11b (#1460): язык обязателен — «Рассказ» на экране блокировки по языку книги (listenT(lang)), не русский по умолчанию
export function useChapterVoices(items: ChapterVoiceItem[], artist: string, album: string, t: T) {
  const storyWord = t("listen.story");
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
      navigator.mediaSession.metadata = new MediaMetadata({ title: story.title ?? storyWord, artist, album });
    } catch {}
  }, [story, artist, album, storyWord]);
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

  return { audio, chain, playable, parts, spans, current, story, started, shares, into, storyLen, goStory, playIndex };
}
