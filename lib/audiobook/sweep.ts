// Х1 (#1569, #1567, флаг audiobook_v1): сторож аудиокниг — задание audiobook.sweep по расписанию.
//   • строка «в очереди» / «собирается», которую давно никто не трогал (задание потерялось, оборвалось, флаг выключали) —
//     сборка ставится снова (ключ задания тот же: живое задание — дубль, не вторая сборка);
//   • готовая дорожка B «голос рассказчика» — по кругу сверяет состав глав с текущими рассказами: появились новые ответы —
//     строка снова «в очереди», заново собираются только изменённые главы (chapterSkeleton по отпечатку sig).
//   • П1 (#1601): у готовой B глава звучала без части клипов библиотеки (noclip), а теперь их стало больше (голос перенесли) —
//     эти главы снова «не готовы», строка в очередь;
//   • П1 (#1601): пропущенные готовые строки (дорожка A, флаг выключен) тоже сдвигают updated_at — не забивают начало круга.
// Флаг семьи выключен — строку не трогаем (включат — подхватит следующий заход).
import type { EnqueueSpec } from "@/lib/jobs/types";
import { chapterNoclip, chapterSkeleton } from "./build-b";
import type { TrackBPlan } from "./plan";
import type { AudiobookStore } from "./store";
import { versionPatch, type AudiobookChapter, type AudiobookRow } from "./types";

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
  /** П1 (#1601): готовность клипа библиотеки; нет — берём из библиотеки голоса (lib/audiobook/clips) */
  clipReady?(texts: readonly string[], lang: string): Promise<boolean>;
}

export async function sweepAudiobooks(d: SweepDeps): Promise<{ requeued: number; refreshed: number }> {
  let requeued = 0;
  let refreshed = 0;
  const payload = (r: AudiobookRow) => ({ family: r.family_id, id: r.id, ...(d.region ? { region: d.region } : {}) });
  // сдвинуть updated_at строки, которую в этот заход пропускаем (статус и ошибку не меняем): следующие в круге
  const bump = (r: AudiobookRow) => d.store.update(r.family_id, r.id, { error: r.error ?? null }, [r.status]).catch(() => false);
  for (const r of await d.store.scan(["queued", "building"], new Date(d.now - SWEEP_STALE_MS), BATCH)) {
    if (!(await d.flagOn(r.family_id))) continue;
    if ((await d.enqueue({ kind: d.jobKind, key: d.jobKey(r.id), payload: payload(r) })) === "queued") requeued++;
  }
  let ready: SweepDeps["clipReady"] = d.clipReady;
  const clipReady = async (texts: readonly string[], lang: string) => {
    if (!ready) ready = (await import("./clips")).libraryClipCheck();
    return ready(texts, lang);
  };
  for (const r of await d.store.scan(["ready"], new Date(d.now - SWEEP_REFRESH_MS), REFRESH_BATCH)) {
    if (r.track !== "B" || !(await d.flagOn(r.family_id))) {
      await bump(r);
      continue;
    }
    const plan = await d.plan(r).catch(() => null);
    let sk = plan?.chapters.length ? chapterSkeleton(r, plan) : null;
    if (sk && plan && !sk.changed && r.chapters.some((c) => (c.noclip ?? 0) > 0)) {
      // клипов стало больше, чем при сборке, — глава снова «не готова»
      const chapters: AudiobookChapter[] = [];
      let reset = false;
      for (const [i, c] of sk.chapters.entries()) {
        const was = c.noclip ?? 0;
        const now = was > 0 && plan.chapters[i] ? await chapterNoclip(plan.chapters[i]!, r.lang, clipReady).catch(() => was) : was;
        if (now < was) {
          reset = true;
          chapters.push({ ...c, done: false });
        } else chapters.push(c);
      }
      if (reset) sk = { chapters, changed: true };
    }
    if (sk?.changed) {
      // Ф1 (#1620): новая версия собирается рядом, готовая прежняя слушается до подмены
      const patch = {
        ...versionPatch(r),
        status: "queued" as const,
        error: null,
        attempts: 0,
        ...(sk.chapters !== r.chapters ? { chapters: sk.chapters, chapters_done: sk.chapters.filter((c) => c.done).length } : {}),
      };
      if (await d.store.update(r.family_id, r.id, patch, ["ready"])) {
        await d.enqueue({ kind: d.jobKind, key: d.jobKey(r.id), payload: payload(r) });
        refreshed++;
      }
    } else {
      await bump(r);
    }
  }
  return { requeued, refreshed };
}
