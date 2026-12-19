// Х1 (#1569, #1567, флаг audiobook_v1): сторож аудиокниг — задание audiobook.sweep по расписанию.
//   • строка «в очереди» / «собирается», которую давно никто не трогал (задание потерялось, оборвалось, флаг выключали) —
//     сборка ставится снова (ключ задания тот же: живое задание — дубль, не вторая сборка);
//   • готовая дорожка B «голос рассказчика» — по кругу сверяет состав глав с текущими рассказами: появились новые ответы —
//     строка снова «в очереди», заново собираются только изменённые главы (chapterSkeleton по отпечатку sig).
// Флаг семьи выключен — строку не трогаем (включат — подхватит следующий заход).
import type { EnqueueSpec } from "@/lib/jobs/types";
import { chapterSkeleton } from "./build-b";
import type { TrackBPlan } from "./plan";
import type { AudiobookStore } from "./store";
import type { AudiobookRow } from "./types";

/** Строка без движения дольше этого — потерялась (шаг сборки ≤ 15 мин, пауза ожидания книги — 30 мин). */
export const SWEEP_STALE_MS = 45 * 60_000;
/** Готовую B сверяем не чаще раза в столько (updated_at сдвигается после сверки). */
export const SWEEP_REFRESH_MS = 6 * 60 * 60_000;
const BATCH = 100;
const REFRESH_BATCH = 20;

export interface SweepDeps {
  store: AudiobookStore;
  region: string | null;
  now: number;
  flagOn(familyId: string): Promise<boolean>;
  plan(row: AudiobookRow): Promise<TrackBPlan>;
  enqueue(spec: EnqueueSpec): Promise<"queued" | "duplicate">;
  jobKind: string;
  jobKey(id: string): string;
}

export async function sweepAudiobooks(d: SweepDeps): Promise<{ requeued: number; refreshed: number }> {
  let requeued = 0;
  let refreshed = 0;
  const payload = (r: AudiobookRow) => ({ family: r.family_id, id: r.id, ...(d.region ? { region: d.region } : {}) });
  for (const r of await d.store.scan(["queued", "building"], new Date(d.now - SWEEP_STALE_MS), BATCH)) {
    if (!(await d.flagOn(r.family_id))) continue;
    if ((await d.enqueue({ kind: d.jobKind, key: d.jobKey(r.id), payload: payload(r) })) === "queued") requeued++;
  }
  for (const r of await d.store.scan(["ready"], new Date(d.now - SWEEP_REFRESH_MS), REFRESH_BATCH)) {
    if (r.track !== "B" || !(await d.flagOn(r.family_id))) continue;
    const plan = await d.plan(r).catch(() => null);
    if (plan?.chapters.length && chapterSkeleton(r, plan).changed) {
      if (await d.store.update(r.family_id, r.id, { status: "queued", error: null, attempts: 0 }, ["ready"])) {
        await d.enqueue({ kind: d.jobKind, key: d.jobKey(r.id), payload: payload(r) });
        refreshed++;
      }
    } else {
      await d.store.update(r.family_id, r.id, { error: null }, ["ready"]); // сдвинуть updated_at: следующие в круге
    }
  }
  return { requeued, refreshed };
}
