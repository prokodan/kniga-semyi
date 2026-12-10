// Чат T (флаг chapter_fast): очередь пересборки главы — правила без базы и без Next (тесты, сервер, страница).
//
// Почему: без флага глава собирается после ASSEMBLE_DELAY_MS (10 мин) тишины по готовой истории, а таймер ходит раз
// в 5 мин — 12–20 минут от последнего ответа. С флагом раздел, который закрыт (интервью ушло в другой раздел, стена
// оплаты, конец сессии), отмечается «пересобрать сразу», а правки в «Решениях» и «Вписать руками» — с окном тишины
// REFRESH_WINDOW_MS (несколько правок подряд — одна сборка), но не дольше REFRESH_CEILING_MS от первой отметки.
//
// Хранилище (RefreshStore) — таблица chapter_refresh (миграция 20261205160000, функции chapter_refresh_mark / _claim /
// _finish) или память (тесты). Обе реализации держат одни правила:
//   mark   — due_at = min(now + окно, first_marked_at + потолок); идёт сборка → rerun = true (первая такая отметка
//            начинает новое окно);
//   claim  — due_at <= now и никто не собирает (или аренда истекла) → захват с арендой; побеждает один; у семьи уже
//            REFRESH_MAX_PER_FAMILY других сборок — нет;
//   extend — следующий шаг той же сборки продлевает аренду своим run_id;
//   park   — истории раздела ещё в конвейере: снять захват, проверить снова через REFRESH_PARK_MS (или по готовой истории);
//   finish — без новых отметок строка уходит; были (rerun) — захват снят, строка ждёт свой due_at — ровно одна пересборка.
// Чат 1D — вечные записи: «timer» не перевзводит уже стоящую отметку (markTimer); предохранитель — отметка старше
// REFRESH_MAX_AGE_MS без новой причины закрывается (шаг снова упал / ждёт — refreshTick; никто не трогал — sweep).
import { errorText } from "@/lib/ai/error-code"; // хвост А1в: причина в chapter_refresh — код, не текст исключения
import { LIFE_BLOCKS, type LifeBlock } from "@/lib/types";

/** Ключ app_settings со счётчиком закрытий предохранителя очереди: {"total": N, "last_at": ISO} (пишет refresh.ts, читает бот — #913). */
export const CLOSED_COUNTER_KEY = "chapter_refresh_closed";

/** Окно тишины после правки («Решения», «Вписать руками»): ещё правка в окне — сборка сдвигается. */
export const REFRESH_WINDOW_MS = 20_000;
/** Потолок окна: от первой отметки волны сборка начнётся не позже. */
export const REFRESH_CEILING_MS = 90_000;
/** Аренда захвата: шаг сборки ≤ 60 с, каждый шаг продлевает. Функцию убили — через столько захватит другой. */
export const REFRESH_LEASE_MS = 150_000;
/** Истории раздела ещё готовятся — проверить снова через столько (раньше — по готовой истории). */
export const REFRESH_PARK_MS = 30_000;
/** На семью — не больше стольких разделов в сборке одновременно. */
export const REFRESH_MAX_PER_FAMILY = 2;
/** Чат 1D, предохранитель: отметка старше стольких часов без новой причины закрывается (CHAPTER_REFRESH_MAX_AGE_H). */
export const REFRESH_MAX_AGE_H = 6;
export const REFRESH_MAX_AGE_MS = REFRESH_MAX_AGE_H * 60 * 60_000;

/** Порог предохранителя из окружения (часы, можно дробные); пусто / мусор / ≤ 0 — по умолчанию 6 ч. */
export function refreshMaxAgeMs(raw: string | undefined | null): number {
  const h = Number(String(raw ?? "").trim().replace(",", "."));
  return raw != null && String(raw).trim() !== "" && Number.isFinite(h) && h > 0 ? Math.round(h * 60 * 60_000) : REFRESH_MAX_AGE_MS;
}

/** Отметка висит так долго без сборки — страница перестаёт показывать «Собираем» (подхватит таймер). */
export const REFRESH_STALE_MS = 15 * 60_000;

export interface RefreshKey {
  familyId: string;
  storytellerId: string;
  block: LifeBlock;
}

/** Почему раздел отмечен: закрыт; правка в «Решениях»; «Вписать руками»; история стала готовой; таймер; связка. */
export type RefreshReason = "closed" | "decision" | "edit" | "ready" | "timer" | "link";

