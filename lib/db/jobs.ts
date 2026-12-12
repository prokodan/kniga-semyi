// А2б (флаг jobs_v2): очередь jobs через PostgREST — порт JobStore (lib/jobs/types.ts) для сайта на Vercel, где нет
// прямого подключения к Postgres. Без rpc и без pg_cron (правило долга, ADR 0001): захват — сравнение-и-замена
// (update … where id = ? and attempts = <прочитанное> and available_at <= now): Postgres перепроверяет условие под
// замком строки, второй захват того же задания получает 0 строк — двух исполнителей не бывает. На прямом Postgres
// (kz1, А3в) то же делает lib/jobs/sql-store.ts одним запросом с `for update skip locked`.
// Без `import "server-only"`: клиент передаётся параметром; тесты гоняют модуль без Next.
import type { SupabaseClient } from "@supabase/supabase-js";
import { fromRaw } from "@/lib/jobs/sql-store";
import type { EnqueueRow, Job, JobStats, JobStore, KindStats } from "@/lib/jobs/types";

const COLS = "id, kind, key, payload, status, available_at, attempts, max_attempts, locked_by, created_at";
const LIVE = ["queued", "running"];
const iso = (n: number) => new Date(n).toISOString();
/** Сколько кандидатов читаем на один захват (лишние — на случай, что часть перехватят соседи) */
const CANDIDATES = 3;

type Raw = Parameters<typeof fromRaw>[0];

const uuid = () => globalThis.crypto.randomUUID();

function fail(what: string, error: { message: string; code?: string } | null): void {
  if (error) throw new Error(`jobs ${what}: ${error.code ?? ""} ${error.message}`.trim());
}

