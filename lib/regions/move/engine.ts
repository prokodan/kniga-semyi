// А6-1 (ADR 0001 §4, решение Данила 3A): машина переезда семьи — шаги на очереди jobs. Каждый шаг ограничен бюджетом
// тика (deadline), перезапускаем (повтор после сбоя доделывает, не портит) и пишет прогресс сравнением-и-заменой по
// version. Порты — параметром (MoveDeps): базы регионов (Kysely области move), хранилища (ObjectStore с шифрованием
// региона), keystore и KEK регионов, глобальный индекс. Без server-only: тесты гоняют машину на двух PGlite.
//
// Плечо (leg): переезд — источник from → приёмник to; откат — to → from. Одни и те же шаги в обе стороны.
// Точка фиксации — switch (moveFamilyIndex: сравнение-и-замена по epoch). До неё любой сбой → failed (запись источника
// открыта, приёмник очищен); после — только повторы (старая копия, уничтожение).
// Приватность №1: в журнал, курсор, отчёт и лог — коды, числа и короткий id; ни имён, ни путей наружу, ни содержимого.
import type { FamilyIndexRow, IndexMove } from "@/lib/db/region-index/store";
import {
  accountHmacs,
  accountIds,
  bumpOrderNumbers,
  countRows,
  deleteFamilyRows,
  deleteRows,
  familyBusy,
  familyExists,
  insertRows,
  linkedFamilies,
  markMoved,
  openAsPrimary,
  readRows,
  setWriteLock,
  soleAccounts,
  tableDigest,
  tokenHashes,
} from "@/lib/db/move/rows";
import type { MovePatch, MoveRow, SqlMoveStore } from "@/lib/db/move/store";
import { MOVE_TABLES, ROW_BATCH, SINGLE_MAX_ROWS } from "@/lib/db/move/tables";
import type { DbOrTx } from "@/lib/db/sql/core";
import type { ObjectStore } from "@/lib/db/storage/types";
import { copyFile, familyManifest, fileKey, fileSha, folderCount, removeFiles } from "./files";
import { destroyKey, KeyConflictError, transferFamilyKey, type RegionKeys } from "./keys";
import { DRAIN_MAX_MS, GRACE_MS, MOVE_MAX_MS, short, VERIFY_ATTEMPTS, type MoveCursor, type MoveReport, type MoveState, type MoveStep } from "./types";

/** Регион глазами переезда: база (Kysely), хранилище файлов (с шифрованием региона), ключи (null — не настроены). */
export interface RegionSide {
  db: DbOrTx;
  store: ObjectStore;
  keys: RegionKeys | null;
}

/** Глобальный индекс: чтение и запись строки семьи + точка фиксации (moveFamilyIndex — со сбросом кэша процесса). */
export interface MoveIndex {
  family(familyId: string): Promise<FamilyIndexRow | null>;
  putFamily(familyId: string, region: string): Promise<void>;
  move(m: IndexMove): Promise<boolean>;
}

export interface MoveDeps {
  moves: SqlMoveStore;
  index: MoveIndex;
  /** Порты региона; регион недоступен (planned, не настроен, нет DATABASE_URL) — исключение RegionUnavailable. */
  region(id: string): RegionSide;
  now(): number;
  log?(line: string): void;
  /** Только тесты: вызывается перед каждым шагом (бросить — «сбой на шаге»). */
  beforeStep?(step: MoveStep, move: MoveRow): void | Promise<void>;
}

/** Отказ / сбой с кодом причины: переезд до точки фиксации → failed. */
export class MoveFail extends Error {
  constructor(readonly code: string) {
    super(`move: ${code}`);
    this.name = "MoveFail";
  }
}

/** Регион недоступен (для preflight: target_unavailable / target_planned / no_sql). */
export class RegionUnavailable extends Error {
  constructor(readonly code: "target_planned" | "target_unavailable" | "no_sql" | "target_unknown") {
    super(`move: регион ${code}`);
    this.name = "RegionUnavailable";
  }
}

/** Что дальше: сразу продолжить, не раньше at (мс), или цепочка кончилась. */
export type Next = { kind: "now" } | { kind: "at"; at: number } | { kind: "stop" };

const SYSTEM = "system";
const BEFORE_SWITCH: readonly MoveStep[] = ["preflight", "lock", "drain", "clean_target", "keys", "rows", "files", "verify_rows", "verify_files", "switch"];

