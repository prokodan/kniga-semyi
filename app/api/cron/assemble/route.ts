import { randomUUID } from "node:crypto";
import { after, NextResponse } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import { ai } from "@/lib/ai";
import { fireChapter } from "@/lib/book/assemble/fire";
import { dueChapters, runChapterUnit, type ChapterKey } from "@/lib/book/assemble/job";
import { closedLine, countClosed, fireDue, fireDueRefreshes, fireRefresh, markDirty, maxAgeMs, sqlRefreshStore } from "@/lib/book/assemble/refresh";
import { refreshTick } from "@/lib/book/assemble/refresh-core";
import { getDb } from "@/lib/db";
import { env, isSupabaseConfigured } from "@/lib/env";
import { jobsOn, LEGACY_SILENT } from "@/lib/jobs/client";
import { cronAuthorized } from "@/lib/pipeline/kick-rule";
import { LIFE_BLOCKS, type LifeBlock } from "@/lib/types";
import { jsonResponse } from "@/lib/http/json";
import { keyPayload, refreshRunKey, refreshSpec, REFRESH_JOB_ATTEMPTS } from "@/lib/book/assemble/refresh-core";
import { toRow } from "@/lib/jobs/queue";
import { foreignFamilyRegion, logElsewhere, regionQueue } from "@/lib/regions/background";
import { reportServerError } from "@/lib/observability/server";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

// #447 (флаг book_assembler): POST /api/cron/assemble — сборка главы (раздела) из готовых историй, слой book_chapters.
// Вызывает таймер конвейера (/api/cron/kick раз в 5 мин, тот же секрет «Authorization: Bearer CRON_SECRET»):
//   без тела           — найти разделы, которым пора (dueChapters), и запустить по заходу на каждый;
//   {family, storyteller, block} — один шаг главы (сборка → повтор → оценщик → перевод), следующий шаг — своей функцией.
// ?dry=1 — только показать, что сделали бы. Ответ — счётчики и начала id, без токенов и текстов.
// Чат T (флаг chapter_fast): {family, storyteller, block, refresh: true[, run]} — заход очереди chapter_refresh
// (lib/book/assemble/refresh.ts): без run — дождаться due_at (в пределах своей минуты) и захватить; с run — следующий шаг
// той же сборки (продлить аренду). Проиграл захват — шага нет. Без тела: разделы семей с флагом идут через очередь.
const FUNCTION_BUDGET_MS = 52_000;
/** Сколько из своей минуты заход очереди может ждать due_at (дальше — опрос страницы и таймер). */
const REFRESH_WAIT_MS = 40_000;
// сборка → повтор → оценщик → переводы → обратные переводы (#494) → связка → переводы связки (волна 3a) → «Наказ» (#548)
const MAX_CHAIN = 18;

/** В запросе есть непустое JSON-тело (копия запроса — само тело ниже читается как раньше) */
async function hasBody(req: Request): Promise<boolean> {
  if (req.method !== "POST") return false;
  const b = (await req.clone().json().catch(() => null)) as Record<string, unknown> | null;
  return Boolean(b && typeof b === "object" && Object.keys(b).length);
}

function json(data: unknown, status = 200) {
  return jsonResponse(data, { status, headers: { "cache-control": "no-store" } });
}

const short = (k: ChapterKey) => `${k.familyId.slice(0, 8)}/${k.block}`;