export function restJobStore(db: SupabaseClient): JobStore {
  /** Переход из running с проверкой токена захвата. */
  async function own(job: Job, patch: Record<string, unknown>, what: string): Promise<boolean> {
    const { data, error } = await db.from("jobs").update(patch).eq("id", job.id).eq("status", "running").eq("locked_by", job.lockedBy ?? "").select("id");
    fail(what, error);
    return Boolean(data?.length);
  }

  return {
    async enqueue(row: EnqueueRow, now) {
      const { data, error } = await db
        .from("jobs")
        .upsert(
          { kind: row.kind, key: row.key, payload: row.payload, available_at: iso(row.availableAt), max_attempts: row.maxAttempts, created_at: iso(now), updated_at: iso(now) },
          { onConflict: "key", ignoreDuplicates: true },
        )
        .select("id");
      fail("enqueue", error);
      return data?.length ? "queued" : "duplicate";
    },
    async claim({ now, kinds, limit, leaseMs }) {
      if (!kinds.length || limit <= 0) return [];
      const { data, error } = await db
        .from("jobs")
        .select(COLS)
        .in("status", LIVE)
        .lte("available_at", iso(now))
        .in("kind", [...kinds])
        .order("available_at", { ascending: true })
        .limit(limit * CANDIDATES);
      fail("candidates", error);
      const rows = ((data ?? []) as Raw[]).map(fromRaw).sort((a, b) => a.availableAt - b.availableAt || a.createdAt - b.createdAt);
      const out: Job[] = [];
      for (const r of rows) {
        if (out.length >= limit) break;
        const token = uuid();
        const { data: took, error: e2 } = await db
          .from("jobs")
          .update({ status: "running", attempts: r.attempts + 1, locked_by: token, available_at: iso(now + leaseMs(r.kind)), updated_at: iso(now) })
          .eq("id", r.id)
          .eq("attempts", r.attempts)
          .in("status", LIVE)
          .lte("available_at", iso(now))
          .select(COLS);
        fail("claim", e2);
        const got = (took ?? []) as Raw[];
        if (got.length) out.push(fromRaw(got[0]!));
      }
      return out;
    },
    async complete(job, { now, result, freeKey }) {
      return own(job, { status: "done", locked_by: null, result: result ?? null, finished_at: iso(now), updated_at: iso(now), ...(freeKey ? { key: `${job.key}#${job.id}` } : {}) }, "complete");
    },
    async retry(job, { now, at, error, count }) {
      return own(
        job,
        { status: "queued", locked_by: null, available_at: iso(at), updated_at: iso(now), ...(count ? {} : { attempts: Math.max(0, job.attempts - 1) }), ...(error ? { last_error: error } : {}) },
        "retry",
      );
    },
    async dead(job, { now, error, freeKey }) {
      return own(job, { status: "dead", locked_by: null, last_error: error, finished_at: iso(now), updated_at: iso(now), ...(freeKey ? { key: `${job.key}#${job.id}` } : {}) }, "dead");
    },
    async nextAt(kinds) {
      if (!kinds.length) return null;
      const { data, error } = await db.from("jobs").select("available_at").eq("status", "queued").in("kind", [...kinds]).order("available_at", { ascending: true }).limit(1);
      fail("next", error);
      const at = ((data ?? []) as { available_at: string }[])[0]?.available_at;
      return at ? Date.parse(at) : null;
    },
    async kindStats(kind, now): Promise<KindStats> {
      const day = iso(now - 24 * 3600_000);
      const [pending, oldest, dead] = await Promise.all([
        db.from("jobs").select("id", { count: "exact", head: true }).eq("kind", kind).in("status", LIVE),
        db.from("jobs").select("created_at").eq("kind", kind).in("status", LIVE).order("created_at", { ascending: true }).limit(1),
        db.from("jobs").select("id", { count: "exact", head: true }).eq("kind", kind).eq("status", "dead").gte("finished_at", day),
      ]);
      fail("kindStats pending", pending.error);
      fail("kindStats oldest", oldest.error);
      fail("kindStats dead", dead.error);
      const o = ((oldest.data ?? []) as { created_at: string }[])[0]?.created_at;
      return { pending: pending.count ?? 0, oldestPendingMin: o ? Math.max(0, Math.floor((now - Date.parse(o)) / 60_000)) : null, deadDay: dead.count ?? 0 };
    },
    async stats(now): Promise<JobStats> {
      const day = iso(now - 24 * 3600_000);
      const count = async (q: PromiseLike<{ count: number | null; error: { message: string; code?: string } | null }>, what: string) => {
        const { count: c, error } = await q;
        fail(what, error);
        return c ?? 0;
      };
      const head = () => db.from("jobs").select("id", { count: "exact", head: true });
      const [ready, delayed, running, doneDay, oldest, last, dead] = await Promise.all([
        count(head().eq("status", "queued").lte("available_at", iso(now)), "stats ready"),
        count(head().eq("status", "queued").gt("available_at", iso(now)), "stats delayed"),
        count(head().eq("status", "running"), "stats running"),
        count(head().eq("status", "done").gte("finished_at", day), "stats done"),
        db.from("jobs").select("available_at").eq("status", "queued").lte("available_at", iso(now)).order("available_at", { ascending: true }).limit(1),
        db.from("jobs").select("finished_at").not("finished_at", "is", null).order("finished_at", { ascending: false }).limit(1),
        db.from("jobs").select("kind").eq("status", "dead").gte("finished_at", day).limit(1000),
      ]);
      fail("stats oldest", oldest.error);
      fail("stats last", last.error);
      fail("stats dead", dead.error);
      const o = ((oldest.data ?? []) as { available_at: string }[])[0]?.available_at;
      const l = ((last.data ?? []) as { finished_at: string }[])[0]?.finished_at;
      const deadKinds: Record<string, number> = {};
      for (const r of (dead.data ?? []) as { kind: string }[]) deadKinds[r.kind] = (deadKinds[r.kind] ?? 0) + 1;
      return {
        ready,
        delayed,
        running,
        oldestReadyMin: o ? Math.floor((now - Date.parse(o)) / 60_000) : null,
        deadDay: (dead.data ?? []).length,
        doneDay,
        lastFinishedAt: l ? Date.parse(l) : null,
        deadKinds,
      };
    },
    async cleanup({ doneBefore, deadBefore, limit }) {
      let removed = 0;
      const special = Object.entries(doneBefore).filter(([k]) => k !== "default");
      const drop = async (q: PromiseLike<{ data: unknown[] | null; error: { message: string; code?: string } | null }>, what: string) => {
        const { data, error } = await q;
        fail(what, error);
        return (data ?? []).length;
      };
      // delete без limit (PostgREST): строки отбираем по id пачкой
      const base = () => db.from("jobs").select("id");
      const ids = async (build: (q: ReturnType<typeof base>) => ReturnType<typeof base>) => {
        const { data, error } = await build(base()).limit(Math.max(0, limit - removed));
        fail("cleanup select", error);
        return ((data ?? []) as { id: string }[]).map((r) => r.id);
      };
      const del = async (list: string[]) => (list.length ? drop(db.from("jobs").delete().in("id", list).select("id"), "cleanup") : 0);
      for (const [kind, before] of special) {
        if (removed >= limit) break;
        removed += await del(await ids((q) => q.eq("status", "done").eq("kind", kind).lt("finished_at", iso(before))));
      }
      if (removed < limit && doneBefore.default !== undefined) {
        const skip = special.map(([k]) => k);
        removed += await del(await ids((q) => (skip.length ? q.eq("status", "done").lt("finished_at", iso(doneBefore.default!)).not("kind", "in", `(${skip.map((k) => `"${k}"`).join(",")})`) : q.eq("status", "done").lt("finished_at", iso(doneBefore.default!)))));
      }
      if (removed < limit) removed += await del(await ids((q) => q.eq("status", "dead").lt("finished_at", iso(deadBefore))));
      return removed;
    },
  };
}

/** Состояние очереди для бота (/status) и пульса. null — таблицы нет (до migrate) или база не ответила. */
export async function jobStats(db: SupabaseClient, now = Date.now()): Promise<JobStats | null> {
  try {
    return await restJobStore(db).stats(now);
  } catch {
    return null;
  }
}
