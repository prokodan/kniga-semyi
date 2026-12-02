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
import type { AiRouter, RunOptions } from "@/lib/ai/router";
import { AiUnavailableError, type AiInput, type AiOutput } from "@/lib/ai/types";
import { familyLooks, firstName, namesOnly, taleStorytellerName, taleThreshold } from "@/lib/tale/base";
import { pickTale2Stories, taleInputStories, type TaleStory } from "@/lib/tale/pick";
import { TALE2_MIN_SECTIONS, TALE2_MIN_STORIES, TALE2_PAGES } from "@/lib/tale/types";
import { LIFE_BLOCKS } from "@/lib/types";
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
  persona: Persona;
  ai: Pick<AiRouter, "run">;
  volumes?: readonly number[];
  /** уже готовые истории (тест) — иначе storiesFromScript */
  stories?: AsmStory[];
}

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
    const source = { ...explicit, stories: chapters };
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
    const checks = checkTale(tale, { storytellerName: `${o.persona.name} ${firstName(o.persona.name)}`, stories: chapters });
    const all = checks.pages.join("\n");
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
  if (/настоящее имя/.test(issue)) return "real";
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

const NUM_UNITS: Record<string, number> = {
  один: 1, одна: 1, одного: 1, одну: 1, два: 2, две: 2, двух: 2, три: 3, трех: 3, четыре: 4, четырех: 4, пять: 5, пяти: 5, шесть: 6, шести: 6,
  семь: 7, семи: 7, восемь: 8, восьми: 8, девять: 9, девяти: 9, десять: 10, десяти: 10, одиннадцать: 11, одиннадцати: 11, двенадцать: 12,
  двенадцати: 12, тринадцать: 13, тринадцати: 13, четырнадцать: 14, четырнадцати: 14, пятнадцать: 15, пятнадцати: 15, шестнадцать: 16,
  шестнадцати: 16, семнадцать: 17, семнадцати: 17, восемнадцать: 18, восемнадцати: 18, девятнадцать: 19, девятнадцати: 19,
};
const NUM_TENS: Record<string, number> = {
  двадцать: 20, двадцати: 20, тридцать: 30, тридцати: 30, сорок: 40, сорока: 40, пятьдесят: 50, пятидесяти: 50, шестьдесят: 60, шестидесяти: 60,
  семьдесят: 70, семидесяти: 70, восемьдесят: 80, восьмидесяти: 80, девяносто: 90, девяноста: 90, сто: 100, ста: 100,
};

/** Сроки и возраст в тексте: «тридцать пять лет», «35 лет», «в семнадцать лет», «сорок годов» → число и как сказано. */
export function yearSpans(text: string): { n: number; phrase: string }[] {
  const out: { n: number; phrase: string }[] = [];
  const t = text.toLowerCase().replace(/ё/g, "е");
  for (const m of t.matchAll(/(?<![\p{L}\d])((?:\d{1,3})|(?:[а-я]+(?:\s+[а-я]+)?))\s+(?:лет|года|год|годов|годам|годами)(?![\p{L}])/gu)) {
    const raw = m[1]!;
    let n = 0;
    let phrase = raw;
    if (/^\d+$/.test(raw)) n = Number(raw);
    else {
      const [a, b] = raw.split(/\s+/) as [string, string | undefined];
      if (b !== undefined && NUM_TENS[a] && NUM_UNITS[b] && NUM_UNITS[b] < 10) n = NUM_TENS[a] + NUM_UNITS[b];
      else {
        // одно числительное перед «лет»: «прошло сорок лет» (слово перед ним — не число)
        const w = b ?? a;
        n = NUM_TENS[w] ?? NUM_UNITS[w] ?? 0;
        phrase = w;
      }
    }
    if (n > 0 && n < 130) out.push({ n, phrase: `${phrase} ${m[0].trim().split(/\s+/).at(-1)}` });
  }
  return out;
}

/** Меньше — не проверяем: «три года», «два лета» совпадают случайно и в сказке на месте («три дня и три ночи») */
export const LIFE_NUMBER_MIN = 5;

/**
 * #541 (комментарий по eval #542): числа из жизни в сказке — срок или возраст, который есть и в главах («тридцать пять лет
 * она врачевала» при «35 лет проработала врачом»). Промпт их запрещает; сказочное «семь лет», которого в главах нет, — не флажок.
 */
