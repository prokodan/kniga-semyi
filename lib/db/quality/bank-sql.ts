import "server-only";
// А3-8: QualityRepo (банк проверок) на Kysely + pg (docs/REPOSITORY.md §5). Контракт тот же, что у MemoryQualityRepo и
// SupabaseQualityRepo (bank-supabase.ts) — тест lib/db/quality/quality.test.ts (память = Kysely на PGlite). Отличия от
// supabase-js (§3): время приходит как «…123Z»; numeric (cost_usd) — строка → Number; jsonb пишется только через json();
// массивы text[] (tags, nuance_tags) идут как есть; ошибки — «<таблица>: <текст>»; сид — insert … on conflict (seed_key) do nothing.
import { avgRating } from "@/lib/quality/core";
import { chunks, normRun, normText, type NewItem, type NewPersona, type NewRun, type NewText, type QualityRepo } from "@/lib/quality/repo";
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
import { json, type DbOrTx } from "../sql/core";

// Колонки перечислены явно (§2 п. 7) — те же, что у supabase.ts.
const P_COLS = ["id", "pair", "pack", "name", "bio", "speech_style", "tags", "status", "source", "seed_key", "created_at"] as const;
const T_COLS = ["id", "pair", "persona_id", "event", "text_src", "nuance_tags", "focus_terms", "status", "source", "seed_key", "created_at"] as const;
const R_COLS = ["id", "kind", "ref_id", "pair", "commit_sha", "prompt_versions", "models", "env", "status", "calls", "cost_usd", "error", "batch", "created_at"] as const;

const msg = (e: unknown) => (e instanceof Error ? e.message : "ошибка базы");

/** Ошибка вида «<таблица>: <текст базы>» — как у supabase-js-пути; текст базы не содержит данных семей. */
async function tagged<T>(table: string, run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (e) {
    throw new Error(`${table}: ${msg(e)}`);
  }
}

/** Значение строки личности / текста для insert: jsonb — через json(), undefined выпадает сам. */
const textValues = (t: NewText) => ({ ...t, focus_terms: json(t.focus_terms ?? []) });

export class SqlQualityRepo implements QualityRepo {
  constructor(private readonly db: DbOrTx) {}

  async personas(pair?: QualityPair): Promise<QualityPersona[]> {
    let q = this.db.selectFrom("quality_personas").select(P_COLS).orderBy("created_at");
    if (pair) q = q.where("pair", "=", pair);
    return (await tagged("quality_personas", () => q.limit(500).execute())) as QualityPersona[];
  }

  async texts(pair?: QualityPair): Promise<QualityText[]> {
    let q = this.db.selectFrom("quality_texts").select(T_COLS).orderBy("created_at");
    if (pair) q = q.where("pair", "=", pair);
    return ((await tagged("quality_texts", () => q.limit(1000).execute())) as unknown as QualityText[]).map(normText);
  }

  async addPersona(p: NewPersona): Promise<QualityPersona> {
    const row = await tagged("quality_personas", () => this.db.insertInto("quality_personas").values(p).returning(P_COLS).executeTakeFirstOrThrow());
    return row as QualityPersona;
  }

  async addText(t: NewText): Promise<QualityText> {
    const row = await tagged("quality_texts", () => this.db.insertInto("quality_texts").values(textValues(t)).returning(T_COLS).executeTakeFirstOrThrow());
    return normText(row as unknown as QualityText);
  }

  async setStatus(kind: QualityKind, ids: string[], status: QualityStatus, onlyFrom?: QualityStatus): Promise<void> {
    if (!ids.length) return;
    const table = kind === "persona" ? "quality_personas" : "quality_texts";
    for (const part of chunks(ids)) {
      await tagged(table, async () => {
        let q = this.db.updateTable(table).set({ status }).where("id", "in", part);
        if (onlyFrom) q = q.where("status", "=", onlyFrom);
        await q.execute();
      });
    }
  }

  async upsertSeed(personas: NewPersona[], texts: NewText[]): Promise<{ personas: number; texts: number }> {
    // личности первыми: тексты ссылаются на них (persona_id). Существующие (по seed_key) не трогаем — в том числе статус «архив».
    const p = personas.length
      ? await tagged("quality_personas", () =>
          this.db.insertInto("quality_personas").values(personas).onConflict((oc) => oc.column("seed_key").doNothing()).returning("id").execute(),
        )
      : [];
    const t = texts.length
      ? await tagged("quality_texts", () =>
          this.db.insertInto("quality_texts").values(texts.map(textValues)).onConflict((oc) => oc.column("seed_key").doNothing()).returning("id").execute(),
        )
      : [];
    return { personas: p.length, texts: t.length };
  }

