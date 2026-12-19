// А2б (флаг jobs_v2): тик очереди — расписание → захват → обработчики → повтор / готово. Без server-only и без Next:
// хранилище и список заданий передаются параметрами (тесты — память и PGlite, сайт — PostgREST, контейнер — Postgres).
//
// Гарантии:
//   • одно задание в один момент выполняет один тик: захват с токеном (lockedBy), завершить / повторить может только он;
//     функцию убили — после аренды (timeoutMs + запас) задание возьмёт следующий тик, попытка засчитана;
//   • минута расписания выполняется один раз: key «cron:<имя>:<минута UTC>» не освобождается (сколько бы источников
//     тика ни пришло — Vercel Cron, pg_cron, cron контейнера);
//   • ошибка → повтор через backoff (30 с → ×2 → не больше часа), после maxAttempts — dead (видно в /status бота);
//   • обработчики идемпотентны: повтор после обрыва не делает работу дважды (захват главы, хэш источника, ключи).
import { describeError } from "@/lib/ai/error-code";
import { latestSlot, parseCron, type CronExpr } from "./cron";
import type { EnqueueRow, EnqueueSpec, Job, JobCtx, JobDef, JobResult, JobStore } from "./types";

/** Запас аренды сверх timeoutMs: функция Vercel может дожить до maxDuration */
export const LEASE_GRACE_MS = 30_000;
export const DEFAULT_CATCHUP_MS = 15 * 60_000;
export const DEFAULT_MAX_ATTEMPTS = 5;
export const DEFAULT_BACKOFF = { baseMs: 30_000, capMs: 60 * 60_000 } as const;
export const DEFAULT_KEEP_DONE_MS = 3 * 24 * 3600_000;
export const KEEP_DEAD_MS = 14 * 24 * 3600_000;
/** Сколько заданий тик ведёт одновременно */
export const TICK_PARALLEL = 4;
/** Ближайшее задание станет готово не позже чем через столько — тик дождётся его (окно тишины главы — 20 с) */
export const TICK_WAIT_MS = 40_000;

const SLOT_PREFIX = "cron:";

/** key задания расписания: одна минута — одно задание. */
export const slotKey = (name: string, slot: number) => `${SLOT_PREFIX}${name}:${new Date(slot).toISOString().slice(0, 16)}`;
export const isSlotKey = (key: string) => key.startsWith(SLOT_PREFIX);

/** Пауза перед повтором после attempt-й неудачи: base · 2^(attempt−1), не больше cap. */
export function backoffMs(attempt: number, b: { baseMs: number; capMs: number } = DEFAULT_BACKOFF): number {
  const n = Math.max(1, Math.floor(attempt));
  return Math.min(b.capMs, b.baseMs * 2 ** Math.min(n - 1, 30));
}

/** Код ошибки для last_error: без текста исключения (там бывают куски рассказов) — как stories.error (А1в). */
export function jobErrorCode(e: unknown): string {
  const d = describeError(e);
  return `${d.code}${d.detail ? `: ${d.detail}` : ""}`.slice(0, 160);
}

let seq = 0;
/** Уникальный key события без идемпотентности (crypto без импорта node — модуль годится и для edge). */
const uniqueKey = (kind: string, now: number) => `${kind}:${now.toString(36)}:${(++seq).toString(36)}:${Math.random().toString(36).slice(2, 10)}`;

export function toRow(spec: EnqueueSpec, now: number, def?: Pick<JobDef, "maxAttempts">): EnqueueRow {
  return {
    kind: spec.kind,
    key: spec.key ?? uniqueKey(spec.kind, now),
    payload: spec.payload ?? {},
    availableAt: Math.max(now, spec.runAt ?? now),
    maxAttempts: spec.maxAttempts ?? def?.maxAttempts ?? DEFAULT_MAX_ATTEMPTS,
  };
}

export class JobRegistry {
  private readonly defs = new Map<string, JobDef>();
  private readonly crons = new Map<string, CronExpr>();

  constructor(defs: readonly JobDef[]) {
    for (const d of defs) {
      if (this.defs.has(d.name)) throw new Error(`jobs: задание ${d.name} заведено дважды`);
      if (d.name.startsWith(SLOT_PREFIX) || d.name.includes("#")) throw new Error(`jobs: имя ${d.name} недопустимо`);
      this.defs.set(d.name, d);
      if (d.schedule) this.crons.set(d.name, parseCron(d.schedule));
    }
  }

  get(name: string): JobDef | undefined {
    return this.defs.get(name);
  }

  all(): JobDef[] {
    return [...this.defs.values()];
  }

  enabled(): JobDef[] {
    return this.all().filter((d) => d.enabled?.() ?? true);
  }

  cron(name: string): CronExpr | undefined {
    return this.crons.get(name);
  }
}

/** Поставить задание. Неизвестный вид — ошибка (опечатка не должна тихо копить строки). */
export async function enqueueWith(store: JobStore, reg: JobRegistry, spec: EnqueueSpec, now: number): Promise<"queued" | "duplicate"> {
  const def = reg.get(spec.kind);
  if (!def) throw new Error(`jobs: нет задания ${spec.kind}`);
  return store.enqueue(toRow(spec, now, def), now);
}

