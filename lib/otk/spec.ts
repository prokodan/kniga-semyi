// ОТК книги (docs/v2/QUALITY_OTK.md): ОДНА спецификация качества для сборщика в продукте и для eval.
//
// Здесь — каталог критериев и ВСЕ пороги. Сборщик (lib/book/assemble/*, lib/book/level/*) и eval (eval/otk/*,
// eval/assembler*.ts) берут числа только отсюда: поменяли порог — он поменялся и у семьи, и в воротах прогона.
// Тест паритета (lib/otk/spec.test.ts): у каждого правила продукта есть метрика eval, у каждой метрики eval — правило.
//
// НЕ путать с контуром качества носителей (docs/v2/QUALITY_LOOP.md, lib/quality/*): тот проверяет банк текстов людьми,
// ОТК — готовую книгу семьи автоматически. Файл без server-only: его читают сервер, eval и тесты.

// ---------------- пороги ----------------

/**
 * Числа ОТК. Откуда каждое — docs/DECISIONS.md (номер issue в комментарии). Менять только здесь.
 */
export const OTK_THRESHOLDS = {
  /** «Голос»: доля предложений главы, почти дословно взятых из ответов рассказчика (#447: 70 % отклонял связные главы, пересказ — ≤ 40 %). */
  voiceMin: 0.55,
  /** Длина главы к сумме историй (§3.5): повторы убираются, нового не добавляется. */
  lengthMin: 0.85,
  lengthMax: 1.2,
  /** Новых (не из историй и не из вопросов) слов-связок — не больше этой доли слов главы. */
  newWordsMax: 0.04,
  /** «Перечень имён»: абзац с ≥ стольких новых людей, названных по имени, — перечень (§3.8, #501). */
  namesThreshold: 3,
  /** Подзаголовки по пунктам костяка — в главах длиннее стольких слов. */
  captionMinWords: 600,
  /** #530: меньше полных фраз или слов рассказчика в разделе — главу не собираем вовсе (сразу рассказами, без модели). */
  thinMinSentences: 3,
  thinMinWords: 30,
  /**
   * Рубрика «Связность 1–5» (оценщик gpt-5.4-mini, #498). Без подфлага judge_pairwise средняя ниже — глава рассказами;
   * с подфлагом рубрика — только диагностика «где чинить», показ решает попарное сравнение.
   */
  coherenceMin: 2.8,
  /**
   * #569 / #625: полуширина полосы у порога «Связности», где одна оценка решает почти случайно: средняя в
   * [coherenceMin − полоса; coherenceMin + полоса] (2,6…3,0) — оценщика спрашивают второй раз мимо кэша, решение по
   * средней двух (`judgeForDecision`, lib/book/assemble/chapter.ts). Замер шума 02.12 (#527): σ оценки одной главы 0,24,
   * размах до 0,60. Это не порог показа, а то, когда спросить ещё раз. В eval второй оценки нет: `judgeChapter` — одна
   * оценка, прогон воспроизводится из кэша (вторая шла бы мимо кэша).
   */
  secondJudgeBand: 0.2,
  /**
   * Чат D (флаг chapter_polish, #850): литературная запись главы. Длина к исходной главе — убираются повторы и слова-паразиты,
   * нового не добавляется; цель eval — запись выигрывает у текущей главы у попарного судьи не реже `winTarget`.
   */
  polish: { lengthMin: 0.7, lengthMax: 1.05, winTarget: 0.6 },
  /** Запасной шум разности средних рубрики, когда калибровки нет (#447). Ворота берут калибровку (eval/otk/calibration.json). */
  coherenceNoiseFallback: 0.25,
  /** Связка между главами: не длиннее (§3.7). */
  linkMaxWords: 40,
  linkMaxSentences: 2,
  /** «Наказ внукам»: не больше фраз во вставке. */
  behestMax: 5,
  /**
   * «Рецепт семьи» (#452, подфлаг family_recipe; решения Данила 02.12): не больше рецептов в книге; в карточке — не
   * больше шагов и продуктов (карточка не отрывается от абзаца о блюде и должна влезть на страницу A5 вместе с переводом);
   * рецепт — когда названо не меньше стольких продуктов; предложение длиннее — уже рассказ, а не шаг.
   */
  recipe: { max: 2, maxSteps: 5, maxIngredients: 12, minIngredients: 2, stepMaxWords: 32 },
  /** Попарное сравнение «глава против рассказов». */
  pairwise: {
    /** Точка равенства: глава и рассказы предпочитаются одинаково часто. */
    parity: 0.5,
    /** Меньше глав с вердиктом судьи — «мало данных», ворота не голосуют. */
    minChapters: 12,
    /** Повторов bootstrap по главам для 95 % интервала. */
    bootstrap: 4000,
    /**
     * Запасной допуск «не хуже» (доля), пока шум судьи не откалиброван: 2σ/√n при σ = 0,25 (судья в повторе меняет
     * вердикт у каждой четвёртой главы на одну ступень) и n = 32. Настоящее значение — из --mode calibrate.
     */
    marginFallback: 0.09,
  },
  /** «Полная книга»: в каждом разделе не меньше стольких историй — иначе личность в ворота не идёт. */
  fullBookMinStories: 3,
  /** Оценщик книги (рубрика 1–5 «читается как книга»): ниже — пометить человеку. Пока отчёт, не ворота. */
  bookReadableMin: 3,
  /** Перевод главы в eval: средний смысл по обратному переводу 1–5 на языке не ниже (ворота #567). */
  translationMeaningMin: 4,
  /** Имена в переводе не по словарю семьи (#529). */
  translationNamesWrongMax: 0,
  /**
   * Перевод главы в продукте (#494, решения Данила 02.12 по #567 — варианты «г» и «б»): показ / скрытие перевода главой,
   * подтверждение major, повторы абзацев. Под этим именем их читает сборщик: lib/book/assemble/translate-policy.ts
   * (TRANSLATION_POLICY) → back.ts, translate.ts, job.ts, lib/book/level/review.ts.
   */
  translation: {
    /**
     * Смысл обратного перевода (1–5) ниже или равен этому — перевод главы на этом языке главой НЕ показывается
     * (на этом языке — переводы историй), в /admin/chapters — «проверить перевод». Перед этим — повтор абзацев.
     */
    meaningHide: 3,
    /**
     * Сколько major обратного перевода терпим у показанной главы. major засчитывается, только если его подтвердил
     * второй взгляд оценщика (`confirmMajor`); неподтверждённый — «спорно», не major.
     */
    majorMax: 0,
    /** major от обратного перевода засчитывается, только если оценщик (модель ≠ переводчика) согласен с ним отдельным вопросом. */
    confirmMajor: true,
    /** Сколько major одной главы отправляем на подтверждение (остальные — как major, без подтверждения). */
    confirmMax: 6,
    /**
     * Повторов перевода по замечаниям обратного перевода после первого перевода главы. Каждый повтор — только абзацы с
     * замечаниями (остальной текст сохраняем), а если место не найдено — глава целиком. «До 2 попыток на абзац».
     */
    paragraphAttempts: 2,
    /** Сколько абзацев главы переводим заново за один повтор (больше — повтор главы целиком). */
    paragraphsPerRetry: 6,
    /** Повтор перевода (целиком или абзаца) — следующей моделью маршрута translate (avoidModels с моделью прошлой попытки). */
    escalateModel: true,
    /** Попыток обратного перевода, когда ИИ недоступен; после — перевод показывается без проверки (scores.back.error). */
    backUnavailableAttempts: 2,
  },
} as const;

