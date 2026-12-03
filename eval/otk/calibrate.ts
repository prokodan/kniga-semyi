// ОТК: калибровка шума судьи (--mode calibrate; docs/v2/QUALITY_OTK.md §4). Раз в неделю или после смены модели /
// промпта судьи — НЕ в каждом прогоне (раньше шум мерил каждый прогон eval сборщика, --judge-noise).
// Одни и те же главы сравниваем с рассказами несколько раз МИМО кэша: насколько вердикт одной главы гуляет от повтора
// к повтору. Из этого — допуск «не хуже» в воротах (lib/otk/stats.ts marginFor), а не число на глаз. Тем же заходом —
// шум рубрики «Связность 1–5» (σ средней по осям), он нужен прежнему отчёту «до / после».
import type { AiRouter } from "@/lib/ai/router";
import { judgeChapter } from "@/lib/book/assemble/chapter";
import type { ChapterSource } from "@/lib/book/assemble/source";
import { judgeBook, type BookChapterText } from "@/lib/otk/book";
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

/** Шум оценщика книги «читается как книга, 1–5» (#610): σ средней оценки одной книги между повторами мимо кэша. */
export interface BookNoise {
  sd: number;
  /** Размах оценки одной книги между повторами, в среднем */
  meanRange: number;
  /** Средняя оценка по книгам замера */
  mean: number;
  books: number;
  repeats: number;
  /** Когда и каким прогоном измерено (в файле калибровки шум книги может быть свежее шума попарного судьи) */
  measuredAt?: string;
  run?: string;
}

/** Калибровка + шум рубрики (для прежнего отчёта «до / после»: gateNoise) + шум оценщика книги (#610). */
export type FullCalibration = Calibration & { rubric?: { sd: number; meanRange: number; chapters: number }; book?: BookNoise; /** Как получены числа, если это не один прогон калибровки */ note?: string };

export interface BookSample {
  persona: string;
  chapters: BookChapterText[];
}

export interface BookCalibrationRow {
  persona: string;
  avgs: number[];
  errors: string[];
}

/**
 * #610: шум оценщика книги. Одну и ту же книгу (главы и связки так, как их видит читатель) оцениваем несколько раз мимо
 * кэша. Из σ — можно ли пускать критерий «читается как книга» в ворота и каким брать порог `bookReadableMin`.
 */
export async function measureBookCalibration(ai: Ai, books: readonly BookSample[], o: { repeats?: number } = {}): Promise<{ book: BookNoise | null; rows: BookCalibrationRow[] }> {
  const repeats = o.repeats ?? 3;
  const rows: BookCalibrationRow[] = [];
  for (const b of books) {
    const row: BookCalibrationRow = { persona: b.persona, avgs: [], errors: [] };
    for (let i = 0; i < repeats; i++) {
      try {
        const r = await judgeBook(ai, b.chapters, { noCache: true });
        if (r) row.avgs.push(r.avg);
        else row.errors.push("ответ без оценки");
      } catch (e) {
        row.errors.push(e instanceof Error ? `${e.name}: ${e.message.slice(0, 300)}` : String(e));
      }
    }
    rows.push(row);
  }
  const ok = rows.filter((r) => r.avgs.length >= 2);
  if (!ok.length) return { book: null, rows };
  let ss = 0;
  let df = 0;
  for (const r of ok) {
    const m = r.avgs.reduce((a, x) => a + x, 0) / r.avgs.length;
    ss += r.avgs.reduce((n, x) => n + (x - m) ** 2, 0);
    df += r.avgs.length - 1;
  }
  const all = ok.flatMap((r) => r.avgs);
  const ranges = ok.map((r) => Math.max(...r.avgs) - Math.min(...r.avgs));
  return {
    book: { sd: df ? Math.sqrt(ss / df) : 0, meanRange: ranges.reduce((a, x) => a + x, 0) / ranges.length, mean: all.reduce((a, x) => a + x, 0) / all.length, books: ok.length, repeats: Math.max(...ok.map((r) => r.avgs.length)) },
    rows,
  };
}

/**
 * #610: порог «читается как книга», при котором критерий можно пустить в ворота: оценка одной книги ниже порога должна
 * быть ниже и с учётом шума — порог спецификации минус 2σ одной оценки. Пока критерий — отчёт, это подсказка для решения.
 */
export const bookGateFloor = (b: Pick<BookNoise, "sd">, min: number = OTK_THRESHOLDS.bookReadableMin): number => Math.round((min - 2 * b.sd) * 100) / 100;

/** Строки отчёта калибровки про оценщика книги. */
export function renderBookCalibration(book: BookNoise | null, rows: readonly BookCalibrationRow[]): string[] {
  if (!rows.length) return [];
  const L: string[] = ["### Оценщик книги — «читается как книга», 1–5 (#610)", ""];
  L.push("| Книга | Оценки по повторам | Без ответа |", "| --- | --- | --- |");
  for (const r of rows) L.push(`| ${r.persona} | ${r.avgs.map(f2).join(" · ") || "—"} | ${r.errors.length} |`);
  L.push("");
  if (!book) return [...L, "Шум не измерен: нет книг с двумя и более оценками.", ""];
  const min = OTK_THRESHOLDS.bookReadableMin;
  L.push(
    `- σ оценки одной книги: **${f2(book.sd)}** (размах в среднем ${f2(book.meanRange)}; ${book.books} книг × ${book.repeats} повтора мимо кэша); средняя оценка — ${f2(book.mean)}.`,
    `- Порог спецификации \`bookReadableMin\` = ${min}. С таким шумом одна оценка надёжно «ниже порога», только если она ниже ${f2(bookGateFloor(book, min))} (порог − 2σ); средняя по книгам замера ${book.mean >= min ? `выше порога на ${f2(book.mean - min)}` : `ниже порога на ${f2(min - book.mean)}`}.`,
    `- В ворота критерий «читается как книга» пускать, когда σ ≤ 0,25 и книг в замере ≥ 4: сейчас ${book.sd <= 0.25 && book.books >= 4 ? "условие выполнено — решение за Данилом" : "условие не выполнено — остаётся отчётом"}.`,
    "",
  );
  return L;
}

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
