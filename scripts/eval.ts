// Оценка качества по симулятору (I11).
//   npm run eval                                    # 3 персонажа × профили по умолчанию, mock — бесплатно
//   npm run eval -- --personas kim,pak --behaviors one-word,long --questions 4 --max-calls 24
//   npm run eval -- --compare eval/reports/before.json --label "после V1" --comment comment.md
// Пишет eval/reports/<дата>.md и <дата>.json (или --out / --json). Как читать — eval/README.md.
// Реальный режим: GEMINI_API_KEY в .env.local и AI_MODE=gemini|auto. Лимит — --max-calls запросов на прогон
// (по умолчанию 24) и --total-max на весь запуск (по умолчанию 150): квота Gemini ~500/сутки общая с продом.
import { asrCasesLine } from "@/eval/asr-cases";
import { renderAsrV2Cases } from "@/eval/asr-v2-cases";
import { renderEditAsrCases, renderEditAsrFull, runEditAsrCases } from "@/eval/edit-asr-cases";
import { renderEditCases, renderEditCasesFull, runEditCases } from "@/eval/edit-v2-cases";
import { SPINE_PERSONAS, renderSpineEval, runSpineEval } from "@/eval/interview-spine";
import { loadKkTerms, renderKkTermCases, runKkTermCases, saveKkTerms } from "@/eval/kk-term-cases";
import { langPathsFile, runLangPathsEval, saveLangPaths } from "@/eval/lang-paths-cli";
import { renderLangTalkCases, runLangTalkCases } from "@/eval/lang-talk-cases";
import { loadTranslateCases, renderTranslateCases, runTranslateCases, saveTranslateCases, translateCaseLangs, translateCasesFor } from "@/eval/translate-cases";
import { execFileSync } from "node:child_process";
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";
import { DEFAULT_MAX_CALLS } from "@/eval/sim/budget";
import { BEHAVIORS, listPersonas, loadPersona, resolveBehavior } from "@/eval/sim/persona";
import { REPORTS_DIR } from "@/eval/sim/report";
import { runSimulation } from "@/eval/sim/run";
import { reviewSetItems, type ReviewSetFile } from "@/eval/reviews/format";
import { goldenCheckDetailed } from "@/eval/reviews/golden-check";
import { EvalStore } from "@/eval/store";
import { chooseBackMode, koryoGlossary } from "@/eval/kr-check";
import { COMMENT_MARKER, evaluateRun, instrument, QUALITY_CALLS, renderEvalReport, renderPrComment, summarize, type EvalSummary, type RunMetrics } from "@/eval/quality";
import { promptPath } from "@/lib/ai/prompts";
import { createRouter } from "@/lib/ai/router";
import { AI_STEPS } from "@/lib/ai/types";
import { sha256 } from "@/lib/ai/util";
import { getAiMode } from "@/lib/env";

const REAL_MAX_CALLS = 24;
const TOTAL_MAX = 150;

function loadLocalEnv() {
  // Ключи — только из своего .env.local; в лог их не печатаем.
  for (const f of [".env.local", ".env"]) {
    const p = path.join(process.cwd(), f);
    if (existsSync(p)) process.loadEnvFile(p);
  }
}

function usage(msg?: string): never {
  if (msg) console.error(`Ошибка: ${msg}`);
  console.error(
    [
      "Использование: npm run eval -- [--personas kim,pak,tsoi] [--behaviors default|all|<профиль,…>] [--questions N]",
      "                               [--max-calls N] [--total-max N] [--out file.md] [--json file.json]",
      "                               [--compare before.json] [--label текст] [--comment file.md] [--link url]",
      "                               [--review-set eval/reviews/sets/<имя>.json] [--review-pair ru-ko|ru-kk]   # #232 / #257: главы → набор для носителей",
      "                               [--fewer-calls]   # #275: интервью в режиме «меньше вызовов» (#105 п. 1–2, флаг lang_kk)",
      "                               [--golden-pair ru-kk] [--golden-json golden.json]   # #355: золотой набор одной пары + вердикты в JSON",
      "                               [--edit-v2]   # #426: + прогон с флагом book_assembler (edit v2) и кейсы Сәуле #408",
      "                               [--interview-spine] [--spine-max-calls N] [--spine-blocks roots,love]   # #446: интервью по костяку на тестовых личностях",
      `Персонажи: ${listPersonas().join(", ")}`,
      `Профили: default (у каждого персонажа свои), all (все по очереди, только mock), ${BEHAVIORS.join(", ")}`,
    ].join("\n"),
  );
  process.exit(2);
}

