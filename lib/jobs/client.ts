import "server-only";
// А2б (флаг jobs_v2): поставить задание из кода сайта и подтолкнуть тик. Без реестра (lib/jobs/registry.ts тянет код
// всех заданий) — этим модулем пользуются горячие места (отметки сборки глав), им нужен только insert.
import { after } from "next/server";
import { getDb, getDbFor, getDbOrNullFor } from "@/lib/db";
import { familyRegion } from "@/lib/db/region-scope";
import { restJobStore } from "@/lib/db/jobs";
import { env } from "@/lib/env";
import { flag } from "@/lib/flags";
import { selfRequestHeaders } from "@/lib/hosting";
import { toRow } from "./queue";
import type { EnqueueSpec, JobStore } from "./types";

/** Флаг jobs_v2: фон — очередь jobs и /api/cron/tick; старые pg_cron-ручки молчат. Решается окружением (FLAGS_ON). */
export const jobsOn = (): boolean => flag("jobs_v2");

/** Флаг jobs_heavy (А2д): PDF книги и большие архивы — заданиями очереди. Без jobs_v2 очереди нет — работает прежний путь. */
export const heavyOn = (): boolean => flag("jobs_heavy") && jobsOn();

/** Ответ старой ручки pg_cron при jobs_v2: 200 — pg_cron и pg_net не считают это сбоем; работа — в очереди */
export const LEGACY_SILENT = { ok: true, skipped: "jobs_v2: фон ведёт очередь (/api/cron/tick)" } as const;

export const jobStore = (): JobStore => restJobStore(getDb());

/**
 * А2г: очередь jobs региона данных (очередь живёт в базе региона, тик у каждого региона свой — docs/REGIONS.md).
 * Флаг regions_v1 выключен или регион eu — та же очередь, что jobStore().
 */
export const jobStoreFor = (dataRegion: string | null | undefined): JobStore => restJobStore(getDbFor(dataRegion));

/** Заголовок глубины цепочки подталкиваний тика (тик не успел всё — зовёт себя, не бесконечно) */
export const TICK_CHAIN_HEADER = "x-tick-chain";
export const TICK_MAX_CHAIN = 20;

/**
 * Подтолкнуть /api/cron/tick отдельной функцией (как раньше fireRefresh / fireTale, но одна ручка на всё): ответа не
 * ждём — 2,5 с, запрос дошёл. Не дошёл — задание возьмёт следующий тик по расписанию. В контейнере (kz1) вместо этого —
 * воркер в процессе (docs/JOBS.md).
 */
export async function nudgeTick(origin: string, depth = 0, log: (line: string) => void = (l) => console.warn(l)): Promise<NudgeOutcome> {
  const secret = env.cronSecret();
  if (!secret) return "no_secret";
  if (depth > TICK_MAX_CHAIN) return "max_chain";
  try {
    const res = await fetch(`${origin}/api/cron/tick?nudge=1`, {
      method: "POST",
      // #1577: на превью за Deployment Protection — заголовок обхода (lib/hosting), иначе 401 от Vercel до ручки
      headers: { "content-type": "application/json", authorization: `Bearer ${secret}`, [TICK_CHAIN_HEADER]: String(depth), ...selfRequestHeaders() },
      body: "{}",
      signal: AbortSignal.timeout(2_500),
    });
    // Тик отвечает в конце своей работы (десятки секунд), поэтому быстрый ответ — почти всегда отказ до ручки
    // (защита превью, 404 / 508 платформы, 401 секрета). Раньше он молча терялся (#1577) — теперь виден в логах.
    if (!res.ok) {
      log(`[tick] подталкивание звена ${depth} не дошло: HTTP ${res.status}`);
      return "refused";
    }
    return "sent";
  } catch {
    // таймаут ожидания ответа — нормально: тик принял запрос и работает
    return "sent";
  }
}

/** Чем кончилось подталкивание: ушло (или тик ещё работает), отказ до ручки, нечего (нет секрета / предел цепочки). */
export type NudgeOutcome = "sent" | "refused" | "no_secret" | "max_chain";

/** Выполнить после ответа (вне запроса Next — сразу). */
export function afterResponse(fn: () => Promise<void>): void {
  try {
    after(fn);
  } catch {
    void fn().catch(() => undefined);
  }
}

/**
 * Поставить задание; встало новое (не дубль) и задан origin — подтолкнуть тик. Нет базы — false.
 * Ошибку вставки отдаёт наверх: вызывающий решает, что делать (обычно — старый путь, его страхует таймер).
 */
export async function enqueueJob(spec: EnqueueSpec, o: { origin?: string } = {}): Promise<"queued" | "duplicate" | false> {
  const db = getDbOrNullFor(familyRegion()); // А2г-2: очередь региона семьи запроса (без семьи / без regions_v1 — eu)
  if (!db) return false;
  const now = Date.now();
  const r = await restJobStore(db).enqueue(toRow(spec, now), now);
  if (r === "queued" && o.origin) await nudgeTick(o.origin);
  return r;
}