export interface RefreshRow {
  familyId: string;
  storytellerId: string;
  block: LifeBlock;
  firstMarkedAt: number;
  dueAt: number;
  reasons: string[];
  runningUntil: number | null;
  rerun: boolean;
  runId: string | null;
}

export interface RefreshStore {
  mark(key: RefreshKey, reason: RefreshReason, windowMs: number, now: number): Promise<RefreshRow>;
  claim(key: RefreshKey, runId: string, now: number): Promise<boolean>;
  extend(key: RefreshKey, runId: string, now: number): Promise<boolean>;
  park(key: RefreshKey, runId: string, dueAt: number, now: number): Promise<void>;
  /** Конец сборки: строка, если нужна пересборка (rerun), иначе null (строка удалена или чужая). */
  finish(key: RefreshKey, runId: string, now: number): Promise<RefreshRow | null>;
  get(key: RefreshKey): Promise<RefreshRow | null>;
  /** Созревшие строки без живой сборки (для таймера и после конца сборки семьи). */
  due(now: number, o?: { familyId?: string; limit?: number }): Promise<RefreshRow[]>;
  /**
   * Чат 1D, предохранитель таймера: удалить брошенные отметки — первая отметка и последнее касание старше maxAgeMs,
   * сборки нет, новых отметок во время сборки не было (rerun). Возвращает удалённые строки.
   */
  sweep(now: number, maxAgeMs: number, limit?: number): Promise<RefreshRow[]>;
}

export const sameKey = (a: RefreshKey, b: RefreshKey) => a.familyId === b.familyId && a.storytellerId === b.storytellerId && a.block === b.block;
export const keyId = (k: RefreshKey) => `${k.familyId}|${k.storytellerId}|${k.block}`;

/** Окно отметки по причине: закрытый раздел, готовая история, таймер и связка — сразу; правки — окно тишины. */
export function windowFor(reason: RefreshReason): number {
  return reason === "decision" || reason === "edit" ? REFRESH_WINDOW_MS : 0;
}

const live = (r: Pick<RefreshRow, "runningUntil">, now: number) => r.runningUntil !== null && r.runningUntil > now;

/** Чат 1D: отметка висит дольше порога с первой отметки — пора закрыть (если за это время не было новой причины). */
export const tooOld = (r: Pick<RefreshRow, "firstMarkedAt">, now: number, maxAgeMs: number) => now - r.firstMarkedAt > maxAgeMs;

/**
 * А2б: отметка без окна (closed / ready / timer / link) на строку, которая уже созрела и не собирается, ничего не меняет:
 * due_at и так ≤ now, захват возьмёт её при первом заходе. Такую отметку можно не писать (chapter_refresh_mark).
 * Окно (decision / edit) — пишем всегда: оно сдвигает due_at. Идёт сборка — пишем: отметка ставит rerun.
 */
export function pendingMark(row: Pick<RefreshRow, "dueAt" | "runningUntil"> | null, windowMs: number, now: number): boolean {
  return row !== null && windowMs === 0 && row.dueAt <= now && !live(row, now);
}

/**
 * А2б: та же причина пришла повторно в пределах окна тишины после последней отметки (due_at сдвигается отметкой) —
 * дубль одного события (два beacon «ушли» подряд), а не новая причина: rerun ради него не ставим.
 */
export function recentlyMarked(row: Pick<RefreshRow, "dueAt">, now: number): boolean {
  return now - row.dueAt < REFRESH_WINDOW_MS;
}

/**
 * Чат 1D: отметка таймера. Строки нет — ставим «timer» (сразу). Строка уже стоит — НЕ трогаем: таймер — не новая
 * причина; раньше каждый заход дописывал «timer», двигал updated_at и due_at, и вечная отметка выглядела живой.
 */
export async function markTimer(store: RefreshStore, key: RefreshKey, now: number): Promise<{ row: RefreshRow; marked: boolean }> {
  const have = await store.get(key);
  if (have) return { row: have, marked: false };
  return { row: await store.mark(key, "timer", windowFor("timer"), now), marked: true };
}

