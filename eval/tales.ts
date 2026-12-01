// eval порога и объёма сказок (#466, docs/v2/TALES.md §4.3): на каком объёме материала сюжет держится без выдумок и повторов.
// База «до» — сегодняшний промпт prompts/tale.md (4 страницы) со входом общей базы v2 (только имя + «бабушка / дедушка»,
// как с флагами little_story / tales_v2). После «Сказки 2.0» (3c, prompts/tale_v2.md, 10 страниц) — тот же прогон, сравнить.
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
import { firstName, namesOnly, taleStorytellerName } from "@/lib/tale/base";
import { storiesFromScript, type AsmStory } from "./assembler";
import { checkTale, pickTaleChapters, type TextIssue } from "./prompt-checks";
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

/** Пары страниц с общей тройкой слов (без служебных) — сюжет повторяется. */
export function repeatPairs(pages: readonly string[]): number {
  const STOP = new Set("и в на с по к у о а но не что как это он она они его ее их был была было были там тут то же за из от до для".split(" "));
  const tri = pages.map((p) => {
    const w = words(p).filter((x) => !STOP.has(x) && x.length > 2);
    const out = new Set<string>();
    for (let i = 0; i + 2 < w.length; i++) out.add(`${w[i]} ${w[i + 1]} ${w[i + 2]}`);
    return out;
  });
  let n = 0;
  for (let i = 0; i < tri.length; i++) for (let j = i + 1; j < tri.length; j++) if ([...tri[i]!].some((t) => tri[j]!.has(t))) n++;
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
  const storyteller = taleStorytellerName(o.persona.name, o.persona.gender ?? null);
  const runs: TaleVolumeRun[] = [];
  for (const n of o.volumes ?? TALE_VOLUMES) {
    if (done.length < n) continue;
    const chapters = pickTaleChapters(done, n);
    const source = { storytellerName: storyteller, stories: chapters };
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

// ---------------- отчёт ----------------

export interface TaleEvalSummary {
  startedAt: string;
  mode: string;
  label: string;
  commit?: string;
  models: string[];
  personas: { key: string; available: number; runs: TaleVolumeRun[]; errors: string[] }[];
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

export function renderTaleReport(s: TaleEvalSummary): string {
  const out: string[] = [
    `## 📚 eval сказок: порог и объём (#466, TALES §4.3) — ${s.label}`,
    "",
    `Режим ИИ: ${s.mode}${s.models.length ? ` · модели tale: ${s.models.join(", ")}` : ""}${s.commit ? ` · ${s.commit.slice(0, 7)}` : ""} · ${s.startedAt.slice(0, 16)}`,
    "",
    "### По объёму (среднее на сказку)",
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
