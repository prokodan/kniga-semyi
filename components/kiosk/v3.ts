// Д4a (флаг design_v3): классы киоска АКНЦ v3 «Голос в доме» — docs/design/v3/README.md §1–§5, макет source/Kiosk.html.
// Тёмный орех (walnut-deep) на весь экран, заголовки Cormorant (font-display), memoroots на тёмном. Правило киоска:
// кнопки ≥ 64 px (min-h-16), текст ≥ 22 px (text-elder и крупнее; без text-base / text-sm / text-lg). Текст на тёмном —
// paper / on-dark / on-dark-muted (≥ 4,5:1), основная кнопка — медь с белым текстом. Цвет статуса — точкой рядом с текстом:
// jade, gold и danger на орехе как текст не читаются. Ошибка — светлой плашкой.
// Только токены app/globals.css; цвета v3 есть только под data-design="v3" — классы ставим только при флаге.
// Без флага киоск берёт прежние классы (components/kiosk/ui.ts) — разметка не меняется.
import { buttonCls } from "@/components/ui/v3/Button";
import { cardCls } from "@/components/ui/v3/Card";

export const KV3 = {
  // ── каркас
  /** обёртка layout: тёмный экран на всю высоту; isolate — чтобы свечение (-z-10) легло над фоном, но под содержимым */
  shell: "relative isolate min-h-dvh bg-walnut-deep text-elder text-on-dark",
  main: "mx-auto flex w-full max-w-6xl flex-col gap-6 px-5 py-6 sm:px-10 sm:py-8",
  /** архив полками: те же поля, что у прежнего (px-4 / sm:px-8) — от них считается ширина полок */
  mainWide: "mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 sm:px-8 sm:py-8",
  /** шапка страницы: заголовок строкой, под ним вкладки и действия (переносятся, порядок тот же) */
  header: "flex min-h-18 flex-wrap items-center gap-4 border-b border-line-dark pb-5",
  titleBox: "flex min-w-0 flex-1 basis-full flex-col gap-2",
  // ── текст
  h1: "font-display text-5xl leading-none font-bold text-paper sm:text-6xl",
  h1Sm: "font-display text-4xl leading-tight font-bold break-words text-paper sm:text-5xl",
  h2: "font-display text-3xl leading-tight font-bold break-words text-paper",
  /** надзаголовок: прописными, разрядка, медь светлая — 22 px (на киоске не мельче) */
  eyebrow: "text-elder font-semibold tracking-[0.12em] text-copper-light uppercase",
  lead: "text-elder text-on-dark",
  soft: "text-elder text-on-dark-muted",
  big: "text-kiosk text-paper",
  // ── кнопки ≥ 64 px
  primary: buttonCls("primary", "kiosk", "dark", "gap-3"),
  secondary: buttonCls("secondary", "kiosk", "dark", "gap-3"),
  quiet:
    "press inline-flex min-h-16 items-center justify-center gap-3 rounded-button px-4 text-center text-elder text-on-dark underline-offset-4 hover:underline active:bg-walnut-soft disabled:opacity-50",
  // ── формы
  field:
    "min-h-16 w-full rounded-card-v3 border border-line-dark bg-walnut-soft px-5 text-elder text-paper placeholder:text-on-dark-muted focus:border-copper-light focus:outline-none",
  label: "flex flex-col gap-2 text-elder text-on-dark",
  /** выбор одного из (пол рассказчика): выбранный — светлый, как активная вкладка */
  choice: "flex min-h-16 flex-1 cursor-pointer items-center justify-center rounded-button border px-4 text-elder",
  choiceOn: "border-paper bg-paper font-semibold text-walnut",
  choiceOff: "border-line-dark text-on-dark",
  // ── карточки
  card: cardCls("dark", "md", "flex flex-col gap-4"),
  outline: cardCls("dark-outline", "md", "flex flex-col gap-4"),
  /** светлая карточка на тёмном: согласие, QR, «О рассказчике» — документ читается лучше светлым */
  paper: "rounded-card-v3 border border-line bg-paper p-5 text-walnut",
  empty: cardCls("dark-outline", "lg", "text-center text-elder text-on-dark"),
  error: "rounded-card-v3 border border-danger/40 bg-paper p-4 text-elder text-danger",
  // ── вкладки «Очередь дня · Архив»: как переключатель языка в макете — активная светлая
  tabs: "flex w-full gap-2 sm:w-auto",
  tab: "press inline-flex min-h-16 flex-1 items-center justify-center rounded-button border px-6 text-elder font-semibold whitespace-nowrap sm:flex-none",
  tabOn: "border-paper bg-paper text-walnut",
  tabOff: "border-line-dark text-on-dark active:bg-walnut-soft",
  // ── статус точкой: текст on-dark, цвет — у точки
  dot: "inline-block size-3 shrink-0 rounded-full",
} as const;

export type Tone = "ok" | "work" | "bad" | "off";

/** Цвет точки статуса (jade — «есть / готово», gold — «в работе / нет согласия», danger — ошибка). */
export const DOT: Readonly<Record<Tone, string>> = {
  ok: "bg-jade",
  work: "bg-gold",
  bad: "bg-danger",
  off: "bg-on-dark-muted",
};

/** Обёртка общих компонентов семьи v3 (прогресс интервью): их подписи 18 / 20 px → 22 px (селектор сильнее .text-lg). */
export const KV3_TEXT = "[&_.text-lg]:text-elder [&_.text-xl]:text-elder";

/** Обёртка вокруг общего Recorder v3 на киоске: кнопки ≥ 64 px, подписи 18 / 20 px → 22 px. */
export const KV3_RECORDER = `[&_button]:min-h-16 [&_button]:text-elder ${KV3_TEXT}`;

/** Обёртка вокруг ConsentCheck (светлая карточка): подписи 18 px → 22 px, галочка крупнее. */
export const KV3_CONSENT = "[&_.text-lg]:text-elder [&_p]:text-elder [&_input]:size-8";
