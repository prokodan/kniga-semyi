// #572: типы хранилища озвучки и чистые помощники — без server-only и без базы: их берут и lib/voice/store.ts (память), и
// lib/db/voice (А3-6: supabase.ts и sql.ts). Прежний путь импорта @/lib/voice/store остаётся реэкспортом.
import type { ClipCheck } from "./check";
import type { ClipJudge, JudgeIssue } from "./judge";
import type { EventRow } from "./metrics";

/** Итоговые файлы живут вечно под хэшем: кэш браузера и CDN — год (immutable по смыслу: новый звук — новый хэш). */
export const AUDIO_CACHE_SEC = 31_536_000;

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
  /** Г2: автопроверка дубля (lib/voice/check.ts) — только у фраз библиотеки не по-русски; null — не проверен */
  check_status?: ClipCheck["check_status"];
  check_score?: number | null;
  check_note?: string | null;
  /** Г4: оценка «звучит как носитель» (lib/voice/judge.ts) — только у фраз библиотеки; null — не оценивали */
  judge_native?: number | null;
  judge_lang?: string | null;
  judge_issues?: JudgeIssue[] | null;
  judge_model?: string | null;
  judged_at?: string | null;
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

export interface VoiceStore {
  getSetting(key: string): Promise<unknown | null>;
  setSetting(key: string, value: unknown): Promise<void>;
  getClips(hashes: readonly string[]): Promise<Map<string, ClipRow>>;
  /** Готовые фразы со старой обработкой (audio_version < version) — для переобработки */
  staleClips(version: number, limit: number): Promise<ClipRow[]>;
  /** Занять синтез фразы: true — мы синтезируем; false — уже готова или синтезирует другой (свежий pending). */
  claimClip(row: ClipRow, staleMs: number): Promise<boolean>;
  updateClip(hash: string, patch: Partial<ClipRow>): Promise<void>;
  /**
   * Г2: итоги автопроверки дублей (check_status / check_score / check_note). Отдельно от getClips: горячий путь озвучки
   * колонки проверки не читает (новая колонка не ломает его, пока миграция не применена). Колонок ещё нет — пустой ответ.
   */
  getChecks(hashes: readonly string[]): Promise<Map<string, ClipCheck>>;
  setCheck(hash: string, check: ClipCheck): Promise<void>;
  /**
   * Г4: оценки судьи голоса (judge_*), как getChecks — отдельным запросом (горячий путь озвучки их не читает). Колонок ещё нет
   * (миграция 20261220120100 не применена) — пустой ответ; без оценки — хэша в ответе нет.
   */
  getJudges(hashes: readonly string[]): Promise<Map<string, ClipJudge>>;
  setJudge(hash: string, judge: ClipJudge): Promise<void>;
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

export function synthTimes(rows: readonly { audio?: Record<string, unknown> | null }[]): number[] {
  return rows.map((r) => r.audio?.synthMs).filter((v): v is number => typeof v === "number").sort((a, b) => a - b);
}

export function aggregate(rows: readonly { outcome: string; kind: string; wait_ms: number | null }[]) {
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