function intOpt(v: string | undefined, name: string, min: number): number | undefined {
  if (v === undefined || v === "") return undefined;
  const n = Number(v);
  if (!Number.isInteger(n) || n < min) usage(`--${name} должно быть целым ≥ ${min}`);
  return n;
}

/**
 * #426: блок «edit v2 (флаг book_assembler): выкл → вкл» — по --edit-v2 или сам, когда PR меняет edit (prompts/edit*.md,
 * lib/pipeline/edit-v2.ts, steps/edit.ts). Только в прогоне «после» (--comment) и если есть prompts/edit.v2.md.
 */
function editV2Wanted(explicit: boolean): boolean {
  if (!existsSync(promptPath("edit", process.cwd(), "v2")) || !promptPath("edit", process.cwd(), "v2").endsWith("edit.v2.md")) return false;
  if (explicit) return true;
  const base = process.env.BASE_REF?.trim();
  if (!base) return false;
  try {
    const files = execFileSync("git", ["diff", "--name-only", `origin/${base}...HEAD`], { encoding: "utf8" });
    // #468: и когда PR меняет защиту корейского с флагом (годы, старшинство) — блок покажет KR «флаг выкл → вкл»
    return /^(prompts\/edit[^/]*\.md|prompts\/translate\.retry\.md|lib\/pipeline\/edit-v2\.ts|lib\/pipeline\/ko-guard\.ts|lib\/pipeline\/steps\/(edit|translate)\.ts|eval\/edit-(v2|asr)-cases\.ts)$/m.test(files);
  } catch {
    return false;
  }
}

/**
 * #446: блок «интервью по костяку (флаг book_assembler)» на тестовых личностях — по --interview-spine или сам, когда PR меняет
 * интервью (prompts/next_question*.md, prompts/completeness*.md, lib/interview/**, content/questions/spine.ts). Только в
 * прогоне «после» (--comment) и если в дереве есть prompts/next_question.v2.md (в дереве «до» из базовой ветки его нет).
 */
function interviewSpineWanted(explicit: boolean): boolean {
  if (!promptPath("next_question", process.cwd(), "v2").endsWith("next_question.v2.md")) return false;
  if (explicit) return true;
  const base = process.env.BASE_REF?.trim();
  if (!base) return false;
  try {
    const files = execFileSync("git", ["diff", "--name-only", `origin/${base}...HEAD`], { encoding: "utf8" });
    return /^(prompts\/(next_question|completeness)[^/]*\.md|lib\/interview\/[^/]+\.ts|content\/questions\/spine\.ts|eval\/interview-spine\.ts)$/m.test(files);
  } catch {
    return false;
  }
}

function promptVersions(): Record<string, string> {
  const out: Record<string, string> = {};
  for (const step of AI_STEPS) {
    const file = promptPath(step);
    if (existsSync(file)) out[step] = sha256(readFileSync(file, "utf8")).slice(0, 12);
  }
  return out;
}

