// ОТК: режимы прогона — scripts/eval-assembler.ts --mode … (docs/v2/QUALITY_OTK.md §8).
//   quick      набор «Полная книга»; истории и сборка — из кэша, новые вызовы только там, где изменился вход; цель ≤ 10 мин
//   full       все наборы: «Полная книга» (ворота) + «Языки» и «Трудные» (отчёты), перевод глав
//   rescore    пересчёт ворот по сохранённому артефакту — без единого вызова ИИ
//   ab         два артефакта (две ветки или два промпта) попарно
//   calibrate  шум судьи: 6 глав × 3 повтора мимо кэша — раз в неделю, не в каждом прогоне
// Прогон одной личности пишет <папка>/<личность>.json (lib/otk/result.ts); отчёт — buildQualityReport (eval/otk/report.ts).
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { instrument } from "@/eval/quality";
import { SimBudgetError } from "@/eval/sim/budget";
import { listPersonas, loadPersona } from "@/eval/sim/persona";
import { deriveEvalSteps, EvalStore, evalFlash, evalFlashLite, evalOpenai, failuresFile, withFailureReplay } from "@/eval/store";
import { DEFAULT_PROVIDERS, DEFAULT_ROUTES, priceOf, type RouteEntry } from "@/lib/ai/config";
import { createRouter, type AiRouter } from "@/lib/ai/router";
import { polishLog } from "./polish";
import type { AiInput, AiOutput, AiStep } from "@/lib/ai/types";
import { getAiMode } from "@/lib/env";
import { parseOtkResult, type OtkPersonaResult } from "@/lib/otk/result";
import { VERDICT_ICON, VERDICT_RU, type Calibration } from "@/lib/otk/stats";
import { runAb } from "./ab";
import { measureBookCalibration, measureCalibration, pickSamples, renderBookCalibration, renderCalibration, type BookSample, type CalibrationSample, type FullCalibration } from "./calibrate";
import { judgeLines, judgeStats, measureJudge, parseJudges, renderJudges, type JudgeMeasure, type JudgeUsage } from "./judges";
import { buildQualityReport } from "./report";
import { runOtkPersona, type MultiTopicPieces } from "./run";
import { memberOf, resolvePersonas } from "./sets";
import { onlyEvalPersonas, renderDiagLog, renderDiagMarkdown, type DiagBlock } from "./diag";
import { piecesLogLine, renderPiecesMarkdown } from "./pieces";

export const OTK_MODES = ["quick", "full", "rescore", "ab", "calibrate"] as const;
export type OtkMode = (typeof OTK_MODES)[number];
export const isOtkMode = (m: string | undefined): m is OtkMode => (OTK_MODES as readonly string[]).includes(m ?? "");

export const CALIBRATION_FILE = path.join(process.cwd(), "eval", "otk", "calibration.json");
/** Цель quick — столько минут; дольше — предупреждение в отчёте. */
export const QUICK_TARGET_MIN = 10;
/** quick: личности симулятора — не больше стольких ЖИВЫХ вызовов на истории (интервью должно прийти из кэша). */
const QUICK_SIM_LIVE = 20;
const MAX_CALLS = { script: 150, sim: 150, simFull: 340 };
/** #610: книги для калибровки оценщика книги — полные книги из таблиц (ответы из кэша). */
const BOOK_CALIBRATION_PERSONAS = ["saule", "lyudmila", "nikolai", "oksana"] as const;

export interface OtkCliArgs {
  mode: OtkMode;
  personas?: string;
  label?: string;
  /** Отчёт: markdown (комментарий PR), рядом — .html (паспорт) и .json (артефакт для rescore / ab) */
  out?: string;
  json?: string;
  html?: string;
  /** Папка JSON-ов личностей (по умолчанию eval-out/otk) */
  resultDir?: string;
  /** rescore: артефакт или папка результатов */
  from?: string;
  /** ab: артефакты двух вариантов */
  a?: string;
  b?: string;
  /** Модель сборки: flash-lite (по умолчанию, как в продукте) | flash */
  assemble?: string;
  /**
   * #609, ab: сравнить СУДЕЙ на главах из кэша — «gpt-5.4-mini,gpt-5.4,gpt-5.4-mini+gpt-5.4» («+» — два судьи: итог
   * засчитывается, только если оба согласны). Без --a / --b. Маршрут judge не меняет.
   */
  judges?: string;
  /**
   * #600, full: чьи главы переводить на языки книги. langs (по умолчанию) — набор «Языки»; all — каждая книга прогона, у
   * которой больше одного языка (цифра «перевод главой» для слайда на всех личностях: KR — lyudmila, pak…; KZ — saule,
   * oksana, serik).
   */
  translate?: "langs" | "all";
  /** calibrate и ab --judges: сколько глав и повторов */
  chapters?: number;
  repeats?: number;
  /**
   * #689: книги личностей симулятора — как у семьи с флагом multi_topic (#677): разметка ответа по всем главам и куски
   * по своим главам. Нет в аргументах — переменная OTK_MULTI_TOPIC=1 (вход multi_topic у Actions → eval → assembler).
   * Вход интервью другой → истории симулятора идут живыми вызовами: гонять в full (в quick упрётся в лимит кэша).
   */
  multiTopic?: boolean;
  /**
   * Чат D (#850): книги как у семьи с флагом chapter_polish — литературная запись глав, показанных главой, и попарный
   * судья «запись против текущей главы». Нет в аргументах — переменная OTK_POLISH=1 (вход polish у Actions → eval → assembler).
   */
  polish?: boolean;
  /** Не собирать отчёт (матрица: одна личность — один процесс; отчёт — потом, --mode rescore --from <папка>) */
  noReport?: boolean;
  /** Код выхода 1, если вердикт «хуже» или не пройден критерий-ворота */
  strict?: boolean;
}

