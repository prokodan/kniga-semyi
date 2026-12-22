import "server-only";
// А2ж (#1070, решение Данила 11.12): фон по семье ДРУГОГО региона на этой выкладке. eu-сайт с regions_v1 без хоста региона
// (REGION_HOSTS) обслуживает ручки семьи kz1 базой kz1, но её фон (задания очереди, шаги главы, шаг конвейера по id) по
// старому пути пошёл бы в базу выкладки. Правило: такое задание уходит в очередь региона семьи (jobs в базе региона — её
// разбирает тик региона, docs/JOBS.md §4) или явно ждёт; в базу выкладки не идёт.
// Флаг regions_v1 выключен, семьи нет в индексе или она своего региона — null: всё как раньше.
// Приватность №1: в лог — только короткий id семьи (8 знаков) и id региона.
import { getDbFor, RegionUnavailableError, regionsRouting } from "@/lib/db";
import { regionForFamily, regionForToken } from "@/lib/db/region-index";
import { jobStoreOf } from "@/lib/db/jobs-store";
import * as hosting from "@/lib/hosting";
import type { Job, JobStore } from "@/lib/jobs/types";
import type { JobRoute } from "@/lib/jobs/queue";

/** Сколько ждёт задание семьи региона, до которого отсюда не дотянуться (не настроен / не активен), до следующей проверки. */
export const REGION_WAIT_MS = 15 * 60_000;

/** Регион, если он не регион этой выкладки; иначе null. */
function foreign(region: string | null): string | null {
  return region && region !== hosting.dataRegion() ? region : null;
}

/** Семья другого региона (по family_index) — id региона; своя, не в индексе, флаг выключен — null. */
export async function foreignFamilyRegion(familyId: string | null | undefined): Promise<string | null> {
  if (!familyId || !regionsRouting()) return null;
  return foreign(await regionForFamily(familyId));
}

/** Ссылка семьи другого региона (по token_index) — id региона; иначе null. */
export async function foreignTokenRegion(token: string | null | undefined): Promise<string | null> {
  if (!token || !regionsRouting()) return null;
  return foreign(await regionForToken(token));
}

type QueueFor = (region: string) => JobStore | null;

const g = globalThis as { __regionQueueForTests?: QueueFor | null };

/** Только тесты: очередь региона (память / PGlite) вместо PostgREST региона. null — по окружению. */
export function setRegionQueueForTests(f: QueueFor | null): void {
  g.__regionQueueForTests = f;
}

/** Очередь jobs региона или null: регион отсюда недоступен (planned, нет `<ПРЕФИКС>SUPABASE_*`). */
export function regionQueue(region: string): JobStore | null {
  if (g.__regionQueueForTests) return g.__regionQueueForTests(region);
  try {
    return jobStoreOf(getDbFor(region));
  } catch (e) {
    if (e instanceof RegionUnavailableError) return null;
    throw e;
  }
}

/**
 * Для runTick (`route`): задание с `payload.family` семьи другого региона — переложить в очередь её региона; очередь
 * недоступна — ждать REGION_WAIT_MS без счёта попытки. Задания без семьи (расписание, бот, качество) — здесь.
 */
export async function jobRoute(job: Pick<Job, "kind" | "payload">): Promise<JobRoute | null> {
  const family = typeof job.payload.family === "string" ? job.payload.family : null;
  const region = await foreignFamilyRegion(family);
  if (!region) return null;
  const q = regionQueue(region);
  if (!q) {
    console.warn(`[regions] фон ${job.kind} семьи ${family!.slice(0, 8)} ждёт регион ${region} (очередь недоступна)`);
    return { kind: "wait", region, retryInMs: REGION_WAIT_MS };
  }
  return { kind: "forward", region, enqueue: (row) => q.enqueue(row, Date.now()) };
}

/** Строка в лог: фон семьи другого региона не идёт в базу выкладки. */
export function logElsewhere(what: string, familyOrStory: string, region: string, queued: boolean): void {
  console.warn(`[regions] ${what} ${familyOrStory.slice(0, 8)}: семья региона ${region} — ${queued ? "в очередь региона" : "ждёт регион"}`);
}
