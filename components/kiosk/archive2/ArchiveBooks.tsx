"use client";
// К2 «Архив v2» (флаг kiosk_archive_v2): книги архива киоска на полках (прокрутка вверх/вниз) и читалка. Касание обложки —
// книга снимается с полки и раскрывается от её места (FLIP: книга сразу в финальном размере, масштаб < 1 → 1, без «скачка»
// и без растянутого растра), листание — свайпом с поворотом страницы (как iOS Books), касанием края страницы, стрелками
// клавиатуры и кнопками «‹» «›» вне книги. «Назад к полкам» — книга закрывается и встаёт на место; «О рассказчике» — короткая
// карточка только с тем, что и так есть в книге (имя, год и место рождения, сколько глав, языки).
// Книги — те же, что у «Показа 2.0» (loadShow2: демо по списку и книги центра с archive_consent; сторож show2Kind).
// Движение — transform/opacity (Web Animations API), prefers-reduced-motion — без поворота страниц, затуханием.
// Д4a (флаг design_v3): вид v3 — тёмный орех вокруг книги, кнопки ≥ 64 px (geometry SIZES_V3), подписи ≥ 22 px (на телефоне
// уже — 18 px, чтобы «Назад к полкам» и «О рассказчике» встали в строку), «О рассказчике» — светлой карточкой. aside — ширина
// панели «Расскажите свою историю» справа от полок (от 1024 px): полки считаются без неё. Логика и порядок кнопок те же.
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type PointerEvent as RPointerEvent } from "react";
import { BookSpread, SECOND_LANG, toneOf, type Leaf } from "@/components/kiosk/books/Book";
import { browseShelf, readerLayout, SIZES, SIZES_V3 } from "@/components/kiosk/books/geometry";
import { Ctl, EASE, EASE_OUT, flipFrom, fontsReady, IDENTITY, STOP } from "@/components/kiosk/books/motion";
import { Shelves, toRows } from "@/components/kiosk/books/Shelves";
import { bookUnits } from "@/components/kiosk/show2/pages";
import type { ShowBook } from "@/components/kiosk/show2/types";
import { useCenterName } from "@/components/center/CenterName";
import { useT } from "@/lib/i18n/client";
import { LOCALE_NAMES } from "@/lib/i18n/locales";
import type { Key, Vars } from "@/lib/i18n/translate";

const LIFT_MS = 650;
const OPEN_MS = 850;
const TURN_MS = 620;
const CLOSE_MS = 600;
const FADE_MS = 280;
const GAP = 12;

interface Open {
  book: number;
  index: number;
  leaf: Leaf;
  phase: "lift" | "opening" | "read" | "turn" | "closing";
}

interface Drag {
  pid: number;
  x0: number;
  y0: number;
  t0: number;
  dir: 0 | 1 | -1;
  blocked: boolean;
  p: number;
}

/** Классы читалки: прежние и v3 (Д4a). Строки LEGACY — те же, что были. */
const LEGACY = {
  btn: "press inline-flex min-h-12 items-center justify-center gap-2 rounded-button border border-line bg-paper px-4 text-base font-medium text-ink active:bg-paper-deep",
  chrome: "absolute inset-0 bg-paper-deep",
  name: "truncate font-serif text-lg text-ink max-sm:hidden",
  pos: "truncate text-sm text-muted",
  posBelow: "pointer-events-none absolute inset-x-0 text-center text-sm whitespace-nowrap text-muted",
  ctrl: "press absolute flex items-center justify-center rounded-full border border-line bg-paper font-serif text-4xl leading-none text-ink-soft shadow-sm disabled:opacity-30",
  shade: "absolute inset-0 z-10 flex items-center justify-center bg-ink/30 p-4",
  about: "flex w-full max-w-md flex-col gap-4 rounded-card border border-line bg-paper p-6 text-ink shadow-card",
  aboutLabel: "text-sm text-muted",
  aboutName: "font-serif text-3xl break-words",
  aboutKo: "font-serif text-xl text-ink-soft",
  dl: "grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-base",
  close: "press inline-flex min-h-12 items-center justify-center gap-2 rounded-button border border-line bg-paper px-4 text-base font-medium text-ink active:bg-paper-deep",
  empty: "rounded-card border border-line bg-paper-deep p-8 text-center text-ink-soft",
};
const V3: typeof LEGACY = {
  btn: "press inline-flex min-h-16 items-center justify-center gap-2 rounded-button border-v3 border-on-dark-muted/60 px-4 text-lg font-semibold text-paper active:bg-walnut-soft sm:px-6 sm:text-elder",
  chrome: "absolute inset-0 bg-walnut-deep",
  name: "truncate font-display text-2xl font-bold text-paper max-sm:hidden",
  pos: "truncate text-elder text-on-dark-muted",
  posBelow: "pointer-events-none absolute inset-x-0 text-center text-elder whitespace-nowrap text-on-dark-muted",
  ctrl: "press absolute flex items-center justify-center rounded-full border border-line-dark bg-walnut-soft font-display text-5xl leading-none text-paper shadow-sm disabled:opacity-30",
  shade: "absolute inset-0 z-10 flex items-center justify-center bg-walnut-deep/70 p-4",
  about: "flex w-full max-w-md flex-col gap-4 rounded-card-v3 border border-line bg-paper p-6 text-walnut shadow-card",
  aboutLabel: "text-elder text-muted",
  aboutName: "font-display text-4xl font-bold break-words",
  aboutKo: "font-display text-2xl text-ink-soft",
  dl: "grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-elder",
  close: "press inline-flex min-h-16 items-center justify-center gap-2 rounded-button border-v3 border-walnut px-8 text-elder font-semibold text-walnut active:bg-linen",
  empty: "rounded-card-v3 border border-line-dark p-8 text-center text-elder text-on-dark",
};