/** Калибровка из репозитория; файла нет или он битый — null (ворота возьмут запасной допуск и скажут об этом). */
export function loadCalibration(file = CALIBRATION_FILE): FullCalibration | null {
  if (!existsSync(file)) return null;
  try {
    const c = JSON.parse(readFileSync(file, "utf8")) as FullCalibration;
    return c && c.source === "measured" && typeof c.sd === "number" && c.chapters > 0 ? c : null;
  } catch {
    return null;
  }
}

/** Результаты из артефакта: файл {results: […]} / […] / один результат или папка с <личность>.json. */
export function readResults(from: string): unknown[] {
  if (!existsSync(from)) throw new Error(`нет файла или папки ${from}`);
  if (statSync(from).isDirectory()) {
    return readdirSync(from)
      .filter((f) => f.endsWith(".json"))
      .sort()
      .flatMap((f) => readResults(path.join(from, f)));
  }
  const raw = JSON.parse(readFileSync(from, "utf8")) as unknown;
  if (Array.isArray(raw)) return raw;
  const o = raw as { results?: unknown[]; version?: unknown };
  if (Array.isArray(o.results)) return o.results;
  return o.version !== undefined ? [raw] : [];
}

/**
 * «Разбор красного» личности — файлом `<личность>.diag` рядом с её результатом: задача матрицы кладёт его в parts/, общий
 * отчёт (mergeOtkParts) собирает блоки всех личностей. Расширение не .json — readResults его не читает.
 */
const DIAG_EXT = ".diag";

function writeDiag(dirs: readonly string[], persona: string, blocks: readonly DiagBlock[]) {
  for (const dir of new Set(dirs)) {
    mkdirSync(dir, { recursive: true });
    writeFileSync(path.join(dir, `${persona}${DIAG_EXT}`), JSON.stringify(blocks, null, 1), "utf8");
  }
}

/** Блоки разбора из папки частей; кривой файл — пропускаем (разбор — подсказка, отчёт от него не зависит). */
export function readDiag(dir: string): DiagBlock[] {
  if (!existsSync(dir) || !statSync(dir).isDirectory()) return [];
  const out: DiagBlock[] = [];
  for (const f of readdirSync(dir).filter((x) => x.endsWith(DIAG_EXT)).sort()) {
    try {
      const raw = JSON.parse(readFileSync(path.join(dir, f), "utf8")) as unknown;
      if (Array.isArray(raw)) out.push(...(raw as DiagBlock[]).filter((b) => b && typeof b.persona === "string" && typeof b.head === "string" && Array.isArray(b.lines)));
    } catch {
      console.warn(`разбор красного: файл ${f} не читается — пропущен`);
    }
  }
  return onlyEvalPersonas(out, listPersonas());
}

/** Числа кусков личности (#745) — файлом `<личность>.pieces` рядом с результатом, как разбор красного. */
const PIECES_EXT = ".pieces";

function writePieces(dirs: readonly string[], p: MultiTopicPieces) {
  for (const dir of new Set(dirs)) {
    mkdirSync(dir, { recursive: true });
    writeFileSync(path.join(dir, `${p.persona}${PIECES_EXT}`), JSON.stringify(p, null, 1), "utf8");
  }
}

/** Числа кусков из папки частей — только личности eval; кривой файл пропускаем. */
export function readPieces(dir: string): MultiTopicPieces[] {
  if (!existsSync(dir) || !statSync(dir).isDirectory()) return [];
  const known = new Set(listPersonas());
  const out: MultiTopicPieces[] = [];
  for (const f of readdirSync(dir).filter((x) => x.endsWith(PIECES_EXT)).sort()) {
    try {
      const raw = JSON.parse(readFileSync(path.join(dir, f), "utf8")) as MultiTopicPieces;
      if (raw && typeof raw.persona === "string" && known.has(raw.persona) && raw.foreign && Array.isArray(raw.foreign.openedBy) && Array.isArray(raw.foreign.oneSentence)) out.push(raw);
    } catch {
      console.warn(`числа кусков: файл ${f} не читается — пропущен`);
    }
  }
  return out;
}

/** К отчёту — раздел «Чужие куски» (#745, только прогон с флагом) и «Разбор красного». */
const withDiag = (md: string, blocks: readonly DiagBlock[], pieces: readonly MultiTopicPieces[] = []) => {
  const sections = [renderPiecesMarkdown(pieces), renderDiagMarkdown(blocks)].filter(Boolean);
  return sections.length ? `${md}\n\n${sections.join("\n\n")}` : md;
};

