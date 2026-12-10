// А3-7: данные вкладок «Проверки», «Изменения», «История» (/admin/quality/**) на supabase-js — запросы перенесены из
// app/admin/quality/{checks,changes}/_lib/store.ts и now-actions.ts без изменений. Банк и разбор отзывов, которые уже
// есть в области quality (QualityRepo, DigestRepo), здесь не повторяются.
import type { SupabaseClient } from "@supabase/supabase-js";
import type { QualityProposal } from "@/lib/quality/findings";
import { fail } from "./supabase";
import type { AdminQualityDb, AdminQualityItem, AdminQualityPersona, AdminQualityRun, AdminQualityText, FindingBrief, ProposalStatePatch } from "./types";

export const PROPOSAL_COLS =
  "id, pair, findings, components, branch, pr_number, pr_url, files, issues, summary, eval_before, eval_after, status, reject_reason, trigger, run_id, error, created_at, updated_at";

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

  async proposals(opts: { pair?: string; statuses?: readonly string[]; limit: number }): Promise<QualityProposal[]> {
    let q = this.db.from("quality_proposals").select(PROPOSAL_COLS).order("created_at", { ascending: false }).limit(opts.limit);
    if (opts.pair) q = q.eq("pair", opts.pair);
    if (opts.statuses?.length) q = q.in("status", [...opts.statuses]);
    const { data, error } = await q;
    fail("quality_proposals", error);
    return (data ?? []) as unknown as QualityProposal[];
  }

  async proposal(id: string): Promise<QualityProposal | null> {
    const { data, error } = await this.db.from("quality_proposals").select(PROPOSAL_COLS).eq("id", id).maybeSingle();
    fail("quality_proposals", error);
    return (data as QualityProposal | null) ?? null;
  }

  async patchProposal(id: string, patch: ProposalStatePatch): Promise<void> {
    const { error } = await this.db.from("quality_proposals").update(patch).eq("id", id);
    fail("quality_proposals", error);
  }

  async findingBriefs(ids: readonly string[]): Promise<FindingBrief[]> {
    const out: FindingBrief[] = [];
    for (let i = 0; i < ids.length; i += 100) {
      const { data: fs, error } = await this.db
        .from("quality_findings")
        .select("id, pair, component, severity, summary, count, feedback_ids, fix")
        .in("id", ids.slice(i, i + 100));
      fail("quality_findings", error);
      for (const f of (fs ?? []) as FindingBrief[]) out.push({ ...f, feedback_ids: f.feedback_ids ?? [] });
    }
    return out;
  }

  async releaseFindings(ids: readonly string[], proposalId: string, patch: { status: string; proposal_id?: null }): Promise<number> {
    if (!ids.length) return 0;
    const { data, error } = await this.db.from("quality_findings").update(patch).in("id", [...ids]).eq("proposal_id", proposalId).select("id");
    fail("quality_findings", error);
    return (data ?? []).length;
  }
}
