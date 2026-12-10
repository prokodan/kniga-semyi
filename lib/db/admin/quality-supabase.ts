// А3-7: данные вкладок «Проверки», «Изменения», «История» (/admin/quality/**) на supabase-js — запросы перенесены из
// app/admin/quality/checks/_lib/store.ts и now-actions.ts без изменений. Банк и разбор отзывов (в том числе предложения
// правок: список, карточка, статус, находки) — в области quality (QualityRepo, DigestRepo, #1025), здесь не повторяются.
import type { SupabaseClient } from "@supabase/supabase-js";
import { fail } from "./supabase";
import type { AdminQualityDb, AdminQualityItem, AdminQualityPersona, AdminQualityRun, AdminQualityText } from "./types";

export class SupabaseAdminQuality implements AdminQualityDb {
  constructor(private readonly db: SupabaseClient) {}

  async pairFindings(pair: string, limit: number) {
    const { data } = await this.db.from("quality_findings").select("fix, summary").eq("pair", pair).eq("status", "new").limit(limit);
    return (data ?? []) as { fix?: { wrong?: string; right?: string } | null; summary?: string }[];
  }

  async materialItems(from: string, to: string, limit: number): Promise<AdminQualityItem[]> {
    const { data, error } = await this.db
      .from("quality_items")
      .select("id, run_id, position, title, src_text, out_text, lang_from, lang_to, focus_terms")
      .eq("lang_from", from)
      .eq("lang_to", to)
      .eq("step", "translate")
      .order("created_at", { ascending: false })
      .limit(limit);
    fail("quality_items", error);
    return (data ?? []) as AdminQualityItem[];
  }

  async runsByIds(ids: readonly string[]): Promise<AdminQualityRun[]> {
    if (!ids.length) return [];
    const { data, error } = await this.db.from("quality_runs").select("id, kind, ref_id, commit_sha").in("id", [...ids]);
    fail("quality_runs", error);
    return (data ?? []) as AdminQualityRun[];
  }

  async textsByIds(ids: readonly string[]): Promise<AdminQualityText[]> {
    if (!ids.length) return [];
    const { data, error } = await this.db.from("quality_texts").select("id, event, nuance_tags, persona_id").in("id", [...ids]);
    fail("quality_texts", error);
    return (data ?? []) as AdminQualityText[];
  }

  async personasByIds(ids: readonly string[]): Promise<AdminQualityPersona[]> {
    if (!ids.length) return [];
    const { data, error } = await this.db.from("quality_personas").select("id, name, bio").in("id", [...ids]);
    fail("quality_personas", error);
    return (data ?? []) as AdminQualityPersona[];
  }

  async textIdOfItem(itemRef: string): Promise<string | null> {
    const { data: qi } = await this.db.from("quality_items").select("run_id").eq("id", itemRef).maybeSingle();
    const runId = (qi as { run_id?: string } | null)?.run_id;
    if (!runId) return null;
    const { data: run } = await this.db.from("quality_runs").select("kind, ref_id").eq("id", runId).maybeSingle();
    const r = run as { kind?: string; ref_id?: string } | null;
    return r?.kind === "text" && r.ref_id ? r.ref_id : null;
  }
}
