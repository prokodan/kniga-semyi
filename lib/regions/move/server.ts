import "server-only";
// А6-1: переезд семьи — порты из окружения. Глобальная часть (family_moves, family_index, очередь jobs, где живёт задание
// family.move) — стек eu; базы регионов — Kysely области move (`<ПРЕФИКС>DATABASE_URL`), хранилища — objectStoreFor(регион)
// (с шифрованием региона), ключи — keystoreFor(регион) (свой KEK и keystore у региона, ADR 0002 §2.3) или, если KEK региона
// здесь нет, — sealedKeystoreFor: ключ семьи запечатан открытым ключом региона (#1127).
// Воркер переезда видит оба региона: это фон, а не путь запроса (ADR 0001 §3.3 — синхронных вызовов между регионами на пути
// запроса нет). Флаг regions_v1 — рубильник: выключен — переезд не запрашивается и задание не берётся.
import { regionAuthKeys } from "@/lib/auth/config";
import type { Actor } from "@/lib/authz";
import { AKNC } from "@/lib/centers/ids";
import { newRules } from "@/lib/centers/old-cabinet";
import { centersOn } from "@/lib/centers/on";
import { RegionUnavailableError, regionsRouting } from "@/lib/db";
import { keystoreFor, sealedKeystoreFor } from "@/lib/db/keys/server";
import { crossBorderStates, type CrossBorderState } from "@/lib/db/move/consent";
import { moveCandidates, movesStartedSince, type MoveCandidate } from "@/lib/db/move/queue";
import { familyExists } from "@/lib/db/move/rows";
import { getVercelEnv } from "@/lib/env";
import { SqlMoveStore } from "@/lib/db/move/store";
import { moveFamilyIndex, moveLoginIndex, payerHmac, payerIndex, regionIndexStore } from "@/lib/db/region-index";
import { runInRegion } from "@/lib/db/region-scope";
import { tokenConfig } from "@/lib/db/token-service";
import { dataRegion } from "@/lib/hosting";
import { envLabel, sendAccessAlert } from "@/lib/privacy/server";
import { sqlFor } from "@/lib/db/sql";
import { filesEncGuard, withRegionKeys } from "@/lib/db/storage/files-enc";
import { objectStoreFor } from "@/lib/db/storage/server";
import { jobStore } from "@/lib/jobs/client";
import { toRow } from "@/lib/jobs/queue";
import { askRegionKey, askRegionKeyCheck } from "@/lib/regions/peer-server";
import { regionInfo } from "@/lib/regions/registry";
import { rodService } from "@/lib/rod/service";
import { MOVE_ALERT_WINDOWS, moveAlertStats, type MoveAlertStats } from "./alerts";
import { centerKeeps } from "./center";
import { planCenterMove, runCenterMove, startCenterMove, undoCenterMove, type CenterAnswer, type CenterMoveDeps } from "./center-move";
import {
  familyMoveStatus,
  planFamilyMove,
  requestFamilyMove,
  requestRollback,
  RegionUnavailable,
  type MoveAnswer,
  type MovePlan,
  type MoveStatus,
  type RegionSide,
  type StartDeps,
} from "./index";
import { healRods } from "./rod";

const g = globalThis as { __moveDepsForTests?: (() => StartDeps) | null };

/** Только тесты: порты переезда (две PGlite, хранилища в памяти). null — из окружения. */
export function setMoveDepsForTests(f: (() => StartDeps) | null): void {
  g.__moveDepsForTests = f;
}