async function main() {
  const { values } = parseArgs({
    options: {
      personas: { type: "string" },
      behaviors: { type: "string", default: "default" },
      questions: { type: "string" },
      "max-calls": { type: "string" },
      "total-max": { type: "string" },
      out: { type: "string" },
      json: { type: "string" },
      compare: { type: "string" },
      label: { type: "string", default: "" },
      comment: { type: "string" },
      link: { type: "string" },
      // #232: главы прогона → набор для ссылок носителей (eval/reviews/sets/<имя>.json)
      "review-set": { type: "string" },
      // #257: пара набора — ru-ko (перевод на корейский) или ru-kk (перевод ru → kk; рассказ по-казахски не берём)
      "review-pair": { type: "string", default: "ru-ko" },
      // #275: режим «меньше вызовов» в симуляторе — сравнить на eval с обычным
      "fewer-calls": { type: "boolean", default: false },
      // #355: PR quality/<пара>-… — золотой набор только своей пары; --golden-json — вердикты по абзацам (quality_proposals)
      "golden-pair": { type: "string" },
      "golden-json": { type: "string" },
      // #426: персонажи ещё раз с флагом book_assembler (edit v2) + кейсы Сәуле #408 — блок «выкл → вкл» в комментарии
      "edit-v2": { type: "boolean", default: false },
      // #446: интервью по костяку на тестовых личностях saule, lyudmila, nikolai, oksana — блок в комментарии
      "interview-spine": { type: "boolean", default: false },
      // #446: лимит вызовов ИИ на личность в блоке интервью по костяку (по умолчанию 40) и главы (по умолчанию roots)
      "spine-max-calls": { type: "string" },
      "spine-blocks": { type: "string" },
      help: { type: "boolean", short: "h", default: false },
    },
    strict: true,
  });
  if (values.help) usage();

  loadLocalEnv();
  const mode = getAiMode();
  const real = mode !== "mock";

  const reviewPair = values["review-pair"].trim();
  if (reviewPair !== "ru-ko" && reviewPair !== "ru-kk") usage("--review-pair: ru-ko или ru-kk");
  const fewerCalls = values["fewer-calls"];

  const known = listPersonas();
  const personas = values.personas ? values.personas.split(",").map((s) => s.trim()).filter(Boolean) : known;
  for (const p of personas) if (!known.includes(p)) usage(`нет персонажа «${p}»`);

  const b = values.behaviors.trim();
  if (b === "all" && real) usage("--behaviors all в реальном режиме съест квоту: перечислите 1–2 профиля");
  const behaviorKeys: (string | undefined)[] = b === "default" ? [undefined] : b === "all" ? [...BEHAVIORS] : b.split(",").map((s) => s.trim());

  const maxQuestions = intOpt(values.questions, "questions", 1);
  const maxCalls = intOpt(values["max-calls"], "max-calls", 5 + QUALITY_CALLS) ?? (real ? REAL_MAX_CALLS : undefined);
  const totalMax = intOpt(values["total-max"], "total-max", 1) ?? TOTAL_MAX;
  const runsCount = personas.length * behaviorKeys.length;
  if (real && maxCalls! > DEFAULT_MAX_CALLS) usage(`--max-calls не больше ${DEFAULT_MAX_CALLS} на прогон`);
  if (real && runsCount * maxCalls! > totalMax) {
    usage(`${runsCount} прогонов × ${maxCalls} запросов = ${runsCount * maxCalls!} > --total-max ${totalMax}. Уменьшите --max-calls или число прогонов.`);
  }

  const store = new EvalStore({
    routesFile: process.env.EVAL_ROUTES_FILE?.trim() || undefined,
    cacheFile: process.env.EVAL_CACHE_FILE?.trim() || undefined,
    model: process.env.EVAL_MODEL?.trim() || undefined,
  });
  // Бесплатный Gemini: ~15 запросов в минуту → пауза 6,5 с (≈ 9/мин, как в sim) между настоящими вызовами и повтор после 429.
  const interval = Number(process.env.EVAL_MIN_INTERVAL_MS ?? 6500);
  const inst = instrument(createRouter({ store }), real ? { minIntervalMs: interval, retryAfterMs: Number(process.env.EVAL_RETRY_WAIT_MS ?? 65_000) } : {});
  // #231: обратный перевод kk → ru — другим провайдером, чем перевод (как kr-check): OpenAI, нет ключа — Gemini
  const backMode = real ? chooseBackMode(process.env) : "mock";
  // #276: свой маршрут — модели провайдера обратного перевода (общий store свёл бы translate к Flash-Lite); кэш — в памяти
  const backStore = backMode === "mock" ? store : new EvalStore({ routesFile: process.env.EVAL_ROUTES_FILE?.trim() || undefined, back: backMode });
  const backAi = createRouter({ store: backStore, mode: () => backMode });
  if (fewerCalls) console.log("Интервью: режим «меньше вызовов» (#105 п. 1–2)");
  console.log(`Режим ИИ: ${mode}${real ? `, до ${maxCalls} запросов на прогон, ${runsCount} прогонов` : " (бесплатно, оценка не показательна)"}`);
  if (store.cachedAtStart) console.log(`Кэш ответов: ${store.cachedAtStart} записей`);

  // Правила корейского без ИИ (#103): скобки, глоссарий (content/packs/koryo/glossary.ts, #381), стиль.
  const glossary = koryoGlossary();

  const reviewItems: ReviewSetFile["items"] = [];
  // #257: версия промпта перевода в наборе носителей — ru → ko (translate) и ru → kk (translate.kk)
  const kkPrompt = promptPath("translate", process.cwd(), "kk");
  const versions = { ...promptVersions(), ...(existsSync(kkPrompt) ? { "translate.kk": sha256(readFileSync(kkPrompt, "utf8")).slice(0, 12) } : {}) };
  // #426: с флагом — те же персонажи, edit v2 (интервью — из кэша); без флага — как в проде
  const runAll = async (bookAssembler: boolean): Promise<RunMetrics[]> => {
    const runs: RunMetrics[] = [];
    for (const key of personas) {
      const persona = loadPersona(key);
      for (const bk of behaviorKeys) {
        const behavior = resolveBehavior(persona, bk);
        const t0 = performance.now();
        const sim = await runSimulation({
          persona,
          behavior,
          maxQuestions,
          maxCalls: maxCalls === undefined ? undefined : maxCalls - QUALITY_CALLS,
          ai: inst.ai,
          mode,
          fewerCalls,
          bookAssembler,
        });
        if (!bookAssembler) for (const item of reviewSetItems(persona.key, sim.chapters, reviewPair, versions)) reviewItems.push(item);
        // #426: главы с флагом — в лог (вымышленные персонажи): было (ответы) / стало (текст), чтобы читать голос глазами
        if (bookAssembler) {
          for (const c of sim.chapters.filter((x) => x.text_ru)) {
            console.log(`::group::[book_assembler] ${key} · ${c.title ?? ""}\n— ответы:\n${c.transcript}\n— текст:\n${c.text_ru}\n::endgroup::`);
          }
        }
        const m = await evaluateRun({ sim, ai: inst.ai, models: inst.models, mock: !real, wallMs: 0, glossary, backAi });
        m.wallMs = performance.now() - t0;
        runs.push(m);
        console.log(
          `${bookAssembler ? "[book_assembler] " : ""}${key}${behavior ? ` [${behavior}]` : ""}: голос ${m.voiceAvg?.toFixed(2) ?? "—"}, факты ✅${m.facts.found} ⚠️${m.facts.distorted} ❌${m.facts.lost}, ` +
            `уточнений/вопрос ${m.followupsAvg.toFixed(2)}, KR смысл ${m.meaningAvg?.toFixed(1) ?? "—"} флажков ${m.krMajor}/${m.krMinor}, ИИ ${m.aiCalls}`,
        );
        if (m.kk) console.log(`  казахский ${m.kk.direction}: глав ${m.kk.chapters}, флажков ${m.kk.major}/${m.kk.minor}${m.kk.backFacts ? `, факты после обратного перевода ✅${m.kk.backFacts.found} ⚠️${m.kk.backFacts.distorted} ❌${m.kk.backFacts.lost}` : ""}`);
        for (const e of m.errors) console.log(`  ⚠️ ${e.slice(0, 400)}`);
      }
    }
    return runs;
  };
  const runs = await runAll(false);

  const summary = summarize(runs, {
    mode,
    label: fewerCalls ? `${values.label ? `${values.label} · ` : ""}меньше вызовов (#105)` : values.label,
    commit: process.env.GITHUB_SHA,
    steps: inst.steps(),
    promptVersions: promptVersions(),
  });
  const before = values.compare ? (JSON.parse(readFileSync(values.compare, "utf8")) as EvalSummary) : undefined;

  const date = summary.startedAt.slice(0, 10);
  mkdirSync(REPORTS_DIR, { recursive: true });
  const out = values.out ?? path.join(REPORTS_DIR, `${date}.md`);
  const json = values.json ?? out.replace(/\.md$/, "") + ".json";
  mkdirSync(path.dirname(out), { recursive: true });
  mkdirSync(path.dirname(json), { recursive: true });
  writeFileSync(out, renderEvalReport(summary, before), "utf8");
  writeFileSync(json, JSON.stringify(summary, null, 2), "utf8");
  // #479: термины ru → kk («трудармия») — в обоих прогонах, когда есть serik (eval добавляет его сам на PR с казахскими промптами)
  // #668: только термины — кейсы правил перевода ниже, своим файлом «до»
  const kkTerms = personas.includes("serik") ? await runKkTermCases(inst.ai, { real, rules: false }) : undefined;
  if (kkTerms) saveKkTerms(json, kkTerms);
  // #668: кейсы правил перевода (#318 #319 #393) — в обоих прогонах на любом PR, по вторым языкам книг личностей:
  // kim / pak / tsoi → ko (PR с одним translate.ko.md раньше их не запускал), serik → kk. Из кэша — 0 вызовов.
  const caseLangs = translateCaseLangs(personas.map((k) => loadPersona(k)));
  const trCases = caseLangs.length ? await runTranslateCases(inst.ai, { real, cases: translateCasesFor(caseLangs) }) : undefined;
  if (trCases) saveTranslateCases(json, trCases);
  if (values.comment) {
    writeFileSync(values.comment, renderPrComment(summary, before, { link: values.link }), "utf8");
    if (kkTerms) {
      const block = renderKkTermCases(kkTerms, loadKkTerms(values.compare));
      appendFileSync(values.comment, `\n${block}\n`, "utf8");
      appendFileSync(out, `\n\n${block}\n`, "utf8");
      console.log(block);
    }
    if (trCases?.length) {
      const block = renderTranslateCases(trCases, loadTranslateCases(values.compare));
      appendFileSync(values.comment, `\n${block}\n`, "utf8");
      appendFileSync(out, `\n\n${block}\n`, "utf8");
      console.log(block);
    }
    // Л2b-2 (#1305, флаг book_any_lang): набор «Языки двумя путями» — глава на языке рассказа против главы через русский
    // (eval/lang-paths.ts), только в прогоне «после». Свои роутеры и свой кэш; из кэша — 0 вызовов. Не уложились во
    // время — главы «не успели», повтор продолжит из кэша. EVAL_LANG_PATHS=0 — набор не идёт.
    if (process.env.EVAL_LANG_PATHS?.trim() !== "0") {
      try {
        const lp = await runLangPathsEval({ maxMinutes: Number(process.env.EVAL_LANG_PATHS_MAX_MIN ?? 12) });
        saveLangPaths(langPathsFile(json), lp.report);
        appendFileSync(values.comment, `\n---\n\n${lp.block}\n`, "utf8");
        appendFileSync(out, `\n\n---\n\n${lp.block}\n`, "utf8");
      } catch (e) {
        const line = `### 🌐 Языки двумя путями\n\n🔴 набор не отработал: ${e instanceof Error ? e.message : String(e)}`.slice(0, 400);
        appendFileSync(values.comment, `\n---\n\n${line}\n`, "utf8");
        console.log(line);
      }
    }
    // #232: строка «Носители: ближе N / дальше M» — сверка с золотым набором eval/golden (только в прогоне «после»)
    const gp = values["golden-pair"]?.trim();
    const detailed = real ? await goldenCheckDetailed({ ai: inst.ai, ...(gp ? { pairs: [gp] } : {}) }) : [];
    const golden = detailed.map((r) => r.line);
    if (golden.length) appendFileSync(values.comment, `\n${golden.join("\n")}\n`, "utf8");
    // #418: кейсы «слово семьи сохранено» (смешанная речь kz / ua) — без аудио и без ИИ, 🟢 / 🟡
    const asr = asrCasesLine();
    appendFileSync(values.comment, `\n${asr}\n`, "utf8");
    console.log(asr);
    // Л2a (#1279): мостик и уточнение на языке рассказа (kk, ko, en, uk) — только «после» (у базовой ветки дополнений
    // <шаг>.<язык>.md нет), 8 вызовов completeness из кэша eval; в mock — «не проверено». 🟢 / 🟡, без 🔴
    const langTalk = renderLangTalkCases(await runLangTalkCases(inst.ai, { real }));
    appendFileSync(values.comment, `\n${langTalk}\n`, "utf8");
    appendFileSync(out, `\n\n${langTalk}\n`, "utf8");
    console.log(langTalk);
    // asr_v2: ошибки расшифровки со staging 05.12 — до (флаг выкл) → живая с контекстом → книжная, без аудио и без ИИ
    const asrV2 = renderAsrV2Cases();
    appendFileSync(values.comment, `\n${asrV2}\n`, "utf8");
    appendFileSync(out, `\n\n${asrV2}\n`, "utf8");
    console.log(asrV2);
    // #426: флаг book_assembler (edit v2) — те же персонажи «выкл → вкл» и кейсы Сәуле #408
    if (editV2Wanted(values["edit-v2"])) {
      const block: string[] = ["", "---", "", "### 🧪 Флаг book_assembler: edit v2 (#426) — выкл → вкл", ""];
      if (real && runsCount * 2 * maxCalls! > totalMax) {
        block.push(`⚠️ Прогон с флагом пропущен: ${runsCount} × 2 × ${maxCalls} > --total-max ${totalMax}.`);
      } else {
        const runsV2 = await runAll(true);
        const v2 = summarize(runsV2, { mode, label: "book_assembler", commit: process.env.GITHUB_SHA, steps: inst.steps(), promptVersions: promptVersions() });
        const label = { ...summary, label: "флаг выкл" };
        const table = renderPrComment({ ...v2, label: "флаг вкл" }, label, {})
          .replace(COMMENT_MARKER, "")
          .replace(/^### 📊 Оценка качества промптов.*$/m, "Персонажи: «до» — флаг выключен (как прод), «после» — с флагом, тот же коммит.");
        block.push(table.trim());
        if (json) writeFileSync(json.replace(/\.json$/, "") + ".book_assembler.json", JSON.stringify(v2, null, 2), "utf8");
        // главы и комментарии судьи с флагом — в отчёт (summary и лог «report.md»): артефакты агенту недоступны
        appendFileSync(out, `\n\n<details><summary>🧪 Флаг book_assembler: полный отчёт</summary>\n\n${renderEvalReport({ ...v2, label: "флаг вкл" }, { ...summary, label: "флаг выкл" })}\n</details>\n`, "utf8");
        const t = v2.totals;
        console.log(`[book_assembler] голос ${t.voiceAvg?.toFixed(2) ?? "—"}, искажено ${t.distorted}, потеряно при сборке ${t.lostInEditing}`);
      }
      const cases = await runEditCases(inst.ai, { real });
      const casesBlock = renderEditCases(cases);
      block.push("", casesBlock);
      appendFileSync(values.comment, `${block.join("\n")}\n`, "utf8");
      appendFileSync(out, `\n${block.join("\n")}\n\n<details><summary>Кейсы Сәуле: тексты</summary>\n\n${renderEditCasesFull(cases)}\n</details>\n`, "utf8");
      console.log(casesBlock);
      // Флаг asr_v2: ошибки распознавания — те же кейсы edit v2 без блока prompts/edit.asr.md и с ним (нет файла — дерево без asr_v2)
      if (existsSync(path.join(process.cwd(), "prompts", "edit.asr.md"))) {
        const asrCases = await runEditAsrCases(inst.ai, { real });
        const asrBlock = renderEditAsrCases(asrCases);
        appendFileSync(values.comment, `\n${asrBlock}`, "utf8");
        appendFileSync(out, `\n${asrBlock}\n<details><summary>Ошибки распознавания: тексты</summary>\n\n${renderEditAsrFull(asrCases)}\n</details>\n`, "utf8");
        console.log(asrBlock);
      }
    }
    // #446: флаг book_assembler — интервью по костяку на тестовых личностях (сценарии из файлов, без ИИ-персонажа)
    if (interviewSpineWanted(values["interview-spine"])) {
      const personas = SPINE_PERSONAS.filter((k) => listPersonas().includes(k)).map((k) => loadPersona(k));
      const blocks = values["spine-blocks"]?.split(",").map((b) => b.trim()).filter(Boolean) as Parameters<typeof runSpineEval>[1]["blocks"];
      const spine = await runSpineEval(inst.ai, { real, personas, maxCalls: intOpt(values["spine-max-calls"], "spine-max-calls", 5) ?? 40, ...(blocks?.length ? { blocks } : {}) });
      const block = renderSpineEval(spine);
      appendFileSync(values.comment, `\n---\n\n${block}\n`, "utf8");
      appendFileSync(out, `\n\n---\n\n${block}\n`, "utf8");
      const red = spine.walks.reduce((n, w) => n + w.check.extra.length + w.check.orderBreaks.length + w.check.windowBreaks.length, 0);
      console.log(`[interview-spine] личностей ${spine.walks.length}, замечаний ${red}, кейсов ${spine.cases.filter((c) => c.ok).length}/${spine.cases.length}, ИИ ${spine.aiCalls}`);
    }
    for (const l of golden) console.log(l);
    if (values["golden-json"]) {
      mkdirSync(path.dirname(values["golden-json"]), { recursive: true });
      writeFileSync(values["golden-json"], JSON.stringify({ real, results: detailed }, null, 2), "utf8");
    }
  }
  if (values["review-set"]) {
    const file = values["review-set"];
    const set: ReviewSetFile = { name: path.basename(file).replace(/\.json$/, ""), pair: reviewPair, created: date, items: reviewItems };
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, JSON.stringify(set, null, 2) + "\n", "utf8");
    console.log(`Набор для носителей: ${reviewItems.length} глав → ${file} (добавьте импорт в eval/reviews/sets/index.ts)${real ? "" : " — mock, тексты заглушки!"}`);
  }

  const t = summary.totals;
  console.log(
    `Итог: голос ${t.voiceAvg?.toFixed(2) ?? "—"}${summary.mock ? " (mock)" : t.voiceOk ? " ✅ ≥ 4" : " ❌ < 4"}, потеряно ${t.lost}, искажено ${t.distorted}, ` +
      `KR флажков ${t.krMajor}/${t.krMinor}, ИИ ${t.aiCalls} → ${path.relative(process.cwd(), out)}`,
  );
}

main().catch((e: unknown) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
