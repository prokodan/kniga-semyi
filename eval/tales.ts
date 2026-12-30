// eval порога и объёма сказок (#466, docs/v2/TALES.md §4.3): на каком объёме материала сюжет держится без выдумок и повторов.
// Два прогона на тех же историях тестовых личностей:
//   • «История для самых маленьких» — prompts/tale.md + tale.little.md (4 страницы), вход с явными полями (#470), 3 / 5 / 8 глав;
//   • «Сказка 2.0» — prompts/tale_v2.md (10 страниц), 3 / 5 / 8 разделов × по одной истории из раздела и все истории:
//     порог открытия в разделах и в историях (#471) — см. runTale2Volumes ниже.
//
// На каждой тестовой личности (ответы из таблиц, edit как в конвейере — eval/assembler.ts → storiesFromScript) пишем сказку
// по 3 / 5 / 8 главам (выбор глав — как в lib/tale/pick, только без потолка 5) и считаем без ИИ:
// — флажки checkTale (eval/prompt-checks.ts): страницы, длинные фразы, страшное, чужие годы и имена, финал, английский промпт;
// — «выдумки» — имена и места с большой буквы, которых нет в главах (часть флажков, отдельным числом);
// — «повторы» — пары страниц с общей тройкой слов (сюжет ходит по кругу);
// — «покрытие» — доля глав входа, чьё отличительное слово есть в сказке (материал не пропал);
// — «отчества» — сколько раз модель вставила отчество / фамилию (их потом убирает namesOnly, но считаем «до»).
//
// #541: «биография в масках» у «Сказки 2.0» — оценщик (шаг judge, промпт eval/judge.tale.md, не та модель, что писала):
// «сказка с одной целью героя или пересказ жизни по порядку?» 1–5, страницы-этапы жизни, и заодно сверка опоры страниц
// на главы (`source` — со слов автора). Прежняя эвристика по словам этапов жизни (BIOGRAPHY в eval/prompt-checks.ts)
// остаётся запасной (оценщик недоступен) и колонкой для сравнения. Плюс проверка без ИИ: числа из жизни («35 лет»).
//
// #614 (вариант Б): «Сказка 2.0» пишется как в продукте — два вызова: план (шаг tale_plan) → проверка плана кодом
// (lib/tale/plan.ts → checkPlan) → один повтор плана с замечанием → текст строго по лучшему плану (tale_v2, план во входе).
// Опора страницы = опора шага плана (её ставит код). Ворота PR — tale2Gates(): планов прошло проверку кода ≥ 90 %,
// «биография в масках» (≤ 2) — не больше 2 из 24, «сказка» (4–5) — не меньше 12 из 24, неверных опор страниц — 0,
// «N лет», настоящих мест и дат — 0; себестоимость текста «до / после» — числом.
import type { AiRouter, RunOptions } from "@/lib/ai/router";
import { AiUnavailableError, type AiInput, type AiOutput } from "@/lib/ai/types";
import { familyLooks, firstName, namesOnly, taleStorytellerName } from "@/lib/tale/base";
import { DIDACTIC_RETRY_MIN, didacticCount, didacticOutsideMoral } from "@/lib/tale/didactic";
import { pickTale2Stories, taleInputStories, type TaleStory } from "@/lib/tale/pick";
import {
  dateIn,
  checkText,
  LIFE_NUMBER_MIN as PLAN_LIFE_NUMBER_MIN,
  needsPlanRetry,
  planAttempt,
  planForText,
  planStories,
  realWorldIn,
  storedPlan,
  taleV2Input,
  yearSpans as planYearSpans,
  type PlanAttempt,
  type PlanViolationCode,
  type TextViolation,
} from "@/lib/tale/plan";
import { TALE2_MIN_SECTIONS, TALE2_MIN_STORIES, TALE2_PAGES } from "@/lib/tale/types";
import { LIFE_BLOCKS, type BookLang } from "@/lib/types";
import { storiesFromScript, type AsmStory } from "./assembler";
import { BIOGRAPHY, checkTale, checkTale2, pickTaleChapters, type TextIssue } from "./prompt-checks";
import { SimBudgetError } from "./sim/budget";
import type { Persona } from "./sim/persona";

export const TALE_VOLUMES = [3, 5, 8] as const;

export interface TaleVolumeRun {
  persona: string;
  chapters: number;
  title: string | null;
  pages: string[];
  words: number;
  issues: TextIssue[];
  /** флажки по видам */
  flags: Record<TaleFlagKind, number>;
  repeats: number;
  /** 0–1 */
  coverage: number;
  patronymics: number;
  error?: string;
}

export type TaleFlagKind = "pages" | "length" | "scary" | "strangers" | "years" | "finale" | "other";

export function flagKind(issue: string): TaleFlagKind {
  if (/страниц \d+/.test(issue)) return "pages";
  if (/предложени|длинное/.test(issue)) return "length";
  if (/страшное/.test(issue)) return "scary";
  if (/нет в главах/.test(issue)) return "strangers";
  if (/год \d+/.test(issue)) return "years";
  if (/финал/.test(issue)) return "finale";
  return "other";
}

const words = (s: string) => s.toLowerCase().replace(/ё/g, "е").match(/\p{L}+/gu) ?? [];

/**
 * Пары страниц с общей тройкой слов (без служебных) — сюжет повторяется. min — сколько общих троек нужно паре: у «Сказки
 * 2.0» присказка («кто умеет ждать, тот…») по правилам возвращается 2–3 раза — там повтор считаем с трёх общих троек.
 */
export function repeatPairs(pages: readonly string[], min = 1): number {
  const STOP = new Set("и в на с по к у о а но не что как это он она они его ее их был была было были там тут то же за из от до для".split(" "));
  const tri = pages.map((p) => {
    const w = words(p).filter((x) => !STOP.has(x) && x.length > 2);
    const out = new Set<string>();
    for (let i = 0; i + 2 < w.length; i++) out.add(`${w[i]} ${w[i + 1]} ${w[i + 2]}`);
    return out;
  });
  let n = 0;
  for (let i = 0; i < tri.length; i++) for (let j = i + 1; j < tri.length; j++) if ([...tri[i]!].filter((t) => tri[j]!.has(t)).length >= min) n++;
  return n;
}

/**
 * Покрытие: у каждой главы входа — её «отличительные» слова (≥ 5 букв, нет в других главах); глава покрыта, если основа
 * (5 букв) хоть одного такого слова есть в сказке.
 */
export function coverage(chapters: readonly { text_ru: string }[], tale: string): number {
  if (!chapters.length) return 0;
  const stems = (t: string) => new Set(words(t).filter((w) => w.length >= 5).map((w) => w.slice(0, 5)));
  const per = chapters.map((c) => stems(c.text_ru));
  const taleStems = stems(tale);
  let covered = 0;
  per.forEach((s, i) => {
    const own = [...s].filter((x) => per.every((o, j) => j === i || !o.has(x)));
    if (own.some((x) => taleStems.has(x))) covered++;
  });
  return covered / chapters.length;
}

/** Сколько отчеств / фамилий рассказчика вставила модель (до подстраховки namesOnly). */
export function patronymicLeaks(text: string, fullName: string): number {
  const cleaned = namesOnly(text, [fullName]);
  return Math.max(0, words(text).length - words(cleaned).length);
}

export interface TaleEvalOptions {
  /** «Сказка 2.0»: плотности материала (по умолчанию обе) */
  densities?: readonly Tale2Density[];
  /** #541: оценщик сюжета «Сказки 2.0» (по умолчанию включён; false — только проверки без ИИ) */
  judge?: boolean;
  /** #541: модель, которая написала последнюю сказку (null — ответ из кэша, автор неизвестен): оценщик её не берёт */
  writer?: () => string | null;
  /** #614: оценщик сюжета — мимо кэша (повторный прогон, чтобы увидеть шум оценщика на тех же сказках) */
  judgeFresh?: boolean;
  /** #675: роутер шага «следующая модель» оценщика сюжета — полный маршрут judge (Flash-Lite → Flash → модель OpenAI). Нет — тот же, что у сказок */
  judgeNextAi?: Pick<AiRouter, "run">;
  persona: Persona;
  ai: Pick<AiRouter, "run">;
  volumes?: readonly number[];
  /** уже готовые истории (тест) — иначе storiesFromScript */
  stories?: AsmStory[];
  /**
   * Л9b (#1431): язык сказки — как в продукте у книги без русского (lang во входе tale / tale_plan / tale_v2, проверки по
   * языку сказки). Нет / ru — как раньше. Истории личностей — русские: проверяется, что сказка пишется на языке книги.
   */
  lang?: BookLang;
}

/** Л9b: письмо языка сказки — страница не на языке сказки (русский текст в казахской / английской сказке) — замечание «язык». */
const LANG_SCRIPT: Partial<Record<BookLang, { ok: RegExp; name: string }>> = {
  kk: { ok: /[әғқңөұүһі]/i, name: "казахских букв" },
  uk: { ok: /[іїєґ]/i, name: "украинских букв" },
  en: { ok: /^[^\u0400-\u04FF]*$/u, name: "только латиницы" },
  ko: { ok: /[\uAC00-\uD7AF]/u, name: "хангыля" },
};

export function langIssues(pages: readonly string[], lang: BookLang | undefined, names: readonly string[] = []): TextIssue[] {
  const want = lang && lang !== "ru" ? LANG_SCRIPT[lang] : undefined;
  if (!want) return [];
  // имена из входа (внуки, рассказчик) пишутся как во входе — их письмо не считаем (у английской сказки «Алина» — не ошибка)
  const strip = (p: string) => names.filter(Boolean).reduce((t, n) => t.split(n).join(" "), p);
  return pages.flatMap((p, i) => (want.ok.test(strip(p)) ? [] : [{ text: p.slice(0, 80), issue: `язык: стр. ${i + 1} — нет ${want.name} (сказка не на языке книги)` }]));
}

