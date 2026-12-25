// А6-1 (ADR 0001 §4, решение Данила 3A): переезд семьи между регионами — запрос, откат, статус, план (dry run) и задание
// очереди `family.move`. Чистая часть с портами параметром (тесты на двух PGlite); сборка из окружения — ./server.ts.
// Флаг regions_v1: выключен — переезд не запрашивается и задание не берётся (маршрутизация читала бы eu).
import { can, type Actor } from "@/lib/authz";
import { familyCounts, familyExists } from "@/lib/db/move/rows";
import { centerKeeps, centerLeft } from "./center";
import type { DbOrTx } from "@/lib/db/sql/core";
import { liveKeyProblem } from "./keys";
import type { MoveRow } from "@/lib/db/move/store";
import { MOVE_TABLES } from "@/lib/db/move/tables";
import type { EnqueueSpec, JobDef } from "@/lib/jobs/types";
import { familyManifest } from "./files";
import { advanceMove, beforeSwitch, failMove, pointerMoved, RegionUnavailable, withoutConsent, type MoveDeps, type Next } from "./engine";
import {
  MOVE_COOLDOWN_MS,
  POST_SWITCH_RETRY_MS,
  reasonText,
  REQUEST_CODE_RE,
  short,
  stateText,
  type MoveState,
  type MoveStatus,
  type MoveStep,
} from "./types";

export * from "./types";
export { advanceMove, leg, MoveFail, RegionUnavailable, type MoveDeps, type MoveIndex, type PayerIndexPort, type PayerLink, type RegionSide, type Next } from "./engine";

export const MOVE_JOB = "family.move";
/** Попыток на один запуск шага; последняя неудача до точки фиксации → failed, после — повтор через 6 ч. */
export const MOVE_JOB_ATTEMPTS = 5;

/** Порты запроса: машина + очередь + флаг + реестр регионов. */
export interface StartDeps extends MoveDeps {
  enqueue(spec: EnqueueSpec): Promise<unknown>;
  /** Флаг regions_v1. */
  routing(): boolean;
  /** Регион известен и активен (реестр): null — неизвестен. */
  regionStatus(id: string): "active" | "planned" | null;
}

export type MoveAnswer = { ok: true; status: MoveStatus; created: boolean } | { ok: false; reason: string; message: string };

const refuse = (reason: string): MoveAnswer => ({ ok: false, reason, message: reasonText(reason) });
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/** Спецификация задания цепочки (key — переезд и цепочка: откат не встаёт в очередь за отложенным уничтожением). */
export const moveJobSpec = (moveId: string, chain: "fwd" | "rb", runAt?: number): EnqueueSpec => ({
  kind: MOVE_JOB,
  key: `${MOVE_JOB}:${moveId}:${chain}`,
  payload: { move: moveId, chain },
  maxAttempts: MOVE_JOB_ATTEMPTS,
  ...(runAt !== undefined ? { runAt } : {}),
});

/** Статус для кнопки (А5-1) и экрана семьи. */
export function toStatus(m: MoveRow, now: number): MoveStatus {
  const state = m.state as MoveState;
  const canRollback =
    m.chain === "fwd" && (state === "switched" || state === "old_readonly") && (m.step === "mark_old" || m.step === "wait_purge") && (!m.purgeAfter || now < Date.parse(m.purgeAfter));
  return {
    id: short(m.id),
    state,
    step: m.step as MoveStep,
    from: m.from,
    to: m.to,
    rollback: m.rollback,
    reason: m.reason,
    message: stateText(state, { rollback: m.rollback, reason: m.reason, purgeAfter: m.purgeAfter }),
    canRollback,
    review: state === "failed" && Boolean(m.reason?.startsWith("rollback:")),
    purgeAfter: m.purgeAfter,
    createdAt: m.createdAt,
    updatedAt: m.updatedAt,
    finishedAt: m.finishedAt,
  };
}

/** База региона; регион недоступен — null. */
function dbOf(d: MoveDeps, region: string): DbOrTx | null {
  try {
    return d.region(region).db;
  } catch {
    return null;
  }
}

/** К1 (#1819): книга у центра. Её регион сейчас недоступен — ответит preflight (там же своя причина). */
async function centerHolds(d: MoveDeps, familyId: string, from: string): Promise<boolean> {
  const db = dbOf(d, from);
  return db !== null && centerKeeps(d, db, familyId);
}

/** Где семья сейчас: family_index, строки нет — eu (всё созданное до индекса физически в eu). */
async function currentRegion(d: MoveDeps, familyId: string): Promise<string> {
  return (await d.index.family(familyId))?.region ?? "eu";
}