function writeReport(args: OtkCliArgs, md: string, html: string | null, artifact: unknown) {
  const out = args.out ?? path.join("eval-out", "otk", `${args.mode}.md`);
  const json = args.json ?? out.replace(/\.md$/, "") + ".json";
  const htmlFile = args.html ?? out.replace(/\.md$/, "") + ".html";
  for (const f of [out, json, htmlFile]) mkdirSync(path.dirname(f), { recursive: true });
  writeFileSync(out, md, "utf8");
  writeFileSync(json, JSON.stringify(artifact, null, 2), "utf8");
  if (html) writeFileSync(htmlFile, html, "utf8");
  console.log(`→ ${out}${html ? `\n→ ${htmlFile} (паспорт качества)` : ""}\n→ ${json}`);
}

// ---------------- роутеры: истории, сборка, судья ----------------

type Ai = Pick<AiRouter, "run">;

/** Счётчик расхода по хранилищам прогона: живые вызовы, кэш, цена живых по PRICING. */
function usageMeter(stores: readonly EvalStore[]) {
  return () => {
    let live = 0;
    let cached = 0;
    let usd = 0;
    const now = new Date();
    for (const st of stores)
      for (const r of st.usage) {
        if (r.status === "ok") {
          live += 1;
          const p = priceOf(r.model, now);
          usd += ((r.input_tokens ?? 0) / 1e6) * (p.inPerM ?? 0) + ((r.output_tokens ?? 0) / 1e6) * (p.outPerM ?? 0);
        } else if (r.status === "cache_hit") cached += 1;
      }
    return { live, cached, usd };
  };
}

/** quick: не больше `cap` живых вызовов через этот роутер; дальше — SimBudgetError (интервью обрывается, книга неполная). */
function liveCap(inner: Ai, live: () => number, cap: number): Ai {
  const start = live();
  return {
    async run<S extends AiStep>(step: S, input: AiInput<S>, opts?: Parameters<AiRouter["run"]>[2]): Promise<AiOutput<S>> {
      if (live() - start > cap) throw new SimBudgetError(step, cap);
      return inner.run(step, input, opts);
    },
  };
}

/**
 * `replayFailures` (#605): сбои формата повторяются из файла сбоев рядом с кэшем — прогон «из кэша» даёт те же числа.
 * Калибровка и сравнение судей зовут судью мимо кэша нарочно — им повтор сбоев не нужен (false).
 */
