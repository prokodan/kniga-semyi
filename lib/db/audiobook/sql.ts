// А1 (#1519, флаг audiobook_v1): хранилище аудиокниги на Kysely (область audiobook, docs/REPOSITORY.md). Контракт —
// AudiobookStore (lib/audiobook/store.ts), один контрактный тест с памятью — ./store.test.ts (PGlite). Уникальность дорожки
// (семья, дорожка, язык) — в базе: insert … on conflict do nothing, затем чтение — две оплаты одновременно дают одну строку.
import type { AudiobookStore } from "@/lib/audiobook/store";
import type { AudiobookChapter, AudiobookLive, AudiobookPatch, AudiobookRow, AudiobookStatus, AudiobookTrack, NewAudiobook } from "@/lib/audiobook/types";
import { json, now as sqlNow, type DbOrTx } from "@/lib/db/sql/core";

const iso = (t: string | Date | null | undefined): string | null => (t ? new Date(t).toISOString() : null);
const num = (v: unknown): number | null => (v == null ? null : Number(v));

const asRow = (r: Record<string, unknown>): AudiobookRow => ({
  id: String(r.id),
  family_id: String(r.family_id),
  lang: String(r.lang),
  track: r.track as AudiobookTrack,
  status: r.status as AudiobookStatus,
  voice: (r.voice as string | null) ?? null,
  edition: (r.edition as AudiobookRow["edition"]) ?? null,
  confirmed_at: iso(r.confirmed_at as string | null),
  chapters: (Array.isArray(r.chapters) ? r.chapters : []) as AudiobookChapter[],
  chapters_total: Number(r.chapters_total),
  chapters_done: Number(r.chapters_done),
  duration_sec: num(r.duration_sec),
  redo_count: Number(r.redo_count),
  attempts: Number(r.attempts),
  error: (r.error as string | null) ?? null,
  ready_at: iso(r.ready_at as string | null),
  added_at: iso(r.added_at as string | null),
  ver: Number(r.ver ?? 0),
  live: r.live && typeof r.live === "object" && !Array.isArray(r.live) ? (r.live as AudiobookLive) : null,
  created_at: iso(r.created_at as string)!,
  updated_at: iso(r.updated_at as string)!,
});

/** Патч → значения колонок (chapters — jsonb). */
function values(patch: AudiobookPatch): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(patch)) {
    if (v === undefined) continue;
    // Ф1 (#1620): live — jsonb (null — колонка null)
    out[k] = k === "chapters" || (k === "live" && v !== null) ? json(v) : v;
  }
  return out;
}

export class SqlAudiobookStore implements AudiobookStore {
  readonly kind = "sql" as const;
  constructor(private db: DbOrTx) {}

  async get(familyId: string, id: string) {
    const r = await this.db.selectFrom("audiobooks").selectAll().where("family_id", "=", familyId).where("id", "=", id).executeTakeFirst();
    return r ? asRow(r) : null;
  }

  async find(familyId: string, track: AudiobookTrack, lang: string) {
    const r = await this.db.selectFrom("audiobooks").selectAll().where("family_id", "=", familyId).where("track", "=", track).where("lang", "=", lang).executeTakeFirst();
    return r ? asRow(r) : null;
  }

  async list(familyId: string) {
    const rows = await this.db.selectFrom("audiobooks").selectAll().where("family_id", "=", familyId).orderBy("created_at", "asc").orderBy("id", "asc").execute();
    return rows.map(asRow);
  }

  async ensure(n: NewAudiobook) {
    const ins = await this.db
      .insertInto("audiobooks")
      .values({ family_id: n.family_id, lang: n.lang, track: n.track, status: n.status, voice: n.voice ?? null, edition: n.edition ?? null })
      .onConflict((oc) => oc.columns(["family_id", "track", "lang"]).doNothing())
      .returningAll()
      .executeTakeFirst();
    if (ins) return { row: asRow(ins), created: true };
    const had = await this.find(n.family_id, n.track, n.lang);
    if (!had) throw new Error("audiobooks: строка не найдена после вставки");
    return { row: had, created: false };
  }

  async update(familyId: string, id: string, patch: AudiobookPatch, from?: readonly AudiobookStatus[]) {
    let q = this.db
      .updateTable("audiobooks")
      .set({ ...values(patch), updated_at: sqlNow() } as never)
      .where("family_id", "=", familyId)
      .where("id", "=", id);
    if (from) q = q.where("status", "in", [...from]);
    const res = await q.executeTakeFirst();
    return Number(res.numUpdatedRows ?? 0) > 0;
  }

  async scan(statuses: readonly AudiobookStatus[], before: Date, limit: number) {
    if (!statuses.length || limit <= 0) return [];
    const rows = await this.db
      .selectFrom("audiobooks")
      .selectAll()
      .where("status", "in", [...statuses])
      .where("updated_at", "<", before.toISOString())
      .orderBy("updated_at", "asc")
      .orderBy("id", "asc")
      .limit(limit)
      .execute();
    return rows.map(asRow);
  }

  async claim(familyId: string, id: string, staleMs: number, now = new Date()) {
    const staleBefore = new Date(now.getTime() - staleMs).toISOString();
    const r = await this.db
      .updateTable("audiobooks")
      .set((eb) => ({ status: "building", attempts: eb("attempts", "+", 1), updated_at: now.toISOString() }))
      .where("family_id", "=", familyId)
      .where("id", "=", id)
      .where((eb) => eb.or([eb("status", "=", "queued"), eb.and([eb("status", "=", "building"), eb("updated_at", "<", staleBefore)])]))
      .returningAll()
      .executeTakeFirst();
    return r ? asRow(r) : null;
  }
}
