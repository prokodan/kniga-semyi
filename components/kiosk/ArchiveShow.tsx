"use client";
// #200: «▶ Показ» — главы архива АКНЦ по очереди на весь экран (зал центра, телевизор, планшет на стойке).
// Сам листает раз в SLIDE_MS; ← → / пробел — вручную. Без меню киоска, без ссылок на книгу семьи и без голоса.
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import type { ShowChapter } from "@/app/api/kiosk/_lib/archive";
import { kGhost } from "./ui";
import { KV3 } from "./v3";
import { cardCls } from "@/components/ui/Card";
import { cardCls as cardV3 } from "@/components/ui/v3/Card";
import { CenterNameLine, useCenterName } from "@/components/center/CenterName";

export type Slide = ShowChapter & { storyteller: string; storytellerKo: string | null; meta: string };

const SLIDE_MS = 25_000;
// #886: высоту (≥ 64 px) задаёт размер kiosk; свои классы высоты здесь перебивали бы её (сторож — app/globals.test.ts)
const ctl = `${kGhost} px-4 text-base sm:text-elder`;

/** Классы показа: прежние и v3 (Д4a, флаг design_v3 — тёмный орех, Cormorant, кнопки ≥ 64 px). Строки LEGACY — те же, что были. */
const LEGACY = {
  main: "flex h-dvh flex-col overflow-hidden bg-paper",
  emptyTitle: "font-serif text-4xl",
  back: kGhost,
  head: "text-muted",
  teller: "font-serif text-2xl break-words text-ink-soft sm:text-3xl",
  meta: "text-muted",
  title: "font-serif text-4xl leading-tight break-words sm:text-5xl",
  titleKo: "-mt-2 font-serif text-2xl break-words text-ink-soft sm:text-3xl",
  quote: cardCls("deep", "lg", "text-kiosk break-words"),
  quoteKo: "mt-2 block text-elder text-ink-soft",
  ko: "break-words whitespace-pre-line text-ink-soft",
  nav: "flex shrink-0 flex-wrap items-center gap-2 border-t border-line bg-paper-deep px-3 py-2 sm:gap-3 sm:px-6",
  ctl,
  count: "min-w-12 flex-1 text-center text-muted",
};
const V3: typeof LEGACY = {
  main: "flex h-dvh flex-col overflow-hidden bg-walnut-deep",
  emptyTitle: "font-display text-5xl font-bold text-paper",
  back: KV3.secondary,
  head: "text-elder text-on-dark-muted",
  teller: "font-display text-3xl font-bold break-words text-on-dark sm:text-4xl",
  meta: "text-elder text-on-dark-muted",
  title: "font-display text-5xl leading-tight font-bold break-words text-paper sm:text-6xl",
  titleKo: "-mt-2 font-display text-3xl break-words text-on-dark sm:text-4xl",
  quote: cardV3("dark", "lg", "font-display text-kiosk break-words text-paper italic"),
  quoteKo: "mt-2 block text-elder text-on-dark not-italic",
  ko: "break-words whitespace-pre-line text-on-dark",
  nav: "flex shrink-0 flex-wrap items-center gap-2 border-t border-line-dark bg-walnut px-3 py-2 sm:gap-3 sm:px-6",
  ctl: `${KV3.secondary} px-4 text-lg sm:px-6 sm:text-elder`,
  count: "min-w-12 flex-1 text-center text-elder text-on-dark-muted",
};

export function ArchiveShow({ slides, start, v3 = false }: { slides: Slide[]; start: number; v3?: boolean }) {
  const org = useCenterName();
  const c = v3 ? V3 : LEGACY;
  const [i, setI] = useState(Math.min(start, Math.max(0, slides.length - 1)));
  const [playing, setPlaying] = useState(true);
  const [tick, setTick] = useState(0); // ручное листание — таймер заново
  const total = slides.length;

  const go = useCallback(
    (d: number) => {
      if (total === 0) return;
      setI((x) => (x + d + total) % total);
      setTick((t) => t + 1);
    },
    [total],
  );

  useEffect(() => {
    if (!playing || total < 2) return;
    const t = setTimeout(() => setI((x) => (x + 1) % total), SLIDE_MS);
    return () => clearTimeout(t);
  }, [i, playing, tick, total]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
      else if (e.key === " ") {
        e.preventDefault();
        setPlaying((p) => !p);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go]);

  function fullscreen() {
    const el = document.documentElement as HTMLElement & { webkitRequestFullscreen?: () => void };
    if (document.fullscreenElement) void document.exitFullscreen?.().catch(() => undefined);
    else if (el.requestFullscreen) void el.requestFullscreen().catch(() => undefined);
    else el.webkitRequestFullscreen?.();
  }

  const s = slides[i];
  return (
    <main className={c.main}>
      {!s ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-6 px-6 text-center">
          <p className={c.emptyTitle}>В архиве пока нет глав</p>
          <Link href="/kiosk/archive" className={c.back}>
            ← Архив
          </Link>
        </div>
      ) : (
        <article key={s.id} aria-live="polite" className="mx-auto flex min-h-0 w-full max-w-6xl flex-1 flex-col gap-4 overflow-y-auto px-5 pt-6 pb-4 sm:px-10 sm:pt-10">
          <p className={c.head}>
            <CenterNameLine value={org} /> · {s.section} · <span lang="ko">{s.sectionKo}</span>
          </p>
          <div>
            <p className={c.teller}>
              {s.storyteller}
              {s.storytellerKo && <span lang="ko"> · {s.storytellerKo}</span>}
            </p>
            {s.meta && <p className={c.meta}>{s.meta}</p>}
          </div>
          <h1 className={c.title}>{s.title}</h1>
          {s.titleKo && (
            <p className={c.titleKo} lang="ko">
              {s.titleKo}
            </p>
          )}
          {s.quote && (
            <blockquote className={c.quote}>
              «{s.quote}»
              {s.quoteKo && (
                <span className={c.quoteKo} lang="ko">
                  “{s.quoteKo}”
                </span>
              )}
            </blockquote>
          )}
          <div className="grid gap-6 text-elder lg:grid-cols-2">
            <div className="break-words whitespace-pre-line">{s.textRu}</div>
            {s.textKo && (
              <div className={c.ko} lang="ko">
                {s.textKo}
              </div>
            )}
          </div>
        </article>
      )}

      <nav aria-label="Управление показом" className={c.nav}>
        <button type="button" onClick={() => go(-1)} className={c.ctl} disabled={total < 2} aria-label="Предыдущая глава">
          ←
        </button>
        <button type="button" onClick={() => setPlaying((p) => !p)} className={c.ctl} disabled={total < 2}>
          {playing ? "⏸ Пауза" : "▶ Дальше сам"}
        </button>
        <button type="button" onClick={() => go(1)} className={c.ctl} disabled={total < 2} aria-label="Следующая глава">
          →
        </button>
        <span className={c.count}>{total ? `${i + 1} из ${total}` : ""}</span>
        {/* iPhone Safari не умеет «весь экран» для страницы — на телефоне кнопки нет */}
        <span className="hidden sm:contents">
          <button type="button" onClick={fullscreen} className={c.ctl}>
            ⛶ Весь экран
          </button>
        </span>
        <Link href="/kiosk/archive" className={c.ctl}>
          ✕ Выйти
        </Link>
      </nav>
    </main>
  );
}
