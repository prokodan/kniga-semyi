// Контракт ИИ: шаги, входы и выходы. Владелец — Z6 (меняет только Z6, Z2 предлагает в PR).
// Каждый шаг вызывается через роутер: ai.run(step, input). Модели напрямую не вызываем.
import { z } from "zod";
import { listedLanguages } from "@/lib/i18n/languages";
import { LIFE_BLOCKS, type BookLang } from "@/lib/types";

export const AI_STEPS = [
  "transcribe",
  "edit",
  "translate",
  "completeness",
  "next_question",
  "tale",
  // #470 / TALES §4 (флаг tales_v2): «Сказка 2.0» — аллегория ~10 страниц с моралью, свой промпт prompts/tale_v2.md.
  "tale_v2",
  "illustrate",
  "persona_reply",
  // Оценка качества (I11, только eval): судья голоса и обратный перевод KR→RU другой моделью.
  "judge",
  "back_translate",
  // #352 (v2 Q1): банк проверок контура качества — вымышленные личности и тексты с нюансами (только /admin/quality, staging).
  "quality_generate",
  // #354 (v2 Q3): разбор отзывов проверяющих → находки по компонентам (только /admin/quality, staging).
  "quality_analyze",
  // #478 (контур качества B): оценщик «живая речь» для текстов банка — звучит ли текст как устный рассказ пожилого
  // человека (1–5 + причина). Дешёвый шаг (Flash-Lite), кэш по тексту; только /admin/quality и quality-run (staging).
  "quality_bank_check",
  // #447 (сборщик книги 2.0, docs/v2/BOOK_ASSEMBLER.md §3.4, флаг book_assembler): глава = раздел одним связным текстом из историй.
  "assemble",
  // #572 (флаг question_voice): озвучка вопросов интервью одним голосом. tts — текст → аудио (WAV) в Storage (lib/voice),
  // pronounce — ударение в именах и местах словаря семьи для русского голоса (дешёвый шаг, кэш ai_cache).
  "tts",
  "pronounce",
  // #614 (флаг tales_v2, вариант Б): план «Сказки 2.0» до текста — герои-звери, ОДНА цель, 3 препятствия, 10 шагов-страниц,
  // у шага — история-опора и черта рассказчика, мораль (prompts/tale_plan.md). План проверяет код (lib/tale/plan.ts),
  // текст пишет tale_v2 строго по плану. Отдельный шаг — свой маршрут, своя строка расхода и свои ≤ 35 с на попытку.
  "tale_plan",
  // ОТК #609 (решение Данила 03.12): попарный судья «глава против рассказов» — он решает показ главы под подфлагом
  // judge_pairwise. Отдельный шаг — свой маршрут (gpt-5.4 первым, gpt-5.4-mini запасным), своя строка расхода и свой
  // кэш; рубрика «Связность» и оценщик книги остаются на шаге judge (gpt-5.4-mini) — их пороги откалиброваны на нём.
  // Вход и ответ — как у judge (поле pairwise), промпт — prompts/judge-pairwise.md.
  "judge_pairwise",
  // #677 C.5 (флаг multi_topic, вторая очередь): метки слов в аудио рассказа — секунды начала и конца куска, который
  // сборщик перенёс в другую главу (плеер главы играет кусок исходного файла). OpenAI whisper-1, verbose_json + слова;
  // только для историй с перенесёнными кусками. Не текстовый шаг: prompts/align.md модели не отправляется (версия шага).
  "align",
  // #711 (флаг multi_topic): разметка длинного ответа по всем главам отдельным шагом — проверка полноты (Flash-Lite)
  // на монолог размечала треть пунктов золота. Свой промпт prompts/touch.md, свой маршрут (модель сильнее Flash-Lite),
  // своя строка расхода и свой кэш. Идёт параллельно с completeness; ответа интервью не задерживает.
  "touch",
  // asr_v2 (флаг asr_v2): вторая расшифровка того же аудио — для книги. Живая (transcribe, Flash-Lite) уже отдана диалогу;
  // эта идёт фоном до edit сильнее моделью и с контекстом: вопрос, 2–3 прошлых ответа, hints, словарь семьи. Ответ — текст
  // и до 5 сомнительных мест (stories.asr_unsure). Свой промпт prompts/transcribe_book.md, свой маршрут и своя строка расхода.
  "transcribe_book",
  // Чат D (флаг chapter_polish): «литературная запись» главы — после сборки и показа главой, до перевода. Строго по фактам
  // исходной главы, свободно по форме: порядок, повторы, «а / ну / значит», абзацы по темам (prompts/polish.md). Ответ
  // проверяет код (lib/book/assemble/polish.ts) и судья фактов — шаг judge с полем `polish` (prompts/judge-polish.md).
  "polish",
  // Д8b (#1263, флаг family_recipe_v2): блок «Рецепт семьи» — ответы рассказчика (3–4 вопроса) раскладываются в карточку
  // FamilyRecipe: блюдо, кто готовил, продукты, шаги — только слова рассказчика. Ответ проверяет код (recipeOutsideWords:
  // слово не из рассказа → карточки нет) и порог уверенности. Дешёвая модель, как у сборщика; промпт — prompts/recipe.extract.md.
  "recipe_extract",
  // Г4 (#1634, правка Z6 разрешена Данилом): «звучит как носитель» — оценка дубля БИБЛИОТЕКИ озвучки (общие фразы, не записи
  // семей) моделью, принимающей аудио: язык, на котором прозвучало, оценка 1–5 и проблемы (акцент, ударение…). Ловит то, чего
  // не ловит проверка Г2 (распознавание): русский акцент при верных словах. Только подсказка — повтор синтеза не делает.
  // Свой промпт prompts/voice_judge.md, свой маршрут (Gemini Flash), своя строка расхода и свой кэш (ai_cache по хэшу входа).
  "voice_judge",
] as const;
export type AiStep = (typeof AI_STEPS)[number];

/** #230: языки текстов главы (= BookLang в lib/types) — слой book реестра lib/i18n/languages.ts (Д1c). */
export const BOOK_LANGS = listedLanguages("book") satisfies readonly BookLang[];
/**
 * Пары, для которых промпт языка написан под этот оригинал (prompts/translate.<to>.md как есть). #231 (L1): ru → kk и
 * kk → ru — за флагом lang_kk. Вход этих пар, промпт и ключ ai_cache — как до Л2b-1.
 */
export const NATIVE_TRANSLATE_PAIRS: readonly (readonly [BookLang, BookLang])[] = [
  ["ru", "ko"],
  ["ru", "kk"],
  ["kk", "ru"],
];
/**
 * Л2b-1 (#1307, флаг book_any_lang): перевод с любого языка книги на любой — один путь translate(from, to). Промпт —
 * правила языка назначения prompts/translate.<to>.md; для пар не из NATIVE_TRANSLATE_PAIRS к нему дописывается
 * prompts/translate.pair.md («с какого / на какой»: from и to во входе). Пара из одного языка — не перевод.
 */
export const TRANSLATE_PAIRS: readonly (readonly [BookLang, BookLang])[] = BOOK_LANGS.flatMap((f) => BOOK_LANGS.filter((t) => t !== f).map((t) => [f, t] as const));

export function isNativeTranslatePair(from: BookLang, to: BookLang): boolean {
  return NATIVE_TRANSLATE_PAIRS.some(([f, t]) => f === from && t === to);
}
export const DEFAULT_TRANSLATE_PAIR = { from: "ru", to: "ko" } as const satisfies { from: BookLang; to: BookLang };

export function isTranslatePair(from: BookLang, to: BookLang): boolean {
  return TRANSLATE_PAIRS.some(([f, t]) => f === from && t === to);
}

/**
 * Вход шага translate для пары from → to. Для ru → ko пару не пишем — вход (и ключ кэша) как до v2.
 * Пара без промпта — ошибка: перевод на язык, к которому мы не готовы, не должен молча уйти в корейский промпт.
 */
export function translateInput<T extends Omit<AiInput<"translate">, "from" | "to">>(
  from: BookLang,
  to: BookLang,
  input: T,
): T & { from?: BookLang; to?: BookLang } {
  if (!isTranslatePair(from, to)) throw new Error(`Перевод ${from} → ${to} пока не поддерживается`);
  if (from === DEFAULT_TRANSLATE_PAIR.from && to === DEFAULT_TRANSLATE_PAIR.to) return input;
  return { ...input, from, to };
}

// vertex (#632) — Google Vertex AI по сервисному аккаунту; умеет только tts
export const AI_PROVIDERS = ["mock", "gemini", "openai", "vertex"] as const;
export type AiProviderName = (typeof AI_PROVIDERS)[number];

const lifeBlock = z.enum(LIFE_BLOCKS);
const nullToUndefined = (v: unknown) => (v === null ? undefined : v);
const fact = z.object({
  type: z.enum(["person", "place", "date", "event"]),
  value: z.string(),
  // Модели (Gemini, OpenAI) часто пишут "year": null / "relation": null — это «нет данных», а не ошибка.
  // Без этого 8 из 10 глав kim падали на проверке схемы (V1, PR #38). В выходе null → undefined.
  year: z.preprocess(nullToUndefined, z.number().int().optional()),
  relation: z.preprocess(nullToUndefined, z.string().optional()),
});

const FACT_TYPES: Record<string, "person" | "place" | "date" | "event"> = {
  person: "person", people: "person", human: "person", name: "person", человек: "person", люди: "person",
  place: "place", location: "place", city: "place", место: "place",
  date: "date", year: "date", time: "date", дата: "date", год: "date",
  event: "event", событие: "event",
};

