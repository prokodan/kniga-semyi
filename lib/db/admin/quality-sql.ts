import "server-only";
// А3-7: данные вкладок «Проверки», «Изменения», «История» на Kysely (docs/REPOSITORY.md §5). Контракт — как у
// quality-supabase.ts; тест admin.test.ts (PGlite). Ловушки (§3): jsonb приходит объектом (fix, focus_terms, eval_*),
// время — «…123Z»; пустой in () и пустой set не уходят в базу; найденных строк нет → null.
import type { QualityProposal } from "@/lib/quality/findings";
import type { DbOrTx } from "../sql/core";
import { ALL_ROWS, tagged } from "./sql";
import type { AdminQualityDb, AdminQualityItem, AdminQualityPersona, AdminQualityRun, AdminQualityText, FindingBrief, ProposalStatePatch } from "./types";

const PROPOSAL_COLS = [
  "id",
  "pair",
  "findings",
  "components",
  "branch",
  "pr_number",
  "pr_url",
  "files",
  "issues",
  "summary",
  "eval_before",
  "eval_after",
  "status",
  "reject_reason",
  "trigger",
  "run_id",
  "error",
  "created_at",
  "updated_at",
] as const;

export class SqlAdminQuality implements AdminQualityDb {
  constructor(private readonly db: DbOrTx) {}

  async pairFindings(pair: string, limit: number) {
    const rows = await tagged("quality_findings", () =>
      this.db.selectFrom("quality_findings").select(["fix", "summary"]).where("pair", "=", pair).where("status", "=", "new").limit(limit).execute(),
    );
    return rows as unknown as { fix?: { wrong?: string; right?: string } | null; summary?: string }[];
  }

  async materialItems(from: string, to: string, limit: number): Promise<AdminQualityItem[]> {
    const rows = await tagged("quality_items", () =>
      this.db
        .selectFrom("quality_items")
        .select(["id", "run_id", "position", "title", "src_text", "out_text", "lang_from", "lang_to", "focus_terms"])
        .where("lang_from", "=", from)
        .where("lang_to", "=", to)
        .where("step", "=", "translate")
        .orderBy("created_at", "desc")
        .limit(limit)
        .execute(),
    );
    return rows as AdminQualityItem[];
  }

  async runsByIds(ids: readonly string[]): Promise<AdminQualityRun[]> {
    if (!ids.length) return [];
    const rows = await tagged("quality_runs", () => this.db.selectFrom("quality_runs").select(["id", "kind", "ref_id", "commit_sha"]).where("id", "in", [...ids]).execute());
    // commit_sha NULL → поля нет (как у PostgREST: нужен `commit_sha?: string`, а не null)
    return rows.map((r) => ({ id: r.id, kind: r.kind, ref_id: r.ref_id, ...(r.commit_sha ? { commit_sha: r.commit_sha } : {}) }));
  }

  async textsByIds(ids: readonly string[]): Promise<AdminQualityText[]> {
    if (!ids.length) return [];
    const rows = await tagged("quality_texts", () =>
      this.db.selectFrom("quality_texts").select(["id", "event", "nuance_tags", "persona_id"]).where("id", "in", [...ids]).execute(),
    );
    return rows.map((r) => ({ id: r.id, event: r.event, nuance_tags: r.nuance_tags, ...(r.persona_id ? { persona_id: r.persona_id } : {}) }));
  }

  async personasByIds(ids: readonly string[]): Promise<AdminQualityPersona[]> {
    if (!ids.length) return [];
    return tagged("quality_personas", () => this.db.selectFrom("quality_personas").select(["id", "name", "bio"]).where("id", "in", [...ids]).execute());
  }

  async textIdOfItem(itemRef: string): Promise<string | null> {
    const qi = await tagged("quality_items", () => this.db.selectFrom("quality_items").select("run_id").where("id", "=", itemRef).executeTakeFirst());
    if (!qi?.run_id) return null;
    const run = await tagged("quality_runs", () => this.db.selectFrom("quality_runs").select(["kind", "ref_id"]).where("id", "=", qi.run_id).executeTakeFirst());
    return run?.kind === "text" && run.ref_id ? run.ref_id : null;
  }

  async proposals(opts: { pair?: string; statuses?: readonly string[]; limit: number }): Promise<QualityProposal[]> {
    let q = this.db.selectFrom("quality_proposals").select(PROPOSAL_COLS).orderBy("created_at", "desc");
    if (opts.pair) q = q.where("pair", "=", opts.pair);
    if (opts.statuses?.length) q = q.where("status", "in", [...opts.statuses]);
    return (await tagged("quality_proposals", () => q.limit(opts.limit).execute())) as unknown as QualityProposal[];
  }

  async proposal(id: string): Promise<QualityProposal | null> {
    const row = await tagged("quality_proposals", () => this.db.selectFrom("quality_proposals").select(PROPOSAL_COLS).where("id", "=", id).executeTakeFirst());
    return (row as unknown as QualityProposal | undefined) ?? null;
  }

  async patchProposal(id: string, patch: ProposalStatePatch): Promise<void> {
    const set = Object.fromEntries(Object.entries(patch).filter(([, v]) => v !== undefined));
    if (!Object.keys(set).length) return; // пустой set — не запрос
    await tagged("quality_proposals", () => this.db.updateTable("quality_proposals").set(set).where("id", "=", id).execute());
  }

  async findingBriefs(ids: readonly string[]): Promise<FindingBrief[]> {
    if (!ids.length) return [];
    const rows = await tagged("quality_findings", () =>
      this.db
        .selectFrom("quality_findings")
        .select(["id", "pair", "component", "severity", "summary", "count", "feedback_ids", "fix"])
        .where("id", "in", [...ids])
        .limit(ALL_ROWS)
        .execute(),
    );
    return (rows as unknown as FindingBrief[]).map((f) => ({ ...f, feedback_ids: f.feedback_ids ?? [] }));
  }

  async releaseFindings(ids: readonly string[], proposalId: string, patch: { status: string; proposal_id?: null }): Promise<number> {
    if (!ids.length) return 0;
    const set: { status: string; proposal_id?: null } = { status: patch.status };
    if ("proposal_id" in patch) set.proposal_id = null;
    const rows = await tagged("quality_findings", () =>
      this.db.updateTable("quality_findings").set(set).where("id", "in", [...ids]).where("proposal_id", "=", proposalId).returning("id").execute(),
    );
    return rows.length;
  }
}
