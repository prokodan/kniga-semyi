// Хранилище роутера: маршруты, настройки провайдеров, счётчики квот и бюджета, кэш — интерфейс AiStore и MemoryStore
// (тесты и когда база не настроена). А3-8: доступ к таблицам ai_routes, ai_providers, ai_usage, ai_cache — lib/db/ai
// (supabase.ts — прежний SupabaseStore, sql.ts — Kysely, index.ts — выбор).
import { DEFAULT_PROVIDERS, DEFAULT_ROUTES, type ProviderSettings, type Route } from "./config";
import type { AiProviderName, AiStep } from "./types";

export type UsageStatus = "ok" | "error" | "rate_limited" | "timeout" | "cache_hit";

/** Неудачи, после которых модель «остывает» (503 / прочие ошибки — нет: перегрузка обычно секундная). */
export const COOLDOWN_STATUSES: UsageStatus[] = ["rate_limited", "timeout"];

/**
 * #218: строки другого окружения, которые прод хранит только для отчёта /admin/ai. Превью (staging) шлёт свои строки
 * в прод (env='staging') — их нельзя учитывать в квотах, «остывании» и бюджете прода: у превью свои ключи ИИ и
 * свой бюджет. В базе staging строк прода нет, поэтому превью считает всё по своей базе.
 */
export const FOREIGN_USAGE_ENVS = ["staging"] as const;

/** Учитывать ли строку в квотах / остывании / бюджете этого окружения (env пустой = старая строка = prod). */
export function isOwnUsage(rowEnv: string | null | undefined, storeEnv: "prod" | "staging" | undefined): boolean {
  if (storeEnv === "staging") return true;
  return !(FOREIGN_USAGE_ENVS as readonly string[]).includes(rowEnv ?? "prod");
}

export interface UsageRow {
  step: AiStep;
  provider: string;
  model: string;
  status: UsageStatus;
  input_tokens?: number;
  output_tokens?: number;
  audio_seconds?: number;
  images?: number;
  cost_usd: number;
  latency_ms?: number;
  error?: string;
  story_id?: string;
  /** #204: семья вызова (сказка и картинки — без story_id). Нет колонки (до migrate) — строка пишется без неё. */
  family_id?: string;
  created_at?: string;
  /** #211: откуда вызов — 'prod' | 'staging'. Не задано → default колонки ('prod'); прод его не передаёт. */
  env?: "prod" | "staging";
}

/** А1в: чей это ответ и до какого срока он лежит в кэше (нет семьи — без срока). */
export interface CacheMeta {
  familyId?: string;
  expiresAt?: Date | null;
}

export interface AiStore {
  getRoute(step: AiStep): Promise<Route>;
  /**
   * Л3b (#1332): маршрут шага для языка — строка ai_routes с ключом `<шаг>:<язык>` (например `assemble:ko`). null — строки нет
   * (или хранилище не умеет) → роутер берёт общий маршрут шага. Своего умолчания в коде нет: язык без строки = общий маршрут.
   */
  getLangRoute?(step: AiStep, lang: string): Promise<Route | null>;
  getProviderSettings(provider: AiProviderName): Promise<ProviderSettings>;
  /** Вызовы модели (ok + error), которые расходуют квоту, начиная с since */
  countCalls(provider: string, model: string, since: Date): Promise<number>;
  /** Сумма cost_usd провайдера начиная с since */
  spend(provider: string, since: Date): Promise<number>;
  /** Была ли у модели неудача из `statuses` (по умолчанию 429 и таймаут) с момента `since` — для «остывания». */
  hadFailureSince(provider: string, model: string, since: Date, statuses?: UsageStatus[]): Promise<boolean>;
  recordUsage(row: UsageRow): Promise<void>;
  cacheGet(hash: string): Promise<unknown | null>;
  /** А1в: meta — семья и срок записи. Без семьи — запись бессрочная; запись той же строки без семьи не снимает срок. */
  cacheSet(hash: string, step: AiStep, provider: string, model: string, output: unknown, meta?: CacheMeta): Promise<void>;
}

/** Л3b (#1332): ключ строки ai_routes маршрута по языку — `assemble:ko`. */
export const langRouteKey = (step: AiStep, lang: string) => `${step}:${lang}`;

// ---------------- Memory ----------------

export class MemoryStore implements AiStore {
  usage: (UsageRow & { created_at: string })[] = [];
  cache = new Map<string, unknown>();
  /** А1в: семья и срок записей кэша (по тому же ключу, что cache) — для тестов. */
  cacheMeta = new Map<string, { familyId: string | null; expiresAt: Date | null }>();
  routes: Partial<Record<AiStep, Route>> = {};
  /** Л3b: маршруты по языку, ключ `<шаг>:<язык>` */
  langRoutes: Record<string, Route> = {};
  providers: Partial<Record<AiProviderName, ProviderSettings>> = {};
  now: () => Date = () => new Date();
  /** #218: как у SupabaseStore — undefined / 'prod' = прод (строки staging не считаются), 'staging' = своя база */
  env: "prod" | "staging" | undefined = undefined;

  async getRoute(step: AiStep) {
    return this.routes[step] ?? DEFAULT_ROUTES[step];
  }
  async getLangRoute(step: AiStep, lang: string) {
    return this.langRoutes[langRouteKey(step, lang)] ?? null;
  }
  async getProviderSettings(provider: AiProviderName) {
    return this.providers[provider] ?? DEFAULT_PROVIDERS[provider];
  }
  private since(rows: typeof this.usage, since: Date) {
    return rows.filter((r) => new Date(r.created_at) >= since && isOwnUsage(r.env, this.env));
  }
  async countCalls(provider: string, model: string, since: Date) {
    return this.since(this.usage, since).filter(
      (r) => r.provider === provider && r.model === model && (r.status === "ok" || r.status === "error"),
    ).length;
  }
  async spend(provider: string, since: Date) {
    return this.since(this.usage, since)
      .filter((r) => r.provider === provider)
      .reduce((s, r) => s + r.cost_usd, 0);
  }
  async hadFailureSince(provider: string, model: string, since: Date, statuses: UsageStatus[] = COOLDOWN_STATUSES) {
    return this.since(this.usage, since).some((r) => r.provider === provider && r.model === model && statuses.includes(r.status));
  }
  async recordUsage(row: UsageRow) {
    this.usage.push({ ...row, created_at: row.created_at ?? this.now().toISOString() });
  }
  async cacheGet(hash: string) {
    const meta = this.cacheMeta.get(hash);
    if (meta?.expiresAt && meta.expiresAt <= this.now()) return null; // истёк — как будто записи нет
    return this.cache.get(hash) ?? null;
  }
  async cacheSet(hash: string, _step: AiStep, _provider: string, _model: string, output: unknown, meta: CacheMeta = {}) {
    this.cache.set(hash, output);
    const prev = this.cacheMeta.get(hash);
    // как в базе: запись без семьи не снимает семью и срок у строки, которая их уже имеет
    this.cacheMeta.set(hash, meta.familyId ? { familyId: meta.familyId, expiresAt: meta.expiresAt ?? null } : (prev ?? { familyId: null, expiresAt: null }));
  }
}