/** Л9b: у сказки не по-русски замечание «текст не по-русски» (проверка русской сказки) — не замечание. */
const notRussianNote = (lang: BookLang | undefined) => (it: TextIssue) => !(lang && lang !== "ru" && /текст не по-русски/.test(it.issue));

export async function runTaleVolumes(o: TaleEvalOptions): Promise<{ runs: TaleVolumeRun[]; available: number; errors: string[] }> {
  const errors: string[] = [];
  const stories = o.stories ?? (await storiesFromScript(o.persona, o.ai));
  const done = stories.filter((s) => s.text_ru?.trim()).map((s) => ({ block: s.block, title: s.title, text_ru: s.text_ru }));
  // вход — как в продукте с флагом little_story (#470): явные поля, к промпту дописывается prompts/tale.little.md
  const explicit = {
    storytellerName: firstName(o.persona.name) || taleStorytellerName(o.persona.name, o.persona.gender ?? null),
    grandchildren: [] as string[],
    gender: o.persona.gender ?? null,
    finale: true,
    appearance: familyLooks(o.persona.packs ?? null, o.persona.name),
  };
  const runs: TaleVolumeRun[] = [];
  for (const n of o.volumes ?? TALE_VOLUMES) {
    if (done.length < n) continue;
    const chapters = pickTaleChapters(done, n);
    const source = { ...explicit, stories: chapters, ...(o.lang && o.lang !== "ru" ? { lang: o.lang } : {}) };
    const base: TaleVolumeRun = {
      persona: o.persona.key,
      chapters: n,
      title: null,
      pages: [],
      words: 0,
      issues: [],
      flags: { pages: 0, length: 0, scary: 0, strangers: 0, years: 0, finale: 0, other: 0 },
      repeats: 0,
      coverage: 0,
      patronymics: 0,
    };
    let tale: AiOutput<"tale">;
    try {
      tale = await o.ai.run("tale", source, {});
    } catch (e) {
      if (!(e instanceof AiUnavailableError || e instanceof SimBudgetError)) throw e;
      errors.push(`${o.persona.key} × ${n}: ${e.message}`);
      runs.push({ ...base, error: e.message });
      continue;
    }
    // проверки — с полным именем в источнике: имя героя («Гүлнар») из «Гүлнар (бабушка)» не считается чужим
    const checks = checkTale(tale, { storytellerName: `${o.persona.name} ${firstName(o.persona.name)}`, stories: chapters, ...(o.lang && o.lang !== "ru" ? { lang: o.lang } : {}) });
    const all = checks.pages.join("\n");
    checks.issues.push(...langIssues(checks.pages, o.lang, [explicit.storytellerName, o.persona.name]));
    checks.issues = checks.issues.filter(notRussianNote(o.lang));
    for (const it of checks.issues) base.flags[flagKind(it.issue)]++;
    runs.push({
      ...base,
      title: checks.title,
      pages: checks.pages,
      words: words(all).length,
      issues: checks.issues,
      repeats: repeatPairs(checks.pages),
      coverage: coverage(chapters, all),
      patronymics: patronymicLeaks(`${checks.title}\n${all}`, o.persona.name),
    });
  }
  return { runs, available: done.length, errors };
}

// ---------------- «Сказка 2.0»: порог в разделах и историях ----------------

export const TALE2_SECTION_VOLUMES = [3, 5, 8] as const;

/**
 * cast — слово с большой буквы не из списка героев (эпизодический герой, эпитет): подсказка промпту, в порог не идёт;
 * life (#541) — число из жизни («тридцать пять лет»), перенесённое из глав в сказку.
 */
export type Tale2FlagKind = "pages" | "length" | "scary" | "real" | "cast" | "years" | "life" | "finale" | "moral" | "pictures" | "anchor" | "plot" | "other";

export function tale2FlagKind(issue: string): Tale2FlagKind {
  if (/^страниц \d+/.test(issue)) return "pages";
  if (/предложени|длинное/.test(issue)) return "length";
  if (/страшное/.test(issue)) return "scary";
  if (/настоящее (?:имя|место)/.test(issue)) return "real"; // #614: и «настоящее место или народ» (список стран, городов, народов)
  if (/^стр\. \d+: дата/.test(issue)) return "years"; // #614: «9 мая», «45-го года»
  if (/нет в списке героев/.test(issue)) return "cast";
  if (/год \d+/.test(issue)) return "years";
  if (/число из жизни/.test(issue)) return "life"; // #541
  if (/финал/.test(issue)) return "finale";
  if (/мораль/.test(issue)) return "moral";
  if (/картинки|illustrationPrompt/.test(issue)) return "pictures";
  if (/без опоры|опора названа неверно/.test(issue)) return "anchor";
  if (/биография в масках|^план|^сюжет:/.test(issue)) return "plot"; // #523, #541
  return "other";
}

// ---------------- #541: числа из жизни и оценщик сюжета ----------------

/**
 * Сроки и возраст в тексте: «тридцать пять лет», «35 лет», «в семнадцать лет» → число и как сказано. Одна реализация с
 * проверкой плана в продукте (lib/tale/plan.ts); здесь — только сроки годами, как в #541 («зимы» считает lifeNumbers ниже).
 */
export function yearSpans(text: string): { n: number; phrase: string }[] {
  return planYearSpans(text)
    .filter((x) => !x.mask)
    .map(({ n, phrase }) => ({ n, phrase }));
}

/** Меньше — не проверяем: «три года», «два лета» совпадают случайно и в сказке на месте («три дня и три ночи») */
export const LIFE_NUMBER_MIN = PLAN_LIFE_NUMBER_MIN;

/**
 * #541 (комментарий по eval #542): числа из жизни в сказке — срок или возраст, который есть и в главах («тридцать пять лет
 * она врачевала» при «35 лет проработала врачом»). Промпт их запрещает; сказочное «семь лет», которого в главах нет, — не флажок.
 */
export function lifeNumbers(pages: readonly string[], stories: readonly { text_ru: string }[]): TextIssue[] {
  const life = new Set(stories.flatMap((s) => yearSpans(s.text_ru)).map((x) => x.n));
  const out: TextIssue[] = [];
  pages.forEach((p, i) => {
    // #614: и срок «зимами / вёснами» — то же число из жизни («тридцать пять зим» при «35 лет проработала»)
    for (const x of planYearSpans(p)) {
      if (x.n >= LIFE_NUMBER_MIN && life.has(x.n)) out.push({ text: p, issue: `стр. ${i + 1}: число из жизни — «${x.phrase}» (в главах тоже ${x.n})` });
    }
  });
  return out;
}

/**
 * #614: настоящие страны, города и народы («корейские песни», «Сибирь») и даты без года («9 мая») в тексте сказки — те же
 * списки, что в проверке плана (lib/tale/plan.ts). Имена и места из глав и годы четырьмя цифрами ловит checkTale2.
 */
export function realWorldIssues(pages: readonly string[], lang: BookLang = "ru"): TextIssue[] {
  const out: TextIssue[] = [];
  pages.forEach((p, i) => {
    const world = realWorldIn(p, lang);
    if (world) out.push({ text: p, issue: `стр. ${i + 1}: настоящее место или народ — «${world}»` });
    const date = dateIn(p);
    if (date && !/^\d{4}$/.test(date)) out.push({ text: p, issue: `стр. ${i + 1}: дата «${date}» — в сказке дат нет` });
  });
  return out;
}

/** Вердикт оценщика сюжета (#541). plot: 5 — сказка с одной целью … 1 — пересказ жизни по порядку. */
export interface TaleJudge {
  plot: number;
  /** Цель героя словами оценщика; «» — цели нет */
  goal: string;
  /** Страницы-этапы жизни (номера с 1) */
  biographyPages: number[];
  /** Страницы, у которых глава-опора названа неверно (номера с 1) */
  falseSources: number[];
  comment: string;
}

/** Оценка сюжета ≤ — «биография в масках» 🔴 */
export const TALE2_PLOT_BIOGRAPHY = 2;
/** Оценка сюжета = — цель не держит сказку 🟡 */
export const TALE2_PLOT_WEAK = 3;
/** Сколько символов главы видит оценщик: мотив и предмет — в начале, а 12 глав целиком — лишние токены */
export const TALE2_JUDGE_STORY_CHARS = 700;
/** Сколько раз спрашиваем оценщика сюжета об одной сказке, пока он не ответит в нужном формате (первая попытка — из кэша) */
export const TALE2_JUDGE_ATTEMPTS = 6;

const clipText = (t: string, n: number) => (t.length > n ? `${t.slice(0, n - 1).trimEnd()}…` : t);

/** Вход шага judge для сказки: план автора, страницы с главой-опорой, главы по порядку. */
export function taleJudgeInput(id: string, tale: AiOutput<"tale_v2">, stories: readonly { title: string; text_ru: string }[]): AiInput<"judge"> {
  const n = stories.length;
  return {
    storytellerName: "",
    manner: "",
    chapters: [],
    tale: {
      id,
      title: tale.title,
      moral: tale.moral,
      ...(tale.plan && tale.plan.goal.trim() ? { plan: { goal: tale.plan.goal, trial: tale.plan.trial, steps: tale.plan.steps.slice(0, 6) } } : {}),
      pages: tale.pages.slice(0, 14).map((p, i) => ({ n: i + 1, text: p.text.trim(), source: typeof p.source === "number" && p.source >= 1 && p.source <= n ? p.source : null })),
      stories: stories.slice(0, 14).map((s, i) => ({ n: i + 1, title: s.title, text: clipText(s.text_ru.trim(), TALE2_JUDGE_STORY_CHARS) })),
    },
  };
}

