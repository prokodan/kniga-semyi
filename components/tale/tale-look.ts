// #1227 (чат Д4c, флаг design_v3): классы страниц сказки и «Истории для самых маленьких» — прежние (без флага, строки те же,
// что были) или v3 (docs/design/v3/README.md §1–§4: кнопки v3, карточки 20 px, заголовки Cormorant). Разметка и действия —
// одни на оба вида. Сама книжка — как была: картинки, сказочные шрифты текста (те же, что в PDF).
// Цвета v3 есть только под data-design="v3" — набор V3 берём только при флаге.
import { buttonCls } from "@/components/ui/v3/Button";
import { cardCls } from "@/components/ui/v3/Card";

const btn = "button flex items-center justify-center rounded-button px-6 py-4 text-elder font-semibold";
const primary = `${btn} bg-seal text-paper active:bg-seal-dark disabled:opacity-60`;
const secondary = "button flex items-center justify-center rounded-button border border-line px-5 py-3 text-ink disabled:opacity-60";

const LEGACY = {
  primary,
  buyLink: `${primary} min-h-12 gap-2`,
  secondary: `button flex min-h-12 items-center justify-center rounded-button border border-line px-5 py-3 text-ink disabled:opacity-60`,
  /** вторичная в самой книжке (листать, перерисовать) */
  pageButton: secondary,
  lang: (active: boolean) =>
    `button flex min-h-12 items-center justify-center rounded-button border border-line px-5 py-3 text-ink disabled:opacity-60 ${active ? "border-seal bg-paper text-seal" : ""}`,
  lockedCta:
    "button flex min-h-12 items-center justify-center rounded-button bg-seal px-6 py-4 text-elder font-semibold text-paper active:bg-seal-dark",
  confirmYes:
    "button flex min-h-12 flex-1 items-center justify-center rounded-button bg-seal px-5 py-3 font-semibold text-paper active:bg-seal-dark disabled:opacity-60",
  backMain: "button flex min-h-12 items-center justify-center rounded-button border border-line px-6 py-3 text-ink",
  backQuiet: "button flex min-h-12 items-center justify-center rounded-button px-6 py-3 text-ink-soft",
  state: "flex flex-col gap-4 rounded-card bg-paper-deep p-5 shadow-card",
  title: "font-serif text-2xl leading-snug",
  writingTitle: "font-serif text-2xl",
  adviceTitle: "font-serif text-xl leading-snug",
  bookTitle: "font-serif text-4xl leading-tight text-ink",
  advice: "flex flex-col gap-2 rounded-card border border-line bg-paper p-4",
  textLink: "text-seal underline underline-offset-4",
  muted: "text-muted",
  note: "text-sm text-muted",
  check: "h-5 w-5 accent-seal",
  chip: "flex min-h-12 items-center gap-3 rounded-button border border-line bg-paper px-4 text-elder",
  input: "min-h-12 rounded-button border border-line bg-paper px-5 text-elder text-ink",
  langs: "flex flex-col gap-3 rounded-card bg-paper-deep p-4",
  drawing: "flex flex-col gap-2 rounded-card bg-paper-deep p-4",
  frame: "flex flex-col gap-3 rounded-card border border-line p-4",
  final: "rounded-card bg-paper-deep p-4 text-ink-soft",
  changed: "rounded-card bg-paper-deep p-4 text-ink",
  alert: "flex flex-col gap-3 rounded-card border border-danger/40 bg-paper p-4",
  writingBar: "h-full w-1/3 motion-safe:animate-pulse rounded-button bg-seal",
  book: "flex snap-x snap-mandatory overflow-x-auto rounded-card bg-paper shadow-card [scrollbar-width:none]",
  dot: (active: boolean) => `h-2.5 w-2.5 rounded-button ${active ? "bg-seal" : "bg-line"}`,
};

export type TaleLook = typeof LEGACY;

const v3Primary = buttonCls("primary", "lg", "light");
const v3Secondary = buttonCls("secondary", "md", "light");
const v3Plate = "rounded-card-v3 bg-linen p-5 text-ink-soft";

const V3: TaleLook = {
  primary: v3Primary,
  buyLink: v3Primary,
  secondary: v3Secondary,
  pageButton: v3Secondary,
  lang: (active) => buttonCls(active ? "primary" : "secondary", "md", "light"),
  lockedCta: v3Primary,
  confirmYes: buttonCls("primary", "md", "light", "flex-1"),
  backMain: v3Secondary,
  backQuiet: "press flex min-h-12 items-center justify-center rounded-button px-4 text-ink-soft underline underline-offset-4",
  state: cardCls("light", "md", "flex flex-col gap-4"),
  title: "font-display text-3xl leading-tight font-bold text-walnut",
  writingTitle: "font-display text-3xl font-bold text-walnut",
  adviceTitle: "font-display text-2xl leading-snug font-bold text-walnut",
  bookTitle: "font-display text-4xl leading-tight font-bold text-walnut",
  advice: cardCls("light", "sm", "flex flex-col gap-2"),
  textLink: "flex min-h-12 items-center text-ink-soft underline underline-offset-4",
  muted: "text-ink-soft",
  note: "text-base text-ink-soft",
  check: "h-6 w-6 shrink-0 accent-copper",
  chip: "flex min-h-12 items-center gap-3 rounded-button border border-line bg-paper px-4 text-lg text-walnut",
  input: "min-h-14 rounded-button border border-line bg-paper px-5 text-lg text-walnut",
  langs: "flex flex-col gap-3 rounded-card-v3 bg-linen p-5",
  drawing: `flex flex-col gap-2 ${v3Plate}`,
  frame: cardCls("light", "md", "flex flex-col gap-3"),
  final: v3Plate,
  changed: "rounded-card-v3 bg-linen p-5 text-walnut",
  alert: "flex flex-col gap-3 rounded-card-v3 border border-danger/40 bg-paper p-5",
  writingBar: "h-full w-1/3 rounded-button bg-copper motion-safe:animate-pulse",
  book: "flex snap-x snap-mandatory overflow-x-auto rounded-card-v3 border border-line bg-paper [scrollbar-width:none]",
  dot: (active) => `h-2.5 w-2.5 rounded-button ${active ? "bg-copper" : "bg-line"}`,
};

export const taleLook = (v3?: boolean): TaleLook => (v3 ? V3 : LEGACY);
