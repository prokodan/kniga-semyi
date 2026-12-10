import "server-only";
// А3-8: DigestRepo (разбор отзывов: находки, разборы, предложения) на Kysely + pg (docs/REPOSITORY.md §5). Контракт тот же,
// что у MemoryDigestRepo и SupabaseDigestRepo (digest-supabase.ts) — тест lib/db/quality/quality.test.ts. Отличия от
// supabase-js (§3): время «…123Z»; cost_usd (numeric) — строка → Number; jsonb (evidence, fix, decision, proposed) — только
// через json(), SQL NULL ≠ JSON null; пустой in () и пустой set — не запрос; запасной путь до миграции #477 (нет колонки
// decision / статуса accepted / компонента bank) — по коду 42703 / 23514, как у PostgREST (там ещё PGRST204).
import {
  beforeQualityB,
  chunks,
  DIGEST_STALE_MS,
  noDecisionColumn,
  normD,
  normF,
  type DigestRepo,
  type FindingsQuery,
  type NewProposal,
  type ProposalPatch,
} from "@/lib/quality/digest-repo";
import { legacyDecisionShape, type FindingDraft, type FindingStatus, type QualityDigest, type QualityFinding, type QualityProposal, type RawUnit } from "@/lib/quality/findings";
import { json, type DbOrTx } from "../sql/core";

const F_COLS_LEGACY = [
  "id",
  "feedback_id",
  "feedback_ids",
  "item_ids",
  "link_ids",
  "pair",
  "component",
  "severity",
  "summary",
  "evidence",
  "fix",
  "fingerprint",
  "count",
  "status",
  "proposal_id",
  "digest_id",
  "created_at",
  "updated_at",
] as const;
const F_COLS = [...F_COLS_LEGACY, "decision"] as const;
const D_COLS = ["id", "trigger", "status", "items_seen", "items_analyzed", "findings_new", "findings_merged", "calls", "cost_usd", "proposed", "error", "started_at", "finished_at"] as const;
const P_COLS = [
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

type DbError = { code?: string; message?: string };
const asDbError = (e: unknown): DbError => (e && typeof e === "object" ? (e as DbError) : {});
const msg = (e: unknown) => (e instanceof Error ? e.message : "ошибка базы");

async function tagged<T>(table: string, run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (e) {
    throw new Error(`${table}: ${msg(e)}`);
  }
}

/** Ошибка с кодом базы: по нему вызывающий узнаёт «до миграции» (digest, decisions). */
async function taggedWithCode<T>(table: string, run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (e) {
    throw Object.assign(new Error(`${table}: ${msg(e)}`), { code: asDbError(e).code });
  }
}

/** jsonb-колонка, допускающая SQL NULL: null остаётся NULL (PostgREST делал так же), остальное — через json(). */
const jsonOrNull = (v: unknown) => (v === null ? null : json(v));

/** Патч / вставка: jsonb-поля — через json(), undefined выпадает (как у supabase-js, иначе пустой set или затирание). */
function withJson<T extends Record<string, unknown>>(row: T, fields: readonly string[]): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(row)) {
    if (v === undefined) continue;
    out[k] = fields.includes(k) ? jsonOrNull(v) : v;
  }
  return out;
}

const FINDING_JSON = ["evidence", "fix", "decision"] as const;

export class SqlDigestRepo implements DigestRepo {
  constructor(private readonly db: DbOrTx) {}