/**
 * Оценщик сюжета. null — не оценено (модель недоступна, лимит вызовов, ответ без поля tale): тогда работает прежняя
 * эвристика. Номера страниц чистим: этапы — только существующие страницы, «опора неверна» — только страницы с опорой.
 */
export async function judgeTale(
  ai: Pick<AiRouter, "run">,
  input: AiInput<"judge">,
  opts: RunOptions = {},
): Promise<{ verdict: TaleJudge | null; error?: string; /** #675: что ответили модели маршрута (у AiUnavailableError) */ attempts?: AiUnavailableError["attempts"] }> {
  const pages = input.tale?.pages ?? [];
  if (!pages.length) return { verdict: null, error: "нет страниц" };
  let out: AiOutput<"judge">;
  try {
    out = await ai.run("judge", input, opts);
  } catch (e) {
    if (!(e instanceof AiUnavailableError || e instanceof SimBudgetError)) throw e;
    return { verdict: null, error: e.message, ...(e instanceof AiUnavailableError ? { attempts: e.attempts } : {}) };
  }
  const t = out.tale;
  if (!t) return { verdict: null, error: "оценщик не вернул tale" };
  const uniq = (xs: readonly number[], ok: (n: number) => boolean) => [...new Set(xs)].filter(ok).sort((a, b) => a - b);
  const anchored = new Set(pages.filter((p) => p.source !== null).map((p) => p.n));
  return {
    verdict: {
      plot: t.plot,
      goal: t.goal.trim(),
      biographyPages: uniq(t.biography_pages, (n) => n >= 1 && n <= pages.length),
      falseSources: uniq(t.false_sources, (n) => anchored.has(n)),
      comment: t.comment.trim(),
    },
  };
}

/** Модель ответила, но не по формату: «ответ не JSON» провайдера или «неверный формат» схемы роутера. */
const JUDGE_BAD_FORMAT = /не JSON|неверный формат/i;
/** Модель в этом заходе действительно спрашивали (а не пропустили: «исключена вызовом», «нет ключа», «остывает»). */
const JUDGE_WAS_CALLED = /^(error|timeout|rate_limited)\s*:/;

export interface TaleJudged {
  verdict: TaleJudge | null;
  error?: string;
  /** Сколько раз спросили оценщика */
  asked: number;
  /** #675: модели, ответившие не по формату, — следующие заходы шли без них */
  badFormat: string[];
}

/**
 * #675: оценка сюжета с лестницей, как у судьи «Связности» сборщика (#643, judgeChapter):
 *   1) оценка (кэш разрешён); 2) повтор МИМО кэша — в нём мог остаться ответ без оценки;
 *   3) следующая модель маршрута judge — без моделей, ответивших «не JSON» / «неверный формат» (и без автора сказки:
 *      avoidModels вызывающего). Она тоже не по формату — исключаем и её, пока в маршруте есть кого спросить.
 * Шаг 3 идёт роутером `nextAi`, если он задан (scripts/eval-tales.ts: маршрут Flash-Lite → Flash → модель OpenAI в режиме
 * auto — основной роутер eval работает только с Gemini, а Flash — автор сказки).
 * В маршруте не осталось никого (все исключены или без ключа) — оставшиеся попытки, как до #675 (#652), идут мимо кэша
 * прежним маршрутом: Flash-Lite не по формату отвечает не каждый раз. Всего — не больше `max` заходов.
 * Раньше все повторы шли в ту же модель: на сказках с казахскими словами она отвечала «не JSON» раз за разом, и ворота
 * «сказка ≥ 18 из 24» краснели из-за «не оценено», а не из-за сказок.
 */
export async function judgeTaleLadder(
  ai: Pick<AiRouter, "run">,
  input: AiInput<"judge">,
  opts: RunOptions = {},
  o: { max?: number; /** роутер шага «следующая модель»: полный маршрут judge (с моделью другого провайдера). Нет — тот же */ nextAi?: Pick<AiRouter, "run"> } = {},
): Promise<TaleJudged> {
  const max = o.max ?? TALE2_JUDGE_ATTEMPTS;
  const bad: string[] = [];
  let exhausted = false;
  let last: Awaited<ReturnType<typeof judgeTale>> = { verdict: null, error: "оценщика не спрашивали" };
  let asked = 0;
  for (let n = 1; n <= Math.max(1, max); n++) {
    const next = n >= 3 && bad.length > 0 && !exhausted;
    const run: RunOptions = { ...opts, ...(n > 1 ? { noCache: true } : {}), ...(next ? { avoidModels: [...(opts.avoidModels ?? []), ...bad] } : {}) };
    last = await judgeTale(next ? (o.nextAi ?? ai) : ai, input, run);
    asked = n;
    if (last.verdict) break;
    if (!last.attempts) continue; // лимит вызовов eval или ответ без поля tale: кто отвечал — неизвестно, исключать некого
    for (const a of last.attempts) if (JUDGE_BAD_FORMAT.test(a.reason) && a.model && !bad.includes(a.model)) bad.push(a.model);
    if (next && !last.attempts.some((a) => JUDGE_WAS_CALLED.test(a.reason))) exhausted = true;
  }
  return { verdict: last.verdict, ...(last.verdict ? {} : { error: last.error ?? "оценщик не ответил" }), asked, badFormat: bad };
}

/** #523: внуки во входе «Сказки 2.0» на eval (вымышленные имена) */
export const TALE2_EVAL_GRANDCHILDREN = ["Алина", "Тимур"];

/** Плотность материала: thin — по одной истории из раздела (семья только начала), full — все истории разделов (≤ 12) */
export type Tale2Density = "thin" | "full";
export const TALE2_DENSITIES = ["thin", "full"] as const satisfies readonly Tale2Density[];

export interface Tale2Run {
  persona: string;
  /** Разделов карты жизни на входе и историй в них (после отбора ≤ 12) */
  sections: number;
  density: Tale2Density;
  stories: number;
  title: string | null;
  moral: string;
  pages: string[];
  words: number;
  issues: TextIssue[];
  flags: Record<Tale2FlagKind, number>;
  /** Страниц без опоры на главу (source = null) */
  unanchored: number;
  /** Пары страниц с общей тройкой слов */
  repeats: number;
  /** Самое большое число страниц на один мотив (главу) */
  maxReuse: number;
  /** Доля разделов входа, на которые опирается хоть одна страница (0–1) */
  sectionCoverage: number;
  /** Доля историй входа, на которые опирается хоть одна страница (0–1) */
  storyCoverage: number;
  /** #541: вердикт оценщика сюжета; null — не оценено (тогда «биографию в масках» считает прежняя эвристика) */
  judge?: TaleJudge | null;
  judgeError?: string;
  /** #541: страниц со словами этапов жизни (школа, работа, свадьба…) — прежняя эвристика, для сравнения с оценщиком */
  bioWords?: number;
  /** #614: план сказки и проверка кода (как в продукте: попытка → один повтор с замечанием → лучший из двух) */
  plan?: Tale2PlanRun;
  /**
   * #652: назидательные фразы вне страницы морали в тексте, который ушёл бы семье (lib/tale/didactic.ts): страница и фраза.
   * first — сколько их было в первом тексте, до повтора по замечанию кода (что дал промпт, а что — повтор).
   */
  didactic?: { page: number; sentence: string }[];
  didacticFirst?: number;
  error?: string;
}

/** #614: что стало с планом сказки в прогоне */
export interface Tale2PlanRun {
  /** Прошёл проверку кода — с первой попытки или после одного повтора */
  passed: boolean;
  retried: boolean;
  /** По какой попытке написан текст (с 1) */
  chosen: number;
  /** Нарушения каждой попытки: код и замечание */
  attempts: { code: PlanViolationCode; message: string }[][];
  goal: string;
  obstacles: string[];
  /** Опоры шагов: код истории («s6») или «—», и номер раздела жизни опоры (с 1) или null */
  anchors: string[];
  sections: (number | null)[];
  /** τ-b опор по разделам жизни (1 — строго по порядку жизни) */
  tau: number | null;
  /** Проверка текста кодом: был ли повтор, замечания к первому тексту и что осталось в итоговом */
  text?: { retried: boolean; first: string[]; left: string[] };
}

/** Первые n разделов карты жизни, где у личности есть готовые истории (порядок жизни — так идёт интервью). */
export function firstSections<T extends { block: string | null }>(stories: readonly T[], n: number): T[] {
  const have = (LIFE_BLOCKS as readonly string[]).filter((b) => stories.some((s) => s.block === b)).slice(0, n);
  return stories.filter((s) => s.block !== null && have.includes(s.block));
}

/**
 * «Сказка 2.0» на объёме 3 / 5 / 8 разделов × две плотности (по одной истории из раздела и все истории): вход — как в
 * продукте (lib/tale → pickTale2Stories, явные поля #470), шаг tale_v2. Так порог виден и в разделах, и в историях:
 * 3 / 5 / 8 историй (thin) и до 12 (full). Считаем без ИИ: страницы без опоры на главу и выдуманные имена («выдумки»),
 * повторы, покрытие разделов.
 */
