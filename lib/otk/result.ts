// ОТК книги: результат проверки ОДНОЙ книги (одной личности eval или одного рассказчика семьи) — контракт между
// прогоном и отчётом (docs/v2/QUALITY_OTK.md §6).
//
//   eval:    прогон одной личности пишет этот JSON (scripts/eval-assembler.ts --mode … --result-dir <папка>);
//            отчёт по любому числу файлов собирает ОДНА функция buildQualityReport(results) из eval/otk/report.ts.
//            Прогоны можно гонять параллельно (матрица в Actions): файлы независимы, порядок не важен.
//   продукт: «Паспорт книги» в /admin/chapters строит тот же объект из book_chapters (lib/otk/from-rows.ts).
//
// Форму не ломать без нужды: новое поле — необязательное; смена смысла поля — OTK_RESULT_VERSION + 1.
// Только вымышленные личности eval и главы, которые команда и так видит в админке; ключей и токенов здесь нет.
import { z } from "zod";

export const OTK_RESULT_VERSION = 1;

const lang = z.enum(["ru", "ko", "kk"]);
const block = z.enum(["roots", "childhood", "youth", "work", "love", "hardship", "traditions", "legacy"]);

/** Кого предпочёл судья: главу, рассказы по отдельности или «равно». */
export const pairwiseVerdict = z.enum(["chapter", "stories", "tie"]);
export type PairwiseVerdict = z.infer<typeof pairwiseVerdict>;

/** Оси попарного сравнения и рубрики-диагностики (prompts/judge-pairwise.md). */
export const PAIRWISE_AXES = ["coherence", "order", "voice", "repeats"] as const;
export type PairwiseAxis = (typeof PAIRWISE_AXES)[number];
export const PAIRWISE_AXIS_RU: Record<PairwiseAxis, string> = { coherence: "связность", order: "порядок", voice: "голос", repeats: "повторы" };

const axisVerdicts = z.object({ coherence: pairwiseVerdict, order: pairwiseVerdict, voice: pairwiseVerdict, repeats: pairwiseVerdict });

/** Один заход судьи: какой вариант стоял первым (A) и что он ответил — уже в терминах «глава / рассказы». */
export const pairwiseOrder = z.object({
  first: z.enum(["chapter", "stories"]),
  winner: pairwiseVerdict,
  axes: axisVerdicts,
  reason: z.string().default(""),
});

export const pairwiseResult = z.object({
  /** Итог: оба порядка согласны — их ответ; не согласны — «равно» */
  verdict: pairwiseVerdict,
  /** Оба порядка дали один ответ */
  agreed: z.boolean(),
  orders: z.array(pairwiseOrder).max(2),
  /** По осям — так же: согласие двух порядков, иначе «равно» */
  axes: axisVerdicts,
  /** Причина одной строкой (из согласного ответа; при несогласии — обе) */
  reason: z.string().default(""),
  judge: z.string().default(""),
});
export type PairwiseResult = z.infer<typeof pairwiseResult>;

/** Рубрика «Связность 1–5» — только диагностика «где чинить». */
export const rubricResult = z.object({
  seams: z.number(),
  flow: z.number(),
  order: z.number(),
  consistency: z.number(),
  repeats: z.number(),
  avg: z.number(),
  comment: z.string().default(""),
});

/** Перевод главы на язык книги. */
export const chapterLang = z.object({
  lang,
  /** Что видит читатель на этом языке: перевод главы или переводы рассказов */
  shown: z.enum(["chapter", "stories"]),
  /** Смысл 1–5 по обратному переводу; null — не мерили */
  meaning: z.number().nullable().default(null),
  /** major обратного перевода; null — не мерили */
  major: z.number().nullable().default(null),
  /** Имён не по словарю семьи; null — не мерили */
  namesWrong: z.number().nullable().default(null),
  /** Почему перевод главы не показан */
  reasons: z.array(z.string()).default([]),
  /**
   * #615: причина одним словом — чтобы долю «не главой» можно было разложить без чтения текстов причин.
   * base_stories — раздел и по-русски показан рассказами (переводить главой нечего): это знаменатель, а не качество перевода;
   * rules — перевод не прошёл правила без ИИ; major — major обратного перевода, подтверждённый вторым взглядом;
   * meaning — смысл ≤ порога; error — перевод или обратный перевод не состоялись (сбой ИИ, лимит прогона).
   */
  why: z.enum(["base_stories", "rules", "major", "meaning", "error"]).optional(),
  /** #600: сколько раундов повтора перевода по обратному переводу состоялось (до TRANSLATION_POLICY.paragraphAttempts) */
  rounds: z.number().int().nonnegative().optional(),
  /** #600: повтор был нужен, но не состоялся — причина (ИИ недоступен: какие модели и почему; лимит вызовов прогона) */
  retryError: z.string().optional(),
});