/** До точки фиксации (сбой → failed) или после (сбой → повтор). */
export const beforeSwitch = (m: Pick<MoveRow, "state" | "step">): boolean =>
  (m.state === "planned" || m.state === "copying" || m.state === "verifying") && BEFORE_SWITCH.includes(m.step as MoveStep);

/** Плечо: откуда и куда копируем сейчас. */
export function leg(m: Pick<MoveRow, "from" | "to" | "rollback">): { src: string; dst: string } {
  return m.rollback ? { src: m.to, dst: m.from } : { src: m.from, dst: m.to };
}

const cursorOf = (m: MoveRow): MoveCursor => m.cursor as MoveCursor;
const reportOf = (m: MoveRow): MoveReport => m.report as MoveReport;
const pgCode = (e: unknown): string | undefined => (e as { code?: string })?.code ?? ((e as { cause?: { code?: string } })?.cause?.code);

/** Сохранить прогресс; чужой успел раньше — null (цепочка этого воркера останавливается). */
async function save(d: MoveDeps, m: MoveRow, patch: MovePatch, code: string | null = null): Promise<MoveRow | null> {
  const next = await d.moves.update(m, patch, { step: patch.step ?? null, actorKind: SYSTEM, code });
  if (!next) d.log?.(`[move] ${short(m.id)}: прогресс уже записал другой воркер — стоп`);
  return next;
}

/** Перевести в failed (до точки фиксации). Отказ preflight до любой записи — сразу done, иначе — уборка (abort). */
export async function failMove(d: MoveDeps, m: MoveRow, code: string): Promise<MoveRow | null> {
  const nothingWritten = m.step === "preflight";
  d.log?.(`[move] ${short(m.id)}: ${m.state}/${m.step} → failed (${code})`);
  return save(d, m, { state: "failed", step: nothingWritten ? "done" : "abort", reason: code, ...(nothingWritten ? { finishedAt: new Date(d.now()) } : {}) }, code);
}

function sides(d: MoveDeps, m: MoveRow): { src: RegionSide; dst: RegionSide; srcId: string; dstId: string } {
  const l = leg(m);
  return { src: d.region(l.src), dst: d.region(l.dst), srcId: l.src, dstId: l.dst };
}

// ---------------------------------------------------------------- шаги

type StepResult = { row: MoveRow | null; next?: Next };

async function preflight(d: MoveDeps, m: MoveRow): Promise<StepResult> {
  let s: ReturnType<typeof sides>;
  try {
    s = sides(d, m);
  } catch (e) {
    throw new MoveFail(`preflight:${e instanceof RegionUnavailable ? e.code : "target_unavailable"}`);
  }
  const F = m.familyId;
  if (!(await familyExists(s.src.db, F))) throw new MoveFail("preflight:no_family");
  for (const other of await linkedFamilies(s.src.db, F)) {
    if (!(await familyExists(s.dst.db, other))) throw new MoveFail("preflight:linked_family");
  }
  if (s.src.keys && (await s.src.keys.store.current(F)) && !s.dst.keys) throw new MoveFail("preflight:target_keys");
  for (const t of MOVE_TABLES) {
    if ((t.single || t.dropId) && (await countRows(s.src.db, t, F)) > SINGLE_MAX_ROWS) throw new MoveFail("preflight:too_big");
  }
  const at = new Date(d.now());
  await setWriteLock(s.src.db, F, at);
  return { row: await save(d, m, { state: "copying", step: "drain", lockedAt: at, cursor: { drainSince: d.now() } }) };
}

/** Откат: закрыть запись в регионе, где книга сейчас (приёмник переезда). */
async function lock(d: MoveDeps, m: MoveRow): Promise<StepResult> {
  const { src } = sides(d, m);
  const at = new Date(d.now());
  await setWriteLock(src.db, m.familyId, at);
  return { row: await save(d, m, { step: "drain", lockedAt: at, cursor: { drainSince: d.now() } }) };
}

/** Дождаться конвейера и фоновых заданий семьи (≤ 15 мин) — дальше её никто не пишет. */
async function drain(d: MoveDeps, m: MoveRow): Promise<StepResult> {
  const { src } = sides(d, m);
  const busy = await familyBusy(src.db, m.familyId);
  if (busy.stories || busy.jobs) {
    const since = cursorOf(m).drainSince ?? d.now();
    if (d.now() - since > DRAIN_MAX_MS) throw new MoveFail("busy");
    return { row: m, next: { kind: "at", at: d.now() + 30_000 } };
  }
  return { row: await save(d, m, { step: "clean_target", cursor: { verifyFails: cursorOf(m).verifyFails ?? 0 } }) };
}

