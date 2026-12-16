// #233 (флаг culture_packs): варианты стартовой анкеты «Кто ваша семья?», «На каком языке удобнее рассказывать?»,
// «На каких языках книга?» и разбор ответа формы. Чистые функции без server-only: их зовут и страница /start
// (варианты пропсом в форму), и POST /api/families (проверка), и тесты.
import { CULTURE_PACKS, normalizePacks } from "@/content/packs";
import { canBook, canTell, culturePackOf, listedLanguages } from "@/lib/i18n/languages";
import { BOOK_LANG_CHOICES } from "@/lib/pipeline/langs";
import type { BookLang, SpokenLang } from "@/lib/types";

export interface Choice {
  id: string;
  label: string;
  hint?: string;
}

/** Слои — в порядке реестра пакетов; «Просто общие вопросы» = general без слоёв. */
export const GENERAL_CHOICE: Choice = { id: "general", label: "Просто общие вопросы", hint: "без национальных тем" };

/** Пакет можно выбрать на /start: каркасы (`hidden`, Д7a) не предлагаем — они остаются в реестре для семей, где уже выбраны. */
export const isStartPack = (id: string): boolean => Object.prototype.hasOwnProperty.call(CULTURE_PACKS, id) && !CULTURE_PACKS[id]!.hidden;

export function packChoices(): Choice[] {
  return Object.values(CULTURE_PACKS)
    .filter((p) => !p.hidden)
    .map((p) => ({ id: p.id, label: p.title }));
}

export const SPOKEN_CHOICES = [
  { id: "ru,koryo", langs: ["ru", "koryo"], label: "По-русски, иногда на корё мар", pack: "koryo" },
  { id: "ru", langs: ["ru"], label: "По-русски" },
  { id: "ru,kk", langs: ["ru", "kk"], label: "По-русски, с казахскими словами", pack: "kz" },
  // #300: только с флагом spoken_kk (spokenChoices); вопросы звучат и показываются по-казахски (#234), пока нет готового клипа — по-русски
  { id: "kk", langs: ["kk"], label: "По-казахски", pack: "kz" },
] as const satisfies readonly { id: string; langs: readonly SpokenLang[]; label: string; hint?: string; pack?: string }[];

/** «По-казахски» (рассказ целиком на kk) — только с флагом spoken_kk (#300): расшифровка kk не проверена на живых записях (#238). */
const SPOKEN_KK_ONLY = "kk";

/**
 * Языки рассказа, уместные для выбранных пакетов: корё мар — с корё-сарам, казахский — с казахской.
 * «По-казахски» — только при `spokenKkOn` (флаг spoken_kk); «По-русски, с казахскими словами» — как было.
 */
export function spokenChoices(packs: readonly string[], spokenKkOn = false): Choice[] {
  return SPOKEN_CHOICES.filter((c) => (!("pack" in c) || packs.includes(c.pack)) && (spokenKkOn || c.id !== SPOKEN_KK_ONLY)).map((c) => ({
    id: c.id,
    label: c.label,
  }));
}

/** Языки книги: казахский — только с флагом lang_kk (#231). */
export function bookChoices(kkOn: boolean): Choice[] {
  return BOOK_LANG_CHOICES.filter((c) => kkOn || !(c.langs as readonly string[]).includes("kk")).map((c) => ({ id: c.id, label: c.label, hint: c.hint }));
}

/** Что предложить по умолчанию для выбранных пакетов (пока семья сама не выбрала). Корё-сарам — как сегодня. */
export function defaultsFor(packs: readonly string[], kkOn: boolean): { spoken: string; book: string } {
  if (packs.includes("koryo")) return { spoken: "ru,koryo", book: "ru,ko" };
  if (packs.includes("kz")) return { spoken: "ru", book: kkOn ? "ru,kk" : "ru" };
  return { spoken: "ru", book: "ru" };
}

/** Выбор по умолчанию на форме = сегодняшний продукт (general + koryo, ru + корё мар, ru,ko). */
export const START_DEFAULT_PACKS = ["koryo"];

/**
 * #301 (решение Данила 28.11): умолчание «Кто ваша семья?» — по точке входа. Ссылка АКНЦ (`/start?pack=koryo`) и
 * киоск — корё-сарам, как сейчас; общая ссылка `/start` — ничего не отмечено, семья выбирает сама (пустой выбор —
 * общий костяк, книга RU). Киоск создаёт семьи своей ручкой — у них умолчания базы (general + koryo).
 */
export const AKNC_START_LINK = "/start?pack=koryo";

/** Отмечено заранее на /start: `?pack=<слой>` из реестра пакетов (АКНЦ — koryo) или ничего (общая ссылка). */
export function startDefaultPacks(entryPack: string | null | undefined): string[] {
  return entryPack && entryPack !== "general" && isStartPack(entryPack) ? [entryPack] : [];
}

export class StartChoiceError extends Error {}