function makeRouters(assembleKey: string, o: { replayFailures?: boolean } = {}) {
  const retryFailed = process.env.EVAL_RETRY_FAILED?.trim() === "1";
  const replays: (() => number)[] = [];
  const guard = <R extends Pick<AiRouter, "runWithMeta">>(router: R, cache: string | undefined, st: EvalStore): R => {
    if (o.replayFailures === false) return router;
    const g = withFailureReplay(router, failuresFile(cache), { retry: retryFailed, cached: (hash) => st.cacheGet(hash) });
    replays.push(g.replayed);
    return g;
  };
  const mode = getAiMode();
  const real = mode !== "mock";
  const routesFile = process.env.EVAL_ROUTES_FILE?.trim() || undefined;
  const cacheFile = process.env.EVAL_CACHE_FILE?.trim() || undefined;
  const sideCache = (name: string) => (cacheFile ? path.join(path.dirname(cacheFile), `${name}.json`) : undefined);
  const routes = deriveEvalSteps(routesFile && existsSync(routesFile) ? (JSON.parse(readFileSync(routesFile, "utf8")) as Parameters<typeof deriveEvalSteps>[0]) : {});
  const pace = real ? { minIntervalMs: Number(process.env.EVAL_MIN_INTERVAL_MS ?? 6500), retryAfterMs: Number(process.env.EVAL_RETRY_WAIT_MS ?? 65_000) } : {};
  // истории: как весь eval — Flash-Lite прода, общий кэш
  const store = new EvalStore({ routesFile, cacheFile, model: process.env.EVAL_MODEL?.trim() || undefined });
  const stories = instrument(guard(createRouter({ store }), cacheFile, store), pace);
  // сборка — своей моделью и своим кэшем (ключ кэша модель не включает); те же файлы, что у прежнего eval сборщика
  const pick: Record<string, (r: Record<string, RouteEntry[] | null>) => RouteEntry | undefined> = { flash: evalFlash, "flash-lite": evalFlashLite };
  if (!pick[assembleKey]) throw new Error(`--assemble: нет модели «${assembleKey}» (есть: ${Object.keys(pick).join(", ")})`);
  const entry = pick[assembleKey]!(routes);
  const asmStore = new EvalStore({ routesFile, cacheFile: sideCache(`assemble-${assembleKey}`), ...(entry ? { routes: { assemble: [entry] } } : {}) });
  const assemble = instrument(guard(createRouter({ store: asmStore }), sideCache(`assemble-${assembleKey}`), asmStore), pace);
  // судья — другая модель и другой провайдер (gpt-5.4-mini); нет ключа OpenAI — Flash прода (сборка тогда только Flash-Lite)
  const judgeOpenai = real && process.env.EVAL_JUDGE?.trim() !== "flash" && Boolean(process.env.OPENAI_API_KEY?.trim()) ? evalOpenai(routes) : undefined;
  // #609: попарный судья — свой шаг и маршрут (gpt-5.4 → gpt-5.4-mini), как в продукте; рубрика и книга — шаг judge
  const pairwiseRoute = (routes.judge_pairwise?.length ? routes.judge_pairwise : DEFAULT_ROUTES.judge_pairwise.providers).map((e) => ({ provider: e.provider, model: e.model }));
  const judgeModel = judgeOpenai?.model ?? (process.env.EVAL_JUDGE_MODEL?.trim() || evalFlash(routes)?.model);
  const judgeStore = judgeOpenai
    ? new EvalStore({ routesFile, cacheFile: sideCache("judge-openai"), routes: { judge: [judgeOpenai], judge_pairwise: pairwiseRoute } })
    : new EvalStore({ routesFile, cacheFile: sideCache("judge-coherence"), model: judgeModel });
  if (judgeOpenai) judgeStore.providers.openai = { ...DEFAULT_PROVIDERS.openai, daily_budget_usd: 6, monthly_budget_usd: 6, cooldown_minutes: 0 };
  const judge = instrument(guard(createRouter(judgeOpenai ? { store: judgeStore, mode: () => "openai" } : { store: judgeStore }), sideCache(judgeOpenai ? "judge-openai" : "judge-coherence"), judgeStore), judgeOpenai ? { minIntervalMs: 0, retryAfterMs: 20_000 } : pace);
  if (real && entry && judgeModel === entry.model) throw new Error(`судья и сборщик — одна модель (${judgeModel}): задайте OPENAI_API_KEY или --assemble flash-lite`);
  // #600: повтор перевода главы — следующей моделью маршрута translate, как у семьи (Flash-Lite → Flash → gpt-5.4-mini).
  // Роутер историй знает только Flash-Lite и работает в режиме gemini: с avoidModels = [Flash-Lite] моделей не оставалось,
  // и повтор не доходил до живого вызова. Здесь — полный маршрут прода, режим auto (нужен и ключ OpenAI), свой кэш.
  const translateRoute = (routes.translate?.length ? routes.translate : DEFAULT_ROUTES.translate.providers).map((e) => ({ provider: e.provider, model: e.model }));
  const retryStore = new EvalStore({ routesFile, cacheFile: sideCache("translate-retry"), routes: { translate: translateRoute } });
  retryStore.providers.openai = { ...DEFAULT_PROVIDERS.openai, daily_budget_usd: 3, monthly_budget_usd: 3, cooldown_minutes: 0 };
  const translateRetry = instrument(guard(createRouter(real ? { store: retryStore, mode: () => "auto" } : { store: retryStore }), sideCache("translate-retry"), retryStore), pace);
  // чат D (#850): литературная запись — маршрут polish прода (Gemini 3.6 Flash → gpt-5.4-mini), режим auto, свой кэш
  const polishRoute = (routes.polish?.length ? routes.polish : DEFAULT_ROUTES.polish.providers).map((e) => ({ provider: e.provider, model: e.model }));
  const polishStore = new EvalStore({ routesFile, cacheFile: sideCache("polish"), routes: { polish: polishRoute } });
  polishStore.providers.openai = { ...DEFAULT_PROVIDERS.openai, daily_budget_usd: 3, monthly_budget_usd: 3, cooldown_minutes: 0 };
  const polish = instrument(guard(createRouter(real ? { store: polishStore, mode: () => "auto" } : { store: polishStore }), sideCache("polish"), polishStore), pace);
  const meter = usageMeter([store, asmStore, judgeStore, retryStore, polishStore]);
  const models = () => ({ stories: stories.models("edit"), assemble: assemble.models("assemble"), judge: judge.models("judge") });
  return { mode, real, stories, assemble, judge, translateRetry, polish, polishModel: real ? polishRoute.map((e) => e.model).join(" → ") : "mock", replayedFailures: () => replays.reduce((n, f) => n + f(), 0), translateLadder: real ? translateRoute.map((e) => e.model) : [], pairwiseModel: real && judgeOpenai ? pairwiseRoute[0]!.model : undefined, judgeModel: real ? (judgeModel ?? "маршрут judge") : "mock", assembleModel: real ? (entry?.model ?? "маршрут assemble") : "mock", meter, models, storyLive: () => usageMeter([store])().live, judgeParallel: Boolean(judgeOpenai) };
}

// ---------------- режимы ----------------

