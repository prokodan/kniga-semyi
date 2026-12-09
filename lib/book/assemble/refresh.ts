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
  REFRESH_CEILING_MS,
  REFRESH_LEASE_MS,
  REFRESH_MAX_PER_FAMILY,
  fastView,
  markTimer,
  refreshMaxAgeMs,
  windowFor,
  type FastView,
  type RefreshKey,
  type RefreshReason,
  type RefreshRow,
  type RefreshStore,
} from "./refresh-core";
import { chapterRefreshEmpty } from "@/lib/db/refresh-queue";

type Raw = {
  family_id: string;
  storyteller_id: string;
  block: LifeBlock;
  first_marked_at: string;
  due_at: string;
  reasons: string[] | null;
  running_until: string | null;
  rerun: boolean;
  run_id: string | null;
};

const ts = (v: string | null) => (v ? Date.parse(v) : null);
const iso = (n: number) => new Date(n).toISOString();

function fromRaw(r: Raw): RefreshRow {
  return {
    familyId: r.family_id,
    storytellerId: r.storyteller_id,
    block: r.block,
    firstMarkedAt: Date.parse(r.first_marked_at),
    dueAt: Date.parse(r.due_at),
    reasons: r.reasons ?? [],
    runningUntil: ts(r.running_until),
    rerun: Boolean(r.rerun),
    runId: r.run_id,
  };
}

const args = (k: RefreshKey) => ({ p_family: k.familyId, p_storyteller: k.storytellerId, p_block: k.block });
const match = (k: RefreshKey) => ({ family_id: k.familyId, storyteller_id: k.storytellerId, block: k.block });
const first = (data: unknown): Raw | null => (Array.isArray(data) ? ((data[0] as Raw | undefined) ?? null) : ((data as Raw | null) ?? null));

/** Таблица chapter_refresh и её функции (миграция 20261205160000). */
export function sqlRefreshStore(db: SupabaseClient): RefreshStore {
  return {
    async mark(key, reason, windowMs, now) {
      const { data, error } = await db.rpc("chapter_refresh_mark", { ...args(key), p_reason: reason, p_window_ms: windowMs, p_ceiling_ms: REFRESH_CEILING_MS, p_now: iso(now) });
      if (error) throw new Error(`chapter_refresh_mark: ${error.message}`);
      return fromRaw(first(data)!);
    },
    async claim(key, runId, now) {
      const { data, error } = await db.rpc("chapter_refresh_claim", { ...args(key), p_run: runId, p_lease_ms: REFRESH_LEASE_MS, p_max_family: REFRESH_MAX_PER_FAMILY, p_now: iso(now) });
      if (error) throw new Error(`chapter_refresh_claim: ${error.message}`);
      return Boolean(first(data));
    },
    async extend(key, runId, now) {
      const { data, error } = await db.from("chapter_refresh").update({ running_until: iso(now + REFRESH_LEASE_MS), updated_at: iso(now) }).match({ ...match(key), run_id: runId }).select("block");
      if (error) throw new Error(`chapter_refresh extend: ${error.message}`);
      return Boolean(data?.length);
    },
    async park(key, runId, dueAt, now) {
      const { error } = await db.from("chapter_refresh").update({ running_until: null, run_id: null, rerun: false, due_at: iso(dueAt), updated_at: iso(now) }).match({ ...match(key), run_id: runId });
      if (error) throw new Error(`chapter_refresh park: ${error.message}`);
    },
    async finish(key, runId, now) {
      const { data, error } = await db.rpc("chapter_refresh_finish", { ...args(key), p_run: runId, p_now: iso(now) });
      if (error) throw new Error(`chapter_refresh_finish: ${error.message}`);
      const r = first(data);
      return r ? fromRaw(r) : null;
    },
    async get(key) {
      const { data, error } = await db.from("chapter_refresh").select("*").match(match(key)).maybeSingle();
      if (error) throw new Error(`chapter_refresh: ${error.message}`);
      return data ? fromRaw(data as Raw) : null;
    },
    async due(now, o = {}) {
      const base = db.from("chapter_refresh").select("*").lte("due_at", iso(now)).or(`running_until.is.null,running_until.lte."${iso(now)}"`);
      const { data, error } = await (o.familyId ? base.eq("family_id", o.familyId) : base).order("due_at", { ascending: true }).limit(o.limit ?? 8);
      if (error) throw new Error(`chapter_refresh due: ${error.message}`);
      return ((data ?? []) as Raw[]).map(fromRaw);
    },
    async sweep(now, maxAgeMs) {
      // limit у delete в PostgREST требует order и настройки сервера — строк единицы, удаляем все подходящие
      const before = iso(now - maxAgeMs);
      // те же условия, что у хранилища в памяти: брошена (никто не трогал), не собирается, без rerun
      const { data, error } = await db
        .from("chapter_refresh")
        .delete()
        .lt("first_marked_at", before)
        .lt("updated_at", before)
        .eq("rerun", false)
        .or(`running_until.is.null,running_until.lte."${iso(now)}"`)
        .select("*");
      if (error) throw new Error(`chapter_refresh sweep: ${error.message}`);
      return ((data ?? []) as Raw[]).map(fromRaw);
    },
  };
}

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
    if (!(await store.get(key))) return;
    await store.mark(key, "ready", 0, Date.now());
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