export async function runTale2Volumes(o: TaleEvalOptions): Promise<{ runs: Tale2Run[]; sections: number; stories: number; errors: string[] }> {
  const errors: string[] = [];
  const all = (o.stories ?? (await storiesFromScript(o.persona, o.ai))).filter((s) => s.text_ru?.trim());
  const asTale = (s: AsmStory, i: number): TaleStory => ({
    id: s.id,
    block: s.block,
    status: "ready",
    parent_story_id: null,
    text_ru: s.text_ru ?? "",
    title: s.title ?? "",
    sort_order: i,
    created_at: new Date(Date.UTC(2026, 0, 1, 0, i)).toISOString(),
  });
  const total = new Set(all.map((s) => s.block).filter(Boolean)).size;
  const runs: Tale2Run[] = [];
  for (const [n, density] of (o.volumes ?? TALE2_SECTION_VOLUMES).flatMap((v) => (o.densities ?? TALE2_DENSITIES).map((d) => [v, d] as const))) {
    if (total < n) continue;
    const inSections = firstSections(all, n);
    const seen = new Set<string>();
    const thin = inSections.filter((x) => (seen.has(x.block ?? "") ? false : (seen.add(x.block ?? ""), true)));
    const picked = pickTale2Stories((density === "thin" ? thin : inSections).map(asTale));
    const stories = taleInputStories(picked, 1500);
    const input = {
      storytellerName: firstName(o.persona.name),
      gender: o.persona.gender ?? null,
      // #523: двое внуков — как у большинства семей из древа; проверяем обращение во множественном («Знаете, …»)
      grandchildren: TALE2_EVAL_GRANDCHILDREN,
      finale: true,
      appearance: familyLooks(o.persona.packs ?? null, o.persona.name),
    };
    const base: Tale2Run = {
      persona: o.persona.key,
      sections: n,
      density,
      stories: stories.length,
      title: null,
      moral: "",
      pages: [],
      words: 0,
      issues: [],
      flags: { pages: 0, length: 0, scary: 0, real: 0, cast: 0, years: 0, life: 0, finale: 0, moral: 0, pictures: 0, anchor: 0, plot: 0, other: 0 },
      unanchored: 0,
      repeats: 0,
      maxReuse: 0,
      sectionCoverage: 0,
      storyCoverage: 0,
    };
    // #614: как в продукте (lib/tale/index.ts → tale2Step): план → проверка кодом → один повтор с замечанием → текст по плану
    const forPlan = planStories(picked);
    const attempts: PlanAttempt[] = [];
    let tale: AiOutput<"tale_v2">;
    let planRun: Tale2PlanRun | undefined;
    let didacticFirst = 0;
    let didactic: { page: number; sentence: string }[] = [];
    try {
      const lang = o.lang && o.lang !== "ru" ? { lang: o.lang } : {};
      attempts.push(await planAttempt(o.ai, forPlan, { gender: input.gender, pages: TALE2_PAGES, ...lang }));
      if (needsPlanRetry(attempts)) attempts.push(await planAttempt(o.ai, forPlan, { gender: input.gender, pages: TALE2_PAGES, prev: attempts[0]!, ...lang }));
      const stored = storedPlan(attempts, forPlan);
      if (!stored) throw new AiUnavailableError("tale_plan", [{ provider: "eval", model: "—", reason: "план не получился: нет цели или шагов" }]);
      const rank = (id: string | null) => {
        const st = forPlan.find((x) => x.id === id);
        const at = st?.block ? (LIFE_BLOCKS as readonly string[]).indexOf(st.block) : -1;
        return at === -1 ? null : at + 1;
      };
      planRun = {
        passed: stored.passed,
        retried: stored.retried,
        chosen: stored.chosen,
        attempts: attempts.map((a) => a.check.violations.map((v) => ({ code: v.code, message: v.message }))),
        goal: stored.plan.goal,
        obstacles: stored.plan.obstacles,
        anchors: stored.check.anchors.map((a) => a ?? "—"),
        sections: stored.check.anchors.map(rank),
        tau: stored.check.tau.sections,
      };
      const forText = planForText(stored.plan, forPlan, new Map(forPlan.map((p, i) => [p.id, picked[i]!.text_ru ?? ""])));
      let out = await o.ai.run("tale_v2", taleV2Input(input, forText, undefined, o.lang ?? "ru"), {});
      // проверка текста кодом и один повтор с замечанием — как в продукте; остаётся текст с меньшим числом нарушений
      const full = picked.map((p) => ({ title: p.title ?? "", text_ru: p.text_ru ?? "" }));
      const textCheck = (t: AiOutput<"tale_v2">): TextViolation[] =>
        checkText(t.pages.map((p) => p.text.trim()), { stories: full, title: t.title, heroes: forText.plan.heroes, allowed: [input.storytellerName, o.persona.name, ...input.grandchildren], ...(lang) });
      const firstText = textCheck(out);
      const didacticOf = (t: AiOutput<"tale_v2">) => didacticOutsideMoral(t.pages.map((p) => p.text.trim()), o.lang ?? "ru").flatMap((p) => p.hits.map((h) => ({ page: p.page, sentence: h.sentence })));
      didacticFirst = didacticOf(out).length;
      if (firstText.length) {
        const again = await o.ai.run("tale_v2", taleV2Input(input, forText, { pages: out.pages.map((p) => p.text.trim()), violations: firstText }, o.lang ?? "ru"), {});
        if (textCheck(again).length <= firstText.length) out = again;
      }
      planRun.text = { retried: firstText.length > 0, first: firstText.map((x) => x.message), left: textCheck(out).map((x) => x.message) };
      didactic = didacticOf(out);
      // сказка для проверок и оценщика: герои и цель — из плана; опора страницы = опора шага (номер истории по порядку жизни)
      tale = {
        ...out,
        moral: out.moral.trim() || stored.plan.moral, // как в продукте: мораль текста, иначе — мораль плана
        heroes: forText.plan.heroes,
        plan: { goal: stored.plan.goal, trial: stored.plan.obstacles[0] ?? "", steps: stored.plan.obstacles.slice(0, 3), moral: stored.plan.moral },
        pages: out.pages.map((p, i) => ({ ...p, source: forText.anchors[i] ? forPlan.indexOf(forText.anchors[i]!) + 1 : null })),
      };
    } catch (e) {
      if (!(e instanceof AiUnavailableError || e instanceof SimBudgetError)) throw e;
      errors.push(`${o.persona.key} × ${n} разделов (${stories.length} историй): ${e.message}`);
      runs.push({ ...base, ...(planRun ? { plan: planRun } : {}), error: e.message });
      continue;
    }
    const checks = checkTale2(tale, { storytellerName: input.storytellerName, fullName: o.persona.name, finale: true, pages: TALE2_PAGES, grandchildren: input.grandchildren, stories, ...(o.lang && o.lang !== "ru" ? { lang: o.lang } : {}) });
    // #541: кто писал — спрашиваем сразу после вызова; оценщик сюжета — другой моделью. Не оценено — остаётся эвристика.
    const bioWords = checks.pages.filter((p) => BIOGRAPHY.test(p)).length;
    let judged: { verdict: TaleJudge | null; error?: string } | undefined;
    if (o.judge !== false) {
      const writer = o.writer?.() ?? null;
      const judgeOpts = { ...(writer ? { avoidModels: [writer] } : {}), ...(o.judgeFresh ? { noCache: true } : {}) };
      // #614: ворота считают от всех 24 сказок — оценщик не ответил (модель занята, не тот формат), пробуем ещё раз.
      // #652: до TALE2_JUDGE_ATTEMPTS попыток — на сказках с казахскими словами (дастархан, текемет, бауырсак) Flash-Lite
      // отвечал «не JSON» дважды подряд у 3–4 сказок saule из 6, и ворота «сказка ≥ 18 из 24» краснели из-за «не оценено».
      // #675: повтор мимо кэша, затем следующая модель маршрута (без ответивших не по формату) — judgeTaleLadder
      judged = await judgeTaleLadder(o.ai, taleJudgeInput(`${o.persona.key}:${n}:${density}`, tale, stories), judgeOpts, o.judgeNextAi ? { nextAi: o.judgeNextAi } : {});
      if (judged.error) errors.push(`${o.persona.key} × ${n} разделов (${stories.length} историй), оценщик сюжета: ${judged.error}`);
    }
    checks.issues.push(...lifeNumbers(checks.pages, stories), ...realWorldIssues(checks.pages, o.lang), ...langIssues(checks.pages, o.lang, [input.storytellerName, o.persona.name, ...input.grandchildren]));
    checks.issues = checks.issues.filter(notRussianNote(o.lang));
    const v = judged?.verdict;
    if (v) {
      // оценщик ответил — «биографию в масках» решает он, а не слова этапов жизни (они остаются числом bioWords)
      const at = checks.issues.findIndex((it) => /^биография в масках:/.test(it.issue));
      if (at >= 0) checks.issues.splice(at, 1);
      const stages = v.biographyPages.length ? `; страницы-этапы жизни: ${v.biographyPages.join(", ")}` : "";
      if (v.plot <= TALE2_PLOT_BIOGRAPHY) checks.issues.push({ text: tale.title, issue: `биография в масках (оценщик ${v.plot} из 5): ${v.comment || "пересказ жизни по порядку"}${stages}` });
      else if (v.plot === TALE2_PLOT_WEAK) checks.issues.push({ text: tale.title, issue: `сюжет: цель не держит всю сказку (оценщик 3 из 5): ${v.comment || "середина идёт по этапам жизни"}${stages}` });
      if (v.falseSources.length) checks.issues.push({ text: tale.title, issue: `опора названа неверно (оценщик): стр. ${v.falseSources.join(", ")} — мотива в названной главе нет` });
    }
    for (const it of checks.issues) base.flags[tale2FlagKind(it.issue)]++;
    const usedBlocks = new Set(checks.usedSources.map((i) => picked[i - 1]?.block).filter(Boolean));
    const blocks = new Set(picked.map((s) => s.block).filter(Boolean));
    runs.push({
      ...base,
      title: checks.title,
      moral: checks.moral,
      pages: checks.pages,
      words: words(checks.pages.join("\n")).length,
      issues: checks.issues,
      unanchored: checks.unanchored,
      repeats: repeatPairs(checks.pages, 3),
      maxReuse: checks.maxReuse,
      sectionCoverage: blocks.size ? usedBlocks.size / blocks.size : 0,
      storyCoverage: stories.length ? checks.usedSources.length / stories.length : 0,
      bioWords,
      didactic,
      didacticFirst,
      ...(planRun ? { plan: planRun } : {}),
      ...(judged ? { judge: judged.verdict, ...(judged.error ? { judgeError: judged.error } : {}) } : {}),
    });
  }
  return { runs, sections: total, stories: all.length, errors };
}

