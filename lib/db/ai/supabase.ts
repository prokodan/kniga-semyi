// А3-8: прежний SupabaseStore (маршруты, провайдеры, расход ai_usage, кэш) перенесён из lib/ai/store.ts без изменений —
// только импорты. Без server-only: его читают scripts/quality-run.ts и scripts/quality-propose.ts (клиент staging снаружи).
import type { SupabaseClient } from "@supabase/supabase-js";
import { CACHE_FILE_BUCKET, cacheFilePath, joinFile, readFileRef, splitFile } from "@/lib/ai/cache-files";
import { DEFAULT_PROVIDERS, DEFAULT_ROUTES, type ProviderSettings, type Route } from "@/lib/ai/config";
import { COOLDOWN_STATUSES, FOREIGN_USAGE_ENVS, langRouteKey, type AiStore, type CacheMeta, type UsageRow, type UsageStatus } from "@/lib/ai/store";
import type { AiProviderName, AiStep } from "@/lib/ai/types";
import { downloadCacheFile, readCacheRow, uploadCacheFile, upsertCacheRow } from "../ai-cache";

export class SupabaseStore implements AiStore {
  /** env — #211: превью пишет свои строки как 'staging'; прод не передаёт (default колонки 'prod'). */
  constructor(
    private db: SupabaseClient,
    private env?: "prod" | "staging",
  ) {}

  async getRoute(step: AiStep): Promise<Route> {
    const { data } = await this.db.from("ai_routes").select("*").eq("step", step).maybeSingle();
    if (!data) return DEFAULT_ROUTES[step];
    return {
      step,
      providers: Array.isArray(data.providers) ? data.providers : DEFAULT_ROUTES[step].providers,
      pinned_provider: data.pinned_provider ?? null,
      timeout_ms: data.timeout_ms ?? DEFAULT_ROUTES[step].timeout_ms,
      enabled: data.enabled ?? true,
    };
  }

  /** Л3b (#1332): строка `<шаг>:<язык>`; нет строки — null (общий маршрут). */
  async getLangRoute(step: AiStep, lang: string): Promise<Route | null> {
    const { data, error } = await this.db.from("ai_routes").select("*").eq("step", langRouteKey(step, lang)).maybeSingle();
    if (error || !data || !Array.isArray(data.providers)) return null;
    return {
      step,
      providers: data.providers,
      pinned_provider: data.pinned_provider ?? null,
      timeout_ms: data.timeout_ms ?? DEFAULT_ROUTES[step].timeout_ms,
      enabled: data.enabled ?? true,
    };
  }

  async getProviderSettings(provider: AiProviderName): Promise<ProviderSettings> {
    const { data } = await this.db.from("ai_providers").select("*").eq("provider", provider).maybeSingle();
    if (!data) return DEFAULT_PROVIDERS[provider];
    return {
      provider,
      enabled: data.enabled,
      paid: data.paid,
      daily_budget_usd: data.daily_budget_usd === null ? null : Number(data.daily_budget_usd),
      monthly_budget_usd: data.monthly_budget_usd === null ? null : Number(data.monthly_budget_usd),
      cooldown_minutes: data.cooldown_minutes,
    };
  }

  /**
   * #218: прод не учитывает строки staging (их присылает превью — только для отчёта). Колонка env — not null default
   * 'prod', поэтому `env not in (staging)` берёт и старые строки. Превью считает всё в своей базе.
   */
  private ownEnv<Q extends { not(column: "env", op: "in", value: string): Q }>(query: Q): Q {
    if (this.env === "staging") return query;
    return query.not("env", "in", `(${FOREIGN_USAGE_ENVS.join(",")})`);
  }

  async countCalls(provider: string, model: string, since: Date) {
    const { count } = await this.ownEnv(
      this.db
        .from("ai_usage")
        .select("id", { count: "exact", head: true })
        .eq("provider", provider)
        .eq("model", model)
        .in("status", ["ok", "error"])
        .gte("created_at", since.toISOString()),
    );
    return count ?? 0;
  }

  async spend(provider: string, since: Date) {
    const { data } = await this.ownEnv(
      this.db
        .from("ai_usage")
        .select("cost_usd")
        .eq("provider", provider)
        .gt("cost_usd", 0)
        .gte("created_at", since.toISOString()),
    );
    return (data ?? []).reduce((s, r) => s + Number(r.cost_usd), 0);
  }

  async hadFailureSince(provider: string, model: string, since: Date, statuses: UsageStatus[] = COOLDOWN_STATUSES) {
    const { count } = await this.ownEnv(
      this.db
        .from("ai_usage")
        .select("id", { count: "exact", head: true })
        .eq("provider", provider)
        .eq("model", model)
        .in("status", statuses)
        .gte("created_at", since.toISOString()),
    );
    return (count ?? 0) > 0;
  }

  async recordUsage(input: UsageRow) {
    let row: UsageRow = this.env && input.env === undefined ? { ...input, env: this.env } : input;
    let { error } = await this.db.from("ai_usage").insert(row);
    // #211 / #204: база ещё без новой колонки (migrate не дошёл) или семьи уже нет (внешний ключ family_id) —
    // пишем без неё, расход не теряем.
    const retryWithout = [
      ["family_id", /family_id/],
      ["env", /\benv\b/],
    ] as const;
    for (const [column, pattern] of retryWithout) {
      if (!error || row[column] === undefined || !pattern.test(error.message)) continue;
      const { [column]: _dropped, ...rest } = row;
      void _dropped;
      row = rest;
      ({ error } = await this.db.from("ai_usage").insert(row));
    }
    if (error) console.error("[ai] не удалось записать ai_usage:", error.message);
  }

  async cacheGet(hash: string) {
    const data = await readCacheRow(this.db, hash);
    if (!data) return null;
    if (data.expires_at && new Date(data.expires_at) <= new Date()) return null; // истёк — ждёт очистки
    const ref = readFileRef(data.output);
    if (!ref) return data.output ?? null;
    // А1в: картинка лежит в хранилище — достаём и собираем ответ в прежнем виде; файла нет (убран очисткой) — промах кэша
    const bytes = await downloadCacheFile(this.db, ref.bucket, ref.path);
    return bytes ? joinFile(data.step, data.output as Record<string, unknown>, bytes) : null;
  }

  async cacheSet(hash: string, step: AiStep, provider: string, model: string, output: unknown, meta: CacheMeta = {}) {
    // А1в: base64 картинки — в хранилище (путь «<семья>/cache/…»), в строке кэша только ссылка. Не удалось — не кэшируем:
    // лучше повторить вызов, чем снова положить мегабайты в базу.
    let stored = output;
    const split = splitFile(step, output);
    if (split) {
      const path = cacheFilePath(meta.familyId, hash, split.mimeType);
      const upError = await uploadCacheFile(this.db, CACHE_FILE_BUCKET, path, Buffer.from(split.base64, "base64"), split.mimeType);
      if (upError) {
        console.error("[ai] не удалось записать файл кэша:", upError);
        return;
      }
      stored = { ...split.rest, _file: { bucket: CACHE_FILE_BUCKET, path, mimeType: split.mimeType } };
    }
    // Колонки семьи и срока пишем только когда семья известна: повторная запись той же строки без семьи их не затирает.
    const error = await upsertCacheRow(this.db, {
      input_hash: hash,
      step,
      provider,
      model,
      output: stored,
      ...(meta.familyId ? { family_id: meta.familyId, expires_at: meta.expiresAt?.toISOString() ?? null } : {}),
    });
    if (error) console.error("[ai] не удалось записать ai_cache:", error);
  }
}
