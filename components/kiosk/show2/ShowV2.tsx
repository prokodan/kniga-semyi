"use client";
// К1 «Показ 2.0» (флаг kiosk_show_v2, #1145): витрина зала АКНЦ на планшете. Полка с обложками → книга снимается с полки
// и раскрывается → разворот RU | KR (RU | KZ) → листание (30–45 с на главу) → книга закрывается и встаёт на полку →
// следующая книга. Касание в любом месте — выход к архиву киоска.
//
// К2 (полировка): книга рисуется сразу в финальном размере и летит с полки FLIP-ом (scale меньше 1 → 1) — растр не
// растягивается, текст не «мылится» (раньше увеличивалась сама полка); will-change — только на время анимации; шрифты
// загружены до первого раскрытия. Обложки, страницы и полки — общие с архивом (components/kiosk/books). Кнопки «‹» «›»
// вне книги — ручное листание: автопоказ не прерывается, сдвигается только текущая позиция, таймер главы идёт дальше.
//
// Движение — только transform и opacity через Web Animations API, без библиотек. prefers-reduced-motion → без полёта и
// поворота страниц: полка и развороты сменяются затуханием. Часами без перезагрузки: один «режиссёр» на async-цикле;
// все таймеры, кадры и анимации — в Ctl и гасятся при выходе. Сеть не нужна: всё пришло с сервера одной страницей.
//
// Д4a (флаг design_v3): вид v3 — тёмный орех вокруг полки и книги, заголовок Cormorant, «‹» «›» и «✕ Выйти» ≥ 64 px
// (geometry SIZES_V3), подписи ≥ 22 px. Режиссёр, фазы, касание-выход и порядок — те же.
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { BookSpread, toneOf, type Leaf } from "@/components/kiosk/books/Book";
import { showPageSize, showShelf, SIZES, SIZES_V3 } from "@/components/kiosk/books/geometry";
import { Ctl, EASE, flipFrom, fontsReady, IDENTITY, STOP } from "@/components/kiosk/books/motion";
import { Shelves, toRows } from "@/components/kiosk/books/Shelves";
import { chapterMs, chapterUnits, nextIndex, shuffled } from "./pages";
import type { ShowBook } from "./types";
import { useCenterName } from "@/components/center/CenterName";
import { useT } from "@/lib/i18n/client";

type Phase = "shelf" | "zoom" | "open" | "fade-in" | "read" | "flip" | "fade" | "close";

interface Stage {
  cycle: number;
  phase: Phase;
  book: number;
  chapter: number;
  spread: number;
  leaf: Leaf;
}

const SHELF_MS = 3_000;
const ZOOM_MS = 1_500;
const OPEN_MS = 1_400;
const FLIP_MS = 1_000;
const CLOSE_MS = 1_300;
const FADE_MS = 700;
const LOG_MAX = 40;

/** Классы витрины: прежние и v3 (Д4a). Строки LEGACY — те же, что были. */
const LEGACY = {
  root: "fixed inset-0 touch-none overflow-hidden bg-paper-deep select-none",
  emptyTitle: "font-serif text-4xl",
  emptyText: "text-elder text-ink-soft",
  shelves: "absolute inset-0 flex flex-col justify-center gap-[4dvh] bg-paper-deep px-8 pb-[6dvh]",
  title: "font-serif text-4xl text-ink",
  sub: "text-elder text-ink-soft",
  ctrl: "absolute top-1/2 flex -translate-y-1/2 items-center justify-center rounded-full border border-line bg-paper/80 font-serif text-4xl leading-none text-ink-soft shadow-sm transition-opacity disabled:opacity-30",
  hint: "pointer-events-none absolute inset-x-0 bottom-3 text-center text-base text-muted",
  exit: "absolute top-3 right-3 min-h-12 min-w-12 rounded-full bg-paper/80 px-4 text-ink-soft",
};
const V3: typeof LEGACY = {
  root: "fixed inset-0 touch-none overflow-hidden bg-walnut-deep select-none",
  emptyTitle: "font-display text-5xl font-bold text-paper",
  emptyText: "text-elder text-on-dark",
  shelves: "absolute inset-0 flex flex-col justify-center gap-[4dvh] bg-walnut-deep px-8 pb-[6dvh]",
  title: "font-display text-5xl font-bold text-paper",
  sub: "text-elder text-on-dark",
  ctrl: "absolute top-1/2 flex -translate-y-1/2 items-center justify-center rounded-full border border-line-dark bg-walnut-soft/90 font-display text-5xl leading-none text-paper shadow-sm transition-opacity disabled:opacity-30",
  hint: "pointer-events-none absolute inset-x-0 bottom-3 text-center text-elder text-on-dark-muted",
  exit: "absolute top-3 right-3 inline-flex min-h-16 min-w-16 items-center justify-center rounded-full border-v3 border-on-dark-muted/60 bg-walnut-deep/80 px-6 text-elder font-semibold text-paper",
};