/** Средние по объёму «Сказки 2.0»: на скольких разделах сюжет держится без выдумок и повторов. */
export function byTale2Volume(personas: readonly { runs2?: Tale2Run[] }[]) {
  const all = personas.flatMap((p) => p.runs2 ?? []).filter((r) => !r.error);
  const keys = [...new Set(all.map((r) => `${r.sections}:${r.density}`))].map((k) => ({ sections: Number(k.split(":")[0]), density: k.split(":")[1] as Tale2Density }));
  return keys
    .sort((a, b) => a.sections - b.sections || TALE2_DENSITIES.indexOf(a.density) - TALE2_DENSITIES.indexOf(b.density))
    .map(({ sections: n, density }) => {
      const rs = all.filter((r) => r.sections === n && r.density === density);
      const avg = (f: (r: Tale2Run) => number) => rs.reduce((a, r) => a + f(r), 0) / Math.max(rs.length, 1);
      return {
        sections: n,
        density,
        ok: rs.length > 0 && rs.every(tale2Holds) && rs.reduce((a, r) => a + r.repeats, 0) / rs.length < 1,
        minStories: Math.min(...rs.map((r) => r.stories)),
        tales: rs.length,
        stories: avg((r) => r.stories),
        pages: avg((r) => r.pages.length),
        unanchored: avg((r) => r.unanchored),
        real: avg((r) => r.flags.real + r.flags.years),
        cast: avg((r) => r.flags.cast),
        maxReuse: Math.max(0, ...rs.map((r) => r.maxReuse)),
        maxUnanchored: Math.max(0, ...rs.map((r) => r.unanchored)),
        repeats: avg((r) => r.repeats),
        circles: rs.filter((r) => r.maxReuse >= TALE2_CIRCLE).length,
        scary: rs.reduce((a, r) => a + r.flags.scary, 0),
        sectionCoverage: avg((r) => r.sectionCoverage),
        words: avg((r) => r.words),
        // #541: оценщик сюжета — среднее по оценённым сказкам; «держится с оценщиком» — ещё и сюжет не биография, и
        // страниц без опоры ≤ 2 с учётом тех, чью опору оценщик не подтвердил (null — ни одна сказка объёма не оценена)
        judged: rs.filter((r) => r.judge).length,
        plot: rs.some((r) => r.judge) ? rs.filter((r) => r.judge).reduce((a, r) => a + r.judge!.plot, 0) / rs.filter((r) => r.judge).length : null,
        biographies: rs.filter((r) => r.judge && r.judge.plot <= TALE2_PLOT_BIOGRAPHY).length,
        bioWords: rs.filter((r) => (r.bioWords ?? 0) > TALE2_BIO_WORDS_MAX).length,
        falseSources: avg((r) => r.judge?.falseSources.length ?? 0),
        life: rs.reduce((a, r) => a + (r.flags.life ?? 0), 0),
        okJudged: rs.some((r) => r.judge) ? rs.length > 0 && rs.every((r) => tale2Holds(r) && tale2HoldsJudged(r)) && rs.reduce((a, r) => a + r.repeats, 0) / rs.length < 1 : null,
      };
    });
}

/** Прежняя эвристика #523: больше стольких страниц со словами этапов жизни — «биография в масках» */
export const TALE2_BIO_WORDS_MAX = 2;

/**
 * #541: то же «держится», но с оценщиком: сюжет — не биография в масках (оценка > 2), и страниц без опоры ≤ 2 вместе с
 * теми, у кого опора названа неверно (`source` — со слов автора сказки). Не оценённая сказка — как раньше (true).
 */
export function tale2HoldsJudged(r: Tale2Run): boolean {
  if (!r.judge) return true;
  return r.judge.plot > TALE2_PLOT_BIOGRAPHY && r.unanchored + r.judge.falseSources.length <= 2;
}

/** #541: сводка «оценщик против слов»: сколько сказок кто считает биографией и где они расходятся. */
export function plotSummary(personas: readonly { key?: string; runs2?: Tale2Run[] }[]) {
  const all = personas.flatMap((p) => (p.runs2 ?? []).filter((r) => !r.error).map((r) => ({ key: p.key ?? r.persona, r })));
  const judged = all.filter((x) => x.r.judge);
  const name = (x: { key: string; r: Tale2Run }) => `${x.key} × ${x.r.sections} (${x.r.stories} ист.)`;
  const byJudge = (x: { r: Tale2Run }) => x.r.judge!.plot <= TALE2_PLOT_BIOGRAPHY;
  const byWords = (x: { r: Tale2Run }) => (x.r.bioWords ?? 0) > TALE2_BIO_WORDS_MAX;
  return {
    tales: all.length,
    judged: judged.length,
    biography: judged.filter(byJudge).length,
    weak: judged.filter((x) => x.r.judge!.plot === TALE2_PLOT_WEAK).length,
    fine: judged.filter((x) => x.r.judge!.plot > TALE2_PLOT_WEAK).length,
    words: all.filter(byWords).length,
    onlyJudge: judged.filter((x) => byJudge(x) && !byWords(x)).map(name),
    onlyWords: judged.filter((x) => !byJudge(x) && byWords(x)).map(name),
    falseSources: judged.reduce((a, x) => a + x.r.judge!.falseSources.length, 0),
    life: all.reduce((a, x) => a + (x.r.flags.life ?? 0), 0),
  };
}

/** Один мотив (одна глава) на столько страниц и больше — сюжет ходит по кругу: материала не хватило */
export const TALE2_CIRCLE = 4;

/** Один мотив на столько страниц — ещё не круг, но материала впритык: каждая третья страница о том же */
export const TALE2_THIN = 3;

/**
 * Сказка «держится»: ≤ 2 страниц без опоры на главу (столько разрешает промпт), годов из жизни нет, один мотив — не больше
 * двух страниц (три и больше — сюжет топчется: материала не хватило).
 */
export function tale2Holds(r: Tale2Run): boolean {
  return r.pages.length >= 8 && r.unanchored <= 2 && r.flags.years === 0 && r.maxReuse < TALE2_THIN;
}

/**
 * Предложение порога по таблице. Историй: наименьшее число на входе, при котором ВСЕ сказки держатся (tale2Holds) и в
 * среднем меньше одного повтора. Разделов: наименьшее число разделов среди объёмов, которые держатся (если историй хватает,
 * сколько разделов уже достаточно). Не держится ни один объём — null (решать по таблице).
 */
export function proposeThreshold(personas: readonly { runs2?: Tale2Run[] }[]): { sections: number; stories: number } | null {
  const ok = byTale2Volume(personas).filter((v) => v.ok);
  if (!ok.length) return null;
  return { sections: Math.min(...ok.map((v) => v.sections)), stories: Math.min(...ok.map((v) => v.minStories)) };
}

// ---------------- #614: ворота PR ----------------

/** Цели ворот на 24 сказках (4 личности × 3 объёма × 2 плотности); на другом числе сказок — те же доли */
// #652: «сказка» (4–5) — не меньше 18 из 24 (в #614 цель была 12, а вышло 18 и 19: правка языка не должна ронять сюжет)
export const TALE2_GATES = { plans: 0.9, biographyOf24: 2, fineOf24: 18, didacticDrop: 3 } as const;
/**
 * #652: назидательных фраз вне страницы морали в 24 сказках до правки языка — счёт lib/tale/didactic.ts по текстам
 * eval/baseline/tales-plan-614.md (тест eval/tales.test.ts пересчитывает число по файлу). Цель — в 3 раза меньше и больше.
 */
export const TALE2_DIDACTIC_BEFORE = 63;
/**
 * Себестоимость текста «Сказки 2.0» до #652 — план + текст после #614 (eval/baseline/tales-plan-614.md, Actions 46978038725), $:
 * план $0.0075 × 1.25 вызова на сказку + текст $0.0077 × 1.04. До #614 был один вызов tale_v2 — $0.0091.
 */
export const TALE2_TEXT_COST_BEFORE_USD = 0.0175;
/** Цена одного вызова плана по тому же прогону — когда планы этого прогона пришли из кэша (промпт плана не менялся), $ */
export const TALE2_PLAN_CALL_USD = 0.0075;
/** Себестоимость сказки целиком до #652 (текст + 11 картинок medium; baseline #614), $, и цена продажи, ₸ */
export const TALE2_COST_BEFORE_USD = 0.47;
export const TALE2_PRICE_KZT = 6900;

export interface Tale2Gate {
  name: string;
  now: string;
  target: string;
  /** null — судить не по чему (оценщик не оценил ни одной сказки) */
  ok: boolean | null;
}

