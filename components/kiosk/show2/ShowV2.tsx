"use client";
// К1 «Показ 2.0» (флаг kiosk_show_v2, #1145): витрина зала АКНЦ на планшете. Полка с обложками → плавный зум к случайной
// книге → обложка раскрывается → разворот RU | KR (RU | KZ) → листание (30–45 с на главу) → назад к полке → следующая книга.
// Касание в любом месте — выход к архиву киоска.
//
// Движение — только transform и opacity через Web Animations API (композитор, 60 fps на iPad Safari), без библиотек.
// prefers-reduced-motion → без зума и перелистывания: полка и развороты сменяются затуханием.
// Часами без перезагрузки: один «режиссёр» на async-цикле; все таймеры, кадры и анимации — в Ctl и гасятся при выходе;
// анимация, дойдя до конца, переносит итог в style и снимается (в Safari завершённые fill: forwards копились бы часами).
// Сеть не нужна: всё пришло с сервера одной страницей (без голоса и фото — app/api/kiosk/_lib/show2-core.ts).
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { chapterMs, nextIndex, shuffled, spreads, type Page, type Spread } from "./pages";
import type { ShowBook, ShowBookChapter } from "./types";

type Phase = "shelf" | "zoom" | "open" | "fade-in" | "read" | "flip" | "fade" | "close";

interface Stage {
  cycle: number;
  phase: Phase;
  book: number;
  chapter: number;
  spread: number;
}

const SHELF_MS = 3_000;
const ZOOM_MS = 1_700;
const OPEN_MS = 1_400;
const FLIP_MS = 1_000;
const CLOSE_MS = 1_300;
const FADE_MS = 700;
const EASE = "cubic-bezier(0.65, 0, 0.35, 1)";
const LOG_MAX = 40;

const STOP = Symbol("stop");

/** Таймеры, кадры и анимации одного показа — гасятся разом (kill) при уходе со страницы. */
class Ctl {
  dead = false;
  private timers = new Set<number>();
  private frames = new Set<number>();
  private anims = new Set<Animation>();