/** #1819: книгу везёт переезд её центра (./center-move.ts) — «не чаще раза в 30 дней» и «одну не возвращаем» не про него. */
interface WithCenter {
  center?: boolean;
}

/**
 * Запросить переезд семьи в регион toRegion. actor — кто (владелец со свежим кодом, поддержка — через system-задачу
 * workflow; права — can(actor, move)); requestCode — код причины без текста (owner_request, support, …). Активный переезд
 * уже есть — его статус (created: false). Асинхронно: работа — заданиями очереди.
 */
export async function requestFamilyMove(d: StartDeps, familyId: string, toRegion: string, actor: Actor, requestCode: string, o: WithCenter = {}): Promise<MoveAnswer> {
  const F = familyId.toLowerCase();
  if (!d.routing()) return refuse("preflight:flag");
  if (!UUID.test(F)) return refuse("preflight:no_family");
  if (!REQUEST_CODE_RE.test(requestCode)) return refuse("preflight:request_code");
  if (can(actor, { action: "move", family: { id: F } }) !== "ok") return refuse("preflight:actor");
  const st = d.regionStatus(toRegion);
  if (!st) return refuse("preflight:target_unknown");
  if (st !== "active") return refuse("preflight:target_planned");
  const active = await d.moves.active(F);
  if (active) return { ok: true, status: toStatus(active, d.now()), created: false };
  const from = await currentRegion(d, F);
  if (from === toRegion) return refuse("preflight:same_region");
  if (await centerHolds(d, F, from)) return refuse("preflight:center");
  // #1715: регион книги сейчас недоступен — ответит preflight, как и с центром
  const here = dbOf(d, from);
  if (here && (await withoutConsent(d, here, toRegion, [F])).length) return refuse("preflight:consent");
  const last = await d.moves.lastSwitchedAt(F);
  if (!o.center && last && d.now() - Date.parse(last) < MOVE_COOLDOWN_MS) return refuse("preflight:cooldown");
  const row = await d.moves.create({ familyId: F, from, to: toRegion, actorKind: actor.kind, requestCode });
  if (!row) {
    const again = await d.moves.active(F);
    return again ? { ok: true, status: toStatus(again, d.now()), created: false } : refuse("preflight:busy");
  }
  await d.moves.event(row.id, { fromState: null, toState: "planned", step: "preflight", actorKind: actor.kind, code: requestCode });
  await d.enqueue(moveJobSpec(row.id, "fwd"));
  d.log?.(`[move] ${short(row.id)}: семья ${short(F)} ${from} → ${toRegion} запрошен (${actor.kind})`);
  return { ok: true, status: toStatus(row, d.now()), created: true };
}

/**
 * Отменить переезд (откат, ADR 0001 §4.3) — пока старая копия есть и уничтожение не началось: книга возвращается со всем,
 * что записали после переезда (копия обратно → сверка → указатель назад), копия в новом регионе уничтожается.
 */
export async function requestRollback(d: StartDeps, familyId: string, actor: Actor, requestCode: string, o: WithCenter = {}): Promise<MoveAnswer> {
  const F = familyId.toLowerCase();
  if (!d.routing()) return refuse("preflight:flag");
  if (!REQUEST_CODE_RE.test(requestCode)) return refuse("preflight:request_code");
  if (can(actor, { action: "move", family: { id: F } }) !== "ok") return refuse("preflight:actor");
  const m = await d.moves.active(F);
  if (!m || !toStatus(m, d.now()).canRollback) return refuse("rollback:not_possible");
  // #1819: книга уехала вместе с центром — вернуть её одну значит оставить без центра
  const old = o.center ? null : dbOf(d, m.from);
  if (old && (await centerLeft(d, old, F))) return refuse("rollback:center");
  // #1748: откат начинается с уборки прежней копии — если ключ в новом регионе не открывается, она единственная читаемая
  try {
    if (await liveKeyProblem(d.region(m.from).keys, d.region(m.to).keys, F)) return refuse("rollback:key");
  } catch (e) {
    d.log?.(`[move] ${short(m.id)}: откат не начат — ключ не проверен (${e instanceof Error ? e.message.slice(0, 80) : "ошибка"})`);
    return refuse("rollback:no_answer");
  }
  const next = await d.moves.update(
    m,
    { chain: "rb", rollback: true, state: "copying", step: "lock", cursor: {}, lockedAt: null },
    { step: "lock", actorKind: actor.kind, code: `rollback_${requestCode}`.slice(0, 80) },
  );
  if (!next) return refuse("rollback:not_possible"); // уничтожение успело начаться (или второй запрос)
  await d.enqueue(moveJobSpec(m.id, "rb"));
  d.log?.(`[move] ${short(m.id)}: откат запрошен (${actor.kind})`);
  return { ok: true, status: toStatus(next, d.now()), created: true };
}