/** Поставить созревшие минуты расписания (каждая — один раз). Возвращает имена поставленных. only — только эти задания. */
export async function scheduleDue(store: JobStore, reg: JobRegistry, now: number, only?: readonly string[]): Promise<string[]> {
  const out: string[] = [];
  for (const d of reg.enabled()) {
    if (only && !only.includes(d.name)) continue;
    const c = reg.cron(d.name);
    if (!c) continue;
    const slot = latestSlot(c, now, d.catchUpMs ?? DEFAULT_CATCHUP_MS);
    if (slot === null) continue;
    const r = await store.enqueue({ kind: d.name, key: slotKey(d.name, slot), payload: { slot: new Date(slot).toISOString() }, availableAt: now, maxAttempts: d.maxAttempts ?? 3 }, now);
    if (r === "queued") out.push(d.name);
  }
  return out;
}

export interface TickOptions {
  store: JobStore;
  registry: JobRegistry;
  origin: string;
  /** Сколько тик может работать (мс) — функция 60 с: 50 с */
  budgetMs: number;
  now?: () => number;
  sleep?: (ms: number) => Promise<void>;
  parallel?: number;
  waitMs?: number;
  /**
   * false — не ставить расписание (подталкивание после события: только разобрать очередь); список имён — ставить только эти
   * задания расписания (П4, #1608: тик превью из kick — сторожа и сверки staging без сводок и писем бота).
   */
  schedule?: boolean | readonly string[];
  log?: (line: string) => void;
  /**
   * А2ж (#1070, решение Данила 11.12): чьё это задание. Задание семьи ДРУГОГО региона в очереди этой выкладки не выполняется
   * здесь (иначе пошло бы в базу выкладки): forward — переложить в очередь региона семьи (тот же kind / key / payload),
   * wait — регион недоступен отсюда: вернуть в очередь через retryInMs без счёта попытки (явно ждёт). null — выполнять.
   */
  route?: (job: Job) => Promise<JobRoute | null>;
}

/** Куда идёт задание семьи другого региона (#1070). */
export type JobRoute =
  | { kind: "forward"; region: string; enqueue: (row: EnqueueRow) => Promise<"queued" | "duplicate"> }
  | { kind: "wait"; region: string; retryInMs: number };

export interface TickReport {
  scheduled: string[];
  ran: number;
  ok: number;
  /** Ошибка, повтор позже */
  retried: number;
  /** «Рано» — вернули в очередь без счёта попытки */
  deferred: number;
  dead: number;
  /** Захват потерян к концу (аренда истекла — взял другой тик) */
  lost: number;
  /** #1070: задания семей другого региона — переложены в очередь региона (forwarded) или ждут (waiting) */
  forwarded: number;
  waiting: number;
  /** По видам: сколько выполнено */
  kinds: Record<string, number>;
  /** Готовые задания остались (бюджет кончился) — тик стоит подтолкнуть ещё раз */
  more: boolean;
  ms: number;
}

const realSleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export async function runTick(o: TickOptions): Promise<TickReport> {
  const now = o.now ?? Date.now;
  const sleep = o.sleep ?? realSleep;
  const parallel = Math.max(1, o.parallel ?? TICK_PARALLEL);
  const waitMs = o.waitMs ?? TICK_WAIT_MS;
  const log = o.log ?? (() => undefined);
  const started = now();
  const end = started + o.budgetMs;
  const reg = o.registry;
  const r: TickReport = { scheduled: [], ran: 0, ok: 0, retried: 0, deferred: 0, dead: 0, lost: 0, forwarded: 0, waiting: 0, kinds: {}, more: false, ms: 0 };

  if (o.schedule !== false) r.scheduled = await scheduleDue(o.store, reg, started, Array.isArray(o.schedule) ? o.schedule : undefined);

  const enabled = reg.enabled();
  const fitting = () => {
    const left = end - now();
    return enabled.filter((d) => d.timeoutMs <= left).map((d) => d.name);
  };
  const ctxEnqueue = (spec: EnqueueSpec) => enqueueWith(o.store, reg, spec, now());

  /** #1070: задание семьи другого региона — в очередь региона или «ждёт»; true — здесь не выполнять. */
  async function routeAway(job: Job, freeKey: boolean): Promise<boolean> {
    let route: JobRoute | null = null;
    try {
      route = await o.route!(job);
    } catch (e) {
      // не смогли понять регион (индекс не ответил) — не выполняем вслепую: подождать, как «рано»
      route = { kind: "wait", region: "?", retryInMs: 60_000 };
      log(`[tick] ${job.kind}: регион семьи не определён (${jobErrorCode(e)}) — ждёт`);
    }
    if (!route) return false;
    if (route.kind === "forward") {
      try {
        await route.enqueue({ kind: job.kind, key: job.key, payload: job.payload, availableAt: now(), maxAttempts: job.maxAttempts });
      } catch (e) {
        route = { kind: "wait", region: route.region, retryInMs: 60_000 };
        log(`[tick] ${job.kind}: очередь региона ${route.region} не приняла (${jobErrorCode(e)}) — ждёт`);
      }
    }
    if (route.kind === "forward") {
      r.forwarded++;
      const ok = await o.store.complete(job, { now: now(), result: { forwarded: route.region }, freeKey }).catch(() => false);
      if (!ok) r.lost++;
      log(`[tick] ${job.kind} → очередь региона ${route.region}`);
      return true;
    }
    r.waiting++;
    const ok = await o.store.retry(job, { now: now(), at: now() + Math.max(0, route.retryInMs), count: false, error: `wait_region:${route.region}` }).catch(() => false);
    if (!ok) r.lost++;
    log(`[tick] ${job.kind} → ждёт регион ${route.region}`);
    return true;
  }

  async function runOne(job: Job): Promise<void> {
    const def = reg.get(job.kind);
    const freeKey = !isSlotKey(job.key) && !def?.keepKey;
    if (!def) {
      r.dead++;
      await o.store.dead(job, { now: now(), error: "unknown_kind", freeKey }).catch(() => undefined);
      return;
    }
    if (job.attempts > job.maxAttempts) {
      // аренда истекала уже maxAttempts раз: функцию каждый раз убивают — дальше не пробуем
      r.dead++;
      await o.store.dead(job, { now: now(), error: "lease_expired", freeKey }).catch(() => undefined);
      log(`[tick] ${job.kind} → dead (аренда истекала ${job.attempts - 1} раз)`);
      return;
    }
    if (o.route && (await routeAway(job, freeKey))) return;
    r.ran++;
    const ctx: JobCtx = { origin: o.origin, deadline: Math.min(end, now() + def.timeoutMs), attempt: job.attempts, now, enqueue: ctxEnqueue };
    let res: JobResult | void;
    try {
      res = await def.run(job.payload, ctx);
    } catch (e) {
      const error = jobErrorCode(e);
      if (job.attempts >= job.maxAttempts) {
        r.dead++;
        const ok = await o.store.dead(job, { now: now(), error, freeKey }).catch(() => false);
        if (!ok) r.lost++;
        log(`[tick] ${job.kind} → dead после ${job.attempts} попыток (${error})`);
      } else {
        r.retried++;
        const at = now() + backoffMs(job.attempts, def.backoff);
        const ok = await o.store.retry(job, { now: now(), at, error, count: true }).catch(() => false);
        if (!ok) r.lost++;
        log(`[tick] ${job.kind} → повтор ${job.attempts + 1}/${job.maxAttempts} через ${Math.round((at - now()) / 1000)} с (${error})`);
      }
      return;
    }
    if (res?.retryIn !== undefined) {
      r.deferred++;
      const ok = await o.store.retry(job, { now: now(), at: now() + Math.max(0, res.retryIn), count: false }).catch(() => false);
      if (!ok) r.lost++;
      return;
    }
    const ok = await o.store.complete(job, { now: now(), result: res?.note, freeKey }).catch(() => false);
    if (!ok) {
      // чужой захват: результат уже не наш — продолжения не ставим (их поставит тот, кто перехватил)
      r.lost++;
      return;
    }
    r.ok++;
    r.kinds[job.kind] = (r.kinds[job.kind] ?? 0) + 1;
    for (const spec of res?.then ?? []) {
      try {
        await ctxEnqueue(spec);
      } catch (e) {
        log(`[tick] ${job.kind}: продолжение ${spec.kind} не встало (${jobErrorCode(e)})`);
      }
    }
  }

  const inflight = new Set<Promise<void>>();
  const start = (job: Job) => {
    const p: Promise<void> = runOne(job)
      .catch((e) => log(`[tick] ${job.kind}: ${jobErrorCode(e)}`))
      .finally(() => inflight.delete(p));
    inflight.add(p);
  };

  for (let guard = 0; guard < 10_000; guard++) {
    const kinds = fitting();
    if (!kinds.length) break;
    const free = parallel - inflight.size;
    let claimed: Job[] = [];
    if (free > 0) {
      claimed = await o.store.claim({ now: now(), kinds, limit: free, leaseMs: (k) => (reg.get(k)?.timeoutMs ?? 60_000) + LEASE_GRACE_MS });
      for (const j of claimed) start(j);
    }
    if (inflight.size) {
      await Promise.race(inflight);
      continue;
    }
    // ничего не идёт и готового нет: ближайшее задание скоро — дождаться (окно тишины главы), иначе конец.
    // После ошибки не ждём: повтор с паузой (backoff) — дело следующего тика, функция не простаивает ради него.
    if (r.retried || r.dead) break;
    const next = await o.store.nextAt(kinds, now());
    if (next === null) break;
    const wait = next - now();
    const shortest = Math.min(...enabled.filter((d) => kinds.includes(d.name)).map((d) => d.timeoutMs));
    if (wait > waitMs || next + shortest > end) break;
    await sleep(Math.max(0, wait) + 50);
  }
  await Promise.all(inflight);

  const all = enabled.map((d) => d.name);
  const next = all.length ? await o.store.nextAt(all, now()).catch(() => null) : null;
  r.more = next !== null && next <= now();
  r.ms = now() - started;
  return r;
}
