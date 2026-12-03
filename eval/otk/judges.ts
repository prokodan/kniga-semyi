// ОТК #609: сравнение СУДЕЙ главного вопроса — `--mode ab --judges gpt-5.4-mini,gpt-5.4,gpt-5.4-mini+gpt-5.4`.
//
// Калибровка 02.12 (gpt-5.4-mini): порядки A/B и B/A согласились только в 33 % заходов — судья чаще выбирает по месту,
// чем по тексту. Такие заходы считаются «равно»: вердикт честный, но «лучше» почти недостижимо. Здесь на ОДНИХ И ТЕХ ЖЕ
// главах (истории и сборка — из кэша, новых вызовов сборки нет) каждый кандидат в судьи сравнивает главу с рассказами
// несколько раз мимо кэша. Считаем:
//   • согласие порядков A/B ↔ B/A — доля заходов, где оба порядка дали один ответ (цель ≥ 70 %);
//   • σ очка одной главы между повторами и долю глав, у которых вердикт менялся (как --mode calibrate);
//   • «итог не равно» — доля заходов с ответом «глава» или «рассказы» (чувствительность);
//   • цену захода (два порядка) → на главу и на книгу из восьми глав — по токенам живых вызовов.
// «Два судьи» (`a+b`) новых вызовов не требует: берём ответы двух моделей на том же заходе; итог засчитывается, только
// если оба судьи пришли к одному ответу (и у каждого порядки согласны), иначе — «равно».
// Выбор судьи делает человек (Данил): маршрут judge этим кодом НЕ меняется.
import type { AiRouter } from "@/lib/ai/router";
import { judgePairwise } from "@/lib/otk/pairwise";
import { pct } from "@/lib/otk/passport";
import type { PairwiseVerdict } from "@/lib/otk/result";
import { calibrationFrom, marginFor } from "@/lib/otk/stats";
import type { CalibrationSample } from "./calibrate";

type Ai = Pick<AiRouter, "run"> & Partial<Pick<AiRouter, "runWithMeta">>;

/** Цель #609: порядки A/B и B/A согласны не реже. */
export const ORDER_AGREE_TARGET = 0.7;
/** Глав в книге — для «цены на книгу». */
export const BOOK_CHAPTERS = 8;

export interface JudgeSpec {
  /** Как записан в --judges: «gpt-5.4» или «gpt-5.4-mini+gpt-5.4» */
  key: string;
  models: string[];
}

/** «a,b,a+b» → кандидаты; пары — только из моделей, названных и отдельно (их ответы переиспользуются). */
export function parseJudges(spec: string): JudgeSpec[] {
  const out: JudgeSpec[] = [];
  for (const raw of spec.split(",").map((s) => s.trim()).filter(Boolean)) {
    const models = raw.split("+").map((m) => m.trim()).filter(Boolean);
    if (!models.length || models.length > 2) throw new Error(`--judges: «${raw}» — одна модель или пара через «+»`);
    if (new Set(models).size !== models.length) throw new Error(`--judges: «${raw}» — в паре две разные модели`);
    if (!out.some((j) => j.key === models.join("+"))) out.push({ key: models.join("+"), models });
  }
  if (!out.length) throw new Error("--judges: пусто (пример: gpt-5.4-mini,gpt-5.4,gpt-5.4-mini+gpt-5.4)");
  // модель пары, не названная отдельно, — добавляем одиночной (её ответы нужны паре), перед парами
  const singles = out.filter((j) => j.models.length === 1);
  for (const j of out) for (const m of j.models) if (!singles.some((x) => x.key === m)) singles.push({ key: m, models: [m] });
  return [...singles, ...out.filter((j) => j.models.length > 1)];
}

/** Один заход судьи: глава против рассказов в двух порядках. null — судья не ответил (формат, лимит). */
export interface Judging {
  verdict: PairwiseVerdict;
  /** Порядки A/B и B/A дали один ответ */
  agreed: boolean;
  /**
   * Что выбрал судья в каждом из двух порядков ПО МЕСТУ: первый вариант (буква A), второй (B) или «равно». Судья без
   * перекоса по месту выбирает A и B поровну; у пары судей не считается.
   */
  picks?: ("first" | "second" | "tie")[];
}

/** Ответ одного порядка → выбор по месту: победил тот, кто стоял первым (под буквой A), вторым или «равно». */
export const pickOf = (o: { first: "chapter" | "stories"; winner: PairwiseVerdict }): "first" | "second" | "tie" => (o.winner === "tie" ? "tie" : o.winner === o.first ? "first" : "second");

export interface JudgeRow {
  persona: string;
  title: string;
  /** По повторам; null — не ответил */
  judgings: (Judging | null)[];
  errors: string[];
}

export interface JudgeUsage {
  /** Живых вызовов (два на заход + повторы формата) */
  calls: number;
  inputTokens: number;
  outputTokens: number;
  usd: number;
  /** Среднее время живого вызова, мс; null — не мерили */
  avgMs: number | null;
}

export interface JudgeMeasure {
  spec: JudgeSpec;
  rows: JudgeRow[];
  usage: JudgeUsage;
}