export const otkChapter = z.object({
  block,
  title: z.string(),
  stories: z.number().int().nonnegative(),
  /**
   * Что видит читатель по правилам продукта (lib/otk/spec.ts): chapter — глава; stories — рассказы по отдельности;
   * unrated — глава ждёт: сбой ИИ на сборке или у судьи (не отказ главе — в продукте шаг повторит таймер).
   */
  shown: z.enum(["chapter", "stories", "unrated"]),
  /**
   * #576: у unrated — на каком шаге сбой ИИ («ответ не JSON», «неверный формат», модель недоступна): assemble — глава не
   * собрана, judge — собрана, но судья не ответил. Такие разделы не «отклонённые» и в долю отклонённых не идут.
   */
  aiFailure: z.enum(["assemble", "judge"]).optional(),
  /** Почему рассказами (проверки кодом и / или судья) */
  reasons: z.array(z.string()).default([]),
  /** Глава не собиралась вовсе: рассказчик отвечает одним-двумя словами (#530) */
  thin: z.boolean().default(false),
  /** Проверки кодом собранного текста (те же, что в продукте) */
  code: z.object({
    ok: z.boolean(),
    /** Имена непрошедших проверок (CheckName) */
    failed: z.array(z.string()).default([]),
    /** «Голос» собранного текста; null — рассказ не по-русски или главы нет */
    voice: z.number().nullable().default(null),
    lengthRatio: z.number().nullable().default(null),
    /** Потеряно при сборке по проверке кода */
    lost: z.array(z.string()).default([]),
    /** Исправлено без ИИ */
    fixed: z.number().int().nonnegative().default(0),
    attempts: z.number().int().nonnegative().default(0),
  }),
  /** Метрики того, что ВИДИТ читатель (глава или рассказы) */
  reader: z.object({
    /** Предложений всего / почти дословных — «Голос»; null — не меряем (рассказ по-казахски) */
    voice: z.object({ sentences: z.number(), verbatim: z.number() }).nullable().default(null),
    /** Абзацев / из них перечней имён */
    names: z.object({ paragraphs: z.number(), flagged: z.number() }),
  }),
  /** Попарное сравнение «глава против рассказов»; null — главы нет или судья не ответил */
  pairwise: pairwiseResult.nullable().default(null),
  /** Рубрика собранной главы (диагностика); null — не оценивали */
  rubric: rubricResult.nullable().default(null),
  /** Перевод главы по языкам книги (кроме языка рассказа) */
  langs: z.array(chapterLang).default([]),
  /** Тексты двух вариантов — для --mode ab и чтения глазами; в сводный отчёт не идут */
  texts: z.object({ chapter: z.string(), stories: z.string() }).optional(),
  /**
   * Чат D (#850, флаг chapter_polish): литературная запись главы, показанной главой. applied — прошла проверки кодом и
   * судью фактов (читатель видит её); reasons — почему нет; facts — расхождений у судьи фактов и их виды; pairwise —
   * попарный судья «запись (роль chapter) против текущей главы (роль stories)», только у применённых; newWords — фразы
   * записи с новыми словами (сигнал «связка с новым содержанием»). before / after — тексты для чтения глазами (не в отчёт).
   */
  polish: z
    .object({
      applied: z.boolean(),
      reasons: z.array(z.string()).default([]),
      lengthRatio: z.number().nullable().default(null),
      facts: z.object({ issues: z.number(), kinds: z.record(z.string(), z.number()).default({}) }).nullable().default(null),
      pairwise: pairwiseResult.nullable().default(null),
      newWords: z.array(z.string()).default([]),
      before: z.string().optional(),
      after: z.string().optional(),
    })
    .optional(),
  /**
   * Чат Q1 (#1083 #1084 #1085): то, что видит читатель главы, — повторы соседнего абзаца (фразы), серии из ≥ 3 коротких
   * абзацев подряд, рассказы о родственнике в разделе о самом рассказчике (пункты «Работа и дело» / «Юность»). Только у
   * собранного текста главы; нет поля — не мерили (прогон до Q1).
   */
  q1: z.object({ repeats: z.array(z.string()).default([]), shortRuns: z.number().int().nonnegative().default(0), kinInSelf: z.array(z.string()).default([]) }).optional(),
});
export type OtkChapter = z.infer<typeof otkChapter>;