export function lifeNumbers(pages: readonly string[], stories: readonly { text_ru: string }[]): TextIssue[] {
  const life = new Set(stories.flatMap((s) => yearSpans(s.text_ru)).map((x) => x.n));
  const out: TextIssue[] = [];
  pages.forEach((p, i) => {
    for (const x of yearSpans(p)) {
      if (x.n >= LIFE_NUMBER_MIN && life.has(x.n)) out.push({ text: p, issue: `стр. ${i + 1}: число из жизни — «${x.phrase}» (в главах тоже ${x.n})` });
    }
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
export async function judgeTale(ai: Pick<AiRouter, "run">, input: AiInput<"judge">, opts: RunOptions = {}): Promise<{ verdict: TaleJudge | null; error?: string }> {
  const pages = input.tale?.pages ?? [];
  if (!pages.length) return { verdict: null, error: "нет страниц" };
  let out: AiOutput<"judge">;
  try {
    out = await ai.run("judge", input, opts);
  } catch (e) {
    if (!(e instanceof AiUnavailableError || e instanceof SimBudgetError)) throw e;
    return { verdict: null, error: e.message };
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
  error?: string;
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
      pages: TALE2_PAGES,
      stories,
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
    let tale: AiOutput<"tale_v2">;
    try {
      tale = await o.ai.run("tale_v2", input, {});
    } catch (e) {
      if (!(e instanceof AiUnavailableError || e instanceof SimBudgetError)) throw e;
      errors.push(`${o.persona.key} × ${n} разделов (${stories.length} историй): ${e.message}`);
      runs.push({ ...base, error: e.message });
      continue;
    }
    const checks = checkTale2(tale, { storytellerName: input.storytellerName, fullName: o.persona.name, finale: true, pages: TALE2_PAGES, grandchildren: input.grandchildren, stories });
    // #541: кто писал — спрашиваем сразу после вызова; оценщик сюжета — другой моделью. Не оценено — остаётся эвристика.
    const bioWords = checks.pages.filter((p) => BIOGRAPHY.test(p)).length;
    let judged: { verdict: TaleJudge | null; error?: string } | undefined;
    if (o.judge !== false) {
      const writer = o.writer?.() ?? null;
      judged = await judgeTale(o.ai, taleJudgeInput(`${o.persona.key}:${n}:${density}`, tale, stories), writer ? { avoidModels: [writer] } : {});
      if (judged.error) errors.push(`${o.persona.key} × ${n} разделов (${stories.length} историй), оценщик сюжета: ${judged.error}`);
    }
    checks.issues.push(...lifeNumbers(checks.pages, stories));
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
  for (const r of rows) if (r.status === "ok" && (r.step === "tale" || r.step === "tale_v2")) by.set(`${r.step}|${r.model}`, [...(by.get(`${r.step}|${r.model}`) ?? []), r]);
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
    "### «Сказка 2.0» (prompts/tale_v2.md, 10 страниц) — порог в разделах и историях",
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
    "| Личность | Разделов | Историй | Страниц | Слов | Без опоры | Опора неверна (оценщик) | Не из списка героев | Настоящие имена | Годы | Числа из жизни | Страшное | Финал | Мораль | Картинки | Сюжет (оценщик 1–5) | Страниц-этапов: оценщик / слова | Повторы | Макс. страниц на мотив | Покрытие разделов |",
    "| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |",
  ];
  for (const p of s.personas) {
    if (p.runs2 && !p.runs2.length) out.push(`| ${p.key} | разделов с историями ${p.sections ?? 0} — мало | | | | | | | | | | | | | | | | | | |`);
    for (const r of p.runs2 ?? []) {
      if (r.error) {
        out.push(`| ${p.key} | ${r.sections} | ${r.stories} | ⚠️ ${cell(r.error.slice(0, 80))} | | | | | | | | | | | | | | | | |`);
        continue;
      }
      const f = r.flags;
      out.push(
        `| ${p.key} | ${r.sections} | ${r.stories} | ${r.pages.length} | ${r.words} | ${r.unanchored || "—"} | ${r.judge ? r.judge.falseSources.length || "—" : "не оценено"} | ${f.cast || "—"} | ${f.real ? `🟡 ${f.real}` : "—"} | ${f.years || "—"} | ${f.life ? `🟡 ${f.life}` : "—"} | ${f.scary ? `🔴 ${f.scary}` : "—"} | ${f.finale ? "нет" : "есть"} | ${f.moral ? "⚠️" : "есть"} | ${f.pictures ? `⚠️ ${f.pictures}` : "ок"} | ${plotCell(r)} | ${r.judge ? r.judge.biographyPages.length : "—"} / ${r.bioWords ?? "—"} | ${r.repeats || "—"} | ${r.maxReuse} | ${pct(r.sectionCoverage)} |`,
      );
    }
  }
  out.push("", "<details><summary>«Сказка 2.0»: тексты и флажки</summary>", "");
  for (const p of s.personas) {
    for (const r of p.runs2 ?? []) {
      if (r.error) continue;
      out.push(`**${p.key} · ${r.sections} разделов (${r.stories} историй): «${cell(r.title ?? "")}»** — мораль: ${cell(r.moral) || "—"}`, "");
      r.pages.forEach((t, i) => out.push(`${i + 1}. ${cell(t)}`));
      const j = r.judge;
      const verdict = j
        ? [`- 🧑‍⚖️ сюжет ${j.plot} из 5 — цель героя: ${j.goal ? `«${cell(j.goal)}»` : "нет"}${j.comment ? `. ${cell(j.comment)}` : ""}`]
        : r.judge === null
          ? [`- 🧑‍⚖️ сюжет не оценён${r.judgeError ? ` (${cell(r.judgeError.slice(0, 120))})` : ""} — «биография в масках» по словам этапов жизни`]
          : [];
      out.push("", ...verdict, ...r.issues.map((it) => `- ⚠️ ${cell(it.issue)}`), "");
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
