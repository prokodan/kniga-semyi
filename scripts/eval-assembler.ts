// eval сборщика книги 2.0 (#425): «Связность 1–5», «Перечень имён», «Голос» по главам = разделам; база «до» и «после».
//   npm run eval:assembler                                   # mock: все персонажи, бесплатно (оценка не показательна)
//   npm run eval:assembler -- --personas saule,lyudmila --blocks roots,love
//   AI_MODE=gemini npm run eval:assembler -- --label "до" --out eval-out/assembler.md --json eval-out/assembler.json
// Вручную в Actions: eval → Run workflow → assembler ✓ (один прогон — база «до», числа — в PR и docs/v2/BOOK_ASSEMBLER.md §4).
// #447 «после»: --after — тем же прогоном «без флага» и «с флагом» (edit v2 → assemble → проверки → тот же оценщик), ворота §4;
//   --compare eval/baseline/assembler-before.md — колонка «база #453»; --print saule:roots — текст главы в отчёт (читать вслух).
//   npm run eval:assembler -- --after --compare eval/baseline/assembler-before.md --personas saule --blocks roots
// #498: --assemble flash,flash-lite — модели сборки: первая — основная (её числа идут в ворота), остальные — для сравнения на тех
//   же историях и том же оценщике; оценщик — gpt-5.4-mini (OPENAI_API_KEY; нет ключа или EVAL_JUDGE=flash — Flash, как в #447);
//   --compare-after eval/baseline/assembler-after.md — колонка «Flash-Lite #483»; в отчёте — доля отклонённых и цена главы.
//   npm run eval:assembler -- --after --assemble flash,flash-lite --compare eval/baseline/assembler-before.md --compare-after eval/baseline/assembler-after.md
// ОТК #599 (docs/v2/QUALITY_OTK.md §8) — режимы: --mode quick | full | rescore | ab | calibrate (eval/otk/cli.ts).
//   npm run eval:assembler -- --mode quick                      # набор «Полная книга», всё из кэша, цель ≤ 10 мин
//   npm run eval:assembler -- --mode full                       # все наборы: ворота + отчёты «Языки» и «Трудные»
//   npm run eval:assembler -- --mode full --translate all       # #600: перевод глав у всех книг с двумя языками (цифра для слайда)
//   npm run eval:assembler -- --mode rescore --from eval-out/otk/full.json   # ворота по артефакту, без ИИ
//   npm run eval:assembler -- --mode ab --a main.json --b branch.json        # две ветки или два промпта попарно
//   npm run eval:assembler -- --mode ab --judges gpt-5.4-mini,gpt-5.4,gpt-5.4-mini+gpt-5.4   # #609: какой судья сильнее
//   npm run eval:assembler -- --mode calibrate                  # шум судьи: 6 глав × 3, раз в неделю
//   --personas saule,@langs — ключи и наборы (@full-book, @langs, @hard, @all); --result-dir — JSON по личности
//   (lib/otk/result.ts; матрица: по личности на процесс с --no-report, потом --mode rescore --from <папка>).
//   Из Actions режим задаёт поле mode (scripts/eval-matrix/run.sh шлёт --mode); запасные пути — OTK_MODE и подпись
//   «otk:<режим> …» (--label). Без режима — прежний отчёт «до / после» ниже.
// #527 → ОТК: --judge-noise больше НЕ меряет шум в каждом прогоне: флаг принимается (его шлёт workflow) и пропускается,
//   шум берётся из калибровки eval/otk/calibration.json (--mode calibrate).
// Тестовые личности (saule, lyudmila, nikolai, oksana) — ответы из таблиц, без ИИ-персонажа; остальные — симулятор, --questions.
// Ключи — только в .env.local / Secrets; в тестах — mock (eval/assembler.test.ts).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";
import { renderAssemblerReport, runAssembler, type AsmRun } from "@/eval/assembler";
import { gateNoise, gates, judgedChapters, kkGates, parseAfterBaseline, parseBaseline, renderCompareReport, runAssemblerCompared, type AsmRunCompared, type AssembleVariant, type ChapterCost, type StepCost } from "@/eval/assembler-after";
import { langGates } from "@/eval/assembler-translate";
import { isOtkMode, loadCalibration, runOtkMode } from "@/eval/otk/cli";
import { DEFAULT_MAX_CALLS } from "@/eval/sim/budget";
import { listPersonas, loadPersona } from "@/eval/sim/persona";
import { REPORTS_DIR } from "@/eval/sim/report";
import { deriveEvalSteps, EvalStore, evalFlash, evalFlashLite, evalOpenai } from "@/eval/store";
import { instrument } from "@/eval/quality";
import { DEFAULT_PROVIDERS, DEFAULT_ROUTES, priceOf, type RouteEntry } from "@/lib/ai/config";
import { createRouter } from "@/lib/ai/router";
import type { AiStep } from "@/lib/ai/types";
import { getAiMode } from "@/lib/env";
import { LIFE_BLOCKS, type LifeBlock } from "@/lib/types";

