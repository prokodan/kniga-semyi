"use client";
// Л3c: «▶ подряд» — прослушать показанные фразы библиотеки одну за другой (тот дубль, который играет продукт: выбранный,
// не выбран — лучший). Между фразами — короткая пауза; карточка текущей фразы подъезжает к глазам, рядом её «👎 плохо».
import { useEffect, useRef, useState } from "react";
import { scrollMotion } from "@/components/ui/motion/scroll";
import { btnCls, btnGhostCls } from "@/components/admin/ui";

export interface QueueItem {
  key: string;
  text: string;
  /** Файл играющего дубля; null — дубля ещё нет (фраза пропускается) */
  url: string | null;
}

const GAP_MS = 500;

export function PlayQueue({ items }: { items: QueueItem[] }) {
  const playable = items.filter((i) => i.url);
  const audio = useRef<HTMLAudioElement | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(false);
  const cur = playable[at] ?? null;

  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);

  function show(key: string) {
    const card = document.getElementById(`t-${key}`);
    card?.scrollIntoView({ behavior: scrollMotion(), block: "center" });
    document.querySelectorAll("[data-queue-now]").forEach((el) => {
      el.removeAttribute("data-queue-now");
      el.classList.remove("ring-2", "ring-seal");
    });
    card?.setAttribute("data-queue-now", "1");
    card?.classList.add("ring-2", "ring-seal");
  }

  function play(i: number) {
    const it = playable[i];
    const el = audio.current;
    if (!it || !el) {
      setPlaying(false);
      return;
    }
    setAt(i);
    setPlaying(true);
    show(it.key);
    el.src = it.url!;
    void el.play().catch(() => setPlaying(false));
  }

  function pause() {
    if (timer.current) clearTimeout(timer.current);
    audio.current?.pause();
    setPlaying(false);
  }

  if (!playable.length) return <p className="text-sm text-muted">Слушать подряд пока нечего: у показанных фраз нет готовых вариантов.</p>;

  return (
    <div className="flex flex-col gap-2 rounded-card border border-line bg-paper p-3" data-play-queue={playable.length}>
      <audio
        ref={audio}
        preload="none"
        onEnded={() => {
          if (at + 1 >= playable.length) setPlaying(false);
          else timer.current = setTimeout(() => play(at + 1), GAP_MS);
        }}
      />
      <div className="flex flex-wrap items-center gap-2">
        {playing ? (
          <button type="button" className={btnCls} onClick={pause}>
            ❚❚ Пауза
          </button>
        ) : (
          <button type="button" className={btnCls} onClick={() => play(at)}>
            ▶ Слушать подряд
          </button>
        )}
        <button type="button" className={btnGhostCls} disabled={at <= 0} onClick={() => play(at - 1)}>
          ← Предыдущая
        </button>
        <button type="button" className={btnGhostCls} disabled={at + 1 >= playable.length} onClick={() => play(at + 1)}>
          Следующая →
        </button>
        <button type="button" className={btnGhostCls} disabled={at === 0 && !playing} onClick={() => (pause(), setAt(0))}>
          С начала
        </button>
      </div>
      <p className="text-sm text-muted" role="status" data-queue-at={at}>
        Фраза {at + 1} из {playable.length}
        {items.length > playable.length ? ` (без готового варианта: ${items.length - playable.length} — пропускаются)` : ""}
        {cur ? (
          <>
            : <span className="text-ink">{cur.text}</span>{" "}
            <a href={`#t-${cur.key}`} className="underline underline-offset-4">
              к фразе
            </a>
          </>
        ) : null}
      </p>
    </div>
  );
}