async function handle(req: Request) {
  const secret = env.cronSecret();
  if (!secret) return json({ error: "not_configured", message: "CRON_SECRET не задан" }, 503);
  if (!cronAuthorized(req.headers.get("authorization"), secret)) return json({ error: "forbidden" }, 401);
  // А2б: при jobs_v2 таймер — задание chapters.due очереди: заход без тела (старый таймер kick) молчит. Заход с телом (шаг
  // главы / сказки — кнопка админки, цепочка, начатая до включения флага) работает как раньше.
  if (jobsOn() && new URL(req.url).searchParams.get("dry") !== "1" && !(await hasBody(req))) return json(LEGACY_SILENT);
  // А2ж (#1070, regions_v1): глава семьи другого региона — не в базу выкладки: заход очереди — в очередь jobs региона
  // семьи (её разбирает тик региона), иначе явно ждёт. Решается до базы выкладки (по глобальному индексу).
  if (new URL(req.url).searchParams.get("dry") !== "1") {
    const elsewhere = await chapterOfOtherRegion(req);
    if (elsewhere) return json(await chapterElsewhere(elsewhere.key, elsewhere.region, elsewhere.body), 202);
  }
  if (!isSupabaseConfigured()) return json({ error: "not_configured", message: "Supabase не настроен" }, 503);
  const started = Date.now();
  const url = new URL(req.url);
  const dry = url.searchParams.get("dry") === "1";
  try {
    const body = req.method === "POST" ? ((await req.json().catch(() => ({}))) as Record<string, unknown>) : {};
    const db = getDb();
    if (typeof body.family === "string" && typeof body.storyteller === "string" && typeof body.block === "string") {
      if (!(LIFE_BLOCKS as readonly string[]).includes(body.block)) return json({ error: "bad_request", message: "нет такого раздела" }, 400);
      const key: ChapterKey = { familyId: body.family, storytellerId: body.storyteller, block: body.block as LifeBlock };
      if (dry) return json({ ok: true, dry_run: true, chapter: short(key) });
      if (body.refresh === true) return await refreshUnit(db, url.origin, secret, key, typeof body.run === "string" ? body.run : null, req, started);
      const res = await runChapterUnit(db, ai, key, { deadline: started + FUNCTION_BUDGET_MS });
      const depth = Number(req.headers.get("x-assemble-chain") ?? 0) || 0;
      console.log(`[assemble] ${short(key)} ${res.unit} → ${res.status}${res.more ? " (дальше)" : ""}`);
      if (res.more && depth < MAX_CHAIN) {
        try {
          after(() => fireChapter(url.origin, secret, key, depth + 1));
        } catch {
          // вне запроса Next — следующий шаг сделает таймер
        }
      }
      // волна 3a: эта глава готова, а связка следующей главы устарела — её шаг своей функцией
      if (res.also) {
        const next = res.also;
        try {
          // своя цепочка с нуля: вперёд по главам, назад не возвращается (после шага ключ связки совпадает)
          after(() => fireChapter(url.origin, secret, next, 0));
        } catch {
          // вне запроса Next — подхватит кнопка «Собрать главы семьи сейчас»
        }
      }
      return json({ ok: true, chapter: short(key), unit: res.unit, status: res.status, more: res.more, ms: Date.now() - started });
    }
    const due = await dueChapters(db);
    if (!dry) await fireDue(db, url.origin, secret, due);
    if (due.length) console.log(`[assemble] к сборке: ${due.map(short).join(", ")}`);
    return json({ ok: true, dry_run: dry, due: due.map(short), ms: Date.now() - started });
  } catch (e) {
    console.error("[assemble]", (e as Error).message);
    reportServerError(e, "cron-assemble", { route: "/api/cron/assemble" });
    return json({ error: "internal", message: (e as Error).message.slice(0, 200) }, 500);
  }
}

/** #1070: тело — шаг главы, и семья — другого региона (family_index): ключ, регион и тело; иначе null. */
async function chapterOfOtherRegion(req: Request): Promise<{ key: ChapterKey; region: string; body: Record<string, unknown> } | null> {
  if (req.method !== "POST") return null;
  const body = (await req.clone().json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || typeof body.family !== "string" || typeof body.storyteller !== "string" || !(LIFE_BLOCKS as readonly string[]).includes(String(body.block))) return null;
  const region = await foreignFamilyRegion(body.family);
  return region ? { key: { familyId: body.family, storytellerId: body.storyteller, block: body.block as LifeBlock }, region, body } : null;
}

/**
 * #1070: шаг главы семьи региона `region` пришёл на эту выкладку. Заход очереди (refresh) при jobs_v2 — задание
 * chapter.refresh в очередь региона (тот же ключ, что поставил бы fireRefresh); прочее (шаг сборщика без очереди) — ждёт.
 */
