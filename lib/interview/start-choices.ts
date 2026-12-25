// #233 (флаг culture_packs): варианты стартовой анкеты «Кто ваша семья?», «На каком языке удобнее рассказывать?»,
// «На каких языках книга?» и разбор ответа формы. Чистые функции без server-only: их зовут и страница /start
// (варианты пропсом в форму), и POST /api/families (проверка), и тесты.
import { CULTURE_PACKS, normalizePacks, packOnStart } from "@/content/packs";
import { askLangs, canBook, canTell, culturePackOf, hasVoice, isAskLang, listedLanguages, type AskLangCode } from "@/lib/i18n/languages";
import { ALL_BOOK_LANGS, anyBookLangChoices, BOOK_LANG_CHOICES, bookLangAllowed } from "@/lib/pipeline/langs";
import type { BookLang, SpokenLang } from "@/lib/types";

export interface Choice {
  id: string;
  label: string;
  hint?: string;
}

/** Слои — в порядке реестра пакетов; «Просто общие вопросы» = general без слоёв. */
export const GENERAL_CHOICE: Choice = { id: "general", label: "Просто общие вопросы", hint: "без национальных тем" };

/**
 * Л2d (#1309): какие языки рассказа включены флагами. `boolean` — как до Л2d: только spoken_kk (en / uk выключены);
 * объект — spoken_kk / spoken_en / spoken_uk по отдельности (spokenOnFrom); Л8d — и spoken_ko.
 */
export type SpokenOn = boolean | { kk?: boolean; en?: boolean; uk?: boolean; ko?: boolean; tr?: boolean };
type SpokenFlags = { kk: boolean; en: boolean; uk: boolean; ko: boolean; tr: boolean };
const onOf = (o: SpokenOn | undefined): SpokenFlags =>
  typeof o === "object" && o !== null
    ? { kk: Boolean(o.kk), en: Boolean(o.en), uk: Boolean(o.uk), ko: Boolean(o.ko), tr: Boolean(o.tr) }
    : { kk: Boolean(o), en: false, uk: false, ko: false, tr: false };

/** Флаги языков рассказа одним объектом: `spokenOnFrom((f) => flagFor(f, ctx))`. Л8d: + spoken_ko; ТР2: + spoken_tr. */
export function spokenOnFrom(on: (flag: "spoken_kk" | "spoken_en" | "spoken_uk" | "spoken_ko" | "spoken_tr") => boolean): SpokenFlags {
  return { kk: on("spoken_kk"), en: on("spoken_en"), uk: on("spoken_uk"), ko: on("spoken_ko"), tr: on("spoken_tr") };
}

/**
 * Пакет можно выбрать на /start: каркасы (`hidden`, Д7a) не предлагаем — они остаются в реестре для семей, где уже выбраны.
 * Л2d: пакет с `startFlag` — только при его флаге (ua — spoken_uk; А5: tr — spoken_tr).
 */
export const isStartPack = (id: string, on?: SpokenOn): boolean => packOnStart(id, (f) => (f === "spoken_uk" ? onOf(on).uk : onOf(on).tr));

export function packChoices(on?: SpokenOn): Choice[] {
  return Object.values(CULTURE_PACKS)
    .filter((p) => isStartPack(p.id, on))
    .map((p) => ({ id: p.id, label: p.title }));
}

export const SPOKEN_CHOICES = [
  { id: "ru,koryo", langs: ["ru", "koryo"], label: "По-русски, иногда на корё мар", pack: "koryo" },
  { id: "ru", langs: ["ru"], label: "По-русски" },
  { id: "ru,kk", langs: ["ru", "kk"], label: "По-русски, с казахскими словами", pack: "kz" },
  // #300: только с флагом spoken_kk (spokenChoices); вопросы звучат и показываются по-казахски (#234), пока нет готового клипа — по-русски
  { id: "kk", langs: ["kk"], label: "По-казахски", pack: "kz" },
  // Л2d (#1309): только с флагами spoken_en / spoken_uk; вопросы — текстом на языке рассказа (голоса нет до Л3).
  // По-английски и по-украински — с любыми традициями (А5: пакет ua предлагаем, но сами не добавляем)
  { id: "en", langs: ["en"], label: "По-английски" },
  { id: "uk", langs: ["uk"], label: "По-украински", pack: "ua" },
  // Л8d (#1201, решение Данила 18.12): только с флагом spoken_ko; рассказ целиком по-корейски, пакет традиций не добавляется.
  // `pack` — только для прежней формы /start (spokenChoices: вариант уместен корё-сарам, как «ru,koryo»); в карточке v3 и
  // листе «Вопросы» (spokenChoicesV3) — без привязки к традициям. Корё мар — по-прежнему «ru,koryo».
  { id: "ko", langs: ["ko"], label: "По-корейски", pack: "koryo" },
  // ТР2 (#1540, решение Данила 19.12): только с флагом spoken_tr; рассказ целиком по-турецки, с любыми
  // традициями: турецкие (пакет tr, А5) карточка предлагает строкой, но не добавляет сама
  { id: "tr", langs: ["tr"], label: "По-турецки" },
] as const satisfies readonly { id: string; langs: readonly SpokenLang[]; label: string; hint?: string; pack?: string }[];

