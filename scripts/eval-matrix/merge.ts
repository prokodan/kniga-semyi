// eval сборщика по матрице (z6/eval-speed): каждая личность — своя задача CI (`eval-assembler.ts --personas <одна> --json`),
// здесь — один отчёт из их JSON той же функцией, что и в последовательном прогоне. Логику оценки не трогаем: склеиваем
// только то, что скрипт сам писал бы одним процессом (runs по порядку личностей, модели — объединение по первому
// появлению, цена главы — сумма вызовов и токенов).
//   npx tsx scripts/eval-matrix/merge.ts --parts eval-out/parts --personas saule,lyudmila --after \
//     --compare eval/baseline/assembler-before.md --compare-after eval/baseline/assembler-after.md --print saule:roots \
//     --out eval-out/assembler.md --json eval-out/assembler.json
// ОТК #599: части с результатами по схеме lib/otk/result.ts (прогон с --mode) собирает buildQualityReport — см. main().
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";
import type { AsmSummary } from "@/eval/assembler";
import { renderAssemblerReport } from "@/eval/assembler";
import { gates, kkGates, parseAfterBaseline, parseBaseline, renderCompareReport, type AsmRunCompared, type ChapterCost, type StepCost } from "@/eval/assembler-after";
import { langGates } from "@/eval/assembler-translate";
import { mergeOtkParts } from "@/eval/otk/cli";
import type { StepStat } from "@/eval/quality";
import { LIFE_BLOCKS, type LifeBlock } from "@/lib/types";

/** То, что `eval-assembler.ts --json` пишет для одной личности. */
export interface Part extends AsmSummary {
  steps?: Record<string, StepStat>;
  judgeSteps?: Record<string, StepStat>;
  costs?: ChapterCost[];
  /** #494: цена перевода главы и обратного перевода */
  langCost?: LangCost;
}

type LangCost = { translate: StepCost; back: StepCost; chapters: number };

const union = (lists: (string[] | undefined)[]) => [...new Set(lists.flatMap((l) => l ?? []))];

function sumCost(xs: StepCost[]): StepCost {
  return {
    model: union(xs.map((x) => (x.model ? x.model.split(", ") : []))).join(", "),
    calls: xs.reduce((n, x) => n + x.calls, 0),
    cached: xs.reduce((n, x) => n + x.cached, 0),
    inputTokens: xs.reduce((n, x) => n + x.inputTokens, 0),
    outputTokens: xs.reduce((n, x) => n + x.outputTokens, 0),
    usd: xs.reduce((n, x) => n + x.usd, 0),
    usdNext: xs.reduce((n, x) => n + x.usdNext, 0),
  };
}

function sumSteps(xs: (Record<string, StepStat> | undefined)[]): Record<string, StepStat> {
  const out: Record<string, StepStat> = {};
  for (const x of xs)
    for (const [step, s] of Object.entries(x ?? {})) {
      const o = (out[step] ??= { calls: 0, cached: 0, totalMs: 0, models: [] });
      o.calls += s.calls;
      o.cached += s.cached;
      o.totalMs += s.totalMs;
      o.models = union([o.models, s.models]);
    }
  return out;
}

/** Части по личностям → одна сводка, как у последовательного прогона. Порядок — как в `order`. */
export function mergeParts(
  parts: Part[],
  order: string[],
): { summary: AsmSummary & { runs: AsmRunCompared[] }; costs: ChapterCost[]; langCost?: LangCost; steps: Record<string, StepStat>; judgeSteps: Record<string, StepStat> } {
  const rank = (p: Part) => {
    const i = order.indexOf(p.runs[0]?.persona ?? "");
    return i < 0 ? order.length : i;
  };
  const sorted = [...parts].sort((a, b) => rank(a) - rank(b));
  const first = sorted[0];
  if (!first) throw new Error("нет ни одной части");
  const labels = union(sorted.map((p) => p.models?.assemble?.map((a) => a.label)));
  const models: AsmSummary["models"] = {
    edit: union(sorted.map((p) => p.models?.edit)),
    judge: union(sorted.map((p) => p.models?.judge)),
    ...(labels.length ? { assemble: labels.map((label) => ({ label, models: union(sorted.map((p) => p.models?.assemble?.find((a) => a.label === label)?.models)) })) } : {}),
  };
  const costLabels = union(sorted.map((p) => p.costs?.map((c) => c.label)));
  const costs: ChapterCost[] = costLabels.map((label) => {
    const xs = sorted.flatMap((p) => p.costs?.filter((c) => c.label === label) ?? []);
    const judges = xs.map((c) => c.judge).filter((j): j is StepCost => j !== null);
    const judge = judges.length ? sumCost(judges) : null;
    return { label, chapters: xs.reduce((n, c) => n + c.chapters, 0), assemble: sumCost(xs.map((c) => c.assemble)), judge: judge && judge.calls ? judge : null };
  });
  const startedAt = sorted.map((p) => p.startedAt).sort()[0]!;
  const lang = sorted.flatMap((p) => (p.langCost ? [p.langCost] : []));
  const langCost: LangCost | undefined = lang.length
    ? { translate: sumCost(lang.map((l) => l.translate)), back: sumCost(lang.map((l) => l.back)), chapters: lang.reduce((n, l) => n + l.chapters, 0) }
    : undefined;
  return {
    summary: { startedAt, mode: first.mode, label: first.label, commit: first.commit, models, runs: sorted.flatMap((p) => p.runs) as AsmRunCompared[] },
    costs,
    ...(langCost ? { langCost } : {}),
    steps: sumSteps(sorted.map((p) => p.steps)),
    judgeSteps: sumSteps(sorted.map((p) => p.judgeSteps)),
  };
}

