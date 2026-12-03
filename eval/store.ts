// Хранилище роутера для npm run eval (I11): всё в памяти, как в симуляторе, плюс
//   • маршруты: модели прода (EVAL_ROUTES_FILE = JSON {step: providers[]} из ai_routes) или lib/ai/config.ts.
//     Все шаги — только Gemini Flash-Lite (квота ~500/сутки), КРОМЕ back_translate: там порядок как в
//     маршруте (Flash раньше Flash-Lite), чтобы корейский проверяла другая модель, чем переводила;
//     EVAL_MODEL — одна модель для всех шагов, кроме back_translate; #317: у persona_reply после Flash-Lite — запасной Flash;
//   • кэш ответов в файле (EVAL_CACHE_FILE): «до» и «после» в одном запуске и повторные запуски не тратят
//     квоту на шаги, чей промпт и вход не изменились (ключ кэша = шаг + версия промпта + вход).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { DEFAULT_ROUTES, type Route, type RouteEntry } from "@/lib/ai/config";
import { loadPrompt, promptAddenda, promptVariant } from "@/lib/ai/prompts";
import type { AiRouter } from "@/lib/ai/router";
import { MemoryStore } from "@/lib/ai/store";
import { AiUnavailableError, inputSchemas, type AiStep } from "@/lib/ai/types";
import { sha256, stableStringify } from "@/lib/ai/util";

const isFlashLite = (e: RouteEntry) => e.provider === "gemini" && /flash-lite/.test(e.model);

/**
 * Шаги оценки появились позже остальных: пока в прод-ai_routes нет их строк (миграция или ai-models ещё
 * не прошли), берём актуальные модели прода из маршрута translate — модели по умолчанию в коде могут быть
 * уже сняты (HTTP 404). back_translate: сначала Flash (не lite), потом остальное; judge: как есть.
 */
export function deriveEvalSteps(db: Record<string, RouteEntry[] | null>): Record<string, RouteEntry[] | null> {
  const tpl = db.translate ?? db.edit;
  if (!tpl?.length) return db;
  const out = { ...db };
  if (!out.judge?.length) out.judge = tpl;
  // #447: до migrate строки assemble в прод-ai_routes нет — модели прода из translate (evalRoute оставит Flash-Lite)
  if (!out.assemble?.length) out.assemble = tpl;
  // «Сказка 2.0»: до migrate строки tale_v2 в прод-ai_routes нет — модели прода из tale (evalRoute поставит Flash первым)
  if (!out.tale_v2?.length) out.tale_v2 = db.tale ?? tpl;
  // #614: до migrate строки tale_plan в прод-ai_routes нет — те же модели, что у tale_v2 (план и текст пишет одна модель)
  if (!out.tale_plan?.length) out.tale_plan = out.tale_v2;
  // #609: до migrate строки judge_pairwise в прод-ai_routes нет — маршрут по умолчанию (gpt-5.4 → gpt-5.4-mini)
  if (!out.judge_pairwise?.length) out.judge_pairwise = DEFAULT_ROUTES.judge_pairwise.providers.map((e) => ({ provider: e.provider, model: e.model }));
  if (!out.back_translate?.length) {
    out.back_translate = [...tpl.filter((e) => e.provider === "gemini" && !isFlashLite(e)), ...tpl.filter((e) => e.provider !== "gemini"), ...tpl.filter(isFlashLite)];
  }
  return out;
}

/**
 * Маршрут шага для оценки. Пороги квот снимаем: прод-счётчиков в памяти нет, лимит держит --max-calls.
 * `back` (#276) — роутер обратного перевода (kk → ru шагом translate): openai — только модели OpenAI маршрута (нет в
 * прод-маршруте — из lib/ai/config.ts); gemini — сначала не Flash-Lite, как back_translate. Без `back` translate
 * сводился к Flash-Lite, и роутер в режиме openai не находил ни одной модели («ИИ недоступен для шага translate:»).
 */
/**
 * #317: Flash (не Lite) прода — из маршрута edit / translate (модели по умолчанию в коде могут быть уже сняты), иначе из
 * lib/ai/config.ts. Нужен запасной моделью persona_reply: у kuljamal (рассказ по-казахски) Flash-Lite дважды подряд
 * отвечал не JSON — интервью обрывалось на 3-м вопросе («ИИ недоступен»).
 */
/** #498: Flash-Lite прода — из маршрута edit / translate, иначе из lib/ai/config.ts (вариант «прежняя модель сборки»). */
export function evalFlashLite(db: Record<string, RouteEntry[] | null>): RouteEntry | undefined {
  for (const list of [db.edit, db.translate, DEFAULT_ROUTES.edit.providers]) {
    const f = (list ?? []).find(isFlashLite);
    if (f) return { provider: f.provider, model: f.model };
  }
  return undefined;
}