/**
 * Разбор ответа формы: packs (несколько значений), spoken, book. Неизвестное — ошибка (форма их не шлёт).
 * `spokenKkOn` — флаг spoken_kk (#300): без него «По-казахски» — ошибка.
 * Ничего не выбрано в «Кто ваша семья?» — общий костяк.
 */
export function parseStartChoices(
  input: { packs: string[]; spoken?: string | null; book?: string | null },
  kkOn: boolean,
  spokenKkOn = false,
): { culture_packs: string[]; spoken_langs: SpokenLang[]; book_langs: BookLang[] } {
  // Д7a: пакеты-каркасы (`hidden`) форма не шлёт — новой семье их не выдаём; у существующих семей они продолжают работать
  const known = new Set(["general", ...Object.keys(CULTURE_PACKS).filter(isStartPack)]);
  const bad = input.packs.find((p) => !known.has(p));
  if (bad) throw new StartChoiceError("Такого варианта «Кто ваша семья?» нет — обновите страницу");
  const culture_packs = normalizePacks(input.packs);
  const defaults = defaultsFor(culture_packs, kkOn);
  const spokenId = input.spoken || defaults.spoken;
  // #300: «По-казахски» без флага spoken_kk не принимаем (на форме его нет)
  const spoken = spokenId === SPOKEN_KK_ONLY && !spokenKkOn ? undefined : SPOKEN_CHOICES.find((c) => c.id === spokenId);
  if (!spoken) throw new StartChoiceError("Выберите, на каком языке удобнее рассказывать");
  const book = bookChoices(kkOn).find((c) => c.id === (input.book || defaults.book));
  if (!book) throw new StartChoiceError("Выберите, на каких языках будет книга");
  return {
    culture_packs,
    spoken_langs: [...spoken.langs],
    book_langs: [...BOOK_LANG_CHOICES.find((c) => c.id === book.id)!.langs],
  };
}

// ── Новый /start (флаг start_v2 или приглашение команды, решение Данила 01.12) ─────────────────────────────────────
// Блок «2. Языки и традиции»: «Кто ваша семья», язык рассказа и языки книги — одним блоком, без лишних вариантов
// (только уместные выбранной семье), со строкой-итогом «Рассказ: … · Книга: …».

/**
 * Второй язык книги уместен, когда выбран его пакет: корейский — корё-сарам, казахский — казахская.
 * Д1c: пакет — слой culture реестра lib/i18n/languages.ts (сейчас { ko: "koryo", kk: "kz" }, тест).
 */
export const BOOK_LANG_PACK: Readonly<Record<string, string>> = Object.fromEntries(
  listedLanguages("book")
    .filter((l) => l !== "ru")
    .flatMap((l) => {
      const pack = culturePackOf(l);
      return pack ? [[l, pack] as const] : [];
    }),
);

/**
 * Языки книги для выбранных пакетов: «Только русский» всегда, пара с языком — только при её пакете.
 * `keep` — выбор, пришедший с древа (?langs=), остаётся вариантом, даже если пакет не отмечен.
 */
export function bookChoicesFor(packs: readonly string[], kkOn: boolean, keep?: string | null): Choice[] {
  return bookChoices(kkOn).filter((c) => {
    if (c.id === keep) return true;
    const langs = c.id.split(",").filter((l) => l !== "ru");
    return langs.every((l) => packs.includes(BOOK_LANG_PACK[l] ?? ""));
  });
}

const SPOKEN_SHORT: Record<string, string> = {
  "ru,koryo": "по-русски, иногда на корё мар",
  ru: "по-русски",
  "ru,kk": "по-русски, с казахскими словами",
  kk: "по-казахски",
};

const BOOK_SHORT: Record<string, string> = { "ru,ko": "русский и корейский", "ru,kk": "русский и казахский", ru: "только русский" };

/** Строка-итог блока «Языки и традиции»: «Рассказ: по-русски · Книга: русский и казахский». */
export function startSummary(spoken: string, book: string): string {
  const p = startSummaryParts(spoken, book);
  return `Рассказ: ${p.spoken} · Книга: ${p.book}`;
}

/** I1 (флаг i18n_v1): части строки-итога по-русски — экран переводит их сам и собирает строку на языке интерфейса. */
export function startSummaryParts(spoken: string, book: string): { spoken: string; book: string } {
  return { spoken: SPOKEN_SHORT[spoken] ?? spoken, book: BOOK_SHORT[book] ?? book };
}

// ── Л1c (флаг start_v3, вместе с design_v3): карточка «Как будет устроена книга» ──────────────────────────────────────
// Три строки — язык рассказа, языки книги, традиции — каждая меняется в листе снизу. Язык называется всегда отдельно от
// традиций («Просто общие вопросы» → «Традиции: без особых»). Поля формы те же (packs / spoken / book) — контракт
// POST /api/families не меняется. Варианты — только то, что разрешает реестр языков (canTell / canBook) и флаги.

