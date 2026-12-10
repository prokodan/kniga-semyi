// Небольшие запросы ручек семьи и служебных ручек app/api/* (А3б): уточнение главы (followup), первый рассказчик (chapter-status),
// расход ИИ превью (ai/usage), уборка пробы озвучки (voice/vertex-probe). Один порт на всё: по одному запросу на ручку.
import type { Story } from "@/lib/types";

export type FollowupStoryRow = Pick<Story, "id" | "family_id" | "session_id" | "question_id" | "created_at" | "status" | "parent_story_id">;
export type FollowupSessionRow = { id: string; ended_at: string | null; state: Record<string, unknown> };

/** Строка расхода ИИ (ai_usage) — поля как у lib/ai/store.UsageRow (cost_usd — число; в базе numeric). */
export interface UsageInsert {
  step: string;
  provider: string;
  model: string;
  status: string;
  input_tokens?: number;
  output_tokens?: number;
  audio_seconds?: number;
  images?: number;
  cost_usd: number;
  latency_ms?: number;
  error?: string;
  story_id?: string;
  family_id?: string;
  created_at?: string;
  env?: string;
}

/** Пробный клип озвучки (voice_clips) — поля, нужные уборке (lib/voice/compare.isProbeClip). */
export interface ProbeClipRow {
  hash: string;
  kind: string;
  take: number;
  audio: unknown;
  path: string | null;
  public: boolean | null;
  orig_path: string | null;
}

export interface RoutesRepo {
  /** История по id (нет или id не uuid — null) */
  followupStory(id: string): Promise<FollowupStoryRow | null>;
  /** Сессия по id (нет — null) */
  followupSession(id: string): Promise<FollowupSessionRow | null>;
  /** id первого (по created_at) рассказчика семьи */
  firstStorytellerId(familyId: string): Promise<string | null>;
  /** Записать строку расхода ИИ; ошибка — текст (без данных семей) или null */
  insertUsage(row: UsageInsert): Promise<string | null>;
  /** Пробные клипы библиотеки (kind = library) с номерами дублей из списка */
  probeClips(takes: readonly number[]): Promise<ProbeClipRow[]>;
  deleteClips(hashes: string[]): Promise<void>;
  /** Удалить настройку озвучки; сколько строк удалено */
  deleteVoiceSetting(key: string): Promise<number>;
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuidId = (v: string) => UUID_RE.test(v);