// ---------------- каталог ----------------

export type OtkLevel = "story" | "chapter" | "book" | "translation";
export type OtkMethod = "code" | "pairwise" | "rubric" | "backtranslation";
/** Что делает продукт, когда критерий не выполнен: показать как есть / скрыть (рассказами, без связки…) / пометить человеку. */
export type ProductAction = "show" | "hide" | "flag";
/** Версия книги (v2.5: Короткая / Стандарт / Полная). Сейчас у всех критериев одно значение — «Стандарт». */
export type BookVersion = "short" | "standard" | "full";
export const BOOK_VERSION: BookVersion = "standard";
export const BOOK_VERSION_RU: Record<BookVersion, string> = { short: "Короткая", standard: "Стандарт", full: "Полная" };

/** В2c (#1507): пороги ОТК, которые зависят от версии книги (длина и связность главы). */
export interface EditionOtk {
  /** Длина главы к сумме её рассказов: ниже — глава «сжата» (потеряла рассказанное), выше — «вода» */
  lengthMin: number;
  lengthMax: number;
  /** Новых слов-связок — не больше этой доли слов главы */
  newWordsMax: number;
  /** «Связность 1–5»: средняя ниже — глава рассказами */
  coherenceMin: number;
  /** Тонкий раздел: главу не собираем, рассказы как есть */
  thinMinSentences: number;
  thinMinWords: number;
}

