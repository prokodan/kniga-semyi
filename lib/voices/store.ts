// В2b (#1485): хранилище «Голосов семьи» — контракт и память процесса (локально, e2e, тесты). Kysely — lib/db/voices/sql.ts,
// один контрактный тест на оба — lib/db/voices/store.test.ts. Только служебные поля: имена и тексты — в файле семьи.
import { randomUUID } from "node:crypto";
import type { VoiceRow, VoiceStatus } from "./core";

export interface VoiceLinkRow {
  id: string;
  family_id: string;
  token_hash: string;
  created_at: string;
  revoked_at: string | null;
}

export type NewVoice = Pick<VoiceRow, "family_id" | "link_id" | "lang" | "mime" | "duration_sec" | "consent_version" | "consent_at" | "owner_key_hash"> & { id?: string };

export interface VoiceStore {
  /** Действующая ссылка семьи (последняя не отозванная) или null. */
  activeLink(familyId: string): Promise<VoiceLinkRow | null>;
  /** Новая строка ссылки; token_hash считает вызывающий по id строки (insertLink → setLinkHash). */
  insertLink(familyId: string, id: string, tokenHash: string): Promise<VoiceLinkRow>;
  /** Отозвать все ссылки семьи (новая ссылка — старая больше не открывается). */
  revokeLinks(familyId: string): Promise<number>;
  /** Ссылка по хэшу токена (только действующая). */
  linkByHash(tokenHash: string): Promise<VoiceLinkRow | null>;
  list(familyId: string): Promise<VoiceRow[]>;
  get(familyId: string, id: string): Promise<VoiceRow | null>;
  /**
   * Новая запись, если у семьи меньше max голосов (не считая упавших) — проверка и вставка одной транзакцией под замком
   * семьи: две записи одновременно не обойдут лимит. null — лимит. #816: запись с таким id у семьи уже есть — она же.
   */
  insertWithin(v: NewVoice, max: number): Promise<VoiceRow | null>;
  update(familyId: string, id: string, patch: Partial<Pick<VoiceRow, "status" | "lang" | "attempts" | "error" | "consent_version">>): Promise<void>;
  /** Взять запись в работу: uploaded / failed (или processing старше staleMs) → processing, attempts + 1. false — уже в работе. */
  claim(familyId: string, id: string, staleMs: number, now?: Date): Promise<boolean>;
  delete(familyId: string, id: string): Promise<boolean>;
}

const iso = (d = new Date()) => d.toISOString();

export class MemoryVoiceStore implements VoiceStore {
  links = new Map<string, VoiceLinkRow>();
  voices = new Map<string, VoiceRow>();

  async activeLink(familyId: string) {
    const live = [...this.links.values()].filter((l) => l.family_id === familyId && !l.revoked_at);
    return live.sort((a, b) => b.created_at.localeCompare(a.created_at))[0] ?? null;
  }

  async insertLink(familyId: string, id: string, tokenHash: string) {
    const row: VoiceLinkRow = { id, family_id: familyId, token_hash: tokenHash, created_at: iso(), revoked_at: null };
    this.links.set(id, row);
    return { ...row };
  }

  async revokeLinks(familyId: string) {
    let n = 0;
    for (const l of this.links.values()) {
      if (l.family_id !== familyId || l.revoked_at) continue;
      l.revoked_at = iso();
      n++;
    }
    return n;
  }

  async linkByHash(tokenHash: string) {
    const l = [...this.links.values()].find((x) => x.token_hash === tokenHash && !x.revoked_at);
    return l ? { ...l } : null;
  }

  async list(familyId: string) {
    return [...this.voices.values()].filter((v) => v.family_id === familyId).sort((a, b) => a.created_at.localeCompare(b.created_at)).map((v) => ({ ...v }));
  }

  async get(familyId: string, id: string) {
    const v = this.voices.get(id);
    return v && v.family_id === familyId ? { ...v } : null;
  }

  async insertWithin(v: NewVoice, max: number) {
    const same = v.id ? this.voices.get(v.id) : undefined; // без await: проверка и вставка — один шаг
    if (same && same.family_id === v.family_id) return { ...same };
    const used = [...this.voices.values()].filter((x) => x.family_id === v.family_id && x.status !== "failed").length;
    if (used >= max) return null;
    const now = iso();
    const row: VoiceRow = { id: v.id ?? randomUUID(), status: "uploaded", attempts: 0, error: null, created_at: now, updated_at: now, ...v } as VoiceRow;
    this.voices.set(row.id, row);
    return { ...row };
  }

  async update(familyId: string, id: string, patch: Partial<Pick<VoiceRow, "status" | "lang" | "attempts" | "error" | "consent_version">>) {
    const v = this.voices.get(id);
    if (v && v.family_id === familyId) Object.assign(v, patch, { updated_at: iso() });
  }

  async claim(familyId: string, id: string, staleMs: number, now = new Date()) {
    const v = this.voices.get(id);
    if (!v || v.family_id !== familyId || v.status === "ready") return false;
    if (v.status === "processing" && now.getTime() - Date.parse(v.updated_at) < staleMs) return false;
    Object.assign(v, { status: "processing" as VoiceStatus, attempts: v.attempts + 1, updated_at: iso(now) });
    return true;
  }

  async delete(familyId: string, id: string) {
    const v = this.voices.get(id);
    if (!v || v.family_id !== familyId) return false;
    return this.voices.delete(id);
  }
}
