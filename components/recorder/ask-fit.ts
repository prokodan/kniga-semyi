"use client";
// А3 (#1876): вопрос и «Прослушать вопрос» на экране записи видны целиком. Нижняя панель записи закреплена (З1, #2) и на
// низком экране закрывала конец длинного вопроса; в киоске «Озвучить» уходила за край. Здесь — подгонка по месту:
//   • плотнее: уже отступы, круг 96 px вместо 112, «Готово» и «Пауза» рядом (кнопки не ниже прежнего);
//   • вопрос меньшим кеглем (запись — 30 px, киоск — 30 / 28 px), если и так не хватило;
//   • панель перестаёт быть закреплённой и просто идёт за вопросом: главная кнопка на экране, второстепенные — ниже;
//   • не хватило и этого (телефон лёжа, очень крупный шрифт) — экран сам прокручен к вопросу.
// Что бы ни случилось, закреплённая панель остаётся только там, где она вопрос не закрывает. Сами правила вида —
// ask-fit.module.css по атрибутам data-ask-* на <main>. Телефон и планшет лёжа — две колонки: слева вопрос, справа запись.
import { useCallback, useEffect, useLayoutEffect, useRef, type RefObject } from "react";
import css from "./ask-fit.module.css";

export const ASK_FIT = css;

/** Место блоков на экране при данной плотности: координаты от верха страницы, панель — в обычном потоке. */
export interface AskBox {
  /** верх и низ вопроса вместе с «Прослушать вопрос» */
  top: number;
  bottom: number;
  /** верх самого вопроса: над ним ещё тема и связка — на самом тесном экране ими можно пожертвовать */
  headTop: number;
  /** низ главного действия: «Начать запись» / «Готово» и «Пауза» / «Отправить» */
  mainBottom: number;
  /** низ всей панели и её высота */
  dockBottom: number;
  dockHeight: number;
}

export interface AskFit {
  /** 0 — как в макете, 1 — плотнее, 2 — ещё и вопрос меньшим кеглем */
  level: 0 | 1 | 2;
  /** панель закреплена внизу экрана (только если вопрос над ней помещается целиком) */
  sticky: boolean;
  /** на сколько прокрутить экран, чтобы вопрос был виден (0 — не нужно) */
  scroll: number;
}

/** Зазор над вопросом, когда экран прокручен к нему. */
const PAD = 8;
/** На столько высота окна меняется от одних панелей браузера. */
const BARS = 140;

/**
 * Какая плотность подходит. boxes — замеры для уровней 0, 1, 2; h — высота окна.
 * live — идёт запись: «Пропустить» и «Вернуться позже» недоступны, поэтому крупный вопрос важнее, чем они на экране.
 */
export function chooseFit(boxes: readonly [AskBox, AskBox, AskBox], h: number, o: { live: boolean; dock: "sticky" | "flow"; columns: boolean; min?: 0 | 2 }): AskFit {
  const whole = (b: AskBox, off: number) => Math.max(b.bottom, b.dockBottom) - off <= h;
  // закреплённая панель стоит у нижнего края: вопрос над ней должен поместиться целиком
  const pinned = (b: AskBox) => o.dock === "sticky" && !o.columns && b.bottom + b.dockHeight <= h;
  const main = (b: AskBox, off: number) => Math.max(b.bottom, b.mainBottom) - off <= h;
  const order: readonly (readonly [0 | 1 | 2, "whole" | "main"])[] = o.live
    ? [[0, "whole"], [1, "whole"], [1, "main"], [2, "whole"], [2, "main"]]
    : [[0, "whole"], [1, "whole"], [2, "whole"], [1, "main"], [2, "main"]];
  const steps = order.filter(([level]) => level >= (o.min ?? 0));
  for (const scrolled of [false, true]) {
    for (const [level, need] of steps) {
      const b = boxes[level];
      const off = scrolled ? Math.max(0, b.top - PAD) : 0;
      if (need === "whole" && !scrolled && pinned(b)) return { level, sticky: true, scroll: 0 };
      if (need === "whole" ? whole(b, off) : main(b, off)) return { level, sticky: false, scroll: off };
    }
  }
  // и так не помещается: низ блока («Прослушать вопрос») к нижнему краю, но не выше первой строки вопроса
  const b = boxes[2];
  return { level: 2, sticky: false, scroll: b.bottom <= h ? 0 : Math.max(0, Math.min(b.headTop - PAD, Math.max(b.top - PAD, b.bottom - h + PAD))) };
}

