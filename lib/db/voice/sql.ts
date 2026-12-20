import "server-only";
// А3-6: озвучка на Kysely + pg (docs/REPOSITORY.md §5). Контракт VoiceStore тот же, что у MemoryVoiceStore и SupabaseVoiceStore —
// тест lib/db/voice/voice.test.ts (память = Kysely на PGlite). Отличия от supabase-js (§3): занять синтез фразы — один
// `insert … on conflict do update … where` (не два запроса); jsonb (voice_settings.value, voice_clips.audio, voice_events.stages)
// — только json(), null остаётся SQL NULL; ошибки — «<таблица>: <текст>»; «колонки stages нет» — код 42703; файлы —
// порт ObjectStore (objectStore()), не клиент supabase-js; колонки перечислены явно (§2 п. 7).
import { BUCKETS } from "@/lib/db";
import type { ClipCheck } from "@/lib/voice/check";
import { judgeFromRow, type ClipJudge } from "@/lib/voice/judge";
import type { EventRow } from "@/lib/voice/metrics";
import { aggregate, AUDIO_CACHE_SEC, synthTimes, type Bucket, type ClipRow, type FamilyWord, type LibraryRow, type VoiceEvent, type VoiceStore, type WordRow } from "@/lib/voice/store-types";
import { json, type DbOrTx } from "../sql/core";
import { getBytes } from "../storage";
import { objectStore } from "../storage/server";
import type { SessionBrief, VoiceReads } from "./types";

const bucketId = (b: Bucket) => (b === "public" ? BUCKETS.voicePublic : BUCKETS.voice);
const URL_TTL_SEC = 60 * 60;

const CLIP_COLS = [
  "hash",
  "public",
  "orig_path",
  "audio_version",
  "audio",
  "kind",
  "text",
  "synth_text",
  "voice",
  "style",
  "model",
  "used_model",
  "take",
  "path",
  "mime",
  "bytes",
  "duration_ms",
  "status",
  "error",
  "family_id",
  "created_at",
  "updated_at",
] as const;
const LIBRARY_COLS = ["text_key", "spec_key", "text", "kind", "ref", "takes", "round", "chosen", "updated_at"] as const;
const WORD_COLS = ["family_id", "word", "word_key", "lang", "say", "source", "updated_at"] as const;

const msg = (e: unknown) => (e instanceof Error ? e.message : "ошибка базы");
const code = (e: unknown) => (e as { code?: string } | null)?.code;

/** Ошибка базы с префиксом таблицы, как раньше («voice_clips: <текст>»). */
async function tagged<T>(table: string, run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (e) {
    throw new Error(`${table}: ${msg(e)}`);
  }
}

/** Колонки ещё нет (миграция 20261202213000 не применена): Postgres — 42703. */
const noStagesColumn = (e: unknown) => code(e) === "42703" && /stages/.test(msg(e));

const defined = <T extends object>(o: T): Partial<T> => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)) as Partial<T>;
const jsonOrNull = (v: unknown) => (v === null || v === undefined ? null : json(v));
const chunks = <T>(list: readonly T[], n: number): T[][] => Array.from({ length: Math.ceil(list.length / n) }, (_, i) => list.slice(i * n, (i + 1) * n));

/** Строка voice_clips из ClipRow: audio — jsonb через json(), остальное как есть. */
function clipValues(r: Partial<ClipRow>) {
  const { audio, ...rest } = r;
  return { ...defined(rest), ...(audio === undefined ? {} : { audio: jsonOrNull(audio) }) };
}

export class SqlVoiceStore implements VoiceStore {
  constructor(private db: DbOrTx) {}

  async getSetting(key: string) {
    const row = await tagged("voice_settings", () => this.db.selectFrom("voice_settings").select("value").where("key", "=", key).executeTakeFirst()).catch(() => undefined);
    return (row?.value as unknown) ?? null;
  }

  async setSetting(key: string, value: unknown) {
    const now = new Date().toISOString();
    await tagged("voice_settings", () =>
      this.db
        .insertInto("voice_settings")
        .values({ key, value: json(value), updated_at: now })
        .onConflict((oc) => oc.column("key").doUpdateSet({ value: json(value), updated_at: now }))
        .execute(),
    );
  }

