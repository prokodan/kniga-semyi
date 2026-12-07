// #677, раздел E: прогон «рассказчик-говорун» — метрики и ворота эпика «один ответ — несколько историй» (eval/sim/talkers.ts).
//   npx tsx eval/sim/talkers-cli.ts --set talkers                       # mock: бесплатно (числа не показательны)
//   AI_MODE=gemini npx tsx eval/sim/talkers-cli.ts --set talkers --label "до (main)" \
//     --out eval-out/talkers.md --comment eval-out/talkers-comment.md --json eval-out/talkers.json
//   … --multi-topic both                                                  # «до» (без флага) и «после» одним запуском
//   … --compare <итог.json>                                               # колонка «до» из прошлого прогона
// Actions → eval → Run workflow → talkers ✓. Только вымышленный персонаж (eval/personas/kim-talker.md).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";
import { instrument } from "@/eval/quality";
import { EvalStore } from "@/eval/store";
import { createRouter } from "@/lib/ai/router";
import { getAiMode, getVercelEnv } from "@/lib/env";
import { envFlags, isOn } from "@/lib/flags/core";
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
      // флаг multi_topic у интервью: on (по умолчанию) | off (код «как до эпика») | both — оба прогона подряд: «до» без
      // флага и «после» с флагом на том же персонаже и кэше, колонка «до» — из этого же запуска
      "multi-topic": { type: "string", default: "on" },
      // #851: флаг touch_name_guard у прогона с multi_topic: on | off | env (по умолчанию — как решает окружение для флагов:
      // FLAGS_ON, а без него вне Production — все включены, то есть в CI и локально — включён)
      "name-guard": { type: "string", default: "env" },
      // #893: флаг record_loop у прогона с multi_topic (проверка фактов формулировки, углубление без повтора): on | off | env
      // (по умолчанию — как решает окружение для флагов, как у --name-guard)
      "record-loop": { type: "string", default: "env" },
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
  const flag = values["multi-topic"];
  if (flag !== "on" && flag !== "off" && flag !== "both") throw new Error("--multi-topic: on | off | both");
  const multiTopic = flag !== "off";
  const ng = values["name-guard"];
  if (ng !== "on" && ng !== "off" && ng !== "env") throw new Error("--name-guard: on | off | env");
  const nameGuard = ng === "env" ? isOn("touch_name_guard", envFlags(getVercelEnv(), process.env.FLAGS_ON)) : ng === "on";
  const rl = values["record-loop"];
  if (rl !== "on" && rl !== "off" && rl !== "env") throw new Error("--record-loop: on | off | env");
  const recordLoop = rl === "env" ? isOn("record_loop", envFlags(getVercelEnv(), process.env.FLAGS_ON)) : rl === "on";
  if (multiTopic) console.log(`record_loop: ${recordLoop ? "включён" : "выключен"}${rl === "env" ? " (по окружению)" : ""}`);
  if (multiTopic) console.log(`touch_name_guard: ${nameGuard ? "включён" : "выключен"}${ng === "env" ? " (по окружению)" : ""}`);
  console.log(`Режим ИИ: ${mode}${maxCalls ? `, лимит ${maxCalls} запросов на персонажа и прогон` : ""}; персонажи: ${keys.join(", ")}; multi_topic: ${flag === "both" ? "без флага → с флагом" : multiTopic ? "включён" : "выключен"}`);
  if (store.cachedAtStart) console.log(`Кэш ответов: ${store.cachedAtStart} записей`);

  const log = (key: string, run: TalkerRun) => {
    console.log(`${key} [multi_topic ${run.multiTopic ? "вкл" : "выкл"}]: вопросов ${run.asks.length}, уточнений ${run.asks.reduce((n, a) => n + a.followups.length, 0)}, ИИ ${run.sim.aiCalls.used} — ${talkerLine(run.metrics)}${run.factRejected !== undefined ? `, проверка фактов отклонила ${run.factRejected}` : ""}${run.sim.stoppedBy ? ` (остановлен: ${run.sim.stopDetail ?? run.sim.stoppedBy})` : ""}`);
    for (const m of run.metrics) console.log(`  ${m.status === "ok" ? "✅" : m.status === "fail" ? "🔴" : m.status === "na" ? "⚪" : "ℹ️"} ${m.name}: ${m.value} (ворота: ${m.gate})`);
  };
  // both: сначала «до» — тот же код без флага; его итог — колонка «до» и число вопросов для ворот «меньше, чем на main»
  const offRuns: TalkerRun[] = [];
  let was = before;
  if (flag === "both") {
    for (const key of keys) {
      const run = await runTalker({ persona: loadPersona(key), ai: inst.ai, maxCalls, mode, multiTopic: false });
      offRuns.push(run);
      log(key, run);
    }
    was = summarizeTalkers(offRuns, { label: "до: без multi_topic", mode, ...(process.env.GITHUB_SHA ? { commit: process.env.GITHUB_SHA } : {}) });
  }
  const runs: TalkerRun[] = [];
  for (const key of keys) {
    const run = await runTalker({ persona: loadPersona(key), ai: inst.ai, maxCalls, mode, multiTopic, nameGuard, recordLoop, baselineQuestions: baselineQuestionsOf(was, key) });
    runs.push(run);
    log(key, run);
  }

  const commit = process.env.GITHUB_SHA;
  const link = process.env.GITHUB_RUN_ID && process.env.GITHUB_REPOSITORY ? `${process.env.GITHUB_SERVER_URL ?? "https://github.com"}/${process.env.GITHUB_REPOSITORY}/actions/runs/${process.env.GITHUB_RUN_ID}` : undefined;
  const opts = { label: values.label!, mode, ...(commit ? { commit } : {}), before: was, ...(link ? { link } : {}) };
  const summary = { ...summarizeTalkers(runs, opts), multiTopic, ...(offRuns.length ? { before: was } : {}), models: { edit: inst.models("edit"), persona_reply: inst.models("persona_reply"), completeness: inst.models("completeness"), next_question: inst.models("next_question") } };
  const out = values.out ?? path.join(REPORTS_DIR, `talkers-${summary.startedAt.slice(0, 10)}.md`);
  const json = values.json ?? out.replace(/\.md$/, "") + ".json";
  const comment = values.comment ?? out.replace(/\.md$/, "") + "-comment.md";
  for (const f of [out, json, comment]) mkdirSync(path.dirname(f), { recursive: true });
  // both: полный отчёт «до» (без флага) — следом, чтобы оба диалога были рядом
  const full = renderTalkersReport(runs, opts) + (offRuns.length ? `\n\n---\n\n${renderTalkersReport(offRuns, { label: was!.label, mode, ...(commit ? { commit } : {}) })}` : "");
  writeFileSync(out, full, "utf8");
  writeFileSync(comment, renderTalkersComment(runs, opts), "utf8");
  writeFileSync(json, JSON.stringify(summary, null, 2) + "\n", "utf8");
  console.log(`→ ${out}\n→ ${comment}\n→ ${json}`);
  if (values.strict && runs.some((r) => r.metrics.some((m) => m.status === "fail"))) process.exit(1);
}

main().catch((e: unknown) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
