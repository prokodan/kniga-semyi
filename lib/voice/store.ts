import "server-only";
// #572: хранилище озвучки. Supabase — таблицы voice_settings / voice_clips / voice_library / family_word_voice и бакет
// voice (миграция 20261202120000); словарь семьи family_entities — только чтение. Память — без базы (локально без
// Supabase, unit-тесты): файлы отдаём data:-ссылками.
import type { SupabaseClient } from "@supabase/supabase-js";
import { BUCKETS, getDbOrNull } from "@/lib/db";

export type ClipKind = "library" | "live" | "audition" | "word";
export type ClipStatus = "pending" | "ready" | "failed";

export interface ClipRow {
  hash: string;
  kind: ClipKind;
  text: string;
  synth_text: string;
  voice: string;
  style: string;
  model: string;
  used_model?: string | null;
  take: number;
  path?: string | null;
  mime?: string | null;
  bytes?: number | null;
  duration_ms?: number | null;
  status: ClipStatus;
  error?: string | null;
  family_id?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface LibraryRow {
  text_key: string;
  spec_key: string;
  text: string;
  kind: "question" | "bridge" | "reask" | "gentle";
  ref: string | null;
  takes: string[];
  round: number;
  chosen: number | null;
  updated_at?: string;
}

export interface WordRow {
  family_id: string;
  word: string;
  word_key: string;
  lang: string;
  say: string;
  source: "rule" | "ai" | "manual";
  updated_at?: string;
}

export interface FamilyWord {
  kind: "person" | "place" | "word";
  name: string;
}

export interface VoiceStore {
  getSetting(key: string): Promise<unknown | null>;
  setSetting(key: string, value: unknown): Promise<void>;
  getClips(hashes: readonly string[]): Promise<Map<string, ClipRow>>;
  /** Занять синтез фразы: true — мы синтезируем; false — уже готова или синтезирует другой (свежий pending). */
  claimClip(row: ClipRow, staleMs: number): Promise<boolean>;
  updateClip(hash: string, patch: Partial<ClipRow>): Promise<void>;
  upload(path: string, bytes: Buffer, mime: string): Promise<void>;
  /** Подписанные ссылки на файлы (час); путь → ссылка */
  signedUrls(paths: readonly string[]): Promise<Map<string, string>>;
  listLibrary(specKey: string): Promise<LibraryRow[]>;
  upsertLibrary(rows: readonly LibraryRow[]): Promise<void>;
  listWords(familyId: string): Promise<WordRow[]>;
  upsertWords(rows: readonly WordRow[], opts?: { keepManual?: boolean }): Promise<void>;
  familyWords(familyId: string): Promise<FamilyWord[]>;
}

const URL_TTL_SEC = 60 * 60;

export class SupabaseVoiceStore implements VoiceStore {
  constructor(private db: SupabaseClient) {}

  async getSetting(key: string) {
    const { data } = await this.db.from("voice_settings").select("value").eq("key", key).maybeSingle();
    return (data?.value as unknown) ?? null;
  }

  async setSetting(key: string, value: unknown) {
    const { error } = await this.db.from("voice_settings").upsert({ key, value, updated_at: new Date().toISOString() }, { onConflict: "key" });
    if (error) throw new Error(`voice_settings: ${error.message}`);
  }

  async getClips(hashes: readonly string[]) {
    const out = new Map<string, ClipRow>();
    const list = [...new Set(hashes)];
    for (let i = 0; i < list.length; i += 200) {
      const { data, error } = await this.db.from("voice_clips").select("*").in("hash", list.slice(i, i + 200));
      if (error) throw new Error(`voice_clips: ${error.message}`);
      for (const r of (data ?? []) as ClipRow[]) out.set(r.hash, r);
    }
    return out;
  }

  async claimClip(row: ClipRow, staleMs: number) {
    const now = new Date().toISOString();
    const ins = await this.db.from("voice_clips").insert({ ...row, status: "pending", error: null, created_at: now, updated_at: now });
    if (!ins.error) return true;
    if (ins.error.code !== "23505") throw new Error(`voice_clips: ${ins.error.message}`);
    // строка уже есть: перезанимаем только неудачную или зависшую (pending дольше staleMs)
    const stale = new Date(Date.now() - staleMs).toISOString();
    const upd = await this.db
      .from("voice_clips")
      .update({ status: "pending", error: null, updated_at: now, synth_text: row.synth_text, family_id: row.family_id ?? null })
      .eq("hash", row.hash)
      .or(`status.eq.failed,and(status.eq.pending,updated_at.lt."${stale}")`)
      .select("hash");
    if (upd.error) throw new Error(`voice_clips: ${upd.error.message}`);
    return (upd.data ?? []).length > 0;
  }