/**
 * Один битый факт не должен ронять всю историю (#498: в eval сборщика 8 историй из ≈ 340 не прошли схему edit — у факта
 * не было `value`, `value` был числом-годом или `type` был не из списка — и история выпадала из главы целиком). Приводим:
 * `value` число → строка; `value` нет, а год есть → год строкой; `type` — синоним или «event»; `year` строкой → число;
 * факт, который не привести (не объект, без значения), отбрасываем. Правильные факты проходят без изменений.
 */
/**
 * asr_v2: сомнительные места книжной расшифровки — мягко. Не массив / мусор — []; без heard — выбрасываем; поля — строки,
 * обрезаны (heard / suggestion ≤ 120, reason ≤ 300, sentence ≤ 600); не больше 5 (stories.asr_unsure).
 */
export function asrUnsureList(v: unknown): unknown {
  if (!Array.isArray(v)) return [];
  const str = (x: unknown, n: number) => (typeof x === "string" ? x.trim().slice(0, n) : "");
  return v
    .filter((x): x is Record<string, unknown> => Boolean(x) && typeof x === "object")
    .map((x) => ({ heard: str(x.heard, 120), suggestion: str(x.suggestion, 120), reason: str(x.reason, 300), sentence: str(x.sentence, 600) }))
    .filter((x) => x.heard)
    .slice(0, 5);
}

export function tolerantFacts(v: unknown): unknown {
  if (!Array.isArray(v)) return v;
  const out: unknown[] = [];
  for (const raw of v) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) continue;
    const f = { ...(raw as Record<string, unknown>) };
    if (typeof f.year === "string" && /^\d{4}$/.test(f.year.trim())) f.year = Number(f.year.trim());
    if (typeof f.year === "number" && !Number.isInteger(f.year)) f.year = Math.round(f.year);
    if (f.year !== null && f.year !== undefined && typeof f.year !== "number") delete f.year;
    if (typeof f.value === "number") f.value = String(f.value);
    if ((typeof f.value !== "string" || !f.value.trim()) && typeof f.year === "number") f.value = String(f.year);
    if (typeof f.value !== "string" || !f.value.trim()) continue;
    f.type = FACT_TYPES[String(f.type ?? "").trim().toLowerCase()] ?? "event";
    if (f.relation !== null && f.relation !== undefined && typeof f.relation !== "string") delete f.relation;
    out.push(f);
  }
  return out;
}

/**
 * #446 (флаг book_assembler, docs/v2/BOOK_ASSEMBLER.md §3.2): интервью по костяку главы — что движок знает о кандидатах
 * следующего вопроса. Задано — промпт prompts/next_question.v2.md (completeness с next — completeness.nextv2.md) и в ответе
 * `text` — формулировка вопроса. Не задано — вход, промпт и ключ ai_cache как до #446.
 */
const spineNext = z.object({
  /** Пол рассказчика (storytellers.gender, #415) — род глаголов в формулировке; нет — нейтрально */
  gender: z.enum(["f", "m"]).optional(),
  /** По кандидату: пункт костяка, что пусто, что уже известно (вплести, не спрашивать), как спрашивать */
  questions: z
    .array(
      z.object({
        id: z.string(),
        item: z.string().max(200),
        level: z.enum(["must", "nice"]),
        empty: z.array(z.string().max(120)).max(8).optional(),
        known: z.array(z.string().max(200)).max(8).optional(),
        note: z.string().max(400).optional(),
      }),
    )
    .max(12),
  /** Известное из других глав (место рождения, имена, место работы) — не переспрашивать, можно сослаться */
  facts: z.array(z.string().max(200)).max(30).optional(),
});

/**
 * #446 (флаг book_assembler): слоты костяка для проверки полноты. Задано — промпт prompts/completeness.v2.md
 * (с next — completeness.nextv2.md), в ответе `slots` (что заполнилось из ответа) и `unsure` (неуверенное имя или место).
 * Не задано — вход, промпт и ключ ai_cache как до #446.
 */
const spineSlots = z.object({
  gender: z.enum(["f", "m"]).optional(),
  /** Открытые слоты: id «R3.name», подпись «имя мамы» */
  slots: z.array(z.object({ id: z.string().max(40), label: z.string().max(120) })).max(40),
  /** Уже известно (эта и другие главы) — не спрашивать повторно */
  known: z.array(z.string().max(200)).max(40).optional(),
  /** Как уточнять: «рецепт — хотя бы одно уточнение по шагам», «детей нет — без уточнений», «бережно» */
  note: z.string().max(400).optional(),
});

/**
 * Л2a (флаг interview_lang_full, #1279): язык вопросов рассказчика ≠ ru — мостик (bridge / next.bridge) и уточнение
 * (followup) модель пишет сразу на этом языке: к промпту дописывается prompts/<шаг>.<lang>.md (promptAddenda).
 * Формулировка вопроса (`text`) остаётся по-русски — движок сверяет её с банком. Не задано (ru) — вход, промпт и ключ
 * ai_cache как до Л2a.
 */
const interviewLang = z.enum(["kk", "ko", "en", "uk", "tr"]); // ТР2 (#1540): + tr (spoken_tr)

/**
 * #677 A (флаг multi_topic): открытые пункты костяка семьи по ВСЕМ главам — что ещё задел длинный ответ. Компактно и
 * стабильно (порядок костяка), чтобы работал кэш. Не задано — вход, промпт и ключ ai_cache как раньше.
 */
const spineAllItem = z.object({
  /** Пункт костяка: «Y6» */
  id: z.string().max(12),
  /** Основной вопрос пункта в банке: «youth-06» */
  questionId: z.string().max(40).optional(),
  /** Глава пункта */
  block: lifeBlock,
  /** Заголовок пункта: «Свадьба» */
  title: z.string().max(80),
  /** Минимум пункта, ≤ 60 знаков */
  minimum: z.string().max(60),
});

/** Схемы входов: роутер валидирует вход до вызова провайдера. */
/**
 * #470: явные поля сказки (общая база #466) — к кому обращаться, пол рассказчика, нужен ли финал «герой — твоя бабушка»,
 * внешность людей на картинках (английская строка из культурного пакета семьи и древа — lib/tale/base.ts).
 */
const taleExplicit = {
  grandchildren: z.array(z.string()).max(12).optional(),
  gender: z.enum(["f", "m"]).nullable().optional(),
  finale: z.boolean().optional(),
  appearance: z.string().optional(),
};

// Вход оценщика (шаги judge и judge_pairwise — одна форма: попарному судье нужно только поле `pairwise`).
const judgeInput = z
    .object({
      storytellerName: z.string(),
      /** Манера речи рассказчика (из персонажа) — эталон «голоса» */
      manner: z.string(),
      /** Главы для оценки голоса; пусто — только при `golden` (#256) */
      chapters: z
        .array(
          z.object({
            id: z.string(),
            transcript: z.string().min(1),
            text_ru: z.string().min(1),
            /**
             * #426: вопросы интервью — те же пары «вопрос → ответ», что у edit v2 (основной вопрос и уточнения). Есть —
             * судья не считает связку из слов вопроса выдумкой. Нет — вход судьи как до #426.
             */
            questionText: z.string().max(400).optional(),
            followups: z
              .array(z.object({ followupQuestion: z.string().max(400), answer: z.string().min(1) }))
              .max(12)
              .optional(),
          }),
        )
        .max(20),
      /**
       * #256: сверка с золотым набором носителей — какой перевод ближе по смыслу к правке носителя (промпт
       * eval/judge.golden.md). x / y — два перевода абзаца в случайном порядке (один — тот, что правил носитель,
       * другой — новый). Только eval, ≤ 8 абзацев на пару.
       */
      golden: z
        .object({
          pair: z.string(),
          items: z
            .array(z.object({ id: z.string(), source: z.string().min(1), gold: z.string().min(1), x: z.string().min(1), y: z.string().min(1) }))
            .min(1)
            .max(8),
        })
        .optional(),
      /**
       * #425 (сборщик 2.0, docs/v2/BOOK_ASSEMBLER.md §3.5): «Связность 1–5» — глава (раздел) так, как её читает читатель,
       * и её истории с уточнениями «вопрос → ответ». Промпт eval/judge.coherence.md; модель — маршрут judge (не та, что
       * собирала главу). Только eval.
       */
      coherence: z
        .object({
          chapters: z
            .array(
              z.object({
                id: z.string(),
                title: z.string(),
                text: z.string().min(1),
                stories: z
                  .array(
                    z.object({
                      id: z.string(),
                      question: z.string(),
                      answer: z.string(),
                      followups: z.array(z.object({ question: z.string(), answer: z.string() })).max(8).default([]),
                    }),
                  )
                  .min(1)
                  .max(20),
              }),
            )
            .min(1)
            .max(8),
        })
        .optional(),
      /**
       * #541 («Сказка 2.0», только eval): сюжет сказки — «сказка с одной целью героя» или «биография в масках»
       * (пересказ жизни по порядку). Оценщик видит сказку (план, страницы с номером главы-опоры `source`) и главы, по
       * которым она написана, — заодно сверяет опору страниц. Промпт eval/judge.tale.md; модель — не та, что писала.
       */
      tale: z
        .object({
          id: z.string(),
          title: z.string(),
          moral: z.string().default(""),
          plan: z.object({ goal: z.string(), trial: z.string().default(""), steps: z.array(z.string()).max(6).default([]) }).optional(),
          pages: z.array(z.object({ n: z.number().int().min(1), text: z.string().min(1), source: z.number().int().nullable() })).min(1).max(14),
          /** Главы входа сказки по порядку (номер = `source` страницы); текст — начало главы */
          stories: z.array(z.object({ n: z.number().int().min(1), title: z.string(), text: z.string() })).min(1).max(14),
        })
        .optional(),
      /**
       * ОТК (docs/v2/QUALITY_OTK.md §3, подфлаг judge_pairwise): попарное сравнение «глава против рассказов по
       * отдельности». a / b — два варианта одного раздела (какой из них глава, судья не знает — lib/otk/pairwise.ts
       * зовёт дважды, в порядках A/B и B/A); stories — что рассказчик сказал. Промпт prompts/judge-pairwise.md.
       */
      pairwise: z
        .object({
          id: z.string(),
          title: z.string(),
          a: z.string().min(1),
          b: z.string().min(1),
          stories: z
            .array(
              z.object({
                id: z.string(),
                question: z.string(),
                answer: z.string(),
                followups: z.array(z.object({ question: z.string(), answer: z.string() })).max(8).default([]),
              }),
            )
            .min(1)
            .max(20),
        })
        .optional(),
      /**
       * ОТК: оценщик всей книги — «читается ли как одна книга» (главы по порядку, перед главой — её связка).
       * Промпт prompts/judge-book.md. Только eval (и «Паспорт книги» в v2.5).
       */
      book: z
        .object({
          chapters: z
            .array(z.object({ id: z.string(), title: z.string(), link: z.string().default(""), text: z.string().min(1), assembled: z.boolean().default(true) }))
            .min(1)
            .max(8),
        })
        .optional(),
      /**
       * Чат D (флаг chapter_polish): судья фактов «литературной записи» — исходная глава и её отредактированный вариант.
       * Судья ищет потерянное, добавленное, изменённое и придуманное (чувства, оценки, причины, метафоры). Промпт
       * prompts/judge-polish.md; модель — не та, что редактировала (avoidModels).
       */
      polish: z
        .object({
          id: z.string(),
          title: z.string(),
          original: z.string().min(1),
          polished: z.string().min(1),
          /**
           * W2 (флаг chapter_polish): исходные рассказы главы (stories text_ru раздела + перенесённые куски). Факт, который
           * есть в рассказах, — не «новый»; запись, вернувшая слова рассказа там, где сборщик их исказил, — исправление
           * (ответ `restored`), а не расхождение. Нет поля — сверка только с главой, как раньше.
           */
          stories: z.array(z.string().max(20_000)).max(40).optional(),
        })
        .optional(),
    })
    .refine(
      (i) => i.chapters.length > 0 || i.golden !== undefined || i.coherence !== undefined || i.tale !== undefined || i.pairwise !== undefined || i.book !== undefined || i.polish !== undefined,
      "judge: нужны chapters (голос), golden (#256), coherence (#425), tale (#541), pairwise, book (ОТК) или polish",
    );

