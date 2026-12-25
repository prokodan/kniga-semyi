// Роутер ИИ: «сначала бесплатное, потом платное».
// Для шага берёт упорядоченный список провайдеров (ai_routes) и выбирает первый подходящий:
//   выключен / нет ключа / не умеет шаг  → пропуск
//   «остывает» после 429 или таймаута     → пропуск (cooldown_minutes, по умолчанию 10); #161 #162: если из-за
//                                          остывания не осталось ни одного вызова — всё же пробуем остывшие по порядку
//   квота за сутки ≥ daily_limit × threshold → пропуск
//   платный и бюджет дня/месяца исчерпан   → пропуск
//   429 / таймаут при вызове               → запись в ai_usage (запускает cooldown) → следующий
//   любая ошибка или неверный JSON         → запись → следующий
// Перед вызовом — кэш по sha256(шаг + версия промпта + вход). Все провайдеры отпали → AiUnavailableError.
// Л3b (#1332): маршрут по языку — у шагов LANG_ROUTED_STEPS со строкой `lang` во входе роутер сначала берёт строку ai_routes
// `<шаг>:<язык>` (например `assemble:ko`: Flash первым), за ней — модели общего маршрута, которых в ней нет (страховка: ai-models
// переименует модели общего маршрута, а строку языка не тронет). Строки нет или она выключена — общий маршрут, как раньше.
import { getAiMode, type AiMode } from "@/lib/env";
import { cacheExpiresAt, DEFAULT_THRESHOLD, QUOTA_TIMEZONE, type RouteEntry } from "./config";
import { errorText, schemaErrorCode } from "./error-code";
import { loadPrompt, promptAddenda, promptVariant } from "./prompts";
import { geminiProvider } from "./providers/gemini";
import { mockProvider } from "./providers/mock";
import { openaiProvider } from "./providers/openai";
import { vertexProvider } from "./providers/vertex";
import type { AiPolicyCheck } from "./region-policy";
import type { AiStore, UsageStatus } from "./store";
import {
  AiUnavailableError,
  inputSchemas,
  NO_ROUTER_CACHE_STEPS,
  outputSchemas,
  ProviderError,
  type AiInput,
  type AiOutput,
  type AiParsedInput,
  type AiProvider,
  type AiProviderName,
  type AiStep,
} from "./types";
import { estimateCostUsd, sha256, stableStringify, startOfDayInTz, startOfUtcMonth } from "./util";

/** Л3b (#1332): шаги, у которых маршрут выбирается по языку входа (строка ai_routes `<шаг>:<язык>`). Сейчас — сборка главы. */
export const LANG_ROUTED_STEPS: readonly AiStep[] = ["assemble"];

/** Язык входа шага (поле `lang`, строка) или null. */
export function inputLang(input: unknown): string | null {
  const v = input && typeof input === "object" ? (input as { lang?: unknown }).lang : undefined;
  return typeof v === "string" && /^[a-z]{2}$/.test(v) ? v : null;
}

/** Маршрут языка, за ним — модели общего маршрута, которых в нём нет (тот же порядок). */
export function mergeLangEntries(lang: readonly RouteEntry[], general: readonly RouteEntry[]): RouteEntry[] {
  const seen = new Set(lang.map((e) => `${e.provider}/${e.model}`));
  return [...lang, ...general.filter((e) => !seen.has(`${e.provider}/${e.model}`))];
}

export interface RunOptions {
  /** Для привязки расхода к истории в ai_usage */
  storyId?: string;
  /**
   * #204: семья вызова → ai_usage.family_id. Нужна там, где истории нет (сказка, картинки), и для себестоимости книги
   * (#105 п. 6). Не задана — строка без семьи (её находит story_id → stories.family_id, если он есть).
   */
  familyId?: string;
  /** Не читать кэш (запись в кэш всё равно будет) — для «перегенерировать» */
  noCache?: boolean;
  /**
   * Момент (мс epoch), к которому нужно уложить все попытки (лимит функции Vercel 60 с). Цепочка 3 × 30–45 с
   * в него не влезает: функцию убивали посреди шага и история навсегда оставалась «готовится…».
   * Таймаут попытки = min(таймаут маршрута, остаток); последней модели — весь остаток; остаток < 4 с — стоп.
   */
  deadline?: number;
  /**
   * #498: модели, которым этот вызов поручать нельзя. Оценщик «Связности» главы не должен быть той же моделью, что её
   * собирала (§3.5): сборщик передаёт сюда модель сборки, и роутер идёт по маршруту дальше. Все модели маршрута
   * исключены — AiUnavailableError (вызов повторит таймер). На кэш не влияет: ключ кэша — шаг, промпт и вход.
   */
  avoidModels?: readonly string[];
  /**
   * А2 (флаг audiobook_v1): только эти провайдеры маршрута (аудиокнига — только vertex: по квотам проекта, без суточного
   * лимита ключа AI Studio). Остальные записи маршрута — пропуск с причиной; ни одной — AiUnavailableError.
   */
  onlyProviders?: readonly string[];
  /** #1715: во входе — фраза сайта, а не семьи (библиотека голоса): согласие семьи не спрашиваем. */
  publicText?: boolean;
}

