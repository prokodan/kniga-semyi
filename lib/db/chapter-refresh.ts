// Чат T / 1D: очередь пересборки главы — таблица chapter_refresh и её функции (миграция 20261205160000). Правила —
// lib/book/assemble/refresh-core.ts (там же хранилище в памяти: тесты сверяют обе реализации). А2б: перенесено сюда из
// lib/book/assemble/refresh.ts без изменений (правило долга ADR 0001: .from / .rpc — только в lib/db).
// Без `import "server-only"`: клиент передаётся параметром; тесты гоняют модуль без Next.
import type { SupabaseClient } from "@supabase/supabase-js";
import { REFRESH_CEILING_MS, REFRESH_LEASE_MS, REFRESH_MAX_PER_FAMILY, type RefreshKey, type RefreshRow, type RefreshStore } from "@/lib/book/assemble/refresh-core";
import type { LifeBlock } from "@/lib/types";

type Raw = {
  family_id: string;
  storyteller_id: string;
  block: LifeBlock;
  first_marked_at: string;
  due_at: string;
  reasons: string[] | null;
  running_until: string | null;
  rerun: boolean;
  run_id: string | null;
};

const ts = (v: string | null) => (v ? Date.parse(v) : null);
const iso = (n: number) => new Date(n).toISOString();

function fromRaw(r: Raw): RefreshRow {
  return {
    familyId: r.family_id,
    storytellerId: r.storyteller_id,
    block: r.block,
    firstMarkedAt: Date.parse(r.first_marked_at),
    dueAt: Date.parse(r.due_at),
    reasons: r.reasons ?? [],
    runningUntil: ts(r.running_until),
    rerun: Boolean(r.rerun),
    runId: r.run_id,
  };
}

const args = (k: RefreshKey) => ({ p_family: k.familyId, p_storyteller: k.storytellerId, p_block: k.block });
const match = (k: RefreshKey) => ({ family_id: k.familyId, storyteller_id: k.storytellerId, block: k.block });
const first = (data: unknown): Raw | null => (Array.isArray(data) ? ((data[0] as Raw | undefined) ?? null) : ((data as Raw | null) ?? null));

/** Таблица chapter_refresh и её функции (миграция 20261205160000). */
export function sqlRefreshStore(db: SupabaseClient): RefreshStore {
  return {
    async mark(key, reason, windowMs, now) {
      const { data, error } = await db.rpc("chapter_refresh_mark", { ...args(key), p_reason: reason, p_window_ms: windowMs, p_ceiling_ms: REFRESH_CEILING_MS, p_now: iso(now) });
      if (error) throw new Error(`chapter_refresh_mark: ${error.message}`);
      return fromRaw(first(data)!);
    },
    async claim(key, runId, now) {
      const { data, error } = await db.rpc("chapter_refresh_claim", { ...args(key), p_run: runId, p_lease_ms: REFRESH_LEASE_MS, p_max_family: REFRESH_MAX_PER_FAMILY, p_now: iso(now) });
      if (error) throw new Error(`chapter_refresh_claim: ${error.message}`);
      return Boolean(first(data));
    },
    async extend(key, runId, now) {
      const { data, error } = await db.from("chapter_refresh").update({ running_until: iso(now + REFRESH_LEASE_MS), updated_at: iso(now) }).match({ ...match(key), run_id: runId }).select("block");
      if (error) throw new Error(`chapter_refresh extend: ${error.message}`);
      return Boolean(data?.length);
    },
    async park(key, runId, dueAt, now) {
      const { error } = await db.from("chapter_refresh").update({ running_until: null, run_id: null, rerun: false, due_at: iso(dueAt), updated_at: iso(now) }).match({ ...match(key), run_id: runId });
      if (error) throw new Error(`chapter_refresh park: ${error.message}`);
    },
    async finish(key, runId, now) {
      const { data, error } = await db.rpc("chapter_refresh_finish", { ...args(key), p_run: runId, p_now: iso(now) });
      if (error) throw new Error(`chapter_refresh_finish: ${error.message}`);
      const r = first(data);
      return r ? fromRaw(r) : null;
    },
    async get(key) {
      const { data, error } = await db.from("chapter_refresh").select("*").match(match(key)).maybeSingle();
      if (error) throw new Error(`chapter_refresh: ${error.message}`);
      return data ? fromRaw(data as Raw) : null;
    },
    async due(now, o = {}) {
      const base = db.from("chapter_refresh").select("*").lte("due_at", iso(now)).or(`running_until.is.null,running_until.lte."${iso(now)}"`);
      const { data, error } = await (o.familyId ? base.eq("family_id", o.familyId) : base).order("due_at", { ascending: true }).limit(o.limit ?? 8);
      if (error) throw new Error(`chapter_refresh due: ${error.message}`);
      return ((data ?? []) as Raw[]).map(fromRaw);
    },
    async sweep(now, maxAgeMs) {
      // limit у delete в PostgREST требует order и настройки сервера — строк единицы, удаляем все подходящие
      const before = iso(now - maxAgeMs);
      // те же условия, что у хранилища в памяти: брошена (никто не трогал), не собирается, без rerun
      const { data, error } = await db
        .from("chapter_refresh")
        .delete()
        .lt("first_marked_at", before)
        .lt("updated_at", before)
        .eq("rerun", false)
        .or(`running_until.is.null,running_until.lte."${iso(now)}"`)
        .select("*");
      if (error) throw new Error(`chapter_refresh sweep: ${error.message}`);
      return ((data ?? []) as Raw[]).map(fromRaw);
    },
  };
}

