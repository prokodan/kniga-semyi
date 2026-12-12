// А2б: очередь jobs на прямом Postgres — захват `select … for update skip locked` одним запросом. Для контейнера kz1
// (воркер — процесс того же образа) и каркаса А3в (пул / Kysely): им достаточно отдать сюда query(text, params) —
// интерфейс совпадает с PGlite и node-postgres. Сейчас на Vercel без прямого подключения работает lib/db/jobs.ts
// (PostgREST, сравнение-и-замена) — правила те же, тесты сверяют обе реализации (lib/jobs/jobs-sql.test.ts).
import type { EnqueueRow, Job, JobStats, JobStore, KindStats } from "./types";

export interface Sql {
  query<T = Record<string, unknown>>(text: string, params?: unknown[]): Promise<{ rows: T[] }>;
}

type Raw = {
  id: string;
  kind: string;
  key: string;
  payload: Record<string, unknown> | string | null;
  status: Job["status"];
  available_at: string | Date;
  attempts: number;
  max_attempts: number;
  locked_by: string | null;
  created_at: string | Date;
};

const ms = (v: string | Date) => (v instanceof Date ? v.getTime() : Date.parse(v));
const iso = (n: number) => new Date(n).toISOString();
const COLS = "id, kind, key, payload, status, available_at, attempts, max_attempts, locked_by, created_at";

export function fromRaw(r: Raw): Job {
  return {
    id: r.id,
    kind: r.kind,
    key: r.key,
    payload: (typeof r.payload === "string" ? JSON.parse(r.payload) : r.payload) ?? {},
    status: r.status,
    availableAt: ms(r.available_at),
    attempts: Number(r.attempts),
    maxAttempts: Number(r.max_attempts),
    lockedBy: r.locked_by,
    createdAt: ms(r.created_at),
  };
}