/** Весь запуск в реальном режиме: 10 личностей × 60 (4 тестовые ≈ 50 вызовов, у остальных интервью почти всё из кэша eval). */
const TOTAL_MAX = 600;
/** #447 --after: на личность — истории v1 (кэш базы) + истории v2 + сборка с повтором (≤ 16) + оценщик отдельно. */
const AFTER_MAX_CALLS = 150;
const AFTER_TOTAL_MAX = 1500;

/** #498: модели сборки для --assemble: ключ → подпись в отчёте и модель из маршрутов прода. */
const ASSEMBLE_MODELS: Record<string, { label: string; pick: (routes: Record<string, RouteEntry[] | null>) => RouteEntry | undefined }> = {
  flash: { label: "Flash", pick: evalFlash },
  "flash-lite": { label: "Flash-Lite", pick: evalFlashLite },
};

/** Расход шага по строкам хранилища прогона: живые вызовы с токенами, цена — по PRICING (сегодня и после плановой смены). */
function stepCost(store: EvalStore, step: AiStep, now: Date): StepCost {
  const rows = store.usage.filter((r) => r.step === step);
  const live = rows.filter((r) => r.status === "ok");
  const next = new Date("2027-01-02T00:00:00Z");
  const price = (at: Date) =>
    live.reduce((n, r) => {
      const p = priceOf(r.model, at);
      return n + ((r.input_tokens ?? 0) / 1e6) * (p.inPerM ?? 0) + ((r.output_tokens ?? 0) / 1e6) * (p.outPerM ?? 0);
    }, 0);
  return {
    model: [...new Set(live.map((r) => r.model))].join(", "),
    calls: live.length,
    cached: rows.filter((r) => r.status === "cache_hit").length,
    inputTokens: live.reduce((n, r) => n + (r.input_tokens ?? 0), 0),
    outputTokens: live.reduce((n, r) => n + (r.output_tokens ?? 0), 0),
    usd: price(now),
    usdNext: price(next),
  };
}