/** Хранилище в памяти — те же правила, что функции миграции 20261205160000 (тесты сверяют обе). */
export function memoryRefreshStore(): RefreshStore & { rows: Map<string, RefreshRow>; touched: Map<string, number> } {
  const rows = new Map<string, RefreshRow>();
  /** updated_at строки (как в таблице): любое изменение строки */
  const touched = new Map<string, number>();
  const copy = (r: RefreshRow): RefreshRow => ({ ...r, reasons: [...r.reasons] });
  return {
    rows,
    touched,
    async mark(key, reason, windowMs, now) {
      const id = keyId(key);
      touched.set(id, now);
      const c = rows.get(id);
      const w = Math.max(0, windowMs);
      if (!c) {
        const r: RefreshRow = { ...key, firstMarkedAt: now, dueAt: now + w, reasons: [reason], runningUntil: null, rerun: false, runId: null };
        rows.set(id, r);
        return copy(r);
      }
      const newWave = live(c, now) && !c.rerun;
      const first = newWave ? now : c.firstMarkedAt;
      c.firstMarkedAt = first;
      c.dueAt = Math.min(now + w, first + REFRESH_CEILING_MS);
      c.rerun = c.rerun || live(c, now);
      c.reasons = [...c.reasons.filter((x) => x !== reason), reason].slice(-10);
      return copy(c);
    },
    async claim(key, runId, now) {
      const others = [...rows.values()].filter((r) => r.familyId === key.familyId && live(r, now) && !sameKey(r, key)).length;
      if (others >= REFRESH_MAX_PER_FAMILY) return false;
      const c = rows.get(keyId(key));
      if (!c || c.dueAt > now || live(c, now)) return false;
      Object.assign(c, { runningUntil: now + REFRESH_LEASE_MS, runId, rerun: false });
      touched.set(keyId(key), now);
      return true;
    },
    async extend(key, runId, now) {
      const c = rows.get(keyId(key));
      if (!c || c.runId !== runId) return false;
      c.runningUntil = now + REFRESH_LEASE_MS;
      touched.set(keyId(key), now);
      return true;
    },
    async park(key, runId, dueAt, now) {
      const c = rows.get(keyId(key));
      if (!c || c.runId !== runId) return;
      Object.assign(c, { runningUntil: null, runId: null, rerun: false, dueAt });
      touched.set(keyId(key), now);
    },
    async finish(key, runId, now) {
      const c = rows.get(keyId(key));
      if (!c || c.runId !== runId) return null;
      if (!c.rerun) {
        rows.delete(keyId(key));
        touched.delete(keyId(key));
        return null;
      }
      Object.assign(c, { runningUntil: null, runId: null, rerun: false });
      touched.set(keyId(key), now);
      return copy(c);
    },
    async get(key) {
      const c = rows.get(keyId(key));
      return c ? copy(c) : null;
    },
    async due(now, o = {}) {
      return [...rows.values()]
        .filter((r) => r.dueAt <= now && !live(r, now) && (!o.familyId || r.familyId === o.familyId))
        .sort((a, b) => a.dueAt - b.dueAt)
        .slice(0, o.limit ?? 8)
        .map(copy);
    },
    async sweep(now, maxAgeMs, limit = 50) {
      const out = [...rows.values()]
        .filter((r) => tooOld(r, now, maxAgeMs) && now - (touched.get(keyId(r)) ?? r.firstMarkedAt) > maxAgeMs && !live(r, now) && !r.rerun)
        .slice(0, limit);
      for (const r of out) {
        rows.delete(keyId(r));
        touched.delete(keyId(r));
      }
      return out.map(copy);
    },
  };
}

/** Итог шага сборки, который нужен очереди (подмножество UnitResult из ./job). */
export interface StepOutcome {
  more: boolean;
  /** Истории раздела ещё в конвейере — собирать рано */
  waiting?: boolean;
}

export type TickResult =
  | { kind: "lost" } // не захватили (ещё рано / уже собирает другой / у семьи две сборки) или аренду перехватили
  | { kind: "next"; runId: string } // есть следующий шаг — той же сборкой (run_id)
  | { kind: "parked"; dueAt: number } // истории ещё готовятся
  | { kind: "done" } // собрано, новых отметок не было — строки нет
  | { kind: "rerun"; dueAt: number } // во время сборки пришли отметки — ровно одна пересборка с dueAt
  // чат 1D, предохранитель: шаг снова не довёл сборку (упал / ждёт истории), а отметке больше maxAgeMs и новых причин
  // во время сборки не было — строка закрыта (без пересборки); error — текст сбоя шага (в лог — только начало)
  | { kind: "closed"; ageMs: number; why: "error" | "waiting"; error?: string };