/** Убрать в приёмнике всё семьи (остатки прошлой попытки): файлы, строки, ключ. Повтор безопасен. */
async function cleanSide(side: RegionSide, familyId: string): Promise<{ rows: number; files: number; accounts: number; keys: number }> {
  const files = await removeFiles(side.store, await familyManifest(side.store, side.db, familyId));
  const r = await deleteFamilyRows(side.db, familyId);
  const keys = await destroyKey(side.keys, familyId);
  return { rows: r.rows, files, accounts: r.accounts, keys };
}

async function cleanTarget(d: MoveDeps, m: MoveRow): Promise<StepResult> {
  const { dst } = sides(d, m);
  await cleanSide(dst, m.familyId);
  return { row: await save(d, m, { step: "keys", cursor: { verifyFails: cursorOf(m).verifyFails ?? 0 } }) };
}

async function keys(d: MoveDeps, m: MoveRow): Promise<StepResult> {
  const { src, dst } = sides(d, m);
  let n: number;
  try {
    n = await transferFamilyKey(src.keys, dst.keys, m.familyId);
  } catch (e) {
    if (e instanceof KeyConflictError) throw new MoveFail("key_conflict");
    throw e;
  }
  return { row: await save(d, m, { step: "rows", cursor: { ...cursorOf(m), table: 0, offset: 0 }, report: { ...reportOf(m), keys: n } }) };
}

async function rows(d: MoveDeps, m: MoveRow, deadline: number): Promise<StepResult> {
  const { src, dst } = sides(d, m);
  const F = m.familyId;
  let row: MoveRow | null = m;
  let c = cursorOf(m);
  while ((c.table ?? 0) < MOVE_TABLES.length) {
    if (d.now() > deadline) return { row, next: { kind: "now" } };
    const t = MOVE_TABLES[c.table ?? 0]!;
    const offset = c.offset ?? 0;
    let done: boolean;
    try {
      if (t.single || t.dropId) {
        if (t.dropId) await deleteRows(dst.db, t, F); // новые id в приёмнике: повтор = заменить целиком
        await insertRows(dst.db, t, await readRows(src.db, t, F, 0, SINGLE_MAX_ROWS));
        done = true;
      } else {
        if (t.replace && offset === 0) await deleteRows(dst.db, t, F); // строки, созданные триггерами копии
        const batch = await readRows(src.db, t, F, offset, ROW_BATCH);
        await insertRows(dst.db, t, batch);
        done = batch.length < ROW_BATCH;
      }
      if (done && t.name === "orders") await bumpOrderNumbers(dst.db);
    } catch (e) {
      if (pgCode(e) === "23505") throw new MoveFail(`conflict:${t.name}`);
      throw e;
    }
    c = done ? { ...c, table: (c.table ?? 0) + 1, offset: 0 } : { ...c, offset: offset + ROW_BATCH };
    row = await save(d, row!, { cursor: { ...c } });
    if (!row) return { row };
  }
  return { row: await save(d, row!, { step: "files", cursor: { verifyFails: c.verifyFails ?? 0 } }) };
}

async function files(d: MoveDeps, m: MoveRow, deadline: number): Promise<StepResult> {
  const { src, dst } = sides(d, m);
  const all = await familyManifest(src.store, src.db, m.familyId);
  let c = cursorOf(m);
  let row: MoveRow | null = m;
  let rep = reportOf(m);
  let pending = 0;
  for (const f of all) {
    if (c.after !== undefined && fileKey(f) <= c.after) continue;
    if (d.now() > deadline) {
      row = await save(d, row!, { cursor: { ...c }, report: { ...rep } });
      return { row, next: { kind: "now" } };
    }
    const r = await copyFile(src.store, dst.store, f);
    rep = { ...rep, files: (rep.files ?? 0) + 1, bytes: (rep.bytes ?? 0) + r.bytes };
    c = { ...c, after: fileKey(f) };
    if (++pending >= 10) {
      row = await save(d, row!, { cursor: { ...c }, report: { ...rep } });
      if (!row) return { row };
      pending = 0;
    }
  }
  return {
    row: await save(d, row!, { state: "verifying", step: "verify_rows", cursor: { verifyFails: c.verifyFails ?? 0 }, report: { ...rep } }),
  };
}

