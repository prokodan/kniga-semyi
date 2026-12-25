// Д3b (флаг design_v3): классы экранов книги v3 — хаб, глава раздела, рассказ, экран книги (docs/design/v3/README.md §1–§4,
// макет Product — средний телефон). Светлая страница (бумага), карточки радиус 20 (paper + line, лён — для вставок), основная
// кнопка — медь, ≥ 48 px, номера глав — печатью (Cormorant, прописные цифры), второй язык книги — нефритом, текст главы —
// Cormorant ≥ 20 px. Только токены app/globals.css: цвета v3 есть только под data-design="v3" — классы ставим только при флаге.
// Чистый модуль (без server-only и React): его читают серверные страницы, клиентские компоненты и тест.
import { isLangCode, language } from "@/lib/i18n/languages";
import { buttonCls } from "@/components/ui/v3/Button";
import { cardCls } from "@/components/ui/v3/Card";
import { eyebrowCls } from "@/components/ui/v3/Eyebrow";

export const BOOK_V3 = {
  // ── каркас
  page: "min-h-dvh bg-paper text-walnut",
  main: "mx-auto flex w-full max-w-xl flex-col gap-6 px-5 py-8 sm:px-8 sm:py-12",
  /** рассказ /chapter/<id>: разворот RU | второй язык на планшете — шире */
  mainWide: "mx-auto flex w-full max-w-5xl flex-col gap-8 px-5 py-8 md:px-8 md:py-10",
  /** верхняя строка экрана: «← назад» и (в главе) переключатель языка */
  topbar: "flex min-h-14 flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-line pb-2",
  back: "flex min-h-12 items-center text-body-v3 text-ink-soft underline-offset-4 hover:underline",

  // ── текст
  eyebrow: eyebrowCls("light"),
  /** надзаголовок главы — печатью: «Глава 2 · Детство» */
  eyebrowSeal: "text-eyebrow font-semibold uppercase text-seal",
  h1: "font-display text-display-2 font-bold text-walnut",
  h2: "font-display text-3xl leading-tight font-bold text-walnut",
  h3: "font-display text-2xl leading-tight font-bold text-walnut",
  text: "text-body-v3 text-walnut",
  soft: "text-body-v3 text-ink-soft",
  hint: "text-body-v3 text-muted",
  /** второй язык книги рядом с русским (подпись раздела, имя) */
  second: "font-display text-xl text-jade",

  // ── карточки
  card: cardCls("light", "md", "flex flex-col gap-3"),
  /** вставка на льне: «Вы читатель…», «пока нет рассказов», «Слова нашей семьи» */
  inset: "rounded-card-v3 border border-line bg-linen p-5 text-body-v3 text-walnut",
  /** карточка-ссылка (подарок, вторая книга) */
  linkCard: "press flex min-h-14 items-center justify-between gap-3 rounded-card-v3 border bg-paper p-5 text-walnut active:bg-linen",
  /** тёмная карточка — обложка книги на /book */
  cover: "flex flex-col items-center gap-2 rounded-card-v3 bg-walnut-deep px-6 py-10 text-center text-paper wrap-anywhere",

  // ── кнопки
  primary: buttonCls("primary", "lg", "light", "w-full"),
  secondary: buttonCls("secondary", "md", "light", "w-full"),
  secondaryAuto: buttonCls("secondary", "md", "light", "self-start"),
  /** ссылка-текст, по которой можно попасть пальцем */
  link: "inline-flex min-h-12 items-center self-start text-body-v3 text-ink-soft underline underline-offset-4",

  // ── переключатель языка главы (макет: таблетка на льне, выбранный — орех)
  tabs: "flex max-w-full flex-wrap gap-1 rounded-button bg-linen p-1",
  tab: "press min-h-12 rounded-button px-4 text-base font-semibold",
  tabOn: "bg-walnut text-paper",
  tabOff: "text-ink-soft",

  // ── глава
  /** текст главы: Cormorant 500, 22 px (text-elder), строка 1.6 */
  body: "flex flex-col gap-4 font-display text-elder font-medium text-walnut",
  /** корейский — Noto Serif KR: Cormorant корейских знаков не знает (тот же размер, шире строка) */
  bodyKo: "flex flex-col gap-4 font-display text-elder font-medium leading-[1.9] text-walnut break-keep",
  caption: "mt-2 font-display text-2xl leading-snug font-bold text-walnut",
  quote: "border-l-4 border-seal py-1 pl-5 font-display text-2xl leading-snug font-semibold text-walnut italic",
  ladder: "flex flex-col gap-1 border-l-2 border-gold py-1 pl-4",
  /** слово семьи в тексте: подчёркнуто точками печатью, нажатие — пояснение */
  word: "cursor-pointer underline decoration-seal decoration-dotted decoration-2 underline-offset-4",
  wordNote: "rounded-card-v3 bg-linen px-4 py-3 font-sans text-body-v3 text-walnut",

  // ── плеер голоса внизу главы (макет: тёмная плашка, медная кнопка ▶)
  player:
    "press sticky bottom-3 z-10 flex min-h-16 items-center gap-4 rounded-card-v3 bg-walnut px-4 py-3 text-paper shadow-lg active:bg-walnut-deep",
  playerButton: "flex size-12 shrink-0 items-center justify-center rounded-full bg-copper text-lg text-on-copper",
  playerTitle: "font-semibold text-paper",
  playerNote: "text-base text-on-dark-muted",

  // ── оглавление хаба
  toc: "flex flex-col divide-y divide-line overflow-hidden rounded-card-v3 border border-line bg-paper",
  // Д5b: на телефоне — плотнее (gap-3, номер w-7, статус 17 px): иначе «Юность и учёба» рядом с «ещё не начато» переносилось
  tocRow: "flex min-h-16 scroll-mt-4 items-center gap-3 px-4 py-3 sm:gap-4",
  tocNumber: "w-7 shrink-0 text-right font-display text-3xl leading-none font-semibold text-seal sm:w-8",
  tocTitle: "text-lead text-walnut",
  tocTitleNone: "text-lead text-muted",
  tocSecond: "font-display text-lg text-jade",
  tocStatus: "shrink-0 font-display text-body-v3 whitespace-nowrap italic sm:text-lg",
  tile: "press flex min-h-24 scroll-mt-4 flex-col justify-between gap-2 rounded-card-v3 border bg-paper p-4 active:bg-linen",
} as const;

export type BookV3Class = keyof typeof BOOK_V3;

/**
 * Подпись языка в переключателе главы — из реестра языков (lib/i18n/languages.ts, название на самом языке): «Русский»,
 * «Қазақша», «한국어». Язык не из реестра — его код (такого в книге быть не должно, но экран не падает).
 */
export function bookLangLabel(code: string): string {
  return isLangCode(code) ? language(code).native : code;
}
