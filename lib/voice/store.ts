import "server-only";
// #572: хранилище озвучки. База — через lib/db/voice (А3-6: Kysely или supabase-js, выбор по области voice): таблицы
// voice_settings / voice_clips / voice_library / family_word_voice / voice_events и бакеты voice (миграция 20261202120000);
// словарь семьи family_entities — только чтение. Память — без базы (локально, unit-тесты): файлы отдаём data:-ссылками.
import { voiceStoreDb } from "@/lib/db/voice";
import type { ClipCheck } from "./check";
import type { ClipJudge } from "./judge";
import { aggregate, synthTimes, type Bucket, type ClipRow, type FamilyWord, type LibraryRow, type VoiceEvent, type VoiceStore, type WordRow } from "./store-types";

export * from "./store-types";

/** Без базы: всё в памяти процесса (переживает hot-reload через globalThis). Файлы — data:-ссылками. */
export class MemoryVoiceStore implements VoiceStore {
  settings = new Map<string, unknown>();
  clips = new Map<string, ClipRow>();
  files = new Map<string, { bytes: Buffer; mime: string }>();
  library = new Map<string, LibraryRow>();
  words = new Map<string, WordRow>();
  entities = new Map<string, FamilyWord[]>();

  async getSetting(key: string) {
    return this.settings.get(key) ?? null;
  }
  async setSetting(key: string, value: unknown) {
    this.settings.set(key, value);
  }
  async getClips(hashes: readonly string[]) {
    const out = new Map<string, ClipRow>();
    for (const h of hashes) {
      const r = this.clips.get(h);
      if (r) out.set(h, { ...r });
    }
    return out;
  }
  async claimClip(row: ClipRow, staleMs: number) {
    const old = this.clips.get(row.hash);
    const now = new Date().toISOString();
    if (old && (old.status === "ready" || (old.status === "pending" && Date.now() - Date.parse(old.updated_at ?? now) < staleMs))) return false;
    this.clips.set(row.hash, { ...row, status: "pending", error: null, created_at: old?.created_at ?? now, updated_at: now });
    return true;
  }
  async getChecks(hashes: readonly string[]) {
    const out = new Map<string, ClipCheck>();
    for (const h of hashes) {
      const r = this.clips.get(h);
      if (r && r.check_status !== undefined) out.set(h, { check_status: r.check_status ?? null, check_score: r.check_score ?? null, check_note: r.check_note ?? null });
    }
    return out;
  }
  async setCheck(hash: string, check: ClipCheck) {
    const old = this.clips.get(hash);
    if (old) this.clips.set(hash, { ...old, ...check });
  }
  async getJudges(hashes: readonly string[]) {
    const out = new Map<string, ClipJudge>();
    for (const h of hashes) {
      const r = this.clips.get(h);
      if (r && typeof r.judge_native === "number")
        out.set(h, { judge_native: r.judge_native, judge_lang: r.judge_lang ?? null, judge_issues: r.judge_issues ?? [], judge_model: r.judge_model ?? null, judged_at: r.judged_at ?? null });
    }
    return out;
  }
  async setJudge(hash: string, judge: ClipJudge) {
    const old = this.clips.get(hash);
    if (old) this.clips.set(hash, { ...old, ...judge });
  }
  async updateClip(hash: string, patch: Partial<ClipRow>) {
    const old = this.clips.get(hash);
    if (old) this.clips.set(hash, { ...old, ...patch, updated_at: new Date().toISOString() });
  }
  async staleClips(version: number, limit: number) {
    return [...this.clips.values()].filter((c) => c.status === "ready" && (c.audio_version ?? 0) < version).slice(0, limit);
  }
  async upload(bucket: Bucket, path: string, bytes: Buffer, mime: string) {
    this.files.set(`${bucket}:${path}`, { bytes, mime });
  }
  async download(bucket: Bucket, path: string) {
    const f = this.files.get(`${bucket}:${path}`);
    if (!f) throw new Error("нет файла");
    return f.bytes;
  }
  async urls(files: readonly { bucket: Bucket; path: string }[]) {
    const out = new Map<string, string>();
    for (const { bucket, path } of files) {
      const f = this.files.get(`${bucket}:${path}`);
      if (f) out.set(path, `data:${f.mime};base64,${f.bytes.toString("base64")}`);
    }
    return out;
  }
  async listLibrary(specKey: string) {
    return [...this.library.values()].filter((r) => r.spec_key === specKey).map((r) => ({ ...r, takes: [...r.takes] }));
  }
  async upsertLibrary(rows: readonly LibraryRow[]) {
    for (const r of rows) this.library.set(`${r.text_key}|${r.spec_key}`, { ...r, takes: [...r.takes] });
  }
  async listWords(familyId: string) {
    return [...this.words.values()].filter((w) => w.family_id === familyId);
  }
  async upsertWords(rows: readonly WordRow[], opts: { keepManual?: boolean } = {}) {
    for (const r of rows) {
      const k = `${r.family_id}|${r.lang}|${r.word_key}`;
      const old = this.words.get(k);
      if (opts.keepManual !== false && old?.source === "manual" && r.source !== "manual") continue;
      this.words.set(k, { ...r });
    }
  }
  async familyWords(familyId: string) {
    return this.entities.get(familyId) ?? [];
  }
  events: (VoiceEvent & { created_at: string })[] = [];
  async addEvent(e: VoiceEvent) {
    this.events.push({ ...e, created_at: new Date().toISOString() });
  }
  async liveSynthMs(days: number) {
    const since = Date.now() - days * 86_400_000;
    return synthTimes([...this.clips.values()].filter((c) => c.kind === "live" && c.status === "ready" && Date.parse(c.created_at ?? "") >= since));
  }
  async eventRows(days: number) {
    const since = Date.now() - days * 86_400_000;
    return this.events
      .filter((e) => Date.parse(e.created_at) >= since)
      .map((e) => ({ outcome: e.outcome, kind: e.kind, wait_ms: e.wait_ms, filler: e.filler ?? false, total_ms: e.total_ms ?? null, bridge_neutral: e.bridge_neutral ?? false, reason: e.reason, stages: e.stages ?? null }));
  }
  async eventStats(days: number) {
    const since = Date.now() - days * 86_400_000;
    return aggregate(this.events.filter((e) => Date.parse(e.created_at) >= since));
  }
}

const g = globalThis as { __voiceMemoryStore?: MemoryVoiceStore };

export function getVoiceStore(): VoiceStore {
  const db = voiceStoreDb();
  if (db) return db;
  g.__voiceMemoryStore ??= new MemoryVoiceStore();
  return g.__voiceMemoryStore;
}