async function chapterElsewhere(key: ChapterKey, region: string, body: Record<string, unknown>) {
  let queued = false;
  const q = body.refresh === true && jobsOn() ? regionQueue(region) : null;
  if (q) {
    const run = typeof body.run === "string" ? body.run : null;
    const spec = run
      ? { kind: "chapter.refresh", key: refreshRunKey(key), payload: { ...keyPayload(key), run, depth: 0 }, maxAttempts: REFRESH_JOB_ATTEMPTS }
      : refreshSpec(key);
    try {
      await q.enqueue(toRow(spec, Date.now()), Date.now());
      queued = true;
    } catch (e) {
      console.warn(`[assemble] очередь региона ${region}: ${(e as Error).message.slice(0, 120)}`);
    }
  }
  logElsewhere("глава", key.familyId, region, queued);
  return { ok: true, chapter: short(key), region, ...(queued ? { queued: true } : { waiting: "region" }) };
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Чат T: заход очереди — дождаться due_at, захватить, шаг, дальше: следующий шаг / пересборка / ждать истории. */
async function refreshUnit(db: SupabaseClient, origin: string, secret: string, key: ChapterKey, run: string | null, req: Request, started: number) {
  const store = sqlRefreshStore(db);
  const depth = Number(req.headers.get("x-assemble-chain") ?? 0) || 0;
  if (!run) {
    // отметки идут пачкой — ждём конца окна тишины здесь же (каждая отметка будит свою функцию, захват — у одной)
    for (;;) {
      const row = await store.get(key);
      if (!row) return json({ ok: true, chapter: short(key), refresh: "нет отметки" });
      if (row.runningUntil !== null && row.runningUntil > Date.now()) return json({ ok: true, chapter: short(key), refresh: "уже собирается" });
      const wait = row.dueAt - Date.now();
      if (wait <= 0) break;
      if (Date.now() - started + wait > REFRESH_WAIT_MS) return json({ ok: true, chapter: short(key), refresh: "рано", wait_ms: wait });
      await sleep(wait + 50);
    }
  }
  let unit = "—";
  let status = "";
  const tick = await refreshTick(store, key, {
    runId: run,
    newRunId: randomUUID,
    now: Date.now,
    lastStep: depth >= MAX_CHAIN,
    maxAgeMs: maxAgeMs(),
    step: async () => {
      const res = await runChapterUnit(db, ai, key, { deadline: started + FUNCTION_BUDGET_MS });
      unit = res.unit;
      status = res.status;
      // волна 3a: связка следующей главы устарела — тоже через очередь
      if (res.also) {
        const next = res.also;
        try {
          after(async () => {
            await markDirty(db, next, "link").catch(() => undefined);
            await fireRefresh(origin, secret, next);
          });
        } catch {
          // вне запроса Next — подхватит таймер
        }
      }
      // #1151 (флаг assembler_q1): раздел-получатель переноса — отметка и заход сразу, а не по таймеру (5–10 мин)
      if (res.wake?.length) {
        const wake = res.wake;
        try {
          after(async () => {
            for (const w of wake) {
              await markDirty(db, w, "ready").catch(() => undefined);
              await fireRefresh(origin, secret, w);
            }
          });
        } catch {
          // вне запроса Next — подхватит таймер
        }
      }
      return res;
    },
  });
  console.log(`[assemble] очередь ${short(key)} ${unit} → ${status || tick.kind} (${tick.kind})`);
  // чат 1D: предохранитель закрыл вечную отметку — одна строка лога (псевдоним, раздел) и счётчик для бота
  if (tick.kind === "closed") {
    const at = Date.now();
    console.log(closedLine({ ...key, firstMarkedAt: at - tick.ageMs }, at, tick.why === "error" ? `шаг падает (${(tick.error ?? "").slice(0, 80)})` : "истории раздела не готовы"));
    await countClosed(db, 1, at);
  }
  const go = (fn: () => Promise<unknown>) => {
    try {
      after(fn);
    } catch {
      // вне запроса Next — подхватит таймер
    }
  };
  if (tick.kind === "next") go(() => fireRefresh(origin, secret, key, { runId: tick.runId, depth: depth + 1 }));
  // ровно одна пересборка: новая функция дождётся due_at и захватит
  if (tick.kind === "rerun") go(() => fireRefresh(origin, secret, key));
  // сборка семьи кончилась — разделы, которые ждали места (не больше двух на семью), пора запустить
  if (tick.kind === "done" || tick.kind === "rerun" || tick.kind === "closed") go(() => fireDueRefreshes(db, origin, secret, { familyId: key.familyId, limit: 4 }));
  return json({ ok: true, chapter: short(key), unit, status, refresh: tick.kind, ms: Date.now() - started });
}

export const POST = handle;
export const GET = handle;
