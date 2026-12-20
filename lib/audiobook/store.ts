// А1 (#1519): хранилище строк audiobooks — контракт и память процесса (локально, e2e, тесты). Kysely — lib/db/audiobook/sql.ts,
// один контрактный тест на оба — lib/db/audiobook/store.test.ts (PGlite). В строке — только номера, коды, числа и пути.
import { randomUUID } from "node:crypto";
import type { AudiobookPatch, AudiobookRow, AudiobookStatus, AudiobookTrack, NewAudiobook } from "./types";

export interface AudiobookStore {
  get(familyId: string, id: string): Promise<AudiobookRow | null>;
  find(familyId: string, track: AudiobookTrack, lang: string): Promise<AudiobookRow | null>;
  list(familyId: string): Promise<AudiobookRow[]>;
  /**
   * Строка дорожки (семья, дорожка, язык): нет — вставить; есть — вернуть как есть (created: false). Уникальность — в базе:
   * две оплаты одновременно дают одну строку.
   */
  ensure(n: NewAudiobook): Promise<{ row: AudiobookRow; created: boolean }>;
  /**
   * Изменить строку. `from` — только если статус сейчас один из них (иначе false: строку уже двинул другой — гонка).
   * updated_at — сейчас.
   */
  update(familyId: string, id: string, patch: AudiobookPatch, from?: readonly AudiobookStatus[]): Promise<boolean>;
  /** Взять сборку: queued (или building старше staleMs) → building, attempts + 1. null — уже собирает другой / не в очереди. */
  claim(familyId: string, id: string, staleMs: number, now?: Date): Promise<AudiobookRow | null>;
  /**
   * Х1 (#1569): строки всех семей региона в статусах `statuses`, не менявшиеся с `before` (старые первыми), не больше limit —
   * для сторожа очереди (строка «в очереди» без задания, брошенная сборка, готовая B после новых рассказов).
   */
  scan(statuses: readonly AudiobookStatus[], before: Date, limit: number): Promise<AudiobookRow[]>;
}

const iso = (d = new Date()) => d.toISOString();

export class MemoryAudiobookStore implements AudiobookStore {
  rows = new Map<string, AudiobookRow>();

  async get(familyId: string, id: string) {
    const r = this.rows.get(id);
    return r && r.family_id === familyId ? structuredClone(r) : null;
  }

  async find(familyId: string, track: AudiobookTrack, lang: string) {
    const r = [...this.rows.values()].find((x) => x.family_id === familyId && x.track === track && x.lang === lang);
    return r ? structuredClone(r) : null;
  }

  async list(familyId: string) {
    return [...this.rows.values()]
      .filter((r) => r.family_id === familyId)
      .sort((a, b) => a.created_at.localeCompare(b.created_at) || a.id.localeCompare(b.id))
      .map((r) => structuredClone(r));
  }

  async ensure(n: NewAudiobook) {
    // без await до вставки: две оплаты одновременно видят одну строку (как уникальный индекс в базе)
    const had = [...this.rows.values()].find((x) => x.family_id === n.family_id && x.track === n.track && x.lang === n.lang);
    if (had) return { row: structuredClone(had), created: false };
    const at = iso();
    const row: AudiobookRow = {
      id: randomUUID(),
      family_id: n.family_id,
      lang: n.lang,
      track: n.track,
      status: n.status,
      voice: n.voice ?? null,
      edition: n.edition ?? null,
      confirmed_at: null,
      chapters: [],
      chapters_total: 0,
      chapters_done: 0,
      duration_sec: null,
      redo_count: 0,
      attempts: 0,
      error: null,
      ready_at: null,
      added_at: null,
      ver: 0,
      live: null,
      created_at: at,
      updated_at: at,
    };
    this.rows.set(row.id, row);
    return { row: structuredClone(row), created: true };
  }

  async update(familyId: string, id: string, patch: AudiobookPatch, from?: readonly AudiobookStatus[]) {
    const r = this.rows.get(id);
    if (!r || r.family_id !== familyId) return false;
    if (from && !from.includes(r.status)) return false;
    Object.assign(r, structuredClone(patch), { updated_at: iso() });
    return true;
  }

  async scan(statuses: readonly AudiobookStatus[], before: Date, limit: number) {
    return [...this.rows.values()]
      .filter((r) => statuses.includes(r.status) && Date.parse(r.updated_at) < before.getTime())
      .sort((a, b) => a.updated_at.localeCompare(b.updated_at) || a.id.localeCompare(b.id))
      .slice(0, limit)
      .map((r) => structuredClone(r));
  }

  async claim(familyId: string, id: string, staleMs: number, now = new Date()) {
    const r = this.rows.get(id);
    if (!r || r.family_id !== familyId) return null;
    const stale = r.status === "building" && now.getTime() - Date.parse(r.updated_at) > staleMs;
    if (r.status !== "queued" && !stale) return null;
    Object.assign(r, { status: "building", attempts: r.attempts + 1, updated_at: now.toISOString() });
    return structuredClone(r);
  }
}
