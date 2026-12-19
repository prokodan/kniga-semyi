import { fireAlerts } from "@/lib/bot/fire";
import { env, isSupabaseConfigured } from "@/lib/env";
import { jobsOn, LEGACY_SILENT } from "@/lib/jobs/client";
import { dueChapters } from "@/lib/book/assemble/job";
import { getDb } from "@/lib/db";
import { purgeExpiredCache } from "@/lib/ai/cache-clean";
import { runKick } from "@/lib/pipeline/kick";
import { fireDue, runRefreshQueue } from "@/lib/book/assemble/refresh";
import { flag } from "@/lib/flags";
import { cronAuthorized } from "@/lib/pipeline/kick-rule";
import { fireTale, writingTales2 } from "@/lib/tale/fire";
import { jsonResponse } from "@/lib/http/json";
import { appEnv } from "@/lib/hosting";
import { PREVIEW_SCHEDULE, tickOnce } from "@/lib/jobs/tick-run";
import { reportServerError } from "@/lib/observability/server";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

// #171: POST /api/cron/kick — подстраховка конвейера глав (как workflow kick-stuck). Вызывает Supabase pg_cron
// раз в 5 мин через pg_net (миграция 20261125200000_cron_kick.sql), секрет — «Authorization: Bearer CRON_SECRET».
// ?dry=1 — только показать, что сделали бы. Ответ — счётчики и строки с началами id, без токенов и текстов.
// А2б: при флаге jobs_v2 фон ведёт очередь (/api/cron/tick, lib/jobs) — эта ручка pg_cron молчит (200 и ничего), чтобы
// задание не выполнилось дважды. ?dry=1 (только чтение) работает. Задание pg_cron удаляет Данил после проверки (PR А2б).
async function handle(req: Request) {
  const secret = env.cronSecret();
  if (!secret) return json({ error: "not_configured", message: "CRON_SECRET не задан" }, 503);
  if (!cronAuthorized(req.headers.get("authorization"), secret)) return json({ error: "forbidden" }, 401);
  const legacySilent = jobsOn() && new URL(req.url).searchParams.get("dry") !== "1";
  // #1577: на превью (staging) Vercel Cron не ходит, а самоподталкивание тика может не дойти — pg_cron kick-stuck (раз в
  // 5 мин) на превью сам делает тик очереди. П4 (#1608): и ставит часть расписания — сторожа и уборку (PREVIEW_SCHEDULE:
  // audiobook.sweep, payments.reconcile…), без сводок и тревог бота (они дублировались бы с продом) и без писем.
  // В проде — как раньше: молчит, работу ведёт /api/cron/tick.
  if (legacySilent && appEnv() !== "preview") return json(LEGACY_SILENT);
  if (!isSupabaseConfigured()) return json({ error: "not_configured", message: "Supabase не настроен" }, 503);
  if (legacySilent) {
    try {
      const { ok: done, ...rest } = await tickOnce({ origin: new URL(req.url).origin, depth: 0, schedule: PREVIEW_SCHEDULE, source: "kick→tick" });
      return json({ ok: true, via: "tick", done, ...rest });
    } catch (e) {
      console.error("[kick→tick]", (e as Error).message.slice(0, 200));
      reportServerError(e, "cron-kick-tick", { route: "/api/cron/kick" });
      return json({ error: "internal" }, 500);
    }
  }
  const started = Date.now();
  try {
    const dryRun = new URL(req.url).searchParams.get("dry") === "1";
    const report = await runKick(new URL(req.url).origin, { dryRun });
    if (report.found) console.log(`[kick] ${report.lines.join(" | ")}`);
    // #447 (флаг book_assembler): тем же таймером — главы сборщика, которым пора сделать шаг (готовая история отлежалась,
    // шаг завис). Каждая глава — своей функцией /api/cron/assemble, ответа не ждём. Флаг выключен у всех семей (прод) —
    // один лёгкий запрос и ничего больше; любой сбой здесь конвейер историй не трогает.
    let chapters: string[] = [];
    try {
      const due = await dueChapters(getDb());
      chapters = due.map((k) => `${k.familyId.slice(0, 8)}/${k.block}`);
      if (!dryRun) {
        const origin = new URL(req.url).origin;
        await fireDue(getDb(), origin, secret, due);
      }
      if (due.length) console.log(`[kick] главы к сборке: ${chapters.join(", ")}`);
    } catch (e) {
      console.warn("[kick] главы:", (e as Error).message.slice(0, 200));
    }
    // Чат T (флаг chapter_fast): страховка очереди пересборки — созревшие отметки, которые никто не захватил (функцию
    // убили, страница закрыта). Захват решит, кто соберёт; без флага строк нет — один лёгкий запрос.
    let refresh = 0;
    let refreshClosed = 0;
    try {
      // чат 1D, предохранитель: брошенные отметки старше CHAPTER_REFRESH_MAX_AGE_H (никто не трогал) — закрыть.
      // А1г № 2: очередь пустая (обычно) — один запрос count вместо delete + выборки
      const queue = await runRefreshQueue(getDb(), new URL(req.url).origin, secret, { dryRun });
      refreshClosed = queue.closed;
      refresh = queue.fired;
      if (refresh) console.log(`[kick] очередь глав: ${refresh}`);
    } catch (e) {
      console.warn("[kick] очередь глав:", (e as Error).message.slice(0, 200));
    }
    // #651 (флаг tales_v2): тем же таймером — «Сказки 2.0», которые остановились между шагами задания (семья закрыла
    // вкладку). Здесь только счётчик «сказок пишется»; есть такие — /api/cron/tale своей функцией сам найдёт, каким пора,
    // и допишет. Флаг выключен у всех семей (прод) — один лёгкий запрос и ничего больше; сбой конвейер историй не трогает.
    let tales = 0;
    try {
      tales = await writingTales2(getDb());
      if (tales && !dryRun) await fireTale(new URL(req.url).origin, secret);
      if (tales) console.log(`[kick] сказок пишется: ${tales}`);
    } catch (e) {
      console.warn("[kick] сказки:", (e as Error).message.slice(0, 200));
    }
    // А1в: тем же таймером — истёкшие записи кэша ИИ (тексты семей живут CACHE_TTL_DAYS) и их файлы, порциями; раз в час
    // (минуты 0–4 при тике раз в 5 мин — один заход), чтобы не добавлять запросов каждому тику. Сбой конвейер не трогает.
    let cachePurged = 0;
    try {
      if (!dryRun && new Date().getUTCMinutes() < 5) {
        const purge = await purgeExpiredCache(getDb());
        cachePurged = purge.rows;
        if (purge.rows || purge.error) console.log(`[kick] кэш ИИ: убрано строк ${purge.rows}, файлов ${purge.files}${purge.error ? `, ошибка ${purge.error}` : ""}`);
      }
    } catch (e) {
      console.warn("[kick] кэш ИИ:", (e as Error).message.slice(0, 200));
    }
    // P1a (флаг bot_v2): тем же таймером — заход тревог бота своей функцией; ответа не ждём, kick от него не зависит.
    if (!dryRun && flag("bot_v2")) await fireAlerts(new URL(req.url).origin, secret);
    return json({ ok: true, dry_run: dryRun, ...report, chapters, ...(refresh ? { refresh } : {}), ...(refreshClosed ? { refresh_closed: refreshClosed } : {}), ...(cachePurged ? { cache_purged: cachePurged } : {}), tales, ms: Date.now() - started });
  } catch (e) {
    console.error("[kick]", (e as Error).message);
    reportServerError(e, "cron-kick", { route: "/api/cron/kick" });
    return json({ error: "internal", message: (e as Error).message.slice(0, 200) }, 500);
  }
}

function json(data: unknown, status = 200) {
  return jsonResponse(data, { status, headers: { "cache-control": "no-store" } });
}

export const POST = handle;
export const GET = handle;
