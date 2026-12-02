// ОТК: калибровка шума судьи (--mode calibrate; docs/v2/QUALITY_OTK.md §4). Раз в неделю или после смены модели /
// промпта судьи — НЕ в каждом прогоне (раньше шум мерил каждый прогон eval сборщика, --judge-noise).
// Одни и те же главы сравниваем с рассказами несколько раз МИМО кэша: насколько вердикт одной главы гуляет от повтора
// к повтору. Из этого — допуск «не хуже» в воротах (lib/otk/stats.ts marginFor), а не число на глаз. Тем же заходом —
// шум рубрики «Связность 1–5» (σ средней по осям), он нужен прежнему отчёту «до / после».
import type { AiRouter } from "@/lib/ai/router";
import { judgeChapter } from "@/lib/book/assemble/chapter";
import type { ChapterSource } from "@/lib/book/assemble/source";
import { judgePairwise } from "@/lib/otk/pairwise";
import type { PairwiseVerdict } from "@/lib/otk/result";
import { OTK_THRESHOLDS } from "@/lib/otk/spec";
import { calibrationFrom, marginFor, type Calibration } from "@/lib/otk/stats";
import { pct } from "@/lib/otk/passport";
import type { LifeBlock } from "@/lib/types";

export interface CalibrationSample {
  persona: string;
  block: LifeBlock;
  title: string;
  src: ChapterSource;
  /** Глава так, как её видит судья (readerText) */
  text: string;
}

export interface CalibrationRow {
  persona: string;
  title: string;
  verdicts: PairwiseVerdict[];
  agreed: boolean[];
  rubric: number[];
  errors: string[];
}

/** Калибровка + шум рубрики (для прежнего отчёта «до / после»: gateNoise). */
export type FullCalibration = Calibration & { rubric?: { sd: number; meanRange: number; chapters: number } };

/** До `count` глав: сначала по одной от личности (разные рассказчики), потом остальные — в порядке прогона. */
export function pickSamples<T extends { persona: string }>(all: readonly T[], count: number): T[] {
  const out: T[] = [];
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

type Ai = Pick<AiRouter, "run"> & Partial<Pick<AiRouter, "runWithMeta">>;

export async function measureCalibration(ai: Ai, samples: readonly CalibrationSample[], o: { repeats?: number; judge?: string; measuredAt?: string; run?: string } = {}): Promise<{ calibration: FullCalibration; rows: CalibrationRow[] }> {
  const repeats = o.repeats ?? 3;
  const rows: CalibrationRow[] = [];
  for (const s of samples) {
    const row: CalibrationRow = { persona: s.persona, title: s.title, verdicts: [], agreed: [], rubric: [], errors: [] };
    for (let i = 0; i < repeats; i++) {
      try {
        const p = await judgePairwise(ai, s.src, s.text, { noCache: true });
        row.verdicts.push(p.verdict);
        row.agreed.push(p.agreed);
      } catch (e) {
        row.errors.push(e instanceof Error ? `${e.name}: ${e.message.slice(0, 400)}` : String(e));
      }
      try {
        row.rubric.push((await judgeChapter(ai, s.src, s.text, { noCache: true })).avg);
      } catch (e) {
        row.errors.push(e instanceof Error ? `${e.name}: ${e.message.slice(0, 400)}` : String(e));
      }
    }
    rows.push(row);
  }
  const base = calibrationFrom(rows, { judge: o.judge, measuredAt: o.measuredAt, run: o.run });
  // шум рубрики: объединённая σ средней оценки одной главы
  const rub = rows.filter((r) => r.rubric.length >= 2);
  let ss = 0;
  let df = 0;
  for (const r of rub) {
    const m = r.rubric.reduce((a, b) => a + b, 0) / r.rubric.length;
    ss += r.rubric.reduce((n, x) => n + (x - m) ** 2, 0);
    df += r.rubric.length - 1;
  }
  const ranges = rub.map((r) => Math.max(...r.rubric) - Math.min(...r.rubric));
  return {
    calibration: { ...base, ...(rub.length ? { rubric: { sd: df ? Math.sqrt(ss / df) : 0, meanRange: ranges.reduce((a, b) => a + b, 0) / ranges.length, chapters: rub.length } } : {}) },
    rows,
  };
}

const RU: Record<PairwiseVerdict, string> = { chapter: "глава", tie: "равно", stories: "рассказы" };
const f2 = (n: number) => n.toFixed(2).replace(".", ",");

export function renderCalibration(c: FullCalibration, rows: readonly CalibrationRow[]): string {
  const L: string[] = ["## ОТК — калибровка шума судьи", ""];
  if (c.source !== "measured") {
    const errors = [...new Set(rows.flatMap((r) => r.errors))].slice(0, 6);
    return [...L, `Не измерен: нет глав с двумя и более повторами (глав ${rows.length}).`, ...(errors.length ? ["", "Судья не ответил:", ...errors.map((e) => `- ${e}`)] : []), ""].join("\n");
  }
  L.push(`Судья — ${c.judge ?? "маршрут judge"}. ${c.chapters} глав × ${c.repeats} повтора мимо кэша (тот же текст, тот же вход; каждый повтор — два порядка A/B и B/A).`, "");
  L.push("| Личность · глава | Вердикты по повторам | Порядки согласны | Рубрика по повторам |", "| --- | --- | --- | --- |");
  for (const r of rows) L.push(`| ${r.persona} · ${r.title} | ${r.verdicts.map((v) => RU[v]).join(" · ") || "—"} | ${r.agreed.map((a) => (a ? "да" : "нет")).join(" · ") || "—"} | ${r.rubric.map(f2).join(" · ") || "—"}${r.errors.length ? ` ⚠️ ${r.errors.length} без ответа` : ""} |`);
  L.push(
    "",
    `- σ очка одной главы (1 — глава, 0,5 — равно, 0 — рассказы): **${f2(c.sd)}**; вердикт менялся между повторами у ${pct(c.flipShare)} глав; порядки A/B и B/A не согласились в ${pct(c.orderDisagreeShare ?? 0)} заходов (такой заход — «равно»).`,
    `- Допуск «не хуже» = 2σ/√n: на ${OTK_THRESHOLDS.pairwise.minChapters} главах ±${pct(marginFor(c, OTK_THRESHOLDS.pairwise.minChapters))}, на 32 — ±${pct(marginFor(c, 32))}, на 48 — ±${pct(marginFor(c, 48))}.`,
    ...(c.rubric ? [`- Рубрика «Связность»: σ средней оценки одной главы ${f2(c.rubric.sd)}, размах в среднем ${f2(c.rubric.meanRange)} (${c.rubric.chapters} глав).`] : []),
    "",
    "Сохранить в `eval/otk/calibration.json` (ворота берут допуск оттуда):",
    "",
    "```json",
    JSON.stringify(c, null, 2),
    "```",
    "",
  );
  return L.join("\n");
}
