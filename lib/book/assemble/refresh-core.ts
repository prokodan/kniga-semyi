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
import type { LifeBlock } from "@/lib/types";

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
}

export const sameKey = (a: RefreshKey, b: RefreshKey) => a.familyId === b.familyId && a.storytellerId === b.storytellerId && a.block === b.block;
export const keyId = (k: RefreshKey) => `${k.familyId}|${k.storytellerId}|${k.block}`;

/** Окно отметки по причине: закрытый раздел, готовая история, таймер и связка — сразу; правки — окно тишины. */
export function windowFor(reason: RefreshReason): number {
  return reason === "decision" || reason === "edit" ? REFRESH_WINDOW_MS : 0;
}

const live = (r: Pick<RefreshRow, "runningUntil">, now: number) => r.runningUntil !== null && r.runningUntil > now;

/** Хранилище в памяти — те же правила, что функции миграции 20261205160000 (тесты сверяют обе). */
export function memoryRefreshStore(): RefreshStore & { rows: Map<string, RefreshRow> } {
  const rows = new Map<string, RefreshRow>();
  const copy = (r: RefreshRow): RefreshRow => ({ ...r, reasons: [...r.reasons] });
  return {
    rows,
    async mark(key, reason, windowMs, now) {
      const id = keyId(key);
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
      return true;
    },
    async extend(key, runId, now) {
      const c = rows.get(keyId(key));
      if (!c || c.runId !== runId) return false;
      c.runningUntil = now + REFRESH_LEASE_MS;
      return true;
    },
    async park(key, runId, dueAt) {
      const c = rows.get(keyId(key));
      if (!c || c.runId !== runId) return;
      Object.assign(c, { runningUntil: null, runId: null, rerun: false, dueAt });
    },
    async finish(key, runId) {
      const c = rows.get(keyId(key));
      if (!c || c.runId !== runId) return null;
      if (!c.rerun) {
        rows.delete(keyId(key));
        return null;
      }
      Object.assign(c, { runningUntil: null, runId: null, rerun: false });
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
  | { kind: "rerun"; dueAt: number }; // во время сборки пришли отметки — ровно одна пересборка с dueAt

/**
 * Один заход очереди: захват (или продление своей аренды) → шаг сборки → что дальше. Без своего runId — новый захват;
 * проиграл — шаг не делаем. Шаг упал — захват снимаем «на потом» (park), ошибка летит дальше.
 */
export async function refreshTick(
  store: RefreshStore,
  key: RefreshKey,
  o: { runId?: string | null; newRunId: () => string; now: () => number; step: () => Promise<StepOutcome>; lastStep?: boolean },
): Promise<TickResult> {
  let runId = o.runId ?? null;
  if (runId) {
    if (!(await store.extend(key, runId, o.now()))) return { kind: "lost" };
  } else {
    runId = o.newRunId();
    if (!(await store.claim(key, runId, o.now()))) return { kind: "lost" };
  }
  let res: StepOutcome;
  try {
    res = await o.step();
  } catch (e) {
    await store.park(key, runId, o.now() + REFRESH_PARK_MS, o.now()).catch(() => undefined);
    throw e;
  }
  if (res.waiting) {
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
  const busy = fresh || working;
  const stage: FastStage = !main || main.status === "assembling" ? "assemble" : main.status === "checking" ? "check" : main.status === "ready" ? "translate" : "assemble";
  // отметка до начала сборки — этап «собираем», даже если прошлая глава готова
  const queued = fresh && (r!.runningUntil === null || r!.runningUntil <= now) && !working;
  const kind = (r?.reasons ?? []).some((x) => x === "decision" || x === "edit") ? "update" : "first";
  const version = rows.chapters.map((c) => `${c.lang}:${c.status}:${c.updated_at}`).sort().join("|");
  return { state: busy ? "busy" : "idle", kind, stage: queued ? "assemble" : stage, version };
}
