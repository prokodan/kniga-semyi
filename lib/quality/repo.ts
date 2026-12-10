// #352: хранилище банка проверок — интерфейс, память (локально без базы, тесты) и общие помощники адаптеров.
// А3-8: доступ к базе вынесен в lib/db/quality (supabase.ts — прежний код, sql.ts — Kysely, index.ts — выбор).
// Без server-only: тот же код читает scripts/quality-run.ts.
import { randomUUID } from "node:crypto";
import { avgRating } from "./core";
import {
  EMPTY_COUNTERS,
  type CardCounters,
  type QualityItem,
  type QualityKind,
  type QualityPair,
  type QualityPersona,
  type QualityRun,
  type QualityStatus,
  type QualityText,
} from "./types";

export type NewPersona = Omit<QualityPersona, "id" | "created_at" | "seed_key" | "status"> & { id?: string; seed_key?: string | null; status?: QualityStatus };
export type NewText = Omit<QualityText, "id" | "created_at" | "seed_key" | "status"> & { id?: string; seed_key?: string | null; status?: QualityStatus };
export type NewRun = Omit<QualityRun, "id" | "created_at">;
export type NewItem = Omit<QualityItem, "id" | "run_id">;

export interface QualityRepo {
  personas(pair?: QualityPair): Promise<QualityPersona[]>;
  texts(pair?: QualityPair): Promise<QualityText[]>;
  addPersona(p: NewPersona): Promise<QualityPersona>;
  addText(t: NewText): Promise<QualityText>;
  setStatus(kind: QualityKind, ids: string[], status: QualityStatus, onlyFrom?: QualityStatus): Promise<void>;
  /** Сид: строки с seed_key, которых ещё нет (существующие — не трогаем, в том числе статус «архив»). */
  upsertSeed(personas: NewPersona[], texts: NewText[]): Promise<{ personas: number; texts: number }>;
  addRun(run: NewRun, items: NewItem[]): Promise<QualityRun>;
  /** Последние прогоны пары, новые сверху */
  runs(pair: QualityPair, limit?: number): Promise<QualityRun[]>;
  /** Счётчики карточек пары: id личности / текста → прогонов, ссылок, проверено, средняя оценка */
  counters(pair: QualityPair): Promise<Map<string, CardCounters>>;
  /** Сколько $ ушло на прогоны с момента since (лимит на сутки) */
  runSpendSince(since: Date): Promise<number>;
  /**
   * #364: тексты ссылок (review_items.id) → карточка банка (id личности / текста): item_ref → quality_items → прогон.
   * Тексты без item_ref (главы eval / демо) в ответ не попадают.
   */
  reviewItemCards(reviewItemIds: string[]): Promise<Map<string, string>>;
}

export const P_COLS = "id, pair, pack, name, bio, speech_style, tags, status, source, seed_key, created_at";
export const T_COLS = "id, pair, persona_id, event, text_src, nuance_tags, focus_terms, status, source, seed_key, created_at";
export const R_COLS = "id, kind, ref_id, pair, commit_sha, prompt_versions, models, env, status, calls, cost_usd, error, batch, created_at";

export const chunks = <T>(xs: T[], n = 100): T[][] => Array.from({ length: Math.ceil(xs.length / n) }, (_, i) => xs.slice(i * n, i * n + n));

export function normText(r: QualityText): QualityText {
  return { ...r, focus_terms: Array.isArray(r.focus_terms) ? r.focus_terms : [] };
}
export function normRun(r: QualityRun): QualityRun {
  return { ...r, cost_usd: Number(r.cost_usd ?? 0) };
}

/** Память процесса: локально без Supabase и в тестах (ссылок и отзывов нет — только прогоны). */
export class MemoryQualityRepo implements QualityRepo {
  readonly personaRows: QualityPersona[] = [];
  readonly textRows: QualityText[] = [];
  readonly runRows: QualityRun[] = [];
  readonly itemRows: QualityItem[] = [];
  /** #364: review_items.id → карточка (в памяти ссылок нет — кладут тесты); проверено N — счётчик для тестов */
  readonly reviewCards = new Map<string, string>();
  readonly reviewedCount = new Map<string, number>();
  constructor(private readonly now: () => Date = () => new Date()) {}

  async personas(pair?: QualityPair) {
    return this.personaRows.filter((p) => !pair || p.pair === pair).map((p) => ({ ...p }));
  }
  async texts(pair?: QualityPair) {
    return this.textRows.filter((t) => !pair || t.pair === pair).map((t) => ({ ...t }));
  }
  async addPersona(p: NewPersona) {
    const row: QualityPersona = { status: "new", seed_key: null, ...p, id: p.id ?? randomUUID(), created_at: this.now().toISOString() };
    this.personaRows.push(row);
    return { ...row };
  }
  async addText(t: NewText) {
    const row: QualityText = { status: "new", seed_key: null, ...t, id: t.id ?? randomUUID(), created_at: this.now().toISOString() };
    this.textRows.push(row);
    return { ...row };
  }
  async setStatus(kind: QualityKind, ids: string[], status: QualityStatus, onlyFrom?: QualityStatus) {
    const rows: { id: string; status: QualityStatus }[] = kind === "persona" ? this.personaRows : this.textRows;
    for (const r of rows) if (ids.includes(r.id) && (!onlyFrom || r.status === onlyFrom)) r.status = status;
  }
  async upsertSeed(personas: NewPersona[], texts: NewText[]) {
    let p = 0;
    let t = 0;
    for (const x of personas) {
      if (this.personaRows.some((r) => r.seed_key === x.seed_key)) continue;
      await this.addPersona(x);
      p += 1;
    }
    for (const x of texts) {
      if (this.textRows.some((r) => r.seed_key === x.seed_key)) continue;
      await this.addText(x);
      t += 1;
    }
    return { personas: p, texts: t };
  }
  async addRun(run: NewRun, items: NewItem[]) {
    const row: QualityRun = { ...run, id: randomUUID(), created_at: this.now().toISOString() };
    this.runRows.push(row);
    for (const i of items) this.itemRows.push({ ...i, id: randomUUID(), run_id: row.id });
    return { ...row };
  }
  async runs(pair: QualityPair, limit = 20) {
    return [...this.runRows].filter((r) => r.pair === pair).reverse().slice(0, limit);
  }
  async counters(pair: QualityPair) {
    const out = new Map<string, CardCounters>();
    for (const r of this.runRows.filter((x) => x.pair === pair)) {
      const c = out.get(r.ref_id) ?? { ...EMPTY_COUNTERS };
      if (r.status !== "error") c.runs += 1;
      if (!c.lastRunAt || r.created_at > c.lastRunAt) c.lastRunAt = r.created_at;
      out.set(r.ref_id, c);
    }
    for (const [ref, n] of this.reviewedCount) {
      const rows = [...this.personaRows, ...this.textRows];
      if (!rows.some((x) => x.id === ref && x.pair === pair)) continue;
      out.set(ref, { ...(out.get(ref) ?? { ...EMPTY_COUNTERS }), reviewed: n });
    }
    return out;
  }
  async reviewItemCards(reviewItemIds: string[]) {
    return new Map(reviewItemIds.filter((id) => this.reviewCards.has(id)).map((id) => [id, this.reviewCards.get(id)!] as const));
  }
  async runSpendSince(since: Date) {
    return this.runRows.filter((r) => Date.parse(r.created_at) >= since.getTime()).reduce((s, r) => s + r.cost_usd, 0);
  }
}
