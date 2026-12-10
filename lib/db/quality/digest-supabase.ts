// А3-8: прежний SupabaseDigestRepo (разбор отзывов) перенесён из lib/quality/digest-repo.ts без изменений — только импорты.
// Без server-only: его читает scripts/quality-propose.ts (клиент staging передаётся снаружи).
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  beforeQualityB,
  chunks,
  D_COLS,
  DIGEST_STALE_MS,
  F_COLS,
  F_COLS_LEGACY,
  noDecisionColumn,
  normD,
  normF,
  P_COLS,
  type DigestRepo,
  type FindingsQuery,
  type NewProposal,
  type ProposalPatch,
} from "@/lib/quality/digest-repo";
import { legacyDecisionShape, type FindingDraft, type FindingStatus, type QualityDigest, type QualityFinding, type QualityProposal, type RawUnit } from "@/lib/quality/findings";

export class SupabaseDigestRepo implements DigestRepo {
  constructor(private readonly db: SupabaseClient) {}

  async reviewUnits(opts: { linkId?: string; limit?: number } = {}): Promise<RawUnit[]> {
    let q = this.db.from("review_links").select("id, pair, reviewer_label").order("created_at", { ascending: false });
    if (opts.linkId) q = q.eq("id", opts.linkId);
    const { data: links, error } = await q.limit(opts.limit ?? 60);
    if (error) throw new Error(`review_links: ${error.message}`);
    const ls = (links ?? []) as RawUnit["link"][];
    if (!ls.length) return [];
    const items: (RawUnit["item"] & { link_id: string })[] = [];
    for (const part of chunks(ls.map((l) => l.id))) {
      const { data, error: e2 } = await this.db
        .from("review_items")
        .select("id, link_id, kind, title, source_text, model_text, persona, prompt_version, focus_terms")
        .in("link_id", part);
      if (e2) throw new Error(`review_items: ${e2.message}`);
      items.push(...((data ?? []) as (RawUnit["item"] & { link_id: string })[]));
    }
    const fb = new Map<string, RawUnit["feedback"]>();
    for (const part of chunks(items.map((i) => i.id))) {
      const { data, error: e3 } = await this.db
        .from("review_feedback")
        .select("id, item_id, paragraph, edited_text, ratings, comment, skipped, terms, updated_at")
        .in("item_id", part);
      if (e3) throw new Error(`review_feedback: ${e3.message}`);
      for (const f of (data ?? []) as (RawUnit["feedback"][number] & { item_id: string })[]) {
        const list = fb.get(f.item_id) ?? [];
        list.push(f);
        fb.set(f.item_id, list);
      }
    }
    const byLink = new Map(ls.map((l) => [l.id, l]));
    return items.filter((i) => fb.has(i.id)).map((i) => ({ link: byLink.get(i.link_id)!, item: i, feedback: fb.get(i.id)! }));
  }

  async seen(itemIds: string[]): Promise<Map<string, string>> {
    const out = new Map<string, string>();
    for (const part of chunks(itemIds)) {
      const { data, error } = await this.db.from("quality_digest_items").select("item_id, feedback_at").in("item_id", part);
      if (error) throw new Error(`quality_digest_items: ${error.message}`);
      for (const r of (data ?? []) as { item_id: string; feedback_at: string }[]) out.set(r.item_id, r.feedback_at);
    }
    return out;
  }

  async markSeen(rows: { item_id: string; feedback_at: string; digest_id: string; findings: number }[]): Promise<void> {
    if (!rows.length) return;
    const { error } = await this.db
      .from("quality_digest_items")
      .upsert(rows.map((r) => ({ ...r, analyzed_at: new Date().toISOString() })), { onConflict: "item_id" });
    if (error) throw new Error(`quality_digest_items: ${error.message}`);
  }

  async findings(opts: FindingsQuery = {}): Promise<QualityFinding[]> {
    const run = (cols: string) => {
      let q = this.db.from("quality_findings").select(cols).order("updated_at", { ascending: false });
      if (opts.pair) q = q.eq("pair", opts.pair);
      if (opts.statuses?.length) q = q.in("status", opts.statuses);
      if (opts.ids?.length) q = q.in("id", opts.ids);
      if (opts.component) q = q.eq("component", opts.component);
      if (opts.fingerprints?.length) q = q.in("fingerprint", opts.fingerprints);
      return q.limit(500);
    };
    let { data, error } = await run(F_COLS);
    if (noDecisionColumn(error)) ({ data, error } = await run(F_COLS_LEGACY));
    if (error) throw new Error(`quality_findings: ${error.message}`);
    return ((data ?? []) as unknown as QualityFinding[]).map(normF);
  }

  async insertFindings(drafts: FindingDraft[]): Promise<QualityFinding[]> {
    if (!drafts.length) return [];
    let { data, error } = await this.db.from("quality_findings").insert(drafts).select(F_COLS);
    // до миграции #477: без колонки decision вставка откатывается целиком (select в том же запросе) — повторяем по-старому
    if (noDecisionColumn(error)) ({ data, error } = await this.db.from("quality_findings").insert(drafts).select(F_COLS_LEGACY));
    if (error) throw Object.assign(new Error(`quality_findings: ${error.message}`), { code: error.code });
    return ((data ?? []) as unknown as QualityFinding[]).map(normF);
  }

