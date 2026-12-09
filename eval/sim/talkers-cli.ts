// #677, раздел E: прогон «рассказчик-говорун» — метрики и ворота эпика «один ответ — несколько историй» (eval/sim/talkers.ts).
//   npx tsx eval/sim/talkers-cli.ts --set talkers                       # mock: бесплатно (числа не показательны)
//   AI_MODE=gemini npx tsx eval/sim/talkers-cli.ts --set talkers --label "до (main)" \
//     --out eval-out/talkers.md --comment eval-out/talkers-comment.md --json eval-out/talkers.json
//   … --compare <итог.json>                                               # колонка «до» из прошлого прогона (итог main)
// #926 (чат 2C-7): интервью только v2+ — режима «без флага» нет, один прогон; «до» — только из --compare.
// Actions → eval → Run workflow → talkers ✓. Только вымышленный персонаж (eval/personas/kim-talker.md).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";
import { instrument } from "@/eval/quality";
import { EvalStore } from "@/eval/store";
import { createRouter } from "@/lib/ai/router";
import { getAiMode } from "@/lib/env";
import { listPersonas, loadPersona } from "./persona";
import { REPORTS_DIR } from "./report";
import { TALKER_SETS, TALKERS_MAX_CALLS, baselineQuestionsOf, parseTalkerSummary, renderTalkersComment, renderTalkersReport, runTalker, summarizeTalkers, talkerLine, type TalkerRun } from "./talkers";

async function main() {
  const { values } = parseArgs({
    options: {
      set: { type: "string" },
      personas: { type: "string" },
      "max-calls": { type: "string" },
      label: { type: "string", default: "прогон" },
      out: { type: "string" },
      comment: { type: "string" },
      json: { type: "string" },
      compare: { type: "string" },
      // #926: устарело — принимается ради старых вызовов (workflow eval: «--multi-topic both»), ничего не меняет:
      // интервью только v2+ (multi_topic, touch_name_guard, record_loop — у всех), прогон один
      "multi-topic": { type: "string", default: "on" },
      // код выхода 1, если не пройдены ворота (🔴); «нет данных» воротами не считается
      strict: { type: "boolean", default: false },
    },
    strict: true,
  });
  for (const f of [".env.local", ".env"]) if (existsSync(f)) process.loadEnvFile(f);
  const mode = getAiMode();
  const real = mode !== "mock";

  const known = listPersonas();
  const set = values.set ?? "talkers";
  if (!TALKER_SETS[set]) throw new Error(`нет набора «${set}» (есть: ${Object.keys(TALKER_SETS).join(", ")})`);
  const keys = values.personas ? values.personas.split(",").map((s) => s.trim()).filter(Boolean) : [...TALKER_SETS[set]];
  for (const k of keys) if (!known.includes(k)) throw new Error(`нет персонажа «${k}»`);
  const maxCalls = values["max-calls"] ? Number(values["max-calls"]) : real ? TALKERS_MAX_CALLS : undefined;
  if (maxCalls !== undefined && (!Number.isInteger(maxCalls) || maxCalls < 10)) throw new Error("--max-calls: целое число ≥ 10");

  const compare = values.compare;
  const before = compare && existsSync(compare) ? parseTalkerSummary(JSON.parse(readFileSync(compare, "utf8"))) : null;
  if (values.compare && !before) console.warn(`--compare ${values.compare}: файл не найден или не итог talkers — колонки «до» не будет`);

  const store = new EvalStore({
    routesFile: process.env.EVAL_ROUTES_FILE?.trim() || undefined,
    cacheFile: process.env.EVAL_CACHE_FILE?.trim() || undefined,
    model: process.env.EVAL_MODEL?.trim() || undefined,
  });
  const pace = real ? { minIntervalMs: Number(process.env.EVAL_MIN_INTERVAL_MS ?? 6500), retryAfterMs: Number(process.env.EVAL_RETRY_WAIT_MS ?? 65_000) } : {};
  const inst = instrument(createRouter({ store }), pace);
  if (values["multi-topic"] !== "on") console.log(`--multi-topic ${values["multi-topic"]}: устарело (#926) — один прогон v2+, «до» — из --compare`);
  const multiTopic = true;
  console.log(`Режим ИИ: ${mode}${maxCalls ? `, лимит ${maxCalls} запросов на персонажа и прогон` : ""}; персонажи: ${keys.join(", ")}; интервью v2+`);
  if (store.cachedAtStart) console.log(`Кэш ответов: ${store.cachedAtStart} записей`);

  const log = (key: string, run: TalkerRun) => {
    console.log(`${key} [multi_topic ${run.multiTopic ? "вкл" : "выкл"}]: вопросов ${run.asks.length}, уточнений ${run.asks.reduce((n, a) => n + a.followups.length, 0)}, ИИ ${run.sim.aiCalls.used} — ${talkerLine(run.metrics)}${run.factRejected !== undefined ? `, проверка фактов отклонила ${run.factRejected}` : ""}${run.sim.stoppedBy ? ` (остановлен: ${run.sim.stopDetail ?? run.sim.stoppedBy})` : ""}`);
    for (const m of run.metrics) console.log(`  ${m.status === "ok" ? "✅" : m.status === "fail" ? "🔴" : m.status === "na" ? "⚪" : "ℹ️"} ${m.name}: ${m.value} (ворота: ${m.gate})`);
  };
  const was = before;
  const runs: TalkerRun[] = [];
  for (const key of keys) {
    const run = await runTalker({ persona: loadPersona(key), ai: inst.ai, maxCalls, mode, multiTopic, nameGuard: true, recordLoop: true, baselineQuestions: baselineQuestionsOf(was, key) });
    runs.push(run);
    log(key, run);
  }

  const commit = process.env.GITHUB_SHA;
  const link = process.env.GITHUB_RUN_ID && process.env.GITHUB_REPOSITORY ? `${process.env.GITHUB_SERVER_URL ?? "https://github.com"}/${process.env.GITHUB_REPOSITORY}/actions/runs/${process.env.GITHUB_RUN_ID}` : undefined;
  const opts = { label: values.label!, mode, ...(commit ? { commit } : {}), before: was, ...(link ? { link } : {}) };
  const summary = { ...summarizeTalkers(runs, opts), multiTopic, models: { edit: inst.models("edit"), persona_reply: inst.models("persona_reply"), completeness: inst.models("completeness"), next_question: inst.models("next_question") } };
  const out = values.out ?? path.join(REPORTS_DIR, `talkers-${summary.startedAt.slice(0, 10)}.md`);
  const json = values.json ?? out.replace(/\.md$/, "") + ".json";
  const comment = values.comment ?? out.replace(/\.md$/, "") + "-comment.md";
  for (const f of [out, json, comment]) mkdirSync(path.dirname(f), { recursive: true });
  writeFileSync(out, renderTalkersReport(runs, opts), "utf8");
  writeFileSync(comment, renderTalkersComment(runs, opts), "utf8");
  writeFileSync(json, JSON.stringify(summary, null, 2) + "\n", "utf8");
  console.log(`→ ${out}\n→ ${comment}\n→ ${json}`);
  if (values.strict && runs.some((r) => r.metrics.some((m) => m.status === "fail"))) process.exit(1);
}

main().catch((e: unknown) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
