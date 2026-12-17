// Л2b-2 (#1305): запуск набора «Языки двумя путями» (eval/lang-paths.ts) и его роутеры.
//
//   npx tsx eval/lang-paths-cli.ts                       # mock — бесплатно, проверка, что набор и отчёт работают
//   AI_MODE=gemini npx tsx eval/lang-paths-cli.ts --langs ko,kk --out eval-out/lang-paths.md --json eval-out/lang-paths.json
//
// В eval на PR (scripts/eval.ts, прогон «после») набор идёт сам и дописывает блок в комментарий. Роутеры — как у eval
// сборщика (eval/otk/cli.ts): сборка — Flash-Lite прода, запасная — Flash, попарный судья — другой провайдер
// (judge_pairwise: gpt-5.4 → gpt-5.4-mini; нет ключа OpenAI — Flash, и тогда запасную модель Flash не пробуем: судья
// не должен быть моделью сборки). У каждого роутера свой файл кэша рядом с EVAL_CACHE_FILE: повтор прогона бесплатен.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";
import { instrument } from "@/eval/quality";
import { deriveEvalSteps, EvalStore, evalFlash, evalFlashLite } from "@/eval/store";
import { DEFAULT_PROVIDERS, DEFAULT_ROUTES, type RouteEntry } from "@/lib/ai/config";
import { createRouter } from "@/lib/ai/router";
import { ASSEMBLE_LANGS, type AssembleLang } from "@/lib/book/assemble/lang-rules";
import { getAiMode } from "@/lib/env";
import { LANG_GATE_LOCAL, langGateFile, langGateReport, langPathsFile, langPathsLine, renderLangPaths, runLangPaths, type LangPathAi, type LangPathsReport, type RunLangPathsOptions } from "./lang-paths";

export interface LangPathRouters {
  ai: LangPathAi;
  real: boolean;
  mode: string;
}

/** Роутеры набора по окружению eval (AI_MODE, EVAL_ROUTES_FILE, EVAL_CACHE_FILE, ключи). */
export function makeLangPathRouters(env: Record<string, string | undefined> = process.env): LangPathRouters {
  const mode = getAiMode();
  const real = mode !== "mock";
  const routesFile = env.EVAL_ROUTES_FILE?.trim() || undefined;
  const cacheFile = env.EVAL_CACHE_FILE?.trim() || undefined;
  const sideCache = (name: string) => (cacheFile ? path.join(path.dirname(cacheFile), `${name}.json`) : undefined);
  const routes = deriveEvalSteps(routesFile && existsSync(routesFile) ? (JSON.parse(readFileSync(routesFile, "utf8")) as Record<string, RouteEntry[] | null>) : {});
  // темп: у набора свой; после 429 — пауза и один повтор, как у остального eval
  // Л4a: главы идут по четыре сразу (langPathsConcurrency), темп — 1 с между стартами живых вызовов на роутер (было 2 с при
  // прогоне по очереди): ≈ 250 вызовов набора — 4–5 минут вместо 13. Eval сборщика идёт с темпом 0,5 с и тремя потоками.
  const pace = real ? { minIntervalMs: Number(env.EVAL_LANG_PATHS_INTERVAL_MS ?? 1000), retryAfterMs: Number(env.EVAL_RETRY_WAIT_MS ?? 65_000) } : {};
  const lite = evalFlashLite(routes);
  const flash = evalFlash(routes);

  // основной: редактор, перевод и сборка — Flash-Lite прода (как весь eval)
  const mainStore = new EvalStore({ routesFile, cacheFile: sideCache("lang-paths"), model: env.EVAL_MODEL?.trim() || undefined, ...(lite ? { routes: { assemble: [lite] } } : {}) });
  const main = instrument(createRouter({ store: mainStore }), pace);

  // судья — другой провайдер; нет ключа OpenAI — Flash (тогда Flash главу не собирает)
  const openai = real && Boolean(env.OPENAI_API_KEY?.trim());
  const pairwiseRoute = (routes.judge_pairwise?.length ? routes.judge_pairwise : DEFAULT_ROUTES.judge_pairwise.providers).map((e) => ({ provider: e.provider, model: e.model }));
  const judgeStore = openai
    ? new EvalStore({ routesFile, cacheFile: sideCache("lang-paths-judge"), routes: { judge_pairwise: pairwiseRoute } })
    : new EvalStore({ routesFile, cacheFile: sideCache("lang-paths-judge-flash"), ...(flash ? { routes: { judge_pairwise: [flash] } } : {}) });
  if (openai) judgeStore.providers.openai = { ...DEFAULT_PROVIDERS.openai, daily_budget_usd: 3, monthly_budget_usd: 3, cooldown_minutes: 0 };
  const judgeRouter = createRouter(openai ? { store: judgeStore, mode: () => "openai" } : { store: judgeStore });
  const judge = instrument(judgeRouter, openai ? { minIntervalMs: 0, retryAfterMs: 20_000 } : pace);

  // запасная модель сборки — Flash; только когда судья не Flash
  const altOn = !real || openai;
  const altStore = new EvalStore({ routesFile, cacheFile: sideCache("lang-paths-flash"), ...(flash ? { routes: { assemble: [flash] } } : {}) });
  const alt = instrument(createRouter({ store: altStore }), pace);

  const models = {
    main: real ? (lite?.model ?? "flash-lite") : "mock",
    ...(altOn ? { alt: real ? (flash?.model ?? "flash") : "mock" } : {}),
    judge: real ? (openai ? pairwiseRoute[0]!.model : (flash?.model ?? "flash")) : "mock",
  };
  return { ai: { main: main.ai, ...(altOn ? { alt: alt.ai } : {}), judge: judge.ai, models }, real, mode };
}

