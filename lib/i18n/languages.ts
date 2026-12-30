// Д1c (решение Данила 13.12): реестр языков — один источник правды. Языки интерфейса = языки книги = языки рассказа и вопросов,
// и новый язык добавляется по одному шаблону во всех шести слоях (docs/LANGUAGES.md «Как добавить язык»).
//
// Шаг 0 — только реестр: поведение не меняется. Старые списки (BookLang, SpokenLang, BOOK_LANGS, LOCALES, LOCALE_NAMES,
// пакет второго языка книги на /start) теперь выводятся отсюда, значения — те же (тест languages.test.ts «реестр = старые enum»).
// Чистый модуль без server-only и без импортов значений: его читают lib/types (только тип), lib/ai/types, lib/i18n, /start.
//
// Два разных вопроса к слою:
//   status — насколько слой готов для людей: off — нет (или только каркас), beta — есть в коде, но за флагом или без
//            вычитки носителем, on — у всех и проверено. Это то, что покажет будущая таблица «есть / скоро / готовим».
//   listed — язык уже стоит в списке кода этого слоя (enum, переключатель): из `listed` выводятся старые типы и списки.
//            Бывает listed + off: язык в списке кода, но слой ещё не готов (при design_v3 переключатель такие языки не предлагает).
import type { FlagName } from "@/lib/flags/registry";

/** Шесть слоёв языка (docs/LANGUAGES.md §1). */
export const LAYERS = ["ui", "spoken", "questions", "book", "pdfFonts", "culture"] as const;
export type Layer = (typeof LAYERS)[number];

export const STATUSES = ["off", "beta", "on"] as const;
export type LayerStatus = (typeof STATUSES)[number];

/**
 * Л2b-1 (#1307, решение Данила 16.12): лестница языка для сборки главы на языке рассказа. off — только через русский;
 * eval — версия на языке рассказа только в eval (вымышленные персонажи); review — её смотрят носители (песочница, is_demo);
 * pilot — живые семьи с флагом book_native_lang в labs; on — все семьи с book_any_lang. Ниже on (на pilot — семья без
 * флага) язык собирается через русский, как сейчас.
 */
export const LANG_STAGES = ["off", "eval", "review", "pilot", "on"] as const;
export type LangStage = (typeof LANG_STAGES)[number];

/** Л2b-1: ступень языка в коде — умолчание (строки app_settings.lang_stages нет) и потолок (выше админка не поднимет). */
export interface NativeStageDef {
  default: LangStage;
  ceiling: LangStage;
  /** Почему потолок такой — одной фразой */
  note?: string;
}

/** Письменность (ISO 15924). */
export type Script = "Cyrl" | "Latn" | "Kore";

export interface LayerDef {
  status: LayerStatus;
  /** Язык уже в списке кода слоя (enum / переключатель / выбор на /start). Из этого поля выводятся старые типы. */
  listed?: true;
  /** Флаг из lib/flags/registry, за которым слой (сейчас). */
  flag?: FlagName;
  /** Артефакты слоя в репозитории — пути от корня (тест проверяет, что они есть). */
  files: readonly string[];
  /** Культурный пакет content/packs/<pack> — только у слоя culture. */
  pack?: string;
  /** Issues с работой по слою. */
  issues?: readonly number[];
  /** Почему такой статус и чего не хватает — одной-двумя фразами. */
  note?: string;
  /** Только слой book, язык не ru: лестница сборки главы на языке рассказа (Л2b-1) — умолчание и потолок. */
  native?: NativeStageDef;
}

export interface LanguageDef {
  /** Название на самом языке — так его узнаёт тот, кто на нём читает (подпись переключателя). */
  native: string;
  /** Название по-русски, строчными: «казахский». */
  ru: string;
  script: Script;
  layers: { readonly [L in Layer]: LayerDef };
}

/**
 * Реестр. Порядок ключей = порядок языков везде, где порядок виден (переключатель интерфейса: ru · en · kk · ko · uk).
 * Статусы — честно по коду на 13.12; меняются вместе с кодом слоя (PR «включить …»), матрица docs/LANGUAGES.md — тоже (тест).
 */