async function runBooks(args: OtkCliArgs): Promise<number> {
  const started = Date.now();
  const known = listPersonas();
  const personas = resolvePersonas(args.personas?.trim() || (args.mode === "quick" ? "@full-book" : "@all"), known);
  const r = makeRouters(args.assemble ?? "flash-lite");
  const dir = args.resultDir ?? path.join("eval-out", "otk");
  mkdirSync(dir, { recursive: true });
  console.log(`ОТК --mode ${args.mode}: ${personas.join(", ")} · режим ИИ ${r.mode}${r.real ? ` · сборка ${r.assembleModel} · попарный судья ${r.pairwiseModel ?? r.judgeModel} · рубрика и книга ${r.judgeModel}` : " (бесплатно, оценка не показательна)"}`);
  const results: OtkPersonaResult[] = [];
  const diags: DiagBlock[] = [];
  const pieces: MultiTopicPieces[] = [];
  const multiTopic = args.multiTopic ?? process.env.OTK_MULTI_TOPIC?.trim() === "1";
  if (multiTopic) console.log("флаг multi_topic: включён у личностей симулятора (#677; у личностей из таблиц интервью нет — их книги не меняются)");
  const polish = args.polish ?? process.env.OTK_POLISH?.trim() === "1";
  if (polish) console.log(`флаг chapter_polish: литературная запись глав, показанных главой (#850) · модель ${r.polishModel} · судья фактов ${r.judgeModel}`);
  for (const key of personas) {
    const persona = loadPersona(key);
    const member = memberOf(key);
    const sim = persona.script.length === 0;
    const quickSim = args.mode === "quick" && sim && r.real;
    const mine: DiagBlock[] = [];
    const res = await runOtkPersona({
      persona,
      member,
      ai: quickSim ? liveCap(r.stories.ai, r.storyLive, QUICK_SIM_LIVE) : r.stories.ai,
      assembleAi: r.assemble.ai,
      judgeAi: r.judge.ai,
      aiMode: r.mode,
      ...(r.real ? { maxCalls: sim ? (member.perBlock && member.perBlock > 1 ? MAX_CALLS.simFull : MAX_CALLS.sim) : MAX_CALLS.script } : {}),
      // перевод глав — только у набора «Языки» и только в full (quick считает язык рассказа)
      translate: args.mode === "full" && (member.sets.includes("langs") || args.translate === "all"),
      translateRetryAi: r.translateRetry.ai,
      translateLadder: r.translateLadder,
      judgeConcurrency: r.judgeParallel ? 4 : 1,
      ...(polish ? { polish: true, polishAi: r.polish.ai } : {}),
      commit: process.env.GITHUB_SHA,
      ...(args.label ? { variant: args.label } : {}),
      ...(multiTopic && sim
        ? {
            multiTopic: true,
            onPieces: (x: MultiTopicPieces) => {
              console.log(`  multi_topic ${x.persona}: разметка у ${x.marked} из ${x.stories} историй (записей ${x.touched}) · кусков перенесено ${x.moved.length}, осталось на месте ${x.kept.length}`);
              console.log(`    пунктов костяка по разделам (рассказано или задето, #727): ${Object.entries(x.spinePerBlock).map(([b, n]) => `${b} ${n}`).join(" · ")}`);
              if (x.noChapter.length) console.log(`    ⚠️ разделы без главы — ни своих рассказов, ни кусков (#735): ${x.noChapter.join(", ")}`);
              console.log(piecesLogLine(x));
              pieces.push(x);
              writePieces([dir, ...(args.json ? [path.dirname(args.json)] : [])], x);
              for (const m of x.moved.slice(0, 12)) console.log(`    ↪ ${m}`);
              for (const k of x.kept.slice(0, 12)) console.log(`    · на месте — ${k}`.slice(0, 300));
            },
          }
        : {}),
      meter: r.meter,
      models: r.models,
      onDiag: (blocks) => void mine.push(...onlyEvalPersonas(blocks, known)),
    });
    results.push(res);
    diags.push(...mine);
    // задача матрицы — одна личность на процесс: файл разбора ложится рядом с её результатом (parts/) и в папку результатов
    writeDiag([dir, ...(args.json ? [path.dirname(args.json)] : [])], key, mine);
    writeFileSync(path.join(dir, `${key}.json`), JSON.stringify(res, null, 2), "utf8");
    const judged = res.chapters.filter((c) => c.pairwise);
    console.log(
      `${key} (${res.source === "script" ? "таблица" : "симулятор"}) [${res.sets.join(", ") || "вне наборов"}]: глав ${res.chapters.length}, главой ${res.chapters.filter((c) => c.shown === "chapter").length}, ` +
        `судья: глава ${judged.filter((c) => c.pairwise!.verdict === "chapter").length} / равно ${judged.filter((c) => c.pairwise!.verdict === "tie").length} / рассказы ${judged.filter((c) => c.pairwise!.verdict === "stories").length}, ` +
        `факты ${res.facts ? `✅${res.facts.found} ⚠️${res.facts.distorted} ❌${res.facts.lost}` : "—"}, ИИ ${res.calls.live} живых / ${res.calls.cached} кэш, ${Math.round(res.durationMs / 1000)} с`,
    );
    for (const e of res.errors.slice(0, 6)) console.log(`  ⚠️ ${e.slice(0, 300)}`);
    if (polish) console.log(polishLog(res));
  }
  // «Разбор красного» — в журнал задачи: агенту артефакты прогона недоступны, журнал он читает
  const diagLog = renderDiagLog(diags);
  if (diagLog) console.log(`\n${diagLog}\n`);
  if (r.replayedFailures()) console.log(`#605: сбоев формата повторено из файла сбоев (без вызова ИИ): ${r.replayedFailures()} — дать моделям ещё попытку: EVAL_RETRY_FAILED=1`);
  if (args.noReport) return 0;
  const minutes = (Date.now() - started) / 60_000;
  const report = buildQualityReport(results, { calibration: loadCalibration(), label: `${args.mode}${multiTopic ? " · multi_topic" : ""}${polish ? " · chapter_polish" : ""}${args.label ? ` · ${args.label}` : ""}`, commit: process.env.GITHUB_SHA, runUrl: process.env.RUN_URL });
  const tail = `\n\nВремя прогона: ${minutes.toFixed(1)} мин${args.mode === "quick" ? ` (цель quick — ≤ ${QUICK_TARGET_MIN} мин${minutes > QUICK_TARGET_MIN ? " — ⚠️ превышена: изменился вход историй или сборки, вызовы были живыми" : ""})` : ""}.`;
  writeReport(args, withDiag(report.markdown, diags, pieces) + tail, report.html, { mode: args.mode, label: args.label ?? "", verdict: report.verdict, gates: report.gates, slide: report.slide, minutes, results });
  console.log(report.verdictText);
  for (const row of report.gate.rows.filter((x) => x.criterion.eval.gate)) console.log(`${row.status === "pass" ? "🟢" : row.status === "fail" ? "🔴" : "⚪"} ${row.criterion.title}: ${row.metric.text}`);
  return args.strict && (report.verdict === "worse" || report.gates.failed.length > 0) ? 1 : 0;
}

