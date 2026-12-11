import "server-only";
// А6-1: переезд семьи — порты из окружения. Глобальная часть (family_moves, family_index, очередь jobs, где живёт задание
// family.move) — стек eu; базы регионов — Kysely области move (`<ПРЕФИКС>DATABASE_URL`), хранилища — objectStoreFor(регион)
// (с шифрованием региона), ключи — keystoreFor(регион) (свой KEK и keystore у региона, ADR 0002 §2.3).
// Воркер переезда видит оба региона: это фон, а не путь запроса (ADR 0001 §3.3 — синхронных вызовов между регионами на пути
// запроса нет). Флаг regions_v1 — рубильник: выключен — переезд не запрашивается и задание не берётся.
import type { Actor } from "@/lib/authz";
import { RegionUnavailableError, regionsRouting } from "@/lib/db";
import { keystoreFor } from "@/lib/db/keys/server";
import { SqlMoveStore } from "@/lib/db/move/store";
import { moveFamilyIndex, regionIndexStore } from "@/lib/db/region-index";
import { sqlFor } from "@/lib/db/sql";
import { objectStoreFor } from "@/lib/db/storage/server";
import { jobStore } from "@/lib/jobs/client";
import { toRow } from "@/lib/jobs/queue";
import { regionInfo } from "@/lib/regions/registry";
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
  const k = keystoreFor(id);
  return { db, store: objectStoreFor(id), keys: k ? { store: k.store, kms: k.kms, keys: k.keys } : null };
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
    log: (line) => console.info(line),
    enqueue: async (spec) => {
      const now = Date.now();
      return jobStore().enqueue(toRow(spec, now), now);
    },
    routing: regionsRouting,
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