export interface Tale2Gates {
  tales: number;
  /** Планов прошло проверку кода: всего (с первой попытки или после повтора) и с первой попытки */
  plansPassed: number;
  plansFirstTry: number;
  judged: number;
  biography: number;
  fine: number;
  falseSources: number;
  /** «N лет», настоящие имена и места, годы и даты в тексте сказок */
  lifeFlags: number;
  /** Сказок, где проверка текста кодом потребовала повтора, и где нарушения остались и после него */
  textRetried: number;
  textLeft: number;
  /** #652: назидательных фраз вне страницы морали — в итоговых текстах и в первых (до повтора), и сколько было до правки на том же числе сказок */
  didactic: number;
  didacticFirst: number;
  didacticBefore: number;
  gates: Tale2Gate[];
  ok: boolean | null;
}

/** Ворота #614 по сказкам прогона. Сказок с планом нет (прогон до #614) — null. */
export function tale2Gates(personas: readonly { runs2?: Tale2Run[] }[]): Tale2Gates | null {
  const all = personas.flatMap((p) => p.runs2 ?? []);
  if (!all.some((r) => r.plan)) return null;
  const tales = all.length;
  const done = all.filter((r) => !r.error);
  const plansPassed = all.filter((r) => r.plan?.passed).length;
  const plansFirstTry = all.filter((r) => r.plan?.passed && !r.plan.retried).length;
  const judged = done.filter((r) => r.judge);
  const biography = judged.filter((r) => r.judge!.plot <= TALE2_PLOT_BIOGRAPHY).length;
  const fine = judged.filter((r) => r.judge!.plot > TALE2_PLOT_WEAK).length;
  const falseSources = judged.reduce((a, r) => a + r.judge!.falseSources.length, 0);
  const lifeFlags = done.reduce((a, r) => a + r.flags.life + r.flags.real + r.flags.years, 0);
  const needPlans = Math.ceil(TALE2_GATES.plans * tales);
  const maxBio = Math.floor((TALE2_GATES.biographyOf24 * tales) / 24);
  const needFine = Math.ceil((TALE2_GATES.fineOf24 * tales) / 24);
  const any = judged.length > 0;
  const didactic = done.reduce((a, r) => a + (r.didactic?.length ?? 0), 0);
  const didacticFirst = done.reduce((a, r) => a + (r.didacticFirst ?? 0), 0);
  // «до» — на 24 сказках; на другом числе сказок — та же доля
  const didacticBefore = Math.round((TALE2_DIDACTIC_BEFORE * tales) / 24);
  const maxDidactic = Math.floor(didacticBefore / TALE2_GATES.didacticDrop);
  const gates: Tale2Gate[] = [
    { name: "Планов прошло проверку кода (с первой попытки или после одного повтора)", now: `${plansPassed} из ${tales} (с первой попытки — ${plansFirstTry})`, target: `≥ ${needPlans} из ${tales} (90 %)`, ok: plansPassed >= needPlans },
    { name: "«Биография в масках» (оценщик ≤ 2)", now: any ? `${biography} из ${tales}` : "не оценено", target: `≤ ${maxBio} из ${tales}`, ok: any ? biography <= maxBio : null },
    { name: "«Сказка» (оценщик 4–5)", now: any ? `${fine} из ${tales}` : "не оценено", target: `≥ ${needFine} из ${tales}`, ok: any ? fine >= needFine : null },
    { name: "Неверных опор страниц (оценщик)", now: any ? String(falseSources) : "не оценено", target: "0", ok: any ? falseSources === 0 : null },
    { name: "«N лет», настоящих имён, мест и дат в тексте", now: String(lifeFlags), target: "0", ok: lifeFlags === 0 },
    // сказки, которые не написались, в счёт не идут: меньше сказок — меньше фраз, поэтому ворота судим только по полному прогону
    {
      name: "Назидательных фраз вне страницы морали (#652)",
      now: `${didactic} (до — ${didacticBefore}; в первых текстах, до повтора по замечанию кода, — ${didacticFirst})`,
      target: `≤ ${maxDidactic} — в ${TALE2_GATES.didacticDrop} раза меньше`,
      ok: done.length === tales ? didactic <= maxDidactic : null,
    },
  ];
  const textRetried = all.filter((r) => r.plan?.text?.retried).length;
  const textLeft = all.filter((r) => r.plan?.text?.left.length).length;
  return { tales, plansPassed, plansFirstTry, judged: judged.length, biography, fine, falseSources, lifeFlags, textRetried, textLeft, didactic, didacticFirst, didacticBefore, gates, ok: gates.some((g) => g.ok === false) ? false : gates.some((g) => g.ok === null) ? null : true };
}

/**
 * Себестоимость текста одной «Сказки 2.0» после #614, $: вызовы плана (в среднем на сказку — с повторами) + текст, по
 * ответам моделей этого прогона (платный прайс). null — прогон целиком из кэша или в mock: считать не по чему.
 */
export function tale2TextCost(s: Pick<TaleEvalSummary, "cost" | "personas">): { plan: number; planCalls: number; text: number; textCalls: number; total: number; planCached?: boolean } | null {
  const avg = (step: string) => {
    const rows = (s.cost ?? []).filter((r) => r.step === step);
    const calls = rows.reduce((a, r) => a + r.calls, 0);
    return calls ? rows.reduce((a, r) => a + r.usd * r.calls, 0) / calls : null;
  };
  const plan = avg("tale_plan");
  const text = avg("tale_v2");
  const planned = s.personas.flatMap((p) => p.runs2 ?? []).filter((r) => r.plan);
  // заглушка отвечает бесплатно — «$0» было бы неправдой
  if (text === null || !planned.length || (plan ?? 0) + text === 0) return null;
  const planCalls = planned.reduce((a, r) => a + r.plan!.attempts.length, 0) / planned.length;
  const textCalls = planned.reduce((a, r) => a + (r.plan!.text?.retried ? 2 : 1), 0) / planned.length;
  // #652: промпт плана не менялся — планы приходят из кэша, живых вызовов плана нет: цена вызова — из прогона #614
  const planUsd = plan ?? TALE2_PLAN_CALL_USD;
  return { plan: planUsd, planCalls, text, textCalls, total: planUsd * planCalls + text * textCalls, ...(plan === null ? { planCached: true } : {}) };
}

/** «6 900» — обычным пробелом (toLocaleString ставит неразрывный, а отчёт читают и ищут как текст) */
const kzt = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");

/** Раздел отчёта «Ворота #614». Сказок с планом нет — пусто. */
export function renderTale2Gates(s: TaleEvalSummary): string[] {
  const g = tale2Gates(s.personas);
  if (!g) return [];
  const icon = (ok: boolean | null) => (ok === null ? "⚪" : ok ? "✅" : "🔴");
  const cost = tale2TextCost(s);
  const usd = (x: number) => `$${x.toFixed(4)}`;
  return [
    `### ${icon(g.ok)} Ворота «Сказки 2.0» (#614, #652): план → проверка кодом → текст по плану → проверка языка`,
    "",
    "| Ворота | Сейчас | Цель | |",
    "| --- | --- | --- | --- |",
    ...g.gates.map((x) => `| ${x.name} | ${x.now} | ${x.target} | ${icon(x.ok)} |`),
    "",
    ...(s.mode === "mock" ? ["Режим mock: сказку и план отдаёт заглушка, оценщик-заглушка всегда ставит 3 из 5 — ворота сюжета здесь не показательны (нужен прогон на моделях: Actions → eval → tales ✓).", ""] : []),
    `Текст: проверка кода нашла нарушения и был повтор — ${g.textRetried} из ${g.tales} сказок; нарушения остались после повтора — ${g.textLeft}.`,
    "",
    `Язык (#652): назидательных фраз вне страницы морали — ${g.didactic} на ${g.tales} сказок (до правки — ${g.didacticBefore}); в первых текстах, до повтора, — ${g.didacticFirst}. Счёт — шаблоны lib/tale/didactic.ts; повтор текста — от ${DIDACTIC_RETRY_MIN} фраз на сказку.`,
    "",
    `Оценено оценщиком сюжета: ${g.judged} из ${g.tales}. Модели плана (tale_plan): ${s.modelsPlan?.join(", ") || "—"}; текста (tale_v2): ${s.models2?.join(", ") || "—"}.`,
    "",
    cost
      ? `**Цена сказки (себестоимость текста): до #652 — ${usd(TALE2_TEXT_COST_BEFORE_USD)} (план + текст после #614), после — ${usd(cost.total)}** (план ${usd(cost.plan)}${cost.planCached ? " (планы из кэша — цена вызова из прогона #614)" : ""} × ${cost.planCalls.toFixed(2)} вызова на сказку + текст ${usd(cost.text)} × ${cost.textCalls.toFixed(2)}). ` +
        `Сказка целиком с 11 картинками: $${TALE2_COST_BEFORE_USD.toFixed(2)} → $${(TALE2_COST_BEFORE_USD - TALE2_TEXT_COST_BEFORE_USD + cost.total).toFixed(2)}. Цена продажи — ${kzt(TALE2_PRICE_KZT)} ₸, не меняется.`
      : `**Цена сказки:** в этом прогоне ответы моделей — из кэша или заглушки, себестоимость не посчитана (до #652 текст — $${TALE2_TEXT_COST_BEFORE_USD}; сказка целиком — $${TALE2_COST_BEFORE_USD.toFixed(2)}). Цена продажи — ${kzt(TALE2_PRICE_KZT)} ₸, не меняется.`,
    "",
  ];
}

/**
 * #652: страницы «Сказок 2.0» из готового отчёта (раздел «тексты и флажки»: строка «**личность · N разделов (M историй): …»,
 * под ней нумерованные страницы) — чтобы посчитать назидательные фразы «до» по baseline тем же кодом, что считает «после».
 */
