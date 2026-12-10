import "server-only";
// А3-7: данные вкладок «Проверки», «Изменения», «История» на Kysely (docs/REPOSITORY.md §5). Контракт — как у
// quality-supabase.ts; тест admin.test.ts (PGlite). Ловушки (§3): jsonb приходит объектом (fix, focus_terms, eval_*),
// время — «…123Z»; пустой in () и пустой set не уходят в базу; найденных строк нет → null.
import type { DbOrTx } from "../sql/core";
import { tagged } from "./sql";
import type { AdminQualityDb, AdminQualityItem, AdminQualityPersona, AdminQualityRun, AdminQualityText } from "./types";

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
}