/** Один судья на всех главах: `repeats` заходов мимо кэша на главу, главы — по `concurrency` сразу. */
export async function measureJudge(ai: Ai, samples: readonly CalibrationSample[], o: { repeats?: number; concurrency?: number } = {}): Promise<JudgeRow[]> {
  const repeats = o.repeats ?? 3;
  const rows: JudgeRow[] = samples.map((s) => ({ persona: s.persona, title: s.title, judgings: [], errors: [] }));
  const queue = samples.map((s, i) => ({ s, row: rows[i]! }));
  await Promise.all(
    Array.from({ length: Math.max(1, Math.min(o.concurrency ?? 1, queue.length)) }, async () => {
      for (let job = queue.shift(); job; job = queue.shift()) {
        for (let i = 0; i < repeats; i++) {
          try {
            const p = await judgePairwise(ai, job.s.src, job.s.text, { noCache: true });
            job.row.judgings.push({ verdict: p.verdict, agreed: p.agreed, picks: p.orders.map(pickOf) });
          } catch (e) {
            job.row.judgings.push(null);
            job.row.errors.push(e instanceof Error ? `${e.name}: ${e.message.slice(0, 300)}` : String(e));
          }
        }
      }
    }),
  );
  return rows;
}

/**
 * «Два судьи»: на том же заходе итог засчитывается, только если оба судьи ответили одно и то же и у каждого порядки
 * согласны; иначе — «равно» (`agreed: false`). Один из двух не ответил — захода нет.
 */
export function combineJudges(a: readonly JudgeRow[], b: readonly JudgeRow[]): JudgeRow[] {
  return a.map((ra, i) => {
    const rb = b[i];
    const n = Math.min(ra.judgings.length, rb?.judgings.length ?? 0);
    const judgings: (Judging | null)[] = [];
    for (let k = 0; k < n; k++) {
      const x = ra.judgings[k];
      const y = rb!.judgings[k];
      if (!x || !y) judgings.push(null);
      else {
        const agreed = x.agreed && y.agreed && x.verdict === y.verdict;
        judgings.push({ verdict: agreed ? x.verdict : "tie", agreed }); // picks у пары нет: выбор по месту — свойство одной модели
      }
    }
    return { persona: ra.persona, title: ra.title, judgings, errors: [...ra.errors, ...(rb?.errors ?? [])] };
  });
}

export interface JudgeStats {
  chapters: number;
  /** Заходов с ответом / без ответа */
  judgings: number;
  failed: number;
  /** Доля заходов, где порядки согласны (у пары — где итог засчитан) */
  orderAgree: number | null;
  /** σ очка одной главы между повторами; доля глав, где вердикт менялся */
  sd: number;
  flipShare: number;
  /** Доля заходов с итогом «глава» или «рассказы» */
  decisive: number | null;
  wins: number;
  ties: number;
  losses: number;
  /** Допуск «не хуже» 2σ/√n на 40 главах (набор «Полная книга») */
  margin40: number;
  /** Выбор по месту в отдельных ответах (два на заход): первый вариант / второй / «равно»; null — нет данных (пара судей) */
  position: { first: number; second: number; tie: number } | null;
}

export function judgeStats(rows: readonly JudgeRow[]): JudgeStats {
  const got = rows.flatMap((r) => r.judgings.filter((j): j is Judging => j !== null));
  const failed = rows.reduce((n, r) => n + r.judgings.filter((j) => j === null).length, 0);
  const cal = calibrationFrom(rows.map((r) => ({ verdicts: r.judgings.filter((j): j is Judging => j !== null).map((j) => j.verdict), agreed: r.judgings.filter((j): j is Judging => j !== null).map((j) => j.agreed) })));
  const count = (v: PairwiseVerdict) => got.filter((j) => j.verdict === v).length;
  const picks = got.flatMap((j) => j.picks ?? []);
  const pick = (v: "first" | "second" | "tie") => picks.filter((x) => x === v).length;
  return {
    chapters: rows.length,
    judgings: got.length,
    failed,
    orderAgree: got.length ? got.filter((j) => j.agreed).length / got.length : null,
    sd: cal.sd,
    flipShare: cal.flipShare,
    decisive: got.length ? (count("chapter") + count("stories")) / got.length : null,
    wins: count("chapter"),
    ties: count("tie"),
    losses: count("stories"),
    margin40: marginFor(cal, 40),
    position: picks.length ? { first: pick("first"), second: pick("second"), tie: pick("tie") } : null,
  };
}

const f2 = (n: number) => n.toFixed(2).replace(".", ",");
const usd = (n: number) => `$${n < 0.01 ? n.toFixed(4) : n.toFixed(3)}`.replace(".", ",");

export interface JudgeLine {
  key: string;
  stats: JudgeStats;
  /** Цена одного захода (глава: два порядка, у пары — четыре вызова); null — живых вызовов не было (mock) */
  perChapterUsd: number | null;
  perBookUsd: number | null;
  avgMs: number | null;
  ok: boolean;
}