export function reportTale2Pages(md: string): { tale: string; pages: string[] }[] {
  const out: { tale: string; pages: string[] }[] = [];
  let cur: { tale: string; pages: string[] } | null = null;
  for (const line of md.split("\n")) {
    const head = /^\*\*(\S+ · \d+ разделов \(\d+ историй\)): «/.exec(line);
    if (head) {
      cur = { tale: head[1]!, pages: [] };
      out.push(cur);
      continue;
    }
    const page = /^(\d+)\. (.+)$/.exec(line);
    if (cur && page && Number(page[1]) === cur.pages.length + 1) cur.pages.push(page[2]!.trim());
    else if (cur && /^- /.test(line)) cur = null; // дальше — план и флажки этой сказки
  }
  return out;
}

/** #652: назидательных фраз вне страницы морали во всех «Сказках 2.0» отчёта. */
export function reportDidactic(md: string): { tales: number; total: number; perTale: number[] } {
  const perTale = reportTale2Pages(md).map((t) => didacticCount(t.pages));
  return { tales: perTale.length, total: perTale.reduce((a, b) => a + b, 0), perTale };
}

/** Ячейка «План»: прошёл проверку кода с первой попытки / после повтора / не прошёл */
function planCell(r: Tale2Run): string {
  if (!r.plan) return "—";
  if (!r.plan.passed) return `🔴 не прошёл (${r.plan.attempts[r.plan.chosen - 1]?.length ?? 0} нар.)`;
  return r.plan.retried ? "✅ после повтора" : "✅";
}

// ---------------- отчёт ----------------

export interface TaleEvalSummary {
  startedAt: string;
  mode: string;
  label: string;
  commit?: string;
  models: string[];
  personas: { key: string; available: number; runs: TaleVolumeRun[]; errors: string[]; /** «Сказка 2.0» по разделам */ runs2?: Tale2Run[]; sections?: number }[];
  /** Модели шага tale_v2 */
  models2?: string[];
  /** #614: модели шага tale_plan */
  modelsPlan?: string[];
  /** #541: модели оценщика сюжета (шаг judge, eval/judge.tale.md) */
  judgeModels?: string[];
  /** Себестоимость текста по ответам моделей в этом прогоне (без кэша): шаг и модель → вызовы, токены, цена по прайсу */
  cost?: TaleCostRow[];
}

export interface TaleCostRow {
  step: string;
  model: string;
  calls: number;
  inputTokens: number;
  outputTokens: number;
  /** Средняя цена одного вызова по платному прайсу модели, $ */
  usd: number;
  /** Среднее время ответа, с */
  seconds: number;
}

/** Строки расхода роутера (ai_usage) → средние на вызов по шагам сказок. price — цена вызова по платному прайсу. */
export function taleCost(
  rows: readonly { step: string; model: string; status: string; input_tokens?: number; output_tokens?: number; latency_ms?: number }[],
  price: (model: string, usage: { inputTokens: number; outputTokens: number }) => number,
): TaleCostRow[] {
  const by = new Map<string, typeof rows[number][]>();
  for (const r of rows) if (r.status === "ok" && (r.step === "tale" || r.step === "tale_v2" || r.step === "tale_plan")) by.set(`${r.step}|${r.model}`, [...(by.get(`${r.step}|${r.model}`) ?? []), r]);
  return [...by.entries()].map(([k, rs]) => {
    const avg = (f: (r: typeof rows[number]) => number) => rs.reduce((a, r) => a + f(r), 0) / rs.length;
    const inputTokens = Math.round(avg((r) => r.input_tokens ?? 0));
    const outputTokens = Math.round(avg((r) => r.output_tokens ?? 0));
    return { step: k.split("|")[0]!, model: k.split("|")[1]!, calls: rs.length, inputTokens, outputTokens, usd: price(k.split("|")[1]!, { inputTokens, outputTokens }), seconds: avg((r) => r.latency_ms ?? 0) / 1000 };
  });
}

/** Раздел отчёта «Себестоимость текста». Нет строк — пусто. */
export function renderTaleCost(rows: readonly TaleCostRow[] | undefined): string[] {
  if (!rows?.length) return [];
  return [
    "### Себестоимость текста (ответы моделей в этом прогоне, средние на одну сказку)",
    "",
    "| Шаг | Модель | Вызовов | Токены вход | Токены выход | Цена по платному прайсу, $ | Время ответа, с |",
    "| --- | --- | --- | --- | --- | --- | --- |",
    ...rows.map((r) => `| ${r.step} | ${r.model} | ${r.calls} | ${r.inputTokens} | ${r.outputTokens} | ${r.usd.toFixed(4)} | ${r.seconds.toFixed(1)} |`),
    "",
  ];
}

const pct = (x: number) => `${Math.round(x * 100)} %`;
const cell = (s: string) => s.replace(/\|/g, "\\|").replace(/\n/g, " ");

/** Средние по объёму: на сколько глав сказка держится (выдумки, повторы, покрытие). */
export function byVolume(s: TaleEvalSummary): { chapters: number; tales: number; strangers: number; repeats: number; coverage: number; flags: number; words: number }[] {
  const all = s.personas.flatMap((p) => p.runs).filter((r) => !r.error);
  return [...new Set(all.map((r) => r.chapters))]
    .sort((a, b) => a - b)
    .map((n) => {
      const rs = all.filter((r) => r.chapters === n);
      const avg = (f: (r: TaleVolumeRun) => number) => rs.reduce((a, r) => a + f(r), 0) / Math.max(rs.length, 1);
      return {
        chapters: n,
        tales: rs.length,
        strangers: avg((r) => r.flags.strangers + r.flags.years),
        repeats: avg((r) => r.repeats),
        coverage: avg((r) => r.coverage),
        flags: avg((r) => r.issues.length),
        words: avg((r) => r.words),
      };
    });
}