export const LANGUAGES = {
  ru: {
    native: "Русский",
    ru: "русский",
    script: "Cyrl",
    layers: {
      ui: { status: "on", listed: true, files: ["lib/i18n/dict/ru.ts", "lib/i18n/dict/ru"], note: "источник ключей словарей" },
      spoken: { status: "on", listed: true, files: ["prompts/transcribe.md", "prompts/transcribe_book.md"] },
      questions: {
        status: "on",
        files: ["content/packs/general/questions.ts", "content/questions/bank.ts", "prompts/tts.md", "lib/voice/library-texts.ts"],
        note: "тексты банка и озвучка вопросов",
      },
      book: {
        status: "on",
        listed: true,
        files: ["prompts/assemble.md", "prompts/edit.v2.md", "lib/book/assemble/checks.ts"],
        note: "язык-посредник «через русский»; prompts/translate.ru.md — перевод на русский с языка оригинала главы (#495, Л2b-1)",
      },
      pdfFonts: { status: "on", files: ["public/fonts/NotoSerif-Regular.ttf", "public/fonts/tale/Kurale-Regular.ttf"] },
      culture: { status: "on", pack: "general", files: ["content/packs/general/questions.ts"], note: "костяк для любой семьи" },
    },
  },
  en: {
    native: "English",
    ru: "английский",
    script: "Latn",
    layers: {
      ui: {
        status: "beta",
        listed: true,
        flag: "i18n_v1",
        files: ["lib/i18n/dict/en.ts", "lib/i18n/dict/en"],
        issues: [1177],
        note: "словарь полный для публичной части и пути семьи; флаг решается окружением, в проде выключен",
      },
      spoken: {
        status: "beta",
        listed: true,
        flag: "spoken_en",
        files: ["prompts/transcribe.en.md", "eval/asr-cases.ts"],
        issues: [1202, 1309],
        note: "Л2d: «По-английски» на /start (для диаспоры); расшифровка не проверена на живых записях",
      },
      questions: {
        status: "beta",
        flag: "spoken_en",
        files: ["content/packs/general/questions.ts", "content/packs/koryo/pack.ts", "content/packs/ua/pack.ts", "content/packs/kz/pack.ts", "lib/voice/library-texts.ts"],
        issues: [1202, 1309, 1345, 1365],
        note: "Л2d: тексты en у всех 45 вопросов; Л3c: самовычитка (scripts/lang-lint.ts), голос — клипы библиотеки на staging (voice-library), в прод не перенесён; Л4c: на экране записи — голосом; слой kz (7 вопросов) и «Рецепт семьи» (Л5a) — тексты Claude, вычитка носителями (#1365)",
      },
      book: {
        status: "beta",
        listed: true,
        flag: "book_any_lang",
        files: ["prompts/translate.en.md", "prompts/translate.pair.md"],
        issues: [1202, 1307],
        note: "Л2b-1: перевод с языка оригинала (translate.en.md); глава на английском рассказе — по лестнице lang_stages (потолок review до промптов сборки Л2b-2)",
        native: { default: "off", ceiling: "on", note: "Л2b-2 (#1305): промпт prompts/assemble.en.md и проверки главы по языку есть; eval «Языки двумя путями» 16.12 — ворота пройдены. Л3b: потолок on — включает Данил кнопкой в /admin/languages по воротам (носители, пилот)" },
      },
      pdfFonts: { status: "on", files: ["public/fonts/NotoSerif-Regular.ttf"], note: "латиница есть в шрифтах книги" },
      culture: { status: "off", files: [] },
    },
  },
  kk: {
    native: "Қазақша",
    ru: "казахский",
    script: "Cyrl",
    layers: {
      ui: {
        status: "beta",
        listed: true,
        flag: "i18n_v1",
        files: ["lib/i18n/dict/kk.ts", "lib/i18n/dict/kk"],
        issues: [1176, 1200, 1270],
        note: "Л1b: полный словарь (на «Сіз»), не вычитан носителем; новые ключи после 16.12 — по-русски до догонки (npm run i18n:coverage)",
      },
      spoken: {
        status: "beta",
        listed: true,
        flag: "spoken_kk",
        files: ["prompts/transcribe.kk.md", "prompts/transcribe.mixed.md"],
        issues: [238],
        note: "ru+kk и kk на /start; расшифровка kk не проверена на живых записях; у киоска и центра закрыто (lib/source-rules.ts)",
      },
      questions: {
        status: "on",
        files: ["content/packs/general/questions.ts", "content/packs/kz/pack.ts", "content/packs/koryo/pack.ts", "content/packs/ua/pack.ts", "lib/interview/question-line.ts", "lib/voice/kk.ts"],
        issues: [234, 281, 1200, 1409],
        note: "тексты kk вычитаны носителем 15.12 (кроме roots-05 — повторно); «По-казахски» — kk-клипы библиотеки, без клипа — русский; Л8d (A-19): слои koryo и ua по-казахски — тексты Claude, вычитка носителями",
      },
      book: {
        status: "beta",
        listed: true,
        flag: "lang_kk",
        files: [
          "prompts/translate.kk.md",
          "prompts/assemble.kk.md",
          "eval/back_translate.kk.md",
          "content/packs/kz/glossary.ts",
          "eval/kk-check.ts",
        ],
        issues: [232],
        note: "RU + KZ у всех семей (флаг v2plus), перевод не вычитан носителем",
        native: { default: "on", ceiling: "on", note: "#495: казахский рассказ уже собирается на казахском" },
      },
      pdfFonts: {
        status: "on",
        files: ["public/fonts/NotoSerif-Regular.ttf", "public/fonts/tale/Kurale-Regular.ttf"],
        note: "Ә Ғ Қ Ң Ө Ұ Ү Һ І есть в шрифтах книги и сказки",
      },
      culture: {
        status: "beta",
        pack: "kz",
        files: ["content/packs/kz/pack.ts", "content/packs/kz/glossary.ts"],
        issues: [281],
        note: "слой kz — черновик (draft) до вычитки Влада",
      },
    },
  },
  ko: {
    native: "한국어",
    ru: "корейский",
    script: "Kore",
    layers: {
      ui: {
        status: "beta",
        listed: true,
        flag: "i18n_v1",
        files: ["lib/i18n/dict/ko.ts", "lib/i18n/dict/ko"],
        issues: [1176, 1201, 1270],
        note: "Л1b: полный словарь (해요체), не вычитан носителем; новые ключи после 16.12 — по-русски до догонки (npm run i18n:coverage)",
      },
      spoken: {
        status: "beta",
        listed: true,
        flag: "spoken_ko",
        files: ["lib/interview/start-choices.ts", "lib/book/assemble/origin.ts", "prompts/transcribe.ko.md", "lib/pipeline/steps/transcribe.ts"],
        issues: [1201, 1423],
        note: "Л8d (решение Данила 18.12): «По-корейски» на /start и в листе «Вопросы» за spoken_ko; оригинал главы — корейский (лестница book_native, как en / uk); Л9b (#1423): расшифровка ko — languageHint ko + prompts/transcribe.ko.md (Claude, вычитка — Влад), вопросы и голос — за spoken_ko; живые записи с носителем — до включения; корё мар — отдельный язык koryo",
      },
      questions: {
        status: "beta",
        flag: "spoken_ko",
        files: [
          "content/packs/general/questions.ts",
          "content/packs/koryo/pack.ts",
          "content/packs/ua/pack.ts",
          "content/packs/kz/pack.ts",
          "lib/interview/question-line.ts",
          "content/questions/ko-review.md",
          "lib/voice/library-texts.ts",
        ],
        issues: [1201, 1345, 1365, 1409],
        note: "тексты ko есть — второй строкой под вопросом у семей с корейским в книге; Л3c: голос — клипы библиотеки на staging (voice-library), в прод не перенесён; Л8d: рассказчику «По-корейски» (spoken_ko) вопросы — по-корейски; слои ua и kz (A-19) — тексты Claude, вычитка носителями",
      },
      book: {
        status: "on",
        listed: true,
        files: ["prompts/translate.ko.md", "eval/back_translate.md", "content/packs/koryo/glossary.ts", "docs/glossary.md", "eval/kr-check.ts"],
        note: "RU + KR — продукт с MLP; носителя в команде нет, норма — docs/glossary.md",
        native: { default: "off", ceiling: "on", note: "Л2b-2 (#1305): промпт prompts/assemble.ko.md и проверки главы по языку есть; eval «Языки двумя путями» 16.12 — ворота пройдены; сборка — маршрут assemble:ko (Flash первым, #1332). Л3b: потолок on — включает Данил кнопкой в /admin/languages по воротам (носители, пилот); Л8d: рассказ по-корейски — за spoken_ko, лестница та же, что у en / uk" },
      },
      pdfFonts: {
        status: "on",
        files: ["public/fonts/NotoSerifKR-Regular.ttf", "public/fonts/NotoSerifKR.syllables.txt", "public/fonts/tale/GowunBatang-Regular.ttf"],
        note: "NotoSerifKR — 2 350 слогов (нарезка)",
      },
      culture: { status: "on", pack: "koryo", files: ["content/packs/koryo/pack.ts", "content/packs/koryo/glossary.ts"] },
    },
  },
  koryo: {
    native: "Корё мар",
    ru: "корё мар",
    script: "Cyrl",
    layers: {
      ui: { status: "off", files: [] },
      spoken: {
        status: "on",
        listed: true,
        files: ["prompts/transcribe.md", "content/packs/koryo/glossary.ts"],
        note: "только вместе с ru (ru + корё мар — умолчание базы); слова корё мар — подсказки расшифровке",
      },
      questions: { status: "off", files: [], note: "вопросы на корё мар не пишем: рассказчику их задают по-русски" },
      book: { status: "off", files: [], note: "не язык книги: слова корё мар живут внутри ru / ko по глоссарию" },
      pdfFonts: { status: "off", files: [], note: "не нужен: нет книги на корё мар" },
      culture: { status: "on", pack: "koryo", files: ["content/packs/koryo/pack.ts", "content/packs/koryo/glossary.ts"] },
    },
  },
  uk: {
    native: "Українська",
    ru: "украинский",
    script: "Cyrl",
    layers: {
      ui: {
        status: "beta",
        listed: true,
        flag: "i18n_v1",
        files: ["lib/i18n/dict/uk.ts", "lib/i18n/dict/uk"],
        issues: [1203, 1270],
        note: "Л1b: полный словарь (на «ви»), не вычитан носителем; новые ключи после 16.12 — по-русски до догонки (npm run i18n:coverage)",
      },
      spoken: {
        status: "beta",
        listed: true,
        flag: "spoken_uk",
        files: ["prompts/transcribe.uk.md", "eval/asr-cases.ts"],
        issues: [1203, 1309],
        note: "Л2d: «По-украински» на /start вместе с пакетом ua; украинские слова в русском рассказе — по-прежнему spoken_mixed",
      },
      questions: {
        status: "beta",
        flag: "spoken_uk",
        files: ["content/packs/general/questions.ts", "content/packs/koryo/pack.ts", "content/packs/ua/pack.ts", "content/packs/kz/pack.ts", "lib/voice/library-texts.ts"],
        issues: [1203, 1309, 1345, 1365, 1409],
        note: "Л2d: тексты uk (на «ви») у всех 45 вопросов и у слоя ua; Л8d (A-19): слой koryo по-украински — тексты Claude, вычитка носителями; Л3c: самовычитка (scripts/lang-lint.ts), голос — клипы библиотеки на staging (voice-library), в прод не перенесён; Л4c: на экране записи — голосом; слой kz (7 вопросов) и «Рецепт семьи» (Л5a) — тексты Claude, вычитка носителями (#1365)",
      },
      book: {
        status: "beta",
        listed: true,
        flag: "book_any_lang",
        files: ["prompts/translate.uk.md", "prompts/translate.pair.md"],
        issues: [1203, 1307],
        note: "Л2b-1: перевод с языка оригинала (translate.uk.md), не вычитан носителем; глава на украинском рассказе — по лестнице lang_stages",
        native: { default: "off", ceiling: "on", note: "Л2b-2 (#1305): промпт prompts/assemble.uk.md и проверки главы по языку есть; eval «Языки двумя путями» 16.12 — ворота пройдены. Л3b: потолок on — включает Данил кнопкой в /admin/languages по воротам (носители, пилот)" },
      },
      pdfFonts: { status: "on", files: ["public/fonts/NotoSerif-Regular.ttf"], note: "П3 (#1203, аудит Л7): Ґ Є І Ї проверены сборкой PDF — lib/book/pdf/any.test.ts (uk | ru, «Ґанок, Єва, їжак») и матрица eval/parity/book.test.ts (uk, uk | ko)" },
      culture: {
        status: "beta",
        pack: "ua",
        flag: "spoken_uk",
        files: ["content/packs/ua/pack.ts"],
        issues: [281, 1309],
        note: "Л2d: слой ua заполнен (draft до согласования с Владом и вычитки носителем); на /start — с флагом spoken_uk",
      },
    },
  },
  tr: {
    native: "Türkçe",
    ru: "турецкий",
    script: "Latn",
    layers: {
      ui: {
        status: "beta",
        listed: true,
        flag: "lang_tr",
        files: ["lib/i18n/dict/tr.ts"],
        note: "ТР1 (решение Данила 19.12): шестой язык, в переключателе — только с флагом lang_tr (и i18n_v1); словарь на «Siz» — ТР1 PR 2, без вычитки носителем",
      },
      spoken: {
        status: "beta",
        listed: true,
        flag: "spoken_tr",
        files: ["lib/interview/start-choices.ts", "prompts/transcribe.tr.md", "eval/asr-cases.ts"],
        issues: [1540],
        note: "ТР2: «Türkçe» на /start и в листе «Вопросы» (spoken_tr), расшифровка prompts/transcribe.tr.md + подсказка языка tr, правила интервью без ИИ (отказ, да / нет, годы словами, родство, «детей нет»); живых записей носителей нет — beta",
      },
      questions: {
        status: "beta",
        flag: "spoken_tr",
        files: [
          "content/packs/general/questions.ts",
          "content/packs/koryo/pack.ts",
          "content/packs/kz/pack.ts",
          "content/packs/ua/pack.ts",
          "content/packs/tr/pack.ts",
          "content/questions/recipe.ts",
          "lib/interview/phrases/catalog.ts",
          "lib/voice/library-texts.ts",
        ],
        issues: [1540, 1544],
        note: "ТР2: тексты tr (на «Siz») у всех 45 вопросов костяка, слоёв koryo / kz / ua, «Рецепта семьи» и фраз движка — Claude, вычитка носителем (система Н); ТР4: голос — клипы библиотеки на staging (voice-library), в прод не перенесён; на экране записи и в «Рецепте семьи» — голосом (как en / uk)",
      },
      book: {
        status: "beta",
        listed: true,
        flag: "lang_tr",
        files: ["lib/i18n/languages.ts", "prompts/translate.tr.md", "prompts/translate.pair.md", "prompts/assemble.tr.md"],
        note: "ТР1: в списке кода (BookLang); выбор языка книги — только с флагом lang_tr. ТР3: перевод на tr (translate.tr.md) и с tr на любой язык (translate.pair.md), уровень книги, древо, сказка и PDF на tr; тексты Claude, не вычитаны носителем",
        native: { default: "off", ceiling: "pilot", note: "ТР3: промпт prompts/assemble.tr.md и проверки главы по языку (lang-rules tr: числа словами, родство и старшинство) есть; eval «Языки двумя путями» — 2 персонажа tr; сборка — маршрут assemble:tr (Flash первым, Х2, решение Данила 19.12); потолок pilot — включает Данил в /admin/languages по воротам (носители)" },
      },
      pdfFonts: { status: "beta", files: ["public/fonts/NotoSerif-Regular.ttf"], note: "ТР1: ç ğ ı İ ö ş ü — проверка шрифтов книги и сказки в PR 2" },
      culture: {
        status: "beta",
        pack: "tr",
        flag: "spoken_tr",
        files: ["content/packs/tr/pack.ts"],
        issues: [1889],
        note: "А5: слой tr — праздники, кухня, обряды (draft до вычитки носителем); на /start — с флагом spoken_tr, предлагаем при рассказе на турецком или стране TR, сами не добавляем",
      },
    },
  },
} as const satisfies Readonly<Record<string, LanguageDef>>;