const BASE_OTK: EditionOtk = {
  lengthMin: OTK_THRESHOLDS.lengthMin,
  lengthMax: OTK_THRESHOLDS.lengthMax,
  newWordsMax: OTK_THRESHOLDS.newWordsMax,
  coherenceMin: OTK_THRESHOLDS.coherenceMin,
  thinMinSentences: OTK_THRESHOLDS.thinMinSentences,
  thinMinWords: OTK_THRESHOLDS.thinMinWords,
};

/**
 * В2c (#1507, флаг book_editions): пороги по версии. Стандарт и Полная — общие числа OTK_THRESHOLDS байт в байт (у них
 * восемь глав, как у книги без версии). Короткая — пять глав, три из них сшиты из двух разделов: глава «плотнее, но не
 * сжатая» —
 *   • нижняя граница длины та же (0,85): вопросов меньше, но каждый ответ доходит до главы целиком, сжимать нельзя;
 *   • верхняя ниже (1,1 вместо 1,2) и новых слов-связок меньше (3 % вместо 4 %): в короткой книге «вода» заметнее, а шов
 *     между двумя разделами — не повод дописывать от себя;
 *   • «Связность» не ниже 3,0 (порог 2,8 + полоса второй оценки 0,2): у сшитой главы шов — главный риск, и решение не
 *     должно попадать в полосу, где одна оценка решает почти случайно.
 * Тонкий раздел — как у всех. Одно место правды: пороги читают и ворота eval версий (eval/editions), и проверки живого
 * сборщика (lib/book/assemble/checks.ts checkChapter по ChapterSource.edition, chapter.ts coherencePasses — В3a, #1508).
 */
export const OTK_BY_VERSION: Readonly<Record<BookVersion, EditionOtk>> = {
  short: {
    ...BASE_OTK,
    lengthMax: 1.1,
    newWordsMax: 0.03,
    coherenceMin: OTK_THRESHOLDS.coherenceMin + OTK_THRESHOLDS.secondJudgeBand,
  },
  standard: BASE_OTK,
  full: BASE_OTK,
};

/** Пороги главы для версии книги; семья без версии — общие (как Стандарт). */
export function otkThresholdsFor(version: BookVersion | null | undefined): EditionOtk {
  return version ? OTK_BY_VERSION[version] : BASE_OTK;
}

/** Наборы личностей eval (eval/otk/sets.ts). Ворота флага — только «Полная книга». */
export type PersonaSetId = "full-book" | "langs" | "hard";
export const PERSONA_SET_RU: Record<PersonaSetId, string> = { "full-book": "Полная книга", langs: "Языки", hard: "Трудные" };

/**
 * Правила продукта, на которые ссылаются критерии. Проверки главы — имена `CheckName` из lib/book/assemble/checks.ts
 * (тест паритета сверяет список); остальные — правила уровня книги и перевода.
 */
export const PRODUCT_RULES = {
  // глава: lib/book/assemble/checks.ts (CheckName)
  structure: "checks.ts — глава не пустая, все истории вошли, предложения не разорваны",
  facts: "checks.ts — ни одного имени, места, года, числа сверх историй и ни одного потерянного; новые слова в связках",
  voice: "checks.ts — «Голос» ≥ порога",
  length: "checks.ts — длина к историям",
  words: "checks.ts — слова семьи и слова родства как в историях",
  names: "checks.ts — «Перечень имён»",
  clean: "checks.ts — без голоса ведущего, «[неразборчиво]», скобок, заголовков",
  coherence: "chapter.ts judgeChapter — рубрика «Связность 1–5»",
  pairwise: "lib/otk/pairwise.ts — попарное сравнение «глава против рассказов» (подфлаг judge_pairwise)",
  status: "book_chapters.status / review — глава показывается главой или рассказами",
  // книга: lib/book/level/*
  link: "level/link.ts checkLink — связка без новых фактов и слов",
  conflicts: "level/conflicts.ts — противоречия между главами → «Проверьте: …»",
  inserts: "level/behest.ts, level/words.ts — «Наказ внукам» дословно, «Слова нашей семьи» из текста",
  recipe: "level/recipe.ts recipeOutside — «Рецепт семьи»: каждое слово карточки стоит в истории о блюде (подфлаг family_recipe)",
  profile: "level/profile.ts — сверка с анкетой (год и место рождения, имена родителей) → «Решения» семьи",
  // перевод: lib/book/assemble/translate.ts, back.ts, lib/pipeline/name-dict.ts
  "translate.rules": "translate.ts — правила kr-check / kk-check на главу",
  "translate.back": "back.ts — обратный перевод главы другой моделью, второй взгляд на major (#494, #567)",
  "translate.names": "lib/pipeline/name-dict.ts — имена перевода по словарю семьи (#529)",
} as const;
export type ProductRule = keyof typeof PRODUCT_RULES;