/**
 * #2036: куда прокрутить экран, когда размеры блоков пришли позже (шрифт, перевод, полоска под микрофоном): null — не трогать.
 * placed — где экран оставили мы; человек с тех пор прокрутил сам — его место не меняем. to — сколько нужно по замеру (AskFit.scroll).
 */
export function lateScroll(o: { y: number; placed: number; to: number; seen: boolean }): number | null {
  if (Math.abs(o.y - o.placed) > 1) return null;
  return targetScroll(o);
}

/** Прокрутка к вопросу: замер велит — точно туда; не велит — только если вопрос за краем. null — экран уже на месте. */
export function targetScroll(o: { y: number; to: number; seen: boolean }): number | null {
  return (o.to > 0 ? Math.abs(o.y - o.to) > 1 : !o.seen) ? o.to : null;
}

/** Высота окна, когда панели Safari развёрнуты (100svh): прокрутка их сворачивает, и подгонка не должна от этого прыгать. */
function windowHeight(): number {
  const probe = document.createElement("div");
  probe.style.cssText = "position:fixed;top:0;height:100svh;width:0;visibility:hidden;pointer-events:none";
  document.body.append(probe);
  const svh = probe.offsetHeight;
  probe.remove();
  return svh > 0 ? Math.min(svh, window.innerHeight) : window.innerHeight;
}

const LEVELS = [0, 1, 2] as const;

function setLevel(root: HTMLElement, level: 0 | 1 | 2) {
  root.toggleAttribute("data-ask-tight", level >= 1);
  root.toggleAttribute("data-ask-small", level >= 2);
}

function lowest(els: Iterable<Element>): number {
  let y = 0;
  for (const el of els) {
    const r = el.getBoundingClientRect();
    if (r.height > 0) y = Math.max(y, r.bottom);
  }
  return y;
}

function measure(root: HTMLElement, question: HTMLElement, dock: "sticky" | "flow"): AskBox {
  const y = window.scrollY;
  const q = question.getBoundingClientRect();
  const docks = [...root.querySelectorAll<HTMLElement>('[data-ask="dock"], [data-ask="more"]')];
  // киоск в альбоме — ровно одна высота экрана: нижний отступ <main> тоже должен поместиться, иначе ряды наедут друг на друга
  const dockBottom = lowest(docks) + (dock === "flow" ? parseFloat(getComputedStyle(root).paddingBottom) || 0 : 0);
  const main = lowest(root.querySelectorAll("[data-rec-main]"));
  return {
    top: q.top + y,
    bottom: q.bottom + y,
    headTop: (question.querySelector("h1")?.getBoundingClientRect().top ?? q.top) + y,
    mainBottom: (main || dockBottom) + y,
    dockBottom: dockBottom + y,
    dockHeight: docks[0]?.getBoundingClientRect().height ?? 0,
  };
}

/**
 * Подгоняет экран записи под окно. Ссылку — на <main>; внутри: data-ask="question" (вопрос и «Прослушать»), data-ask="dock"
 * (запись), data-ask="more" (кнопки киоска под вопросом), data-rec-main — главное действие (его ставит Recorder).
 * ask — ключ вопроса, null — вопроса на экране нет; live — идёт запись.
 */
