// eval порога и объёма сказок (#466, docs/v2/TALES.md §4.3): сказка по 3 / 5 / 8 главам на тестовых личностях.
//   npx tsx scripts/eval-tales.ts                                   # mock: бесплатно (числа не показательны)
//   AI_MODE=gemini npx tsx scripts/eval-tales.ts --label "до" --out eval-out/tales.md --json eval-out/tales.json
// Вручную в Actions: eval → Run workflow → tales ✓ (personas — тестовые личности: saule, lyudmila, nikolai, oksana).
// Истории — ответы из таблиц + edit как в конвейере (кэш eval общий с eval сборщика); вызовов tale — по одному на объём.
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";
import { instrument } from "@/eval/quality";
import { listPersonas, loadPersona } from "@/eval/sim/persona";
import { REPORTS_DIR } from "@/eval/sim/report";
import { EvalStore } from "@/eval/store";
import { renderTaleReport, runTaleVolumes, TALE_VOLUMES, type TaleEvalSummary } from "@/eval/tales";
import { createRouter } from "@/lib/ai/router";
import { getAiMode } from "@/lib/env";

async function main() {
  const { values } = parseArgs({
    options: {
      personas: { type: "string" },
      volumes: { type: "string" },
      label: { type: "string", default: "до" },
      out: { type: "string" },
      json: { type: "string" },
    },
    strict: true,
  });
  for (const f of [".env.local", ".env"]) if (existsSync(f)) process.loadEnvFile(f);
  const mode = getAiMode();
  const real = mode !== "mock";
  const scripted = listPersonas().filter((k) => loadPersona(k).script.length > 0);
  const personas = values.personas ? values.personas.split(",").map((s) => s.trim()).filter(Boolean) : scripted;
  for (const p of personas) if (!scripted.includes(p)) throw new Error(`«${p}» — нет ответов из таблиц (тестовые личности: ${scripted.join(", ")})`);
  const volumes = values.volumes ? values.volumes.split(",").map(Number) : [...TALE_VOLUMES];

  const store = new EvalStore({
    routesFile: process.env.EVAL_ROUTES_FILE?.trim() || undefined,
    cacheFile: process.env.EVAL_CACHE_FILE?.trim() || undefined,
    model: process.env.EVAL_MODEL?.trim() || undefined,
  });
  const pace = real ? { minIntervalMs: Number(process.env.EVAL_MIN_INTERVAL_MS ?? 6500), retryAfterMs: Number(process.env.EVAL_RETRY_WAIT_MS ?? 65_000) } : {};
  const inst = instrument(createRouter({ store }), pace);
  console.log(`Режим ИИ: ${mode}; личности: ${personas.join(", ")}; объёмы: ${volumes.join(" / ")}`);

  const summary: TaleEvalSummary = { startedAt: new Date().toISOString(), mode, label: values.label!, commit: process.env.GITHUB_SHA, models: [], personas: [] };
  for (const key of personas) {
    const persona = loadPersona(key);
    const r = await runTaleVolumes({ persona, ai: inst.ai, volumes });
    summary.personas.push({ key, ...r });
    for (const run of r.runs) {
      console.log(`${key} × ${run.chapters}: ${run.error ? `⚠️ ${run.error}` : `${run.pages.length} стр., флажков ${run.issues.length}, повторы ${run.repeats}, покрытие ${Math.round(run.coverage * 100)} %`}`);
    }
    if (!r.runs.length) console.log(`${key}: готовых глав ${r.available} — мало для ${Math.min(...volumes)}`);
  }
  summary.models = inst.models("tale");
  mkdirSync(REPORTS_DIR, { recursive: true });
  const out = values.out ?? path.join(REPORTS_DIR, `tales-${summary.startedAt.slice(0, 10)}.md`);
  const json = values.json ?? out.replace(/\.md$/, "") + ".json";
  for (const f of [out, json]) mkdirSync(path.dirname(f), { recursive: true });
  writeFileSync(out, renderTaleReport(summary), "utf8");
  writeFileSync(json, JSON.stringify({ ...summary, steps: inst.steps() }, null, 2), "utf8");
  console.log(`→ ${out}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
