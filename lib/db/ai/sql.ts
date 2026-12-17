import "server-only";
// А3-8: AiStore (маршруты, настройки провайдеров, расход ai_usage, кэш) на Kysely + pg (docs/REPOSITORY.md §5). Контракт тот же,
// что у MemoryStore и SupabaseStore (supabase.ts) — тест lib/db/ai/ai.test.ts (память = Kysely на PGlite). Отличия от supabase-js (§3):
// numeric (cost_usd, бюджеты) — строка → Number; «расход за период» считается суммой в базе (sum), а не чтением строк — PostgREST
// отдавал не больше 1000 строк, и расход выше обрезался; created_at — «…123Z». Строки кэша — прежние помощники lib/db/cache/sql
// (та же таблица ai_cache), файлы кэша — через порт хранилища. Запасные пути до migrate (нет колонок env / family_id) — как у supabase.ts.
import { CACHE_FILE_BUCKET, cacheFilePath, joinFile, readFileRef, splitFile } from "@/lib/ai/cache-files";
import { DEFAULT_PROVIDERS, DEFAULT_ROUTES, type ProviderSettings, type Route } from "@/lib/ai/config";
import { COOLDOWN_STATUSES, FOREIGN_USAGE_ENVS, langRouteKey, type AiStore, type CacheMeta, type UsageRow, type UsageStatus } from "@/lib/ai/store";
import type { AiProviderName, AiStep } from "@/lib/ai/types";
import { sqlReadCacheRow, sqlUpsertCacheRow } from "../cache/sql";
import type { DbOrTx } from "../sql/core";
import { getBytes, type ObjectStore } from "../storage";
import { objectStore } from "../storage/server";

type UsageQuery<Q> = Q & { where: (col: "env", op: "not in", v: string[]) => Q };

export class SqlAiStore implements AiStore {
  /** env — #211: превью пишет свои строки как 'staging'; прод не передаёт (default колонки 'prod'). files — порт хранилища (тесты подставляют память). */
  constructor(
    private db: DbOrTx,
    private env?: "prod" | "staging",
    private files: () => ObjectStore = objectStore,
  ) {}

  /** Как у supabase-js: нет строки или ошибка чтения — маршрут по умолчанию (таблицы может не быть до migrate). */
  async getRoute(step: AiStep): Promise<Route> {
    let data;
    try {
      data = await this.db.selectFrom("ai_routes").select(["providers", "pinned_provider", "timeout_ms", "enabled"]).where("step", "=", step).executeTakeFirst();
    } catch {
      data = undefined;
    }
    if (!data) return DEFAULT_ROUTES[step];
    return {
      step,
      providers: Array.isArray(data.providers) ? (data.providers as unknown as Route["providers"]) : DEFAULT_ROUTES[step].providers,
      pinned_provider: (data.pinned_provider as Route["pinned_provider"]) ?? null,
      timeout_ms: data.timeout_ms ?? DEFAULT_ROUTES[step].timeout_ms,
      enabled: data.enabled ?? true,
    };
  }

  /** Л3b (#1332): строка `<шаг>:<язык>` (например `assemble:ko`); нет строки или ошибка чтения — null (общий маршрут). */
  async getLangRoute(step: AiStep, lang: string): Promise<Route | null> {
    let data;
    try {
      data = await this.db.selectFrom("ai_routes").select(["providers", "pinned_provider", "timeout_ms", "enabled"]).where("step", "=", langRouteKey(step, lang)).executeTakeFirst();
    } catch {
      return null;
    }
    if (!data || !Array.isArray(data.providers)) return null;
    return {
      step,
      providers: data.providers as unknown as Route["providers"],
      pinned_provider: (data.pinned_provider as Route["pinned_provider"]) ?? null,
      timeout_ms: data.timeout_ms ?? DEFAULT_ROUTES[step].timeout_ms,
      enabled: data.enabled ?? true,
    };
  }

  async getProviderSettings(provider: AiProviderName): Promise<ProviderSettings> {
    let data;
    try {
      data = await this.db
        .selectFrom("ai_providers")
        .select(["enabled", "paid", "daily_budget_usd", "monthly_budget_usd", "cooldown_minutes"])
        .where("provider", "=", provider)
        .executeTakeFirst();
    } catch {
      data = undefined;
    }
    if (!data) return DEFAULT_PROVIDERS[provider];
    return {
      provider,
      enabled: data.enabled,
      paid: data.paid,
      // numeric → строка (§3): бюджет — число или null
      daily_budget_usd: data.daily_budget_usd === null ? null : Number(data.daily_budget_usd),
      monthly_budget_usd: data.monthly_budget_usd === null ? null : Number(data.monthly_budget_usd),
      cooldown_minutes: data.cooldown_minutes,
    };
  }