  async updateFinding(id: string, patch: Partial<Omit<QualityFinding, "id" | "created_at" | "updated_at">>): Promise<void> {
    let { error } = await this.db.from("quality_findings").update(patch).eq("id", id);
    if (beforeQualityB(error) && ("decision" in patch || patch.status === "accepted")) {
      ({ error } = await this.db.from("quality_findings").update(legacyDecisionShape(patch)).eq("id", id));
    }
    if (error) throw Object.assign(new Error(`quality_findings: ${error.message}`), { code: error.code });
  }

  async setFindingStatus(ids: string[], status: FindingStatus, proposalId?: string | null): Promise<void> {
    for (const part of chunks(ids)) {
      const patch: Record<string, unknown> = { status };
      if (proposalId !== undefined) patch.proposal_id = proposalId;
      const { error } = await this.db.from("quality_findings").update(patch).in("id", part);
      if (error) throw new Error(`quality_findings: ${error.message}`);
    }
  }

  async startDigest(trigger: string): Promise<QualityDigest | null> {
    const stale = new Date(Date.now() - DIGEST_STALE_MS).toISOString();
    await this.db.from("quality_digests").update({ status: "error", error: "разбор не завершился (лимит функции?)", finished_at: new Date().toISOString() }).eq("status", "running").lt("started_at", stale);
    const { data: busy, error } = await this.db.from("quality_digests").select("id").eq("status", "running").gte("started_at", stale).limit(1);
    if (error) throw new Error(`quality_digests: ${error.message}`);
    if ((busy ?? []).length) return null;
    const { data, error: e2 } = await this.db.from("quality_digests").insert({ trigger }).select(D_COLS).single();
    if (e2) throw new Error(`quality_digests: ${e2.message}`);
    return normD(data as QualityDigest);
  }

  async finishDigest(id: string, patch: Partial<Omit<QualityDigest, "id" | "started_at">>): Promise<void> {
    const { error } = await this.db.from("quality_digests").update({ finished_at: new Date().toISOString(), ...patch }).eq("id", id);
    if (error) throw new Error(`quality_digests: ${error.message}`);
  }

  async digests(limit = 10): Promise<QualityDigest[]> {
    const { data, error } = await this.db.from("quality_digests").select(D_COLS).order("started_at", { ascending: false }).limit(limit);
    if (error) throw new Error(`quality_digests: ${error.message}`);
    return ((data ?? []) as QualityDigest[]).map(normD);
  }

  async spentSince(since: Date): Promise<number> {
    const { data, error } = await this.db.from("ai_usage").select("cost_usd").eq("step", "quality_analyze").gte("created_at", since.toISOString()).limit(5000);
    if (error) throw new Error(`ai_usage: ${error.message}`);
    return (data ?? []).reduce((s, r) => s + Number((r as { cost_usd: unknown }).cost_usd ?? 0), 0);
  }

  async addProposal(p: NewProposal): Promise<QualityProposal> {
    const { data, error } = await this.db.from("quality_proposals").insert(p).select(P_COLS).single();
    if (error) throw new Error(`quality_proposals: ${error.message}`);
    return data as QualityProposal;
  }

  async updateProposal(id: string, patch: ProposalPatch): Promise<void> {
    const { error } = await this.db.from("quality_proposals").update(patch).eq("id", id);
    if (error) throw new Error(`quality_proposals: ${error.message}`);
  }

  async proposals(opts: { pair?: string; statuses?: readonly string[]; limit?: number } = {}): Promise<QualityProposal[]> {
    let q = this.db.from("quality_proposals").select(P_COLS).order("created_at", { ascending: false });
    if (opts.pair) q = q.eq("pair", opts.pair);
    if (opts.statuses?.length) q = q.in("status", [...opts.statuses]);
    const { data, error } = await q.limit(opts.limit ?? 20);
    if (error) throw new Error(`quality_proposals: ${error.message}`);
    return (data ?? []) as QualityProposal[];
  }

  async proposal(id: string): Promise<QualityProposal | null> {
    const { data, error } = await this.db.from("quality_proposals").select(P_COLS).eq("id", id).maybeSingle();
    if (error) throw new Error(`quality_proposals: ${error.message}`);
    return (data as QualityProposal | null) ?? null;
  }

  async releaseFindings(ids: string[], proposalId: string, patch: { status: FindingStatus; proposal_id?: null }): Promise<number> {
    const set: { status: string; proposal_id?: null } = { status: patch.status };
    if ("proposal_id" in patch) set.proposal_id = null;
    let n = 0;
    for (const part of chunks(ids)) {
      const { data, error } = await this.db.from("quality_findings").update(set).in("id", part).eq("proposal_id", proposalId).select("id");
      if (error) throw new Error(`quality_findings: ${error.message}`);
      n += (data ?? []).length;
    }
    return n;
  }
}