function regionSide(id: string): RegionSide {
  if (!regionInfo(id)) throw new RegionUnavailable("target_unknown");
  let db;
  try {
    db = sqlFor("move", id);
  } catch (e) {
    if (e instanceof RegionUnavailableError) throw new RegionUnavailable(e.reason === "planned" ? "target_planned" : e.reason === "unknown" ? "target_unknown" : "target_unavailable");
    throw e;
  }
  if (!db) throw new RegionUnavailable("no_sql");
  // #1127: KEK чужого региона в этом окружении не нужен — ключ семьи запечатывается его открытым ключом, открывает его сам регион
  const own = keystoreFor(id);
  const ask = own || id === dataRegion() ? null : askRegionKey(id);
  const sealed = ask ? sealedKeystoreFor(id, ask) : null;
  const k = own ?? sealed;
  const check = sealed ? askRegionKeyCheck(id) : null;
  // #1105: ключ почты аккаунтов региона (свой у региона: <ПРЕФИКС>ACCOUNT_KEY; регион выкладки — ACCOUNT_KEY)
  const info = regionInfo(id)!;
  const auth = regionAuthKeys(id, dataRegion(), info.envPrefix || null);
  const store = objectStoreFor(id);
  if (sealed && !filesEncGuard()) throw new RegionUnavailable("no_media_secret"); // #1749
  return { db, store: sealed ? withRegionKeys(store, id, sealed.keys) : store, keys: k ? { store: k.store, kms: k.kms, keys: k.keys, ...(check ? { check } : {}) } : null, accountKey: auth?.key ?? null };
}

/** #1114 п. 4: индекс плательщиков (глобальная часть) и HMAC группы на TOKEN_PEPPER; чего-то нет — null. */
function payersPort(): StartDeps["payers"] {
  const idx = payerIndex();
  const pepper = tokenConfig().pepper;
  if (!idx || !pepper) return null;
  return { hmac: (id) => payerHmac(pepper, id), put: (rows) => idx.put(rows) };
}

/** Порты переезда из окружения (или тестовые). Глобальной базы (DATABASE_URL eu) нет — null. */
export function moveDeps(): StartDeps | null {
  if (g.__moveDepsForTests) return g.__moveDepsForTests();
  const global = sqlFor("move"); // без региона — глобальная часть (стек eu)
  if (!global) return null;
  const index = regionIndexStore();
  return {
    moves: new SqlMoveStore(global),
    index: { family: (id) => index.family(id), putFamily: (id, r) => index.putFamily(id, r), move: moveFamilyIndex },
    region: regionSide,
    now: Date.now,
    crossBorder: (db, ids) => crossBorderStates(db, ids, getVercelEnv() === "production"),
    log: (line) => console.info(line),
    payers: payersPort(),
    // #1114 п. 6 / #1116: тревога сразу (неудачный откат) — обезличенно, мимо bot_v2, как аудит суперадминки
    alert: async (text) => void (await sendAccessAlert(`${text} · ${envLabel()}`)),
    enqueue: async (spec) => {
      const now = Date.now();
      return jobStore().enqueue(toRow(spec, now), now);
    },
    routing: regionsRouting,
    centers: centersOn,
    rodBack: (familyId, region) => runInRegion(region, async () => void (await rodService()?.resume(familyId))),
    regionStatus: (id) => regionInfo(id)?.status ?? null,
  };
}

const noDeps = (): MoveAnswer => ({ ok: false, reason: "preflight:no_sql", message: "У сайта нет прямого подключения к базе (DATABASE_URL) — переезд невозможен." });

/**
 * Перевезти семью в регион (асинхронно: копия → сверка → указатель → 14 дней старая копия только для чтения → уничтожение
 * ключа и данных). actor — кто просит (права — can(actor, "move")), reason — код причины без текста.
 */
export async function moveFamily(familyId: string, toRegion: string, actor: Actor, reason: string): Promise<MoveAnswer> {
  const d = moveDeps();
  return d ? requestFamilyMove(d, familyId, toRegion, actor, reason) : noDeps();
}

/** Отменить переезд (до уничтожения ключа в старом регионе). */
export async function rollbackFamilyMove(familyId: string, actor: Actor, reason: string): Promise<MoveAnswer> {
  const d = moveDeps();
  return d ? requestRollback(d, familyId, actor, reason) : noDeps();
}