/** #498: платная модель OpenAI прода (gpt-5.4-mini) — оценщик связности, когда главу собирает Flash. */
export function evalOpenai(db: Record<string, RouteEntry[] | null>): RouteEntry | undefined {
  for (const list of [db.judge, db.edit, db.translate, DEFAULT_ROUTES.edit.providers]) {
    const f = (list ?? []).find((e) => e.provider === "openai");
    if (f) return { provider: f.provider, model: f.model };
  }
  return undefined;
}

export function evalFlash(db: Record<string, RouteEntry[] | null>): RouteEntry | undefined {
  for (const list of [db.edit, db.translate, DEFAULT_ROUTES.edit.providers]) {
    const f = (list ?? []).find((e) => e.provider === "gemini" && !isFlashLite(e));
    if (f) return { provider: f.provider, model: f.model };
  }
  return undefined;
}

export function evalRoute(
  step: AiStep,
  fromDb: RouteEntry[] | null | undefined,
  model?: string,
  back?: "openai" | "gemini",
  flash?: RouteEntry,
): Route {
  const base = DEFAULT_ROUTES[step];
  const source = fromDb?.length ? fromDb : base.providers;
  let providers: RouteEntry[];
  if (back === "openai") {
    const own = source.filter((e) => e.provider === "openai");
    providers = own.length ? own : base.providers.filter((e) => e.provider === "openai");
  } else if (back === "gemini") {
    const g = source.filter((e) => e.provider === "gemini");
    providers = [...g.filter((e) => !isFlashLite(e)), ...g.filter(isFlashLite)];
  } else if (step === "back_translate") providers = source;
  else if ((step === "tale_v2" || step === "tale_plan") && !model) {
    // «Сказка 2.0» оцениваем той же моделью, что в продукте: Flash первым, Flash-Lite — запасной (12 вызовов на прогон)
    const g = source.filter((e) => e.provider === "gemini");
    providers = g.length ? [...g.filter((e) => !isFlashLite(e)), ...g.filter(isFlashLite)] : source;
  }
  else if (model) providers = [{ provider: "gemini", model }];
  else {
    const fl = source.filter(isFlashLite);
    providers = fl.length ? fl : source;
    // #317: персонаж — Flash-Lite, а ответ не JSON (неверный формат) → роутер сразу пробует Flash. Обычный ответ Lite
    // не меняется (Flash зовётся только после отказа Lite) — «до / после» kim, pak, tsoi прежние.
    if (step === "persona_reply" && flash && !providers.some((p) => p.provider === flash.provider && p.model === flash.model)) providers = [...providers, flash];
  }
  return { ...base, providers: providers.map((p) => ({ provider: p.provider, model: p.model })), pinned_provider: null };
}

function readJson<T>(file: string | undefined, fallback: T): T {
  if (!file || !existsSync(file)) return fallback;
  try {
    return JSON.parse(readFileSync(file, "utf8")) as T;
  } catch {
    return fallback;
  }
}

export class EvalStore extends MemoryStore {
  private readonly dbRoutes: Record<string, RouteEntry[] | null>;
  private readonly flash: RouteEntry | undefined;
  readonly cachedAtStart: number;

  constructor(
    private readonly opts: {
      routesFile?: string;
      cacheFile?: string;
      model?: string;
      back?: "openai" | "gemini";
      /**
       * #498: модели шага заданы прямо (eval сборщика: сборка — Flash или Flash-Lite, оценщик — gpt-5.4-mini). Важнее
       * остальных правил; у хранилища с такими шагами — свой файл кэша (ключ кэша модель не включает).
       */
      routes?: Partial<Record<AiStep, RouteEntry[]>>;
    } = {},
  ) {
    super();
    this.dbRoutes = deriveEvalSteps(readJson(opts.routesFile, {}));
    this.flash = evalFlash(this.dbRoutes);
    for (const [k, v] of Object.entries(readJson<Record<string, unknown>>(opts.cacheFile, {}))) this.cache.set(k, v);
    this.cachedAtStart = this.cache.size;
  }

  override async getRoute(step: AiStep) {
    const fixed = this.opts.routes?.[step];
    if (fixed?.length) return { ...DEFAULT_ROUTES[step], providers: fixed.map((p) => ({ provider: p.provider, model: p.model })), pinned_provider: null };
    return evalRoute(step, this.dbRoutes[step], this.opts.model, this.opts.back, this.flash);
  }

  /** Маршруты прода, как их прочитал eval (EVAL_ROUTES_FILE; пусто — модели из lib/ai/config.ts). */
  get prodRoutes(): Record<string, RouteEntry[] | null> {
    return this.dbRoutes;
  }

  /** Без «остывания»: темп и повтор после 429 держит instrument(), иначе один 429 гасит все прогоны. */
  override async getProviderSettings(provider: Parameters<MemoryStore["getProviderSettings"]>[0]) {
    return { ...(await super.getProviderSettings(provider)), cooldown_minutes: 0 };
  }