type Registry = typeof LANGUAGES;
/** Код языка реестра. */
export type LangCode = keyof Registry;

/** Языки, которые стоят в списке кода слоя (`listed`). Из этого типа выводятся BookLang, SpokenLang, Locale. */
export type ListedLang<L extends Layer> = {
  [C in LangCode]: Registry[C]["layers"][L] extends { readonly listed: true } ? C : never;
}[LangCode];

export const LANG_CODES = Object.keys(LANGUAGES) as LangCode[];

const DEFS: Readonly<Record<LangCode, LanguageDef>> = LANGUAGES;

export function isLangCode(v: unknown): v is LangCode {
  return typeof v === "string" && Object.prototype.hasOwnProperty.call(LANGUAGES, v);
}

export function language(code: LangCode): LanguageDef {
  return DEFS[code];
}

/** Слой языка. */
export function layerOf(code: LangCode, layer: Layer): LayerDef {
  return DEFS[code].layers[layer];
}

/** Статус слоя языка; незнакомый код — off. */
export function layerStatus(code: string, layer: Layer): LayerStatus {
  return isLangCode(code) ? DEFS[code].layers[layer].status : "off";
}

/**
 * Языки в списке кода слоя, в порядке реестра — непустой кортеж для z.enum. Это значения старых enum
 * (BOOK_LANGS, LOCALES…): менять их — только вместе с поведением слоя.
 */