/** Метрики eval, которые считает eval/otk/report.ts (тест паритета сверяет с реестром METRICS). */
export const EVAL_METRICS = [
  "key_facts",
  "code_structure",
  "lost_in_assembly",
  "voice_share",
  "length_ratio",
  "family_words",
  "names_list",
  "clean",
  "pairwise_preference",
  "rubric_coherence",
  "shown_share",
  "book_readable",
  "link_violations",
  "conflicts_recall",
  "inserts_verbatim",
  "translation_shown",
  "translation_meaning",
  "translation_major",
  "translation_names",
] as const;
export type EvalMetric = (typeof EVAL_METRICS)[number];

/** Как ворота eval сравнивают метрику с порогом. `verdict` — попарное: вердикт «лучше» или «не хуже». */
export type GateOp = ">=" | "<=" | "==" | "verdict" | "report";

export interface OtkCriterion {
  id: string;
  level: OtkLevel;
  method: OtkMethod;
  /** Одной строкой — для паспорта и питча */
  title: string;
  /**
   * Правило продукта. `rules` — где оно в коде; `onFail` — что видит семья, когда не выполнено; `threshold` — число из
   * OTK_THRESHOLDS (если правило числовое). null + `evalOnly` — правила в продукте нет, и почему.
   */
  product: { rules: readonly ProductRule[]; onFail: ProductAction; threshold?: number; note: string } | null;
  /** Почему критерий есть только в eval (исключение из паритета — их список закреплён тестом). */
  evalOnly?: string;
  /** Метрика eval и порог ворот. `gate: false` — отчёт без голосования. */
  eval: { metric: EvalMetric; op: GateOp; threshold?: number; gate: boolean; note: string };
  /** Набор личностей, на котором решаем */
  set: PersonaSetId;
  bookVersion: BookVersion;
  /** Данных пока нет: код появится с этим PR (метрика в отчёте — «нет данных») */
  pending?: string;
}

const T = OTK_THRESHOLDS;
const std = { set: "full-book" as const, bookVersion: BOOK_VERSION };