  async updateClip(hash: string, patch: Partial<ClipRow>) {
    const { error } = await this.db.from("voice_clips").update({ ...patch, updated_at: new Date().toISOString() }).eq("hash", hash);
    if (error) throw new Error(`voice_clips: ${error.message}`);
  }

  async upload(path: string, bytes: Buffer, mime: string) {
    const { error } = await this.db.storage.from(BUCKETS.voice).upload(path, bytes, { contentType: mime, upsert: true });
    if (error) throw new Error(`storage voice: ${error.message}`);
  }

  async signedUrls(paths: readonly string[]) {
    const out = new Map<string, string>();
    const list = [...new Set(paths)].filter(Boolean);
    for (let i = 0; i < list.length; i += 500) {
      const { data, error } = await this.db.storage.from(BUCKETS.voice).createSignedUrls(list.slice(i, i + 500), URL_TTL_SEC);
      if (error) throw new Error(`storage voice: ${error.message}`);
      for (const d of data ?? []) if (d.path && d.signedUrl) out.set(d.path, d.signedUrl);
    }
    return out;
  }

  async listLibrary(specKey: string) {
    const { data, error } = await this.db.from("voice_library").select("*").eq("spec_key", specKey);
    if (error) throw new Error(`voice_library: ${error.message}`);
    return (data ?? []) as LibraryRow[];
  }

  async upsertLibrary(rows: readonly LibraryRow[]) {
    if (!rows.length) return;
    const now = new Date().toISOString();
    const { error } = await this.db.from("voice_library").upsert(rows.map((r) => ({ ...r, updated_at: now })), { onConflict: "text_key,spec_key" });
    if (error) throw new Error(`voice_library: ${error.message}`);
  }

  async listWords(familyId: string) {
    const { data, error } = await this.db.from("family_word_voice").select("*").eq("family_id", familyId).eq("lang", "ru");
    if (error) throw new Error(`family_word_voice: ${error.message}`);
    return (data ?? []) as WordRow[];
  }

  async upsertWords(rows: readonly WordRow[], opts: { keepManual?: boolean } = {}) {
    if (!rows.length) return;
    let list = rows;
    if (opts.keepManual !== false) {
      // ручную правку автоматика не перезаписывает
      const manual = new Set((await this.listWords(rows[0]!.family_id)).filter((w) => w.source === "manual").map((w) => w.word_key));
      list = rows.filter((r) => r.source === "manual" || !manual.has(r.word_key));
    }
    if (!list.length) return;
    const now = new Date().toISOString();
    const { error } = await this.db
      .from("family_word_voice")
      .upsert(list.map((r) => ({ ...r, updated_at: now })), { onConflict: "family_id,lang,word_key" });
    if (error) throw new Error(`family_word_voice: ${error.message}`);
  }

  async familyWords(familyId: string) {
    const { data, error } = await this.db.from("family_entities").select("kind, name_ru").eq("family_id", familyId).limit(500);
    if (error) return []; // словарь — подсказка для голоса, не повод ронять озвучку
    return ((data ?? []) as { kind: FamilyWord["kind"]; name_ru: string }[])
      .filter((e) => e.name_ru?.trim())
      .map((e) => ({ kind: e.kind, name: e.name_ru.trim() }));
  }
}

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
  async updateClip(hash: string, patch: Partial<ClipRow>) {
    const old = this.clips.get(hash);
    if (old) this.clips.set(hash, { ...old, ...patch, updated_at: new Date().toISOString() });
  }
  async upload(path: string, bytes: Buffer, mime: string) {
    this.files.set(path, { bytes, mime });
  }
  async signedUrls(paths: readonly string[]) {
    const out = new Map<string, string>();
    for (const p of paths) {
      const f = this.files.get(p);
      if (f) out.set(p, `data:${f.mime};base64,${f.bytes.toString("base64")}`);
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
}

const g = globalThis as { __voiceMemoryStore?: MemoryVoiceStore };

export function getVoiceStore(): VoiceStore {
  const db = getDbOrNull();
  if (db) return new SupabaseVoiceStore(db);
  g.__voiceMemoryStore ??= new MemoryVoiceStore();
  return g.__voiceMemoryStore;
}