function render(summary: AsmSummary & { runs: AsmRunCompared[] }, after: boolean, o: Parameters<typeof renderCompareReport>[1]): string {
  return after ? renderCompareReport(summary, o) : renderAssemblerReport(summary);
}

function main() {
  const { values } = parseArgs({
    options: {
      parts: { type: "string" },
      personas: { type: "string" },
      after: { type: "boolean", default: false },
      compare: { type: "string" },
      "compare-after": { type: "string" },
      print: { type: "string", default: "saule:roots" },
      out: { type: "string" },
      json: { type: "string" },
    },
    strict: true,
  });
  if (!values.parts || !values.out || !values.json) throw new Error("нужны --parts, --out, --json");
  const order = (values.personas ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  // ОТК #599: задачи матрицы с --mode пишут результаты книг по схеме lib/otk/result.ts — отчёт по ним собирает одна
  // функция buildQualityReport (eval/otk/report.ts). Частей ОТК нет (прогон без --mode) — прежний отчёт ниже.
  const otk = mergeOtkParts({ parts: values.parts, out: values.out, json: values.json, order });
  if (otk !== null) process.exit(otk);
  const files = existsSync(values.parts) ? readdirSync(values.parts).filter((f) => f.endsWith(".json")) : [];
  const parts = files.map((f) => JSON.parse(readFileSync(path.join(values.parts!, f), "utf8")) as Part).filter((p) => p.runs?.length);
  const got = new Set(parts.flatMap((p) => p.runs.map((r) => r.persona)));
  const missing = order.filter((p) => !got.has(p));
  if (!parts.length) {
    mkdirSync(path.dirname(values.out), { recursive: true });
    writeFileSync(values.out, `## 🔴 eval сборщика: нет ни одной личности (${order.join(", ") || "—"}) — см. задачи матрицы\n`, "utf8");
    console.error("нет ни одной части");
    process.exit(1);
  }
  const { summary, costs, langCost, steps, judgeSteps } = mergeParts(parts, order);
  const baseline = values.compare ? parseBaseline(readFileSync(values.compare, "utf8")) : undefined;
  const afterBaseline = values["compare-after"] ? parseAfterBaseline(readFileSync(values["compare-after"], "utf8")) : undefined;
  const print = values.print
    .split(",")
    .map((x) => x.trim().split(":"))
    .filter((x) => x.length === 2 && (LIFE_BLOCKS as readonly string[]).includes(x[1]!))
    .map(([persona, block]) => ({ persona: persona!, block: block as LifeBlock }));
  const warn = missing.length ? `> 🔴 **Нет личностей: ${missing.join(", ")}** — их задачи матрицы упали или отменены; числа и ворота ниже — без них.\n\n` : "";
  for (const f of [values.out, values.json]) mkdirSync(path.dirname(f), { recursive: true });
  writeFileSync(values.out, warn + render(summary, values.after, { baseline, afterBaseline, costs, print, ...(langCost ? { langCost } : {}) }), "utf8");
  if (values.after) {
    for (const g of gates(summary.runs)) console.log(`${g.ok ? "🟢" : "🔴"} ${g.name}: ${g.detail}`);
    for (const g of kkGates(summary.runs)) console.log(`${g.ok ? "🟢" : "🔴"} ${g.name}: ${g.detail}`);
    for (const g of langGates((summary.runs as AsmRunCompared[]).map((r) => ({ persona: r.persona, name: r.name, ...(r.after?.translate ? { translate: r.after.translate } : {}) }))))
      console.log(`${g.ok ? "🟢" : "🔴"} ${g.name}: ${g.detail}`);
  }
  writeFileSync(values.json, JSON.stringify({ ...summary, steps, judgeSteps, costs, ...(langCost ? { langCost } : {}), ...(missing.length ? { missing } : {}) }, null, 2), "utf8");
  console.log(`личностей ${got.size}${missing.length ? `, нет: ${missing.join(", ")}` : ""} → ${values.out}`);
  if (missing.length) process.exit(1);
}

if (process.argv[1] && /merge\.ts$/.test(process.argv[1])) main();