export function listedLanguages<L extends Layer>(layer: L): readonly [ListedLang<L>, ...ListedLang<L>[]] {
  const out = LANG_CODES.filter((c) => DEFS[c].layers[layer].listed) as ListedLang<L>[];
  if (!out.length) throw new Error(`languages: в слое ${layer} нет ни одного языка`);
  return out as unknown as readonly [ListedLang<L>, ...ListedLang<L>[]];
}

/**
 * Языки слоя по статусу, в порядке реестра. Без `status` — всё, что не off (есть или скоро).
 * Для таблицы на сайте: `languagesFor("book", "on")` — «есть», `"beta"` — «есть» с включённым флагом слоя, иначе «скоро», `"off"` — «готовим».
 */
export function languagesFor(layer: Layer, status?: LayerStatus | readonly LayerStatus[]): LangCode[] {
  const want: readonly LayerStatus[] = status === undefined ? ["beta", "on"] : typeof status === "string" ? [status] : status;
  return LANG_CODES.filter((c) => want.includes(DEFS[c].layers[layer].status));
}

const RANK: Record<LayerStatus, number> = { off: 0, beta: 1, on: 2 };

function atLeast(code: string, layer: Layer, min: Exclude<LayerStatus, "off">): boolean {
  return RANK[layerStatus(code, layer)] >= RANK[min];
}

