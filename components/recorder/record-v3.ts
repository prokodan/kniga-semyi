// Д3a (флаг design_v3): классы экрана записи v3 «Голос в доме» — docs/design/v3/README.md §1–§5, макет source/Product.html
// (левый телефон). Тёмный экран (walnut-deep), крупный вопрос Cormorant 700, большая круглая медная кнопка записи внизу —
// в зоне большого пальца. Для пожилых: текст ≥ 18 px (text-lg и крупнее, без text-xs / text-sm), кнопки ≥ 56 px (min-h-14),
// текст на тёмном — paper / on-dark / on-dark-muted (контраст ≥ 4,5:1), основная кнопка — медь с белым текстом (5,6:1).
// Только токены app/globals.css; цвета v3 есть только под data-design="v3" — классы ставим только при флаге.
// Без флага запись берёт прежние классы (они остались в своих файлах как были) — разметка не меняется.
import { buttonCls } from "@/components/ui/v3/Button";
import { cardCls } from "@/components/ui/v3/Card";

/** Текст для пожилых — 18 px */
const TEXT = "text-lg leading-relaxed";

export const REC_V3 = {
  // ── каркас: шапка семьи (SiteHeaderV3) → <main> на всю высоту экрана (dvh), низ — с отступом под полосу «Домой» iPhone
  page: "flex min-h-dvh flex-col bg-walnut-deep text-lg text-on-dark",
  main: "mx-auto flex w-full max-w-xl flex-1 flex-col gap-5 px-5 pt-2 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-8 sm:pt-6",
  /** «← К книге» и прогресс */
  top: "flex flex-col gap-3",
  back: "press -ml-2 inline-flex min-h-14 items-center self-start rounded-button px-2 text-lg text-on-dark underline-offset-4 hover:underline active:bg-walnut-soft",
  /** вопрос: тема надзаголовком (как eyebrow v3, но 18 px), сам вопрос — Cormorant 700, 36 px на телефоне (≥ 34), 48 px шире */
  question: "flex flex-col gap-4",
  blockTitle: "text-lg font-semibold tracking-[0.12em] text-copper-light uppercase",
  h1: "font-display text-4xl leading-[1.12] font-bold text-paper sm:text-5xl",
  h2: "font-display text-3xl leading-tight font-bold text-paper",
  thanks: "font-display text-4xl leading-tight font-bold text-paper",
  text: `${TEXT} text-on-dark`,
  soft: `${TEXT} text-on-dark-muted`,
  bridge: `${TEXT} italic text-on-dark`,
  /** строка вопроса на втором языке (корейский / казахский) */
  line: `${TEXT} text-on-dark-muted`,
  // ── карточки на тёмном
  card: cardCls("dark", "md", "flex flex-col gap-4"),
  note: cardCls("dark-outline", "sm", `${TEXT} text-on-dark`),
  hint: cardCls("dark-outline", "sm", `flex flex-col gap-3 ${TEXT} text-on-dark`),
  info: cardCls("dark", "md", `${TEXT} text-on-dark`),
  /** «Спасибо! Рассказ сохранён.» */
  saved: `rounded-card-v3 border border-copper-light/60 bg-walnut-soft p-4 ${TEXT} text-paper`,
  /** З1 (#2): та же плашка — поверх экрана сверху (под вырезом iPhone), без сдвига вёрстки; исчезает сама через 2,5 с */
  toast: `pointer-events-none fixed inset-x-0 top-[max(0.75rem,env(safe-area-inset-top))] z-50 mx-auto w-[calc(100%-2.5rem)] max-w-xl rounded-card-v3 border border-copper-light/60 bg-walnut-soft p-4 shadow-card ${TEXT} text-paper`,
  /** ошибка — светлая плашка: цвет danger на орехе не читается */
  error: `rounded-card-v3 border border-danger/40 bg-paper p-4 ${TEXT} text-danger`,
  /** «Запись не отправлена. Пропустить вопрос и удалить её?» — рамка gold */
  confirm: `flex flex-col gap-4 rounded-card-v3 border border-gold bg-walnut-soft p-6 ${TEXT} text-paper`,
  /** предупреждение (мягкий предел, черновик) */
  warn: `rounded-card-v3 border border-gold bg-walnut-soft p-4 ${TEXT} text-paper`,
  // ── кнопки ≥ 56 px
  primary: buttonCls("primary", "lg", "dark", "w-full text-xl"),
  secondary: buttonCls("secondary", "lg", "dark", "w-full"),
  secondarySelf: buttonCls("secondary", "lg", "dark", "self-start"),
  /** тихая кнопка текстом (Пропустить, Вернуться позже, загрузить файл) */
  quiet:
    "press inline-flex min-h-14 items-center justify-center rounded-button px-4 text-center text-lg text-on-dark underline-offset-4 hover:underline active:bg-walnut-soft disabled:opacity-50",
  // ── низ экрана — запись (зона большого пальца)
  /** З1 (#2): низ с записью закреплён над нижней панелью Safari (safe-area) — круглая кнопка видна без прокрутки на 390×844 */
  bottom:
    "sticky bottom-0 z-10 -mx-5 mt-auto flex flex-col gap-4 bg-walnut-deep px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:-mx-8 sm:px-8",
  /** большая круглая кнопка: круг ≥ 96 px (112) + подпись под ним — подпись и есть имя кнопки */
  round:
    "group flex flex-col items-center gap-2 self-center rounded-card-v3 px-6 pt-2 pb-1 text-xl font-semibold text-paper focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-copper-light disabled:opacity-60",
  circleBox: "relative grid size-28 place-items-center",
  circle: "relative grid size-28 place-items-center rounded-full bg-copper shadow-card transition-transform group-active:scale-95 motion-reduce:transition-none",
  /** статус записи и время; время — Inter (как в макете): у Cormorant «1» похожа на «I» («0:0I»), пожилому человеку не прочесть */
  status: `${TEXT} text-center text-on-dark`,
  timer: "font-sans text-5xl leading-none font-semibold tabular-nums",
  // ── #1222: приветствие, выбор главы, читатель (тот же тёмный экран)
  /** приветствие: без нижнего отступа у <main> — кнопки закреплены внизу экрана своей панелью */
  mainSticky: "mx-auto flex w-full max-w-xl flex-1 flex-col gap-5 px-5 pt-2 sm:px-8 sm:pt-6",
  actions:
    "sticky bottom-0 -mx-5 mt-auto flex flex-col gap-3 border-t border-line-dark bg-walnut-deep px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:-mx-8 sm:px-8",
  /** список глав и пропущенных вопросов: одна карточка, строки ≥ 56 px */
  list: cardCls("dark", "none", "flex flex-col divide-y divide-line-dark overflow-hidden"),
  row: "press flex min-h-14 items-center gap-3 px-4 py-3 text-lg text-paper active:bg-line-dark",
  chevron: "flex shrink-0 [&>svg]:text-on-dark-muted",
} as const;