/** Л3b (#1328): подсказки языка расшифровки (вход transcribe). en / uk — рассказ целиком на этом языке. */
export const TRANSCRIBE_HINTS = ["ru", "ko", "kk", "en", "uk", "tr", "mixed"] as const; // ТР2 (#1540): + tr
export type TranscribeHint = (typeof TRANSCRIBE_HINTS)[number];

/** Г3 (#1631): языки входа шага tts (ru — русский путь, без speechConfig.languageCode). */
export const TTS_LANGS = ["ru", "kk", "ko", "en", "uk", "tr"] as const;
export type TtsLang = (typeof TTS_LANGS)[number];
/** Г4 (#1634): языки фраз библиотеки озвучки, которые оценивает voice_judge (ru — для калибровки). */
export const VOICE_JUDGE_LANGS = ["ru", "kk", "ko", "en", "uk", "tr"] as const;
/** Г4: проблемы дубля, которые называет судья голоса (prompts/voice_judge.md). */
export const VOICE_JUDGE_ISSUES = ["accent", "stress", "mispronounced", "wrong_language", "read_instruction", "extra_words", "cut_off", "unnatural_pause"] as const;
export type VoiceJudgeIssue = (typeof VOICE_JUDGE_ISSUES)[number];

export const inputSchemas = {
  transcribe: z.object({
    audioBase64: z.string().min(1),
    mimeType: z.string(),
    durationSec: z.number().positive().max(600),
    /**
     * Язык расшифровки. Л3b (#1328): en / uk — рассказ целиком по-английски / по-украински (Л2d, флаги spoken_en / spoken_uk;
     * раньше такие шли как mixed + spokenLangs). Новый вход — новый ключ ai_cache только у новых семей en / uk; ru / ko / kk /
     * mixed — как были.
     */
    languageHint: z.enum(TRANSCRIBE_HINTS).default("ru"),
    /** Имена, места и слова корё мар, которые могут прозвучать (карточка семьи, прошлые главы, docs/glossary.md) */
    hints: z.array(z.string().max(80)).max(150).optional(),
    /**
     * #300 (флаг spoken_kk): язык рассказа (storytellers.spoken_langs), только если в нём есть kk → промпт
     * prompts/transcribe.kk.md. Не задан — вход, промпт и ключ кэша как до #300 (ru + корё мар).
     */
    spokenLangs: z.array(z.enum(listedLanguages("spoken"))).min(1).optional(), // Д1c: = SpokenLang, слой spoken реестра
    /**
     * asr_v2 (флаг asr_v2): о чём спрашивали и конец прошлого ответа — чтобы различить похожие слова (совхоз / «Софрос»,
     * товарняк / «Торнике», году / веке). Есть — к промпту дописывается prompts/transcribe.context.md. Не задан — вход,
     * промпт и ключ кэша как до asr_v2 (тест).
     */
    context: z
      .object({
        question: z.string().max(600).optional(),
        prev: z.string().max(300).optional(),
      })
      .optional(),
  }),
  // asr_v2: вторая расшифровка для книги — то же аудио, больше контекста (prompts/transcribe_book.md)
  transcribe_book: z.object({
    audioBase64: z.string().min(1),
    mimeType: z.string(),
    durationSec: z.number().positive().max(600),
    languageHint: z.enum(["ru", "ko", "kk", "mixed"]).default("ru"),
    /** Как у transcribe: имена, места и слова семьи, первыми — звучавшие в прошлых главах */
    hints: z.array(z.string().max(80)).max(150).optional(),
    /** Вопрос, на который отвечает рассказчик (stories.question_text или вопрос банка) */
    question: z.string().max(600).optional(),
    /** 2–3 прошлых ответа рассказчика (расшифровки, новые последними), каждый ≤ 1200 знаков */
    prev: z.array(z.string().max(1200)).max(3).optional(),
    /** Словарь семьи (family_entities) — кто есть кто: люди, места, слова */
    entities: z
      .array(z.object({ kind: z.enum(["person", "place", "word"]), name: z.string().max(80), about: z.string().max(120).optional() }))
      .max(80)
      .optional(),
  }),
  edit: z.object({
    transcript: z.string().min(1),
    storytellerName: z.string(),
    questionText: z.string(),
    block: lifeBlock.nullable(),
    /** Как правильно пишутся имена и места этой семьи (карточка, прошлые главы, docs/glossary.md) */
    hints: z.array(z.string().max(80)).max(150).optional(),
    /** #102: словарь семьи (family_entities) — кто есть кто в прошлых главах: люди, места, слова корё мар */
    entities: z
      .array(z.object({ kind: z.enum(["person", "place", "word"]), name: z.string().max(80), about: z.string().max(120).optional() }))
      .max(80)
      .optional(),
    /**
     * #426 (флаг book_assembler, docs/v2/BOOK_ASSEMBLER.md §3.3): пары «уточнение → ответ». Задано — transcript только
     * основной ответ, промпт prompts/edit.v2.md. Не задано — вход, промпт prompts/edit.md и ключ ai_cache как до #426.
     */
    followups: z
      .array(z.object({ followupQuestion: z.string().max(400), answer: z.string().min(1) }))
      .max(12)
      .optional(),
    /**
     * Флаг asr_v2 (вместе с book_assembler): сомнительные места расшифровки (stories.asr_unsure, ≤ 5; бывает пустым).
     * Задано (хотя бы []) — к prompts/edit.v2.md дописывается блок prompts/edit.asr.md: редактор исправляет очевидные
     * ошибки распознавания по смыслу. Не задано — вход, промпт и ключ ai_cache как до asr_v2 (тест edit-asr.test.ts).
     */
    asr_unsure: z
      .array(z.object({ heard: z.string().min(1).max(120), suggestion: z.string().max(120), reason: z.string().max(200), sentence: z.string().max(600) }))
      .max(5)
      .optional(),
    /**
     * Л4e (#1323, флаг book_any_lang): язык рассказа — редактор пишет историю на нём же (не переводит на русский), к
     * промпту дописывается prompts/edit.native.md; ответ — те же поля (text_ru — текст истории на этом языке). Не задано
     * (и ru) — вход, промпт и ключ ai_cache как до Л4e.
     */
    lang: z.enum(BOOK_LANGS).optional(),
  }),
  translate: z.object({
    /**
     * #230: пара языков перевода. Не задана = ru → ko (как до v2): так ключ ai_cache для ru → ko прежний и готовые
     * переводы не пересчитываются; любая другая пара попадает в ключ кэша сама (входит во вход). Собирать вход — translateInput().
     */
    from: z.enum(BOOK_LANGS).optional(),
    to: z.enum(BOOK_LANGS).optional(),
    /** Текст на языке `from` (поле так называется с L0: сейчас всегда русский оригинал) */
    text_ru: z.string().min(1),
    title: z.string(),
    quote: z.string(),
    /** #102: как семья пишет имена и места по-корейски (family_entities.name_ko) — держать одно написание во всей книге */
    names: z.array(z.object({ ru: z.string().max(80), ko: z.string().max(80) })).max(80).optional(),
    /**
     * #313 (флаг lang_kk, только ru → kk): замечание к прошлой попытке перевода — что осталось не так после исправлений
     * без ИИ (хангыль, слова латиницей с заглавной, русские слова). Задано — один повтор с этим замечанием (вход другой →
     * свой ключ кэша, не тот же ответ из ai_cache). Не задано — вход и ключ кэша как раньше (ru → ko его не пишет никогда).
     */
    retry_note: z.string().min(1).max(600).optional(),
    /**
     * #447 (флаг book_assembler, §3.6): текст — глава сборщика целиком (абзацы, подзаголовки «## …», лесенка предков).
     * Задано — к промпту языка добавляется prompts/translate.chapter.md (lib/ai/prompts.ts). Не задано — вход, промпт и
     * ключ ai_cache как раньше (перевод историй не меняется).
     */
    chapter: z.literal(true).optional(),
  }),
  /**
   * #447: сборка главы (раздела) из готовых историй. Истории — уже после edit (v2), в порядке костяка (spineOrder);
   * модель связывает их в один текст от первого лица, ничего не добавляя. Ответ проверяет код (lib/book/assemble/checks.ts).
   */
  assemble: z.object({
    storytellerName: z.string(),
    /** Пол рассказчика (narratorGender) — формы глаголов в связках; null — не знаем, связки без рода */
    gender: z.enum(["f", "m"]).nullable(),
    block: lifeBlock,
    /** Название раздела: «Корни» */
    chapterTitle: z.string().max(120),
    stories: z
      .array(
        z.object({
          /** Короткий номер истории в этом вызове: s1, s2… — им модель помечает части ответа */
          id: z.string().max(8),
          /** Пункт костяка, который закрывает история («Мама», «Жеті ата») — для порядка и лесенки */
          item: z.string().max(120).optional(),
          question: z.string().max(400),
          title: z.string().max(300),
          text: z.string().min(1),
          quote: z.string().default(""),
        }),
      )
      .min(1)
      .max(24),
    /** Слова семьи и родства, как их говорит рассказчик (көке, апа, бауырсақ…) — не менять и не пояснять */
    familyWords: z.array(z.string().max(80)).max(120).optional(),
    /** Люди главы (словарь семьи и facts историй) — для правила «≤ 2 новых людей в абзаце» */
    people: z.array(z.string().max(80)).max(80).optional(),
    /**
     * #483 «один факт — один раз»: пары фраз из РАЗНЫХ историй, где код видит одного человека и общее слово
     * («s1: Көке мой шофёром работал, апа в колхозе.» ↔ «s3: Көке на полуторке работал, зерно возил.»). Подсказка модели,
     * где проверить повтор факта другими словами; решает модель (lib/book/assemble/source.ts repeatHints).
     */
    repeats: z.array(z.string().max(500)).max(8).optional(),
    /** Замечание проверок к прошлой попытке (факты, голос, перечень имён) — один повтор, свой ключ кэша */
    retry_note: z.string().min(1).max(1200).optional(),
    /**
     * Волна 3a (§3.7, флаг book_assembler): связка между главами. Задано — промпт prompts/assemble.link.md: stories — начало
     * ЭТОЙ главы одной «историей», link — как называется и чем закончилась предыдущая глава. Ответ той же формы: одна
     * часть, её text — 1–2 фразы от первого лица рассказчика (проверяет код — lib/book/level/link.ts). Не задано — вход,
     * промпт и ключ ai_cache сборки главы как раньше.
     */
    link: z.object({ previousTitle: z.string().max(120), previousEnd: z.string().min(1).max(4000) }).optional(),
    /**
     * #495 (флаг book_assembler): язык оригинала главы. kk — истории на казахском (рассказ по-казахски): к промпту
     * дописывается prompts/assemble.kk.md — глава остаётся казахской, связки — казахские. Не задан — русская глава: вход,
     * промпт и ключ ai_cache как раньше.
     * Л2b-1 (#1307, флаг book_any_lang): любой язык рассказа, кроме ru — en, uk, ko (глава на языке рассказа по лестнице
     * lang_stages); дописывается prompts/assemble.<lang>.md, если он есть (правила языков — Л2b-2). kk — как было.
     */
    lang: z.enum(BOOK_LANGS).exclude(["ru"]).optional(),
  }),
  /**
   * Чат D (флаг chapter_polish): литературная запись главы. text — глава так, как её читает читатель (readerText:
   * абзацы через пустую строку, подзаголовки строкой «## …», лесенка предков — строками через одиночный перевод строки).
   * Ответ — та же глава в письменной форме, строго по фактам (проверки — lib/book/assemble/polish.ts).
   */
  polish: z.object({
    storytellerName: z.string(),
    gender: z.enum(["f", "m"]).nullable(),
    block: lifeBlock,
    chapterTitle: z.string().max(120),
    text: z.string().min(1).max(40_000),
    /** Слова семьи и родства, как их говорит рассказчик, — не заменять и не пояснять */
    familyWords: z.array(z.string().max(80)).max(120).optional(),
    /** Написание имён из словаря семьи — единственная разрешённая правка имени */
    spellings: z.array(z.string().max(120)).max(80).optional(),
    /** Замечание проверок (код и судья фактов) к прошлой попытке — один повтор, свой ключ кэша */
    retry_note: z.string().min(1).max(1500).optional(),
  }),
  /**
   * Д8b (флаг family_recipe_v2): ответы блока «Рецепт семьи» по вопросам — как сказаны (расшифровка). lang — язык рассказа
   * (ru по умолчанию; kk — ответы по-казахски, карточка — казахскими словами рассказчика).
   */
  recipe_extract: z.object({
    answers: z
      .array(
        z.object({
          item: z.enum(["dish", "need", "steps", "when"]),
          question: z.string().max(400),
          text: z.string().max(12_000),
        }),
      )
      .min(1)
      .max(12),
    /** Л2b-2 (#1305, флаг book_any_lang): язык рассказа — любой язык книги (было ru | kk); значения только добавлены */
    lang: z.enum(BOOK_LANGS).optional(),
  }),
  completeness: z.object({
    /**
     * #105 п. 1 (флаг lang_kk): заодно выбрать следующий вопрос — тот же вход, что у next_question. Задан — промпт
     * prompts/completeness.next.md и в ответе `next`; не задан — вызов как до #105 (тот же промпт и ключ кэша).
     */
    next: z
      .object({
        storytellerName: z.string(),
        coveredBlocks: z.array(lifeBlock),
        recentAnswers: z.array(z.string()).max(5),
        candidateQuestions: z.array(z.object({ id: z.string(), block: lifeBlock, text: z.string() })).min(1),
        knownAnswers: z.array(z.string()).max(30).optional(),
        /** #446 (флаг book_assembler): костяк кандидатов — как у next_question */
        spine: spineNext.optional(),
      })
      .optional(),
    /** #446 (флаг book_assembler): слоты костяка этого вопроса и главы */
    spine: spineSlots.optional(),
    /** #677 A (флаг multi_topic): открытые пункты костяка по всем главам — в ответе `touched` */
    spineAll: z.array(spineAllItem).max(80).optional(),
    questionText: z.string(),
    block: lifeBlock,
    minimum: z.array(z.string()).min(1),
    answer: z.string(),
    followupsAsked: z.number().int().min(0),
    maxFollowups: z.number().int().min(0).default(3),
    /** #99: уточнения, которые уже звучали в этой сессии, — не повторять ни дословно, ни по смыслу */
    askedFollowups: z.array(z.string()).max(30).optional(),
    /** #99: прошлые ответы рассказчика — не спрашивать то, что уже известно */
    earlierAnswers: z.array(z.string()).max(30).optional(),
    /** Л2a (флаг interview_lang_full): язык уточнения и мостика next.bridge; нет — ru, как раньше */
    lang: interviewLang.optional(),
  }),
  next_question: z.object({
    storytellerName: z.string(),
    coveredBlocks: z.array(lifeBlock),
    recentAnswers: z.array(z.string()).max(5),
    candidateQuestions: z.array(z.object({ id: z.string(), block: lifeBlock, text: z.string() })).min(1),
    /** #99: все кандидаты — из одного раздела; новый раздел — мост делает движок, а не модель */
    sameBlock: z.boolean().optional(),
    /** #99: прошлые ответы рассказчика (до 30, обрезаны) — по ним отметить уже отвеченные кандидаты */
    knownAnswers: z.array(z.string()).max(30).optional(),
    /** #446 (флаг book_assembler): костяк кандидатов — пустые пункты, известные имена, как спрашивать */
    spine: spineNext.optional(),
    /** Л2a (флаг interview_lang_full): язык мостика; нет — ru, как раньше */
    lang: interviewLang.optional(),
  }),
  tale: z.object({
    childName: z.string().optional(),
    storytellerName: z.string(),
    stories: z.array(z.object({ title: z.string(), text_ru: z.string() })).min(1),
    /**
     * Л9b (#1431, решение Данила 18.12): язык, на котором писать сказку, — основной язык книги без русского. Нет поля —
     * по-русски: вход, промпт и ключ ai_cache русских сказок прежние (тест lib/tale/tale-lang.test.ts).
     */
    lang: z.enum(BOOK_LANGS).exclude(["ru"]).optional(),
    // #470 (флаг little_story, «История для самых маленьких»): явные поля вместо упаковки в storytellerName / childName.
    // Есть grandchildren (хотя бы []) — к промпту дописывается prompts/tale.little.md (promptAddenda). Сказка 1.0 этих
    // полей не шлёт: вход, prompts/tale.md и ключ ai_cache прежние (тест lib/tale/tales-v2.test.ts).
    ...taleExplicit,
  }),
  // #470 / TALES §4 (флаг tales_v2): «Сказка 2.0» — те же явные поля обязательны; pages — сколько страниц просим (~10)
  tale_v2: z.object({
    storytellerName: z.string(),
    gender: z.enum(["f", "m"]).nullable(),
    grandchildren: z.array(z.string()).max(12),
    finale: z.boolean(),
    appearance: z.string(),
    pages: z.number().int().min(6).max(12).default(10),
    stories: z.array(z.object({ title: z.string(), text_ru: z.string() })).min(1),
    /**
     * Л9b (#1431, решение Данила 18.12): язык, на котором писать сказку, — основной язык книги без русского. Нет поля —
     * по-русски: вход, промпт и ключ ai_cache русских сказок прежние (тест lib/tale/tale-lang.test.ts).
     */
    lang: z.enum(BOOK_LANGS).exclude(["ru"]).optional(),
    /**
     * #614: план сказки (шаг tale_plan, проверен кодом — lib/tale/plan.ts): текст пишется строго по нему, страница i =
     * шаг i. `source` шага — номер истории-опоры в `stories` (с 1; с планом `stories` — только истории-опоры),
     * null — шаг без опоры (последняя страница — сегодняшний день).
     */
    plan: z
      .object({
        world: z.string(),
        goal: z.string(),
        obstacles: z.array(z.string()).max(6),
        moral: z.string(),
        heroes: z.array(z.object({ name: z.string(), standsFor: z.string(), look: z.string() })).max(8),
        steps: z
          .array(z.object({ what: z.string(), obstacle: z.number().int().nullable(), trait: z.string(), source: z.number().int().nullable() }))
          .min(1)
          .max(12),
      })
      .optional(),
    /**
     * #614: повтор текста — проверка кода (lib/tale/plan.ts → checkText) нашла в страницах число из жизни, дату, настоящее
     * имя / место или трудную тему: прошлый текст страниц и замечания. Исправляются только названные страницы.
     */
    retry: z.object({ pages: z.array(z.string()).min(1).max(12), notes: z.array(z.string().max(400)).min(1).max(12) }).optional(),
  }),
  illustrate: z.object({
    prompt: z.string().min(1),
    style: z.string(),
    /** #475 (флаги little_story / tales_v2): портрет 1024×1536 на всю страницу, JPEG. Нет поля — квадрат 1024, как в 1.0 */
    size: z.enum(["portrait"]).optional(),
    /**
     * #532: качество картинки. Нет поля — глобальный OPENAI_IMAGE_QUALITY (сказка 1.0: запрос и ключ ai_cache прежние);
     * «История для самых маленьких» и «Сказка 2.0» шлют medium (решение Данила 01.12).
     */
    quality: z.enum(["low", "medium", "high"]).optional(),
  }),
  persona_reply: z.object({
    persona: z.string().min(1), // markdown персонажа из eval/personas
    behavior: z.string().optional(), // профиль поведения, напр. "one-word"
    question: z.string(),
    history: z.array(z.object({ q: z.string(), a: z.string() })).max(40),
  }),
  judge: judgeInput,
  // ОТК #609: попарный судья «глава против рассказов» — свой шаг и свой маршрут (gpt-5.4 → gpt-5.4-mini), форма та же
  judge_pairwise: judgeInput,
  // #677 C.5: аудио одной записи (основной ответ или ответ на уточнение) — до 20 минут (#677 D, флаг long_record)
  align: z.object({
    audioBase64: z.string().min(1),
    mimeType: z.string(),
    durationSec: z.number().positive().max(1200),
    languageHint: z.enum(["ru", "ko", "kk", "mixed"]).default("ru"),
  }),
  // #711 (флаг multi_topic): разметка длинного ответа по всем главам. Вход — только то, что нужно разметке: вопрос, на
  // который отвечали, сам ответ (последняя реплика рассказчика) и открытые пункты костяка (как spineAll у completeness).
  // Пункт — с вопросом банка и его полным минимумом (`need`): по короткому минимуму из заголовка пункта (как у
  // completeness) модель закрывала пункт «рассказанным полностью» по одной фразе, и интервью теряло вопросы.
  touch: z.object({
    questionText: z.string(),
    block: lifeBlock,
    answer: z.string().min(1),
    spineAll: z
      .array(
        z.object({
          id: z.string().max(12),
          questionId: z.string().max(40).optional(),
          block: lifeBlock,
          /** Заголовок пункта: «Мама» */
          title: z.string().max(80),
          /** Вопрос банка этого пункта — его не зададим, если пункт рассказан полностью */
          question: z.string().max(300),
          /** Минимум пункта: что должно прозвучать, чтобы вопрос не задавать */
          need: z.array(z.string().max(120)).max(8),
          /** Части need, без которых пункт рассказан частично (уровень считает движок, модели это поле не нужно) */
          must: z.array(z.string().max(120)).max(8),
        }),
      )
      .min(1)
      .max(80),
  }),
  back_translate: z.object({
    /**
     * #494 (флаг book_assembler): язык проверяемого перевода. kk — казахский (eval/back_translate.kk.md; текст перевода —
     * в тех же полях text_ko / quote_ko, имя поля — с L0). Не задан — корейский: вход, промпт и ключ ai_cache как раньше.
     */
    lang: z.enum(["ko", "kk"]).optional(),
    /**
     * #494, решение 02.12 (#567 «б» п. 5): второй взгляд на major. Задано — каждая «глава» входа = один абзац перевода с
     * утверждением первого проверяющего (`claim`); модель сама решает, ошибка ли это смысла (флажок major — согласна, нет
     * major — «спорно»). Промпт — eval/back_translate.confirm.md. Не задано — вход, промпт и ключ ai_cache как раньше.
     */
    confirm: z.literal(true).optional(),
    chapters: z
      .array(
        z.object({
          id: z.string(),
          text_ru: z.string().min(1), // оригинал главы — для сверки после обратного перевода
          text_ko: z.string().min(1),
          quote_ko: z.string().default(""),
          /** Только с `confirm`: что утверждает первый проверяющий об этом абзаце (фрагмент + в чём ошибка) */
          claim: z.string().max(600).optional(),
        }),
      )
      .min(1)
      .max(20),
  }),
  quality_generate: z.object({
    /** Что сочинить: личность (биография + манера речи) или текст с нюансами от лица личности */
    kind: z.enum(["persona", "text"]),
    /** Языковая пара «откуда-куда»: ru-ko, ru-kk, kk-ru (docs/v2/QUALITY_LOOP.md §1) */
    pair: z.string().regex(/^[a-z]{2}-[a-z]{2}$/),
    /** Сколько штук в одном ответе (кнопка делит N на несколько параллельных вызовов) */
    count: z.number().int().min(1).max(3).default(1),
    /** Теги нюансов (lib/quality/types.ts NUANCE_TAGS): текст нагружен ими; у личности — что должно быть в речи */
    nuance_tags: z.array(z.string().max(40)).max(8).default([]),
    /** Культурный пакет личности: koryo, kz, general */
    pack: z.string().max(40).optional(),
    /** Для текста — чей рассказ (вымышленная личность банка) */
    persona: z.object({ name: z.string().max(120), bio: z.string().max(6000), speech_style: z.string().max(1500) }).optional(),
    /** Что уже есть в банке (имена личностей, события текстов) — не повторять */
    avoid: z.array(z.string().max(160)).max(60).default([]),
    /** Номер параллельного вызова — разный вход, разный ключ кэша, разные ответы */
    variant: z.number().int().min(0).max(20).default(0),
  }),
  quality_bank_check: z.object({
    /** Язык текста банка (оригинала пары): ru — у ru-ko и ru-kk, kk — у kk-ru */
    lang: z.enum(["ru", "kk"]),
    /** Текст банка — рассказ вымышленной личности от первого лица. Больше во входе ничего: кэш ai_cache — по тексту */
    text: z.string().min(20).max(4000),
  }),
  quality_analyze: z.object({
    /** Языковая пара «откуда-куда»: ru-ko, ru-kk, kk-ru */
    pair: z.string().regex(/^[a-z]{2}-[a-z]{2}$/),
    /** Тексты ссылки с отзывами проверяющего (только вымышленные: банк, eval, демо) */
    items: z
      .array(
        z.object({
          /** Номер текста в этом вызове: i0, i1… — им модель помечает находки */
          ref: z.string().max(8),
          title: z.string().max(200).default(""),
          source: z.string().max(6000),
          model: z.string().max(6000),
          /** Правки абзацев: перевод модели → правка носителя */
          edits: z
            .array(z.object({ paragraph: z.number().int().min(0), source: z.string().max(2000).default(""), before: z.string().max(2000), after: z.string().max(2000) }))
            .max(20)
            .default([]),
          /** Фокус-слова, которые проверяющий отметил «неверно → как правильно» */
          terms: z.array(z.object({ term: z.string().max(80), hint: z.string().max(120).default(""), fix: z.string().max(120).default("") })).max(8).default([]),
          /** Оценки 1–5 по осям (meaning, natural, respect, names, grammar) */
          ratings: z.record(z.string(), z.number()).default({}),
          comment: z.string().max(2000).default(""),
        }),
      )
      .min(1)
      .max(6),
    /** Уже найденное по паре (не слитое в PR) — чтобы модель помечала дубли (duplicate_of) */
    known: z.array(z.object({ id: z.string().max(40), component: z.string().max(20), summary: z.string().max(400) })).max(40).default([]),
  }),
  // #572: текст для голоса — уже с формой произношения имён и мест (lib/voice/pronounce.ts); на экране — исходный текст.
  tts: z.object({
    text: z.string().trim().min(1).max(1500),
    /** Имя готового голоса провайдера (Gemini: Sulafat, Vindemiatrix…) — выбирает Данил в /admin/voice */
    voice: z.string().min(1).max(60),
    /** Инструкция стиля: «тепло, неспешно, для человека 70–90 лет, паузы между фразами» */
    style: z.string().max(600).default(""),
    /**
     * Г3 (#1631, решение Данила 20.12): язык фразы. Не ru — Vertex передаёт speechConfig.languageCode (en-US, kk-KZ, uk-UA, ko-KR,
     * tr-TR; проба Г1 19.12 — код принят всеми пятью). ru / не задан — тело запроса байт в байт прежнее.
     */
    lang: z.enum(TTS_LANGS).default("ru"),
  }),
  // #572: ударение в словах словаря семьи. hint — форма по правилу букв (ү→у, ө→о…): модель только ставит ударение.
  pronounce: z.object({
    lang: z.enum(["ru"]).default("ru"),
    words: z
      .array(z.object({ word: z.string().min(1).max(80), kind: z.enum(["person", "place", "word"]), hint: z.string().min(1).max(80) }))
      .min(1)
      .max(40),
  }),
  // #614: план «Сказки 2.0». stories — истории семьи в порядке жизни: id — короткий код («s1» — самая ранняя), part —
  // раздел карты жизни по-русски. retry — повтор плана: прошлый план (JSON строкой) и замечания проверки кода.
  tale_plan: z.object({
    gender: z.enum(["f", "m"]).nullable(),
    pages: z.number().int().min(6).max(12).default(10),
    stories: z
      .array(z.object({ id: z.string().min(1).max(40), part: z.string().max(60), title: z.string(), text_ru: z.string() }))
      .min(1)
      .max(14),
    /**
     * Л9b (#1431, решение Данила 18.12): язык, на котором писать сказку, — основной язык книги без русского. Нет поля —
     * по-русски: вход, промпт и ключ ai_cache русских сказок прежние (тест lib/tale/tale-lang.test.ts).
     */
    lang: z.enum(BOOK_LANGS).exclude(["ru"]).optional(),
    retry: z.object({ plan: z.string().max(12_000), notes: z.array(z.string().max(400)).min(1).max(12) }).optional(),
  }),
  // Г4 (#1634): дубль библиотеки озвучки (готовый MP3) — его язык и текст фразы; ru — только для калибровки (хороший набор)
  voice_judge: z.object({
    audioBase64: z.string().min(1),
    mimeType: z.string().min(1),
    durationSec: z.number().positive().max(60),
    lang: z.enum(VOICE_JUDGE_LANGS),
    text: z.string().trim().min(1).max(1500),
  }),
} satisfies Record<AiStep, z.ZodType>;