/** Сверка не сошлась: копия заново (≤ VERIFY_ATTEMPTS раз), потом failed. */
async function mismatch(d: MoveDeps, m: MoveRow, what: string): Promise<StepResult> {
  const fails = (cursorOf(m).verifyFails ?? 0) + 1;
  d.log?.(`[move] ${short(m.id)}: сверка не сошлась (${what}), попытка ${fails}/${VERIFY_ATTEMPTS}`);
  if (fails >= VERIFY_ATTEMPTS) throw new MoveFail(`verify:${what}`);
  return {
    row: await save(d, m, { state: "copying", step: "clean_target", cursor: { verifyFails: fails }, report: { ...reportOf(m), verifyFails: fails, files: 0, bytes: 0 } }, `verify:${what}`),
  };
}

async function verifyRows(d: MoveDeps, m: MoveRow): Promise<StepResult> {
  const { src, dst } = sides(d, m);
  const counts: Record<string, number> = {};
  for (const t of MOVE_TABLES) {
    const [a, b] = await Promise.all([tableDigest(src.db, t, m.familyId), tableDigest(dst.db, t, m.familyId)]);
    if (a.n !== b.n || a.h !== b.h) return mismatch(d, m, t.name);
    counts[t.name] = a.n;
  }
  return { row: await save(d, m, { step: "verify_files", cursor: { verifyFails: cursorOf(m).verifyFails ?? 0 }, report: { ...reportOf(m), rows: counts } }) };
}

async function verifyFiles(d: MoveDeps, m: MoveRow, deadline: number): Promise<StepResult> {
  const { src, dst } = sides(d, m);
  const all = await familyManifest(src.store, src.db, m.familyId);
  let c = cursorOf(m);
  for (const f of all) {
    if (c.after !== undefined && fileKey(f) <= c.after) continue;
    if (d.now() > deadline) return { row: await save(d, m, { cursor: { ...c } }), next: { kind: "now" } };
    const [a, b] = await Promise.all([fileSha(src.store, f), fileSha(dst.store, f)]);
    if (!a || a !== b) return mismatch(d, m, "files");
    c = { ...c, after: fileKey(f) };
  }
  const inFolders = all.filter((f) => f.path.startsWith(`${m.familyId}/`) && f.bucket !== "voice-public").length;
  if ((await folderCount(dst.store, m.familyId)) !== inFolders) return mismatch(d, m, "files_extra");
  return { row: await save(d, m, { step: "switch", cursor: { verifyFails: c.verifyFails ?? 0 } }) };
}

/** Точка фиксации: копия становится основной, указатель → приёмник, старая копия — «переехала» (запись закрыта). */
async function doSwitch(d: MoveDeps, m: MoveRow): Promise<StepResult> {
  const { src, dst, srcId, dstId } = sides(d, m);
  const F = m.familyId;
  // аккаунты, у которых в источнике больше нет других семей, переезжают целиком (вход → новый регион)
  const sole = await soleAccounts(src.db, await accountIds(src.db, F), F);
  const loginHmacs = await accountHmacs(src.db, sole);
  const tokenHmacs = await tokenHashes(src.db, F);
  let cur = await d.index.family(F);
  if (!cur) {
    await d.index.putFamily(F, srcId); // семья до индекса — физически в источнике
    cur = await d.index.family(F);
  }
  if (!cur) throw new Error("move: family_index не записался");
  if (cur.region !== dstId) {
    if (cur.region !== srcId) throw new MoveFail("index_conflict");
    // копия открывается до указателя: в первые секунды после переключения запись уже идёт в неё
    await openAsPrimary(dst.db, F, dstId);
    const moved = await d.index.move({ familyId: F, from: srcId, to: dstId, epoch: cur.epoch, tokenHmacs, loginHmacs });
    if (!moved) {
      const again = await d.index.family(F);
      if (again?.region !== dstId) throw new MoveFail("index_conflict");
    }
  } else {
    await openAsPrimary(dst.db, F, dstId); // прошлая попытка успела переключить указатель — довести копию
  }
  const at = new Date(d.now());
  await markMoved(src.db, F, dstId, at);
  d.log?.(`[move] ${short(m.id)}: указатель ${srcId} → ${dstId}`);
  if (m.rollback) return { row: await save(d, m, { state: "rolled_back", step: "purge_key", cursor: {} }, "switched_back") };
  return { row: await save(d, m, { state: "switched", step: "mark_old", switchedAt: at, cursor: {} }, "switched") };
}