  override async cacheSet(hash: string, step: AiStep, provider: string, model: string, output: unknown) {
    await super.cacheSet(hash, step, provider, model, output);
    if (this.opts.cacheFile) writeFileSync(this.opts.cacheFile, JSON.stringify(Object.fromEntries(this.cache)));
  }
}

// ---------------- #605: сбои формата — тоже «из кэша» ----------------

const FORMAT_FAIL = /неверный формат|не JSON/i;
const EXCLUDED = /исключена вызовом/;

/** Сбой, который повторится на том же входе: все модели маршрута ответили не по формату (или были исключены вызовом). */
export function isFormatFailure(e: unknown): e is AiUnavailableError {
  return e instanceof AiUnavailableError && e.attempts.some((a) => FORMAT_FAIL.test(a.reason)) && e.attempts.every((a) => FORMAT_FAIL.test(a.reason) || EXCLUDED.test(a.reason));
}

/** Файл сбоев рядом с файлом кэша: eval-cache/cache.json → eval-cache/failures-cache.json (плоский JSON, объединяется как кэш). */
export const failuresFile = (cacheFile: string | undefined) => (cacheFile ? path.join(path.dirname(cacheFile), `failures-${path.basename(cacheFile)}`) : undefined);

/**
 * #605: роутер ответы кэширует, а сбои — нет. Модель ответила «неверный формат» (связка главы: too_big; «ответ не JSON») —
 * следующий прогон «из кэша» звал её снова, получал другой ответ, и дальше по цепочке менялись входы оценщика: числа
 * прогона «из кэша» не совпадали с прошлым. Здесь сбой формата запоминается по тому же ключу, что и ответ (шаг + версия
 * промпта + вход, плюс исключённые модели), и в следующем прогоне повторяется без вызова — прогон воспроизводится.
 * Вызов «мимо кэша» (`noCache`: повтор формата у судьи и сборщика) запоминается отдельно. Удачный ответ стирает запись.
 * `retry` (EVAL_RETRY_FAILED=1) — не читать записи: дать моделям ещё одну попытку. Сбои квоты, сети, таймаута не запоминаем.
 */
export function withFailureReplay<R extends Pick<AiRouter, "runWithMeta">>(
  router: R,
  file: string | undefined,
  o: {
    retry?: boolean;
    /**
     * Есть ли в кэше роутера удачный ответ на этот вход (ключ — как у роутера). Запись о сбое могла вернуться из общего
     * кэша веток после удачного повтора (объединение кэшей только добавляет ключи): ответ важнее записи о сбое.
     */
    cached?: (hash: string) => Promise<unknown>;
  } = {},
): R & { replayed: () => number } {
  const known: Record<string, { step: string; attempts: AiUnavailableError["attempts"] }> = readJson(file, {});
  let replayed = 0;
  const save = () => {
    if (!file) return;
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, JSON.stringify(known));
  };
  const runWithMeta = (async (step, rawInput, opts = {}) => {
    const input = inputSchemas[step].parse(rawInput);
    const prompt = await loadPrompt(step, promptVariant(step, input), promptAddenda(step, input));
    const avoid = [...(opts.avoidModels ?? [])].sort().join(",");
    const base = `fail|${step}|${prompt.version}|${stableStringify(input)}|${avoid}|`;
    const key = sha256(base + (opts.noCache ? "nocache" : ""));
    let hit = known[key];
    if (hit && !opts.noCache && o.cached && (await o.cached(sha256(`${step}|${prompt.version}|${stableStringify(input)}`)))) {
      delete known[key];
      save();
      hit = undefined;
    }
    if (hit && !o.retry) {
      replayed += 1;
      throw new AiUnavailableError(step, hit.attempts.map((a) => ({ ...a, reason: a.reason.includes("(сбой из кэша прогона)") ? a.reason : `${a.reason} (сбой из кэша прогона)` })));
    }
    try {
      const res = await router.runWithMeta(step, rawInput, opts);
      // удачный ответ роутер положил в кэш по входу: записи о сбое этого входа (обычная и «мимо кэша») больше не нужны —
      // следующий прогон получит ответ из кэша первым же вызовом
      const stale = [sha256(base), sha256(`${base}nocache`)].filter((k) => known[k]);
      if (stale.length) {
        for (const k of stale) delete known[k];
        save();
      }
      return res;
    } catch (e) {
      if (isFormatFailure(e)) {
        known[key] = { step, attempts: e.attempts.map((a) => ({ provider: a.provider, model: a.model, reason: a.reason.slice(0, 300) })) };
        save();
      }
      throw e;
    }
  }) as AiRouter["runWithMeta"];
  return { ...router, runWithMeta, replayed: () => replayed };
}
