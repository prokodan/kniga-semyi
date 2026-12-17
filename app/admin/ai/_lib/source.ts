// Источник данных админки: база через порт lib/db/admin (А3-7: Kysely или supabase-js) или MemoryStore роутера (локально без базы).
// Пишем только в ai_routes / ai_providers — роутер читает их на каждом вызове, деплой не нужен.
import type { AdminAiDb } from "@/lib/db/admin";
import type { ProviderSettings, Route, RouteEntry } from "@/lib/ai/config";
import type { MemoryStore } from "@/lib/ai/store";
import type { AiProviderName, AiStep } from "@/lib/ai/types";
import { AdminEditError, langStepOf, mergeProviders, mergeRoutes, parseRouteRow, type ProviderView, type RouteView } from "./routes";
import type { BookCostFamily, BookCostStory, BookCostUsage } from "./book-cost";
import type { UsageError, UsageLite } from "./stats";

/** #105 п. 6: строки для себестоимости книги (за всё время). */
export interface BookCostRows {
  usage: BookCostUsage[];
  stories: BookCostStory[];
  families: BookCostFamily[];
}

export interface RoutePatch {
  providers?: RouteEntry[];
  pinned_provider?: AiProviderName | null;
  enabled?: boolean;
}

export type ProviderPatch = Partial<Omit<ProviderSettings, "provider">>;

export interface AdminSource {
  kind: "supabase" | "memory";
  listRoutes(): Promise<RouteView[]>;
  getRoute(step: AiStep): Promise<RouteView>;
  listProviders(routes: RouteView[]): Promise<ProviderView[]>;
  usageSince(since: Date): Promise<UsageLite[]>;
  recentErrors(limit: number): Promise<UsageError[]>;
  saveRoute(step: AiStep, patch: RoutePatch): Promise<void>;
  saveProvider(provider: string, patch: ProviderPatch): Promise<void>;
  bookCostRows(): Promise<BookCostRows>;
}

const ERROR_STATUSES = ["error", "rate_limited", "timeout"];

/** База (прод, staging): запросы — в lib/db/admin; здесь разбор строк и решение «обновить или создать». */
export class DbSource implements AdminSource {
  kind = "supabase" as const;
  constructor(private db: AdminAiDb) {}

  async listRoutes() {
    return mergeRoutes(await this.db.routeRows());
  }

  async getRoute(step: AiStep) {
    return parseRouteRow(step, await this.db.routeRow(step));
  }

  async listProviders(routes: RouteView[]) {
    return mergeProviders(await this.db.providerRows(), routes);
  }

  /** #211: колонка ai_usage.env есть? (до migrate её нет — читаем без неё, всё = prod) */
  private hasEnv: boolean | null = null;

  async usageSince(since: Date): Promise<UsageLite[]> {
    if (this.hasEnv === null) this.hasEnv = await this.db.hasUsageColumn("env");
    return this.db.usageSince(since, this.hasEnv);
  }

  async bookCostRows(): Promise<BookCostRows> {
    const stories = await this.db.bookCostStories();
    const families = await this.db.bookCostFamilies();
    // #204: family_id и env появляются после workflow migrate — без них считаем по story_id и как prod.
    const optional: ("family_id" | "env")[] = [];
    for (const column of ["family_id", "env"] as const) {
      if (await this.db.hasUsageColumn(column)) optional.push(column);
    }
    const usage = await this.db.bookCostUsage(optional);
    return { usage, stories, families };
  }

  async recentErrors(limit: number): Promise<UsageError[]> {
    return this.db.recentErrors(limit);
  }

  async saveRoute(step: AiStep, patch: RoutePatch) {
    const current = await this.getRoute(step);
    if (current.source === "db") {
      await this.db.updateRoute(step, patch);
      return;
    }
    // Строки нет — создаём из значений по умолчанию (как их видит роутер) с правкой поверх.
    await this.db.insertRoute({
      step,
      providers: patch.providers ?? current.providers,
      pinned_provider: patch.pinned_provider !== undefined ? patch.pinned_provider : current.pinned_provider,
      timeout_ms: current.timeout_ms,
      enabled: patch.enabled ?? current.enabled,
    });
  }

  async saveProvider(provider: string, patch: ProviderPatch) {
    if (await this.db.providerExists(provider)) {
      await this.db.updateProvider(provider, patch);
      return;
    }
    const routes = await this.listRoutes();
    const base = mergeProviders([], routes).find((p) => p.provider === provider);
    if (!base) throw new AdminEditError(`Неизвестный провайдер ${provider}.`);
    const { source: _source, ...settings } = base;
    void _source;
    await this.db.insertProvider({ ...settings, ...patch, provider });
  }
}

/** Локально без базы: читаем и правим тот же MemoryStore, которым пользуется роутер. */
export class MemorySource implements AdminSource {
  kind = "memory" as const;
  constructor(private store: MemoryStore) {}

  async listRoutes() {
    // Л4c (#1343): и строки языка (assemble:ko) — в памяти они лежат отдельно (MemoryStore.langRoutes), как их читает роутер
    const lang = Object.entries(this.store.langRoutes).map(([step, r]) => ({ ...r, step }));
    const rows = [...Object.values(this.store.routes), ...lang].map((r) => ({ ...r }) as unknown as Record<string, unknown>);
    return mergeRoutes(rows);
  }

  /** Строки ai_routes в памяти: шаг — routes, строка языка `<шаг>:<язык>` — langRoutes (Л4c). */
  private table(step: AiStep): Record<string, Route> {
    return langStepOf(step) ? this.store.langRoutes : (this.store.routes as Record<string, Route>);
  }

  async getRoute(step: AiStep) {
    const r = this.table(step)[step];
    return parseRouteRow(step, r ? ({ ...r } as unknown as Record<string, unknown>) : null);
  }

  async listProviders(routes: RouteView[]) {
    const rows = Object.values(this.store.providers).map((p) => ({ ...p }) as unknown as Record<string, unknown>);
    return mergeProviders(rows, routes);
  }

  async usageSince(since: Date) {
    return this.store.usage.filter((r) => new Date(r.created_at) >= since).map((r) => ({ ...r }));
  }

  async bookCostRows(): Promise<BookCostRows> {
    // Локально без базы: семьи и истории — в памяти другого модуля; расход есть, а семей нет → пустая сводка.
    return { usage: this.store.usage.map((r) => ({ ...r, story_id: r.story_id ?? null })), stories: [], families: [] };
  }

  async recentErrors(limit: number) {
    return this.store.usage
      .filter((r) => ERROR_STATUSES.includes(r.status))
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .slice(0, limit)
      .map((r) => ({ ...r, error: r.error ?? null }));
  }

  async saveRoute(step: AiStep, patch: RoutePatch) {
    const current = await this.getRoute(step);
    const { source: _s, updated_at: _u, ...route } = current;
    void _s;
    void _u;
    this.table(step)[step] = { ...route, ...patch };
  }

  async saveProvider(provider: string, patch: ProviderPatch) {
    const routes = await this.listRoutes();
    const current = (await this.listProviders(routes)).find((p) => p.provider === provider);
    if (!current) throw new AdminEditError(`Неизвестный провайдер ${provider}.`);
    const { source: _s, ...settings } = current;
    void _s;
    this.store.providers[provider as AiProviderName] = { ...settings, ...patch };
  }
}