/** #231: { text, title, quote } (перевод на kk / ru) → { text_ko, title_ko, quote_ko }; ответ с text_ko — как есть. */
export function neutralTranslation(v: unknown): unknown {
  if (!v || typeof v !== "object" || Array.isArray(v)) return v;
  const o = v as Record<string, unknown>;
  if ("text_ko" in o || !("text" in o)) return v;
  const { text, title, quote, ...rest } = o;
  return { ...rest, text_ko: text, title_ko: title ?? "", quote_ko: quote ?? "" };
}

/** Схемы выходов: ответ модели проходит проверку, иначе это ошибка провайдера → следующий. */
/**
 * ОТК: ответ попарного судьи — A, B или tie. Модель пишет по-разному: «Вариант A», «a», «Б», «равно», «=», «ничья»,
 * «оба одинаково», {"winner": "A", …} — приводим к трём значениям; что не распознано — «неверный формат» (повтор).
 */
const pairwiseChoice = z.preprocess((raw) => {
  const v = raw && typeof raw === "object" && "winner" in raw ? (raw as { winner: unknown }).winner : raw;
  if (typeof v !== "string") return v;
  const x = v
    .trim()
    .toLowerCase()
    .replace(/[«»"'`.!]/g, "")
    .replace(/^(вариант|variant|option|текст)\s+/, "")
    .trim();
  if (x === "a" || x === "а") return "A"; // латинская и кириллическая
  if (x === "b" || x === "б" || x === "в") return "B";
  if (/^(tie|равно|=|ничья|одинаково|equal|same|draw|both|оба|никто|none|нет разницы)/.test(x)) return "tie";
  return v;
}, z.enum(["A", "B", "tie"]));
/** Причина судьи — строка; список фраз склеиваем, прочее — в строку. */
const looseText = z.preprocess((v) => (Array.isArray(v) ? v.map(String).join(" ") : v === null || v === undefined ? "" : typeof v === "string" ? v : JSON.stringify(v)), z.string());

/**
 * ОТК #599 / #527: в ответах «связность», «попарно» и «книга» оценки голоса (`scores`) не нужны, но модель иногда кладёт
 * туда что-нибудь не по схеме — и весь ответ считался «неверным форматом» (глава оставалась «не оценена»). Такие
 * записи отбрасываем. У оценки голоса (в ответе только `scores`) всё как раньше: мусор — «неверный формат» и повтор.
 */
function dropJunkVoiceScores(raw: unknown): unknown {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return raw;
  const o = raw as Record<string, unknown>;
  if (!(o.pairwise || o.book || o.coherence) || !("scores" in o)) return raw;
  const ok = Array.isArray(o.scores) ? o.scores.filter((x) => x && typeof x === "object" && typeof (x as { id?: unknown }).id === "string" && Number.isFinite(Number((x as { voice?: unknown }).voice))) : [];
  return { ...o, scores: ok };
}

// Ответ оценщика (шаги judge и judge_pairwise — одна форма).
const judgeOutput = z.preprocess(dropJunkVoiceScores, z.object({
    scores: z
      .array(
        z.object({
          id: z.string(),
          /** 1 — голос потерян (канцелярит / пересказ), 5 — звучит как сам рассказчик */
          voice: z.coerce.number().int().min(1).max(5),
          comment: z.string().default(""),
        }),
      )
      .default([]),
    /** #256: по абзацу золотого набора — смысл x и y относительно правки носителя (1–5) и потерянные факты правки */
    golden: z
      .array(
        z.object({
          id: z.string(),
          x: z.coerce.number().int().min(1).max(5),
          y: z.coerce.number().int().min(1).max(5),
          lost_x: z.array(z.string()).default([]),
          lost_y: z.array(z.string()).default([]),
          comment: z.string().default(""),
        }),
      )
      .optional(),
    /** #425: связность главы по пяти осям 1–5 (§3.5): швы «уточнение ↔ ответ», ход истории, порядок и связки, противоречия, повторы */
    coherence: z
      .array(
        z.object({
          id: z.string(),
          seams: z.coerce.number().int().min(1).max(5),
          flow: z.coerce.number().int().min(1).max(5),
          order: z.coerce.number().int().min(1).max(5),
          consistency: z.coerce.number().int().min(1).max(5),
          repeats: z.coerce.number().int().min(1).max(5),
          comment: z.string().default(""),
        }),
      )
      .optional(),
    /**
     * #541: сюжет «Сказки 2.0». plot: 5 — сказка с одной целью героя, испытанием и развязкой; 3 — цель есть, но страницы
     * идут по этапам жизни; 1 — биография в масках (родился — учился — работал — женился). goal — цель героя словами
     * оценщика («» — цели нет). biography_pages — страницы, которые пересказывают этап жизни, а не двигают сюжет;
     * false_sources — страницы, чья глава-опора `source` названа неверно (мотива в этой главе нет).
     */
    tale: z
      .object({
        id: z.string(),
        plot: z.coerce.number().int().min(1).max(5),
        goal: z.preprocess((v) => v ?? "", z.string()).default(""),
        biography_pages: z.preprocess((v) => (Array.isArray(v) ? v.map(Number).filter((n) => Number.isInteger(n) && n >= 1) : []), z.array(z.number())).default([]),
        false_sources: z.preprocess((v) => (Array.isArray(v) ? v.map(Number).filter((n) => Number.isInteger(n) && n >= 1) : []), z.array(z.number())).default([]),
        comment: z.preprocess((v) => v ?? "", z.string()).default(""),
      })
      .optional(),
    /**
     * ОТК: попарное сравнение — какой вариант лучше (A / B / tie) в целом и по осям: связность, порядок, голос, повторы.
     * «равно», «=», «ничья» принимаются как tie.
     */
    pairwise: z
      .object({
        winner: pairwiseChoice,
        axes: z
          .object({ coherence: pairwiseChoice.default("tie"), order: pairwiseChoice.default("tie"), voice: pairwiseChoice.default("tie"), repeats: pairwiseChoice.default("tie") })
          .default({ coherence: "tie", order: "tie", voice: "tie", repeats: "tie" }),
        reason: looseText.default(""),
      })
      .optional(),
    /** ОТК: книга целиком по осям 1–5 — сквозной ход, переходы между главами, повторы между главами, единый голос */
    book: z
      .object({
        thread: z.coerce.number().int().min(1).max(5),
        transitions: z.coerce.number().int().min(1).max(5),
        repeats: z.coerce.number().int().min(1).max(5),
        voice: z.coerce.number().int().min(1).max(5),
        comment: z.string().default(""),
      })
      .optional(),
    /**
     * Чат D (флаг chapter_polish): судья фактов литературной записи. issues — каждое расхождение с исходной главой:
     * lost — факт пропал; added — новый факт (дата, число, имя, место, событие); changed — факт изменён; invented —
     * чувство, оценка, причинная связь или метафора, которых в исходной нет; person — рассказ ушёл от первого лица.
     * Пустой список — расхождений нет. Любая запись — «❌»: литературная запись не применяется.
     */
    polish: z
      .object({
        issues: z
          .preprocess(
            (v) => (Array.isArray(v) ? v.filter((x) => x && typeof x === "object") : []),
            z.array(
              z.object({
                kind: z.enum(["lost", "added", "changed", "invented", "person"]).catch("changed"),
                original: looseText.default(""),
                polished: looseText.default(""),
                detail: looseText.default(""),
              }),
            ),
          )
          .default([]),
        /**
         * W2: места, где запись исправила главу в сторону рассказа (сборщик исказил «Папа строгий» в «папа ранний был»,
         * запись вернула «строгий»). Это не расхождение: запись принимается, исправление уходит в отчёт checks.
         */
        restored: z
          .preprocess(
            (v) => (Array.isArray(v) ? v.filter((x) => x && typeof x === "object") : []),
            z.array(
              z.object({
                original: looseText.default(""),
                polished: looseText.default(""),
                story: looseText.default(""),
                detail: looseText.default(""),
              }),
            ),
          )
          .default([]),
        comment: looseText.default(""),
      })
      .optional(),
  }));

export const outputSchemas = {
  transcribe: z.object({ text: z.string(), language: z.string().default("ru") }),
  // asr_v2: книжная расшифровка + до 5 сомнительных мест. Кривой список сомнений не роняет расшифровку (catch → []).
  transcribe_book: z.object({
    text: z.string(),
    language: z.string().default("ru"),
    unsure: z.preprocess(asrUnsureList, z.array(z.object({ heard: z.string().min(1), suggestion: z.string(), reason: z.string(), sentence: z.string() }))).catch([]),
  }),
  edit: z.object({
    text_ru: z.string().min(1),
    title: z.string().min(1),
    quote: z.string(),
    facts: z.preprocess(tolerantFacts, z.array(fact).default([])),
  }),
  // #231: перевод не на корейский (translate.kk.md, translate.ru.md) отвечает нейтральными ключами text / title / quote —
  // приводим их к text_ko / title_ko / quote_ko (= «текст перевода»; имена полей — с L0, когда перевод был только KR).
  translate: z.preprocess(neutralTranslation, z.object({
    text_ko: z.string().min(1),
    title_ko: z.string(),
    quote_ko: z.string(),
    /**
     * #121: как переводчик написал людей и места главы (ru — как в тексте, ko — как в text_ko); по ним словарь семьи
     * держит одно написание во всей книге. Необязательно; кривой список не роняет перевод (catch → нет списка).
     */
    names: z
      .array(z.object({ ru: z.string().max(80), ko: z.string().max(80) }))
      .max(80)
      .optional()
      .catch(undefined),
  })),
  completeness: z.object({
    covered: z.array(z.string()),
    missing: z.array(z.string()),
    followup: z.string().nullable(),
    done: z.boolean(),
    /** если рассказчик ушёл в другую тему — блок, куда засчитать ответ */
    offTopicBlock: lifeBlock.nullable().default(null),
    /** #105 п. 1: следующий вопрос (только если во входе был `next`) — как ответ next_question. Кривой — нет выбора. */
    next: z
      .object({
        questionId: z.string(),
        bridge: z.string().default(""),
        alreadyAnswered: z.array(z.string()).optional(),
        /** #446: формулировка вопроса (только если во входе был next.spine); кривая — берём текст банка */
        text: z.string().max(500).optional().catch(undefined),
      })
      .optional()
      .catch(undefined),
    /** #446 (только если во входе был spine): слоты, заполненные этим ответом; sure = false — расслышано неуверенно */
    slots: z
      .array(z.object({ id: z.string().max(40), value: z.string().max(200), sure: z.boolean().default(true) }))
      .max(40)
      .optional()
      .catch(undefined),
    /** #446 / #432: имя или место, записанное, похоже, с ошибкой («из-под Томбора» → «Тамбова») — один переспрос */
    unsure: z.object({ heard: z.string().min(2).max(80), guess: z.string().min(2).max(80) }).nullable().optional().catch(undefined),
    /**
     * #677 A (только если во входе был spineAll, флаг multi_topic): какие пункты костяка ВНЕ текущего вопроса задел ответ.
     * full — больше не спрашиваем; partial — углубление «Вы рассказывали: «cue». <вопрос о missing[0]>». quote — границы
     * куска дословно из answer (для переноса в свою главу, #677 C). Кривое — нет разметки (как slots).
     */
    touched: z
      .array(
        z.object({
          item: z.string().max(12),
          questionId: z.string().max(40).optional(),
          level: z.enum(["full", "partial"]),
          /** ≤ 3 пункта минимума, которых нет */
          missing: z.array(z.string().max(120)).max(3),
          /** ≤ 120 знаков, словами рассказчика */
          cue: z.string().max(120),
          /** первые и последние ≤ 8 слов куска дословно из answer */
          quote: z.object({ start: z.string().max(160), end: z.string().max(160) }),
        }),
      )
      .max(8)
      .optional()
      .catch(undefined),
  }),
  next_question: z.object({
    questionId: z.string(),
    bridge: z.string().default(""),
    /** #99: кандидаты, на которые рассказчик уже ответил в прошлых рассказах — движок их пропускает */
    alreadyAnswered: z.array(z.string()).optional(),
    /** #446 (только если во входе был spine): формулировка вопроса из смысла вопроса банка и известных фактов */
    text: z.string().max(500).optional().catch(undefined),
  }),
  tale: z.object({
    title: z.string(),
    pages: z.array(z.object({ text: z.string(), illustrationPrompt: z.string() })).min(1),
  }),
  // «Сказка 2.0»: мораль одной фразой, обложка, герои (кого из жизни рассказчика напоминает и как выглядит — одна
  // карточка на все картинки), у страницы source — номер главы входа (с 1), на которую опирается поворот сюжета
  tale_v2: z.object({
    /**
     * #523: план сказки до текста (одна цель героя, испытание, три шага, мораль) — модель придумывает сюжет-сказку, а не идёт
     * по главам подряд. В сказку не попадает; eval проверяет, что он есть и что шагов три.
     */
    plan: z
      .object({ goal: z.string().catch(""), trial: z.string().catch(""), steps: z.array(z.string()).catch([]), moral: z.string().catch("") })
      .optional()
      .catch(undefined),
    title: z.string(),
    moral: z.string().catch(""),
    coverPrompt: z.string().catch(""),
    heroes: z
      .array(z.object({ name: z.string(), standsFor: z.string().catch(""), look: z.string().catch("") }))
      .max(8)
      .catch([]),
    pages: z
      .array(
        z.object({
          text: z.string(),
          illustrationPrompt: z.string().catch(""),
          source: z.number().int().nullable().optional().catch(null),
        }),
      )
      .min(1),
  }),
  illustrate: z.object({ imageBase64: z.string(), mimeType: z.string() }),
  persona_reply: z.object({ answer: z.string() }),
  judge: judgeOutput,
  judge_pairwise: judgeOutput,
  // Чат D: литературная запись — глава целиком в той же разметке, что во входе (абзацы, «## » подзаголовки, лесенка)
  polish: z.object({ text: z.preprocess((v) => (typeof v === "string" ? v.trim() : v), z.string().min(1)) }),
  // Д8b: карточка рецепта + уверенность модели (0…1). Пустые строки и не-строки в списках выбрасываем; лишнее режет код.
  recipe_extract: z.object({
    dish: z.preprocess((v) => (typeof v === "string" && v.trim() ? v.trim() : null), z.string().max(120).nullable()),
    cook: z.preprocess((v) => (typeof v === "string" && v.trim() ? v.trim() : null), z.string().max(120).nullable()),
    ingredients: z.preprocess((v) => (Array.isArray(v) ? v.filter((x) => typeof x === "string" && x.trim()).map((x: string) => x.trim()) : []), z.array(z.string().max(200)).max(40)),
    steps: z.preprocess((v) => (Array.isArray(v) ? v.filter((x) => typeof x === "string" && x.trim()).map((x: string) => x.trim()) : []), z.array(z.string().max(600)).max(40)),
    confidence: z.preprocess((v) => (typeof v === "string" ? Number(v) : v), z.number().min(0).max(1)).catch(0),
  }),
  // #711: разметка длинного ответа. Уровень (full / partial) модель не решает: она приводит доказательства — какие части
  // `need` пункта прозвучали и какими словами ответа (`found`), а уровень считает движок (lib/interview/multi.ts →
  // normalizeTouch): full — только когда у каждой части «по фактам» есть слова из ответа. Так пункт нельзя закрыть
  // «рассказанным полностью» по одной общей фразе. Схема мягка к длине: лишнее режет движок, а не схема — иначе одна
  // длинная цитата стоила бы всей разметки. Записей до 24: у монолога из золота #677 E — до 6 пунктов.
  touch: z.object({
    touched: z
      .array(
        z.object({
          item: z.string().max(12),
          questionId: z.string().max(40).optional(),
          /** Части need, которые прозвучали: need — как во входе, words — дословно из answer */
          found: z.array(z.object({ need: z.string().max(200), words: z.string().max(400) })).max(12).default([]),
          cue: z.string().max(400),
          quote: z.object({ start: z.string().max(400), end: z.string().max(400) }),
          /** #712: рассказчик сам сказал, что говорить об этом не хочет («не хочу об этом») — тему не трогаем */
          refused: z.boolean().optional().catch(undefined),
        }),
      )
      .max(24),
  }),
  // #677 C.5: слова с секундами (как их услышала модель меток — не обязательно те же, что в stories.transcript)
  align: z.object({
    text: z.string().default(""),
    words: z
      .array(z.object({ word: z.string(), start: z.coerce.number().nonnegative(), end: z.coerce.number().nonnegative() }))
      .max(20_000)
      .default([]),
  }),
  back_translate: z.object({
    chapters: z.array(
      z.object({
        id: z.string(),
        back_ru: z.string(),
        /** совпадение смысла с оригиналом: 1 — другой смысл, 5 — полностью совпадает */
        meaning: z.coerce.number().int().min(1).max(5),
        flags: z
          .array(
            z.object({
              ko: z.string(), // сомнительный фрагмент корейского
              back_ru: z.string(), // как он читается обратно
              ru: z.string().default(""), // что было в оригинале
              issue: z.string(),
              severity: z.enum(["minor", "major"]).catch("minor"),
            }),
          )
          .default([]),
      }),
    ),
  }),
  // #352: ответ с личностями или текстами (что просили во входе); лишние поля модели отбрасываем.
  quality_generate: z
    .object({
      personas: z
        .array(
          z.object({
            name: z.string().min(2).max(120),
            bio: z.string().min(80).max(6000),
            speech_style: z.string().min(20).max(1500),
            tags: z.array(z.string().max(40)).max(12).default([]),
          }),
        )
        .max(3)
        .default([]),
      texts: z
        .array(
          z.object({
            event: z.string().min(2).max(200),
            text: z.string().min(200).max(4000),
            nuance_tags: z.array(z.string().max(40)).max(8).default([]),
            /** Слова оригинала, на которые смотреть проверяющему (родство, обращения, реалии) */
            focus_terms: z.array(z.string().max(80)).max(12).default([]),
          }),
        )
        .max(3)
        .default([]),
    })
    .refine((o) => o.personas.length + o.texts.length > 0, "quality_generate: пустой ответ"),
  // #354: находки разбора. Пустой список — нормальный ответ (отзыв без ошибок перевода). Неизвестное — отбрасываем.
  // #447: глава частями. Каждая часть знает, из каких историй она (stories — id из входа): по ним код ставит
  // подзаголовки (captionFor) и проверяет порядок. ladder — «лесенка» предков: строки через перевод строки, не проза.
  assemble: z.object({
    parts: z
      .array(
        z.object({
          stories: z.array(z.string().max(8)).min(1).max(24),
          text: z.string().min(1),
          ladder: z.preprocess((v) => v ?? false, z.boolean()).default(false),
        }),
      )
      .min(1)
      .max(80),
    /** Эпиграф — одна фраза рассказчика из историй, дословно */
    epigraph: z.preprocess((v) => v ?? "", z.string()).default(""),
    /** Подзаголовок главы из слов рассказчика */
    subtitle: z.preprocess((v) => v ?? "", z.string()).default(""),
  }),
  quality_bank_check: z.object({
    /** 5 — живой устный рассказ пожилого человека … 1 — служебный / машинный текст (якоря — в промпте). Брак: < 4 */
    score: z.preprocess((v) => (typeof v === "string" ? Number(v.replace(",", ".")) : v), z.number().min(1).max(5)).transform((n) => Math.round(n)),
    /** Почему такая оценка — одной-двумя фразами по-русски (для админки и Summary quality-run) */
    reason: z.preprocess((v) => (typeof v === "string" ? v.trim().slice(0, 400) : v), z.string().min(1)),
    /** До трёх мест текста, которые звучат не как живая речь (дословно); у оценки 5 — пусто */
    phrases: z.preprocess((v) => (Array.isArray(v) ? v.filter((x) => typeof x === "string" && x.trim()).slice(0, 3) : []), z.array(z.string().max(300))).default([]),
  }),
  quality_analyze: z.object({
    findings: z
      .array(
        z.object({
          /** ref текста из входа */
          item: z.string().max(8),
          /** Что чинить: промпт перевода, глоссарий, правило проверки (kk-check / kr-check), словарь имён, маршрут модели */
          component: z.enum(["prompt", "glossary", "check_rule", "names", "model_route"]),
          severity: z.enum(["minor", "major", "critical"]).catch("minor"),
          summary: z.string().min(3).max(400),
          /** Доказательства из отзыва: было (перевод модели) → стало (правка носителя) */
          evidence: z.array(z.object({ before: z.string().max(600).default(""), after: z.string().max(600).default(""), note: z.string().max(300).default("") })).max(4).default([]),
          /** id из known, если это та же ошибка */
          duplicate_of: z.string().max(40).nullable().default(null),
          /** Как чинить: правило в промпт, термин глоссария, правило проверки «неверно → верно», имя, маршрут */
          fix: z
            .object({
              kind: z.enum(["prompt_rule", "glossary", "check_rule", "name", "route", "none"]).catch("none"),
              rule: z.string().max(400).default(""),
              src: z.string().max(120).default(""),
              wrong: z.string().max(120).default(""),
              right: z.string().max(120).default(""),
            })
            .default({ kind: "none", rule: "", src: "", wrong: "", right: "" }),
        }),
      )
      .max(24)
      .default([]),
  }),
  // #572: аудио base64 (WAV 24 кГц моно у Gemini; заглушка — короткий тихий WAV). В ai_cache не пишется (NO_ROUTER_CACHE_STEPS).
  tts: z.object({ audioBase64: z.string().min(1), mimeType: z.string().min(1), durationSec: z.number().nonnegative().optional() }),
  // #572: «как произносить» — та же форма, что hint, плюс знак ударения (U+0301) после ударной гласной. Сверку делает код.
  pronounce: z.object({
    words: z.array(z.object({ word: z.string(), say: z.string() })).default([]),
  }),
  // #614: план «Сказки 2.0». Схема мягкая (модель ошиблась в поле — план всё равно дойдёт до проверки): число шагов и
  // препятствий, одну цель, опоры, порядок жизни, числа, места и даты проверяет КОД (lib/tale/plan.ts → checkPlan).
  // story шага — id истории из входа («s3») или null; obstacle — номер препятствия (1–3), которое шаг преодолевает, или null.
  tale_plan: z.object({
    world: z.preprocess((v) => v ?? "", z.string()).catch(""),
    heroes: z
      .array(
        z.object({
          name: z.string(),
          kind: z.preprocess((v) => v ?? "", z.string()).catch(""),
          standsFor: z.preprocess((v) => v ?? "", z.string()).catch(""),
          look: z.preprocess((v) => v ?? "", z.string()).catch(""),
        }),
      )
      .max(8)
      .catch([]),
    goal: z.preprocess((v) => v ?? "", z.string()).catch(""),
    obstacles: z.array(z.string()).max(6).catch([]),
    steps: z
      .array(
        z.object({
          what: z.string(),
          obstacle: z.preprocess((v) => (v === "" || v === undefined ? null : v), z.coerce.number().int().nullable()).catch(null),
          story: z.preprocess((v) => (v === null || v === undefined || v === "" ? null : String(v)), z.string().nullable()).catch(null),
          trait: z.preprocess((v) => v ?? "", z.string()).catch(""),
        }),
      )
      .min(1)
      .max(14),
    moral: z.preprocess((v) => v ?? "", z.string()).catch(""),
  }),
  // Г4 (#1634): судья голоса. native: 5 — неотличимо от носителя … 1 — не тот язык (якоря — в промпте). Схема мягкая к форме
  // (строка вместо числа, код проблемы в другом регистре, неизвестный код — выкинуть), но без оценки ответа нет.
  voice_judge: z.object({
    /** На каком языке прозвучало (код ISO 639-1: en, ru, kk…; «other» — не понять) */
    spokenLang: z.preprocess((v) => (typeof v === "string" ? v.trim().toLowerCase().slice(0, 8) : "other"), z.string().min(1)).catch("other"),
    native: z.preprocess((v) => (typeof v === "string" ? Number(v.replace(",", ".")) : v), z.number().min(1).max(5)).transform((n) => Math.round(n)),
    issues: z
      .preprocess(
        (v) =>
          (Array.isArray(v) ? v : [])
            .map((x) => (typeof x === "string" ? { code: x, note: "" } : x))
            .filter((x): x is { code: unknown; note?: unknown } => Boolean(x) && typeof x === "object")
            .map((x) => ({ code: String(x.code ?? "").trim().toLowerCase(), note: typeof x.note === "string" ? x.note.trim().slice(0, 200) : "" }))
            .filter((x) => (VOICE_JUDGE_ISSUES as readonly string[]).includes(x.code))
            .slice(0, 8),
        z.array(z.object({ code: z.enum(VOICE_JUDGE_ISSUES), note: z.string().max(200) })),
      )
      .default([]),
  }),
} satisfies Record<AiStep, z.ZodType>;

/** #572: шаги, чей ответ роутер не кладёт в ai_cache — аудио хранит и кэширует lib/voice (Storage + voice_clips). */
export const NO_ROUTER_CACHE_STEPS: readonly AiStep[] = ["tts"];

export type AiInput<S extends AiStep> = z.input<(typeof inputSchemas)[S]>;
export type AiParsedInput<S extends AiStep> = z.output<(typeof inputSchemas)[S]>;
export type AiOutput<S extends AiStep> = z.output<(typeof outputSchemas)[S]>;

/** Сколько «стоил» вызов — для ai_usage и бюджета. */
export interface AiUsageMetrics {
  inputTokens?: number;
  outputTokens?: number;
  audioSeconds?: number;
  images?: number;
}

export interface ProviderResult<S extends AiStep = AiStep> {
  output: AiOutput<S>;
  usage: AiUsageMetrics;
}

export interface ProviderCall<S extends AiStep = AiStep> {
  step: S;
  input: AiParsedInput<S>;
  model: string;
  systemPrompt: string;
  signal: AbortSignal;
}

export interface AiProvider {
  name: AiProviderName;
  /** Есть ли ключ / доступен ли провайдер в этом окружении */
  isConfigured(): boolean;
  supports(step: AiStep): boolean;
  /** С2: хосты, куда провайдер отправляет вход, — сверяет политика региона (region-policy.ts). У заглушки нет. */
  hosts?(): string[];
  call<S extends AiStep>(req: ProviderCall<S>): Promise<{ output: unknown; usage: AiUsageMetrics }>;
}

/** Ошибка провайдера с признаком «перейти к следующему и остудить». */
export class ProviderError extends Error {
  constructor(
    message: string,
    readonly kind: "rate_limited" | "timeout" | "unsupported" | "bad_output" | "error",
    readonly provider: AiProviderName,
  ) {
    super(message);
    this.name = "ProviderError";
  }
}

/** Все провайдеры шага недоступны: вызывающий ставит историю в очередь или включает режим сцены. */
export class AiUnavailableError extends Error {
  constructor(
    readonly step: AiStep,
    readonly attempts: { provider: string; model: string; reason: string }[],
  ) {
    super(`ИИ недоступен для шага ${step}: ${attempts.map((a) => `${a.provider}/${a.model}: ${a.reason}`).join("; ")}`);
    this.name = "AiUnavailableError";
  }
}
