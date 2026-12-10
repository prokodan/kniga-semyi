// А3-8: прежний SupabaseQualityRepo (банк проверок) перенесён из lib/quality/repo.ts без изменений — только импорты.
// Без server-only: его читают scripts/quality-run.ts и scripts/quality-propose.ts (клиент staging передаётся снаружи).
import type { SupabaseClient } from "@supabase/supabase-js";
import { chunks, normRun, normText, P_COLS, R_COLS, T_COLS, type NewItem, type NewPersona, type NewRun, type NewText, type QualityRepo } from "@/lib/quality/repo";
import { avgRating } from "@/lib/quality/core";
import {
  EMPTY_COUNTERS,
  type CardCounters,
  type QualityKind,
  type QualityPair,
  type QualityPersona,
  type QualityRun,
  type QualityStatus,
  type QualityText,
} from "@/lib/quality/types";

export class SupabaseQualityRepo implements QualityRepo {
  constructor(private readonly db: SupabaseClient) {}

  async personas(pair?: QualityPair): Promise<QualityPersona[]> {
    let q = this.db.from("quality_personas").select(P_COLS).order("created_at");
    if (pair) q = q.eq("pair", pair);
    const { data, error } = await q.limit(500);
    if (error) throw new Error(`quality_personas: ${error.message}`);
    return (data ?? []) as QualityPersona[];
  }

  async texts(pair?: QualityPair): Promise<QualityText[]> {
    let q = this.db.from("quality_texts").select(T_COLS).order("created_at");
    if (pair) q = q.eq("pair", pair);
    const { data, error } = await q.limit(1000);
    if (error) throw new Error(`quality_texts: ${error.message}`);
    return ((data ?? []) as QualityText[]).map(normText);
  }

  async addPersona(p: NewPersona): Promise<QualityPersona> {
    const { data, error } = await this.db.from("quality_personas").insert(p).select(P_COLS).single();
    if (error) throw new Error(`quality_personas: ${error.message}`);
    return data as QualityPersona;
  }

  async addText(t: NewText): Promise<QualityText> {
    const { data, error } = await this.db.from("quality_texts").insert(t).select(T_COLS).single();
    if (error) throw new Error(`quality_texts: ${error.message}`);
    return normText(data as QualityText);
  }

  async setStatus(kind: QualityKind, ids: string[], status: QualityStatus, onlyFrom?: QualityStatus): Promise<void> {
    if (!ids.length) return;
    const table = kind === "persona" ? "quality_personas" : "quality_texts";
    for (const part of chunks(ids)) {
      let q = this.db.from(table).update({ status }).in("id", part);
      if (onlyFrom) q = q.eq("status", onlyFrom);
      const { error } = await q;
      if (error) throw new Error(`${table}: ${error.message}`);
    }
  }

  async upsertSeed(personas: NewPersona[], texts: NewText[]): Promise<{ personas: number; texts: number }> {
    const ins = async (table: string, rows: { seed_key?: string | null }[]) => {
      if (!rows.length) return 0;
      const { data, error } = await this.db.from(table).upsert(rows, { onConflict: "seed_key", ignoreDuplicates: true }).select("id");
      if (error) throw new Error(`${table}: ${error.message}`);
      return (data ?? []).length;
    };
    // личности первыми: тексты ссылаются на них (persona_id)
    const p = await ins("quality_personas", personas);
    const t = await ins("quality_texts", texts);
    return { personas: p, texts: t };
  }

  async addRun(run: NewRun, items: NewItem[]): Promise<QualityRun> {
    const { data, error } = await this.db.from("quality_runs").insert(run).select(R_COLS).single();
    if (error) throw new Error(`quality_runs: ${error.message}`);
    const created = normRun(data as QualityRun);
    if (items.length) {
      const { error: e2 } = await this.db.from("quality_items").insert(items.map((i) => ({ ...i, run_id: created.id })));
      if (e2) throw new Error(`quality_items: ${e2.message}`);
    }
    return created;
  }

  async runs(pair: QualityPair, limit = 20): Promise<QualityRun[]> {
    const { data, error } = await this.db.from("quality_runs").select(R_COLS).eq("pair", pair).order("created_at", { ascending: false }).limit(limit);
    if (error) throw new Error(`quality_runs: ${error.message}`);
    return ((data ?? []) as QualityRun[]).map(normRun);
  }

