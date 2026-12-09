import "server-only";
// Чат T (chapter_fast; чат 2C-7 — у всех, без флага): очередь пересборки главы на сервере — хранилище chapter_refresh, отметки и запуск.
// Правила очереди — ./refresh-core.ts. Кто отмечает:
//   • раздел закрыт — интервью ушло в другой раздел / стена оплаты (blockDone), разговор окончен (finished), семья ушла
//     со страницы записи (leave) — сразу (hookSectionClosed);
//   • история раздела стала готовой, а раздел уже отмечен — сразу (hookStoryReady); раздел ещё открыт — как без флага:
//     таймер, ASSEMBLE_DELAY_MS тишины (dueChapters → /api/cron/kick → отметка «timer»);
//   • «Решения» и «Вписать руками» — с окном тишины REFRESH_WINDOW_MS (hookStoryDirty / markAndFire вместо fireChapter).
// Правки древа и словаря глав не отмечают. Кто запускает: после отметки — fireRefresh через after(); страница раздела при
// опросе статуса; pg_cron /api/cron/kick раз в 5 мин. Все пути — через захват (chapter_refresh_claim): дублей нет.
// Флаг выключен у семьи — ничего из этого не происходит (ни одной записи в chapter_refresh).
// Чат 1D — вечные записи: таймер не перевзводит уже стоящую отметку (markTimer); отметка старше
// CHAPTER_REFRESH_MAX_AGE_H (6 ч) без новой причины закрывается — строка лога + счётчик app_settings
// «chapter_refresh_closed» (для бота).
import { after } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getDbOrNull } from "@/lib/db";
import { env } from "@/lib/env";
import { pseudo } from "@/lib/bot/privacy";
import { LIFE_BLOCKS, type LifeBlock } from "@/lib/types";
import {
  fastView,
  REFRESH_JOB_ATTEMPTS,
  keyPayload,
  markTimer,
  pendingMark,
  recentlyMarked,
  refreshMaxAgeMs,
  refreshRunKey,
  refreshSpec,
  windowFor,
  type FastView,
  type RefreshKey,
  type RefreshReason,
  type RefreshRow,
} from "./refresh-core";
import { sqlRefreshStore } from "@/lib/db/chapter-refresh";
import { chapterRefreshEmpty } from "@/lib/db/refresh-queue";
import { enqueueJob, jobsOn } from "@/lib/jobs/client";

// А2б: хранилище очереди (таблица chapter_refresh и её функции) — порт в lib/db (правило долга: .from / .rpc вне lib/db
// не добавляем; перенос уменьшает счётчики). Экспорт оставлен здесь — для прежних импортов.
export { sqlRefreshStore };

const iso = (n: number) => new Date(n).toISOString();
const match = (k: RefreshKey) => ({ family_id: k.familyId, storyteller_id: k.storytellerId, block: k.block });

/** Чат 1D: порог предохранителя — CHAPTER_REFRESH_MAX_AGE_H (часы), по умолчанию 6. */
export const maxAgeMs = () => refreshMaxAgeMs(process.env.CHAPTER_REFRESH_MAX_AGE_H);

/** Одна строка лога о закрытой отметке: псевдоним семьи (без соли — скрыт), раздел, возраст, почему. Без текстов и id. */
export function closedLine(r: Pick<RefreshRow, "familyId" | "block" | "firstMarkedAt">, now: number, why: string): string {
  const fam = pseudo(r.familyId, process.env.BOT_PSEUDO_SALT) ?? "семья (id скрыт)";
  const hours = Math.round(((now - r.firstMarkedAt) / 3_600_000) * 10) / 10;
  return `[chapter_fast] отметка закрыта предохранителем: ${fam}, раздел ${r.block}, ${hours} ч, ${why}`;
}

/** Ключ app_settings со счётчиком закрытий предохранителя: {"total": N, "last_at": ISO} (для бота). */
export const CLOSED_COUNTER_KEY = "chapter_refresh_closed";

/** Прибавить n к счётчику закрытий. Сбой — только предупреждение: очередь от счётчика не зависит. */
export async function countClosed(db: SupabaseClient, n: number, now = Date.now()): Promise<void> {
  if (n <= 0) return;
  try {
    const { data } = await db.from("app_settings").select("value").eq("key", CLOSED_COUNTER_KEY).maybeSingle();
    const total = Number((data as { value?: { total?: unknown } } | null)?.value?.total ?? 0) || 0;
    const { error } = await db.from("app_settings").upsert({ key: CLOSED_COUNTER_KEY, value: { total: total + n, last_at: iso(now) }, updated_at: iso(now) }, { onConflict: "key" });
    if (error) throw new Error(error.message);
  } catch (e) {
    console.warn(`[chapter_fast] счётчик закрытий: ${(e as Error).message.slice(0, 200)}`);
  }
}

/**
 * А1г № 2: очередь пустая? Один лёгкий запрос (count, без строк). Таймер kick раз в 5 мин раньше всегда делал два запроса
 * к очереди (delete-проверка брошенных + выборка созревших) — при пустой таблице (норма после чата 1D) оба впустую,
 * а delete — ещё и запись. Сбой запроса — «не пусто»: идём по прежнему пути, ничего не пропускаем.
 */