export function ArchiveBooks({
  books,
  tempo = 1,
  v3 = false,
  aside = 0,
  maxWidth = 0,
  center,
}: {
  books: ShowBook[];
  tempo?: number;
  /** Д4a (флаг design_v3): вид v3 */
  v3?: boolean;
  /** Д4a: ширина панели справа от полок вместе с промежутком (от 1024 px); 0 — панели нет */
  aside?: number;
  /** Д4a: наибольшая ширина страницы (max-w), чтобы полки не заходили под панель на широком экране */
  maxWidth?: number;
  /**
   * Ц4 (флаг centers_v1), «Чтение» планшета центра. gone — книги, которые больше нельзя показывать: их нет на полке, а открытая закрывается
   * сразу; closing — сменился номер: читателя нет, книга возвращается на полку; allowed — спросить сервер перед тем, как открыть.
   */
  center?: { gone: ReadonlySet<string>; closing: number; allowed: (id: string) => Promise<boolean>; onOpen: (open: boolean) => void };
}) {
  const { t } = useT();
  /** Слова: у архива — прежние русские, на планшете центра — на языке, который выбрал старейшина. */
  const say = (ru: string, key: Key, vars?: Vars) => (center ? t(key, vars) : ru);
  const org = useCenterName();
  const c = v3 ? V3 : LEGACY;
  const S = v3 ? SIZES_V3 : SIZES;
  const [view, setView] = useState<{ w: number; h: number } | null>(null);
  const [reduced, setReduced] = useState(false);
  const [open, setOpen] = useState<Open | null>(null);
  const [about, setAbout] = useState(false);
  const ctlRef = useRef<Ctl | null>(null);
  const busy = useRef(false);
  /** книга «снята с полки»: её место на полке пустое (по id — элемент обложки может смениться, если полки перестроились) */
  const [lifted, setLifted] = useState<string | null>(null);
  const chromeRef = useRef<HTMLDivElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const pagesRef = useRef<HTMLDivElement>(null);
  const leafRef = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);
  const openRef = useRef<Open | null>(null);
  const onOpen = center?.onOpen;
  const allowed = center?.allowed;
  /** Состояние читалки и его копия для обработчиков и анимаций (ref обновляется сразу, state — к следующему кадру). */
  const put = useCallback((o: Open | null) => {
    if (Boolean(openRef.current) !== Boolean(o)) onOpen?.(Boolean(o));
    openRef.current = o;
    setOpen(o);
  }, [onOpen]);

  const k = Math.min(1, Math.max(0.02, tempo));
  const ms = useCallback((n: number) => Math.max(40, Math.round(n * k)), [k]);

  useEffect(() => {
    const ctl = new Ctl();
    ctlRef.current = ctl;
    const onResize = () => setView({ w: window.innerWidth, h: window.innerHeight });
    onResize();
    // Safari на iPhone после поворота может оставить «съехавшие» области нажатия у фиксированных слоёв (читалка) — кнопки
    // не откликаются, пока страница не прокрутится. Пересчитываем прокрутку на месте после поворота.
    const onRotate = () => {
      onResize();
      window.setTimeout(() => window.scrollTo(window.scrollX, window.scrollY), 350);
    };
    window.addEventListener("orientationchange", onRotate);
    screen.orientation?.addEventListener?.("change", onRotate);
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const onMotion = () => setReduced(Boolean(mq?.matches));
    onMotion();
    mq?.addEventListener?.("change", onMotion);
    window.addEventListener("resize", onResize);
    void fontsReady();
    return () => {
      ctl.kill();
      mq?.removeEventListener?.("change", onMotion);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("orientationchange", onRotate);
      screen.orientation?.removeEventListener?.("change", onRotate);
    };
  }, []);

  const layout = useMemo(() => (view ? readerLayout(view.w, view.h, S) : null), [view, S]);
  const single = layout?.single ?? false;
  const cur = open ? books[open.book] : undefined;
  const units = useMemo(() => (cur ? bookUnits(cur.chapters, single) : []), [cur, single]);
  const unitsRef = useRef(units);
  useLayoutEffect(() => {
    unitsRef.current = units;
  }, [units]);

  // Поворот экрана: телефон в портрете листает по странице, в альбоме — разворотами (шагов вдвое меньше). Без пересчёта
  // позиция «уезжала» за конец книги и «‹» «›» молча не работали. Держим номер страницы и находим её в новой раскладке.
  const pageRef = useRef<{ single: boolean; num: number } | null>(null);
  useLayoutEffect(() => {
    const o = openRef.current;
    if (!o || !units.length) {
      pageRef.current = null;
      return;
    }
    const prev = pageRef.current;
    if (prev && prev.single !== single) {
      let i = units.findIndex((u) => u.l.num === prev.num || u.r?.num === prev.num);
      if (i < 0) i = Math.max(0, units.findLastIndex((u) => u.l.num <= prev.num));
      // поворот посреди листания — анимация брошена (лист под новой раскладкой не совпадёт): сразу на нужную страницу
      const fresh: Open = { ...o, index: Math.min(i, units.length - 1), leaf: o.phase === "turn" ? null : o.leaf, phase: o.phase === "turn" ? "read" : o.phase };
      if (o.phase === "turn") {
        drag.current = null;
        busy.current = false;
      }
      put(fresh);
      pageRef.current = { single, num: units[fresh.index]?.l.num ?? 1 };
      return;
    }
    const at = units[Math.min(o.index, units.length - 1)];
    pageRef.current = { single, num: at?.l.num ?? 1 };
  }, [single, units, open?.index, put]);

  /** Обложка этой книги на полке — заново из документа: после поворота полки перестраиваются и элемент другой. */
  const coverOf = (id: string) => document.querySelector<HTMLElement>(`[data-shelf-book="${CSS.escape(id)}"]`);

  /** Ошибка анимации не должна оставить читалку «занятой» навсегда. */
  const run = useCallback(async (fn: (ctl: Ctl) => Promise<void>) => {
    const ctl = ctlRef.current;
    if (!ctl || busy.current) return;
    busy.current = true;
    try {
      await fn(ctl);
    } catch (e) {
      if (e !== STOP) console.warn(`[archive2] ${e instanceof Error ? e.message : "ошибка анимации"}`);
    } finally {
      busy.current = false;
    }
  }, []);

  const openBook = useCallback(
    (i: number, el: HTMLElement) =>
      run(async (ctl) => {
        await fontsReady(800);
        const id = books[i]?.id ?? null;
        if (allowed && !(id && (await allowed(id)))) return;
        const from = el.getBoundingClientRect();
        setAbout(false);
        if (reduced) {
          // Т14: «read» — только когда читалка свободна. Раньше фаза была «read» уже во время затухания (busy), и нажатие «›»
          // в эти 80–280 мс молча терялось — и у человека, и в e2e (плавающий reduced motion на iPad).
          put({ book: i, index: 0, leaf: null, phase: "opening" });
          await ctl.frame();
          await Promise.all([
            ctl.animate(chromeRef.current, [{ opacity: 0 }, { opacity: 1 }], { duration: ms(FADE_MS), easing: "ease-out" }),
            ctl.animate(wrapRef.current, [{ opacity: 0 }, { opacity: 1 }], { duration: ms(FADE_MS), easing: "ease-out" }),
          ]);
          const now = openRef.current;
          if (now?.phase === "opening") put({ ...now, phase: "read" });
          return;
        }
        put({ book: i, index: 0, leaf: { kind: "cover", angle: 0 }, phase: "lift" });
        await ctl.frame();
        const pages = pagesRef.current;
        const sgl = readerLayout(window.innerWidth, window.innerHeight).single;
        if (pages) {
          const box = pages.getBoundingClientRect();
          const coverX = sgl ? 0 : box.width / 2;
          const start = flipFrom(from, box, coverX, sgl ? box.width : box.width / 2);
          pages.style.transform = start;
          setLifted(id);
          if (wrapRef.current) wrapRef.current.style.opacity = "1";
          await Promise.all([
            ctl.animate(pages, [{ transform: start }, { transform: IDENTITY }], { duration: ms(LIFT_MS), easing: EASE }),
            ctl.animate(chromeRef.current, [{ opacity: 0 }, { opacity: 1 }], { duration: ms(LIFT_MS), easing: "ease-out" }),
          ]);
        }
        put({ book: i, index: 0, leaf: { kind: "cover", angle: 0 }, phase: "opening" });
        await ctl.frame();
        await ctl.animate(
          leafRef.current,
          sgl
            ? [{ transform: "rotateY(0deg)", opacity: 1 }, { opacity: 1, offset: 0.6 }, { transform: "rotateY(-180deg)", opacity: 0 }]
            : [{ transform: "rotateY(0deg)" }, { transform: "rotateY(-180deg)" }],
          { duration: ms(OPEN_MS), easing: EASE },
        );
        put({ book: i, index: 0, leaf: null, phase: "read" });
      }),
    [run, reduced, ms, put, books, allowed],
  );

  const closeBook = useCallback(
    () =>
      run(async (ctl) => {
        const o = openRef.current;
        if (!o) return;
        setAbout(false);
        const id = books[o.book]?.id ?? "";
        // обложка могла уехать за экран (поворот, полки перестроились): страница под читалкой не видна — прокручиваем к ней
        coverOf(id)?.scrollIntoView({ block: "center", inline: "nearest" });
        if (reduced) {
          put({ ...o, leaf: null, phase: "closing" });
          await Promise.all([
            ctl.animate(chromeRef.current, [{ opacity: 1 }, { opacity: 0 }], { duration: ms(FADE_MS), easing: "ease-in" }),
            ctl.animate(wrapRef.current, [{ opacity: 1 }, { opacity: 0 }], { duration: ms(FADE_MS), easing: "ease-in" }),
          ]);
          setLifted(null);
          put(null);
          return;
        }
        const sgl = readerLayout(window.innerWidth, window.innerHeight).single;
        put({ ...o, leaf: { kind: "cover", angle: -180 }, phase: "closing" });
        await ctl.frame();
        await ctl.animate(
          leafRef.current,
          sgl
            ? [{ transform: "rotateY(-180deg)", opacity: 0 }, { opacity: 1, offset: 0.4 }, { transform: "rotateY(0deg)", opacity: 1 }]
            : [{ transform: "rotateY(-180deg)" }, { transform: "rotateY(0deg)" }],
          { duration: ms(CLOSE_MS), easing: EASE },
        );
        const pages = pagesRef.current;
        const el = coverOf(id);
        if (pages && el) {
          const box = pages.getBoundingClientRect();
          const end = flipFrom(el.getBoundingClientRect(), box, sgl ? 0 : box.width / 2, sgl ? box.width : box.width / 2);
          await Promise.all([
            ctl.animate(pages, [{ transform: IDENTITY }, { transform: end }], { duration: ms(LIFT_MS), easing: EASE }),
            ctl.animate(chromeRef.current, [{ opacity: 1 }, { opacity: 0 }], { duration: ms(LIFT_MS), easing: "ease-in" }),
          ]);
        }
        setLifted(null);
        put(null);
      }),
    [run, reduced, ms, put, books],
  );

  const turn = useCallback(
    (dir: 1 | -1) =>
      run(async (ctl) => {
        const o = openRef.current;
        if (!o || o.phase !== "read") return;
        const from = Math.min(o.index, unitsRef.current.length - 1);
        const to = from + dir;
        if (to < 0 || to >= unitsRef.current.length) return;
        const base: Open = { ...o, index: from };
        if (reduced) {
          // Т14: на время затухания — фаза «turn» (кнопки выключены), «read» и новый номер — вместе, когда читалка свободна
          put({ ...base, leaf: null, phase: "turn" });
          await ctl.animate(pagesRef.current, [{ opacity: 1 }, { opacity: 0 }], { duration: ms(FADE_MS / 2), easing: "ease-in" });
          if (openRef.current?.phase !== "turn") return; // поворот экрана посреди листания уже поставил нужную страницу
          put({ ...base, index: to, leaf: null, phase: "turn" });
          await ctl.frame();
          await ctl.animate(pagesRef.current, [{ opacity: 0 }, { opacity: 1 }], { duration: ms(FADE_MS / 2), easing: "ease-out" });
          const now = openRef.current;
          if (now?.phase === "turn") put({ ...now, phase: "read" });
          return;
        }
        put({ ...base, leaf: { kind: "turn", to }, phase: "turn" });
        await ctl.frame();
        await ctl.animate(leafRef.current, [{ transform: `rotateY(${dir > 0 ? 0 : -180}deg)` }, { transform: `rotateY(${dir > 0 ? -180 : 0}deg)` }], {
          duration: ms(TURN_MS),
          easing: EASE,
        });
        put({ ...base, index: to, leaf: null, phase: "read" });
      }),
    [run, reduced, ms, put],
  );

  // Ц4: книгу убрали из показа — закрываем без анимации, что бы сейчас ни двигалось
  const gone = center?.gone;
  useEffect(() => {
    const id = openRef.current ? books[openRef.current.book]?.id : null;
    if (!id || !gone?.has(id)) return;
    ctlRef.current?.kill();
    ctlRef.current = new Ctl();
    busy.current = false;
    drag.current = null;
    setLifted(null);
    setAbout(false);
    put(null);
  }, [gone, books, put]);
  const closing = center?.closing ?? 0;
  useEffect(() => {
    if (closing > 0 && openRef.current) void closeBook();
  }, [closing, closeBook]);

  // клавиатура: ← → листают, Esc — закрыть карточку или книгу
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") void turn(1);
      else if (e.key === "ArrowLeft") void turn(-1);
      else if (e.key === "Escape") {
        if (about) setAbout(false);
        else void closeBook();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, about, turn, closeBook]);

  // свайп: лист поворачивается за пальцем; отпустили дальше трети (или быстрым движением) — страница перевернётся
  const onDown = (e: RPointerEvent<HTMLDivElement>) => {
    const o = openRef.current;
    if (!o || o.phase !== "read" || busy.current || about) return;
    drag.current = { pid: e.pointerId, x0: e.clientX, y0: e.clientY, t0: performance.now(), dir: 0, blocked: false, p: 0 };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const onMove = (e: RPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    const o = openRef.current;
    if (!d || d.pid !== e.pointerId || !o || !layout) return;
    const dx = e.clientX - d.x0;
    const dy = e.clientY - d.y0;
    if (!d.dir) {
      if (d.blocked || Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(dy)) return;
      const dir = dx < 0 ? 1 : -1;
      const to = o.index + dir;
      if (to < 0 || to >= unitsRef.current.length || reduced) {
        d.blocked = true;
        return;
      }
      d.dir = dir;
      busy.current = true;
      put({ ...o, leaf: { kind: "turn", to }, phase: "turn" });
      return;
    }
    const p = Math.min(1, Math.max(0, (-dx * d.dir) / (layout.pw * 1.1)));
    d.p = p;
    const leaf = leafRef.current;
    if (leaf) leaf.style.transform = `rotateY(${(d.dir > 0 ? -180 * p : -180 + 180 * p).toFixed(1)}deg)`;
  };
  const onUp = (e: RPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    drag.current = null;
    const o = openRef.current;
    if (!d || d.pid !== e.pointerId || !o) return;
    const dx = e.clientX - d.x0;
    const dt = Math.max(1, performance.now() - d.t0);
    if (!d.dir) {
      // касание края страницы — как в книге: правый край вперёд, левый назад; свайп в reduced motion — без поворота
      const box = pagesRef.current?.getBoundingClientRect();
      if (d.blocked && reduced && Math.abs(dx) > 40) void turn(dx < 0 ? 1 : -1);
      else if (box && Math.abs(dx) < 10 && dt < 500) {
        const x = (e.clientX - box.left) / Math.max(1, box.width);
        if (x > 0.66) void turn(1);
        else if (x < 0.34) void turn(-1);
      }
      return;
    }
    const ctl = ctlRef.current;
    const commit = e.type !== "pointercancel" && (d.p > 0.33 || (Math.abs(dx) / dt > 0.45 && d.p > 0.06));
    const to = o.leaf?.kind === "turn" ? o.leaf.to : o.index + d.dir;
    const fromDeg = d.dir > 0 ? -180 * d.p : -180 + 180 * d.p;
    const endDeg = commit ? (d.dir > 0 ? -180 : 0) : d.dir > 0 ? 0 : -180;
    const rest = Math.abs(endDeg - fromDeg) / 180;
    void (async () => {
      try {
        if (ctl) await ctl.animate(leafRef.current, [{ transform: `rotateY(${fromDeg}deg)` }, { transform: `rotateY(${endDeg}deg)` }], { duration: ms(120 + 420 * rest), easing: EASE_OUT });
        put({ ...o, index: commit ? to : o.index, leaf: null, phase: "read" });
      } catch {
        // экран закрыт
      } finally {
        busy.current = false;
      }
    })();
  };

  if (books.length === 0) {
    return (
      <p className={c.empty}>
        В архиве пока нет книг. Они появятся здесь, когда семья отметит «в архив {org.of}» и главы соберутся.
      </p>
    );
  }

  // Д4a: панель справа от полок (от 1024 px) — полки считаются по ширине страницы без панели
  const shelfW = view && aside > 0 && view.w >= 1024 ? Math.min(view.w, maxWidth || view.w) - aside : (view?.w ?? 0);
  const shelf = view ? browseShelf(shelfW, view.h) : null;
  const rows = shelf ? toRows(books, shelf.perRow, 0, books.length, gone) : [];

  // где книга и кнопки (без наложений: geometry.readerLayout)
  let geo: { left: number; top: number; width: number; prev: { left: number; top: number }; next: { left: number; top: number } } | null = null;
  if (view && layout) {
    const width = (layout.single ? 1 : 2) * layout.pw;
    const room = view.h - layout.bar;
    if (layout.ctrl === "sides") {
      const top = layout.bar + Math.max(0, (room - layout.ph) / 2);
      const left = (view.w - width) / 2;
      const cy = top + layout.ph / 2 - S.ctrl / 2;
      geo = { left, top, width, prev: { left: left - GAP * 2 - S.ctrl, top: cy }, next: { left: left + width + GAP * 2, top: cy } };
    } else {
      const total = layout.ph + GAP * 2 + S.ctrl + S.label;
      const top = layout.bar + Math.max(0, (room - total) / 2);
      const left = (view.w - width) / 2;
      const cy = top + layout.ph + GAP * 2;
      geo = { left, top, width, prev: { left: view.w / 2 - S.ctrl - GAP * 2, top: cy }, next: { left: view.w / 2 + GAP * 2, top: cy } };
    }
  }

  const second = cur?.lang2 ? SECOND_LANG[cur.lang2] : null;
  const at = open ? units[Math.min(open.index, units.length - 1)] : undefined;
  const pageLabel = at ? (at.r
      ? say(`Стр. ${at.l.num}–${at.r.num} из ${units.length * 2}`, "ki.page", { n: `${at.l.num}–${at.r.num}`, all: units.length * 2 })
      : say(`Стр. ${at.l.num} из ${units[units.length - 1]?.l.num ?? 1}`, "ki.page", { n: at.l.num, all: units[units.length - 1]?.l.num ?? 1 })) : "";
  const ctrlCls = c.ctrl;

  return (
    <>
      <div data-archive2 data-ready={view ? "1" : "0"} className={`transition-opacity duration-[180ms] ${view ? "opacity-100" : "opacity-0"}`}>
        {shelf && <Shelves rows={rows} layout={shelf} lifted={lifted} onOpen={(i, el) => void openBook(i, el)} className="flex flex-col gap-8 pb-8" v3={v3} openLabel={(name) => say(`Открыть книгу: ${name}`, "ki.read.open", { name })} />}
      </div>

      {open && cur && layout && geo && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={say(`Книга: ${cur.name}`, "ki.read.book", { name: cur.name })}
          data-reader
          data-phase={open.phase}
          data-index={open.index}
          data-units={units.length}
          data-single={layout.single ? "1" : "0"}
          className="fixed inset-0 z-50 overflow-hidden select-none"
        >
          <div ref={chromeRef} className={c.chrome} style={{ opacity: open.phase === "lift" ? 0 : undefined }}>
            <div className="absolute inset-x-0 top-0 flex items-center gap-3 px-3" style={{ height: layout.bar }}>
              <button type="button" onClick={() => void closeBook()} className={c.btn} data-reader-back>
                {say("‹ Назад к полкам", "ki.read.back")}
              </button>
              <div className="min-w-0 flex-1 text-center">
                <p className={c.name}>{cur.name}</p>
                {layout.ctrl === "sides" && (
                  <p className={c.pos} data-reader-pos>
                    {pageLabel}
                  </p>
                )}
              </div>
              <button type="button" onClick={() => setAbout((v) => !v)} className={c.btn} aria-expanded={about} data-reader-about>
                {say("О рассказчике", "ki.read.about")}
              </button>
            </div>
            {layout.ctrl === "below" && (
              <p className={c.posBelow} style={{ top: geo.prev.top + S.ctrl + 6 }}>
                <span data-reader-pos>{pageLabel}</span>
              </p>
            )}
            <button
              type="button"
              aria-label={say("Предыдущая страница", "ki.page.prev")}
              data-ctrl="prev"
              disabled={open.index <= 0 || open.phase !== "read"}
              onClick={() => void turn(-1)}
              className={ctrlCls}
              style={{ ...geo.prev, width: S.ctrl, height: S.ctrl }}
            >
              ‹
            </button>
            <button
              type="button"
              aria-label={say("Следующая страница", "ki.page.next")}
              data-ctrl="next"
              disabled={open.index >= units.length - 1 || open.phase !== "read"}
              onClick={() => void turn(1)}
              className={ctrlCls}
              style={{ ...geo.next, width: S.ctrl, height: S.ctrl }}
            >
              ›
            </button>
          </div>

          <div
            ref={wrapRef}
            data-reader-book
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
            className="absolute touch-none"
            style={{ left: geo.left, top: geo.top, width: geo.width, height: layout.ph, opacity: open.phase === "lift" || reduced ? 0 : undefined }}
          >
            <BookSpread
              book={cur}
              tone={toneOf(open.book)}
              units={units}
              index={open.index}
              leaf={open.leaf}
              single={layout.single}
              pw={layout.pw}
              ph={layout.ph}
              hideLeft={!reduced && (open.phase === "lift" || open.phase === "opening" || open.phase === "closing")}
              pagesRef={pagesRef}
              leafRef={leafRef}
            />
          </div>

          {about && (
            <div className={c.shade} onClick={() => setAbout(false)}>
              <section
                role="dialog"
                aria-label={say("О рассказчике", "ki.read.about")}
                data-about
                onClick={(e) => e.stopPropagation()}
                className={c.about}
              >
                <header>
                  <p className={c.aboutLabel}>{say("О рассказчике", "ki.read.about")}</p>
                  <h2 className={c.aboutName}>{cur.name}</h2>
                  {cur.nameKo && (
                    <p className={c.aboutKo} lang="ko">
                      {cur.nameKo}
                    </p>
                  )}
                </header>
                <dl className={c.dl}>
                  {cur.meta && (
                    <>
                      <dt className="text-muted">{say("Год и место", "ki.read.born")}</dt>
                      <dd>{cur.meta}</dd>
                    </>
                  )}
                  <dt className="text-muted">{say("Глав", "ki.read.chapters")}</dt>
                  <dd>{cur.chapters.length}</dd>
                  <dt className="text-muted">{say("Языки", "ki.read.langs")}</dt>
                  <dd>
                    {center ? <span lang="ru">{LOCALE_NAMES.ru.toLocaleLowerCase("ru")}</span> : "русский"}
                    {second && (
                      <>
                        {" · "}
                        <span lang={second.lang}>{second.name}</span>
                      </>
                    )}
                  </dd>
                  {(cur.kind === "demo" || cur.example) && (
                    <>
                      <dt className="text-muted">{say("Книга", "ki.read.kind")}</dt>
                      <dd>{say("пример", "ki.read.example")}</dd>
                    </>
                  )}
                </dl>
                <button type="button" onClick={() => setAbout(false)} className={`${c.close} self-end`}>
                  {say("Закрыть", "ki.close")}
                </button>
              </section>
            </div>
          )}
        </div>
      )}
    </>
  );
}
