// А3-7: данные /admin/ai на supabase-js — запросы перенесены из app/admin/ai/_lib/source.ts (SupabaseSource) без изменений.
// Разбор строк (mergeRoutes / parseRouteRow / mergeProviders) и решение «обновить или создать» остались в app/admin/ai.
import type { SupabaseClient } from "@supabase/supabase-js";
import { fail, MAX_PAGES, PAGE } from "./supabase";
import type { AdminAiDb, AdminBookCostUsage, AdminUsageError, AdminUsageLite, ProviderRowPatch, RouteRowPatch } from "./types";

const USAGE_COLUMNS = "step, provider, model, status, cost_usd, created_at";
const ERROR_STATUSES = ["error", "rate_limited", "timeout"];

export class SupabaseAdminAi implements AdminAiDb {
  constructor(private readonly db: SupabaseClient) {}

  async routeRows() {
    const { data, error } = await this.db.from("ai_routes").select("*");
    fail("ai_routes", error);
    return (data ?? []) as Record<string, unknown>[];
  }

  async routeRow(step: string) {
    const { data, error } = await this.db.from("ai_routes").select("*").eq("step", step).maybeSingle();
    fail("ai_routes", error);
    return (data as Record<string, unknown> | null) ?? null;
  }

  async providerRows() {
    const { data, error } = await this.db.from("ai_providers").select("*");
    fail("ai_providers", error);
    return (data ?? []) as Record<string, unknown>[];
  }

  /** #211 / #204: колонки ai_usage.env и family_id появляются после workflow migrate — проба, как раньше. */
  async hasUsageColumn(column: "env" | "family_id") {
    const { error } = await this.db.from("ai_usage").select(column).limit(1);
    return !error;
  }

  async usageSince(since: Date, withEnv: boolean) {
    const columns = withEnv ? `${USAGE_COLUMNS}, env` : USAGE_COLUMNS;
    const rows: AdminUsageLite[] = [];
    for (let page = 0; page < MAX_PAGES; page++) {
      const { data, error } = await this.db
        .from("ai_usage")
        .select(columns)
        .gte("created_at", since.toISOString())
        .order("id", { ascending: true })
        .range(page * PAGE, page * PAGE + PAGE - 1);
      fail("ai_usage", error);
      rows.push(...((data ?? []) as unknown as AdminUsageLite[]));
      if (!data || data.length < PAGE) break;
    }
    return rows;
  }

  async recentErrors(limit: number) {
    const { data, error } = await this.db
      .from("ai_usage")
      .select(`${USAGE_COLUMNS}, error`)
      .in("status", ERROR_STATUSES)
      .order("created_at", { ascending: false })
      .limit(limit);
    fail("ai_usage", error);
    return (data ?? []) as unknown as AdminUsageError[];
  }

  /** Все строки таблицы страницами по 1000 (max_rows Supabase). */
  private async pages<T>(build: (from: number, to: number) => PromiseLike<{ data: unknown; error: { message: string } | null }>, what: string) {
    const out: T[] = [];
    for (let page = 0; page < MAX_PAGES; page++) {
      const { data, error } = await build(page * PAGE, page * PAGE + PAGE - 1);
      fail(what, error);
      const rows = (data ?? []) as T[];
      out.push(...rows);
      if (rows.length < PAGE) break;
    }
    return out;
  }

  bookCostStories() {
    return this.pages<{ id: string; family_id: string; status: string; parent_story_id: string | null }>(
      (a, b) => this.db.from("stories").select("id, family_id, status, parent_story_id").order("created_at", { ascending: true }).range(a, b),
      "stories",
    );
  }

  bookCostFamilies() {
    return this.pages<{ id: string; is_demo: boolean | null }>(
      (a, b) => this.db.from("families").select("id, is_demo").order("created_at", { ascending: true }).range(a, b),
      "families",
    );
  }

  bookCostUsage(optional: readonly ("family_id" | "env")[]) {
    const columns = ["story_id", "status", "cost_usd", ...optional].join(", ");
    const linked = optional.includes("family_id") ? "story_id.not.is.null,family_id.not.is.null" : "story_id.not.is.null";
    return this.pages<AdminBookCostUsage>(
      (a, b) => this.db.from("ai_usage").select(columns).or(linked).neq("status", "cache_hit").order("id", { ascending: true }).range(a, b),
      "ai_usage",
    );
  }

  async updateRoute(step: string, patch: RouteRowPatch) {
    const { error } = await this.db.from("ai_routes").update(patch).eq("step", step);
    fail("ai_routes", error);
  }

  async insertRoute(row: { step: string; providers: unknown[]; pinned_provider: string | null; timeout_ms: number; enabled: boolean }) {
    const { error } = await this.db.from("ai_routes").insert(row);
    fail("ai_routes", error);
  }

  async providerExists(provider: string) {
    const { data, error } = await this.db.from("ai_providers").select("provider").eq("provider", provider).maybeSingle();
    fail("ai_providers", error);
    return Boolean(data);
  }

  async updateProvider(provider: string, patch: ProviderRowPatch) {
    const res = await this.db.from("ai_providers").update(patch).eq("provider", provider);
    fail("ai_providers", res.error);
  }

  async insertProvider(row: ProviderRowPatch & { provider: string }) {
    const res = await this.db.from("ai_providers").insert(row);
    fail("ai_providers", res.error);
  }
}
