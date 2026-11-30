// eval сборщика книги 2.0 (#425): «Связность 1–5», «Перечень имён», «Голос» по главам = разделам; база «до» и «после».
//   npm run eval:assembler                                   # mock: все персонажи, бесплатно (оценка не показательна)
//   npm run eval:assembler -- --personas saule,lyudmila --blocks roots,love
//   AI_MODE=gemini npm run eval:assembler -- --label "до" --out eval-out/assembler.md --json eval-out/assembler.json
// Вручную в Actions: eval → Run workflow → assembler ✓ (один прогон — база «до», числа — в PR и docs/v2/BOOK_ASSEMBLER.md §4).
// Тестовые личности (saule, lyudmila, nikolai, oksana) — ответы из таблиц, без ИИ-персонажа; остальные — симулятор, --questions.
// Ключи — только в .env.local / Secrets; в тестах — mock (eval/assembler.test.ts).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";
import { renderAssemblerReport, runAssembler, type AsmRun } from "@/eval/assembler";
import { DEFAULT_MAX_CALLS } from "@/eval/sim/budget";
import { listPersonas, loadPersona } from "@/eval/sim/persona";
import { REPORTS_DIR } from "@/eval/sim/report";
import { deriveEvalSteps, EvalStore, evalFlash } from "@/eval/store";
import { instrument } from "@/eval/quality";
import { createRouter } from "@/lib/ai/router";
import { getAiMode } from "@/lib/env";
import { LIFE_BLOCKS, type LifeBlock } from "@/lib/types";

/** Весь запуск в реальном режиме: 10 личностей × 60 (4 тестовые ≈ 50 вызовов, у остальных интервью почти всё из кэша eval). */
const TOTAL_MAX = 600;

function usage(msg?: string): never {
  if (msg) console.error(`Ошибка: ${msg}`);
  console.error(
    [
      "Использование: npm run eval:assembler -- [--personas a,b] [--questions N] [--blocks roots,love] [--max-calls N] [--total-max N]",
      "                                        [--label текст] [--out file.md] [--json file.json]",
      `Персонажи: ${listPersonas().join(", ")}`,
    ].join("\n"),
  );
  process.exit(2);
}