/**
 * #166: после 429 модель пропускаем только минуту. Лимиты бесплатного Gemini — запросы в минуту; 10 минут
 * остывания после одного 429 (25.11) выключали модель для всех шагов.
 */
export const RATE_LIMIT_COOLDOWN_MIN = 1;

/** Меньше этого до дедлайна — новую попытку не начинаем */
const MIN_ATTEMPT_MS = 4_000;

export interface RunResult<S extends AiStep> {
  output: AiOutput<S>;
  provider: AiProviderName | "cache";
  model: string;
  cached: boolean;
  attempts: { provider: string; model: string; reason: string }[];
}

export interface RouterDeps {
  store: AiStore;
  providers?: Partial<Record<AiProviderName, AiProvider>>;
  mode?: () => AiMode;
  now?: () => Date;
  loadPrompt?: typeof loadPrompt;
  /** С2 (ADR 0001 §5): политика региона — кому нельзя отправлять данные. Нет (eu) — роутер работает как раньше. */
  policy?: AiPolicyCheck | null;
  /**
   * #1715: согласие семьи на передачу за рубеж — почему её данные отправлять нельзя (null — можно). Спрашиваем один раз на
   * вызов и только там, где есть policy и она пустила провайдера. familyId нет — решает функция (вызов без семьи закрыт).
   */
  familyPolicy?: (familyId: string | undefined) => Promise<string | null>;
}

const DEFAULT_PROVIDER_IMPLS: Record<AiProviderName, AiProvider> = {
  mock: mockProvider,
  gemini: geminiProvider,
  openai: openaiProvider,
  vertex: vertexProvider,
};