async function markOld(d: MoveDeps, m: MoveRow): Promise<StepResult> {
  const purgeAfter = new Date(d.now() + GRACE_MS);
  const row = await save(d, m, { state: "old_readonly", step: "wait_purge", purgeAfter });
  return { row, next: { kind: "at", at: purgeAfter.getTime() } };
}

async function waitPurge(d: MoveDeps, m: MoveRow): Promise<StepResult> {
  const at = m.purgeAfter ? Date.parse(m.purgeAfter) : d.now();
  if (d.now() < at) return { row: m, next: { kind: "at", at } };
  return { row: await save(d, m, { step: "purge_key" }) };
}

/** Старая копия (источник плеча): сначала ключ (crypto-shredding), затем файлы и строки. */
async function purgeKey(d: MoveDeps, m: MoveRow): Promise<StepResult> {
  const { src } = sides(d, m);
  const n = await destroyKey(src.keys, m.familyId);
  return { row: await save(d, m, { step: "purge_files", report: { ...reportOf(m), keysDestroyed: n } }, "key_destroyed") };
}

async function purgeFiles(d: MoveDeps, m: MoveRow): Promise<StepResult> {
  const { src } = sides(d, m);
  const n = await removeFiles(src.store, await familyManifest(src.store, src.db, m.familyId));
  return { row: await save(d, m, { step: "purge_rows", report: { ...reportOf(m), purgedFiles: n } }) };
}

async function purgeRows(d: MoveDeps, m: MoveRow): Promise<StepResult> {
  const { src } = sides(d, m);
  const r = await deleteFamilyRows(src.db, m.familyId);
  const state: MoveState = m.rollback ? "rolled_back" : "destroyed";
  return {
    row: await save(d, m, { state, step: "done", finishedAt: new Date(d.now()), report: { ...reportOf(m), purgedRows: r.rows, purgedAccounts: r.accounts } }, state),
  };
}

/** failed: запись там, где книга сейчас, — открыть первой; затем убрать частичную копию в приёмнике плеча. */
async function abort(d: MoveDeps, m: MoveRow): Promise<StepResult> {
  const l = leg(m);
  const src = d.region(l.src);
  await setWriteLock(src.db, m.familyId, null);
  const dst = d.region(l.dst);
  await cleanSide(dst, m.familyId);
  return { row: await save(d, m, { step: "done", finishedAt: new Date(d.now()) }, "aborted") };
}

const STEPS: Partial<Record<MoveStep, (d: MoveDeps, m: MoveRow, deadline: number) => Promise<StepResult>>> = {
  preflight,
  lock,
  drain,
  clean_target: cleanTarget,
  keys,
  rows,
  files,
  verify_rows: verifyRows,
  verify_files: verifyFiles,
  switch: doSwitch,
  mark_old: markOld,
  wait_purge: waitPurge,
  purge_key: purgeKey,
  purge_files: purgeFiles,
  purge_rows: purgeRows,
  abort,
};

/**
 * Продвинуть переезд до deadline. chain — цепочка задания (fwd / rb): задание чужой цепочки (откат перехватил переезд)
 * ничего не делает. MoveFail до точки фиксации → failed (дальше abort). Прочие ошибки — наружу: повтор задания.
 */
export async function advanceMove(d: MoveDeps, moveId: string, chain: "fwd" | "rb", deadline: number): Promise<Next> {
  for (;;) {
    const m = await d.moves.get(moveId);
    if (!m || m.chain !== chain || m.step === "done") return { kind: "stop" };
    const step = m.step as MoveStep;
    const fn = STEPS[step];
    if (!fn) return { kind: "stop" };
    if (beforeSwitch(m) && m.lockedAt && d.now() - Date.parse(m.lockedAt) > MOVE_MAX_MS) {
      if (!(await failMove(d, m, "timeout"))) return { kind: "stop" };
      continue;
    }
    if (d.now() > deadline) return { kind: "now" };
    let r: StepResult;
    try {
      await d.beforeStep?.(step, m);
      r = await fn(d, m, deadline);
    } catch (e) {
      if (e instanceof MoveFail && beforeSwitch(m)) {
        if (!(await failMove(d, m, e.code))) return { kind: "stop" };
        continue;
      }
      throw e;
    }
    if (!r.row) return { kind: "stop" };
    if (r.next) return r.next;
  }
}