async function main() {
  const { values } = parseArgs({
    options: {
      personas: { type: "string" },
      questions: { type: "string", default: "4" },
      blocks: { type: "string" },
      "max-calls": { type: "string" },
      "total-max": { type: "string" },
      label: { type: "string", default: "до" },
      out: { type: "string" },
      json: { type: "string" },
      help: { type: "boolean", short: "h", default: false },
    },
    strict: true,
  });
  if (values.help) usage();
  for (const f of [".env.local", ".env"]) if (existsSync(f)) process.loadEnvFile(f);
  const mode = getAiMode();
  const real = mode !== "mock";

  const known = listPersonas();
  const personas = values.personas ? values.personas.split(",").map((s) => s.trim()).filter(Boolean) : known;
  for (const p of personas) if (!known.includes(p)) usage(`нет персонажа «${p}»`);
  const questions = Number(values.questions);
  if (!Number.isInteger(questions) || questions < 1) usage("--questions — целое ≥ 1");
  const blocks = values.blocks ? (values.blocks.split(",").map((s) => s.trim()) as LifeBlock[]) : undefined;
  for (const b of blocks ?? []) if (!(LIFE_BLOCKS as readonly string[]).includes(b)) usage(`нет блока «${b}»`);
  const maxCalls = values["max-calls"] ? Number(values["max-calls"]) : real ? DEFAULT_MAX_CALLS : undefined;
  if (maxCalls !== undefined && (!Number.isInteger(maxCalls) || maxCalls < 10 || maxCalls > DEFAULT_MAX_CALLS)) usage(`--max-calls — от 10 до ${DEFAULT_MAX_CALLS}`);
  const totalMax = Number(values["total-max"] ?? TOTAL_MAX);
  if (real && maxCalls! * personas.length > totalMax) usage(`${personas.length} × ${maxCalls} > --total-max ${totalMax}`);

  const store = new EvalStore({
    routesFile: process.env.EVAL_ROUTES_FILE?.trim() || undefined,
    cacheFile: process.env.EVAL_CACHE_FILE?.trim() || undefined,
    model: process.env.EVAL_MODEL?.trim() || undefined,
  });
  const pace = real ? { minIntervalMs: Number(process.env.EVAL_MIN_INTERVAL_MS ?? 6500), retryAfterMs: Number(process.env.EVAL_RETRY_WAIT_MS ?? 65_000) } : {};
  const inst = instrument(createRouter({ store }), pace);
  // Оценщик связности — другая модель (§3.5): все шаги eval идут на Flash-Lite, судья — на Flash прода. Кэш — свой файл рядом
  // (EvalStore пишет весь свой кэш целиком: два хранилища в одном файле затирали бы друг друга).
  const routesFile = process.env.EVAL_ROUTES_FILE?.trim() || undefined;
  const routes = routesFile && existsSync(routesFile) ? (JSON.parse(readFileSync(routesFile, "utf8")) as Parameters<typeof deriveEvalSteps>[0]) : {};
  const judgeModel = process.env.EVAL_JUDGE_MODEL?.trim() || evalFlash(deriveEvalSteps(routes))?.model;
  const cacheFile = process.env.EVAL_CACHE_FILE?.trim();
  const judgeStore = new EvalStore({ routesFile, cacheFile: cacheFile ? path.join(path.dirname(cacheFile), "judge-coherence.json") : undefined, model: judgeModel });
  const judgeInst = instrument(createRouter({ store: judgeStore }), pace);
  console.log(`Оценщик связности: ${real ? (judgeModel ?? "маршрут judge") : "mock"}`);
  console.log(`Режим ИИ: ${mode}${real ? `, до ${maxCalls} запросов на личность, ${personas.length} личностей` : " (бесплатно, оценка не показательна)"}`);
  if (store.cachedAtStart) console.log(`Кэш ответов: ${store.cachedAtStart} записей`);

  const runs: AsmRun[] = [];
  const startedAt = new Date().toISOString();
  for (const key of personas) {
    const persona = loadPersona(key);
    const t0 = performance.now();
    const r = await runAssembler({ persona, ai: inst.ai, judgeAi: judgeInst.ai, mode, questions, blocks, maxCalls });
    runs.push(r);
    console.log(
      `${key} (${r.source === "script" ? "таблица" : "симулятор"}): глав ${r.chapters.length}, связность ${r.coherence?.toFixed(2) ?? "—"}, ` +
        `перечень имён ${r.names.flagged}/${r.names.paragraphs}, голос ${r.voice ? `${Math.round(r.voice.share * 100)} %` : "—"}, ` +
        `факты ✅${r.facts.found} ⚠️${r.facts.distorted} ❌${r.facts.lost}, ИИ ${r.aiCalls}, ${((performance.now() - t0) / 1000).toFixed(0)} с`,
    );
    for (const e of r.errors) console.log(`  ⚠️ ${e.slice(0, 300)}`);
  }
  const models = { edit: inst.models("edit"), judge: judgeInst.models("judge") };
  const summary = { startedAt, mode, label: values.label, commit: process.env.GITHUB_SHA, models, runs };
  mkdirSync(REPORTS_DIR, { recursive: true });
  const out = values.out ?? path.join(REPORTS_DIR, `assembler-${startedAt.slice(0, 10)}.md`);
  const json = values.json ?? out.replace(/\.md$/, "") + ".json";
  for (const f of [out, json]) mkdirSync(path.dirname(f), { recursive: true });
  writeFileSync(out, renderAssemblerReport(summary), "utf8");
  writeFileSync(json, JSON.stringify({ ...summary, steps: inst.steps(), judgeSteps: judgeInst.steps() }, null, 2), "utf8");
  console.log(`→ ${out}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
