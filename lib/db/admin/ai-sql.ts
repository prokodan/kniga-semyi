import "server-only";
// А3-7: данные /admin/ai на Kysely (docs/REPOSITORY.md §5). Контракт — как у ai-supabase.ts; тест admin.test.ts (PGlite).
// Ловушки (§3): cost_usd и бюджеты — numeric → строка → Number(); providers (маршрут) — jsonb только через json();
// пустой патч — не запрос; колонки env / family_id до migrate — проба «select <колонка> limit 1» (42703 → нет колонки).
import { json, type DbOrTx } from "../sql/core";
import { ALL_ROWS, num, tagged } from "./sql";
import type { AdminAiDb, AdminBookCostUsage, AdminUsageError, AdminUsageLite, ProviderRowPatch, RouteRowPatch } from "./types";

const USAGE_COLS = ["step", "provider", "model", "status", "cost_usd", "created_at"] as const;
const ERROR_STATUSES = ["error", "rate_limited", "timeout"];

const usage = (r: { step: string; provider: string; model: string; status: string; cost_usd: string; created_at: string; env?: string | null }): AdminUsageLite => ({
  step: r.step,
  provider: r.provider,
  model: r.model,
  status: r.status,
  cost_usd: Number(r.cost_usd),
  created_at: r.created_at,
  ...("env" in r ? { env: r.env } : {}),
});

export class SqlAdminAi implements AdminAiDb {
  constructor(private readonly db: DbOrTx) {}

  async routeRows() {
    // ai_routes / ai_providers — настройки роутера, содержимого семей нет
    return (await tagged("ai_routes", () => this.db.selectFrom("ai_routes").selectAll().execute())) as unknown as Record<string, unknown>[];
  }

  async routeRow(step: string) {
    const row = await tagged("ai_routes", () => this.db.selectFrom("ai_routes").selectAll().where("step", "=", step).executeTakeFirst());
    return (row as unknown as Record<string, unknown> | undefined) ?? null;
  }

  async providerRows() {
    return (await tagged("ai_providers", () => this.db.selectFrom("ai_providers").selectAll().execute())) as unknown as Record<string, unknown>[];
  }

  async hasUsageColumn(column: "env" | "family_id") {
    try {
      await this.db.selectFrom("ai_usage").select(column).limit(1).execute();
      return true;
    } catch {
      return false;
    }
  }

  async usageSince(since: Date, withEnv: boolean): Promise<AdminUsageLite[]> {
    const rows = await tagged("ai_usage", () =>
      (withEnv ? this.db.selectFrom("ai_usage").select([...USAGE_COLS, "env"]) : this.db.selectFrom("ai_usage").select([...USAGE_COLS]))
        .where("created_at", ">=", since.toISOString())
        .orderBy("id")
        .limit(ALL_ROWS)
        .execute(),
    );
    return rows.map(usage);
  }

  async recentErrors(limit: number): Promise<AdminUsageError[]> {
    const rows = await tagged("ai_usage", () =>
      this.db.selectFrom("ai_usage").select([...USAGE_COLS, "error"]).where("status", "in", ERROR_STATUSES).orderBy("created_at", "desc").limit(limit).execute(),
    );
    return rows.map((r) => ({ ...usage(r), error: r.error }));
  }

  async bookCostStories() {
    return tagged("stories", () =>
      this.db.selectFrom("stories").select(["id", "family_id", "status", "parent_story_id"]).orderBy("created_at").orderBy("id").limit(ALL_ROWS).execute(),
    );
  }

  async bookCostFamilies() {
    return tagged("families", () => this.db.selectFrom("families").select(["id", "is_demo"]).orderBy("created_at").orderBy("id").limit(ALL_ROWS).execute());
  }

  async bookCostUsage(optional: readonly ("family_id" | "env")[]): Promise<AdminBookCostUsage[]> {
    const withFamily = optional.includes("family_id");
    const cols = ["story_id", "status", "cost_usd", ...optional] as ("story_id" | "status" | "cost_usd" | "family_id" | "env")[];
    const rows = await tagged("ai_usage", () =>
      this.db
        .selectFrom("ai_usage")
        .select(cols)
        .where((eb) => (withFamily ? eb.or([eb("story_id", "is not", null), eb("family_id", "is not", null)]) : eb("story_id", "is not", null)))
        .where("status", "<>", "cache_hit")
        .orderBy("id")
        .limit(ALL_ROWS)
        .execute(),
    );
    return rows.map((r) => ({ ...r, cost_usd: num(r.cost_usd) }));
  }

  async updateRoute(step: string, patch: RouteRowPatch) {
    const set: { providers?: ReturnType<typeof json>; pinned_provider?: string | null; enabled?: boolean } = {};
    if (patch.providers !== undefined) set.providers = json(patch.providers);
    if (patch.pinned_provider !== undefined) set.pinned_provider = patch.pinned_provider;
    if (patch.enabled !== undefined) set.enabled = patch.enabled;
    if (!Object.keys(set).length) return; // пустой set — не запрос
    await tagged("ai_routes", () => this.db.updateTable("ai_routes").set(set).where("step", "=", step).execute());
  }

  async insertRoute(row: { step: string; providers: unknown[]; pinned_provider: string | null; timeout_ms: number; enabled: boolean }) {
    await tagged("ai_routes", () => this.db.insertInto("ai_routes").values({ ...row, providers: json(row.providers) }).execute());
  }

  async providerExists(provider: string) {
    const row = await tagged("ai_providers", () => this.db.selectFrom("ai_providers").select("provider").where("provider", "=", provider).executeTakeFirst());
    return Boolean(row);
  }

  async updateProvider(provider: string, patch: ProviderRowPatch) {
    const set = definedOnly(patch);
    if (!Object.keys(set).length) return;
    await tagged("ai_providers", () => this.db.updateTable("ai_providers").set(set).where("provider", "=", provider).execute());
  }

  async insertProvider(row: ProviderRowPatch & { provider: string }) {
    await tagged("ai_providers", () => this.db.insertInto("ai_providers").values({ ...definedOnly(row), provider: row.provider }).execute());
  }
}

/** undefined выпадает из патча (как у JSON.stringify в supabase-js); null остаётся — SQL NULL. */
function definedOnly(p: ProviderRowPatch): ProviderRowPatch {
  return Object.fromEntries(Object.entries(p).filter(([, v]) => v !== undefined)) as ProviderRowPatch;
}