/** Строки таблицы: одиночные судьи — по замеру, пары — из ответов двух моделей (цена и время — сумма). */
export function judgeLines(measures: readonly JudgeMeasure[], specs: readonly JudgeSpec[]): JudgeLine[] {
  const by = new Map(measures.map((m) => [m.spec.key, m]));
  const perJudging = (m: JudgeMeasure) => {
    const n = m.rows.reduce((k, r) => k + r.judgings.length, 0);
    return n && m.usage.calls ? m.usage.usd / n : null;
  };
  return specs.flatMap((spec) => {
    const parts = spec.models.map((m) => by.get(m));
    if (parts.some((p) => !p)) return [];
    const ms = parts as JudgeMeasure[];
    const rows = ms.length === 1 ? ms[0]!.rows : combineJudges(ms[0]!.rows, ms[1]!.rows);
    const stats = judgeStats(rows);
    const costs = ms.map(perJudging);
    const per = costs.every((c) => c !== null) ? costs.reduce<number>((a, c) => a + c!, 0) : null;
    const times = ms.map((m) => m.usage.avgMs);
    return [{ key: spec.key, stats, perChapterUsd: per, perBookUsd: per === null ? null : per * BOOK_CHAPTERS, avgMs: times.every((t) => t !== null) ? times.reduce<number>((a, t) => a + t!, 0) : null, ok: stats.orderAgree !== null && stats.orderAgree >= ORDER_AGREE_TARGET }];
  });
}

export function renderJudges(lines: readonly JudgeLine[], o: { chapters: number; repeats: number; current?: string; run?: string; samples?: readonly { persona: string; title: string }[] } = { chapters: 0, repeats: 0 }): string {
  const L: string[] = ["## ОТК — какой судья сильнее (#609)", ""];
  L.push("> ⚠️ «Мозгам»: нужен выбор Данила по судье (#609) — таблица ниже", "");
  L.push(
    `Одни и те же ${o.chapters} глав (истории и сборка — из кэша), каждый судья сравнивает главу с рассказами ${o.repeats} раза мимо кэша; каждый заход — два порядка A/B и B/A. ` +
      `«Два судьи» — ответы двух моделей на том же заходе: итог засчитывается, только если оба ответили одно и то же, иначе «равно».${o.run ? ` Прогон: ${o.run}.` : ""}`,
    "",
  );
  L.push(
    `| Судья | Согласие порядков A/B ↔ B/A (цель ≥ ${pct(ORDER_AGREE_TARGET)}) | σ очка главы | Вердикт менялся у глав | Итог не «равно» | глава · равно · рассказы | Выбор по месту: первый · второй · равно | Допуск «не хуже» на 40 главах | Цена на главу | Цена на книгу (${BOOK_CHAPTERS} глав) | Вызов, с | Без ответа |`,
    "| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |",
  );
  for (const l of lines) {
    const s = l.stats;
    L.push(
      `| ${l.key === o.current ? `**${l.key}** (сейчас)` : l.key} | ${s.orderAgree === null ? "—" : `${l.ok ? "🟢" : "🔴"} ${pct(s.orderAgree)} (${Math.round(s.orderAgree * s.judgings)} из ${s.judgings})`} | ${f2(s.sd)} | ${pct(s.flipShare)} | ${s.decisive === null ? "—" : pct(s.decisive)} | ` +
        `${s.wins} · ${s.ties} · ${s.losses} | ${s.position ? `${s.position.first} · ${s.position.second} · ${s.position.tie}` : "—"} | ±${pct(s.margin40)} | ${l.perChapterUsd === null ? "—" : usd(l.perChapterUsd)} | ${l.perBookUsd === null ? "—" : usd(l.perBookUsd)} | ${l.avgMs === null ? "—" : (l.avgMs / 1000).toFixed(1).replace(".", ",")} | ${s.failed} |`,
    );
  }
  L.push(
    "",
    "- **Согласие порядков** — доля заходов, где судья дал один ответ в порядках A/B и B/A (у пары — где итог засчитан). Не согласны — «равно».",
    "- **σ очка главы** — насколько оценка одной и той же главы гуляет между повторами (1 — глава, 0,5 — равно, 0 — рассказы); из неё допуск «не хуже» = 2σ/√n.",
    "- **Итог не «равно»** — чувствительность: судья, который почти всегда отвечает «равно», согласен сам с собой, но ничего не различает.",
    "- **Выбор по месту** — что судья выбрал в отдельных ответах (два на заход): вариант, стоявший первым (A), вторым (B), или «равно». Без перекоса первый и второй выбираются поровну; перекос — судья читает место, а не текст.",
    "- **Цена** — по токенам живых вызовов (lib/ai/config.ts PRICING): заход = два вызова (у пары — четыре). В продукте — один заход на главу.",
    "",
    "Маршрут `judge` этим прогоном не меняется: до решения судья — gpt-5.4-mini.",
    "",
  );
  if (o.samples?.length) L.push(`<details><summary>Главы замера</summary>\n\n${o.samples.map((s) => `${s.persona} · ${s.title}`).join("; ")}\n\n</details>`, "");
  return L.join("\n");
}
