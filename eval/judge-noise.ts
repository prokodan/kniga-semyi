// ОТК #599: в каждый прогон eval шум больше не входит — калибровка раз в неделю: eval/otk/calibrate.ts (--mode calibrate).
// #527: шум оценщика «Связности». Одни и те же главы оцениваем несколько раз мимо кэша и смотрим разброс: от него зависит,
// как читать ворота «с флагом не хуже, чем без флага» (#524) и на месте ли порог связности (COHERENCE_MIN).
// Запуск — тем же прогоном eval сборщика: scripts/eval-assembler.ts --judge-noise 6 (6 собранных глав × 3 оценки
// gpt-5.4-mini ≈ центы; истории и сборка — из кэша eval). Чистые функции — здесь, их проверяет eval/judge-noise.test.ts.
import type { AiRouter } from "@/lib/ai/router";
import { judgeChapter, type Coherence } from "@/lib/book/assemble/chapter";
import { COHERENCE_MIN } from "@/lib/book/assemble/checks";
import type { ChapterSource } from "@/lib/book/assemble/source";
import type { LifeBlock } from "@/lib/types";

export interface NoiseSample {
  persona: string;
  block: LifeBlock;
  title: string;
  src: ChapterSource;
  /** Глава так, как её видел оценщик (readerText) */
  text: string;
  /** Оценка основного прогона (могла прийти из кэша) */
  first: number;
}

export interface NoiseChapter {
  persona: string;
  title: string;
  first: number;
  /** Средние по пяти осям в каждом повторе */
  avgs: number[];
  /** Оценки по осям в каждом повторе: швы · ход · порядок · противоречия · повторы */
  axes: number[][];
  errors: string[];
}

export interface NoiseStats {
  chapters: number;
  repeats: number;
  /** Средний и наибольший размах (max − min) средней оценки одной главы */
  meanRange: number;
  maxRange: number;
  /** Стандартное отклонение оценки одной главы (объединённое по главам) */
  sd: number;
  /** Сколько глав хотя бы раз оказались по разные стороны порога */
  flips: number;
  threshold: number;
}

const AXES = ["seams", "flow", "order", "consistency", "repeats"] as const;

/** До `count` глав: сначала по одной от личности (разные рассказчики), потом остальные — в порядке прогона. */
export function pickNoiseSamples(all: readonly NoiseSample[], count: number): NoiseSample[] {
  const out: NoiseSample[] = [];
  const seen = new Set<string>();
  for (const s of all) {
    if (out.length >= count) break;
    if (seen.has(s.persona)) continue;
    seen.add(s.persona);
    out.push(s);
  }
  for (const s of all) {
    if (out.length >= count) break;
    if (!out.includes(s)) out.push(s);
  }
  return out;
}

export async function measureJudgeNoise(ai: Pick<AiRouter, "run">, samples: readonly NoiseSample[], repeats = 3): Promise<NoiseChapter[]> {
  const out: NoiseChapter[] = [];
  for (const s of samples) {
    const row: NoiseChapter = { persona: s.persona, title: s.title, first: s.first, avgs: [], axes: [], errors: [] };
    for (let i = 0; i < repeats; i++) {
      try {
        const c: Coherence = await judgeChapter(ai, s.src, s.text, { noCache: true });
        row.avgs.push(c.avg);
        row.axes.push(AXES.map((a) => c[a]));
      } catch (e) {
        row.errors.push(e instanceof Error ? e.message.slice(0, 160) : String(e));
      }
    }
    out.push(row);
  }
  return out;
}

export function noiseStats(rows: readonly NoiseChapter[], threshold = COHERENCE_MIN): NoiseStats {
  const ok = rows.filter((r) => r.avgs.length >= 2);
  const ranges = ok.map((r) => Math.max(...r.avgs) - Math.min(...r.avgs));
  // объединённая дисперсия: сумма квадратов отклонений от среднего своей главы / (оценок − глав)
  let ss = 0;
  let df = 0;
  for (const r of ok) {
    const m = r.avgs.reduce((a, b) => a + b, 0) / r.avgs.length;
    ss += r.avgs.reduce((n, x) => n + (x - m) ** 2, 0);
    df += r.avgs.length - 1;
  }
  return {
    chapters: ok.length,
    repeats: ok.length ? Math.max(...ok.map((r) => r.avgs.length)) : 0,
    meanRange: ranges.length ? ranges.reduce((a, b) => a + b, 0) / ranges.length : 0,
    maxRange: ranges.length ? Math.max(...ranges) : 0,
    sd: df ? Math.sqrt(ss / df) : 0,
    flips: ok.filter((r) => r.avgs.some((x) => x >= threshold) && r.avgs.some((x) => x < threshold)).length,
    threshold,
  };
}

const f2 = (n: number) => n.toFixed(2).replace(".", ",");

/** Раздел отчёта. `totalChapters` — сколько глав в воротах (средняя по ним шумит в √n раз меньше одной главы). */
export function renderNoise(rows: readonly NoiseChapter[], o: { judge: string; totalChapters?: number } = { judge: "оценщик" }): string {
  const s = noiseStats(rows);
  const L: string[] = ["## Шум оценщика связности (#527)", ""];
  if (!s.chapters) return [...L, "Не измерен: нет глав с двумя и более повторными оценками.", ""].join("\n");
  L.push(
    `Оценщик — ${o.judge}. ${s.chapters} собранных глав, каждая оценена ${s.repeats} раза мимо кэша (тот же текст, тот же вход).`,
    "",
    "| Личность · глава | Оценка в прогоне | Повторы (средняя по осям) | Размах | Оси по повторам: швы · ход · порядок · противоречия · повторы |",
    "| --- | --- | --- | --- | --- |",
  );
  for (const r of rows) {
    const range = r.avgs.length >= 2 ? f2(Math.max(...r.avgs) - Math.min(...r.avgs)) : "—";
    L.push(`| ${r.persona} · ${r.title} | ${f2(r.first)} | ${r.avgs.map(f2).join(" · ") || "—"} | ${range} | ${r.axes.map((a) => a.join(" ")).join(" / ") || "—"}${r.errors.length ? ` ⚠️ ${r.errors.length} без оценки` : ""} |`);
  }
  const n = o.totalChapters ?? 0;
  L.push(
    "",
    `- Одна глава: размах в среднем **${f2(s.meanRange)}**, наибольший ${f2(s.maxRange)}; стандартное отклонение оценки ${f2(s.sd)}.`,
    `- Порог связности ${f2(s.threshold)}: ${s.flips} из ${s.chapters} глав в повторах оказывались по разные стороны порога.`,
    ...(n > 1 ? [`- Средняя по ${n} главам (ворота): шум ≈ ±${f2((2 * s.sd) / Math.sqrt(n))} (2 σ / √n); разница «без флага → с флагом» — разность двух таких средних: ≈ ±${f2((2 * s.sd * Math.SQRT2) / Math.sqrt(n))}.`] : []),
    "",
  );
  return L.join("\n");
}
