import "server-only";
// А4-4 (#1043): разовый проход «копии для старых iPhone» по уже зашифрованным записям — ручка /api/ops/audio-compat (секрет
// CRON_SECRET), её зовёт workflow audio-compat порциями. Ключи есть только у приложения (KEK в GitHub не кладём, ADR 0002 §4) —
// поэтому перекодировка здесь, а не на раннере. Курсор: «семья» — она пройдена, дальше следующие; «семья|путь» — продолжить
// в этой семье с этой записи (включительно). В ответе и логах — только числа.
import { routedRegion } from "@/lib/db";
import { familiesPage, type ReencryptScope } from "@/lib/db/keys/ops";
import { isEncryptedStore } from "@/lib/db/storage/encrypted";
import { objectStoreFor } from "@/lib/db/storage/server";
import { compatFamily, compatPaths, emptyCompatCounts, formatCompatCursor, isCompatPayload, type CompatCounts, type CompatCursor, type CompatRun, type FailCodes } from "./compat";

export { parseCompatCursor } from "./compat";

export interface CompatStep extends CompatCounts {
  apply: boolean;
  /** Семей пройдено целиком. */
  families: number;
  codes: FailCodes;
  /** Продолжить с этого курсора; null — всё. */
  next: string | null;
  /** files_enc выключен на цели — ничего не делали. */
  off?: boolean;
}

/**
 * Порция: семьи по id после курсора (labs | all, без демо), в каждой — записи рассказов, которым нужна копия. Перекодировка
 * начинается, только если до `deadline` хватает времени (compat.ts); не хватило — курсор на этой записи.
 */
export async function compatStep(o: { apply: boolean; after: CompatCursor | null; scope: ReencryptScope; deadline: number; limit?: number }): Promise<CompatStep> {
  const c = emptyCompatCounts();
  const codes: FailCodes = {};
  let families = 0;
  const limit = Math.max(1, Math.min(o.limit ?? 20, 200));
  const resume = o.after?.from ? o.after : null;
  const page = await familiesPage(o.after?.family ?? null, limit, o.scope, { inclusive: Boolean(resume) });
  const out = (next: string | null, off?: boolean): CompatStep => ({ ...c, apply: o.apply, families, codes, next, ...(off ? { off } : {}) });

  for (const f of page) {
    const store = objectStoreFor(routedRegion(f.region));
    if (!isEncryptedStore(store) || !store.active) return out(null, true);
    if (families > 0 && Date.now() > o.deadline) return out(prevCursor(page, f.id)); // эту семью не начинали
    const from = resume && f.id === resume.family ? resume.from : null;
    const r = await compatFamily(store, f.id, { apply: o.apply, deadline: o.deadline, from });
    for (const k of Object.keys(c) as (keyof CompatCounts)[]) c[k] += r[k];
    for (const [k, n] of Object.entries(r.codes)) codes[k as keyof FailCodes] = (codes[k as keyof FailCodes] ?? 0) + (n ?? 0);
    if (r.codes.no_ffmpeg) return out(null); // на хосте нет ffmpeg — дальше то же самое
    if (!r.done) return out(formatCompatCursor({ family: f.id, from: r.next }));
    families++;
  }
  return out(page.length === limit ? page[page.length - 1]!.id : null);
}

/** Курсор «пройдено до семьи перед `id`» (её не начинали). */
function prevCursor(page: readonly { id: string }[], id: string): string {
  const i = page.findIndex((f) => f.id === id);
  return page[i - 1]!.id; // families > 0 — предыдущая в порции есть
}

/**
 * Копия одной истории (сайт без очереди после загрузки записи). Неверный payload — null; files_enc выключен — `{ off: true }`.
 */
export async function compatOne(payload: unknown, deadline: number): Promise<CompatRun | { off: true } | null> {
  if (!payload || typeof payload !== "object" || !isCompatPayload(payload as Record<string, unknown>)) return null;
  const p = payload as { paths: string[]; region?: string };
  const store = objectStoreFor(routedRegion(p.region ?? null));
  if (!isEncryptedStore(store) || !store.active) return { off: true };
  return compatPaths(store, p.paths, { apply: true, deadline });
}
