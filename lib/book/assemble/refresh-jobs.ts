import "server-only";
// А2б (флаг jobs_v2): сборка глав — задания очереди вместо самовызовов /api/cron/assemble. Правила очереди пересборки
// (захват, аренда, rerun, предохранитель) — прежние, ./refresh-core.ts; меняется только, КТО запускает следующий шаг:
// не after(fetch) своей функции, а продолжение в очереди jobs (lib/jobs). Логика сборщика (runChapterUnit) не меняется.
//
//   chapters.due   (*/5)  — разделы, которым пора (dueChapters) → chapter.due с ключом-отпечатком: одно и то же
//                           изменение раздела (since + строки главы) ставится один раз за окно (10 мин — глава в работе,
//                           6 ч — собрана). Раньше таймер каждые 5 мин отмечал (chapter_refresh_mark) и собирал раздел,
//                           у которого история новее главы, а хэш источника тот же: сборщик «делать нечего», updated_at
//                           главы не меняется — и так 48 ч (окно ASSEMBLE_WINDOW_MS). Это основной источник отметок (PR А2б).
//   chapter.due           — отметка «timer» (не перевзводит стоящую, чат 1D) и chapter.refresh.
//   chapters.queue (*/5)  — брошенные отметки закрыть, созревшие без захвата — в chapter.refresh (бывший runRefreshQueue).
//   chapter.refresh       — заход очереди: созрела → захват → один шаг сборки → продолжение / пересборка / соседи семьи.
import { randomUUID } from "node:crypto";
import { ai } from "@/lib/ai";
import { getDb } from "@/lib/db";
import { bookRepoFor } from "@/lib/db/book";
import type { EnqueueSpec, JobDef } from "@/lib/jobs/types";
import { dueChapterPlan, runChapterUnit } from "./job";
import { closeStuckRefreshes, closedLine, countClosed, markDirty, maxAgeMs, refreshQueueEmpty, sqlRefreshStore } from "./refresh";
import { keyFrom, keyPayload, markTimer, refreshRunKey, refreshSpec, refreshTick, timerKey, type RefreshKey } from "./refresh-core";

/** Как в /api/cron/assemble: сборка → повтор → оценщик → переводы → обратные переводы → связка → переводы связки → «Наказ» */
export const REFRESH_MAX_CHAIN = 18;
/** Таймер: сколько разделов просмотреть за заход, чтобы найти ещё не поставленные (один лёгкий запрос на раздел) */
const DUE_LOOK = 100;
const short = (k: RefreshKey) => `${k.familyId.slice(0, 8)}/${k.block}`;

