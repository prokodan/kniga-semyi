// Д4a (флаг design_v3): классы кабинета АКНЦ v3 — docs/design/v3/README.md §1–§4: тёмная полоса с memoroots сверху,
// светлая страница (paper / linen), заголовки Cormorant (font-display), медные основные кнопки, карточки радиус 20.
// Телефон — карточками (таблиц в кабинете нет); на планшете кнопки и вкладки ≥ 64 px — правило Shell (#876).
// Только токены app/globals.css; цвета v3 есть только под data-design="v3" — классы ставим только при флаге.
import { buttonCls } from "@/components/ui/v3/Button";
import { cardCls } from "@/components/ui/v3/Card";
import { eyebrowCls } from "@/components/ui/v3/Eyebrow";

export const CV3 = {
  page: "min-h-dvh bg-paper text-walnut",
  /** тёмная полоса бренда */
  band: "bg-walnut-deep",
  bandInner: "mx-auto flex max-w-5xl flex-wrap items-center gap-x-4 gap-y-1 px-4 py-4 sm:px-6",
  main: "mx-auto flex max-w-5xl flex-col gap-5 px-4 py-6 sm:px-6",
  header: "flex flex-wrap items-center gap-4 border-b border-line pb-4",
  eyebrow: eyebrowCls("light"),
  h1: "font-display text-4xl leading-tight font-bold text-walnut sm:text-5xl",
  h2: "font-display text-2xl leading-tight font-bold text-walnut",
  card: cardCls("light", "md", "flex flex-col gap-3"),
  /** плитка счётчика — лён, чтобы читалась внутри карточки */
  tile: "flex flex-col gap-1 rounded-card-v3 border border-line bg-linen p-4",
  btn: buttonCls("primary", "md", "light"),
  ghost: buttonCls("secondary", "md", "light"),
  input: "min-h-12 w-full rounded-card-v3 border border-line bg-paper px-4 text-base text-walnut focus:border-copper focus:outline-none",
  tabs: "flex flex-wrap items-center gap-2",
  tab: "press flex min-h-12 items-center rounded-button border px-5 font-semibold",
  tabOn: "border-walnut bg-walnut text-paper",
  tabOff: "border-line bg-paper text-walnut hover:bg-linen",
  error: "rounded-card-v3 border border-danger/40 bg-paper px-4 py-3 text-danger",
  empty: "rounded-card-v3 bg-linen p-6 text-center text-ink-soft",
  note: "text-sm text-muted",
} as const;