/**
 * Л4a: сколько глав набора считаем сразу — EVAL_LANG_PATHS_CONCURRENCY (1–8), по умолчанию 4. 32 главы по очереди в
 * отведённые набору 12 минут не укладывались (17.12: 30 из 32); по четыре — укладываются с запасом. Темп живых вызовов
 * (EVAL_LANG_PATHS_INTERVAL_MS) держит роутер — он общий на все главы, параллельность лимит запросов не обходит.
 */
export function langPathsConcurrency(env: Record<string, string | undefined> = process.env): number {
  const n = Number(env.EVAL_LANG_PATHS_CONCURRENCY?.trim() || 4);
  return Number.isFinite(n) ? Math.min(8, Math.max(1, Math.floor(n))) : 4;
}

/** Набор целиком: прогон, блок отчёта, JSON стабильной схемы. Возвращает блок markdown и отчёт. */
export async function runLangPathsEval(o: Omit<RunLangPathsOptions, "mock"> & { routers?: LangPathRouters } = {}): Promise<{ block: string; report: LangPathsReport }> {
  const r = o.routers ?? makeLangPathRouters();
  // Л4e (#1323): истории двумя путями — в том же прогоне (EVAL_STORY_PATHS=0 — без них); Л6b: EVAL_STORY_PAIR=0 — без перевода с оригинала
  const report = await runLangPaths(r.ai, { stories: process.env.EVAL_STORY_PATHS?.trim() !== "0", storyPair: process.env.EVAL_STORY_PAIR?.trim() !== "0", ...o, concurrency: o.concurrency ?? langPathsConcurrency(), mock: !r.real, commit: o.commit ?? process.env.GITHUB_SHA ?? null, log: o.log ?? ((l) => console.log(l)) });
  return { block: renderLangPaths(report), report };
}

/** Записать JSON набора (и напечатать его в журнал группой: артефакты прогона агентам недоступны). */
export function saveLangPaths(file: string, report: LangPathsReport, echo = true): void {
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, `${JSON.stringify(report, null, 2)}\n`, "utf8");
  // тот же итог в формате карточки ворот Л2e (LangReport v1): рядом с отчётом и там, где её читает карточка локально
  const gate = `${JSON.stringify(langGateReport(report), null, 2)}\n`;
  writeFileSync(langGateFile(file.replace(/\.lang-paths\.json$/, ".json")), gate, "utf8");
  if (!report.mock) {
    mkdirSync(path.dirname(LANG_GATE_LOCAL), { recursive: true });
    writeFileSync(LANG_GATE_LOCAL, gate, "utf8");
  }
  if (echo) {
    console.log(langPathsLine(report));
    console.log(`::group::langs-two-ways.json\n=== LANG-GATE-BEGIN\n${JSON.stringify(langGateReport(report))}\n=== LANG-GATE-END\n::endgroup::`);
    // главы целиком в журнал не печатаем — только цифры: текст глав вымышленных персонажей остаётся в файле
    const slim = { ...report, chapters: report.chapters.map((c) => ({ ...c, native: { ...c.native, text: "" }, viaRu: { ...c.viaRu, text: "" }, alt: c.alt ? { ...c.alt, text: "" } : null })) };
    console.log(`::group::lang-paths.json\n=== LANG-PATHS-BEGIN\n${JSON.stringify(slim)}\n=== LANG-PATHS-END\n::endgroup::`);
  }
}

export { langPathsFile };

async function main() {
  const { values } = parseArgs({ options: { langs: { type: "string" }, personas: { type: "string" }, out: { type: "string" }, json: { type: "string" } } });
  const langs = values.langs?.split(",").map((s) => s.trim()).filter(Boolean) as AssembleLang[] | undefined;
  for (const l of langs ?? []) if (!(ASSEMBLE_LANGS as readonly string[]).includes(l)) throw new Error(`--langs: нет языка «${l}» (есть: ${ASSEMBLE_LANGS.join(", ")})`);
  const personas = values.personas?.split(",").map((s) => s.trim()).filter(Boolean);
  const routers = makeLangPathRouters();
  console.log(`Языки двумя путями: режим ИИ ${routers.mode}${routers.real ? ` · сборка ${routers.ai.models.main} · запасная ${routers.ai.models.alt ?? "—"} · судья ${routers.ai.models.judge}` : " (бесплатно, оценка не показательна)"}`);
  const { block, report } = await runLangPathsEval({ routers, ...(langs?.length ? { langs } : {}), ...(personas?.length ? { personas } : {}) });
  const out = values.out ?? path.join("eval-out", "lang-paths.md");
  const json = values.json ?? out.replace(/\.md$/, "") + ".json";
  mkdirSync(path.dirname(out), { recursive: true });
  writeFileSync(out, `${block}\n`, "utf8");
  saveLangPaths(json, report);
  console.log(block);
  console.log(`→ ${out}, ${json}`);
}

if (process.argv[1] && /lang-paths-cli\.ts$/.test(process.argv[1])) {
  main().catch((e: unknown) => {
    console.error(e instanceof Error ? e.message : e);
    process.exit(1);
  });
}