export const refreshQueueEmpty = chapterRefreshEmpty;

/**
 * Заход таймера в очередь пересборки: закрыть брошенные отметки и запустить созревшие. Очередь пустая — один запрос
 * вместо двух-трёх. dryRun — ничего (как раньше). Возвращает числа для отчёта kick.
 */
export async function runRefreshQueue(db: SupabaseClient, origin: string, secret: string, o: { dryRun?: boolean } = {}): Promise<{ closed: number; fired: number; skipped: boolean }> {
  if (o.dryRun) return { closed: 0, fired: 0, skipped: false };
  if (await refreshQueueEmpty(db)) return { closed: 0, fired: 0, skipped: true };
  const closed = await closeStuckRefreshes(db);
  const fired = await fireDueRefreshes(db, origin, secret);
  return { closed, fired, skipped: false };
}

/** Таймер: закрыть брошенные отметки (старше порога, никто не трогал). Возвращает число закрытых. */
export async function closeStuckRefreshes(db: SupabaseClient, now = Date.now()): Promise<number> {
  const closed = await sqlRefreshStore(db).sweep(now, maxAgeMs());
  for (const r of closed) console.log(closedLine(r, now, "брошена"));
  await countClosed(db, closed.length, now);
  return closed.length;
}

export async function markDirty(db: SupabaseClient, key: RefreshKey, reason: RefreshReason, now = Date.now()): Promise<RefreshRow> {
  return sqlRefreshStore(db).mark(key, reason, windowFor(reason), now);
}

/**
 * Запустить заход очереди отдельной функцией (/api/cron/assemble, тело refresh: true). Без runId — она сама дождётся
 * due_at (в пределах своей минуты) и попробует захват; с runId — следующий шаг той же сборки. Ответа не ждём.
 */
