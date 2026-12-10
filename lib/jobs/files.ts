// А4-2 (#1022): уборка брошенных частей загрузки. Запись голоса больше 4 МБ идёт частями во временные объекты
// `<путь>.parts/<n>` (в папке семьи, lib/db/storage/encrypted.ts acceptUpload); сборка их убирает. Вкладку закрыли
// посередине — части остаются. Первая часть ставит отложенное задание files.parts_cleanup (через сутки): оно удаляет части
// этого пути старше суток. Удаление семьи их и так забирает (они в её папке). Без server-only: обработчик и правила —
// чистые, тесты гоняют их на памяти. В лог — только числа.
import { createHash } from "node:crypto";
import { familyOfPath, isFamilyObject } from "@/lib/db/storage/encrypted";
import { listAll, type ObjectStore } from "@/lib/db/storage/types";
import type { EnqueueSpec } from "./types";

/** Части старше — брошены (загрузка по токену живёт 2 ч, повтор «Отправить» — новый токен и та же папка частей). */
export const PARTS_MAX_AGE_MS = 24 * 3600_000;
export const PARTS_CLEANUP_KIND = "files.parts_cleanup";

export interface PartsPayload {
  bucket: string;
  path: string;
  region?: string;
}

/** Задание уборки для загрузки по частям: через сутки и 10 минут после первой части; одно на путь (key — хэш, без пути). */
export function partsCleanupSpec(p: PartsPayload, now: number): EnqueueSpec {
  const key = createHash("sha256").update(`${p.bucket}|${p.path}`).digest("hex").slice(0, 32);
  return {
    kind: PARTS_CLEANUP_KIND,
    key: `${PARTS_CLEANUP_KIND}:${key}`,
    payload: { bucket: p.bucket, path: p.path, ...(p.region ? { region: p.region } : {}) },
    runAt: now + PARTS_MAX_AGE_MS + 10 * 60_000,
    maxAttempts: 3,
  };
}

export function isPartsPayload(p: Record<string, unknown>): p is Record<string, unknown> & PartsPayload {
  return typeof p.bucket === "string" && typeof p.path === "string" && !p.path.includes("..") && (p.region === undefined || typeof p.region === "string");
}

/**
 * Убрать части загрузки `path` старше PARTS_MAX_AGE_MS. Свежие (загрузку повторили) — остаются; `fresh` > 0 — задание
 * вернётся позже. Путь не в папке семьи / бакет не семейный — ничего не делаем (чужие файлы задание не трогает).
 */
export async function cleanupParts(store: ObjectStore, p: PartsPayload, now: number): Promise<{ removed: number; fresh: number; skipped?: string }> {
  if (!isFamilyObject(p.bucket, p.path) || !familyOfPath(p.path)) return { removed: 0, fresh: 0, skipped: "path" };
  const parts = await listAll(store, p.bucket, `${p.path}.parts`);
  const old: string[] = [];
  let fresh = 0;
  for (const e of parts) {
    if (e.isFolder) continue;
    const at = e.updatedAt ? Date.parse(e.updatedAt) : NaN;
    if (Number.isFinite(at) && now - at < PARTS_MAX_AGE_MS) fresh++;
    else old.push(e.path);
  }
  const removed = old.length ? await store.delete(p.bucket, old) : 0;
  return { removed, fresh };
}