/** «По-казахски» (рассказ целиком на kk) — только с флагом spoken_kk (#300): расшифровка kk не проверена на живых записях (#238). */
const SPOKEN_KK_ONLY = "kk";

/** Вариант рассказа закрыт флагом: kk — spoken_kk (#300), en — spoken_en, uk — spoken_uk (Л2d), ko — spoken_ko (Л8d), tr — spoken_tr (ТР2). */
const spokenFlagged = (id: string, on: SpokenOn | undefined): boolean => {
  const f = onOf(on);
  return (id === SPOKEN_KK_ONLY && !f.kk) || (id === "en" && !f.en) || (id === "uk" && !f.uk) || (id === "ko" && !f.ko) || (id === "tr" && !f.tr);
};

/**
 * Языки рассказа, уместные для выбранных пакетов: корё мар — с корё-сарам, казахский — с казахской.
 * «По-казахски» — только при `spokenKkOn` (флаг spoken_kk); «По-русски, с казахскими словами» — как было.
 */
export function spokenChoices(packs: readonly string[], spokenKkOn: SpokenOn = false): Choice[] {
  return SPOKEN_CHOICES.filter((c) => (!("pack" in c) || packs.includes(c.pack)) && !spokenFlagged(c.id, spokenKkOn)).map((c) => ({
    id: c.id,
    label: c.label,
  }));
}

/**
 * Языки книги: казахский — только с флагом lang_kk (#231).
 * Л3a (#1321, флаг book_any_lang): `anyOn` — любые 1–2 языка реестра (слой book ≥ beta), первый — основной, без привязки к пакету.
 */