export async function fireRefresh(origin: string, secret: string, key: RefreshKey, o: { runId?: string; depth?: number } = {}): Promise<void> {
  // А2б (флаг jobs_v2): заход — задание очереди chapter.refresh (пока одно в очереди — второе не встаёт) и толчок тика
  if (jobsOn()) {
    try {
      const spec = o.runId
        ? { kind: "chapter.refresh", key: refreshRunKey(key), payload: { ...keyPayload(key), run: o.runId, depth: o.depth ?? 0 }, maxAttempts: REFRESH_JOB_ATTEMPTS }
        : refreshSpec(key);
      await enqueueJob(spec, { origin });
      return;
    } catch (e) {
      // таблицы jobs ещё нет (до migrate) или база не ответила — старый путь, его страхует таймер
      console.warn(`[chapter_fast] очередь jobs: ${(e as Error).message.slice(0, 160)}`);
    }
  }
  try {
    await fetch(`${origin}/api/cron/assemble`, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${secret}`, "x-assemble-chain": String(o.depth ?? 0) },
      body: JSON.stringify({ family: key.familyId, storyteller: key.storytellerId, block: key.block, refresh: true, ...(o.runId ? { run: o.runId } : {}) }),
      signal: AbortSignal.timeout(2_500),
    });
  } catch {
    // таймаут ожидания ответа — нормально; не дошло — опрос страницы раздела или таймер
  }
}

/** Выполнить после ответа (вне Next — сразу, без ожидания). Сбой не мешает основному действию. */
function later(what: string, run: () => Promise<void>) {
  const safe = async () => {
    try {
      await run();
    } catch (e) {
      console.warn(`[chapter_fast] ${what}: ${(e as Error).message.slice(0, 200)}`);
    }
  };
  try {
    after(safe);
  } catch {
    void safe();
  }
}

/** Отметить и запустить (после ответа). Для «Решений»: ключ главы уже известен, флаг проверил вызывающий. */
export function markAndFire(origin: string, key: RefreshKey, reason: RefreshReason) {
  later(`отметка ${reason}`, async () => {
    const db = getDbOrNull();
    const secret = env.cronSecret();
    if (!db) return;
    await markDirty(db, key, reason);
    if (secret) await fireRefresh(origin, secret, key);
  });
}

const isBlock = (b: unknown): b is LifeBlock => typeof b === "string" && (LIFE_BLOCKS as readonly string[]).includes(b);

/** Раздел рассказа (у уточнения — раздел основного рассказа). */
async function storyKey(db: SupabaseClient, storyId: string): Promise<RefreshKey | null> {
  const { data } = await db.from("stories").select("family_id, storyteller_id, block, parent_story_id").eq("id", storyId).maybeSingle();
  let s = data as { family_id: string; storyteller_id: string; block: string | null; parent_story_id: string | null } | null;
  if (s?.parent_story_id) {
    const { data: p } = await db.from("stories").select("family_id, storyteller_id, block, parent_story_id").eq("id", s.parent_story_id).maybeSingle();
    s = (p as typeof s) ?? s;
  }
  if (!s || !isBlock(s.block)) return null;
  return { familyId: s.family_id, storytellerId: s.storyteller_id, block: s.block };
}

/** «Вписать руками» и «Проверьте слово»: рассказ поправили — его глава пересоберётся (окно тишины). */
export function hookStoryDirty(origin: string, storyId: string, reason: "edit" | "decision") {
  later(`правка ${reason}`, async () => {
    const db = getDbOrNull();
    const secret = env.cronSecret();
    if (!db) return;
    const key = await storyKey(db, storyId);
    if (!key) return;
    await markDirty(db, key, reason);
    if (secret) await fireRefresh(origin, secret, key);
  });
}

/** История стала готовой: раздел уже отмечен (закрыт или правка) — пора, сразу. Не отмечен — раздел открыт, ждём таймер. */
export function hookStoryReady(origin: string, storyId: string) {
  later("история готова", async () => {
    const db = getDbOrNull();
    const secret = env.cronSecret();
    if (!db) return;
    const key = await storyKey(db, storyId);
    if (!key) return;
    const store = sqlRefreshStore(db);
    const row = await store.get(key);
    if (!row) return;
    // А2б: отметка уже созрела и не собирается — «ready» ничего не меняет (захват и так возьмёт), только толчок
    if (!pendingMark(row, 0, Date.now())) await store.mark(key, "ready", 0, Date.now());
    if (secret) await fireRefresh(origin, secret, key);
  });
}

/**
 * Раздел закрыт: интервью ушло в другой раздел или упёрлось в стену оплаты (blockDone — пройденный раздел), разговор
 * окончен (finished) или семья ушла со страницы записи (leave) — раздел рассказа. Отметка «сразу».
 */
export function hookSectionClosed(origin: string, o: { sessionId?: string; block?: LifeBlock | null; storyId?: string | null }) {
  later("раздел закрыт", async () => {
    const db = getDbOrNull();
    const secret = env.cronSecret();
    if (!db) return;
    let key: RefreshKey | null = null;
    if (o.block && o.sessionId) {
      const { data } = await db.from("sessions").select("family_id, storyteller_id").eq("id", o.sessionId).maybeSingle();
      const s = data as { family_id: string; storyteller_id: string } | null;
      if (s && isBlock(o.block)) {
        key = { familyId: s.family_id, storytellerId: s.storyteller_id, block: o.block };
      }
    } else if (o.storyId) {
      key = await storyKey(db, o.storyId);
    }
    if (!key) return;
    // А2б: страница записи шлёт «ушли» дважды (pagehide и visibilitychange) — вторая отметка той же созревшей строки
    // ничего не меняет; раньше она шла в chapter_refresh_mark (самый дорогой запрос очереди, 26 мс) и, если сборка уже
    // захвачена, ставила лишнюю пересборку (rerun)
    const store = sqlRefreshStore(db);
    const row = await store.get(key);
    if (row && row.reasons.includes("closed") && (pendingMark(row, 0, Date.now()) || recentlyMarked(row, Date.now()))) {
      if (secret) await fireRefresh(origin, secret, key);
      return;
    }
    await markDirty(db, key, "closed");
    if (secret) await fireRefresh(origin, secret, key);
  });
}

/** Таймер и опрос: созревшие строки (без живой сборки) — запустить; захват решит, кто соберёт. */
export async function fireDueRefreshes(db: SupabaseClient, origin: string, secret: string, o: { familyId?: string; limit?: number } = {}): Promise<number> {
  const rows = await sqlRefreshStore(db).due(Date.now(), o);
  await Promise.all(rows.map((r) => fireRefresh(origin, secret, r)));
  return rows.length;
}

/** Состояние сборки раздела для страницы (флаг проверил вызывающий). Сбой — idle: страница как без флага. */
export async function loadFastView(db: SupabaseClient, key: RefreshKey): Promise<FastView> {
  try {
    const [refresh, chapters] = await Promise.all([
      sqlRefreshStore(db).get(key),
      db.from("book_chapters").select("lang, status, updated_at, scores").match(match(key)),
    ]);
    const rows = (chapters.data ?? []) as { lang: string; status: string; updated_at: string; scores?: { origin?: string } | null }[];
    const base = rows.find((r) => r.scores?.origin)?.scores?.origin ?? "ru";
    return fastView({ refresh, chapters: rows, base }, Date.now());
  } catch {
    return { state: "idle", kind: "first", stage: "assemble", version: "" };
  }
}

/**
 * Разделы, которым пора (dueChapters): отметка «timer» в очереди и заход через захват (сборка уже идёт — отметка станет
 * одной пересборкой, а не второй сборкой рядом).
 */
export async function fireDue(db: SupabaseClient, origin: string, secret: string, due: RefreshKey[]): Promise<void> {
  await Promise.all(
    due.map(async (k) => {
      try {
        // чат 1D: строка уже стоит — не перевзводим (таймер — не новая причина); заход всё равно будим: захват решит
        await markTimer(sqlRefreshStore(db), k, Date.now());
      } catch (e) {
        console.warn(`[assemble] ${k.familyId.slice(0, 8)}/${k.block}: отметка — ${(e as Error).message.slice(0, 200)}`);
        return;
      }
      return fireRefresh(origin, secret, k);
    }),
  );
}

