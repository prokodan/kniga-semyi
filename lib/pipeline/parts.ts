// #677 D (флаг long_record): длинная запись — несколько файлов-частей по 5 минут (stories.audio_parts).
// Каждая часть — самостоятельный аудиофайл (свой MediaRecorder), расшифровывается отдельным вызовом transcribe
// (≤ 5 мин — в лимит входа 10 мин); расшифровка истории — склейка частей по порядку.
// Без server-only: чистые функции для шага transcribe, ручек и тестов.
import { z } from "zod";
import type { Story, StoryAudioPart } from "@/lib/types";

/** Длина части на телефоне, секунд */
export const PART_SEC = 300;
/** Предел длинной записи, секунд */
export const LONG_MAX_SEC = 20 * 60;
/** Частей в одной записи: 20 мин / 5 мин; запас на паузы и короткий хвост */
export const MAX_PARTS = 6;
/**
 * Наибольшая длина одной части — лимит входа transcribe (10 мин, lib/ai/types.ts). Телефон режет по 5 минут своим
 * таймером; запас — чтобы подвисший на секунды телефон не получил отказ на готовую запись.
 */
export const PART_MAX_SEC = 600;

/** Часть записи, как её присылает телефон (POST /api/stories `parts`, POST /api/stories/parts) */
export const AudioPartSchema = z.object({
  /** Путь в бакете audio (как stories.audio_url) */
  path: z.string().min(1).max(300),
  /** Длительность части, секунд */
  durationSec: z.number().min(0).max(PART_MAX_SEC),
});
export type AudioPart = z.infer<typeof AudioPartSchema>;

export const AudioPartsSchema = z.array(AudioPartSchema).min(2).max(MAX_PARTS);

/** Части в колонке stories.audio_parts — контракт PR-0 (StoryAudioPart в lib/types). */
const StoredPartSchema = z.object({
  index: z.number().int().min(0),
  audio_url: z.string().min(1),
  duration_sec: z.number().min(0).nullish(),
  transcript: z.string().nullish(),
  status: z.enum(["uploaded", "transcribing", "ready", "failed"]).optional(),
});

/** Части от телефона → строки для stories.audio_parts (расшифровки ещё нет). */
export function toStoredParts(parts: readonly AudioPart[]): StoryAudioPart[] {
  return parts.map((p, index) => ({ index, audio_url: p.path, duration_sec: p.durationSec, transcript: null, status: "uploaded" }));
}

/**
 * Части записи истории по порядку или null — обычная запись одним файлом (колонка пустая, одна часть, кривое значение).
 * Кривое — как «нет частей»: расшифруется audio_url (первая часть), история не падает.
 */
export function audioPartsOf(story: Pick<Story, "audio_parts">): StoryAudioPart[] | null {
  const parsed = z.array(StoredPartSchema).min(2).max(MAX_PARTS).safeParse(story.audio_parts);
  return parsed.success ? [...parsed.data].sort((a, b) => a.index - b.index) : null;
}

/** Сумма длительностей частей, секунд (0.01) */
export function partsDurationSec(parts: readonly { durationSec?: number | null; duration_sec?: number | null }[]): number {
  return Math.round(parts.reduce((sum, p) => sum + (p.durationSec ?? p.duration_sec ?? 0), 0) * 100) / 100;
}

/**
 * Склейка расшифровок частей по порядку. Пустые части (секунда тишины в хвосте) пропускаются. Между частями — пробел:
 * граница куска приходится на середину рассказа, абзац там не нужен. Модель в конце куска ставит точку, даже если
 * фраза оборвана на полуслове, — её не трогаем: лучше лишняя точка, чем правка слов рассказчика.
 */
export function joinTranscripts(texts: readonly (string | null | undefined)[]): string {
  return texts
    .map((t) => (t ?? "").trim())
    .filter(Boolean)
    .join(" ");
}