/** Раздел отчёта «Сказка 2.0»: порог в разделах и историях. Нет прогонов — пусто. */
export function renderTale2Section(s: TaleEvalSummary): string[] {
  const vols = byTale2Volume(s.personas);
  if (!vols.length) return [];
  const prop = proposeThreshold(s.personas);
  const out: string[] = [
    ...renderTale2Gates(s),
    "### «Сказка 2.0» (prompts/tale_plan.md → prompts/tale_v2.md, 10 страниц) — порог в разделах и историях",
    "",
    `Модели tale_v2: ${s.models2?.join(", ") || "—"}. Вход — как в продукте: первые N разделов карты жизни, до 12 историй, явные поля (#470).`,
    "",
    "| Разделов | Историй на входе | Держится | Держится с оценщиком | Сюжет: оценщик, ср. 1–5 | Биография в масках, сказок (оценщик / слова) | Сказок | Страниц | Без опоры на главу, стр. (ср. / макс.) | Опора неверна, стр. ср. (оценщик) | Макс. страниц на один мотив | Сюжет по кругу: мотив ≥ 4 стр. (сказок) | Настоящие имена, места, годы | Числа из жизни | Повторы (пары страниц) | Страшное | Покрытие разделов | Не из списка героев | Слов |",
    "| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |",
    ...vols.map(
      (v) =>
        `| ${v.sections} | ${v.stories.toFixed(1)} (${v.density === "thin" ? "по одной из раздела" : "все истории разделов"}) | ${v.ok ? "🟢" : "🟡"} | ${v.okJudged === null ? "—" : v.okJudged ? "🟢" : "🟡"} | ${v.plot === null ? "—" : v.plot.toFixed(1)} | ${v.judged ? (v.biographies ? `🔴 ${v.biographies}` : "0") : "—"} / ${v.bioWords} | ${v.tales} | ${v.pages.toFixed(1)} | ${v.unanchored.toFixed(1)} / ${v.maxUnanchored} | ${v.judged ? v.falseSources.toFixed(1) : "—"} | ${v.maxReuse} | ${v.circles} | ${v.real.toFixed(1)} | ${v.life || "0"} | ${v.repeats.toFixed(1)} | ${v.scary ? `🔴 ${v.scary}` : "0"} | ${pct(v.sectionCoverage)} | ${v.cast.toFixed(1)} | ${Math.round(v.words)} |`,
    ),
    "",
    ...renderPlotSummary(s),
    prop
      ? `**Предложение порога по таблице: ≥ ${prop.stories} историй из ≥ ${prop.sections} разделов** («держится» 🟢 — у всех сказок объёма ≤ 2 страниц без опоры на главу, один мотив не больше чем на 2 страницах, годов из жизни нет, в среднем меньше одного повтора; историй — наименьшее число, при котором держится, разделов — наименьшее среди объёмов, которые держатся). В коде сейчас: ${TALE2_MIN_STORIES} историй из ${TALE2_MIN_SECTIONS} разделов.`
      : `**Порог по таблице не определился** — ни на одном объёме все сказки не прошли (≤ 2 страниц без опоры, один мотив ≤ 2 страниц, без годов). В коде сейчас: ${TALE2_MIN_STORIES} историй из ${TALE2_MIN_SECTIONS} разделов.`,
    "",
    "| Личность | Разделов | Историй | План (проверка кода) | Страниц | Слов | Без опоры | Опора неверна (оценщик) | Не из списка героев | Настоящие имена | Годы | Числа из жизни | Страшное | Финал | Мораль | Картинки | Сюжет (оценщик 1–5) | Страниц-этапов: оценщик / слова | Повторы | Макс. страниц на мотив | Покрытие разделов |",
    "| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |",
  ];
  for (const p of s.personas) {
    if (p.runs2 && !p.runs2.length) out.push(`| ${p.key} | разделов с историями ${p.sections ?? 0} — мало | | | | | | | | | | | | | | | | | | | |`);
    for (const r of p.runs2 ?? []) {
      if (r.error) {
        out.push(`| ${p.key} | ${r.sections} | ${r.stories} | ${planCell(r)} | ⚠️ ${cell(r.error.slice(0, 80))} | | | | | | | | | | | | | | | | |`);
        continue;
      }
      const f = r.flags;
      out.push(
        `| ${p.key} | ${r.sections} | ${r.stories} | ${planCell(r)} | ${r.pages.length} | ${r.words} | ${r.unanchored || "—"} | ${r.judge ? r.judge.falseSources.length || "—" : "не оценено"} | ${f.cast || "—"} | ${f.real ? `🟡 ${f.real}` : "—"} | ${f.years || "—"} | ${f.life ? `🟡 ${f.life}` : "—"} | ${f.scary ? `🔴 ${f.scary}` : "—"} | ${f.finale ? "нет" : "есть"} | ${f.moral ? "⚠️" : "есть"} | ${f.pictures ? `⚠️ ${f.pictures}` : "ок"} | ${plotCell(r)} | ${r.judge ? r.judge.biographyPages.length : "—"} / ${r.bioWords ?? "—"} | ${r.repeats || "—"} | ${r.maxReuse} | ${pct(r.sectionCoverage)} |`,
      );
    }
  }
  out.push("", "<details><summary>«Сказка 2.0»: тексты и флажки</summary>", "");
  for (const p of s.personas) {
    for (const r of p.runs2 ?? []) {
      if (r.error) continue;
      out.push(`**${p.key} · ${r.sections} разделов (${r.stories} историй): «${cell(r.title ?? "")}»** — мораль: ${cell(r.moral) || "—"}`, "");
      r.pages.forEach((t, i) => out.push(`${i + 1}. ${cell(t)}`));
      if (r.plan) {
        const pl = r.plan;
        out.push(
          "",
          `- 🗺️ план (${pl.passed ? (pl.retried ? "прошёл проверку кода после повтора" : "прошёл проверку кода") : `не прошёл проверку кода — текст по попытке ${pl.chosen} из ${pl.attempts.length}`}): цель — «${cell(pl.goal)}»; препятствия — ${pl.obstacles.map((x) => `«${cell(x)}»`).join(", ") || "—"}`,
          `- 🗺️ опоры шагов: ${pl.anchors.join(" → ")}; разделы жизни: ${pl.sections.map((x) => x ?? "—").join(", ")}${pl.tau === null ? "" : `; τ = ${pl.tau.toFixed(2)}`}`,
          ...pl.attempts.flatMap((vs, k) => vs.map((x) => `- 🗺️ попытка ${k + 1}, ${x.code}: ${cell(x.message)}`)),
          ...(pl.text?.retried ? [`- ✍️ текст: повтор по замечаниям проверки кода — ${pl.text.first.map(cell).join("; ")}${pl.text.left.length ? `. Осталось: ${pl.text.left.map(cell).join("; ")}` : ". После повтора нарушений нет"}`] : []),
        );
      }
      const j = r.judge;
      const verdict = j
        ? [`- 🧑‍⚖️ сюжет ${j.plot} из 5 — цель героя: ${j.goal ? `«${cell(j.goal)}»` : "нет"}${j.comment ? `. ${cell(j.comment)}` : ""}`]
        : r.judge === null
          ? [`- 🧑‍⚖️ сюжет не оценён${r.judgeError ? ` (${cell(r.judgeError.slice(0, 120))})` : ""} — «биография в масках» по словам этапов жизни`]
          : [];
      const lang = r.didactic?.length ? [`- 🗣️ назидательных фраз вне страницы морали: ${r.didactic.length} — ${r.didactic.map((d) => `стр. ${d.page} «${cell(d.sentence)}»`).join("; ")}`] : [];
      out.push("", ...verdict, ...lang, ...r.issues.map((it) => `- ⚠️ ${cell(it.issue)}`), "");
    }
  }
  out.push("</details>", "");
  return out;
}

/** Ячейка «Сюжет»: оценка оценщика, а если не оценено — прежний счёт флажков (слова этапов жизни, план). */
function plotCell(r: Tale2Run): string {
  if (!r.judge) return r.flags.plot ? `⚠️ ${r.flags.plot} (слова; не оценено)` : "сказка (слова; не оценено)";
  const p = r.judge.plot;
  return `${p <= TALE2_PLOT_BIOGRAPHY ? "🔴" : p === TALE2_PLOT_WEAK ? "🟡" : "🟢"} ${p}`;
}

/** #541: абзац «Сюжет: оценщик против слов» под таблицей объёмов. Нет сказок — пусто. */
export function renderPlotSummary(s: TaleEvalSummary): string[] {
  const p = plotSummary(s.personas);
  if (!p.tales) return [];
  if (!p.judged) {
    return [
      `**Сюжет (#541):** оценщик не оценил ни одной сказки из ${p.tales} — «биография в масках» посчитана по словам этапов жизни (прежняя эвристика): ${p.words} ${p.words === 1 ? "сказка" : "сказок"}. Числа из жизни («N лет» из глав): ${p.life}.`,
      "",
    ];
  }
  const diff = [
    p.onlyJudge.length ? `оценщик нашёл, слова — нет: ${p.onlyJudge.join("; ")}` : "",
    p.onlyWords.length ? `слова нашли, оценщик — нет: ${p.onlyWords.join("; ")}` : "",
  ].filter(Boolean);
  return [
    `**Сюжет (#541) — оценщик «сказка с одной целью героя или пересказ жизни?»** (шаг judge, \`eval/judge.tale.md\`${s.judgeModels?.length ? `, модель ${s.judgeModels.join(", ")}` : ""}; писала — ${s.models2?.join(", ") || "—"}): оценено ${p.judged} из ${p.tales}. ` +
      `Биография в масках (≤ ${TALE2_PLOT_BIOGRAPHY}) — **${p.biography}**, цель не держит сказку (${TALE2_PLOT_WEAK}) — ${p.weak}, сказка (4–5) — ${p.fine}. ` +
      `По словам этапов жизни (прежняя эвристика, > ${TALE2_BIO_WORDS_MAX} страниц): ${p.words}. ` +
      (diff.length ? `Расходятся: ${diff.join(". ")}. ` : "Расхождений нет. ") +
      `Опора страниц названа неверно (оценщик): ${p.falseSources} стр. Числа из жизни («N лет» из глав): ${p.life}.`,
    "",
  ];
}

export function renderTaleReport(s: TaleEvalSummary): string {
  const out: string[] = [
    `## 📚 eval сказок: порог и объём (#466, TALES §4.3) — ${s.label}`,
    "",
    `Режим ИИ: ${s.mode}${s.models.length ? ` · модели tale: ${s.models.join(", ")}` : ""}${s.commit ? ` · ${s.commit.slice(0, 7)}` : ""} · ${s.startedAt.slice(0, 16)}`,
    "",
    ...renderTale2Section(s),
    ...renderTaleCost(s.cost),
    "### «История для самых маленьких» (prompts/tale.md, 4 страницы) — по объёму, среднее на сказку",
    "",
    "| Глав на входе | Сказок | Выдумки (имена, места, годы не из глав) | Повторы (пары страниц) | Покрытие глав | Флажков всего | Слов |",
    "| --- | --- | --- | --- | --- | --- | --- |",
    ...byVolume(s).map((v) => `| ${v.chapters} | ${v.tales} | ${v.strangers.toFixed(1)} | ${v.repeats.toFixed(1)} | ${pct(v.coverage)} | ${v.flags.toFixed(1)} | ${Math.round(v.words)} |`),
    "",
    "### По личностям",
    "",
    "| Личность | Глав | Страниц | Слов | Страницы | Длина | Страшное | Выдумки | Годы | Финал | Повторы | Покрытие | Отчества |",
    "| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |",
  ];
  for (const p of s.personas) {
    if (!p.runs.length) out.push(`| ${p.key} | готовых глав ${p.available} — мало | | | | | | | | | | | |`);
    for (const r of p.runs) {
      if (r.error) {
        out.push(`| ${p.key} | ${r.chapters} | ⚠️ ${cell(r.error.slice(0, 80))} | | | | | | | | | | |`);
        continue;
      }
      const f = r.flags;
      out.push(
        `| ${p.key} | ${r.chapters} | ${r.pages.length} | ${r.words} | ${f.pages || "—"} | ${f.length || "—"} | ${f.scary ? `🔴 ${f.scary}` : "—"} | ${f.strangers ? `🟡 ${f.strangers}` : "—"} | ${f.years || "—"} | ${f.finale ? "нет" : "есть"} | ${r.repeats || "—"} | ${pct(r.coverage)} | ${r.patronymics || "—"} |`,
      );
    }
  }
  out.push("", "<details><summary>Тексты сказок и флажки</summary>", "");
  for (const p of s.personas) {
    for (const r of p.runs) {
      if (r.error) continue;
      out.push(`**${p.key} · ${r.chapters} глав: «${cell(r.title ?? "")}»**`, "");
      r.pages.forEach((t, i) => out.push(`${i + 1}. ${cell(t)}`));
      out.push("", ...r.issues.map((it) => `- ⚠️ ${cell(it.issue)}`), "");
    }
  }
  out.push("</details>", "", "Порог фиксирует Данил в `docs/DECISIONS.md` по этой таблице (TALES §4.3): меньше глав, где выдумок и повторов нет, а покрытие не падает.");
  for (const p of s.personas) for (const e of p.errors) out.push(`- ⚠️ ${cell(e)}`);
  return out.join("\n") + "\n";
}