export const OTK_SPEC: readonly OtkCriterion[] = [
  // ---- история ----
  {
    id: "story.key_facts",
    level: "story",
    method: "code",
    title: "Факты рассказчика дошли до книги",
    product: null,
    evalOnly: "эталон «Ключевые факты» есть только у вымышленных личностей eval; в продукте факты истории проверяет chapter.facts",
    eval: { metric: "key_facts", op: "report", gate: false, note: "✅ найден / ⚠️ искажён / ❌ потерян — по тексту, который видит читатель" },
    ...std,
  },
  // ---- глава: проверки кодом ----
  {
    id: "chapter.structure",
    level: "chapter",
    method: "code",
    title: "Глава цела: все истории вошли, фразы не разорваны",
    product: { rules: ["structure"], onFail: "hide", note: "не прошла — раздел рассказами" },
    eval: { metric: "code_structure", op: "report", gate: false, note: "глав с отказом по структуре" },
    ...std,
  },
  {
    id: "chapter.facts",
    level: "chapter",
    method: "code",
    title: "Ничего не добавлено и не потеряно",
    product: { rules: ["facts"], onFail: "hide", threshold: T.newWordsMax, note: "имя, место, год, число сверх историй или потерянное — раздел рассказами; человек не выпускает" },
    eval: { metric: "lost_in_assembly", op: "==", threshold: 0, gate: true, note: "факты-якоря, которые были в историях, а из показанного пропали" },
    ...std,
  },
  {
    id: "chapter.voice",
    level: "chapter",
    method: "code",
    title: "Голос рассказчика сохранён",
    product: { rules: ["voice"], onFail: "hide", threshold: T.voiceMin, note: "ниже порога — рассказами; человек может выпустить главой" },
    eval: { metric: "voice_share", op: ">=", threshold: T.voiceMin, gate: true, note: "доля почти дословных предложений в показанном" },
    ...std,
  },
  {
    id: "chapter.length",
    level: "chapter",
    method: "code",
    title: "Длина как у историй",
    product: { rules: ["length"], onFail: "hide", threshold: T.lengthMin, note: `${T.lengthMin}–${T.lengthMax} от суммы историй` },
    eval: { metric: "length_ratio", op: "report", gate: false, note: "глав с отказом по длине" },
    ...std,
  },
  {
    id: "chapter.words",
    level: "chapter",
    method: "code",
    title: "Слова семьи как в историях",
    product: { rules: ["words"], onFail: "hide", note: "слово семьи пропало или заменено русским — рассказами" },
    eval: { metric: "family_words", op: "report", gate: false, note: "глав с отказом по словам семьи" },
    ...std,
  },
  {
    id: "chapter.names",
    level: "chapter",
    method: "code",
    title: "Нет абзацев-перечней имён",
    product: { rules: ["names"], onFail: "hide", threshold: T.namesThreshold, note: `абзац с ≥ ${T.namesThreshold} новыми людьми по имени — рассказами` },
    eval: { metric: "names_list", op: "==", threshold: 0, gate: true, note: "абзацев-перечней в показанном" },
    ...std,
  },
  {
    id: "chapter.clean",
    level: "chapter",
    method: "code",
    title: "Без голоса ведущего и служебных пометок",
    product: { rules: ["clean"], onFail: "hide", note: "«Теперь про…», «[неразборчиво]», скобки, заголовки — рассказами" },
    eval: { metric: "clean", op: "report", gate: false, note: "глав с отказом по чистоте" },
    ...std,
  },
  // ---- глава: главный вопрос ----
  {
    id: "chapter.pairwise",
    level: "chapter",
    method: "pairwise",
    title: "Глава читается не хуже рассказов по отдельности",
    product: {
      rules: ["pairwise"],
      onFail: "flag",
      threshold: T.pairwise.parity,
      note: "подфлаг judge_pairwise: судья предпочёл главу или «равно» при чистых проверках кодом — глава; предпочёл рассказы — рассказами + пометка в /admin/chapters («Всё равно показать главой»)",
    },
    eval: {
      metric: "pairwise_preference",
      op: "verdict",
      threshold: T.pairwise.parity,
      gate: true,
      note: "доля побед главы с 95 % интервалом (bootstrap по главам); ворота — вердикт «лучше» или «не хуже», допуск — из калибровки шума",
    },
    ...std,
  },
  {
    id: "chapter.rubric",
    level: "chapter",
    method: "rubric",
    title: "Диагностика: связность по осям 1–5",
    product: { rules: ["coherence"], onFail: "hide", threshold: T.coherenceMin, note: "без подфлага judge_pairwise средняя ниже порога — рассказами; с подфлагом — только подсказка «где чинить»" },
    eval: { metric: "rubric_coherence", op: "report", gate: false, note: "швы · ход · порядок · противоречия · повторы — где чинить, не ворота" },
    ...std,
  },
  {
    id: "chapter.shown",
    level: "chapter",
    method: "code",
    title: "Доля глав, показанных главой",
    product: { rules: ["status"], onFail: "show", note: "глава не прошла — семья видит рассказы, как раньше" },
    eval: { metric: "shown_share", op: "report", gate: false, note: "по языкам книги; сколько глав дошло до читателя главой" },
    ...std,
  },
  // ---- книга ----
  {
    id: "book.readable",
    level: "book",
    method: "rubric",
    title: "Читается как одна книга",
    product: null,
    evalOnly: "оценщик книги пока только в eval (v2.5: кнопка в «Паспорте книги»); в продукте связность книги держат связки и сверка противоречий",
    eval: { metric: "book_readable", op: "report", threshold: T.bookReadableMin, gate: false, note: "сквозной ход · переходы · повторы между главами · единый голос, 1–5; не откалиброван — отчёт" },
    ...std,
  },
  {
    id: "book.links",
    level: "book",
    method: "code",
    title: "Связки между главами без новых фактов",
    product: { rules: ["link"], onFail: "hide", threshold: T.linkMaxWords, note: "связка не прошла проверку — глава выходит без связки" },
    eval: { metric: "link_violations", op: "==", threshold: 0, gate: true, note: "показанных связок с новым именем, местом, годом или словом" },
    ...std,
  },
  {
    id: "book.conflicts",
    level: "book",
    method: "code",
    title: "Противоречия между главами найдены",
    product: { rules: ["conflicts", "profile"], onFail: "flag", note: "семье — блок «Решения» на её странице со ссылками на обе истории (и сверка с анкетой: год и место рождения, имена родителей); сами не правим, в PDF блок не идёт" },
    eval: { metric: "conflicts_recall", op: "report", gate: false, note: "посев: год события сдвинут в другой главе — доля найденных; и сколько найдено в самих книгах" },
    ...std,
  },
  {
    id: "book.inserts",
    level: "book",
    method: "code",
    title: "Вставки дословны",
    product: { rules: ["inserts", "recipe"], onFail: "hide", threshold: T.behestMax, note: "«Наказ внукам» — только дословные фразы; слово без значения во вставку не идёт; «Рецепт семьи» — каждое слово карточки стоит в истории о блюде, иначе карточки нет" },
    eval: { metric: "inserts_verbatim", op: "==", threshold: 1, gate: true, note: "доля фраз «Наказа» и слов вставки, которые дословно стоят в тексте книги" },
    ...std,
  },
  // ---- перевод ----
  {
    id: "translation.rules",
    level: "translation",
    method: "code",
    title: "Перевод главы проходит правила языка",
    product: { rules: ["translate.rules"], onFail: "hide", note: "не прошёл — на этом языке раздел показывается переводами рассказов" },
    eval: { metric: "translation_shown", op: "report", gate: false, note: "доля глав, показанных главой, по языкам" },
    set: "langs",
    bookVersion: BOOK_VERSION,
  },
  {
    id: "translation.meaning",
    level: "translation",
    method: "backtranslation",
    title: "Смысл перевода сохранён",
    product: { rules: ["translate.back"], onFail: "flag", threshold: T.translation.meaningHide, note: "смысл ≤ порога после повторов абзацев — на этом языке переводы рассказов и «проверить перевод» в /admin/chapters" },
    eval: { metric: "translation_meaning", op: ">=", threshold: T.translationMeaningMin, gate: false, note: "смысл 1–5 по обратному переводу другой моделью" },
    set: "langs",
    bookVersion: BOOK_VERSION,
  },
  {
    id: "translation.major",
    level: "translation",
    method: "backtranslation",
    title: "Нет грубых расхождений перевода",
    product: { rules: ["translate.back"], onFail: "flag", threshold: T.translation.majorMax, note: "major, подтверждённый вторым взглядом, после повторов абзацев — переводы рассказов и «проверить перевод»" },
    eval: { metric: "translation_major", op: "<=", threshold: T.translation.majorMax, gate: false, note: "major обратного перевода у показанных глав" },
    set: "langs",
    bookVersion: BOOK_VERSION,
  },
  {
    id: "translation.names",
    level: "translation",
    method: "code",
    title: "Имена в переводе — по словарю семьи",
    product: { rules: ["translate.names"], onFail: "hide", threshold: T.translationNamesWrongMax, note: "имя приводится к словарю кодом; не вышло — «проверить перевод»" },
    eval: { metric: "translation_names", op: "<=", threshold: T.translationNamesWrongMax, gate: false, note: "имён не по словарю" },
    set: "langs",
    bookVersion: BOOK_VERSION,
  },
];

export const criterion = (id: string): OtkCriterion => {
  const c = OTK_SPEC.find((x) => x.id === id);
  if (!c) throw new Error(`ОТК: нет критерия «${id}»`);
  return c;
};

/** Критерии, которые голосуют в воротах флага (набор «Полная книга»). */
export const gateCriteria = (): OtkCriterion[] => OTK_SPEC.filter((c) => c.eval.gate);

export const LEVEL_RU: Record<OtkLevel, string> = { story: "история", chapter: "глава", book: "книга", translation: "перевод" };
export const METHOD_RU: Record<OtkMethod, string> = { code: "код", pairwise: "попарно", rubric: "рубрика", backtranslation: "обратный перевод" };
export const ACTION_RU: Record<ProductAction, string> = { show: "показать", hide: "скрыть", flag: "пометить человеку" };