  async getClips(hashes: readonly string[]) {
    const out = new Map<string, ClipRow>();
    const list = [...new Set(hashes)];
    for (const part of chunks(list, 500)) {
      const rows = await tagged("voice_clips", () => this.db.selectFrom("voice_clips").select(CLIP_COLS).where("hash", "in", part).execute());
      for (const r of rows as unknown as ClipRow[]) out.set(r.hash, r);
    }
    return out;
  }

  async claimClip(row: ClipRow, staleMs: number) {
    const now = new Date().toISOString();
    const stale = new Date(Date.now() - staleMs).toISOString();
    // вставить; строка уже есть — перезанять только неудачную или зависшую (pending дольше staleMs); иначе вернётся пусто
    const got = await tagged("voice_clips", () =>
      this.db
        .insertInto("voice_clips")
        .values({ ...clipValues(row), status: "pending", error: null, created_at: now, updated_at: now } as never)
        .onConflict((oc) =>
          oc
            .column("hash")
            .doUpdateSet({ status: "pending", error: null, updated_at: now, synth_text: row.synth_text, family_id: row.family_id ?? null })
            .where((eb) => eb.or([eb("voice_clips.status", "=", "failed"), eb.and([eb("voice_clips.status", "=", "pending"), eb("voice_clips.updated_at", "<", stale)])])),
        )
        .returning("hash")
        .execute(),
    );
    return got.length > 0;
  }

  // Г2: итоги автопроверки — отдельным запросом, не в CLIP_COLS (горячий путь не зависит от миграции 20261220010000)
  async getChecks(hashes: readonly string[]) {
    const out = new Map<string, ClipCheck>();
    for (const part of chunks([...new Set(hashes)], 500)) {
      let rows: { hash: string; check_status: string | null; check_score: number | null; check_note: string | null }[];
      try {
        rows = await this.db.selectFrom("voice_clips").select(["hash", "check_status", "check_score", "check_note"]).where("hash", "in", part).where("check_status", "is not", null).execute();
      } catch (e) {
        if (code(e) === "42703") return out;
        throw new Error(`voice_clips: ${msg(e)}`);
      }
      for (const r of rows) out.set(r.hash, { check_status: r.check_status as ClipCheck["check_status"], check_score: r.check_score, check_note: r.check_note });
    }
    return out;
  }

  async setCheck(hash: string, check: ClipCheck) {
    await tagged("voice_clips", () => this.db.updateTable("voice_clips").set({ ...check }).where("hash", "=", hash).execute());
  }

  // Г4: оценки судьи голоса — так же отдельным запросом (колонок нет до миграции 20261220120100 — пустой ответ)
  async getJudges(hashes: readonly string[]) {
    const out = new Map<string, ClipJudge>();
    for (const part of chunks([...new Set(hashes)], 500)) {
      let rows: { hash: string; judge_native: number | null; judge_lang: string | null; judge_issues: unknown; judge_model: string | null; judged_at: unknown }[];
      try {
        rows = await this.db
          .selectFrom("voice_clips")
          .select(["hash", "judge_native", "judge_lang", "judge_issues", "judge_model", "judged_at"])
          .where("hash", "in", part)
          .where("judge_native", "is not", null)
          .execute();
      } catch (e) {
        if (code(e) === "42703") return out;
        throw new Error(`voice_clips: ${msg(e)}`);
      }
      for (const r of rows) {
        const j = judgeFromRow(r);
        if (j) out.set(r.hash, j);
      }
    }
    return out;
  }

  async setJudge(hash: string, judge: ClipJudge) {
    await tagged("voice_clips", () =>
      this.db
        .updateTable("voice_clips")
        .set({ ...judge, judge_issues: jsonOrNull(judge.judge_issues) })
        .where("hash", "=", hash)
        .execute(),
    );
  }

  async updateClip(hash: string, patch: Partial<ClipRow>) {
    const { hash: _h, ...rest } = patch;
    void _h;
    await tagged("voice_clips", () =>
      this.db
        .updateTable("voice_clips")
        .set({ ...clipValues(rest), updated_at: new Date().toISOString() } as never)
        .where("hash", "=", hash)
        .execute(),
    );
  }

