// eval порога и объёма сказок (#466, docs/v2/TALES.md §4.3): сказка по 3 / 5 / 8 главам на тестовых личностях.
//   npx tsx scripts/eval-tales.ts                                   # mock: бесплатно (числа не показательны)
//   AI_MODE=gemini npx tsx scripts/eval-tales.ts --label "до" --out eval-out/tales.md --json eval-out/tales.json
// Вручную в Actions: eval → Run workflow → tales ✓ (personas — тестовые личности: saule, lyudmila, nikolai, oksana).
// Истории — ответы из таблиц + edit как в конвейере (кэш eval общий с eval сборщика); вызовов tale — по одному на объём.
// #541: «Сказку 2.0» после проверок без ИИ читает оценщик сюжета (шаг judge, eval/judge.tale.md) — «сказка с одной целью
// героя или пересказ жизни?». Модель оценщика — не та, что писала сказку: маршрут judge здесь Flash-Lite → Flash, а
// модель автора исключается вызовом (в eval сказку пишет Flash, как в продукте, запасной — Flash-Lite). --no-judge — без него.
// #614: «Сказка 2.0» пишется в два вызова, как в продукте, — план (tale_plan) → проверка кодом → один повтор → текст по
// плану (tale_v2); в отчёте первым разделом — «Ворота #614». Повторный прогон «шум оценщика»: --judge-fresh или метка
// прогона со словами «без кэша оценщика» (Actions → eval → tales ✓, поле label) — сказки из кэша, оценщик заново.
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";
import { instrument } from "@/eval/quality";
import { listPersonas, loadPersona } from "@/eval/sim/persona";
import { REPORTS_DIR } from "@/eval/sim/report";
import { EvalStore, evalFlash, evalFlashLite, evalOpenai } from "@/eval/store";
import { renderTaleReport, runTale2Volumes, runTaleVolumes, tale2Gates, TALE2_SECTION_VOLUMES, TALE_VOLUMES, taleCost, type TaleEvalSummary } from "@/eval/tales";
import { DEFAULT_PROVIDERS } from "@/lib/ai/config";
import { estimateCostUsd } from "@/lib/ai/util";
import { createRouter, type AiRouter } from "@/lib/ai/router";
import { getAiMode } from "@/lib/env";
import type { BookLang } from "@/lib/types";