export type CenterStep = "plan" | "start" | "run" | "undo";
const CENTER_STEPS = { plan: planCenterMove, start: startCenterMove, run: runCenterMove, undo: undoCenterMove } as const satisfies Record<CenterStep, unknown>;

/** #1819: переезд центра целиком, один шаг. null — глобальной базы нет. */
export async function moveCenter(step: CenterStep, r: { org: string; from: string; to: string }): Promise<CenterAnswer | null> {
  const base = moveDeps();
  if (!base) return null;
  const d: CenterMoveDeps = {
    ...base,
    moveLogins: moveLoginIndex,
    // АКНЦ на прежнем кабинете строку центра не читает: киоск и кабинет работали бы и во время переезда
    oldCabinet: async (org) => org === AKNC && !(await newRules(true, AKNC)),
  };
  return CENTER_STEPS[step](d, r);
}

/** Статус последнего переезда семьи (кнопка А5-1, экран семьи) или null. */
export async function moveStatus(familyId: string): Promise<MoveStatus | null> {
  const d = moveDeps();
  return d ? familyMoveStatus(d, familyId) : null;
}

/** Dry run — только числа. */
export async function moveFamilyPlan(familyId: string, toRegion: string): Promise<MovePlan | null> {
  const d = moveDeps();
  return d ? planFamilyMove(d, familyId, toRegion) : null;
}

/** #1116: числа для тревог бота по переездам (флаг regions_v1; нет глобальной базы — null). */
export async function moveAlerts(now = Date.now()): Promise<MoveAlertStats | null> {
  if (!regionsRouting()) return null;
  const d = moveDeps();
  if (!d) return null;
  return moveAlertStats(await d.moves.forAlerts(now, MOVE_ALERT_WINDOWS.rollbackFailedMs), now);
}

/** Р5е: доделать прерванные возвраты книг в Род этого региона (звать внутри runInRegion). null — Рода или прямой базы нет. */
export async function healRodsHere(region: string, now = Date.now()): Promise<Awaited<ReturnType<typeof healRods>> | null> {
  const service = rodService();
  const db = service && sqlFor("rod", region);
  if (!service || !db) return null;
  return healRods({
    db,
    region,
    regionOf: async (family) => (await regionIndexStore().family(family))?.region ?? null,
    existsIn: async (at, family) => {
      const there = sqlFor("move", at);
      if (!there) throw new Error("no_sql");
      return familyExists(there, family);
    },
    service,
    now,
  });
}

/** #1717: сколько книг в день перевозим в один регион (docs/KZ1_MOVE.md §3) — чтобы проверить каждую руками. */
export const MOVES_PER_DAY = 3;
const QUEUE_LIMIT = 50;

export interface MoveQueue {
  /** Книги страны, которые ещё лежат не там; heldByCenter — у центра, по одной не ездит (docs/v3/CENTERS.md §3.9). */
  rows: (MoveCandidate & { heldByCenter: boolean; crossBorder: CrossBorderState })[];
  total: number;
  /** Сколько ещё можно начать сегодня (за последние 24 часа). */
  left: number;
}

/** Кому пора переезжать в регион to: семьи его стран, чьи книги остались в этом регионе. Нет базы или региона — null. */
export async function moveQueue(to: string, now = Date.now()): Promise<MoveQueue | null> {
  const d = moveDeps();
  const country = regionInfo(to)?.countries[0];
  if (!d || !country) return null;
  const from = dataRegion();
  const db = d.region(from).db;
  const { rows, total } = await moveCandidates(db, { country, from, limit: QUEUE_LIMIT });
  const [held, consent] = await Promise.all([Promise.all(rows.map((r) => centerKeeps(d, db, r.id))), d.crossBorder(db, rows.map((r) => r.id))]);
  return { rows: rows.map((r, i) => ({ ...r, heldByCenter: held[i]!, crossBorder: consent.get(r.id) ?? "none" })), total, left: Math.max(0, MOVES_PER_DAY - (await movesStartedSince(db, to, new Date(now - 24 * 3_600_000)))) };
}