/** Точка входа на /start: пакет из ссылки (АКНЦ / центр / киоск — koryo), язык сайта, страна (заголовок хостинга или центр). */
export interface StartEntry {
  packs: readonly string[];
  locale: string;
  country: string | null | undefined;
}

export interface StartPicks {
  /** выбранные слои (без general; пусто — «без особых») */
  packs: string[];
  spoken: string;
  book: string;
  /** общая ссылка из Казахстана на русском — ненавязчивая строка «Казахская семья? Добавьте традиции» */
  suggestKz: boolean;
}

const spokenAllowed = (c: { id: string; langs: readonly string[] }, spokenKkOn: boolean) =>
  (spokenKkOn || c.id !== SPOKEN_KK_ONLY) && c.langs.every((l) => canTell(l));

/** Язык рассказа в листе: все варианты, которые разрешают реестр (canTell) и флаг spoken_kk, — без привязки к традициям. */
export function spokenChoicesV3(spokenKkOn: boolean): Choice[] {
  return SPOKEN_CHOICES.filter((c) => spokenAllowed(c, spokenKkOn)).map((c) => ({ id: c.id, label: c.label }));
}

/** Языки книги в листе: 1–2 базовых языка, только разрешённые реестром (canBook) и флагом lang_kk. */
export function bookChoicesV3(kkOn: boolean): Choice[] {
  return bookChoices(kkOn).filter((c) => c.id.split(",").every((l) => canBook(l)));
}

/** Традиции в листе: «без особых» (general) и слои реестра пакетов без каркасов (hidden — ua, пока не готов). */
export function traditionChoices(): Choice[] {
  return [
    {
      id: "general",
      label: "Без особых",
      hint: "общие вопросы для любой семьи",
    },
    ...packChoices(),
  ];
}

/** Первое разрешённое из списка (иначе — первое из вариантов). */
function firstAllowed(ids: readonly string[], options: readonly Choice[]): string {
  return ids.find((id) => options.some((o) => o.id === id)) ?? options[0]?.id ?? "ru";
}

/**
 * Умолчания карточки по точке входа (решение Данила, Л1c):
 *   • АКНЦ / центр / киоск (?pack=koryo) — корё-сарам, рассказ по-русски (с корё мар — как сегодня), книга RU + KR;
 *   • общая ссылка из Казахстана на казахском — рассказ по-казахски, книга RU + KZ, традиции казахские;
 *   • общая ссылка из Казахстана на русском — рассказ по-русски, книга RU, традиции «без особых» + строка-подсказка;
 *   • иначе — рассказ по-русски, книга RU, без особых.
 * Всегда только то, что разрешают реестр и флаги; запрещённое — ближайшее разрешённое (рассказ kk → ru + kk → ru).
 */
export function startDefaultsFor(entry: StartEntry, opts: { kkOn: boolean; spokenKkOn: boolean }): StartPicks {
  const spokenOpts = spokenChoicesV3(opts.spokenKkOn);
  const bookOpts = bookChoicesV3(opts.kkOn);
  const packs = entry.packs.filter((p) => p !== "general" && isStartPack(p));
  const kz = (entry.country ?? "").toUpperCase() === "KZ";
  if (packs.includes("koryo")) {
    return {
      packs,
      spoken: firstAllowed(["ru,koryo", "ru"], spokenOpts),
      book: firstAllowed(["ru,ko", "ru"], bookOpts),
      suggestKz: false,
    };
  }
  if (packs.includes("kz") || (kz && entry.locale === "kk")) {
    return {
      packs: packs.includes("kz") ? packs : ["kz", ...packs],
      spoken: firstAllowed(entry.locale === "kk" ? ["kk", "ru,kk", "ru"] : ["ru", "ru,kk"], spokenOpts),
      book: firstAllowed(["ru,kk", "ru"], bookOpts),
      suggestKz: false,
    };
  }
  return {
    packs,
    spoken: firstAllowed(["ru"], spokenOpts),
    book: firstAllowed(["ru"], bookOpts),
    suggestKz: kz && packs.length === 0,
  };
}

/** Мини-превью заголовка «Корни» на языках книги (лист «Книга для внуков»). */
export const ROOTS_TITLE: Readonly<Record<string, string>> = {
  ru: "Корни",
  ko: "뿌리",
  kk: "Тамырлар",
};

/** Язык, на котором звучат вопросы: «По-казахски» — по-казахски (где готов клип), остальное — по-русски (#234, Д9). */
export function questionVoiceLang(spoken: string): "ru" | "kk" {
  return spoken === "kk" ? "kk" : "ru";
}

/** Короткое имя традиций для строки карточки: general / пусто — «без особых», иначе названия слоёв через «, ». */
export function traditionsShort(packs: readonly string[]): string {
  const layers = packs.filter((p) => p !== "general" && Object.prototype.hasOwnProperty.call(CULTURE_PACKS, p));
  return layers.length ? layers.map((p) => CULTURE_PACKS[p]!.title).join(", ") : "без особых";
}