async function main() {
  const { values } = parseArgs({
    options: {
      personas: { type: "string" },
      volumes: { type: "string" },
      // «Сказка 2.0»: объёмы в разделах карты жизни (по умолчанию 3,5,8); skip-v2 / skip-little — только один из двух прогонов
      sections: { type: "string" },
      "skip-v2": { type: "boolean", default: false },
      "skip-little": { type: "boolean", default: false },
      // #541: без оценщика сюжета — «биография в масках» по словам этапов жизни, как раньше
      "no-judge": { type: "boolean", default: false },
      // #614: оценщик сюжета мимо кэша — повторный прогон на тех же сказках показывает шум оценщика. В Actions формы
      // для флага нет: то же включает метка прогона со словами «без кэша оценщика» (поле label)
      "judge-fresh": { type: "boolean", default: false },
      label: { type: "string", default: "до" },
      // Л9b (#1431): язык сказки (kk | en | uk | ko) — как у книги без русского; нет — по-русски, как раньше
      lang: { type: "string" },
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
  const sections = values.sections ? values.sections.split(",").map(Number) : [...TALE2_SECTION_VOLUMES];
  const judgeFresh = values["judge-fresh"] || /без кэша оценщика/i.test(values.label ?? "");

  const storeOpts = {
    routesFile: process.env.EVAL_ROUTES_FILE?.trim() || undefined,
    cacheFile: process.env.EVAL_CACHE_FILE?.trim() || undefined,
    model: process.env.EVAL_MODEL?.trim() || undefined,
  };
  // #541: оценщик сюжета — Flash-Lite, запасной Flash (модели прода); автора сказки роутер исключит (avoidModels)
  const prod = new EvalStore({ routesFile: storeOpts.routesFile }).prodRoutes;
  const judges = [evalFlashLite(prod), evalFlash(prod)].filter((e) => e !== undefined);
  const store = new EvalStore({ ...storeOpts, ...(judges.length === 2 && !storeOpts.model ? { routes: { judge: judges } } : {}) });
  const pace = real ? { minIntervalMs: Number(process.env.EVAL_MIN_INTERVAL_MS ?? 6500), retryAfterMs: Number(process.env.EVAL_RETRY_WAIT_MS ?? 65_000) } : {};
  const router = createRouter({ store });
  // кто написал последнюю «Сказку 2.0». Ответ из кэша — автора в кэше нет: считаем, что писала первая модель маршрута
  // tale_v2 (Flash, как в продукте), иначе в повторном прогоне «шум оценщика» сказку мог бы оценить её же автор (#614:
  // в прогоне 46981336758 часть сказок из кэша оценил Flash — и «опора неверна» выросла с 0 до 5 страниц)
  const defaultWriter = real ? (evalFlash(prod)?.model ?? null) : null;
  let tale2Writer: string | null = null;
  const tap = (async (step, input, opts) => {
    const res = await router.runWithMeta(step, input, opts);
    if (step === "tale_v2") tale2Writer = res.provider === "mock" ? null : res.cached ? defaultWriter : res.model;
    return res;
  }) as AiRouter["runWithMeta"];
  const inst = instrument({ runWithMeta: tap }, pace);
  // #675: «следующая модель» оценщика сюжета. Основной роутер — только Gemini (AI_MODE=gemini), а Flash — автор сказки:
  // после «не JSON» у Flash-Lite спросить было некого. Свой роутер в режиме auto с маршрутом Flash-Lite → Flash → модель
  // OpenAI прода (как оценщик сборщика в scripts/eval-assembler.ts); свой файл кэша и свой потолок расходов.
  // Нет OPENAI_API_KEY — роутера нет, повторы идут как раньше.
  const judgeOpenai = real && process.env.OPENAI_API_KEY?.trim() ? evalOpenai(prod) : undefined;
  let judgeNext: ReturnType<typeof instrument> | null = null;
  if (judgeOpenai && judges.length === 2) {
    const cacheFile = storeOpts.cacheFile ? path.join(path.dirname(storeOpts.cacheFile), "tales-judge-next.json") : undefined;
    const nextStore = new EvalStore({ routesFile: storeOpts.routesFile, cacheFile, routes: { judge: [...judges, judgeOpenai] } });
    // оценка сюжета ≈ $0,01; следующая модель нужна считаным сказкам — потолок $2 на прогон
    nextStore.providers.openai = { ...DEFAULT_PROVIDERS.openai, daily_budget_usd: 2, monthly_budget_usd: 2, cooldown_minutes: 0 };
    judgeNext = instrument(createRouter({ store: nextStore, mode: () => "auto" }), pace);
  }
  console.log(`Оценщик сюжета, следующая модель после «не JSON»: ${judgeNext ? judgeOpenai!.model : "нет (нет OPENAI_API_KEY) — повторы той же моделью"}`);
  console.log(`Режим ИИ: ${mode}; личности: ${personas.join(", ")}; объёмы: ${volumes.join(" / ")}`);

  const lang = values.lang?.trim() || undefined;
  if (lang && !["kk", "en", "uk", "ko"].includes(lang)) throw new Error(`--lang ${lang}: язык сказки — kk, en, uk или ko`);
  const langOpt = lang ? { lang: lang as BookLang } : {};
  const summary: TaleEvalSummary = { startedAt: new Date().toISOString(), mode, label: lang ? `${values.label!} · сказка: ${lang}` : values.label!, commit: process.env.GITHUB_SHA, models: [], personas: [] };
  for (const key of personas) {
    const persona = loadPersona(key);
    const r = values["skip-little"] ? { runs: [], available: 0, errors: [] } : await runTaleVolumes({ persona, ai: inst.ai, volumes, ...langOpt });
    // «Сказка 2.0» (prompts/tale_v2.md): порог в разделах и историях — те же истории (кэш edit общий)
    const r2 = values["skip-v2"] ? null : await runTale2Volumes({ persona, ai: inst.ai, volumes: sections, judge: !values["no-judge"], judgeFresh, writer: () => tale2Writer, ...langOpt, ...(judgeNext ? { judgeNextAi: judgeNext.ai } : {}) });
    summary.personas.push({ key, ...r, errors: [...r.errors, ...(r2?.errors ?? [])], ...(r2 ? { runs2: r2.runs, sections: r2.sections } : {}) });
    for (const run of r2?.runs ?? []) {
      console.log(`${key} × ${run.sections} разделов (${run.stories} историй), «Сказка 2.0»: ${run.error ? `⚠️ ${run.error}` : `план ${run.plan ? (run.plan.passed ? (run.plan.retried ? "прошёл после повтора" : "прошёл") : "не прошёл") : "—"}, ${run.pages.length} стр., без опоры ${run.unanchored}, флажков ${run.issues.length}, повторы ${run.repeats}, сюжет ${run.judge ? `${run.judge.plot} из 5` : "не оценён"}`}`);
    }
    for (const run of r.runs) {
      console.log(`${key} × ${run.chapters}: ${run.error ? `⚠️ ${run.error}` : `${run.pages.length} стр., флажков ${run.issues.length}, повторы ${run.repeats}, покрытие ${Math.round(run.coverage * 100)} %`}`);
    }
    if (!r.runs.length) console.log(`${key}: готовых глав ${r.available} — мало для ${Math.min(...volumes)}`);
  }
  summary.models = inst.models("tale");
  summary.models2 = inst.models("tale_v2");
  summary.modelsPlan = inst.models("tale_plan");
  summary.judgeModels = [...new Set([...inst.models("judge"), ...(judgeNext?.models("judge") ?? [])])];
  // себестоимость текста: настоящие токены ответов этого прогона × платный прайс модели (в eval ключ может быть бесплатным)
  summary.cost = taleCost(store.usage, (model, usage) => estimateCostUsd(model, true, usage));
  mkdirSync(REPORTS_DIR, { recursive: true });
  const out = values.out ?? path.join(REPORTS_DIR, `tales-${summary.startedAt.slice(0, 10)}.md`);
  const json = values.json ?? out.replace(/\.md$/, "") + ".json";
  for (const f of [out, json]) mkdirSync(path.dirname(f), { recursive: true });
  writeFileSync(out, renderTaleReport(summary), "utf8");
  writeFileSync(json, JSON.stringify({ ...summary, steps: inst.steps() }, null, 2), "utf8");
  console.log(`→ ${out}`);
  // #614: ворота PR — в лог и в код выхода не идут (отчёт читает человек: один прогон + повтор без кэша оценщика)
  const gates = tale2Gates(summary.personas);
  for (const g of gates?.gates ?? []) console.log(`${g.ok === null ? "⚪" : g.ok ? "✅" : "🔴"} ${g.name}: ${g.now} (цель ${g.target})`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