  async addRun(run: NewRun, items: NewItem[]): Promise<QualityRun> {
    // Как у supabase-js: прогон и строки — два запроса (без транзакции: упавшие строки не откатывают прогон).
    const data = await tagged("quality_runs", () =>
      this.db
        .insertInto("quality_runs")
        .values({ ...run, prompt_versions: json(run.prompt_versions ?? {}), models: json(run.models ?? {}) })
        .returning(R_COLS)
        .executeTakeFirstOrThrow(),
    );
    const created = normRun(data as unknown as QualityRun);
    if (items.length) {
      await tagged("quality_items", () =>
        this.db
          .insertInto("quality_items")
          .values(items.map((i) => ({ ...i, run_id: created.id, focus_terms: json(i.focus_terms ?? []) })))
          .execute(),
      );
    }
    return created;
  }

  async runs(pair: QualityPair, limit = 20): Promise<QualityRun[]> {
    const rows = await tagged("quality_runs", () =>
      this.db.selectFrom("quality_runs").select(R_COLS).where("pair", "=", pair).orderBy("created_at", "desc").limit(limit).execute(),
    );
    return (rows as unknown as QualityRun[]).map(normRun);
  }

  async counters(pair: QualityPair): Promise<Map<string, CardCounters>> {
    const out = new Map<string, CardCounters>();
    const get = (id: string) => {
      let c = out.get(id);
      if (!c) out.set(id, (c = { ...EMPTY_COUNTERS }));
      return c;
    };
    const runs = await tagged("quality_runs", () =>
      this.db.selectFrom("quality_runs").select(["id", "ref_id", "status", "created_at"]).where("pair", "=", pair).limit(5000).execute(),
    );
    const runRef = new Map<string, string>();
    for (const r of runs) {
      runRef.set(r.id, r.ref_id);
      const c = get(r.ref_id);
      if (r.status !== "error") c.runs += 1;
      if (!c.lastRunAt || r.created_at > c.lastRunAt) c.lastRunAt = r.created_at;
    }
    if (!runRef.size) return out;

    // quality_items → review_items (item_ref — колонка Q2 #353) → review_feedback. Нет колонки / таблиц — только прогоны.
    const itemRef = new Map<string, string>();
    for (const part of chunks([...runRef.keys()])) {
      // как у supabase-js: ошибка чтения items не роняет счётчики (`const { data }` без проверки)
      const data = await this.db.selectFrom("quality_items").select(["id", "run_id"]).where("run_id", "in", part).execute().catch(() => []);
      for (const i of data) itemRef.set(i.id, runRef.get(i.run_id)!);
    }
    if (!itemRef.size) return out;
    const reviewRef = new Map<string, { ref: string; link: string }>();
    for (const part of chunks([...itemRef.keys()])) {
      let data;
      try {
        data = await this.db.selectFrom("review_items").select(["id", "link_id", "item_ref"]).where("item_ref", "in", part).execute();
      } catch {
        return out; // до миграции Q2 — колонки item_ref нет
      }
      for (const r of data) reviewRef.set(r.id, { ref: itemRef.get(r.item_ref!)!, link: r.link_id });
    }
    const links = new Map<string, Set<string>>();
    for (const { ref, link } of reviewRef.values()) (links.get(ref) ?? links.set(ref, new Set()).get(ref)!).add(link);
    for (const [ref, set] of links) get(ref).links = set.size;

    const fbByRef = new Map<string, { ratings?: unknown; criteria?: unknown; skipped?: boolean | null; item_id: string }[]>();
    for (const part of chunks([...reviewRef.keys()])) {
      let data;
      try {
        // select("*") у supabase-js: из колонок нужны только оценки и «пропущено» (avgRating читает ratings и criteria)
        data = await this.db.selectFrom("review_feedback").select(["item_id", "ratings", "skipped"]).where("item_id", "in", part).execute();
      } catch {
        return out;
      }
      for (const f of data) {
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
      const rows = await tagged("review_items", () => this.db.selectFrom("review_items").select(["id", "item_ref"]).where("id", "in", part).execute());
      for (const r of rows) if (r.item_ref) itemOf.set(r.id, r.item_ref);
    }
    const runOf = new Map<string, string>();
    for (const part of chunks([...new Set(itemOf.values())])) {
      const rows = await tagged("quality_items", () => this.db.selectFrom("quality_items").select(["id", "run_id"]).where("id", "in", part).execute());
      for (const r of rows) runOf.set(r.id, r.run_id);
    }
    const refOf = new Map<string, string>();
    for (const part of chunks([...new Set(runOf.values())])) {
      const rows = await tagged("quality_runs", () => this.db.selectFrom("quality_runs").select(["id", "ref_id"]).where("id", "in", part).execute());
      for (const r of rows) refOf.set(r.id, r.ref_id);
    }
    for (const [rid, item] of itemOf) {
      const ref = refOf.get(runOf.get(item) ?? "");
      if (ref) out.set(rid, ref);
    }
    return out;
  }

  async runSpendSince(since: Date): Promise<number> {
    // numeric → строка (§3): Number() явно. limit 5000 — как у supabase-js-пути (суточный лимит: прогонов за сутки на порядки меньше).
    const rows = await tagged("quality_runs", () =>
      this.db.selectFrom("quality_runs").select("cost_usd").where("created_at", ">=", since.toISOString()).limit(5000).execute(),
    );
    return rows.reduce((s, r) => s + Number(r.cost_usd ?? 0), 0);
  }
}
