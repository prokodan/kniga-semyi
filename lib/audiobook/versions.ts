// Ф1 (#1620, решение Данила 20.12, флаг audiobook_v1): уборка прежней версии аудиокниги после подмены.
// Новая версия (переозвучка A, пересборка B) собрана целиком → строка «готово», прежняя (live) снята; её файлы (главы и .m4b,
// кроме глав, которые новая версия оставила себе) удаляет задание очереди через RETIRE_AFTER_MS (7 дней) — в хранилище региона
// семьи (регион — в payload, как у сборки). Чистый модуль: хранилище строк и файлов передаёт вызывающий (lib/audiobook/job.ts).
// Перед удалением ещё раз сверяемся со строкой: путь, который сейчас слушают (текущая версия или новая прежняя), не трогаем.
import type { ObjectStore } from "@/lib/db/storage/types";
import type { EnqueueSpec } from "@/lib/jobs/types";
import type { AudiobookStore } from "./store";
import { AUDIOBOOK_BUCKET, isAudiobookPath, RETIRE_AFTER_MS, versionFiles } from "./types";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
/** Больше путей в одном задании не бывает: ≤ 50 глав × (m4a + mp3) + .m4b. */
export const RETIRE_MAX_PATHS = 120;

export interface RetirePayload {
  family: string;
  id: string;
  region?: string;
  /** Номер прежней версии (для ключа задания и заметки) */
  ver: number;
  retire: string[];
}

/** Задание уборки прежней версии — того же вида, что сборка (свой ключ: сборку строки оно не блокирует). */
export function retireSpec(kind: string, key: string, p: RetirePayload, now: number): EnqueueSpec {
  return { kind, key: `${key}:retire:${p.ver}`, payload: { ...p }, runAt: now + RETIRE_AFTER_MS, maxAttempts: 3 };
}

/** payload задания уборки: семья, строка, номер версии и пути только в папке аудиокниги семьи (без кэша work/). */
export function isRetirePayload(p: Record<string, unknown>): p is Record<string, unknown> & RetirePayload {
  if (typeof p.family !== "string" || !UUID.test(p.family) || typeof p.id !== "string" || !UUID.test(p.id)) return false;
  if (p.region !== undefined && typeof p.region !== "string") return false;
  if (!Number.isInteger(p.ver) || (p.ver as number) < 0) return false;
  const fam = p.family;
  return Array.isArray(p.retire) && p.retire.length <= RETIRE_MAX_PATHS && p.retire.every((x) => typeof x === "string" && isAudiobookPath(fam, x) && !x.includes("/work/"));
}

/**
 * Удалить файлы прежней версии. Строки нет (книгу удалили — папка ушла вместе с ней) — ничего. Пути, которые строка сейчас
 * отдаёт (текущая версия, прежняя версия новой переозвучки), остаются.
 */
export async function retireVersion(d: { store: AudiobookStore; files: ObjectStore }, p: RetirePayload): Promise<{ deleted: number; kept: number; skipped?: string }> {
  const row = await d.store.get(p.family, p.id);
  if (!row) return { deleted: 0, kept: p.retire.length, skipped: "row" };
  const used = new Set(versionFiles(row.family_id, row.lang, row.track, { ver: row.ver ?? 0, chapters: row.chapters }));
  if (row.live) for (const x of versionFiles(row.family_id, row.lang, row.track, row.live)) used.add(x);
  const gone = [...new Set(p.retire)].filter((x) => !used.has(x));
  if (gone.length) await d.files.delete(AUDIOBOOK_BUCKET, gone);
  return { deleted: gone.length, kept: p.retire.length - gone.length };
}