  wait(ms: number): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.dead) return reject(STOP);
      const t = window.setTimeout(() => {
        this.timers.delete(t);
        if (this.dead) reject(STOP);
        else resolve();
      }, Math.max(0, ms));
      this.timers.add(t);
    });
  }

  /** Два кадра — React успел нарисовать новое состояние. */
  frame(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.dead) return reject(STOP);
      const a = requestAnimationFrame(() => {
        this.frames.delete(a);
        const b = requestAnimationFrame(() => {
          this.frames.delete(b);
          if (this.dead) reject(STOP);
          else resolve();
        });
        this.frames.add(b);
      });
      this.frames.add(a);
    });
  }

  /** Анимация до конца; итог — в style элемента, сама анимация снимается. */
  async animate(el: HTMLElement | null | undefined, frames: Keyframe[], opts: KeyframeAnimationOptions): Promise<void> {
    if (this.dead) throw STOP;
    if (!el || typeof el.animate !== "function") return;
    const a = el.animate(frames, { ...opts, fill: "forwards" });
    this.anims.add(a);
    try {
      await a.finished;
    } catch {
      // снята (kill) — ниже STOP
    } finally {
      this.anims.delete(a);
    }
    if (this.dead) throw STOP;
    const end = frames[frames.length - 1] ?? {};
    for (const [k, v] of Object.entries(end)) {
      if (k === "offset" || k === "easing" || k === "composite" || v == null) continue;
      el.style.setProperty(k === "transform" || k === "opacity" ? k : k.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`), String(v));
    }
    a.cancel();
  }

  kill() {
    this.dead = true;
    for (const t of this.timers) clearTimeout(t);
    for (const f of this.frames) cancelAnimationFrame(f);
    for (const a of this.anims) a.cancel();
    this.timers.clear();
    this.frames.clear();
    this.anims.clear();
  }
}

/** Размер страницы книги от экрана: разворот — две страницы 7:10 почти во всю высоту. */
function pageSize(w: number, h: number) {
  const pw = Math.min(w * 0.47, h * 0.86 * 0.7);
  return { pw, ph: pw / 0.7 };
}

const TONES = ["bg-seal", "bg-jade", "bg-ink", "bg-seal-dark"] as const;

const SECOND_LANG: Record<"ko" | "kk", { lang: string; book: string; more: string; label: string }> = {
  ko: { lang: "ko", book: "우리 가족 이야기", more: "이야기는 가족의 책에서 이어집니다", label: "KR" },
  kk: { lang: "kk", book: "Отбасы кітабы", more: "Жалғасы — отбасы кітабында", label: "KZ" },
};

function Cover({ book, tone }: { book: ShowBook; tone: string }) {
  const second = book.lang2 ? SECOND_LANG[book.lang2] : null;
  return (
    <div
      className={`relative flex h-full w-full flex-col items-center justify-between overflow-hidden rounded-l-sm rounded-r-lg ${tone} text-center text-paper shadow-xl`}
      style={{ containerType: "size", padding: "13% 10% 11%" }}
    >
      <span aria-hidden className="pointer-events-none absolute inset-[4%] rounded-sm border border-gold" />
      <span aria-hidden className="pointer-events-none absolute inset-y-0 left-0 w-[6%] bg-ink/20" />
      {book.example && (
        <span data-example className="absolute top-[5%] right-[7%] rounded-full bg-paper/90 px-[3cqh] text-ink" style={{ fontSize: "3.2cqh", lineHeight: 1.6 }}>
          пример · <span lang="ko">예시</span>
        </span>
      )}
      <span className="relative font-serif tracking-wide text-paper/75" style={{ fontSize: "4.2cqh", lineHeight: 1.3 }}>
        {book.example && book.surname ? `Книга семьи ${book.surname}` : "Книга семьи"}
        {second && (
          <span className="block" lang={second.lang}>
            {second.book}
          </span>
        )}
      </span>
      <span className="relative flex flex-col gap-[2cqh]">
        <span className="font-serif break-words" style={{ fontSize: "7.6cqh", lineHeight: 1.15 }}>
          {book.name}
        </span>
        {book.nameKo && (
          <span className="font-serif text-paper/85" lang="ko" style={{ fontSize: "5.4cqh", lineHeight: 1.2 }}>
            {book.nameKo}
          </span>
        )}
      </span>
      <span className="relative text-paper/80" style={{ fontSize: "3.6cqh", lineHeight: 1.3 }}>
        {book.meta || "АКНЦ"}
      </span>
    </div>
  );
}

function PageView({ page, ch, book, side, style }: { page: Page & { lang: "ru" | "second" }; ch: ShowBookChapter; book: ShowBook; side: "left" | "right"; style?: CSSProperties }) {
  const second = page.lang === "second" && book.lang2 ? SECOND_LANG[book.lang2] : null;
  const head: ReactNode = page.head ? (
    <header className="mb-[3cqh] flex flex-col gap-[1.2cqh]">
      <span className="text-muted" style={{ fontSize: "2.4cqh" }}>
        {second ? (ch.section2 ?? ch.section) : ch.section}
      </span>
      <span className="font-serif text-ink" style={{ fontSize: "4.4cqh", lineHeight: 1.15 }}>
        {second ? (ch.title2 ?? ch.title) : ch.title}
      </span>
      {(second ? ch.quote2 : ch.quote) && (
        <span className="border-l-4 border-seal pl-[3cqw] font-serif text-ink-soft italic" style={{ fontSize: "2.7cqh", lineHeight: 1.4 }}>
          «{second ? ch.quote2 : ch.quote}»
        </span>
      )}
    </header>
  ) : null;
  return (
    <section
      lang={second?.lang ?? "ru"}
      data-page={side}
      className={`absolute top-0 h-full overflow-hidden bg-paper text-ink ${side === "left" ? "left-0 rounded-l-md" : "rounded-r-md"}`}
      style={{ containerType: "size", padding: "6.5% 9% 9%", ...style }}
    >
      <span aria-hidden className={`pointer-events-none absolute inset-y-0 w-[10%] from-ink/15 to-transparent ${side === "left" ? "right-0 bg-linear-to-l" : "left-0 bg-linear-to-r"}`} />
      <div
        className="relative h-full overflow-hidden"
        style={{ WebkitMaskImage: "linear-gradient(to bottom, black 90%, transparent)", maskImage: "linear-gradient(to bottom, black 90%, transparent)" }}
      >
        {head}
        <p className="font-serif break-words whitespace-pre-line" style={{ fontSize: second?.lang === "ko" ? "2.55cqh" : "2.75cqh", lineHeight: 1.55 }}>
          {page.more ? `${page.text.replace(/[\s.,;:!?…]+$/, "")}…` : page.text}
        </p>
      </div>
      <footer className="absolute inset-x-0 bottom-0 flex justify-between px-[8cqw] pb-[3cqh] text-muted" style={{ fontSize: "2cqh" }}>
        <span>{page.more ? (second ? second.more : "Продолжение — в книге семьи") : ""}</span>
        <span>{second ? second.label : "RU"}</span>
      </footer>
    </section>
  );
}

const blank: Page & { lang: "ru" } = { lang: "ru", head: false, text: "", more: false };

export function ShowV2({ books, tempo = 1, first = null, exitHref }: { books: ShowBook[]; tempo?: number; first?: string | null; exitHref: string }) {
  const router = useRouter();
  const rootRef = useRef<HTMLDivElement>(null);
  const shelfRef = useRef<HTMLDivElement>(null);
  const bookRef = useRef<HTMLDivElement>(null);
  const pagesRef = useRef<HTMLDivElement>(null);
  const leafRef = useRef<HTMLDivElement>(null);
  const [motion, setMotion] = useState<"full" | "reduced" | null>(null);
  const [view, setView] = useState({ w: 1080, h: 810 });
  const viewRef = useRef(view);
  const [stage, setStage] = useState<Stage>({ cycle: 0, phase: "shelf", book: -1, chapter: 0, spread: 0 });
  const exiting = useRef(false);

  const exit = useCallback(() => {
    if (exiting.current) return;
    exiting.current = true;
    router.replace(exitHref);
  }, [router, exitHref]);

  // экран, движение, клавиши, «не гасить экран»
  useEffect(() => {
    const onResize = () => {
      const v = { w: window.innerWidth, h: window.innerHeight };
      viewRef.current = v;
      setView(v);
    };
    onResize();
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const onMotion = () => setMotion(mq?.matches ? "reduced" : "full");
    onMotion();
    mq?.addEventListener?.("change", onMotion);
    window.addEventListener("resize", onResize);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") exit();
    };
    window.addEventListener("keydown", onKey);

    type Lock = { release: () => Promise<void> };
    let lock: Lock | null = null;
    let alive = true;
    const wake = async () => {
      const nav = navigator as Navigator & { wakeLock?: { request: (t: "screen") => Promise<Lock> } };
      if (!alive || !nav.wakeLock || document.visibilityState !== "visible") return;
      try {
        lock = await nav.wakeLock.request("screen");
        if (!alive) void lock.release().catch(() => undefined);
      } catch {
        lock = null; // нет права или батарея — экран погаснет по настройкам планшета
      }
    };
    void wake();
    const onVisible = () => {
      if (document.visibilityState === "visible") void wake();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      alive = false;
      mq?.removeEventListener?.("change", onMotion);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("visibilitychange", onVisible);
      void lock?.release().catch(() => undefined);
    };
  }, [exit]);

  // «режиссёр»: книга за книгой, пока страница открыта
  useEffect(() => {
    if (!motion || books.length === 0) return;
    const ctl = new Ctl();
    const reduced = motion === "reduced";
    const k = Math.min(1, Math.max(0.02, tempo));
    const ms = (n: number) => Math.max(60, Math.round(n * k));
    const log: string[] = [];
    const mark = (p: Phase) => {
      log.push(p);
      if (log.length > LOG_MAX) log.splice(0, log.length - LOG_MAX);
      const root = rootRef.current;
      if (root) {
        root.dataset.log = log.join(" ");
        root.dataset.phase = p;
      }
    };
    const order = shuffled(books.length);
    const chapterAt = new Map<number, number>();
    let pos = 0;
    let last: number | null = null;
    let cycle = 0;
    let pending = first ? books.findIndex((b) => b.id === first) : -1;

    const one = async () => {
      let idx: number;
      if (pending >= 0) {
        idx = pending;
        pending = -1;
      } else {
        const n = nextIndex(order, pos, last);
        idx = n.index;
        pos = n.pos;
      }
      last = idx;
      const book = books[idx]!;
      const ci = (chapterAt.get(idx) ?? 0) % book.chapters.length;
      chapterAt.set(idx, ci + 1);
      const list = spreads(book.chapters[ci]!);
      const perSpread = chapterMs(list.length) / list.length;
      cycle += 1;
      const at = (phase: Phase, spread = 0) => {
        mark(phase);
        setStage({ cycle, phase, book: idx, chapter: ci, spread });
      };

      // 1. полка
      const shelf = shelfRef.current;
      if (shelf) {
        shelf.style.transform = "";
        shelf.style.opacity = "";
      }
      at("shelf");
      await ctl.frame();
      await ctl.wait(ms(SHELF_MS));

      // 2. зум к книге и раскрытие обложки
      if (!reduced) {
        at("zoom");
        await ctl.frame();
        const cover = shelfRef.current?.querySelector<HTMLElement>(`[data-shelf-book="${CSS.escape(book.id)}"]`);
        const { w, h } = viewRef.current;
        const { pw, ph } = pageSize(w, h);
        let zoomed = "translate(0px, 0px) scale(1)";
        if (cover) {
          const r = cover.getBoundingClientRect();
          const s = ph / Math.max(1, r.height);
          const cx = (w - 2 * pw) / 2 + 1.5 * pw; // середина правой страницы разворота
          const tx = cx - s * (r.left + r.width / 2);
          const ty = h / 2 - s * (r.top + r.height / 2);
          zoomed = `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) scale(${s.toFixed(4)})`;
        }
        await ctl.animate(shelfRef.current, [{ transform: "translate(0px, 0px) scale(1)" }, { transform: zoomed }], { duration: ms(ZOOM_MS), easing: EASE });
        at("open");
        await ctl.frame();
        await Promise.all([
          ctl.animate(leafRef.current, [{ transform: "rotateY(0deg)" }, { transform: "rotateY(-180deg)" }], { duration: ms(OPEN_MS), easing: EASE }),
          ctl.animate(shelfRef.current, [{ opacity: 1 }, { opacity: 0 }], { duration: ms(OPEN_MS * 0.8), delay: ms(OPEN_MS * 0.2), easing: "ease-out" }),
        ]);
      } else {
        at("fade-in");
        await ctl.frame();
        await Promise.all([
          ctl.animate(bookRef.current, [{ opacity: 0 }, { opacity: 1 }], { duration: ms(FADE_MS), easing: "ease-in-out" }),
          ctl.animate(shelfRef.current, [{ opacity: 1 }, { opacity: 0 }], { duration: ms(FADE_MS), easing: "ease-in-out" }),
        ]);
      }

      // 3. развороты: 30–45 с на главу
      for (let i = 0; i < list.length; i++) {
        at("read", i);
        await ctl.wait(ms(perSpread));
        if (i === list.length - 1) break;
        if (!reduced) {
          at("flip", i);
          await ctl.frame();
          await ctl.animate(leafRef.current, [{ transform: "rotateY(0deg)" }, { transform: "rotateY(-180deg)" }], { duration: ms(FLIP_MS), easing: EASE });
        } else {
          at("fade", i);
          await ctl.animate(pagesRef.current, [{ opacity: 1 }, { opacity: 0 }], { duration: ms(FADE_MS / 2), easing: "ease-in" });
          setStage({ cycle, phase: "fade", book: idx, chapter: ci, spread: i + 1 });
          await ctl.frame();
          await ctl.animate(pagesRef.current, [{ opacity: 0 }, { opacity: 1 }], { duration: ms(FADE_MS / 2), easing: "ease-out" });
        }
      }

      // 4. назад к полке
      at("close", list.length - 1);
      await ctl.frame();
      const zoomedNow = shelfRef.current?.style.transform || "translate(0px, 0px) scale(1)";
      await Promise.all([
        ctl.animate(bookRef.current, [{ opacity: 1 }, { opacity: 0 }], { duration: ms(reduced ? FADE_MS : CLOSE_MS * 0.6), easing: "ease-in" }),
        reduced
          ? ctl.animate(shelfRef.current, [{ opacity: 0 }, { opacity: 1 }], { duration: ms(FADE_MS), easing: "ease-in-out" })
          : ctl.animate(shelfRef.current, [{ transform: zoomedNow, opacity: 0 }, { transform: "translate(0px, 0px) scale(1)", opacity: 1 }], { duration: ms(CLOSE_MS), easing: EASE }),
      ]);
    };

    (async () => {
      while (!ctl.dead) await one();
    })().catch((e: unknown) => {
      if (e !== STOP) console.warn(`[show2] показ остановлен: ${e instanceof Error ? e.message : "ошибка"}`);
    });
    return () => ctl.kill();
  }, [motion, books, tempo, first]);

  const cur = stage.book >= 0 ? books[stage.book] : undefined;
  const ch = cur?.chapters[stage.chapter];
  const list = useMemo(() => (ch ? spreads(ch) : []), [ch]);
  const { pw, ph } = pageSize(view.w, view.h);

  // полка: до двух рядов; книг больше — показываем окно вокруг выбранной
  const coverH = Math.min(view.h * 0.3, (view.w - 96) / 3 / 0.7);
  const coverW = coverH * 0.7;
  const perRow = Math.max(1, Math.floor((view.w - 64) / (coverW + coverW * 0.28)));
  const cap = perRow * 2;
  const start = books.length <= cap ? 0 : Math.max(0, Math.min(Math.max(0, stage.book) - Math.floor(cap / 2), books.length - cap));
  const visible = books.slice(start, start + cap).map((b, i) => ({ b, i: start + i }));
  const rows = [visible.slice(0, perRow), visible.slice(perRow)].filter((r) => r.length);

  const inBook = cur && ch && stage.phase !== "shelf" && stage.phase !== "zoom";
  const sp: Spread | undefined = list[Math.min(stage.spread, list.length - 1)];
  const nextSp: Spread | undefined = list[stage.spread + 1];
  const tone = (i: number) => TONES[i % TONES.length]!;

  return (
    <div
      ref={rootRef}
      data-show2
      data-motion={motion ?? ""}
      data-phase={stage.phase}
      data-book-id={cur?.id ?? ""}
      data-spread={stage.spread}
      data-spreads={list.length}
      onPointerDown={exit}
      className="fixed inset-0 touch-none overflow-hidden bg-paper-deep select-none"
      role="presentation"
    >
      {books.length === 0 ? (
        <div className="flex h-full flex-col items-center justify-center gap-6 px-6 text-center">
          <p className="font-serif text-4xl">В показе пока нет книг</p>
          <p className="text-elder text-ink-soft">Они появятся, когда семья отметит «в архив АКНЦ» и главы соберутся.</p>
        </div>
      ) : (
        <>
          <div ref={shelfRef} data-shelf className="absolute inset-0 flex origin-top-left flex-col justify-center gap-[4dvh] bg-paper-deep px-8 pb-[6dvh]">
            <header className="text-center">
              <p className="font-serif text-4xl text-ink">Книги семей</p>
              <p className="text-elder text-ink-soft">
                Архив АКНЦ · <span lang="ko">고려인 가족 이야기</span>
              </p>
            </header>
            {rows.map((row, r) => (
              <div key={r} className="flex flex-col items-center">
                <div className="flex items-end justify-center" style={{ gap: coverW * 0.28 }}>
                  {row.map(({ b, i }) => (
                    <div key={b.id} data-shelf-book={b.id} data-kind={b.kind} style={{ width: coverW, height: coverH }}>
                      <Cover book={b} tone={tone(i)} />
                    </div>
                  ))}
                </div>
                <div aria-hidden className="h-4 w-full max-w-6xl rounded-sm bg-gold/50 shadow-lg" />
              </div>
            ))}
          </div>

          {inBook && sp && (
            <div ref={bookRef} key={stage.cycle} data-book className={`absolute inset-0 flex items-center justify-center ${motion === "reduced" && stage.phase === "fade-in" ? "opacity-0" : ""}`}>
              <div ref={pagesRef} className="relative" style={{ width: 2 * pw, height: ph, perspective: 2400 }}>
                {/* левая — под обложкой не видна, пока та не легла */}
                <PageView page={sp.left} ch={ch} book={cur} side="left" style={{ width: pw, opacity: stage.phase === "open" ? 0 : 1 }} />
                <PageView page={stage.phase === "flip" && nextSp ? nextSp.right : sp.right} ch={ch} book={cur} side="right" style={{ left: pw, width: pw }} />
                {(stage.phase === "open" || (stage.phase === "flip" && nextSp)) && (
                  <div
                    ref={leafRef}
                    data-leaf={stage.phase}
                    className="absolute top-0"
                    style={{ left: pw, width: pw, height: ph, transformOrigin: "left center", transformStyle: "preserve-3d", WebkitTransformStyle: "preserve-3d", transform: "rotateY(0deg)" } as CSSProperties}
                  >
                    <div className="absolute inset-0" style={{ backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" }}>
                      {stage.phase === "open" ? <Cover book={cur} tone={tone(stage.book)} /> : <PageView page={sp.right} ch={ch} book={cur} side="right" style={{ left: 0, width: pw }} />}
                    </div>
                    <div className="absolute inset-0" style={{ backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden", transform: "rotateY(180deg)" }}>
                      <PageView page={stage.phase === "open" ? sp.left : (nextSp?.left ?? blank)} ch={ch} book={cur} side="left" style={{ left: 0, width: pw }} />
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          <p className="pointer-events-none absolute inset-x-0 bottom-3 text-center text-base text-muted">
            Коснитесь экрана, чтобы выйти · <span lang="ko">화면을 누르면 나갑니다</span>
          </p>
        </>
      )}
      <button type="button" onClick={exit} className="absolute top-3 right-3 min-h-12 min-w-12 rounded-full bg-paper/80 px-4 text-ink-soft">
        ✕ Выйти
      </button>
    </div>
  );
}