  async counters(pair: QualityPair): Promise<Map<string, CardCounters>> {
    const out = new Map<string, CardCounters>();
    const get = (id: string) => {
      let c = out.get(id);
      if (!c) out.set(id, (c = { ...EMPTY_COUNTERS }));
      return c;
    };
    const { data: runs, error } = await this.db.from("quality_runs").select("id, ref_id, status, created_at").eq("pair", pair).limit(5000);
    if (error) throw new Error(`quality_runs: ${error.message}`);
    const runRef = new Map<string, string>();
    for (const r of (runs ?? []) as { id: string; ref_id: string; status: string; created_at: string }[]) {
      runRef.set(r.id, r.ref_id);
      const c = get(r.ref_id);
      if (r.status !== "error") c.runs += 1;
      if (!c.lastRunAt || r.created_at > c.lastRunAt) c.lastRunAt = r.created_at;
    }
    if (!runRef.size) return out;

    // quality_items → review_items (item_ref — колонка Q2 #353) → review_feedback. Нет колонки / таблиц — только прогоны.
    const itemRef = new Map<string, string>();
    for (const part of chunks([...runRef.keys()])) {
      const { data } = await this.db.from("quality_items").select("id, run_id").in("run_id", part);
      for (const i of (data ?? []) as { id: string; run_id: string }[]) itemRef.set(i.id, runRef.get(i.run_id)!);
    }
    if (!itemRef.size) return out;
    const reviewRef = new Map<string, { ref: string; link: string }>();
    for (const part of chunks([...itemRef.keys()])) {
      const { data, error: e2 } = await this.db.from("review_items").select("id, link_id, item_ref").in("item_ref", part);
      if (e2) return out; // до миграции Q2 — колонки item_ref нет
      for (const r of (data ?? []) as { id: string; link_id: string; item_ref: string }[]) reviewRef.set(r.id, { ref: itemRef.get(r.item_ref)!, link: r.link_id });
    }
    const links = new Map<string, Set<string>>();
    for (const { ref, link } of reviewRef.values()) (links.get(ref) ?? links.set(ref, new Set()).get(ref)!).add(link);
    for (const [ref, set] of links) get(ref).links = set.size;

    const fbByRef = new Map<string, { ratings?: unknown; criteria?: unknown; skipped?: boolean | null; item_id: string }[]>();
    for (const part of chunks([...reviewRef.keys()])) {
      const { data, error: e3 } = await this.db.from("review_feedback").select("*").in("item_id", part);
      if (e3) return out;
      for (const f of (data ?? []) as { item_id: string; ratings?: unknown; criteria?: unknown; skipped?: boolean | null }[]) {
        const ref = reviewRef.get(f.item_id)?.ref;
        if (ref) (fbByRef.get(ref) ?? fbByRef.set(ref, []).get(ref)!).push(f);
      }
    }
    for (const [ref, rows] of fbByRef) {
      const c = get(ref);
      c.reviewed = new Set(rows.filter((r) => !r.skipped).map((r) => r.item_id)).size;
      c.avg = avgRating(rows);
    }
    return out;
  }

  async reviewItemCards(reviewItemIds: string[]): Promise<Map<string, string>> {
    const out = new Map<string, string>();
    const ids = [...new Set(reviewItemIds)];
    if (!ids.length) return out;
    const itemOf = new Map<string, string>();
    for (const part of chunks(ids)) {
      const { data, error } = await this.db.from("review_items").select("id, item_ref").in("id", part);
      if (error) throw new Error(`review_items: ${error.message}`);
      for (const r of (data ?? []) as { id: string; item_ref: string | null }[]) if (r.item_ref) itemOf.set(r.id, r.item_ref);
    }
    const runOf = new Map<string, string>();
    for (const part of chunks([...new Set(itemOf.values())])) {
      const { data, error } = await this.db.from("quality_items").select("id, run_id").in("id", part);
      if (error) throw new Error(`quality_items: ${error.message}`);
      for (const r of (data ?? []) as { id: string; run_id: string }[]) runOf.set(r.id, r.run_id);
    }
    const refOf = new Map<string, string>();
    for (const part of chunks([...new Set(runOf.values())])) {
      const { data, error } = await this.db.from("quality_runs").select("id, ref_id").in("id", part);
      if (error) throw new Error(`quality_runs: ${error.message}`);
      for (const r of (data ?? []) as { id: string; ref_id: string }[]) refOf.set(r.id, r.ref_id);
    }
    for (const [rid, item] of itemOf) {
      const ref = refOf.get(runOf.get(item) ?? "");
      if (ref) out.set(rid, ref);
    }
    return out;
  }

  async runSpendSince(since: Date): Promise<number> {
    const { data, error } = await this.db.from("quality_runs").select("cost_usd").gte("created_at", since.toISOString()).limit(5000);
    if (error) throw new Error(`quality_runs: ${error.message}`);
    return (data ?? []).reduce((s, r) => s + Number((r as { cost_usd: unknown }).cost_usd ?? 0), 0);
  }
}
