// А1в: чистые части бэкфилла ai_cache (без сети) — выбор записей, пути файлов, срок. Тесты — ai-cache-backfill.test.ts.
import { CACHE_FILE_BUCKET, cacheFilePath, isFileCacheStep, splitFile } from "../lib/ai/cache-files";
import { CACHE_TTL_DAYS } from "../lib/ai/config";

/**
 * Шаги, чьи ответы — не данные семей: бессрочные и после бэкфилла (в коде им ставится null-семья и без срока).
 * quality_bank_check — оценка текстов банка вопросов (вымышленные рассказы, lib/quality/bank-judge.ts).
 */
export const SHARED_STEPS: readonly string[] = ["quality_bank_check"];

export interface LegacyRow {
  input_hash: string;
  step: string;
  /** Есть ли уже срок (бэкфилл не трогает) */
  expires_at: string | null;
  family_id: string | null;
  /** Ссылка на файл в output (уже вынесено) */
  has_file: boolean;
}

/** Срок для старых записей: семью восстановить нельзя — как для любых ответов с семьёй (CACHE_TTL_DAYS) от момента запуска. */
export function backfillExpiry(now: Date): Date {
  return new Date(now.getTime() + CACHE_TTL_DAYS * 86_400_000);
}

/** Старая запись, которой нужен срок: без срока и без семьи, не из «общих» шагов. */
export function needsExpiry(r: Pick<LegacyRow, "step" | "expires_at" | "family_id">): boolean {
  return r.expires_at === null && r.family_id === null && !SHARED_STEPS.includes(r.step);
}

/** Запись с base64-картинкой в jsonb: шаг с файлом и ещё нет ссылки. */
export function needsFile(r: Pick<LegacyRow, "step" | "has_file">): boolean {
  return isFileCacheStep(r.step) && !r.has_file;
}

/**
 * Одна запись → что залить в хранилище и что записать в строку. Семья старых записей неизвестна → «_shared/cache/…».
 * null — в строке нет base64 (нечего выносить).
 */
export function fileMove(hash: string, step: string, output: unknown): { path: string; bytes: Buffer; mimeType: string; output: Record<string, unknown> } | null {
  const split = splitFile(step, output);
  if (!split) return null;
  const path = cacheFilePath(null, hash, split.mimeType);
  return {
    path,
    bytes: Buffer.from(split.base64, "base64"),
    mimeType: split.mimeType,
    output: { ...split.rest, _file: { bucket: CACHE_FILE_BUCKET, path, mimeType: split.mimeType } },
  };
}

export const fmtBytes = (n: number): string => (n >= 1 << 20 ? `${(n / (1 << 20)).toFixed(1)} МБ` : n >= 1 << 10 ? `${(n / (1 << 10)).toFixed(1)} КБ` : `${n} Б`);
