import "server-only";
// #572: хранилище озвучки. Supabase — таблицы voice_settings / voice_clips / voice_library / family_word_voice и бакет
// voice (миграция 20261202120000); словарь семьи family_entities — только чтение. Память — без базы (локально без
// Supabase, unit-тесты): файлы отдаём data:-ссылками.
import type { SupabaseClient } from "@supabase/supabase-js";
import { BUCKETS, getDbOrNull } from "@/lib/db";
import { getBytes, getObjectStore } from "@/lib/db/storage";
import type { EventRow } from "./metrics";

/** Итоговые файлы живут вечно под хэшем: кэш браузера и CDN — год (immutable по смыслу: новый звук — новый хэш). */
export const AUDIO_CACHE_SEC = 31_536_000;
const bucketId = (b: Bucket) => (b === "public" ? BUCKETS.voicePublic : BUCKETS.voice);

export type ClipKind = "library" | "live" | "audition" | "word";
export type ClipStatus = "pending" | "ready" | "failed";

export interface ClipRow {
  hash: string;
  /** #572 студия: итоговый файл в публичном бакете voice-public (библиотека, пробы) — постоянная ссылка, долгий HTTP-кэш */
  public?: boolean;
  /** Оригинал провайдера (WAV) в приватном бакете voice — для переобработки и пар «оригинал → итог» */
  orig_path?: string | null;
  /** Версия обработки звука (lib/voice/audio.ts → AUDIO_VERSION); 0 — сырой WAV до обработки */
  audio_version?: number;
  audio?: Record<string, unknown> | null;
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
  kind: "question" | "bridge" | "reask" | "gentle" | "filler" | "ack" | "neutral";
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

export type Bucket = "private" | "public";

/** Событие озвучки вопроса (замер #572): звучал синтез или голос браузера. */
export interface VoiceEvent {
  family_id: string | null;
  outcome: "synth" | "browser";
  kind: "library" | "live" | "mixed";
  /** мс от показа вопроса до первого звука (фраза-ожидание тоже звук) */
  wait_ms: number | null;
  reason: string | null;
  /** #593: прозвучала фраза-ожидание */
  filler?: boolean;
  /** #593: мс до звука самого вопроса */
  total_ms?: number | null;
  /** #593: вместо живого мостика модели — нейтральный из библиотеки */
  bridge_neutral?: boolean;
  /** Поправка 02.12: этапы хода, мс от нажатия «Отправить» (upload, text, ack, filler, bridge, question); без нажатия — null */
  stages?: Record<string, number> | null;
}

/** Колонки ещё нет (миграция 20261202213000 не применена): PostgREST — PGRST204, Postgres — 42703 */
const noStagesColumn = (e: { code?: string; message?: string } | null) =>
  Boolean(e && (e.code === "PGRST204" || e.code === "42703") && /stages/.test(e.message ?? ""));

export interface VoiceStore {
  getSetting(key: string): Promise<unknown | null>;
  setSetting(key: string, value: unknown): Promise<void>;
  getClips(hashes: readonly string[]): Promise<Map<string, ClipRow>>;
  /** Готовые фразы со старой обработкой (audio_version < version) — для переобработки */
  staleClips(version: number, limit: number): Promise<ClipRow[]>;
  /** Занять синтез фразы: true — мы синтезируем; false — уже готова или синтезирует другой (свежий pending). */
  claimClip(row: ClipRow, staleMs: number): Promise<boolean>;
  updateClip(hash: string, patch: Partial<ClipRow>): Promise<void>;
  upload(bucket: Bucket, path: string, bytes: Buffer, mime: string): Promise<void>;
  download(bucket: Bucket, path: string): Promise<Buffer>;
  /** Ссылки: публичный бакет — постоянная ссылка (кэш по хэшу), приватный — подписанная на час; путь → ссылка */
  urls(files: readonly { bucket: Bucket; path: string }[]): Promise<Map<string, string>>;
  listLibrary(specKey: string): Promise<LibraryRow[]>;
  upsertLibrary(rows: readonly LibraryRow[]): Promise<void>;
  listWords(familyId: string): Promise<WordRow[]>;
  upsertWords(rows: readonly WordRow[], opts?: { keepManual?: boolean }): Promise<void>;
  familyWords(familyId: string): Promise<FamilyWord[]>;
  addEvent(e: VoiceEvent): Promise<void>;
  /** Доля синтеза за последние days дней */
  eventStats(days: number): Promise<{ outcome: string; kind: string; n: number; avg_wait_ms: number | null }[]>;
  /** #593: события за days дней — для медианы и 90-го процентиля (lib/voice/metrics.ts) */
  eventRows(days: number): Promise<(EventRow & { reason: string | null })[]>;
  /** Сколько провайдер синтезировал живые фразы (мс, audio.synthMs) за days дней — для цели «живой вопрос за 4 с» */
  liveSynthMs(days: number): Promise<number[]>;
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
    // по 50: хэш — 64 знака, фильтр in(...) идёт в строке запроса; 200 хэшей (≈ 13 КБ) не пролезают в лимит URL
    for (let i = 0; i < list.length; i += 50) {
      const { data, error } = await this.db.from("voice_clips").select("*").in("hash", list.slice(i, i + 50));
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

  async staleClips(version: number, limit: number) {
    const { data, error } = await this.db
      .from("voice_clips")
      .select("*")
      .eq("status", "ready")
      .lt("audio_version", version)
      .order("created_at", { ascending: true })
      .limit(limit);
    if (error) throw new Error(`voice_clips: ${error.message}`);
    return (data ?? []) as ClipRow[];
  }

  async upload(bucket: Bucket, path: string, bytes: Buffer, mime: string) {
    await getObjectStore(this.db)
      .put(bucketId(bucket), path, bytes, { contentType: mime, upsert: true, cacheControl: String(AUDIO_CACHE_SEC) })
      .catch((e: unknown) => {
        throw new Error(`storage ${bucketId(bucket)}: ${e instanceof Error ? e.message : String(e)}`);
      });
  }

  async download(bucket: Bucket, path: string) {
    const file = await getBytes(getObjectStore(this.db), bucketId(bucket), path).catch((e: unknown) => {
      throw new Error(`storage ${bucketId(bucket)}: ${e instanceof Error ? e.message : String(e)}`);
    });
    if (!file) throw new Error(`storage ${bucketId(bucket)}: нет файла`);
    return Buffer.from(file.bytes);
  }

  async urls(files: readonly { bucket: Bucket; path: string }[]) {
    const out = new Map<string, string>();
    const priv = [...new Set(files.filter((f) => f.bucket === "private" && f.path).map((f) => f.path))];
    const store = getObjectStore(this.db);
    for (const f of files) {
      if (f.bucket === "public" && f.path) out.set(f.path, store.publicUrl(BUCKETS.voicePublic, f.path));
    }
    for (let i = 0; i < priv.length; i += 500) {
      const signed = await store.signGetMany(BUCKETS.voice, priv.slice(i, i + 500), URL_TTL_SEC).catch((e: unknown) => {
        throw new Error(`storage voice: ${e instanceof Error ? e.message : String(e)}`);
      });
      for (const [path, url] of signed) out.set(path, url);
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

  async addEvent(e: VoiceEvent) {
    let { error } = await this.db.from("voice_events").insert(e);
    if (noStagesColumn(error)) {
      // сайт обновился раньше базы — замер без этапов лучше, чем потерянный замер
      const { stages: _stages, ...rest } = e;
      void _stages;
      ({ error } = await this.db.from("voice_events").insert(rest));
    }
    if (error) throw new Error(`voice_events: ${error.message}`);
  }

  async liveSynthMs(days: number) {
    const since = new Date(Date.now() - days * 86_400_000).toISOString();
    const { data, error } = await this.db.from("voice_clips").select("audio").eq("kind", "live").eq("status", "ready").gte("created_at", since).limit(5000);
    if (error) throw new Error(`voice_clips: ${error.message}`);
    return synthTimes((data ?? []) as { audio: Record<string, unknown> | null }[]);
  }

  async eventRows(days: number) {
    const since = new Date(Date.now() - days * 86_400_000).toISOString();
    const cols = "outcome, kind, wait_ms, filler, total_ms, bridge_neutral, reason";
    const read = (c: string) => this.db.from("voice_events").select(c).gte("created_at", since).limit(20_000);
    let { data, error } = await read(`${cols}, stages`);
    if (noStagesColumn(error)) ({ data, error } = await read(cols)); // до миграции — без этапов
    if (error) throw new Error(`voice_events: ${error.message}`);
    return (data ?? []) as unknown as (EventRow & { reason: string | null })[];
  }

  async eventStats(days: number) {
    const since = new Date(Date.now() - days * 86_400_000).toISOString();
    const { data, error } = await this.db.from("voice_events").select("outcome, kind, wait_ms").gte("created_at", since).limit(50_000);
    if (error) throw new Error(`voice_events: ${error.message}`);
    return aggregate((data ?? []) as { outcome: string; kind: string; wait_ms: number | null }[]);
  }
}

function synthTimes(rows: readonly { audio?: Record<string, unknown> | null }[]): number[] {
  return rows.map((r) => r.audio?.synthMs).filter((v): v is number => typeof v === "number").sort((a, b) => a - b);
}

function aggregate(rows: readonly { outcome: string; kind: string; wait_ms: number | null }[]) {
  const m = new Map<string, { outcome: string; kind: string; n: number; sum: number; waits: number }>();
  for (const r of rows) {
    const k = `${r.outcome}|${r.kind}`;
    const a = m.get(k) ?? { outcome: r.outcome, kind: r.kind, n: 0, sum: 0, waits: 0 };
    a.n++;
    if (typeof r.wait_ms === "number") {
      a.sum += r.wait_ms;
      a.waits++;
    }
    m.set(k, a);
  }
  return [...m.values()].map((a) => ({ outcome: a.outcome, kind: a.kind, n: a.n, avg_wait_ms: a.waits ? Math.round(a.sum / a.waits) : null }));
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
  const db = getDbOrNull();
  if (db) return new SupabaseVoiceStore(db);
  g.__voiceMemoryStore ??= new MemoryVoiceStore();
  return g.__voiceMemoryStore;
}