/**
 * Один заход очереди: захват (или продление своей аренды) → шаг сборки → что дальше. Без своего runId — новый захват;
 * проиграл — шаг не делаем. Шаг упал — захват снимаем «на потом» (park), ошибка летит дальше.
 */
export async function refreshTick(
  store: RefreshStore,
  key: RefreshKey,
  o: {
    runId?: string | null;
    newRunId: () => string;
    now: () => number;
    step: () => Promise<StepOutcome>;
    lastStep?: boolean;
    /** Чат 1D: порог предохранителя (по умолчанию REFRESH_MAX_AGE_MS) */
    maxAgeMs?: number;
  },
): Promise<TickResult> {
  let runId = o.runId ?? null;
  if (runId) {
    if (!(await store.extend(key, runId, o.now()))) return { kind: "lost" };
  } else {
    runId = o.newRunId();
    if (!(await store.claim(key, runId, o.now()))) return { kind: "lost" };
  }
  const maxAgeMs = o.maxAgeMs ?? REFRESH_MAX_AGE_MS;
  /**
   * Чат 1D: шаг не довёл сборку. Отметка старше порога — закрыть тем же finish (новая отметка во время сборки — rerun —
   * строку оставит: это новая причина); иначе — снять захват «на потом», как раньше.
   */
  const giveUp = async (why: "error" | "waiting", error?: string): Promise<TickResult | null> => {
    const row = await store.get(key);
    if (!row || row.runId !== runId || !tooOld(row, o.now(), maxAgeMs)) return null;
    const left = await store.finish(key, runId, o.now());
    if (left) return { kind: "rerun", dueAt: left.dueAt };
    return { kind: "closed", ageMs: o.now() - row.firstMarkedAt, why, ...(error ? { error } : {}) };
  };
  let res: StepOutcome;
  try {
    res = await o.step();
  } catch (e) {
    const closed = await giveUp("error", errorText(e)).catch(() => null);
    if (closed) return closed;
    await store.park(key, runId, o.now() + REFRESH_PARK_MS, o.now()).catch(() => undefined);
    throw e;
  }
  if (res.waiting) {
    const closed = await giveUp("waiting");
    if (closed) return closed;
    const dueAt = o.now() + REFRESH_PARK_MS;
    await store.park(key, runId, dueAt, o.now());
    return { kind: "parked", dueAt };
  }
  if (res.more && !o.lastStep) return { kind: "next", runId };
  const left = await store.finish(key, runId, o.now());
  return left ? { kind: "rerun", dueAt: left.dueAt } : { kind: "done" };
}

// ── Страница раздела: «Собираем главу…» ──

/** Этап для подписи: собираем → проверяем → переводим. */
export type FastStage = "assemble" | "check" | "translate";

export interface FastView {
  /** busy — показываем «Собираем / Обновляем»; idle — ничего (глава или рассказы как решил сборщик) */
  state: "busy" | "idle";
  /** first — глава собирается впервые; update — после правки */
  kind: "first" | "update";
  stage: FastStage;
  /** Меняется, когда меняется глава на странице: опрос сравнивает и обновляет страницу без перезагрузки */
  version: string;
}

export interface FastRows {
  refresh: Pick<RefreshRow, "firstMarkedAt" | "dueAt" | "runningUntil" | "reasons"> | null;
  /** Строки book_chapters раздела (все языки) */
  chapters: readonly { lang: string; status: string; updated_at: string }[];
  /** Язык «главной» строки главы (оригинал) — ru, у рассказа по-казахски — kk */
  base?: string;
  /**
   * Ф1: в книге больше одного языка (есть этап «переводим»). false — книга на одном языке: этапа перевода нет, и готовая
   * после отметки глава — это «готово», даже если заход ещё дописывает хвост (связи, отметка конца). По умолчанию true — как было.
   */
  multi?: boolean;
}

const BUSY = ["assembling", "checking", "translating"];