function rescore(args: OtkCliArgs): number {
  if (!args.from) throw new Error("--mode rescore: нужен --from <артефакт.json | папка результатов>");
  const results = readResults(args.from);
  const report = buildQualityReport(results, { calibration: loadCalibration(), label: `rescore${args.label ? ` · ${args.label}` : ""}`, commit: (results[0] as { commit?: string } | undefined)?.commit });
  writeReport(args, `${report.markdown}\n\nПересчёт по артефакту \`${args.from}\` — без вызовов ИИ (результатов: ${report.parsed}${report.rejected.length ? `, отброшено: ${report.rejected.join("; ")}` : ""}).`, report.html, { mode: "rescore", verdict: report.verdict, gates: report.gates, slide: report.slide, results });
  console.log(report.verdictText);
  return args.strict && (report.verdict === "worse" || report.gates.failed.length > 0) ? 1 : 0;
}

/** Роутер одного кандидата в судьи: только эта модель, свой кэш; таймаут вызова — 90 с (в продукте у judge — 40 с). */
function judgeCandidate(model: string) {
  const real = getAiMode() !== "mock";
  const routesFile = process.env.EVAL_ROUTES_FILE?.trim() || undefined;
  const cacheFile = process.env.EVAL_CACHE_FILE?.trim() || undefined;
  const provider = /^gemini/.test(model) ? ("gemini" as const) : ("openai" as const);
  const store = new EvalStore({ routesFile, cacheFile: cacheFile ? path.join(path.dirname(cacheFile), `judge-cmp-${model.replace(/[^a-z0-9.-]/gi, "_")}.json`) : undefined, routes: { judge_pairwise: [{ provider, model }] } });
  if (provider === "openai") store.providers.openai = { ...DEFAULT_PROVIDERS.openai, daily_budget_usd: 6, monthly_budget_usd: 6, cooldown_minutes: 0 };
  const getRoute = store.getRoute.bind(store);
  store.getRoute = async (step) => ({ ...(await getRoute(step)), timeout_ms: 90_000 });
  const pace = provider === "openai" ? { minIntervalMs: 0, retryAfterMs: 20_000 } : { minIntervalMs: Number(process.env.EVAL_MIN_INTERVAL_MS ?? 6500), retryAfterMs: Number(process.env.EVAL_RETRY_WAIT_MS ?? 65_000) };
  const inst = instrument(createRouter(real ? { store, mode: () => provider } : { store }), real ? pace : {});
  const usage = (): JudgeUsage => {
    const ok = store.usage.filter((r) => r.status === "ok");
    const now = new Date();
    const timed = ok.filter((r) => typeof r.latency_ms === "number");
    return {
      calls: ok.length,
      inputTokens: ok.reduce((n, r) => n + (r.input_tokens ?? 0), 0),
      outputTokens: ok.reduce((n, r) => n + (r.output_tokens ?? 0), 0),
      usd: ok.reduce((n, r) => {
        const p = priceOf(r.model, now);
        return n + ((r.input_tokens ?? 0) / 1e6) * (p.inPerM ?? 0) + ((r.output_tokens ?? 0) / 1e6) * (p.outPerM ?? 0);
      }, 0),
      avgMs: timed.length ? timed.reduce((n, r) => n + (r.latency_ms ?? 0), 0) / timed.length : null,
    };
  };
  return { ai: inst.ai, usage, parallel: provider === "openai" && real };
}