export function chapterJobs(): JobDef[] {
  return [
    {
      name: "chapters.due",
      description: "Таймер сборки: разделы, которым пора (готовая история отлежалась, шаг главы завис, связка), — по одному разу на изменение",
      schedule: "*/5 * * * *",
      catchUpMs: 10 * 60_000,
      timeoutMs: 25_000,
      maxAttempts: 1,
      async run(_p, ctx) {
        const db = getDb();
        // П3 № 10: мест — room, и занимает их только раздел, который правда встал в очередь: уже поставленные пропускаем
        const { due, room } = await dueChapterPlan(db, ctx.now());
        let queued = 0;
        for (const k of due.slice(0, DUE_LOOK)) {
          if (queued >= room) break;
          const state = await bookRepoFor(db).chapterState(k); // А3-5: область book
          if ((await ctx.enqueue({ kind: "chapter.due", key: timerKey(k, state, ctx.now()), payload: keyPayload(k) })) === "queued") queued++;
        }
        if (queued) console.log(`[jobs] главы к сборке: ${queued} из ${due.length}`);
        return { note: { due: due.length, queued } };
      },
    },
    {
      name: "chapter.due",
      description: "Отметка таймера в очереди пересборки (не перевзводит стоящую) и заход сборки",
      keepKey: true,
      keepDoneMs: 24 * 3600_000,
      timeoutMs: 10_000,
      maxAttempts: 3,
      async run(p, ctx) {
        const key = keyFrom(p);
        if (!key) return { note: { skipped: "payload" } };
        const { marked } = await markTimer(sqlRefreshStore(getDb()), key, ctx.now());
        return { note: { marked }, then: [refreshSpec(key)] };
      },
    },
    {
      name: "chapters.queue",
      description: "Страховка очереди пересборки: закрыть брошенные отметки (> 6 ч), созревшие без захвата — в сборку",
      schedule: "*/5 * * * *",
      catchUpMs: 10 * 60_000,
      timeoutMs: 15_000,
      maxAttempts: 1,
      async run(_p, ctx) {
        const db = getDb();
        if (await refreshQueueEmpty(db)) return { note: { empty: true } };
        const closed = await closeStuckRefreshes(db, ctx.now());
        const rows = await sqlRefreshStore(db).due(ctx.now(), { limit: 8 });
        return { note: { closed, due: rows.length }, then: rows.map((r) => refreshSpec(r, r.dueAt)) };
      },
    },
    {
      name: "chapter.refresh",
      description: "Заход очереди пересборки главы: созрела → захват → один шаг сборки → продолжение в очереди",
      timeoutMs: 50_000,
      maxAttempts: 3,
      backoff: { baseMs: 30_000, capMs: 5 * 60_000 },
      async run(p, ctx) {
        const key = keyFrom(p);
        if (!key) return { note: { skipped: "payload" } };
        const db = getDb();
        const store = sqlRefreshStore(db);
        const run = typeof p.run === "string" ? p.run : null;
        const depth = Number(p.depth ?? 0) || 0;
        if (!run) {
          const row = await store.get(key);
          if (!row) return { note: { refresh: "нет отметки" } };
          const now = ctx.now();
          if (row.runningUntil !== null && row.runningUntil > now) return { note: { refresh: "уже собирается" } };
          // окно тишины ещё идёт (правка в «Решениях») — вернуть в очередь к due_at, попытку не считаем
          if (row.dueAt > now) return { retryIn: row.dueAt - now + 50 };
        }
        const then: EnqueueSpec[] = [];
        let unit = "—";
        let status = "";
        const tick = await refreshTick(store, key, {
          runId: run,
          newRunId: randomUUID,
          now: ctx.now,
          lastStep: depth >= REFRESH_MAX_CHAIN,
          maxAgeMs: maxAgeMs(),
          step: async () => {
            const res = await runChapterUnit(db, ai, key, { deadline: ctx.deadline });
            unit = res.unit;
            status = res.status;
            // волна 3a: связка следующей главы устарела — отметка и её заход
            if (res.also) {
              await markDirty(db, res.also, "link").catch(() => undefined);
              then.push(refreshSpec(res.also));
            }
            // #1151 (флаг assembler_q1): раздел-получатель переноса — отметка и заход сразу, а не по таймеру (5–10 мин)
            for (const w of res.wake ?? []) {
              await markDirty(db, w, "ready").catch(() => undefined);
              then.push(refreshSpec(w));
            }
            return res;
          },
        });
        console.log(`[jobs] глава ${short(key)} ${unit} → ${status || tick.kind} (${tick.kind})`);
        if (tick.kind === "closed") {
          const at = ctx.now();
          console.log(closedLine({ ...key, firstMarkedAt: at - tick.ageMs }, at, tick.why === "error" ? `шаг падает (${(tick.error ?? "").slice(0, 80)})` : "истории раздела не готовы"));
          await countClosed(db, 1, at);
        }
        if (tick.kind === "next") then.push({ kind: "chapter.refresh", key: refreshRunKey(key), payload: { ...keyPayload(key), run: tick.runId, depth: depth + 1 } });
        if (tick.kind === "rerun") then.push(refreshSpec(key, tick.dueAt));
        // сборка раздела кончилась — разделы семьи, которые ждали места (не больше двух на семью), пора запустить
        if (tick.kind === "done" || tick.kind === "rerun" || tick.kind === "closed") {
          const waiting = await store.due(ctx.now(), { familyId: key.familyId, limit: 4 }).catch(() => []);
          for (const r of waiting) then.push(refreshSpec(r, r.dueAt));
        }
        return { note: { tick: tick.kind, unit }, then };
      },
    },
  ];
}