export function ShowV2({
  books,
  tempo = 1,
  first = null,
  exitHref,
  v3 = false,
  center,
}: {
  books: ShowBook[];
  tempo?: number;
  first?: string | null;
  exitHref: string;
  /** Д4a (флаг design_v3): вид v3 */
  v3?: boolean;
  /**
   * Ц4 (флаг centers_v1), «Показ» планшета центра: guard — перед каждой книгой сервер ещё раз отвечает, можно ли её показывать; exit — своя
   * кнопка выхода. Касание экрана и клавиши показ не закрывают: он идёт весь день.
   */
  center?: { guard: (id: string) => Promise<boolean>; exit: ReactNode };
}) {
  const { t } = useT();
  const guard = center?.guard;
  const org = useCenterName();
  const c = v3 ? V3 : LEGACY;
  const S = v3 ? SIZES_V3 : SIZES;
  const router = useRouter();
  const rootRef = useRef<HTMLDivElement>(null);
  const shelfRef = useRef<HTMLDivElement>(null);
  const bookRef = useRef<HTMLDivElement>(null);
  const pagesRef = useRef<HTMLDivElement>(null);
  const leafRef = useRef<HTMLDivElement>(null);
  const [motion, setMotion] = useState<"full" | "reduced" | null>(null);
  const [view, setView] = useState({ w: 1080, h: 810 });
  const [stage, setStage] = useState<Stage>({ cycle: 0, phase: "shelf", book: -1, chapter: 0, spread: 0, leaf: null });
  const exiting = useRef(false);
  /** ручное листание: направление, которого ждёт режиссёр; poke — разбудить его паузу */
  const manual = useRef<{ dir: number; poke: () => void }>({ dir: 0, poke: () => undefined });

  const stays = Boolean(center);
  const exit = useCallback(() => {
    if (exiting.current || stays) return;
    exiting.current = true;
    router.replace(exitHref);
  }, [router, exitHref, stays]);

  const turn = useCallback((dir: -1 | 1) => {
    manual.current.dir = dir;
    manual.current.poke();
  }, []);

  // экран, движение, клавиши, «не гасить экран»
  useEffect(() => {
    const onResize = () => setView({ w: window.innerWidth, h: window.innerHeight });
    onResize();
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const onMotion = () => setMotion(mq?.matches ? "reduced" : "full");
    onMotion();
    mq?.addEventListener?.("change", onMotion);
    window.addEventListener("resize", onResize);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") turn(1);
      else if (e.key === "ArrowLeft") turn(-1);
      else if (e.key === "Escape" || e.key === "Enter" || e.key === " ") exit();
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
  }, [exit, turn]);

  // «режиссёр»: книга за книгой, пока страница открыта
  useEffect(() => {
    if (!motion || books.length === 0) return;
    const ctl = new Ctl();
    manual.current = { dir: 0, poke: () => ctl.poke() };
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
    const coverOf = (id: string) => shelfRef.current?.querySelector<HTMLElement>(`[data-shelf-book="${CSS.escape(id)}"]`) ?? null;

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
      const units = chapterUnits(book.chapters[ci]!, ci);
      cycle += 1;
      let spread = 0;
      const at = (phase: Phase, leaf: Leaf = null, s = spread) => {
        mark(phase);
        setStage({ cycle, phase, book: idx, chapter: ci, spread: s, leaf });
      };

      // 1. полка
      const shelf = shelfRef.current;
      if (shelf) shelf.style.opacity = "";
      at("shelf");
      await ctl.frame();
      await ctl.wait(ms(SHELF_MS));
      if (guard && !(await guard(book.id))) return;

      // 2. книга снимается с полки (FLIP в финальном размере) и раскрывается
      if (!reduced) {
        at("zoom", { kind: "cover", angle: 0 });
        await ctl.frame();
        const cover = coverOf(book.id);
        const pages = pagesRef.current;
        if (pages && cover) {
          const box = pages.getBoundingClientRect();
          const from = flipFrom(cover.getBoundingClientRect(), box, box.width / 2, box.width / 2);
          pages.style.transform = from;
          cover.style.visibility = "hidden";
          if (bookRef.current) bookRef.current.style.opacity = "1";
          await Promise.all([
            ctl.animate(pages, [{ transform: from }, { transform: IDENTITY }], { duration: ms(ZOOM_MS), easing: EASE }),
            ctl.animate(shelfRef.current, [{ opacity: 1 }, { opacity: 0 }], { duration: ms(ZOOM_MS), easing: "ease-in" }),
          ]);
        } else if (bookRef.current) {
          bookRef.current.style.opacity = "1";
          await ctl.animate(shelfRef.current, [{ opacity: 1 }, { opacity: 0 }], { duration: ms(FADE_MS), easing: "ease-in" });
        }
        at("open", { kind: "cover", angle: 0 });
        await ctl.frame();
        await ctl.animate(leafRef.current, [{ transform: "rotateY(0deg)" }, { transform: "rotateY(-180deg)" }], { duration: ms(OPEN_MS), easing: EASE });
      } else {
        at("fade-in");
        await ctl.frame();
        await Promise.all([
          ctl.animate(bookRef.current, [{ opacity: 0 }, { opacity: 1 }], { duration: ms(FADE_MS), easing: "ease-in-out" }),
          ctl.animate(shelfRef.current, [{ opacity: 1 }, { opacity: 0 }], { duration: ms(FADE_MS), easing: "ease-in-out" }),
        ]);
      }

      // 3. развороты: 30–45 с на главу. Таймер главы идёт всегда; «‹» «›» только сдвигают позицию.
      const go = async (to: number) => {
        if (to < 0 || to >= units.length || to === spread) return;
        if (!reduced) {
          at("flip", { kind: "turn", to });
          await ctl.frame();
          const fwd = to > spread;
          await ctl.animate(leafRef.current, [{ transform: `rotateY(${fwd ? 0 : -180}deg)` }, { transform: `rotateY(${fwd ? -180 : 0}deg)` }], {
            duration: ms(FLIP_MS),
            easing: EASE,
          });
        } else {
          at("fade");
          await ctl.animate(pagesRef.current, [{ opacity: 1 }, { opacity: 0 }], { duration: ms(FADE_MS / 2), easing: "ease-in" });
          setStage({ cycle, phase: "fade", book: idx, chapter: ci, spread: to, leaf: null });
          await ctl.frame();
          await ctl.animate(pagesRef.current, [{ opacity: 0 }, { opacity: 1 }], { duration: ms(FADE_MS / 2), easing: "ease-out" });
        }
        spread = to;
        at("read");
      };
      manual.current.dir = 0;
      at("read");
      const per = ms(chapterMs(units.length)) / units.length;
      const end = performance.now() + per * units.length;
      let tick = performance.now() + per;
      for (;;) {
        if (manual.current.dir) {
          const dir = manual.current.dir;
          manual.current.dir = 0;
          await go(spread + dir);
          continue;
        }
        const now = performance.now();
        if (now >= end - 1) break;
        const poked = await ctl.nap(Math.min(tick, end) - now);
        if (poked) continue;
        if (performance.now() >= tick - 1) {
          tick += per;
          if (spread < units.length - 1 && performance.now() < end - 1) await go(spread + 1);
        }
      }
      manual.current.dir = 0;

      // 4. книга закрывается и встаёт на своё место на полке
      if (!reduced) {
        at("close", { kind: "cover", angle: -180 });
        await ctl.frame();
        await ctl.animate(leafRef.current, [{ transform: "rotateY(-180deg)" }, { transform: "rotateY(0deg)" }], { duration: ms(CLOSE_MS * 0.5), easing: EASE });
        const cover = coverOf(book.id);
        const pages = pagesRef.current;
        if (pages && cover) {
          const box = pages.getBoundingClientRect();
          const to = flipFrom(cover.getBoundingClientRect(), box, box.width / 2, box.width / 2);
          await Promise.all([
            ctl.animate(pages, [{ transform: IDENTITY }, { transform: to }], { duration: ms(CLOSE_MS), easing: EASE }),
            ctl.animate(shelfRef.current, [{ opacity: 0 }, { opacity: 1 }], { duration: ms(CLOSE_MS), easing: "ease-out" }),
          ]);
        } else {
          await ctl.animate(shelfRef.current, [{ opacity: 0 }, { opacity: 1 }], { duration: ms(FADE_MS), easing: "ease-out" });
        }
        if (cover) cover.style.visibility = "";
      } else {
        at("close");
        await ctl.frame();
        await Promise.all([
          ctl.animate(bookRef.current, [{ opacity: 1 }, { opacity: 0 }], { duration: ms(FADE_MS), easing: "ease-in" }),
          ctl.animate(shelfRef.current, [{ opacity: 0 }, { opacity: 1 }], { duration: ms(FADE_MS), easing: "ease-in-out" }),
        ]);
      }
    };

    (async () => {
      await fontsReady();
      while (!ctl.dead) await one();
    })().catch((e: unknown) => {
      if (e !== STOP) console.warn(`[show2] показ остановлен: ${e instanceof Error ? e.message : "ошибка"}`);
    });
    return () => {
      ctl.kill();
      manual.current = { dir: 0, poke: () => undefined };
    };
  }, [motion, books, tempo, first, guard]);

  const cur = stage.book >= 0 ? books[stage.book] : undefined;
  const ch = cur?.chapters[stage.chapter];
  const units = useMemo(() => (ch ? chapterUnits(ch, stage.chapter) : []), [ch, stage.chapter]);
  const { pw, ph } = showPageSize(view.w, view.h, S);

  // полка: до двух рядов; книг больше — показываем окно вокруг выбранной
  const shelf = showShelf(view.w, view.h);
  const cap = shelf.perRow * 2;
  const start = books.length <= cap ? 0 : Math.max(0, Math.min(Math.max(0, stage.book) - Math.floor(cap / 2), books.length - cap));
  const rows = toRows(books, shelf.perRow, start, cap);

  const inBook = cur && ch && stage.phase !== "shelf";
  const reading = stage.phase === "read" || stage.phase === "flip" || stage.phase === "fade";
  const spread = Math.min(stage.spread, Math.max(0, units.length - 1));
  const stop = (e: PointerEvent) => e.stopPropagation();
  const ctrl = c.ctrl;

  return (
    <div
      ref={rootRef}
      data-show2
      data-motion={motion ?? ""}
      data-phase={stage.phase}
      data-book-id={cur?.id ?? ""}
      data-spread={spread}
      data-spreads={units.length}
      onPointerDown={exit}
      className={c.root}
      role="presentation"
    >
      {books.length === 0 ? (
        <div className="flex h-full flex-col items-center justify-center gap-6 px-6 text-center">
          <p className={c.emptyTitle}>В показе пока нет книг</p>
          <p className={c.emptyText}>Они появятся, когда семья отметит «в архив {org.of}» и главы соберутся.</p>
        </div>
      ) : (
        <>
          <Shelves rows={rows} layout={shelf} shelfRef={shelfRef} className={c.shelves} v3={v3}>
            <header className="text-center">
              <p className={c.title}>{center ? t("ki.show.title") : "Книги семей"}</p>
              <p className={c.sub}>
                {center ? (
                  org.name
                ) : (
                  <>
                    Архив {org.of} · <span lang="ko">고려인 가족 이야기</span>
                  </>
                )}
              </p>
            </header>
          </Shelves>

          {inBook && (
            <div
              ref={bookRef}
              key={stage.cycle}
              data-book
              className={`absolute inset-0 flex items-center justify-center ${stage.phase === "zoom" || (motion === "reduced" && stage.phase === "fade-in") ? "opacity-0" : ""}`}
            >
              <BookSpread
                book={cur}
                tone={toneOf(stage.book)}
                units={units}
                index={spread}
                leaf={stage.leaf}
                single={false}
                pw={pw}
                ph={ph}
                hideLeft={stage.phase === "zoom" || stage.phase === "open" || (stage.phase === "close" && motion !== "reduced")}
                pagesRef={pagesRef}
                leafRef={leafRef}
              />
            </div>
          )}

          {inBook && reading && units.length > 1 && (
            <>
              <button
                type="button"
                aria-label={center ? t("ki.page.prev") : "Предыдущая страница"}
                data-ctrl="prev"
                disabled={spread <= 0}
                onPointerDown={stop}
                onClick={() => turn(-1)}
                className={`${ctrl} left-3`}
                style={{ width: S.ctrl, height: S.ctrl }}
              >
                ‹
              </button>
              <button
                type="button"
                aria-label={center ? t("ki.page.next") : "Следующая страница"}
                data-ctrl="next"
                disabled={spread >= units.length - 1}
                onPointerDown={stop}
                onClick={() => turn(1)}
                className={`${ctrl} right-3`}
                style={{ width: S.ctrl, height: S.ctrl }}
              >
                ›
              </button>
            </>
          )}

          {!center && (
          <p className={c.hint}>
            Коснитесь экрана, чтобы выйти · <span lang="ko">화면을 누르면 나갑니다</span>
          </p>
          )}
        </>
      )}
      {center ? (
        center.exit
      ) : (
        <button type="button" onClick={exit} className={c.exit}>
          ✕ Выйти
        </button>
      )}
    </div>
  );
}
