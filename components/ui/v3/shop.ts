// Д3c (флаг design_v3): классы экранов покупок (/checkout, /extras) в стиле /pricing v3 — карточки 20 px, названия и цены
// Cormorant, основная кнопка — медь. Только токены app/globals.css. Без флага экраны берут прежние классы из своих файлов.
import { buttonCls } from "./Button";
import { cardCls } from "./Card";

export const SHOP_V3 = {
  h2: "font-display text-3xl font-bold text-walnut",
  h3: "font-display text-2xl font-bold text-walnut",
  price: "font-display font-semibold whitespace-nowrap",
  card: cardCls("light", "md", "flex flex-col gap-3"),
  cardOwned: "flex flex-col gap-3 rounded-card-v3 border border-jade/40 bg-paper p-6 text-walnut",
  note: "rounded-card-v3 bg-linen px-5 py-4 text-ink-soft",
  grid: "grid gap-4 sm:grid-cols-2",
  primary: buttonCls("primary", "lg", "light", "w-full"),
  secondary: buttonCls("secondary", "md", "light", "w-full"),
  secondaryInline: buttonCls("secondary", "md", "light"),
  input: "min-h-12 min-w-0 flex-1 rounded-button border border-line bg-paper px-4 text-walnut",
  back: "text-center text-ink-soft underline underline-offset-4",
  /** карточка выбора тарифа: выбранная — тёмная, как «Стандарт» на /pricing */
  choice: (active: boolean) =>
    `press flex min-h-14 cursor-pointer rounded-card-v3 border ${active ? "border-walnut bg-walnut text-paper" : "border-line bg-paper text-walnut"}`,
  choiceSoft: (active: boolean) => (active ? "text-on-dark" : "text-ink-soft"),
  radio: (active: boolean) => `size-6 shrink-0 ${active ? "accent-copper-light" : "accent-copper"}`,
} as const;