/** #609: `--mode ab --judges …` — кандидаты в судьи на одних и тех же главах из кэша. Выбор — за человеком. */
async function compareJudges(args: OtkCliArgs): Promise<number> {
  const specs = parseJudges(args.judges ?? "");
  const known = listPersonas();
  let personas = resolvePersonas(args.personas?.trim() || "saule,lyudmila", known);
  if (personas.length > 4) {
    console.log(`ab --judges: личностей ${personas.length} — берём saule, lyudmila (главы двух разных рассказчиков); свой набор — до четырёх ключей в --personas`);
    personas = ["saule", "lyudmila"];
  }
  const r = makeRouters(args.assemble ?? "flash-lite");
  if (!r.real) console.log("⚠️ mock: судья-заглушка всегда отвечает «равно» — таблица не показательна.");
  const samples: CalibrationSample[] = [];
  for (const key of personas) {
    await runOtkPersona({ persona: loadPersona(key), member: memberOf(key), ai: r.stories.ai, assembleAi: r.assemble.ai, judgeAi: r.judge.ai, aiMode: r.mode, ...(r.real ? { maxCalls: MAX_CALLS.script } : {}), rubric: false, bookJudge: false, pairwise: false, onChapter: (x) => void samples.push(x) });
  }
  const repeats = args.repeats ?? 3;
  // поровну от каждой личности: главы разных рассказчиков, в порядке книги
  const per = Math.max(1, Math.ceil((args.chapters ?? 12) / Math.max(1, personas.length)));
  const picked = personas.flatMap((p) => samples.filter((s) => s.persona === p).slice(0, per)).slice(0, args.chapters ?? 12);
  console.log(`Сравнение судей: ${picked.length} глав × ${repeats} повтора, кандидаты: ${specs.map((j) => j.key).join(", ")}`);
  const measures: JudgeMeasure[] = [];
  for (const spec of specs.filter((j) => j.models.length === 1)) {
    const c = judgeCandidate(spec.models[0]!);
    const t0 = Date.now();
    const rows = await measureJudge(c.ai, picked, { repeats, concurrency: c.parallel ? 4 : 1 });
    measures.push({ spec, rows, usage: c.usage() });
    const st = judgeStats(rows);
    console.log(`  ${spec.key}: порядки согласны ${st.orderAgree === null ? "—" : `${Math.round(st.orderAgree * 100)} %`}, σ ${st.sd.toFixed(2)}, без ответа ${st.failed}, ${Math.round((Date.now() - t0) / 1000)} с`);
    for (const e of [...new Set(rows.flatMap((x) => x.errors))].slice(0, 4)) console.log(`    ⚠️ ${e.slice(0, 300)}`);
  }
  const lines = judgeLines(measures, specs);
  const md = renderJudges(lines, { chapters: picked.length, repeats, current: r.real ? (r.pairwiseModel ?? r.judgeModel) : undefined, run: process.env.RUN_URL, samples: picked });
  writeReport(args, md, null, { mode: "ab-judges", chapters: picked.map((s) => ({ persona: s.persona, block: s.block, title: s.title })), repeats, lines, measures });
  return 0;
}

async function ab(args: OtkCliArgs): Promise<number> {
  if (args.judges?.trim()) return compareJudges(args);
  if (!args.a || !args.b) throw new Error("--mode ab: нужны --a <артефакт A> и --b <артефакт B> (сравнить две сборки) или --judges <модели> (сравнить судей, #609)");
  const parse = (from: string) => readResults(from).map(parseOtkResult);
  const r = makeRouters(args.assemble ?? "flash-lite");
  const report = await runAb(r.judge.ai, parse(args.a), parse(args.b), { calibration: loadCalibration() });
  writeReport(args, report.markdown, null, { mode: "ab", labelA: report.labelA, labelB: report.labelB, preference: report.preference, chapters: report.chapters });
  if (report.preference) console.log(`${VERDICT_ICON[report.preference.verdict]} «${report.labelB}» ${VERDICT_RU[report.preference.verdict]}, чем «${report.labelA}»`);
  return 0;
}