/** Последний переезд семьи (активный или завершённый) — статус; не было — null. */
export async function familyMoveStatus(d: MoveDeps, familyId: string): Promise<MoveStatus | null> {
  const m = await d.moves.latest(familyId.toLowerCase());
  return m ? toStatus(m, d.now()) : null;
}

/** Dry run: что переедет — только числа (строки по таблицам, файлы), и откажет ли preflight по очевидным причинам. */
export interface MovePlan {
  family: string;
  from: string;
  to: string;
  verdict: "ok" | string;
  rows: Record<string, number>;
  files: number;
  tables: number;
}

export async function planFamilyMove(d: StartDeps, familyId: string, toRegion: string): Promise<MovePlan> {
  const F = familyId.toLowerCase();
  const from = await currentRegion(d, F);
  const base: MovePlan = { family: short(F), from, to: toRegion, verdict: "ok", rows: {}, files: 0, tables: MOVE_TABLES.length };
  if (!d.routing()) return { ...base, verdict: "preflight:flag" };
  const st = d.regionStatus(toRegion);
  if (!st) return { ...base, verdict: "preflight:target_unknown" };
  if (st !== "active") return { ...base, verdict: "preflight:target_planned" };
  if (from === toRegion) return { ...base, verdict: "preflight:same_region" };
  let src;
  try {
    src = d.region(from);
    d.region(toRegion);
  } catch (e) {
    return { ...base, verdict: `preflight:${e instanceof RegionUnavailable ? e.code : "target_unavailable"}` };
  }
  if (!(await familyExists(src.db, F))) return { ...base, verdict: "preflight:no_family" };
  if (await centerKeeps(d, src.db, F)) return { ...base, verdict: "preflight:center" };
  if ((await withoutConsent(d, src.db, toRegion, [F])).length) return { ...base, verdict: "preflight:consent" };
  const active = await d.moves.active(F);
  return {
    ...base,
    verdict: active ? `active:${active.state}` : "ok",
    rows: await familyCounts(src.db, F),
    files: (await familyManifest(src.store, src.db, F)).length,
  };
}

/**
 * Задание очереди: продвинуть переезд до конца бюджета шага, затем продолжение (then) — сразу, к сроку (ожидание
 * конвейера, 14 дней старой копии) или конец цепочки. Ошибка — повтор задания (backoff); последняя попытка до точки
 * фиксации — failed с кодом шага (дальше abort той же цепочкой); после — повтор через 6 ч (старая копия ждёт).
 */
export function moveJobDef(o: { deps: () => MoveDeps; timeoutMs: number; enabled: () => boolean }): JobDef {
  return {
    name: MOVE_JOB,
    description:
      "А6-1 (флаг regions_v1): переезд семьи между регионами — шаги preflight → копия строк и файлов (перешифровка ключом приёмника) → сверка → указатель → 14 дней старая копия только для чтения → уничтожение ключа и данных; откат до уничтожения",
    timeoutMs: o.timeoutMs,
    maxAttempts: MOVE_JOB_ATTEMPTS,
    backoff: { baseMs: 60_000, capMs: 30 * 60_000 },
    enabled: o.enabled,
    async run(p, ctx) {
      const id = typeof p.move === "string" && UUID.test(p.move) ? p.move : null;
      const chain = p.chain === "rb" ? "rb" : p.chain === "fwd" ? "fwd" : null;
      if (!id || !chain) return { note: { skipped: "payload" } };
      const d = o.deps();
      let next: Next;
      try {
        next = await advanceMove(d, id, chain, ctx.deadline - 5_000);
      } catch (e) {
        if (ctx.attempt < MOVE_JOB_ATTEMPTS) throw e;
        const m = await d.moves.get(id);
        if (m && m.chain === chain && beforeSwitch(m) && !(await pointerMoved(d, m))) {
          await failMove(d, m, `error:${m.step}`);
          return { note: { failed: m.step }, then: [moveJobSpec(id, chain)] };
        }
        d.log?.(`[move] ${short(id)}: шаг ${m?.step ?? "?"} не удался ${ctx.attempt} раз — повтор через 6 ч`);
        return { note: { retry: m?.step ?? "?" }, then: [moveJobSpec(id, chain, ctx.now() + POST_SWITCH_RETRY_MS)] };
      }
      const m = await d.moves.get(id);
      const note = { state: m?.state ?? "?", step: m?.step ?? "?" };
      if (next.kind === "stop") return { note };
      return { note, then: [moveJobSpec(id, chain, next.kind === "at" ? next.at : undefined)] };
    },
  };
}