  async staleClips(version: number, limit: number) {
    const rows = await tagged("voice_clips", () =>
      this.db.selectFrom("voice_clips").select(CLIP_COLS).where("status", "=", "ready").where("audio_version", "<", version).orderBy("created_at", "asc").limit(limit).execute(),
    );
    return rows as unknown as ClipRow[];
  }

  async upload(bucket: Bucket, path: string, bytes: Buffer, mime: string) {
    await objectStore()
      .put(bucketId(bucket), path, bytes, { contentType: mime, upsert: true, cacheControl: String(AUDIO_CACHE_SEC) })
      .catch((e: unknown) => {
        throw new Error(`storage ${bucketId(bucket)}: ${msg(e)}`);
      });
  }

  async download(bucket: Bucket, path: string) {
    const file = await getBytes(objectStore(), bucketId(bucket), path).catch((e: unknown) => {
      throw new Error(`storage ${bucketId(bucket)}: ${msg(e)}`);
    });
    if (!file) throw new Error(`storage ${bucketId(bucket)}: нет файла`);
    return Buffer.from(file.bytes);
  }

  async urls(files: readonly { bucket: Bucket; path: string }[]) {
    const out = new Map<string, string>();
    const priv = [...new Set(files.filter((f) => f.bucket === "private" && f.path).map((f) => f.path))];
    const store = objectStore();
    for (const f of files) {
      if (f.bucket === "public" && f.path) out.set(f.path, store.publicUrl(BUCKETS.voicePublic, f.path));
    }
    for (const part of chunks(priv, 500)) {
      const signed = await store.signGetMany(BUCKETS.voice, part, URL_TTL_SEC).catch((e: unknown) => {
        throw new Error(`storage voice: ${msg(e)}`);
      });
      for (const [path, url] of signed) out.set(path, url);
    }
    return out;
  }

  async listLibrary(specKey: string) {
    const rows = await tagged("voice_library", () => this.db.selectFrom("voice_library").select(LIBRARY_COLS).where("spec_key", "=", specKey).execute());
    return rows as unknown as LibraryRow[];
  }

  async upsertLibrary(rows: readonly LibraryRow[]) {
    if (!rows.length) return;
    const now = new Date().toISOString();
    for (const part of chunks(rows, 200)) {
      await tagged("voice_library", () =>
        this.db
          .insertInto("voice_library")
          .values(part.map((r) => ({ text_key: r.text_key, spec_key: r.spec_key, text: r.text, kind: r.kind, ref: r.ref, takes: [...r.takes], round: r.round, chosen: r.chosen, updated_at: now })))
          .onConflict((oc) =>
            oc.columns(["text_key", "spec_key"]).doUpdateSet((eb) => ({
              text: eb.ref("excluded.text"),
              kind: eb.ref("excluded.kind"),
              ref: eb.ref("excluded.ref"),
              takes: eb.ref("excluded.takes"),
              round: eb.ref("excluded.round"),
              chosen: eb.ref("excluded.chosen"),
              updated_at: eb.ref("excluded.updated_at"),
            })),
          )
          .execute(),
      );
    }
  }

  async listWords(familyId: string) {
    const rows = await tagged("family_word_voice", () => this.db.selectFrom("family_word_voice").select(WORD_COLS).where("family_id", "=", familyId).where("lang", "=", "ru").execute());
    return rows as unknown as WordRow[];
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
    for (const part of chunks(list, 200)) {
      await tagged("family_word_voice", () =>
        this.db
          .insertInto("family_word_voice")
          .values(part.map((r) => ({ family_id: r.family_id, word: r.word, word_key: r.word_key, lang: r.lang, say: r.say, source: r.source, updated_at: now })))
          .onConflict((oc) =>
            oc.columns(["family_id", "lang", "word_key"]).doUpdateSet((eb) => ({
              word: eb.ref("excluded.word"),
              say: eb.ref("excluded.say"),
              source: eb.ref("excluded.source"),
              updated_at: eb.ref("excluded.updated_at"),
            })),
          )
          .execute(),
      );
    }
  }