/** Что показать на странице раздела: чистая функция по строкам очереди и глав. */
export function fastView(rows: FastRows, now: number): FastView {
  const base = rows.base ?? "ru";
  const main = rows.chapters.find((c) => c.lang === base) ?? rows.chapters.find((c) => c.lang === "ru") ?? null;
  const others = rows.chapters.filter((c) => c !== main);
  const r = rows.refresh;
  const fresh = r !== null && (r.runningUntil !== null ? r.runningUntil > now : now - r.firstMarkedAt < REFRESH_STALE_MS);
  const working = BUSY.includes(main?.status ?? "") || others.some((c) => BUSY.includes(c.status));
  const multi = rows.multi ?? true;
  // отметка до начала сборки — этап «собираем», даже если прошлая глава готова
  const queued = fresh && (r!.runningUntil === null || r!.runningUntil <= now) && !working;
  // Ф1: книга на одном языке — глава готова и обновлена после отметки (это результат идущего захода) → готово, не «переводим»
  const doneSingle = !multi && !working && !queued && main?.status === "ready" && (r === null || Date.parse(main.updated_at) >= r.firstMarkedAt);
  const busy = (fresh || working) && !doneSingle;
  const ready = main?.status === "ready";
  const stage: FastStage = !main || main.status === "assembling" ? "assemble" : main.status === "checking" ? "check" : ready ? (multi ? "translate" : "check") : "assemble";
  const kind = (r?.reasons ?? []).some((x) => x === "decision" || x === "edit") ? "update" : "first";
  const version = rows.chapters.map((c) => `${c.lang}:${c.status}:${c.updated_at}`).sort().join("|");
  return { state: busy ? "busy" : "idle", kind, stage: queued ? "assemble" : stage, version };
}

// ── А2б (флаг jobs_v2): задание очереди jobs «заход сборки раздела» — ключи и тело (lib/book/assemble/refresh-jobs.ts) ──

const isBlock = (b: unknown): b is LifeBlock => typeof b === "string" && (LIFE_BLOCKS as readonly string[]).includes(b);

export const keyPayload = (k: RefreshKey) => ({ family: k.familyId, storyteller: k.storytellerId, block: k.block });

export function keyFrom(p: Record<string, unknown>): RefreshKey | null {
  if (typeof p.family !== "string" || typeof p.storyteller !== "string" || !isBlock(p.block)) return null;
  return { familyId: p.family, storytellerId: p.storyteller, block: p.block };
}

/** key захода (пока один в очереди — второй не встаёт) и продолжения захваченной сборки (своё: не теряется рядом с заходом) */
export const refreshJobKey = (k: RefreshKey) => `chapter.refresh:${keyId(k)}`;
export const refreshRunKey = (k: RefreshKey) => `chapter.refresh:${keyId(k)}:run`;
export const REFRESH_JOB_ATTEMPTS = 3;

/** Задание «заход сборки раздела» (вид chapter.refresh); runAt — не раньше (due_at отметки). */
export function refreshSpec(k: RefreshKey, runAt?: number): { kind: "chapter.refresh"; key: string; payload: Record<string, unknown>; runAt?: number; maxAttempts: number } {
  return { kind: "chapter.refresh", key: refreshJobKey(k), payload: keyPayload(k), maxAttempts: REFRESH_JOB_ATTEMPTS, ...(runAt !== undefined ? { runAt } : {}) };
}

/** Окно идемпотентности таймера: глава в работе (шаг завис — повторить), собрана / не начата */
export const TIMER_WINDOW_BUSY_MS = 10 * 60_000;
export const TIMER_WINDOW_SETTLED_MS = 6 * 3600_000;

/** FNV-1a 32 бита, дважды с разной солью — короткий отпечаток без node:crypto (модуль читает и страница). */
function print64(s: string): string {
  const h = (seed: number) => {
    let x = seed >>> 0;
    for (let i = 0; i < s.length; i++) {
      x ^= s.charCodeAt(i);
      x = Math.imul(x, 0x01000193) >>> 0;
    }
    return x.toString(16).padStart(8, "0");
  };
  return h(0x811c9dc5) + h(0x050c5d1f);
}

/**
 * key задания таймера (chapter.due): раздел + отпечаток (с какого изменения раздел «пора» — since из dueChapters — и
 * строки главы: язык, статус, updated_at) + окно времени. Пока ничего не изменилось, второй раз в том же окне задание не
 * встанет (key держится, keepKey); новая история или шаг главы — новый отпечаток, сразу.
 */
export function timerKey(k: RefreshKey & { since?: string }, state: { print: string; busy: boolean }, now: number): string {
  const window = state.busy ? TIMER_WINDOW_BUSY_MS : TIMER_WINDOW_SETTLED_MS;
  return `chapter.due:${keyId(k)}:${print64(`${k.since ?? ""}#${state.print}`)}:${Math.floor(now / window)}`;
}