/** Можно ли рассказывать на языке (слой spoken не off; `min: "on"` — только проверенное). Незнакомый код — false. */
export function canTell(code: string, min: Exclude<LayerStatus, "off"> = "beta"): boolean {
  return atLeast(code, "spoken", min);
}

/** Можно ли получить книгу на языке (слой book не off; `min: "on"` — только проверенное). Незнакомый код — false. */
export function canBook(code: string, min: Exclude<LayerStatus, "off"> = "beta"): boolean {
  return atLeast(code, "book", min);
}

/**
 * ТР4: у языка есть голос вопросов — ru всегда; иначе слой «вопросы» реестра ссылается на файл голоса lib/voice/*
 * (kk — lib/voice/kk.ts; ko, en, uk, tr — lib/voice/library-texts.ts). Чистая функция без server-only: её читают
 * библиотека голоса (voicedLangs) и оплата «Книги вслух» (#1524). Незнакомый код — false.
 */
export function hasVoice(code: string): boolean {
  if (code === "ru") return true;
  return isLangCode(code) && DEFS[code].layers.questions.files.some((f) => f.startsWith("lib/voice/"));
}

/** ТР4: языки с голосом вопросов, в порядке реестра (ru первым). */
export function voiceLangs(): LangCode[] {
  return LANG_CODES.filter(hasVoice);
}