  async familyWords(familyId: string) {
    try {
      const rows = await this.db.selectFrom("family_entities").select(["kind", "name_ru"]).where("family_id", "=", familyId).limit(500).execute();
      return rows.filter((e) => e.name_ru?.trim()).map((e) => ({ kind: e.kind as FamilyWord["kind"], name: e.name_ru.trim() }));
    } catch {
      return []; // словарь — подсказка для голоса, не повод ронять озвучку
    }
  }

  async addEvent(e: VoiceEvent) {
    const { stages, ...rest } = e;
    const base = defined(rest);
    try {
      await this.db.insertInto("voice_events").values({ ...base, ...(stages === undefined ? {} : { stages: jsonOrNull(stages) }) } as never).execute();
    } catch (err) {
      if (!noStagesColumn(err)) throw new Error(`voice_events: ${msg(err)}`);
      // сайт обновился раньше базы — замер без этапов лучше, чем потерянный замер
      await tagged("voice_events", () => this.db.insertInto("voice_events").values(base as never).execute());
    }
  }

  async liveSynthMs(days: number) {
    const since = new Date(Date.now() - days * 86_400_000).toISOString();
    const rows = await tagged("voice_clips", () =>
      this.db.selectFrom("voice_clips").select("audio").where("kind", "=", "live").where("status", "=", "ready").where("created_at", ">=", since).limit(5000).execute(),
    );
    return synthTimes(rows as unknown as { audio: Record<string, unknown> | null }[]);
  }

  async eventRows(days: number) {
    const since = new Date(Date.now() - days * 86_400_000).toISOString();
    const cols = ["outcome", "kind", "wait_ms", "filler", "total_ms", "bridge_neutral", "reason"] as const;
    const read = (withStages: boolean) =>
      withStages
        ? this.db.selectFrom("voice_events").select([...cols, "stages"]).where("created_at", ">=", since).limit(20_000).execute()
        : this.db.selectFrom("voice_events").select(cols).where("created_at", ">=", since).limit(20_000).execute();
    let rows: unknown[];
    try {
      rows = await read(true);
    } catch (e) {
      if (!noStagesColumn(e)) throw new Error(`voice_events: ${msg(e)}`);
      rows = await tagged("voice_events", () => read(false)); // до миграции — без этапов
    }
    return rows as (EventRow & { reason: string | null })[];
  }

  async eventStats(days: number) {
    const since = new Date(Date.now() - days * 86_400_000).toISOString();
    const rows = await tagged("voice_events", () => this.db.selectFrom("voice_events").select(["outcome", "kind", "wait_ms"]).where("created_at", ">=", since).limit(50_000).execute());
    return aggregate(rows);
  }
}

export class SqlVoiceReads implements VoiceReads {
  constructor(private db: DbOrTx) {}

  async storyTranscript(storyId: string) {
    try {
      return (await this.db.selectFrom("stories").select(["family_id", "transcript"]).where("id", "=", storyId).executeTakeFirst()) ?? null;
    } catch {
      return null;
    }
  }

  async sessionBrief(id: string): Promise<SessionBrief | null> {
    try {
      return (await this.db.selectFrom("sessions").select(["id", "family_id", "state", "ended_at"]).where("id", "=", id).executeTakeFirst()) ?? null;
    } catch {
      return null;
    }
  }

  async familyName(familyId: string) {
    try {
      return (await this.db.selectFrom("families").select("name").where("id", "=", familyId).executeTakeFirst())?.name ?? null;
    } catch {
      return null;
    }
  }

  async ttsUsageUsd(sinceIso: string) {
    try {
      const rows = await this.db
        .selectFrom("ai_usage")
        .select("cost_usd")
        .where("step", "=", "tts")
        .where("status", "=", "ok")
        .where("family_id", "is", null)
        .where("created_at", ">=", sinceIso)
        .limit(5000)
        .execute();
      return rows.reduce((s, r) => s + Number(r.cost_usd ?? 0), 0); // numeric → строка
    } catch {
      return null;
    }
  }
}
