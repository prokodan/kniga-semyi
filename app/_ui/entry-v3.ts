// Д2d (флаг design_v3): классы экранов входа в продукт v3 — /start, /login, /account (docs/design/v3/README.md §1–§4, стиль
// макетов Home / Product): тёмный первый блок (орех) + светлые формы (бумага, лён), кнопки ≥ 48 px (основная — медь),
// текст на телефоне ≥ 17 px, опасные действия — отдельной рамкой цвета danger. Только токены app/globals.css.
// Цвета v3 есть только под data-design="v3" (корневой layout при флаге) — эти классы ставим только при design_v3.
// Без флага экраны берут прежние классы (они остались в своих файлах как были) — вид и разметка не меняются.
import { buttonCls } from "@/components/ui/v3/Button";
import { cardCls } from "@/components/ui/v3/Card";
import { eyebrowCls } from "@/components/ui/v3/Eyebrow";

/** Подсказка, мелкий текст: на телефоне не мельче 17 px (text-body-v3) */
const HINT = "text-body-v3 text-muted";

export const ENTRY_V3 = {
  // ── каркас: шапка (SiteHeaderV3, variant="family") → тёмный первый блок → светлая часть с формами
  page: "min-h-dvh bg-paper text-body-v3 text-walnut",
  hero: "bg-walnut-deep text-paper",
  heroInner: "mx-auto flex max-w-xl flex-col gap-4 px-5 pt-6 pb-10 sm:px-8 sm:pt-12 sm:pb-16",
  eyebrow: eyebrowCls("dark"),
  h1: "font-display text-display-2 font-bold text-paper",
  lead: "text-lead text-on-dark",
  heroHint: "text-body-v3 text-on-dark-muted",
  /** «← Мои книги» на тёмном */
  heroBack: "flex min-h-12 items-center self-start text-on-dark underline underline-offset-4",
  /** заметка в тёмном блоке (приглашение, вторая книга) */
  heroNote: "rounded-card-v3 border border-line-dark bg-walnut-soft px-4 py-3 text-on-dark",
  main: "mx-auto flex max-w-xl flex-col gap-6 px-5 py-8 sm:px-8 sm:py-12",

  // ── светлая часть
  h2: "font-display text-3xl font-bold text-walnut",
  h3: "font-display text-2xl font-bold text-walnut",
  card: cardCls("light", "md", "flex scroll-mt-4 flex-col gap-3"),
  /** блок формы на льне (поля — на бумаге внутри) */
  block: "flex flex-col gap-4 rounded-card-v3 border border-line bg-linen p-5 sm:p-6",
  /** вложенная плашка внутри карточки */
  inset: "rounded-card-v3 bg-linen p-4 text-walnut",
  note: "rounded-card-v3 border border-line bg-linen p-4 text-walnut",
  /** заметка-предупреждение (код на тестовом сайте, вторая книга) */
  noteGold: "rounded-card-v3 border border-gold bg-linen p-4 text-walnut",
  error: "rounded-card-v3 border border-danger/40 bg-paper p-4 text-danger",
  text: "text-walnut",
  soft: "text-ink-soft",
  hint: HINT,
  label: "flex flex-col gap-2 text-walnut",
  field:
    "min-h-12 w-full rounded-2xl border border-line bg-paper px-4 py-3 text-lg text-walnut placeholder:text-muted focus:border-copper focus:outline-none",
  /** выбор-плашка (радио / галочка) */
  option: "flex min-h-12 cursor-pointer items-center gap-3 rounded-2xl border border-line bg-paper px-4 py-3 text-lg text-walnut has-[:checked]:border-copper",
  mark: "size-5 shrink-0 accent-copper",
  primary: buttonCls("primary", "lg", "light", "w-full"),
  secondary: buttonCls("secondary", "md", "light", "w-full"),
  /** ссылка-текст, по которой можно попасть пальцем (≥ 48 px) */
  link: "inline-flex min-h-12 items-center px-2 py-3 text-ink-soft underline underline-offset-4",

  // ── опасные действия — отдельной рамкой danger и красным заголовком, кнопка — обводка danger
  dangerZone: "flex scroll-mt-4 flex-col gap-3 rounded-card-v3 border-v3 border-danger/60 bg-paper p-6",
  dangerTitle: "font-display text-2xl font-bold text-danger",
  danger:
    "press inline-flex min-h-12 w-full items-center justify-center rounded-button border-v3 border-danger bg-paper px-6 py-3 text-center font-semibold text-danger disabled:opacity-50",
} as const;

export type EntryV3Class = keyof typeof ENTRY_V3;