export function sqlJobStore(db: Sql): JobStore {
  return {
    async enqueue(row: EnqueueRow, now) {
      const { rows } = await db.query<{ id: string }>(
        `insert into public.jobs (kind, key, payload, available_at, max_attempts, created_at, updated_at)
         values ($1, $2, $3::jsonb, $4, $5, $6, $6) on conflict (key) do nothing returning id`,
        [row.kind, row.key, JSON.stringify(row.payload), iso(row.availableAt), row.maxAttempts, iso(now)],
      );
      return rows.length ? "queued" : "duplicate";
    },
    async claim({ now, kinds, limit, leaseMs }) {
      if (!kinds.length || limit <= 0) return [];
      const leases = Object.fromEntries(kinds.map((k) => [k, leaseMs(k)]));
      const { rows } = await db.query<Raw>(
        `with c as (
           select id, available_at as was from public.jobs
           where status in ('queued', 'running') and available_at <= $1 and kind = any($2::text[])
           order by available_at, created_at
           for update skip locked
           limit $3
         )
         update public.jobs j
            set status = 'running', attempts = j.attempts + 1, locked_by = gen_random_uuid(),
                available_at = $1::timestamptz + make_interval(secs => (($4::jsonb ->> j.kind)::numeric / 1000)),
                updated_at = $1
           from c where j.id = c.id
         returning ${COLS.split(", ").map((c) => `j.${c}`).join(", ")}, c.was`,
        [iso(now), kinds, limit, JSON.stringify(leases)],
      );
      // по порядку очереди (время, когда задание стало готово), как в выборке
      return (rows as (Raw & { was: string | Date })[]).sort((a, b) => ms(a.was) - ms(b.was) || ms(a.created_at) - ms(b.created_at)).map(fromRaw);
    },
    async complete(job, { now, result, freeKey }) {
      const { rows } = await db.query(
        `update public.jobs set status = 'done', locked_by = null, result = $3::jsonb, finished_at = $4, updated_at = $4,
                key = case when $5 then key || '#' || id::text else key end
          where id = $1 and status = 'running' and locked_by = $2 returning id`,
        [job.id, job.lockedBy, result ? JSON.stringify(result) : null, iso(now), freeKey],
      );
      return rows.length > 0;
    },
    async retry(job, { now, at, error, count }) {
      const { rows } = await db.query(
        `update public.jobs set status = 'queued', locked_by = null, available_at = $3, updated_at = $4,
                attempts = case when $5 then attempts else greatest(attempts - 1, 0) end,
                last_error = coalesce($6, last_error)
          where id = $1 and status = 'running' and locked_by = $2 returning id`,
        [job.id, job.lockedBy, iso(at), iso(now), count, error ?? null],
      );
      return rows.length > 0;
    },
    async dead(job, { now, error, freeKey }) {
      const { rows } = await db.query(
        `update public.jobs set status = 'dead', locked_by = null, last_error = $3, finished_at = $4, updated_at = $4,
                key = case when $5 then key || '#' || id::text else key end
          where id = $1 and status = 'running' and locked_by = $2 returning id`,
        [job.id, job.lockedBy, error, iso(now), freeKey],
      );
      return rows.length > 0;
    },
    async nextAt(kinds) {
      if (!kinds.length) return null;
      const { rows } = await db.query<{ at: string | Date | null }>(
        `select min(available_at) as at from public.jobs where status = 'queued' and kind = any($1::text[])`,
        [kinds],
      );
      const at = rows[0]?.at;
      return at ? ms(at) : null;
    },
    async kindStats(kind, now): Promise<KindStats> {
      const { rows } = await db.query<{ pending: number | string; oldest: string | Date | null; dead_day: number | string }>(
        `select count(*) filter (where status in ('queued', 'running')) as pending,
                min(created_at) filter (where status in ('queued', 'running')) as oldest,
                count(*) filter (where status = 'dead' and finished_at >= $2) as dead_day
         from public.jobs where kind = $1`,
        [kind, iso(now - 24 * 3600_000)],
      );
      const r = rows[0];
      const oldest = r?.oldest ? ms(r.oldest) : null;
      return { pending: Number(r?.pending ?? 0), oldestPendingMin: oldest === null ? null : Math.max(0, Math.floor((now - oldest) / 60_000)), deadDay: Number(r?.dead_day ?? 0) };
    },
    async stats(now): Promise<JobStats> {
      const day = iso(now - 24 * 3600_000);
      const { rows } = await db.query<Record<string, string | number | Date | null>>(
        `select
           count(*) filter (where status = 'queued' and available_at <= $1) as ready,
           count(*) filter (where status = 'queued' and available_at > $1) as delayed,
           count(*) filter (where status = 'running') as running,
           min(available_at) filter (where status = 'queued' and available_at <= $1) as oldest,
           count(*) filter (where status = 'dead' and finished_at >= $2) as dead_day,
           count(*) filter (where status = 'done' and finished_at >= $2) as done_day,
           max(finished_at) as last_finished
         from public.jobs`,
        [iso(now), day],
      );
      const s = rows[0] ?? {};
      const kinds = await db.query<{ kind: string; n: number | string }>(
        `select kind, count(*) as n from public.jobs where status = 'dead' and finished_at >= $1 group by kind`,
        [day],
      );
      const oldest = s.oldest ? ms(s.oldest as string | Date) : null;
      return {
        ready: Number(s.ready ?? 0),
        delayed: Number(s.delayed ?? 0),
        running: Number(s.running ?? 0),
        oldestReadyMin: oldest === null ? null : Math.floor((now - oldest) / 60_000),
        deadDay: Number(s.dead_day ?? 0),
        doneDay: Number(s.done_day ?? 0),
        lastFinishedAt: s.last_finished ? ms(s.last_finished as string | Date) : null,
        deadKinds: Object.fromEntries(kinds.rows.map((r) => [r.kind, Number(r.n)])),
      };
    },
    async cleanup({ doneBefore, deadBefore, limit }) {
      const special = Object.entries(doneBefore).filter(([k]) => k !== "default");
      const { rows } = await db.query(
        `with c as (
           select id from public.jobs
           where (status = 'done' and finished_at < coalesce(($1::jsonb ->> kind)::timestamptz, $2::timestamptz))
              or (status = 'dead' and finished_at < $3)
           limit $4
         )
         delete from public.jobs j using c where j.id = c.id returning j.id`,
        [JSON.stringify(Object.fromEntries(special.map(([k, v]) => [k, iso(v)]))), iso(doneBefore.default ?? 0), iso(deadBefore), limit],
      );
      return rows.length;
    },
  };
}