/**
 * З1 (#5): языки рассказа с голосом вопросов, которые семье сейчас можно выбрать, — без ru: голос в реестре (hasVoice), слой
 * spoken не off и его флаг (spoken_<язык>) включён. Отсюда — ▶ образцы листа «Вопросы» на экране записи и карточки /start:
 * новый язык с голосом не требует правки списков. Порядок — реестра.
 */
export function voicedSpokenLangs(on: (flag: FlagName) => boolean): LangCode[] {
  return LANG_CODES.filter((c) => {
    if (c === "ru" || !hasVoice(c)) return false;
    const spoken = DEFS[c].layers.spoken;
    return spoken.status !== "off" && (!spoken.flag || on(spoken.flag));
  });
}

/**
 * #1676: язык вопросов — язык рассказа (spoken в списке кода), на котором вопросы пишут (слой questions не off): ru, en, kk, ko,
 * uk, tr. У корё мар слой вопросов off — рассказчика спрашивают по-русски. Новый язык попадает сюда из реестра, без правки списков.
 */
export type AskLangCode = {
  [C in ListedLang<"spoken">]: Registry[C]["layers"]["questions"] extends { readonly status: "off" } ? never : C;
}[ListedLang<"spoken">];

/** #1676: на этом языке рассказа задают вопросы? Составные id («ru,kk»), корё мар и незнакомый код — false. */
export function isAskLang(code: string): code is AskLangCode {
  return isLangCode(code) && DEFS[code].layers.spoken.listed === true && DEFS[code].layers.questions.status !== "off";
}