async function calibrate(args: OtkCliArgs): Promise<number> {
  // #609 / #608: в форме Actions сравнение судей — это calibrate с полем judges (rescore и ab из формы убраны)
  if (args.judges?.trim()) return compareJudges(args);
  const known = listPersonas();
  // как в #527: полные главы двух разных рассказчиков
  let personas = resolvePersonas(args.personas?.trim() || "saule,lyudmila", known);
  if (personas.length > 3) {
    // форма Actions по умолчанию шлёт все личности: калибровке нужны 6 глав, а не десять интервью
    console.log(`calibrate: личностей ${personas.length} — берём saule, lyudmila (6 глав двух разных рассказчиков); свой набор — до трёх ключей в --personas`);
    personas = ["saule", "lyudmila"];
  }
  const r = makeRouters(args.assemble ?? "flash-lite", { replayFailures: false });
  if (!r.real) console.log("⚠️ mock: судья-заглушка всегда отвечает «равно» — шум будет нулевой, калибровку не сохранять.");
  const samples: CalibrationSample[] = [];
  const books: BookSample[] = [];
  // #610: шум оценщика книги — на полных книгах: к личностям калибровки добавляем остальные таблицы (истории и сборка — из кэша)
  const bookPersonas = [...new Set([...personas, ...BOOK_CALIBRATION_PERSONAS.filter((p) => known.includes(p))])].slice(0, 4);
  for (const key of bookPersonas) {
    await runOtkPersona({
      persona: loadPersona(key),
      member: memberOf(key),
      ai: r.stories.ai,
      assembleAi: r.assemble.ai,
      judgeAi: r.judge.ai,
      aiMode: r.mode,
      ...(r.real ? { maxCalls: MAX_CALLS.script } : {}),
      rubric: false,
      bookJudge: false,
      pairwise: false,
      onChapter: (x) => void (personas.includes(key) && samples.push(x)),
      onBook: (x) => void books.push(x),
    });
  }
  const picked = pickSamples(samples, args.chapters ?? 6);
  console.log(`Калибровка: ${picked.length} глав × ${args.repeats ?? 3} повтора, попарный судья ${r.pairwiseModel ?? r.judgeModel}, рубрика и книга — ${r.judgeModel}; оценщик книги — ${books.length} книг × ${args.repeats ?? 3}`);
  const { calibration: base, rows } = await measureCalibration(r.judge.ai, picked, { repeats: args.repeats ?? 3, judge: r.pairwiseModel ?? r.judgeModel, measuredAt: new Date().toISOString(), run: process.env.RUN_URL });
  for (const e of [...new Set(rows.flatMap((x) => x.errors))].slice(0, 6)) console.log(`  ⚠️ ${e.slice(0, 500)}`);
  const bookCal = await measureBookCalibration(r.judge.ai, books, { repeats: args.repeats ?? 3 });
  for (const e of [...new Set(bookCal.rows.flatMap((x) => x.errors))].slice(0, 4)) console.log(`  ⚠️ оценщик книги: ${e.slice(0, 300)}`);
  const calibration: FullCalibration = { ...base, ...(bookCal.book ? { book: bookCal.book } : {}) };
  const md = [renderCalibration(calibration, rows), ...renderBookCalibration(bookCal.book, bookCal.rows)].join("\n");
  writeReport(args, md, null, { mode: "calibrate", calibration, rows, bookRows: bookCal.rows });
  // локально (не в CI) — сразу в файл репозитория: остаётся закоммитить
  if (r.real && calibration.source === "measured" && !process.env.CI) {
    writeFileSync(CALIBRATION_FILE, JSON.stringify(calibration, null, 2) + "\n", "utf8");
    console.log(`→ ${CALIBRATION_FILE}`);
  }
  console.log(`Шум судьи: σ ${calibration.sd.toFixed(2)}, вердикт менялся у ${Math.round(calibration.flipShare * 100)} % глав`);
  return 0;
}

/**
 * Матрица Actions (scripts/eval-matrix/merge.ts): задачи личностей с --mode пишут результаты книг в <parts>/<личность>.json;
 * здесь — один отчёт по ним той же функцией buildQualityReport, без вызовов ИИ. Возвращает null, если в папке нет
 * результатов ОТК (прогон без --mode — отчёт собирает прежний путь), иначе код выхода: 1 — каких-то личностей нет.
 */
export function mergeOtkParts(o: { parts: string; out: string; json: string; order?: readonly string[] }): number | null {
  if (!existsSync(o.parts)) return null;
  const results = readResults(o.parts).filter((r) => (r as { version?: unknown } | null)?.version !== undefined);
  if (!results.length) return null;
  const got = new Set(results.map((r) => (r as { persona?: string }).persona ?? ""));
  const missing = (o.order ?? []).filter((p) => !got.has(p));
  const label = (results[0] as { variant?: string }).variant;
  const report = buildQualityReport(results, { calibration: loadCalibration(), label: `матрица${label ? ` · ${label}` : ""}`, commit: process.env.GITHUB_SHA ?? (results[0] as { commit?: string }).commit, runUrl: process.env.RUN_URL });
  const warn = missing.length ? `> 🔴 **Нет личностей: ${missing.join(", ")}** — их задачи матрицы упали или отменены; вердикт ниже — без них.\n\n` : "";
  const html = o.out.replace(/\.md$/, "") + ".html";
  for (const f of [o.out, o.json, html]) mkdirSync(path.dirname(f), { recursive: true });
  const diags = readDiag(o.parts);
  writeFileSync(o.out, warn + withDiag(report.markdown, diags, readPieces(o.parts)) + (report.rejected.length ? `\n\nОтброшено: ${report.rejected.join("; ")}` : ""), "utf8");
  writeFileSync(html, report.html, "utf8");
  writeFileSync(o.json, JSON.stringify({ mode: "matrix", verdict: report.verdict, gates: report.gates, slide: report.slide, ...(missing.length ? { missing } : {}), results }, null, 2), "utf8");
  console.log(report.verdictText);
  for (const row of report.gate.rows.filter((x) => x.criterion.eval.gate)) console.log(`${row.status === "pass" ? "🟢" : row.status === "fail" ? "🔴" : "⚪"} ${row.criterion.title}: ${row.metric.text}`);
  const diagLog = renderDiagLog(diags);
  if (diagLog) console.log(`\n${diagLog}\n`);
  console.log(`личностей ${got.size}${missing.length ? `, нет: ${missing.join(", ")}` : ""} → ${o.out}`);
  return missing.length ? 1 : 0;
}

export async function runOtkMode(args: OtkCliArgs): Promise<number> {
  if (args.mode === "rescore") return rescore(args);
  if (args.mode === "ab") return ab(args);
  if (args.mode === "calibrate") return calibrate(args);
  return runBooks(args);
}

export type { Calibration };
