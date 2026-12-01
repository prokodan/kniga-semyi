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
import type { AiRouter } from "@/lib/ai/router";
import { AiUnavailableError, type AiOutput } from "@/lib/ai/types";
import { familyLooks, firstName, namesOnly, taleStorytellerName, taleThreshold } from "@/lib/tale/base";
import { pickTale2Stories, taleInputStories, type TaleStory } from "@/lib/tale/pick";
import { TALE2_MIN_SECTIONS, TALE2_MIN_STORIES, TALE2_PAGES } from "@/lib/tale/types";
import { LIFE_BLOCKS } from "@/lib/types";
import { storiesFromScript, type AsmStory } from "./assembler";
import { checkTale, checkTale2, pickTaleChapters, type TextIssue } from "./prompt-checks";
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

/** cast — слово с большой буквы не из списка героев (эпизодический герой, эпитет): подсказка промпту, в порог не идёт */
export type Tale2FlagKind = "pages" | "length" | "scary" | "real" | "cast" | "years" | "finale" | "moral" | "pictures" | "anchor" | "plot" | "other";

export function tale2FlagKind(issue: string): Tale2FlagKind {
  if (/^страниц \d+/.test(issue)) return "pages";
  if (/предложени|длинное/.test(issue)) return "length";
  if (/страшное/.test(issue)) return "scary";
  if (/настоящее имя/.test(issue)) return "real";
  if (/нет в списке героев/.test(issue)) return "cast";
  if (/год \d+/.test(issue)) return "years";
  if (/финал/.test(issue)) return "finale";
  if (/мораль/.test(issue)) return "moral";
  if (/картинки|illustrationPrompt/.test(issue)) return "pictures";
  if (/без опоры/.test(issue)) return "anchor";
  if (/биография в масках|^план/.test(issue)) return "plot"; // #523
  return "other";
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
      flags: { pages: 0, length: 0, scary: 0, real: 0, cast: 0, years: 0, finale: 0, moral: 0, pictures: 0, anchor: 0, plot: 0, other: 0 },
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
      };
    });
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
    "| Разделов | Историй на входе | Держится | Сказок | Страниц | Без опоры на главу, стр. (ср. / макс.) | Макс. страниц на один мотив | Сюжет по кругу: мотив ≥ 4 стр. (сказок) | Настоящие имена, места, годы | Повторы (пары страниц) | Страшное | Покрытие разделов | Не из списка героев | Слов |",
    "| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |",
    ...vols.map(
      (v) =>
        `| ${v.sections} | ${v.stories.toFixed(1)} (${v.density === "thin" ? "по одной из раздела" : "все истории разделов"}) | ${v.ok ? "🟢" : "🟡"} | ${v.tales} | ${v.pages.toFixed(1)} | ${v.unanchored.toFixed(1)} / ${v.maxUnanchored} | ${v.maxReuse} | ${v.circles} | ${v.real.toFixed(1)} | ${v.repeats.toFixed(1)} | ${v.scary ? `🔴 ${v.scary}` : "0"} | ${pct(v.sectionCoverage)} | ${v.cast.toFixed(1)} | ${Math.round(v.words)} |`,
    ),
    "",
    prop
      ? `**Предложение порога по таблице: ≥ ${prop.stories} историй из ≥ ${prop.sections} разделов** («держится» 🟢 — у всех сказок объёма ≤ 2 страниц без опоры на главу, один мотив не больше чем на 2 страницах, годов из жизни нет, в среднем меньше одного повтора; историй — наименьшее число, при котором держится, разделов — наименьшее среди объёмов, которые держатся). В коде сейчас: ${TALE2_MIN_STORIES} историй из ${TALE2_MIN_SECTIONS} разделов.`
      : `**Порог по таблице не определился** — ни на одном объёме все сказки не прошли (≤ 2 страниц без опоры, один мотив ≤ 2 страниц, без годов). В коде сейчас: ${TALE2_MIN_STORIES} историй из ${TALE2_MIN_SECTIONS} разделов.`,
    "",
    "| Личность | Разделов | Историй | Страниц | Слов | Без опоры | Не из списка героев | Настоящие имена | Годы | Страшное | Финал | Мораль | Картинки | Сюжет | Повторы | Макс. страниц на мотив | Покрытие разделов |",
    "| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |",
  ];
  for (const p of s.personas) {
    if (p.runs2 && !p.runs2.length) out.push(`| ${p.key} | разделов с историями ${p.sections ?? 0} — мало | | | | | | | | | | | | | | | |`);
    for (const r of p.runs2 ?? []) {
      if (r.error) {
        out.push(`| ${p.key} | ${r.sections} | ${r.stories} | ⚠️ ${cell(r.error.slice(0, 80))} | | | | | | | | | | | | | |`);
        continue;
      }
      const f = r.flags;
      out.push(
        `| ${p.key} | ${r.sections} | ${r.stories} | ${r.pages.length} | ${r.words} | ${r.unanchored || "—"} | ${f.cast || "—"} | ${f.real ? `🟡 ${f.real}` : "—"} | ${f.years || "—"} | ${f.scary ? `🔴 ${f.scary}` : "—"} | ${f.finale ? "нет" : "есть"} | ${f.moral ? "⚠️" : "есть"} | ${f.pictures ? `⚠️ ${f.pictures}` : "ок"} | ${f.plot ? `⚠️ ${f.plot}` : "сказка"} | ${r.repeats || "—"} | ${r.maxReuse} | ${pct(r.sectionCoverage)} |`,
      );
    }
  }
  out.push("", "<details><summary>«Сказка 2.0»: тексты и флажки</summary>", "");
  for (const p of s.personas) {
    for (const r of p.runs2 ?? []) {
      if (r.error) continue;
      out.push(`**${p.key} · ${r.sections} разделов (${r.stories} историй): «${cell(r.title ?? "")}»** — мораль: ${cell(r.moral) || "—"}`, "");
      r.pages.forEach((t, i) => out.push(`${i + 1}. ${cell(t)}`));
      out.push("", ...r.issues.map((it) => `- ⚠️ ${cell(it.issue)}`), "");
    }
  }
  out.push("</details>", "");
  return out;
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