export function useAskFit(ask: string | null, live: boolean, dock: "sticky" | "flow" = "sticky"): RefObject<HTMLElement | null> {
  const rootRef = useRef<HTMLElement | null>(null);
  /** Где экран стоял после нашей последней прокрутки: стоит в другом месте — человек прокрутил сам */
  const placed = useRef(0);
  const last = useRef<{ ask: string | null; width: number; height: number; small: boolean; sig: string; scroll: number }>({ ask: null, width: 0, height: 0, small: false, sig: "", scroll: 0 });

  const fit = useCallback(() => {
    const root = rootRef.current;
    if (!root) return;
    const question = ask === null ? null : root.querySelector<HTMLElement>('[data-ask="question"]');
    if (!question) {
      setLevel(root, 0);
      root.removeAttribute("data-ask-flow");
      last.current.sig = "";
      return;
    }
    const sign = () => {
      const q = question.getBoundingClientRect();
      const d = root.querySelector('[data-ask="dock"]')?.getBoundingClientRect();
      return [window.innerWidth, window.innerHeight, live, q.top + window.scrollY, q.height, d?.height].join();
    };
    if (last.current.sig === `${ask}|${sign()}`) return;
    // тот же вопрос на том же экране: один раз уменьшили кегль — обратно не растим, иначе текст прыгает при «Начать запись»
    // (высота чуть меняется сама — панели Safari; повернули экран — считаем заново)
    const same = last.current.ask === ask && last.current.width === window.innerWidth && Math.abs(last.current.height - window.innerHeight) <= BARS;
    const min = same && last.current.small ? 2 : 0;

    const y = window.scrollY;
    const h = windowHeight();
    root.setAttribute("data-ask-flow", "");
    root.setAttribute("data-ask-measure", "");
    const boxes = LEVELS.map((level) => {
      setLevel(root, level);
      return measure(root, question, dock);
    }) as [AskBox, AskBox, AskBox];
    root.removeAttribute("data-ask-measure");
    const columns = getComputedStyle(root).getPropertyValue("--ask-columns").trim() === "2";
    const f = chooseFit(boxes, h, { live, dock, columns, min });
    setLevel(root, f.level);
    // киоск в альбоме держит экран на одну высоту, пока всё помещается; панель семьи закреплена, пока не закрывает вопрос
    const calm = dock === "sticky" ? f.sticky : f.scroll === 0 && Math.max(boxes[f.level].bottom, boxes[f.level].dockBottom) <= h;
    root.toggleAttribute("data-ask-flow", !calm);
    // замеры меняли высоту страницы — вернуть прокрутку, если браузер её подвинул
    if (window.scrollY !== y) window.scrollTo({ top: y, behavior: "instant" });
    last.current = { ask, width: window.innerWidth, height: window.innerHeight, small: f.level === 2, sig: `${ask}|${sign()}`, scroll: f.scroll };
  }, [ask, live, dock]);

  /** Вопрос за краем (новый вопрос, началась запись, повернули экран) — показать его целиком. late — только пришли новые размеры. */
  const reveal = useCallback((late = false) => {
    const q = rootRef.current?.querySelector('[data-ask="question"]')?.getBoundingClientRect();
    if (!q) return;
    const now = { y: window.scrollY, to: last.current.scroll, seen: q.top >= -1 && q.bottom <= window.innerHeight + 1 };
    const to = late ? lateScroll({ ...now, placed: placed.current }) : targetScroll(now);
    if (to !== null) window.scrollTo({ top: to, behavior: "instant" });
    if (!late || to !== null) placed.current = window.scrollY;
  }, []);

  // после каждой отрисовки экрана: сообщение, предложение или ошибка над вопросом тоже сдвигают его
  useLayoutEffect(() => {
    fit();
    if (ask !== null) reveal(true);
  });
  useLayoutEffect(() => {
    if (ask !== null) reveal();
  }, [ask, live, reveal]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || ask === null) return;
    let width = window.innerWidth;
    const onResize = () => {
      fit();
      reveal(window.innerWidth === width);
      width = window.innerWidth;
    };
    window.addEventListener("resize", onResize);
    // шрифт догрузился, у записи сменилось состояние, перевод вопроса пришёл позже
    const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(() => {
      fit();
      reveal(true);
    });
    for (const el of root.querySelectorAll('[data-ask="question"], [data-ask="dock"]')) ro?.observe(el);
    return () => {
      window.removeEventListener("resize", onResize);
      ro?.disconnect();
    };
  }, [ask, fit, reveal]);

  return rootRef;
}

/** Блок, который раскрыли у нижнего края («Запись не отправлена. Пропустить?»), — на экран целиком. */
export function intoView(el: HTMLElement | null) {
  el?.scrollIntoView({ block: "nearest" });
}
