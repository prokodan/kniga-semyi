import "server-only";
// А3-6: прежний SupabaseVoiceStore (#572) — перенесён из lib/voice/store.ts без изменений (только импорты; типы и помощники —
// lib/voice/store-types.ts). Живёт, пока область voice не в проде на Kysely (docs/REPOSITORY.md §6).
import type { SupabaseClient } from "@supabase/supabase-js";
import { BUCKETS } from "@/lib/db";
import { getBytes, getObjectStore } from "@/lib/db/storage";
import type { ClipCheck } from "@/lib/voice/check";
import { judgeFromRow, type ClipJudge } from "@/lib/voice/judge";
import type { EventRow } from "@/lib/voice/metrics";
import type { SessionBrief, VoiceReads } from "./types";
import { aggregate, AUDIO_CACHE_SEC, synthTimes, type Bucket, type ClipRow, type FamilyWord, type LibraryRow, type VoiceEvent, type VoiceStore, type WordRow } from "@/lib/voice/store-types";

const bucketId = (b: Bucket) => (b === "public" ? BUCKETS.voicePublic : BUCKETS.voice);

/** Колонки ещё нет (миграция 20261202213000 не применена): PostgREST — PGRST204, Postgres — 42703 */
const noStagesColumn = (e: { code?: string; message?: string } | null) =>
  Boolean(e && (e.code === "PGRST204" || e.code === "42703") && /stages/.test(e.message ?? ""));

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

  // Г2: итоги автопроверки — отдельным запросом (колонок нет до миграции 20261220010000 — пустой ответ, не ошибка)
  async getChecks(hashes: readonly string[]) {
    const out = new Map<string, ClipCheck>();
    const list = [...new Set(hashes)];
    for (let i = 0; i < list.length; i += 50) {
      const { data, error } = await this.db.from("voice_clips").select("hash,check_status,check_score,check_note").in("hash", list.slice(i, i + 50));
      if (error) {
        if (error.code === "42703" || /check_status/.test(error.message)) return out;
        throw new Error(`voice_clips: ${error.message}`);
      }
      for (const r of (data ?? []) as (ClipCheck & { hash: string })[]) {
        if (r.check_status !== null) out.set(r.hash, { check_status: r.check_status, check_score: r.check_score === null ? null : Number(r.check_score), check_note: r.check_note });
      }
    }
    return out;
  }

  async setCheck(hash: string, check: ClipCheck) {
    const { error } = await this.db.from("voice_clips").update({ ...check }).eq("hash", hash);
    if (error) throw new Error(`voice_clips: ${error.message}`);
  }

  // Г4: оценки судьи голоса — отдельным запросом (колонок нет до миграции 20261220120100 — пустой ответ, не ошибка)
  async getJudges(hashes: readonly string[]) {
    const out = new Map<string, ClipJudge>();
    const list = [...new Set(hashes)];
    for (let i = 0; i < list.length; i += 50) {
      const { data, error } = await this.db.from("voice_clips").select("hash,judge_native,judge_lang,judge_issues,judge_model,judged_at").in("hash", list.slice(i, i + 50)).not("judge_native", "is", null);
      if (error) {
        if (error.code === "42703" || /judge_native/.test(error.message)) return out;
        throw new Error(`voice_clips: ${error.message}`);
      }
      for (const r of (data ?? []) as ({ hash: string; judge_native: unknown; judge_lang: unknown; judge_issues: unknown; judge_model: unknown; judged_at: unknown })[]) {
        const j = judgeFromRow(r);
        if (j) out.set(r.hash, j);
      }
    }
    return out;
  }

  async setJudge(hash: string, judge: ClipJudge) {
    const { error } = await this.db.from("voice_clips").update({ ...judge }).eq("hash", hash);
    if (error) throw new Error(`voice_clips: ${error.message}`);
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
    // П4: PostgREST отдаёт не больше 1000 строк — библиотека больше (1300+), читаем страницами (как voice-promote)
    const out: LibraryRow[] = [];
    for (let from = 0; ; from += 500) {
      const { data, error } = await this.db.from("voice_library").select("*").eq("spec_key", specKey).order("text_key", { ascending: true }).range(from, from + 499);
      if (error) throw new Error(`voice_library: ${error.message}`);
      out.push(...((data ?? []) as LibraryRow[]));
      if ((data ?? []).length < 500) return out;
    }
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

/** Мелкие чтения озвучки (ожидание расшифровки, сессия для предзагрузки, имя семьи, расход tts) — прежние запросы без изменений. */
export class SupabaseVoiceReads implements VoiceReads {
  constructor(private db: SupabaseClient) {}

  async storyTranscript(storyId: string) {
    const { data, error } = await this.db.from("stories").select("family_id, transcript").eq("id", storyId).maybeSingle();
    const row = data as { family_id: string; transcript: string | null } | null;
    return error || !row ? null : row;
  }

  async sessionBrief(id: string) {
    const { data } = await this.db.from("sessions").select("id, family_id, state, ended_at").eq("id", id).maybeSingle();
    return (data as SessionBrief | null) ?? null;
  }

  async familyName(familyId: string) {
    const { data } = await this.db.from("families").select("name").eq("id", familyId).maybeSingle();
    return (data as { name?: string } | null)?.name ?? null;
  }

  async ttsUsageUsd(sinceIso: string) {
    const { data, error } = await this.db
      .from("ai_usage")
      .select("cost_usd")
      .eq("step", "tts")
      .eq("status", "ok")
      .is("family_id", null)
      .gte("created_at", sinceIso)
      .limit(5000);
    if (error) return null;
    return ((data ?? []) as { cost_usd: number | null }[]).reduce((s, r) => s + Number(r.cost_usd ?? 0), 0);
  }
}