function usage(msg?: string): never {
  if (msg) console.error(`Ошибка: ${msg}`);
  console.error(
    [
      "Использование: npm run eval:assembler -- [--personas a,b] [--questions N] [--blocks roots,love] [--max-calls N] [--total-max N]",
      "                                        [--label текст] [--out file.md] [--json file.json]",
      "                                        [--after] [--compare база.md|json] [--print saule:roots,…]   # #447: «до / после» и ворота",
      `                                        [--assemble ${Object.keys(ASSEMBLE_MODELS).join(",")}] [--compare-after отчёт.md]   # #498: модели сборки (первая — основная)`,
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
      after: { type: "boolean", default: false },
      compare: { type: "string" },
      "compare-after": { type: "string" },
      assemble: { type: "string" },
      print: { type: "string", default: "saule:roots" },
      "judge-noise": { type: "string" },
      // ОТК #599: режимы (eval/otk/cli.ts)
      mode: { type: "string" },
      "result-dir": { type: "string" },
      html: { type: "string" },
      from: { type: "string" },
      a: { type: "string" },
      b: { type: "string" },
      judges: { type: "string" },
      translate: { type: "string" },
      chapters: { type: "string" },
      repeats: { type: "string" },
      "no-report": { type: "boolean", default: false },
      strict: { type: "boolean", default: false },
      help: { type: "boolean", short: "h", default: false },
    },
    strict: true,
  });
  if (values.help) usage();
  for (const f of [".env.local", ".env"]) if (existsSync(f)) process.loadEnvFile(f);
  // ОТК: режим — --mode, иначе OTK_MODE, иначе подпись «otk:<режим> …» (её можно задать из Actions без правки workflow)
  const labelMode = /^otk:([a-z]+)\b\s*/.exec(values.label ?? "");
  const otkMode = values.mode ?? process.env.OTK_MODE?.trim() ?? labelMode?.[1];
  if (otkMode !== undefined && otkMode !== "") {
    if (!isOtkMode(otkMode)) usage(`--mode: нет режима «${otkMode}» (есть: quick, full, rescore, ab, calibrate)`);
    const label = labelMode ? (values.label ?? "").slice(labelMode[0].length) : values.label === "до" || values.label === "до / после" ? "" : values.label; // подписи прежнего отчёта по умолчанию
    const personas = process.env.OTK_PERSONAS?.trim() || values.personas;
    const code = await runOtkMode({
      mode: otkMode,
      ...(personas ? { personas } : {}),
      ...(label ? { label } : {}),
      ...(values.out ? { out: values.out } : {}),
      ...(values.json ? { json: values.json } : {}),
      ...(values.html ? { html: values.html } : {}),
      ...(values["result-dir"] ? { resultDir: values["result-dir"] } : {}),
      ...(values.from ? { from: values.from } : {}),
      ...(values.a ? { a: values.a } : {}),
      ...(values.b ? { b: values.b } : {}),
      ...(values.assemble ? { assemble: values.assemble.split(",")[0]!.trim() } : {}),
      ...((values.judges ?? process.env.OTK_JUDGES)?.trim() ? { judges: (values.judges ?? process.env.OTK_JUDGES)!.trim() } : {}),
      ...((values.translate ?? process.env.OTK_TRANSLATE)?.trim() === "all" ? { translate: "all" as const } : {}),
      ...(values.chapters ? { chapters: Number(values.chapters) } : {}),
      ...(values.repeats ? { repeats: Number(values.repeats) } : {}),
      noReport: values["no-report"],
      strict: values.strict,
    });
    process.exit(code);
  }
  const mode = getAiMode();
  const real = mode !== "mock";

  const known = listPersonas();
  const personas = values.personas ? values.personas.split(",").map((s) => s.trim()).filter(Boolean) : known;
  for (const p of personas) if (!known.includes(p)) usage(`нет персонажа «${p}»`);
  const questions = Number(values.questions);
  if (!Number.isInteger(questions) || questions < 1) usage("--questions — целое ≥ 1");
  const blocks = values.blocks ? (values.blocks.split(",").map((s) => s.trim()) as LifeBlock[]) : undefined;
  for (const b of blocks ?? []) if (!(LIFE_BLOCKS as readonly string[]).includes(b)) usage(`нет блока «${b}»`);
  const after = values.after;
  const capCalls = after ? AFTER_MAX_CALLS : DEFAULT_MAX_CALLS;
  const maxCalls = values["max-calls"] ? Number(values["max-calls"]) : real ? capCalls : undefined;
  if (maxCalls !== undefined && (!Number.isInteger(maxCalls) || maxCalls < 10 || maxCalls > capCalls)) usage(`--max-calls — от 10 до ${capCalls}`);
  const totalMax = Number(values["total-max"] ?? (after ? AFTER_TOTAL_MAX : TOTAL_MAX));
  const baseline = values.compare ? (existsSync(values.compare) ? parseBaseline(readFileSync(values.compare, "utf8")) : usage(`нет файла базы ${values.compare}`)) : undefined;
  const afterFile = values["compare-after"];
  const afterBaseline = afterFile ? (existsSync(afterFile) ? parseAfterBaseline(readFileSync(afterFile, "utf8")) : usage(`нет файла прошлого отчёта ${afterFile}`)) : undefined;
  const assembleKeys = (values.assemble ?? "").split(",").map((x) => x.trim()).filter(Boolean);
  for (const k of assembleKeys) if (!ASSEMBLE_MODELS[k]) usage(`--assemble: нет модели «${k}» (есть: ${Object.keys(ASSEMBLE_MODELS).join(", ")})`);
  if (assembleKeys.length && !after) usage("--assemble работает только с --after");
  // ОТК #599: шум судьи в каждом прогоне больше не меряем — калибровка раз в неделю (--mode calibrate)
  if (values["judge-noise"] && values["judge-noise"] !== "0") console.log("--judge-noise пропущен: шум судьи берётся из калибровки eval/otk/calibration.json (npm run eval:assembler -- --mode calibrate)");
  const calibration = loadCalibration();
  const print = values.print
    .split(",")
    .map((x) => x.trim().split(":"))
    .filter((x) => x.length === 2 && (LIFE_BLOCKS as readonly string[]).includes(x[1]!))
    .map(([persona, block]) => ({ persona: persona!, block: block as LifeBlock }));
  if (real && maxCalls! * personas.length > totalMax) usage(`${personas.length} × ${maxCalls} > --total-max ${totalMax}`);

  const store = new EvalStore({
    routesFile: process.env.EVAL_ROUTES_FILE?.trim() || undefined,
    cacheFile: process.env.EVAL_CACHE_FILE?.trim() || undefined,
    model: process.env.EVAL_MODEL?.trim() || undefined,
  });
  const pace = real ? { minIntervalMs: Number(process.env.EVAL_MIN_INTERVAL_MS ?? 6500), retryAfterMs: Number(process.env.EVAL_RETRY_WAIT_MS ?? 65_000) } : {};
  const inst = instrument(createRouter({ store }), pace);
  // Оценщик связности — другая модель, чем та, что собирала (§3.5). #498: главу собирает Flash → оценщик gpt-5.4-mini
  // (ключ OpenAI; свой роутер в режиме openai, как backAi в scripts/eval.ts). Нет ключа или EVAL_JUDGE=flash — Flash прода,
  // как в #447 (тогда оценщик и сборщик Flash — одна модель: годится только для сборки на Flash-Lite). Кэш — свои файлы
  // рядом (EvalStore пишет весь свой кэш целиком: два хранилища в одном файле затирали бы друг друга).
  const routesFile = process.env.EVAL_ROUTES_FILE?.trim() || undefined;
  const routes = deriveEvalSteps(routesFile && existsSync(routesFile) ? (JSON.parse(readFileSync(routesFile, "utf8")) as Parameters<typeof deriveEvalSteps>[0]) : {});
  const cacheFile = process.env.EVAL_CACHE_FILE?.trim();
  const sideCache = (name: string) => (cacheFile ? path.join(path.dirname(cacheFile), `${name}.json`) : undefined);
  const judgeOpenai = real && process.env.EVAL_JUDGE?.trim() !== "flash" && Boolean(process.env.OPENAI_API_KEY?.trim()) ? evalOpenai(routes) : undefined;
  const judgeModel = judgeOpenai?.model ?? (process.env.EVAL_JUDGE_MODEL?.trim() || evalFlash(routes)?.model);
  const judgeStore = judgeOpenai
    ? new EvalStore({ routesFile, cacheFile: sideCache("judge-openai"), routes: { judge: [judgeOpenai] } })
    : new EvalStore({ routesFile, cacheFile: sideCache("judge-coherence"), model: judgeModel });
  // бюджет OpenAI в памяти прогона: оценок ≤ 16 на личность и модель сборки (withBudget), одна ≈ $0.01 — потолок $6 с запасом
  if (judgeOpenai) judgeStore.providers.openai = { ...DEFAULT_PROVIDERS.openai, daily_budget_usd: 6, monthly_budget_usd: 6, cooldown_minutes: 0 };
  const judgeInst = instrument(createRouter(judgeOpenai ? { store: judgeStore, mode: () => "openai" } : { store: judgeStore }), judgeOpenai ? { minIntervalMs: 300, retryAfterMs: 20_000 } : pace);
  console.log(`Оценщик связности: ${real ? (judgeModel ?? "маршрут judge") : "mock"}`);
  // #600: повтор перевода главы следующей моделью маршрута translate — роутер с полным маршрутом прода (как в eval/otk/cli.ts)
  const translateRoute = (routes.translate?.length ? routes.translate : DEFAULT_ROUTES.translate.providers).map((e) => ({ provider: e.provider, model: e.model }));
  const retryStore = new EvalStore({ routesFile, cacheFile: sideCache("translate-retry"), routes: { translate: translateRoute } });
  retryStore.providers.openai = { ...DEFAULT_PROVIDERS.openai, daily_budget_usd: 3, monthly_budget_usd: 3, cooldown_minutes: 0 };
  const retryInst = instrument(createRouter(real ? { store: retryStore, mode: () => "auto" } : { store: retryStore }), pace);
  // #498: модели сборки — каждая своим хранилищем и кэшем (ключ кэша модель не включает); истории — общий роутер inst
  const variants = assembleKeys.map((key) => {
    const def = ASSEMBLE_MODELS[key]!;
    const entry = def.pick(routes);
    if (real && !entry) usage(`--assemble ${key}: модель не найдена в маршрутах`);
    const vStore = new EvalStore({ routesFile, cacheFile: sideCache(`assemble-${key}`), ...(entry ? { routes: { assemble: [entry] } } : {}) });
    const vInst = instrument(createRouter({ store: vStore }), pace);
    if (real) console.log(`Сборка «${def.label}»: ${entry!.model}${judgeModel === entry!.model ? " ⚠️ та же модель, что у оценщика" : ""}`);
    return { key, label: def.label, store: vStore, inst: vInst };
  });
  const assembleVariants: AssembleVariant[] = variants.map((v) => ({ key: v.key, label: v.label, ai: v.inst.ai }));
  console.log(`Режим ИИ: ${mode}${real ? `, до ${maxCalls} запросов на личность, ${personas.length} личностей` : " (бесплатно, оценка не показательна)"}`);
  if (store.cachedAtStart) console.log(`Кэш ответов: ${store.cachedAtStart} записей`);

  const runs: (AsmRun | AsmRunCompared)[] = [];
  const startedAt = new Date().toISOString();
  for (const key of personas) {
    const persona = loadPersona(key);
    const t0 = performance.now();
    // полировка языков (#494): обратный перевод главы — роутером оценщика (другая модель, чем перевод)
    const opts = { persona, ai: inst.ai, judgeAi: judgeInst.ai, backAi: judgeInst.ai, translateRetryAi: retryInst.ai, translateLadder: real ? translateRoute.map((e) => e.model) : [], mode, questions, blocks, maxCalls };
    const r: AsmRun | AsmRunCompared = after ? await runAssemblerCompared(opts, assembleVariants) : await runAssembler(opts);
    runs.push(r);
    console.log(
      `${key} (${r.source === "script" ? "таблица" : "симулятор"}): глав ${r.chapters.length}, связность ${r.coherence?.toFixed(2) ?? "—"}, ` +
        `перечень имён ${r.names.flagged}/${r.names.paragraphs}, голос ${r.voice ? `${Math.round(r.voice.share * 100)} %` : "—"}, ` +
        `факты ✅${r.facts.found} ⚠️${r.facts.distorted} ❌${r.facts.lost}, ИИ ${r.aiCalls}, ${((performance.now() - t0) / 1000).toFixed(0)} с`,
    );
    for (const e of r.errors) console.log(`  ⚠️ ${e.slice(0, 300)}`);
    const a = (r as AsmRunCompared).after;
    if (a) {
      console.log(
        `  с флагом: собрано ${a.assembled}, отклонено ${a.rejected}, связность ${a.coherence?.toFixed(2) ?? "—"}, перечень имён ${a.names.flagged}/${a.names.paragraphs}, ` +
          `голос ${a.voice ? `${Math.round(a.voice.share * 100)} %` : "—"}, факты ✅${a.facts.found} ⚠️${a.facts.distorted} ❌${a.facts.lost}, потеряно при сборке ${a.lostInAssembly.length}, ИИ ${a.aiCalls}`,
      );
      for (const e of a.errors) console.log(`  ⚠️ ${e.slice(0, 300)}`);
    }
    for (const v of (r as AsmRunCompared).variants ?? [])
      console.log(`  сборка «${v.label}»: собрано ${v.run.assembled}, отклонено ${v.run.rejected}, связность ${v.run.coherence?.toFixed(2) ?? "—"}, перечень имён ${v.run.names.flagged}/${v.run.names.paragraphs}, потеряно при сборке ${v.run.lostInAssembly.length}`);
  }
  // шум ворот «не хуже, чем без флага» — по калибровке рубрики (eval/otk/calibration.json), иначе запасной ±0,25
  const noise = after && calibration?.rubric && calibration.rubric.chapters >= 3 ? gateNoise(calibration.rubric.sd, judgedChapters(runs as AsmRunCompared[])) : undefined;
  const noiseMd = calibration?.rubric ? `\n## Шум оценщика связности\n\nИз калибровки ${calibration.measuredAt?.slice(0, 10) ?? ""} (${calibration.rubric.chapters} глав × ${calibration.repeats}, ${calibration.judge ?? "судья"}): σ средней оценки одной главы ${calibration.rubric.sd.toFixed(2)}, размах в среднем ${calibration.rubric.meanRange.toFixed(2)}. Перемерить — \`--mode calibrate\`.\n` : "";
  const models = { edit: inst.models("edit"), judge: judgeInst.models("judge"), ...(variants.length ? { assemble: variants.map((v) => ({ label: v.label, models: v.inst.models("assemble") })) } : {}) };
  const summary = { startedAt, mode, label: values.label, commit: process.env.GITHUB_SHA, models, runs };
  // #498: цена главы — по токенам живых вызовов (сборка — своя у каждой модели; оценщик — общий)
  const now = new Date();
  const judgeCost = stepCost(judgeStore, "judge", now);
  const costs: ChapterCost[] = variants.map((v, i) => ({
    label: v.label,
    chapters: runs.reduce((n, r) => n + ((i === 0 ? (r as AsmRunCompared).after : (r as AsmRunCompared).variants?.find((x) => x.key === v.key)?.run)?.chapters.length ?? 0), 0),
    assemble: stepCost(v.store, "assemble", now),
    judge: judgeCost.calls ? judgeCost : null,
  }));
  mkdirSync(REPORTS_DIR, { recursive: true });
  const out = values.out ?? path.join(REPORTS_DIR, `assembler-${startedAt.slice(0, 10)}.md`);
  const json = values.json ?? out.replace(/\.md$/, "") + ".json";
  for (const f of [out, json]) mkdirSync(path.dirname(f), { recursive: true });
  // #494: цена перевода главы и обратного перевода — для PR («цена вызова на главу и язык»). translate включает и
  // перевод историй на корейский в симуляторе (словарь семьи), поэтому цена главы по нему — верхняя оценка.
  const langCost = {
    translate: stepCost(store, "translate", now),
    back: stepCost(judgeStore, "back_translate", now),
    chapters: runs.reduce((n, r) => n + ((r as AsmRunCompared).after?.translate?.chapters.length ?? 0), 0),
  };
  writeFileSync(out, (after ? renderCompareReport(summary, { baseline, afterBaseline, costs, print, noise, langCost }) : renderAssemblerReport(summary)) + (noiseMd ? `\n${noiseMd}` : ""), "utf8");
  if (after) for (const g of gates(runs)) console.log(`${g.ok ? "🟢" : "🔴"} ${g.name}: ${g.detail}`);
  if (after) for (const g of kkGates(runs as AsmRunCompared[], noise)) console.log(`${g.ok ? "🟢" : "🔴"} ${g.name}: ${g.detail}`);
  if (after) for (const g of langGates(runs.map((r) => ({ persona: r.persona, name: r.name, ...((r as AsmRunCompared).after?.translate ? { translate: (r as AsmRunCompared).after!.translate } : {}) })))) console.log(`${g.ok ? "🟢" : "🔴"} ${g.name}: ${g.detail}`);
  writeFileSync(json, JSON.stringify({ ...summary, steps: inst.steps(), judgeSteps: judgeInst.steps(), costs, langCost }, null, 2), "utf8");
  console.log(`→ ${out}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