/** Уровень книги (§3.7–3.8). */
export const otkBook = z.object({
  /** «Читается как одна книга» 1–5 (prompts/judge-book.md); null — не оценивали */
  readable: z
    .object({ thread: z.number(), transitions: z.number(), repeats: z.number(), voice: z.number(), avg: z.number(), comment: z.string().default("") })
    .nullable()
    .default(null),
  /** Связки: сколько пар соседних глав, сколько связок показано, какие из показанных нарушают «без новых фактов» */
  /** aiFailed (#576) — связок, не сделанных из-за сбоя ИИ («неверный формат»): не «связка не прошла проверку» */
  /** Q3 (#1162): echo — показанные связки, которые повторяют начало своей главы; host — голосом ведущего («А дальше у меня про…»). Нет поля — прогон до Q3 */
  /** Q4 (#1174): agree — «раздел: лицо | число | род» — связка не согласована с рассказчиком («я … растёт»). Нет поля — прогон до Q4 */
  links: z.object({ total: z.number(), made: z.number(), violations: z.array(z.string()).default([]), aiFailed: z.number().optional(), echo: z.array(z.string()).optional(), host: z.array(z.string()).optional(), agree: z.array(z.string()).optional() }),
  /** Противоречия: найдено в книге; посев (год события сдвинут в другой главе) — сколько посеяно и найдено */
  conflicts: z.object({ found: z.number(), seeded: z.number(), seededFound: z.number(), /** посеянные события, которые сверка не нашла */ missed: z.array(z.string()).default([]) }),
  /** Вставки: фраз «Наказа» всего / дословных; слов вставки всего / стоящих в тексте; слов без значения */
  inserts: z.object({ behest: z.number(), behestVerbatim: z.number(), words: z.number(), wordsInText: z.number(), missingWords: z.number() }),
});
export type OtkBook = z.infer<typeof otkBook>;

export const otkPersonaResult = z.object({
  version: z.literal(OTK_RESULT_VERSION),
  /** Ключ личности eval (saule) или id рассказчика в продукте */
  persona: z.string(),
  name: z.string(),
  /** Наборы, в которые входит личность: full-book | langs | hard (lib/otk/spec.ts) */
  sets: z.array(z.string()).default([]),
  source: z.enum(["script", "simulation", "family"]),
  /** Режим ИИ прогона: mock | gemini | … (mock — оценка не показательна) */
  aiMode: z.string().default("mock"),
  bookVersion: z.enum(["short", "standard", "full"]).default("standard"),
  /** Языки книги, первый — язык рассказа */
  langs: z.array(lang).default(["ru"]),
  startedAt: z.string(),
  durationMs: z.number().nonnegative().default(0),
  commit: z.string().optional(),
  /** Подпись варианта для --mode ab: ветка или промпт */
  variant: z.string().optional(),
  models: z.object({ stories: z.array(z.string()).default([]), assemble: z.array(z.string()).default([]), judge: z.array(z.string()).default([]) }).default({ stories: [], assemble: [], judge: [] }),
  /** Вызовы ИИ: живые и из кэша; цена живых, $ (null — не считали) */
  calls: z.object({ live: z.number(), cached: z.number(), usd: z.number().nullable().default(null) }).default({ live: 0, cached: 0, usd: null }),
  /** Историй по разделам — «Полная книга» требует ≥ 3 в каждом */
  storiesPerBlock: z.record(z.string(), z.number()).default({}),
  /**
   * #727 (решение Данила 03.12): книга с флагом multi_topic — пунктов костяка раздела, о которых рассказано: свой рассказ
   * на вопрос пункта или пункт задет в другом ответе (stories.touched). С флагом интервью задаёт меньше вопросов, и
   * «Полная книга» считается по этому полю, а не по числу историй. Нет поля — книга без флага: по storiesPerBlock.
   */
  spinePerBlock: z.record(z.string(), z.number()).optional(),
  chapters: z.array(otkChapter),
  book: otkBook.nullable().default(null),
  /** Эталон «Ключевые факты» личности в том, что видит читатель; null — эталона нет (продукт) */
  facts: z
    .object({ found: z.number(), distorted: z.number(), lost: z.number(), lostInAssembly: z.array(z.string()).default([]) })
    .nullable()
    .default(null),
  errors: z.array(z.string()).default([]),
  /** Чат D (#850): эталонные факты в том, что видит читатель, без литературной записи (base) и с ней (polished) */
  polishFacts: z
    .object({
      base: z.object({ found: z.number(), distorted: z.number(), lost: z.number() }),
      polished: z.object({ found: z.number(), distorted: z.number(), lost: z.number() }),
    })
    .optional(),
});
export type OtkPersonaResult = z.infer<typeof otkPersonaResult>;
/** То же до разбора zod: необязательные поля можно не писать. */
export type OtkPersonaResultInput = z.input<typeof otkPersonaResult>;

/** Разбор файла результата; чужая версия или форма — ошибка с понятным текстом. */
export function parseOtkResult(raw: unknown): OtkPersonaResult {
  const v = (raw as { version?: unknown } | null)?.version;
  if (v !== OTK_RESULT_VERSION) throw new Error(`ОТК: версия результата ${String(v)}, отчёт понимает ${OTK_RESULT_VERSION}`);
  return otkPersonaResult.parse(raw);
}