export function bookChoices(kkOn: boolean, anyOn = false, trOn = false): Choice[] {
  // ТР1: турецкий — только с флагом lang_tr (`trOn`)
  if (anyOn) return anyBookLangChoices({ kk: kkOn, any: true, tr: trOn }).map((c) => ({ id: c.id, label: c.label }));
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
export function startDefaultPacks(entryPack: string | null | undefined, on?: SpokenOn): string[] {
  return entryPack && entryPack !== "general" && isStartPack(entryPack, on) ? [entryPack] : [];
}

export class StartChoiceError extends Error {}

/**
 * Л3a (#1321, флаг book_any_lang): разбор «Языки книги» — 1–2 разных языка реестра, порядок сохраняется (первый — основной).
 * Ошибка говорит, что исправить: неизвестный / недоступный язык, повтор, больше двух.
 */
export function parseAnyBook(id: string, kkOn: boolean, trOn = false): BookLang[] {
  const parts = id.split(",").map((x) => x.trim()).filter(Boolean);
  if (!parts.length) throw new StartChoiceError("Выберите, на каких языках будет книга");
  if (parts.length > 2) throw new StartChoiceError("В книге — один или два языка: оставьте два, третий можно добавить позже");
  if (new Set(parts).size !== parts.length) throw new StartChoiceError("Языки книги повторяются — выберите два разных языка");
  const bad = parts.find((p) => !bookLangAllowed(p, { kk: kkOn, any: true, tr: trOn }));
  if (bad) {
    const known = ALL_BOOK_LANGS.filter((l) => bookLangAllowed(l, { kk: kkOn, any: true, tr: trOn })).join(", ");
    throw new StartChoiceError(`Книгу на языке «${bad}» пока не делаем — выберите из списка (${known})`);
  }
  return parts as BookLang[];
}

/**
 * Разбор ответа формы: packs (несколько значений), spoken, book. Неизвестное — ошибка (форма их не шлёт).
 * `spokenKkOn` — флаг spoken_kk (#300): без него «По-казахски» — ошибка.
 * Ничего не выбрано в «Кто ваша семья?» — общий костяк.
 */
export function parseStartChoices(
  input: { packs: string[]; spoken?: string | null; book?: string | null },
  kkOn: boolean,
  spokenKkOn: SpokenOn = false,
  /** Л3a (#1321): флаг book_any_lang — любые 1–2 языка книги из реестра */
  anyOn = false,
  /** ТР1: флаг lang_tr — турецкий среди языков книги (вместе с book_any_lang) */
  trOn = false,
): { culture_packs: string[]; spoken_langs: SpokenLang[]; book_langs: BookLang[] } {
  // Д7a: пакеты-каркасы (`hidden`) форма не шлёт — новой семье их не выдаём; у существующих семей они продолжают работать.
  // Л2d / А5: ua — только с флагом spoken_uk, tr — со spoken_tr
  const known = new Set(["general", ...Object.keys(CULTURE_PACKS).filter((id) => isStartPack(id, spokenKkOn))]);
  const bad = input.packs.find((p) => !known.has(p));
  if (bad) throw new StartChoiceError("Такого варианта «Кто ваша семья?» нет — обновите страницу");
  // А5 (Данил 24.12: «Язык рассказа и традиции — разные выборы»): традиции — ровно те, что выбрала семья. Прежде рассказ
  // по-украински добавлял пакет ua сам (решение 16.12), и корейская семья с украинским языком слышала чужие праздники.
  const culture_packs = normalizePacks(input.packs);
  const defaults = defaultsFor(culture_packs, kkOn);
  const spokenId = input.spoken || defaults.spoken;
  // #300: «По-казахски» без флага spoken_kk не принимаем (на форме его нет); Л2d — так же en / uk без своих флагов
  const spoken = spokenFlagged(spokenId, spokenKkOn) ? undefined : SPOKEN_CHOICES.find((c) => c.id === spokenId);
  if (!spoken) throw new StartChoiceError("Выберите, на каком языке удобнее рассказывать");
  if (anyOn) return { culture_packs, spoken_langs: [...spoken.langs], book_langs: parseAnyBook(input.book || defaults.book, kkOn, trOn) };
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
export function bookChoicesFor(packs: readonly string[], kkOn: boolean, keep?: string | null, anyOn = false, trOn = false): Choice[] {
  // Л3a (#1321, флаг book_any_lang): любые 1–2 языка реестра — без привязки к пакету традиций
  if (anyOn) return bookChoices(kkOn, true, trOn);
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
  en: "по-английски",
  uk: "по-украински",
  ko: "по-корейски",
  tr: "по-турецки",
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

const spokenAllowed = (c: { id: string; langs: readonly string[] }, spokenKkOn: SpokenOn) =>
  !spokenFlagged(c.id, spokenKkOn) && c.langs.every((l) => canTell(l));

/**
 * Язык рассказа в листе: все варианты, которые разрешают реестр (canTell) и флаги spoken_kk / spoken_en / spoken_uk (Л2d), —
 * без привязки к традициям.
 */
export function spokenChoicesV3(spokenKkOn: SpokenOn): Choice[] {
  return SPOKEN_CHOICES.filter((c) => spokenAllowed(c, spokenKkOn)).map((c) => ({ id: c.id, label: c.label }));
}

/** Языки рассказа по id варианта; нет такого варианта или он закрыт реестром / флагом spoken_kk — null. */
export function spokenLangsOf(id: string, spokenKkOn: SpokenOn): SpokenLang[] | null {
  if (!spokenChoicesV3(spokenKkOn).some((c) => c.id === id)) return null;
  const c = SPOKEN_CHOICES.find((x) => x.id === id);
  return c ? [...c.langs] : null;
}

/** Языки книги в листе: 1–2 базовых языка, только разрешённые реестром (canBook) и флагом lang_kk. */
export function bookChoicesV3(kkOn: boolean, anyOn = false, trOn = false): Choice[] {
  return bookChoices(kkOn, anyOn, trOn).filter((c) => c.id.split(",").every((l) => canBook(l)));
}

/** Традиции в листе: «без особых» (general) и слои реестра пакетов без каркасов; ua — с флагом spoken_uk, tr — со spoken_tr. */
export function traditionChoices(on?: SpokenOn): Choice[] {
  return [
    {
      id: "general",
      label: "Без особых",
      hint: "общие вопросы для любой семьи",
    },
    ...packChoices(on),
  ];
}

/** А5: какие традиции предложить строкой под карточкой — слой и ключ словаря. */
export type PackHint = { pack: "tr"; key: "start.v3.trHint" } | { pack: "ua"; key: "start.v3.uaHint" } | { pack: "kz"; key: "start.v3.kzHint" };

/**
 * А5: традиции только предлагаем — строкой «Семья из Турции? Добавьте турецкие традиции», пока семья ничего не выбрала. Сначала — по
 * языку рассказа, затем по стране рассказчика; Казахстан — прежнее правило (`suggestKz`). Слой закрыт флагом — не предлагаем.
 */
export function packHint(o: { packs: readonly string[]; spoken: string; country: string | null | undefined; on: SpokenOn; suggestKz: boolean }): PackHint | null {
  if (o.packs.some((p) => p !== "general")) return null;
  const country = (o.country ?? "").toUpperCase();
  if (o.spoken === "tr" && isStartPack("tr", o.on)) return { pack: "tr", key: "start.v3.trHint" };
  if (o.spoken === "uk" && isStartPack("ua", o.on)) return { pack: "ua", key: "start.v3.uaHint" };
  if (country === "TR" && isStartPack("tr", o.on)) return { pack: "tr", key: "start.v3.trHint" };
  return o.suggestKz ? { pack: "kz", key: "start.v3.kzHint" } : null;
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
 * #1288 (решение Данила 18.12), только с book_any_lang (`anyOn`) — книга на языке интерфейса: kk (KZ) → книга «kk,ru»;
 * uk → книга «uk»; en → рассказ ru, книга «en,ru»; ko → рассказ ru, книга «ko,ru». Без флага — прежние умолчания.
 * Всегда только то, что разрешают реестр и флаги; запрещённое — ближайшее разрешённое (рассказ kk → ru + kk → ru).
 */
export function startDefaultsFor(entry: StartEntry, opts: { kkOn: boolean; spokenKkOn: SpokenOn; anyOn?: boolean; trOn?: boolean }): StartPicks {
  const anyOn = Boolean(opts.anyOn);
  const spokenOpts = spokenChoicesV3(opts.spokenKkOn);
  const bookOpts = bookChoicesV3(opts.kkOn, anyOn, Boolean(opts.trOn));
  const packs = entry.packs.filter((p) => p !== "general" && isStartPack(p, opts.spokenKkOn));
  // Л2d (флаг spoken_uk): сайт по-украински или ?pack=ua — рассказ по-украински вместе с традициями ua (как kk на казахском)
  if (onOf(opts.spokenKkOn).uk && !packs.includes("koryo") && !packs.includes("kz") && (packs.includes("ua") || entry.locale === "uk")) {
    // #1288: с book_any_lang книга на интерфейсе uk — украинская (без флага — русская, как было)
    const book = anyOn && entry.locale === "uk" ? ["uk", "ru"] : ["ru"];
    return { packs: packs.includes("ua") ? packs : ["ua", ...packs], spoken: firstAllowed(["uk", "ru"], spokenOpts), book: firstAllowed(book, bookOpts), suggestKz: false };
  }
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
    // #1288: Казахстан + интерфейс kk с book_any_lang — казахский основным языком книги
    const book = anyOn && kz && entry.locale === "kk" ? ["kk,ru", "ru,kk", "ru"] : ["ru,kk", "ru"];
    return {
      packs: packs.includes("kz") ? packs : ["kz", ...packs],
      spoken: firstAllowed(entry.locale === "kk" ? ["kk", "ru,kk", "ru"] : ["ru", "ru,kk"], spokenOpts),
      book: firstAllowed(book, bookOpts),
      suggestKz: false,
    };
  }
  // #1288: интерфейс en / ko с book_any_lang — рассказ по-русски, книга «язык интерфейса + русский»; uk без spoken_uk
  // (ветка выше не сработала) — книга всё равно украинская, рассказ по-русски
  // ТР1: интерфейс tr с book_any_lang и lang_tr — книга турецкая («tr»), рассказ по-русски (рассказ tr — spoken_tr, ТР2);
  // без lang_tr варианта tr нет в bookOpts — firstAllowed отдаёт «ru», как раньше
  const own = !anyOn
    ? ["ru"]
    : entry.locale === "en" || entry.locale === "ko"
      ? [`${entry.locale},ru`, "ru"]
      : entry.locale === "uk"
        ? ["uk", "ru"]
        : entry.locale === "tr"
          ? ["tr", "tr,ru", "ru"]
          : ["ru"];
  return {
    packs,
    spoken: firstAllowed(["ru"], spokenOpts),
    book: firstAllowed(own, bookOpts),
    suggestKz: kz && packs.length === 0,
  };
}

/** Мини-превью заголовка «Корни» на языках книги (лист «Книга для внуков»). */
export const ROOTS_TITLE: Readonly<Record<string, string>> = {
  ru: "Корни",
  ko: "뿌리",
  kk: "Тамырлар",
  tr: "Kökler", // ТР1
};

/**
 * Язык вопросов по варианту рассказа — из реестра (#1676: isAskLang, слои spoken и questions): рассказ целиком на языке, на
 * котором есть вопросы, — на нём; составные варианты («ru,kk», «ru,koryo») и корё мар — по-русски (#234, Д9).
 */
export function questionVoiceLang(spoken: string): AskLangCode {
  return isAskLang(spoken) ? spoken : "ru";
}

/**
 * Л2d: подпись /start без ▶ образца — «вопросы будут текстом»: только у языка вопросов без голоса (Х2, решение 19.12; реестр:
 * `hasVoice`). Есть голос — подписи нет: он звучит на экране записи, хотя образца на /start нет. voiced — для тестов.
 */
export const textOnlyQuestions = (spoken: string, voiced: (code: string) => boolean = hasVoice): boolean => !voiced(questionVoiceLang(spoken));

/**
 * Х2: подпись рядом с языком рассказа без ▶ образца на /start. ru / kk (и составные варианты, корё мар) — как раньше: свой клип
 * ещё не готов — «голос скоро». Любой другой язык реестра (#1676): голос вопросов есть — без подписи (null), нет — «вопросы
 * будут текстом».
 */
export function startVoiceNote(spoken: string, voiced: (code: string) => boolean = hasVoice): "lang.live.textOnly" | "start.v3.voiceSoon" | null {
  const lang = questionVoiceLang(spoken);
  if (lang === "ru" || lang === "kk") return "start.v3.voiceSoon";
  return textOnlyQuestions(spoken, voiced) ? "lang.live.textOnly" : null;
}

/**
 * А2-доп (флаг start_v3, решение Данила 20.12): строка «Что изменится» о вопросах в листе «На каком языке рассказывать?».
 * ru / kk / корё мар / ru,kk — прежние фразы; рассказ целиком на другом языке (en, uk, ko, tr…) — по реестру языков: есть голос
 * вопросов (hasVoice) — «звучат и показываются по-<языку>», нет — «показываются текстом по-<языку>». lang — код языка для
 * подстановки названия (словари: start.v3.lang.<код>). voiced — для тестов (по умолчанию реестр).
 */
export type AskLine =
  | { key: "start.v3.changes.askRu" | "start.v3.changes.askKk" | "start.v3.changes.askKoryo" | "start.v3.changes.askRuKk" }
  | { key: "start.v3.changes.askVoiced" | "start.v3.changes.askText"; lang: AskLang };

/** Языки рассказа целиком, у которых строка «Что изменится» идёт по реестру (названия — в словарях на 6 языках). */
export type AskLang = Exclude<AskLangCode, "ru" | "kk">;
/** #1676: из реестра — новый язык с вопросами попадает сюда сам (название в ASK_LANG_KEY потребует проверка типов). */
export const ASK_LANGS: readonly AskLang[] = askLangs().filter((l): l is AskLang => l !== "ru" && l !== "kk");
/** Название языка вопросов в строке «Что изменится» («по-английски», «in English»…) — словари start.ts на 6 языках. */
export const ASK_LANG_KEY = {
  en: "start.v3.lang.en",
  uk: "start.v3.lang.uk",
  ko: "start.v3.lang.ko",
  tr: "start.v3.lang.tr",
} as const satisfies Record<AskLang, string>;
const isWholeAsk = (s: string): s is AskLang => (ASK_LANGS as readonly string[]).includes(s);

export function startAskLine(spoken: string, voiced: (code: string) => boolean = hasVoice): AskLine {
  if (spoken === "kk") return { key: "start.v3.changes.askKk" };
  if (spoken === "ru,koryo") return { key: "start.v3.changes.askKoryo" };
  if (spoken === "ru,kk") return { key: "start.v3.changes.askRuKk" };
  if (isWholeAsk(spoken)) return { key: voiced(spoken) ? "start.v3.changes.askVoiced" : "start.v3.changes.askText", lang: spoken };
  return { key: "start.v3.changes.askRu" };
}

/** Короткое имя традиций для строки карточки: general / пусто — «без особых», иначе названия слоёв через «, ». */
export function traditionsShort(packs: readonly string[]): string {
  const layers = packs.filter((p) => p !== "general" && Object.prototype.hasOwnProperty.call(CULTURE_PACKS, p));
  return layers.length ? layers.map((p) => CULTURE_PACKS[p]!.title).join(", ") : "без особых";
}