export function createRouter(deps: RouterDeps) {
  const providers = { ...DEFAULT_PROVIDER_IMPLS, ...deps.providers };
  const mode = deps.mode ?? getAiMode;
  const now = deps.now ?? (() => new Date());
  const getPrompt = deps.loadPrompt ?? loadPrompt;
  const { store } = deps;

  async function record(
    step: AiStep,
    entry: { provider: string; model: string },
    status: UsageStatus,
    extra: Partial<Parameters<AiStore["recordUsage"]>[0]> = {},
    ids: Pick<RunOptions, "storyId" | "familyId"> = {},
  ) {
    await store.recordUsage({
      step,
      provider: entry.provider,
      model: entry.model,
      status,
      cost_usd: 0,
      story_id: ids.storyId,
      ...(ids.familyId ? { family_id: ids.familyId } : {}),
      created_at: now().toISOString(),
      ...extra,
    });
  }

  /** Л3b (#1332): маршрут шага для языка входа (null — общий). Только шаги LANG_ROUTED_STEPS и только непустая включённая строка. */
  async function langRoute(step: AiStep, lang: string | null) {
    if (!lang || !LANG_ROUTED_STEPS.includes(step) || !store.getLangRoute) return null;
    const r = await store.getLangRoute(step, lang).catch(() => null);
    return r && r.enabled && r.providers.length ? r : null;
  }

  /** Кандидаты с учётом режима и закрепления. В режиме mock — только заглушка. */
  async function candidates(step: AiStep, lang: string | null = null): Promise<{ entries: RouteEntry[]; timeoutMs: number }> {
    const m = mode();
    const route = await store.getRoute(step);
    if (m === "mock") return { entries: [{ provider: "mock", model: "mock" }], timeoutMs: route.timeout_ms };
    const byLang = await langRoute(step, lang);
    let entries = byLang ? mergeLangEntries(byLang.providers, route.providers) : route.providers;
    if (m === "gemini" || m === "openai") entries = entries.filter((e) => e.provider === m);
    if (route.pinned_provider) entries = entries.filter((e) => e.provider === route.pinned_provider);
    if (!route.enabled) entries = [];
    return { entries, timeoutMs: byLang?.timeout_ms ?? route.timeout_ms };
  }

  /** Почему кандидат не подходит прямо сейчас (null — подходит). */
  async function skipReason(entry: RouteEntry, step: AiStep, consent: () => Promise<string | null>, ignoreCooldown = false): Promise<string | null> {
    const impl = providers[entry.provider];
    if (!impl) return "неизвестный провайдер";
    const barred = deps.policy?.(impl);
    if (barred) return barred; // не «остывает» — в последний шанс такой кандидат не попадёт
    const refused = entry.provider === "mock" ? null : await consent();
    if (refused) return refused;
    if (!impl.isConfigured()) return "нет ключа";
    if (!impl.supports(step)) return "не умеет шаг";
    const settings = await store.getProviderSettings(entry.provider);
    if (!settings.enabled) return "выключен в админке";

    const t = now();
    if (settings.cooldown_minutes > 0 && !ignoreCooldown) {
      // #166: таймаут — остывание cooldown_minutes (10); 429 — только RATE_LIMIT_COOLDOWN_MIN (лимит Gemini — в минуту)
      const since = new Date(t.getTime() - settings.cooldown_minutes * 60_000);
      if (await store.hadFailureSince(entry.provider, entry.model, since, ["timeout"])) return "остывает после 429/таймаута";
      const rateSince = new Date(t.getTime() - Math.min(settings.cooldown_minutes, RATE_LIMIT_COOLDOWN_MIN) * 60_000);
      if (await store.hadFailureSince(entry.provider, entry.model, rateSince, ["rate_limited"])) return "остывает после 429/таймаута";
    }
    if (entry.daily_limit !== undefined && entry.daily_limit !== null) {
      const dayStart = startOfDayInTz(QUOTA_TIMEZONE[entry.provider] ?? "UTC", t);
      const used = await store.countCalls(entry.provider, entry.model, dayStart);
      const cap = Math.floor(entry.daily_limit * (entry.threshold ?? DEFAULT_THRESHOLD));
      if (used >= cap) return `квота ${used}/${entry.daily_limit} (порог ${cap})`;
    }
    if (settings.paid) {
      if (settings.daily_budget_usd !== null) {
        const day = await store.spend(entry.provider, startOfDayInTz("UTC", t));
        if (day >= settings.daily_budget_usd) return `бюджет дня $${day.toFixed(2)}`;
      }
      if (settings.monthly_budget_usd !== null) {
        const month = await store.spend(entry.provider, startOfUtcMonth(t));
        if (month >= settings.monthly_budget_usd) return `бюджет месяца $${month.toFixed(2)}`;
      }
    }
    return null;
  }

  async function runWithMeta<S extends AiStep>(step: S, rawInput: AiInput<S>, opts: RunOptions = {}): Promise<RunResult<S>> {
    const input = inputSchemas[step].parse(rawInput) as AiParsedInput<S>;
    const prompt = await getPrompt(step, promptVariant(step, input), promptAddenda(step, input)); // #231: перевод — по языку `to`; #447: + дополнения режима
    const isMock = mode() === "mock";
    // #572: аудио (tts) кэширует lib/voice в Storage — в ai_cache base64 не кладём
    const cacheable = !isMock && !NO_ROUTER_CACHE_STEPS.includes(step);
    const hash = sha256(`${step}|${prompt.version}|${stableStringify(input)}`);
    const attempts: RunResult<S>["attempts"] = [];

    // Кэш только для настоящих моделей: результат заглушки не должен попасть в прод.
    if (cacheable && !opts.noCache) {
      const cached = await store.cacheGet(hash);
      if (cached) {
        const parsed = outputSchemas[step].safeParse(cached);
        if (parsed.success) {
          await record(step, { provider: "cache", model: "cache" }, "cache_hit", {}, opts);
          return { output: parsed.data as AiOutput<S>, provider: "cache", model: "cache", cached: true, attempts };
        }
      }
    }

    const all = await candidates(step, inputLang(input));
    const timeoutMs = all.timeoutMs;
    const avoid = new Set(opts.avoidModels ?? []);
    const only = opts.onlyProviders && !isMock ? new Set<string>(opts.onlyProviders) : null; // заглушка (mock) — вне фильтра
    const entries = all.entries.filter((e) => !avoid.has(e.model) && (!only || only.has(e.provider)));
    for (const e of all.entries) if (avoid.has(e.model)) attempts.push({ provider: e.provider, model: e.model, reason: "исключена вызовом (не та же модель, что на прошлом шаге)" });
    for (const e of all.entries) if (only && !only.has(e.provider) && !avoid.has(e.model)) attempts.push({ provider: e.provider, model: e.model, reason: "исключён вызовом (только свои провайдеры)" });
    /** Одна попытка: результат, null — не вышло (идём дальше), "stop" — время шага кончилось. */
    async function attempt(entry: RouteEntry, isLast: boolean): Promise<RunResult<S> | null | "stop"> {
      let callTimeout = timeoutMs;
      if (opts.deadline !== undefined) {
        const left = opts.deadline - now().getTime() - 1_000;
        if (left < MIN_ATTEMPT_MS) {
          attempts.push({ provider: entry.provider, model: entry.model, reason: "не хватило времени шага" });
          return "stop";
        }
        callTimeout = isLast ? left : Math.min(timeoutMs, left);
      }
      const impl = providers[entry.provider]!;
      const settings = await store.getProviderSettings(entry.provider);
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), callTimeout);
      const started = Date.now();
      try {
        const res = await Promise.race([
          impl.call({ step, input, model: entry.model, systemPrompt: prompt.text, signal: controller.signal }),
          new Promise<never>((_, reject) =>
            controller.signal.addEventListener("abort", () =>
              reject(new ProviderError("timeout", "timeout", entry.provider)),
            ),
          ),
        ]);
        const parsed = outputSchemas[step].safeParse(res.output);
        if (!parsed.success) throw new ProviderError(`неверный формат: ${schemaErrorCode(parsed.error.issues).detail}`, "bad_output", entry.provider); // А1в: без значений полей — в них текст модели

        const cost = estimateCostUsd(entry.model, settings.paid, res.usage, now());
        await record(
          step,
          entry,
          "ok",
          {
            input_tokens: res.usage.inputTokens,
            output_tokens: res.usage.outputTokens,
            audio_seconds: res.usage.audioSeconds,
            images: res.usage.images,
            cost_usd: cost,
            latency_ms: Date.now() - started,
          },
          opts,
        );
        // А1в: семья вызова → family_id и срок (config.CACHE_TTL_DAYS); без семьи — запись бессрочная, как раньше
        if (cacheable) await store.cacheSet(hash, step, entry.provider, entry.model, parsed.data, { familyId: opts.familyId, expiresAt: cacheExpiresAt(opts.familyId, now()) });
        return { output: parsed.data as AiOutput<S>, provider: entry.provider, model: entry.model, cached: false, attempts };
      } catch (e) {
        const err = e instanceof ProviderError ? e : new ProviderError((e as Error).message, "error", entry.provider);
        // Таймаут, урезанный дедлайном шага, — не вина модели: без «остывания» (status error).
        const fullTimeout = err.kind === "timeout" && callTimeout >= timeoutMs;
        const status: UsageStatus =
          err.kind === "rate_limited" ? "rate_limited" : fullTimeout ? "timeout" : "error";
        // А1в: в ai_usage.error и причины попыток — код и техническое описание, не текст исключения (в нём бывают куски входа)
        const why = errorText(err);
        await record(step, entry, status, { error: why, latency_ms: Date.now() - started }, opts);
        attempts.push({ provider: entry.provider, model: entry.model, reason: `${status}: ${why}` });
        return null;
      } finally {
        clearTimeout(timer);
      }
    }

    // #1715: согласие семьи читаем один раз на вызов и только если до него дошло
    let asked: Promise<string | null> | null = null;
    const consent = (): Promise<string | null> => (asked ??= deps.policy && deps.familyPolicy && !opts.publicText ? deps.familyPolicy(opts.familyId) : Promise.resolve(null));
    // Первый проход — как всегда: остывшие модели пропускаем.
    const allowed: RouteEntry[] = [];
    const cooled: RouteEntry[] = [];
    for (const entry of entries) {
      const reason = await skipReason(entry, step, consent);
      if (!reason) allowed.push(entry);
      else {
        attempts.push({ provider: entry.provider, model: entry.model, reason });
        // Остывание (после 429 / таймаута на любом шаге) — предпочтение, а не запрет: кандидат на последний шанс.
        if (reason.startsWith("остывает") && !(await skipReason(entry, step, consent, true))) cooled.push(entry);
      }
    }
    // #161 #162: все модели шага «остывают» (например, после перегрузки 25.11 — сказка и редактура падали без единого
    // вызова, глава висела «готовится»). Тогда пробуем остывшие по порядку маршрута: лучше попытка, чем пустая очередь.
    const order = allowed.length > 0 ? allowed : cooled;
    for (const [i, entry] of order.entries()) {
      const res = await attempt(entry, i === order.length - 1);
      if (res === "stop") break;
      if (res) return res;
    }
    throw new AiUnavailableError(step, attempts);
  }

  return {
    runWithMeta,
    /** Главный вход: ai.run(step, input) → результат шага. */
    async run<S extends AiStep>(step: S, input: AiInput<S>, opts?: RunOptions): Promise<AiOutput<S>> {
      return (await runWithMeta(step, input, opts)).output;
    },
  };
}

export type AiRouter = ReturnType<typeof createRouter>;