  /** #218: прод не учитывает строки staging (их присылает превью — только для отчёта); превью считает всё в своей базе. */
  private ownEnv<Q extends { where: (col: "env", op: "not in", v: string[]) => Q }>(query: Q): Q {
    if (this.env === "staging") return query;
    return query.where("env", "not in", [...FOREIGN_USAGE_ENVS]);
  }

  async countCalls(provider: string, model: string, since: Date) {
    const q = this.db
      .selectFrom("ai_usage")
      .select((eb) => eb.fn.countAll<number>().as("n"))
      .where("provider", "=", provider)
      .where("model", "=", model)
      .where("status", "in", ["ok", "error"])
      .where("created_at", ">=", since.toISOString());
    const row = await this.ownEnv(q as UsageQuery<typeof q>).executeTakeFirst();
    return Number(row?.n ?? 0);
  }

  async spend(provider: string, since: Date) {
    const q = this.db
      .selectFrom("ai_usage")
      .select((eb) => eb.fn.sum<string | null>("cost_usd").as("total"))
      .where("provider", "=", provider)
      .where("cost_usd", ">", "0")
      .where("created_at", ">=", since.toISOString());
    const row = await this.ownEnv(q as UsageQuery<typeof q>).executeTakeFirst();
    return Number(row?.total ?? 0);
  }

  async hadFailureSince(provider: string, model: string, since: Date, statuses: UsageStatus[] = COOLDOWN_STATUSES) {
    if (statuses.length === 0) return false; // пустой in () ломает pg
    const q = this.db
      .selectFrom("ai_usage")
      .select((eb) => eb.fn.countAll<number>().as("n"))
      .where("provider", "=", provider)
      .where("model", "=", model)
      .where("status", "in", statuses)
      .where("created_at", ">=", since.toISOString());
    const row = await this.ownEnv(q as UsageQuery<typeof q>).executeTakeFirst();
    return Number(row?.n ?? 0) > 0;
  }

  async recordUsage(input: UsageRow) {
    let row: UsageRow = this.env && input.env === undefined ? { ...input, env: this.env } : input;
    const insert = (r: UsageRow) => this.db.insertInto("ai_usage").values(r as never).execute();
    let error: string | null = null;
    try {
      await insert(row);
    } catch (e) {
      error = e instanceof Error ? e.message : String(e);
    }
    // #211 / #204: база ещё без новой колонки (migrate не дошёл) или семьи уже нет (внешний ключ family_id) —
    // пишем без неё, расход не теряем.
    const retryWithout = [
      ["family_id", /family_id/],
      ["env", /\benv\b/],
    ] as const;
    for (const [column, pattern] of retryWithout) {
      if (!error || row[column] === undefined || !pattern.test(error)) continue;
      const { [column]: _dropped, ...rest } = row;
      void _dropped;
      row = rest;
      error = null;
      try {
        await insert(row);
      } catch (e) {
        error = e instanceof Error ? e.message : String(e);
      }
    }
    if (error) console.error("[ai] не удалось записать ai_usage:", error);
  }

  async cacheGet(hash: string) {
    const data = await sqlReadCacheRow(this.db, hash);
    if (!data) return null;
    if (data.expires_at && new Date(data.expires_at) <= new Date()) return null; // истёк — ждёт очистки
    const ref = readFileRef(data.output);
    if (!ref) return data.output ?? null;
    // А1в: картинка лежит в хранилище — достаём и собираем ответ в прежнем виде; файла нет (убран очисткой) — промах кэша
    let bytes: Uint8Array | null = null;
    try {
      bytes = (await getBytes(this.files(), ref.bucket, ref.path))?.bytes ?? null;
    } catch {
      bytes = null;
    }
    return bytes ? joinFile(data.step, data.output as Record<string, unknown>, bytes) : null;
  }

  async cacheSet(hash: string, step: AiStep, provider: string, model: string, output: unknown, meta: CacheMeta = {}) {
    // А1в: base64 картинки — в хранилище (путь «<семья>/cache/…»), в строке кэша только ссылка. Не удалось — не кэшируем.
    let stored = output;
    const split = splitFile(step, output);
    if (split) {
      const path = cacheFilePath(meta.familyId, hash, split.mimeType);
      try {
        await this.files().put(CACHE_FILE_BUCKET, path, Buffer.from(split.base64, "base64"), { contentType: split.mimeType, upsert: true });
      } catch (e) {
        console.error("[ai] не удалось записать файл кэша:", e instanceof Error ? e.message : String(e));
        return;
      }
      stored = { ...split.rest, _file: { bucket: CACHE_FILE_BUCKET, path, mimeType: split.mimeType } };
    }
    // Колонки семьи и срока пишем только когда семья известна: повторная запись той же строки без семьи их не затирает.
    const error = await sqlUpsertCacheRow(this.db, {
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