  async reviewUnits(opts: { linkId?: string; limit?: number } = {}): Promise<RawUnit[]> {
    let lq = this.db.selectFrom("review_links").select(["id", "pair", "reviewer_label"]).orderBy("created_at", "desc");
    if (opts.linkId) lq = lq.where("id", "=", opts.linkId);
    const ls = (await tagged("review_links", () => lq.limit(opts.limit ?? 60).execute())) as RawUnit["link"][];
    if (!ls.length) return [];
    const items: (RawUnit["item"] & { link_id: string })[] = [];
    for (const part of chunks(ls.map((l) => l.id))) {
      const rows = await tagged("review_items", () =>
        this.db
          .selectFrom("review_items")
          .select(["id", "link_id", "kind", "title", "source_text", "model_text", "persona", "prompt_version", "focus_terms"])
          .where("link_id", "in", part)
          .execute(),
      );
      items.push(...(rows as unknown as (RawUnit["item"] & { link_id: string })[]));
    }
    const fb = new Map<string, RawUnit["feedback"]>();
    for (const part of chunks(items.map((i) => i.id))) {
      const rows = await tagged("review_feedback", () =>
        this.db
          .selectFrom("review_feedback")
          .select(["id", "item_id", "paragraph", "edited_text", "ratings", "comment", "skipped", "terms", "updated_at"])
          .where("item_id", "in", part)
          .execute(),
      );
      for (const f of rows as unknown as (RawUnit["feedback"][number] & { item_id: string })[]) {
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
      const rows = await tagged("quality_digest_items", () =>
        this.db.selectFrom("quality_digest_items").select(["item_id", "feedback_at"]).where("item_id", "in", part).execute(),
      );
      for (const r of rows) out.set(r.item_id, r.feedback_at);
    }
    return out;
  }

  async markSeen(rows: { item_id: string; feedback_at: string; digest_id: string; findings: number }[]): Promise<void> {
    if (!rows.length) return;
    const analyzed_at = new Date().toISOString();
    await tagged("quality_digest_items", () =>
      this.db
        .insertInto("quality_digest_items")
        .values(rows.map((r) => ({ ...r, analyzed_at })))
        .onConflict((oc) =>
          oc.column("item_id").doUpdateSet((eb) => ({
            feedback_at: eb.ref("excluded.feedback_at"),
            digest_id: eb.ref("excluded.digest_id"),
            findings: eb.ref("excluded.findings"),
            analyzed_at: eb.ref("excluded.analyzed_at"),
          })),
        )
        .execute(),
    );
  }

  async findings(opts: FindingsQuery = {}): Promise<QualityFinding[]> {
    const run = (cols: typeof F_COLS | typeof F_COLS_LEGACY) => {
      let q = this.db.selectFrom("quality_findings").select(cols as unknown as typeof F_COLS).orderBy("updated_at", "desc");
      if (opts.pair) q = q.where("pair", "=", opts.pair);
      if (opts.statuses?.length) q = q.where("status", "in", opts.statuses);
      if (opts.ids?.length) q = q.where("id", "in", opts.ids);
      if (opts.component) q = q.where("component", "=", opts.component);
      if (opts.fingerprints?.length) q = q.where("fingerprint", "in", opts.fingerprints);
      return q.limit(500).execute();
    };
    let data: unknown[];
    try {
      data = await run(F_COLS);
    } catch (e) {
      if (!noDecisionColumn(asDbError(e))) throw new Error(`quality_findings: ${msg(e)}`);
      data = await tagged("quality_findings", () => run(F_COLS_LEGACY));
    }
    return (data as QualityFinding[]).map(normF);
  }

  async insertFindings(drafts: FindingDraft[]): Promise<QualityFinding[]> {
    if (!drafts.length) return [];
    const rows = drafts.map((d) => withJson(d as unknown as Record<string, unknown>, FINDING_JSON));
    const insert = (cols: typeof F_COLS | typeof F_COLS_LEGACY) =>
      this.db.insertInto("quality_findings").values(rows as never).returning(cols as unknown as typeof F_COLS).execute();
    let data: unknown[];
    try {
      data = await insert(F_COLS);
    } catch (e) {
      // до миграции #477: без колонки decision вставка откатывается целиком (returning в том же запросе) — повторяем по-старому
      if (!noDecisionColumn(asDbError(e))) throw Object.assign(new Error(`quality_findings: ${msg(e)}`), { code: asDbError(e).code });
      data = await taggedWithCode("quality_findings", () => insert(F_COLS_LEGACY));
    }
    return (data as QualityFinding[]).map(normF);
  }

  async updateFinding(id: string, patch: Partial<Omit<QualityFinding, "id" | "created_at" | "updated_at">>): Promise<void> {
    const update = async (p: Record<string, unknown>): Promise<void> => {
      if (Object.keys(p).length === 0) return; // пустой set — не запрос
      await this.db.updateTable("quality_findings").set(p as never).where("id", "=", id).execute();
    };
    try {
      await update(withJson(patch as Record<string, unknown>, FINDING_JSON));
    } catch (e) {
      if (!(beforeQualityB(asDbError(e)) && ("decision" in patch || patch.status === "accepted"))) {
        throw Object.assign(new Error(`quality_findings: ${msg(e)}`), { code: asDbError(e).code });
      }
      await taggedWithCode("quality_findings", () => update(withJson(legacyDecisionShape(patch) as Record<string, unknown>, FINDING_JSON)));
    }
  }

  async setFindingStatus(ids: string[], status: FindingStatus, proposalId?: string | null): Promise<void> {
    for (const part of chunks(ids)) {
      const patch: { status: string; proposal_id?: string | null } = { status };
      if (proposalId !== undefined) patch.proposal_id = proposalId;
      await tagged("quality_findings", async () => {
        await this.db.updateTable("quality_findings").set(patch).where("id", "in", part).execute();
      });
    }
  }

  async startDigest(trigger: string): Promise<QualityDigest | null> {
    const stale = new Date(Date.now() - DIGEST_STALE_MS).toISOString();
    // как у supabase-js: ошибка закрытия зависших разборов не роняет запуск (результат update не проверялся)
    await this.db
      .updateTable("quality_digests")
      .set({ status: "error", error: "разбор не завершился (лимит функции?)", finished_at: new Date().toISOString() })
      .where("status", "=", "running")
      .where("started_at", "<", stale)
      .execute()
      .catch(() => undefined);
    const busy = await tagged("quality_digests", () =>
      this.db.selectFrom("quality_digests").select("id").where("status", "=", "running").where("started_at", ">=", stale).limit(1).execute(),
    );
    if (busy.length) return null;
    const row = await tagged("quality_digests", () => this.db.insertInto("quality_digests").values({ trigger }).returning(D_COLS).executeTakeFirstOrThrow());
    return normD(row as unknown as QualityDigest);
  }

  async finishDigest(id: string, patch: Partial<Omit<QualityDigest, "id" | "started_at">>): Promise<void> {
    const set = withJson({ finished_at: new Date().toISOString(), ...patch }, ["proposed"]);
    await tagged("quality_digests", async () => {
      await this.db.updateTable("quality_digests").set(set as never).where("id", "=", id).execute();
    });
  }

  async digests(limit = 10): Promise<QualityDigest[]> {
    const rows = await tagged("quality_digests", () => this.db.selectFrom("quality_digests").select(D_COLS).orderBy("started_at", "desc").limit(limit).execute());
    return (rows as unknown as QualityDigest[]).map(normD);
  }

  async spentSince(since: Date): Promise<number> {
    const rows = await tagged("ai_usage", () =>
      this.db.selectFrom("ai_usage").select("cost_usd").where("step", "=", "quality_analyze").where("created_at", ">=", since.toISOString()).limit(5000).execute(),
    );
    return rows.reduce((s, r) => s + Number(r.cost_usd ?? 0), 0);
  }

  async addProposal(p: NewProposal): Promise<QualityProposal> {
    const row = await tagged("quality_proposals", () =>
      this.db.insertInto("quality_proposals").values(withJson(p, []) as never).returning(P_COLS).executeTakeFirstOrThrow(),
    );
    return row as unknown as QualityProposal;
  }

  async updateProposal(id: string, patch: ProposalPatch): Promise<void> {
    const set = withJson(patch, []);
    if (Object.keys(set).length === 0) return;
    await tagged("quality_proposals", async () => {
      await this.db.updateTable("quality_proposals").set(set as never).where("id", "=", id).execute();
    });
  }

  async proposals(opts: { pair?: string; statuses?: readonly string[]; limit?: number } = {}): Promise<QualityProposal[]> {
    let q = this.db.selectFrom("quality_proposals").select(P_COLS).orderBy("created_at", "desc");
    if (opts.pair) q = q.where("pair", "=", opts.pair);
    if (opts.statuses?.length) q = q.where("status", "in", [...opts.statuses]);
    return (await tagged("quality_proposals", () => q.limit(opts.limit ?? 20).execute())) as unknown as QualityProposal[];
  }

  async proposal(id: string): Promise<QualityProposal | null> {
    const row = await tagged("quality_proposals", () => this.db.selectFrom("quality_proposals").select(P_COLS).where("id", "=", id).executeTakeFirst());
    return (row as unknown as QualityProposal | undefined) ?? null;
  }

  async releaseFindings(ids: string[], proposalId: string, patch: { status: FindingStatus; proposal_id?: null }): Promise<number> {
    const set: { status: string; proposal_id?: null } = { status: patch.status };
    if ("proposal_id" in patch) set.proposal_id = null;
    let n = 0;
    for (const part of chunks(ids)) {
      const rows = await tagged("quality_findings", () =>
        this.db.updateTable("quality_findings").set(set).where("id", "in", part).where("proposal_id", "=", proposalId).returning("id").execute(),
      );
      n += rows.length;
    }
    return n;
  }
}