/** #1676: языки вопросов в порядке реестра. */
export function askLangs(): AskLangCode[] {
  return LANG_CODES.filter(isAskLang) as AskLangCode[];
}

/** Языки интерфейса (= LOCALES: ru · en · kk · ko · uk; Л1b — у всех полный словарь, ui ≥ beta, за флагом i18n_v1). */
export function uiLocales(): readonly [ListedLang<"ui">, ...ListedLang<"ui">[]] {
  return listedLanguages("ui");
}

/**
 * Л2b-1: ступень языка в коде (умолчание и потолок лестницы). ru — язык «через», всегда on; язык без слоя book — off/off.
 */
export function nativeStageDef(code: string): NativeStageDef {
  if (code === "ru") return { default: "on", ceiling: "on" };
  if (!isLangCode(code)) return { default: "off", ceiling: "off" };
  return DEFS[code].layers.book.native ?? { default: "off", ceiling: "off" };
}

/** Культурный пакет языка (content/packs/<id>); null — у языка своего пакета нет. */
export function culturePackOf(code: string): string | null {
  return isLangCode(code) ? (DEFS[code].layers.culture.pack ?? null) : null;
}

// ── Матрица для docs/LANGUAGES.md (тест сверяет блок в документе с реестром) ─────────────────────────────────

const MARK: Record<LayerStatus, string> = { on: "✅ on", beta: "🧪 beta", off: "— off" };

export const LAYER_TITLES: Readonly<Record<Layer, string>> = {
  ui: "Интерфейс",
  spoken: "Рассказ",
  questions: "Вопросы",
  book: "Книга",
  pdfFonts: "Шрифты PDF",
  culture: "Культура",
};

/** Таблица «язык × слой» в Markdown — блок между маркерами в docs/LANGUAGES.md. */
export function languageMatrixMarkdown(): string {
  const head = `| Язык | ${LAYERS.map((l) => `${LAYER_TITLES[l]} \`${l}\``).join(" | ")} |`;
  const sep = `| --- | ${LAYERS.map(() => "---").join(" | ")} |`;
  const rows = LANG_CODES.map((c) => {
    const d = DEFS[c];
    const cells = LAYERS.map((l) => {
      const x = d.layers[l];
      return x.flag ? `${MARK[x.status]} · \`${x.flag}\`` : MARK[x.status];
    });
    return `| \`${c}\` ${d.native} | ${cells.join(" | ")} |`;
  });
  return [head, sep, ...rows].join("\n");
}
