// А6-1 (ADR 0001 §4, решение Данила 3A): машина переезда семьи — шаги на очереди jobs. Каждый шаг ограничен бюджетом
// тика (deadline), перезапускаем (повтор после сбоя доделывает, не портит) и пишет прогресс сравнением-и-заменой по
// version. Порты — параметром (MoveDeps): базы регионов (Kysely области move), хранилища (ObjectStore с шифрованием
// региона), keystore и KEK регионов, глобальный индекс. Без server-only: тесты гоняют машину на двух PGlite.
//
// Плечо (leg): переезд — источник from → приёмник to; откат — to → from. Одни и те же шаги в обе стороны.
// Точка фиксации — switch (moveFamilyIndex: сравнение-и-замена по epoch). До неё любой сбой → failed (запись источника
// открыта, приёмник очищен); после — только повторы (старая копия, уничтожение).
// Приватность №1: в журнал, курсор, отчёт и лог — коды, числа и короткий id; ни имён, ни путей наружу, ни содержимого.
import { needsCrossBorder } from "@/lib/ai/region-policy";
import type { CrossBorderState } from "@/lib/db/move/consent";
import type { FamilyIndexRow, IndexMove } from "@/lib/db/region-index/store";
import {
  accountHmacs,
  accountIds,
  clearForCopy,
  countRows,
  deleteFamilyRows,
  deleteRows,
  familyBusy,
  familyExists,
  insertFamilyRow,
  insertRows,
  linkedFamilies,
  markMoved,
  movedTo,
  openAsPrimary,
  payeesOf,
  payerOf,
  presentIds,
  readRows,
  setWriteLock,
  soleAccounts,
  relativeLinkHmacs,
  tableDigest,
  tokenHashes,
} from "@/lib/db/move/rows";
import { tokenConfig } from "@/lib/db/token-service";
import { keepCenterRow, returnAway, settleCenterMark } from "@/lib/db/move/center";
import type { MovePatch, MoveRow, SqlMoveStore } from "@/lib/db/move/store";
import { MOVE_TABLES, ROW_BATCH, SINGLE_MAX_ROWS } from "@/lib/db/move/tables";
import type { DbOrTx } from "@/lib/db/sql/core";
import type { ObjectStore } from "@/lib/db/storage/types";
import { AccountMoveError, accountMerges, digestOpts, hasEmails, prepareRows, touchesAccounts, verifyEmails } from "./accounts";
import { copyFile, familyManifest, fileKey, fileSha, folderCount, removeFiles } from "./files";
import { bringCenterBook, centerKeeps, centerLeaves } from "./center";
import { destroyKey, KeyConflictError, liveKeyProblem, transferFamilyKey, type RegionKeys } from "./keys";
import { rodHere, rodLeft, rodPark } from "./rod";
import { DRAIN_MAX_MS, GRACE_MS, KEY_RECHECK_MS, MOVE_MAX_MS, short, VERIFY_ATTEMPTS, type MoveCursor, type MoveReport, type MoveState, type MoveStep } from "./types";

/** Регион глазами переезда: база (Kysely), хранилище файлов (с шифрованием региона), ключи (null — не настроены). */
export interface RegionSide {
  db: DbOrTx;
  store: ObjectStore;
  keys: RegionKeys | null;
  /** А6-2 (#1105): ACCOUNT_KEY региона — почта аккаунтов перешифровывается ключом приёмника. null — не задан. */
  accountKey?: Buffer | null;
}

/** Строка глобального индекса плательщиков (#1114 п. 4): семья, HMAC группы плательщика, регион семьи. */
export interface PayerLink {
  familyId: string;
  payerHmac: string;
  region: string;
}

/** Глобальный индекс «плательщик → книги» (payer_index): HMAC группы (TOKEN_PEPPER) и запись строк (upsert по семье). */
export interface PayerIndexPort {
  /** HMAC группы по id семьи-плательщика; перца нет — null (индекс не пишется, переезд со связью отказывает). */
  hmac(payerFamilyId: string): string | null;
  put(rows: readonly PayerLink[]): Promise<void>;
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
  /** #1715: решение семей о передаче данных за рубеж (lib/db/move/consent.ts). Обязателен: забыли подключить — не соберётся. */
  crossBorder(db: DbOrTx, familyIds: readonly string[]): Promise<Map<string, CrossBorderState>>;
  log?(line: string): void;
  /** А6-2 (#1114 п. 4): глобальный индекс плательщиков; нет — связь с книгой другого региона не переносится (отказ preflight). */
  payers?: PayerIndexPort | null;
  /** А6-2 (#1114 п. 6, #1116): тревога в бот — обезличенно (короткий id, регионы, код). Сбой отправки не мешает переезду. */
  alert?(text: string): Promise<void>;
  /** Р5е: книга снова в этом регионе — открыть показ её Роду (флаг rod_v1; выключен — книга ждёт на паузе). */
  rodBack?(familyId: string, region: string): Promise<void>;
  /** К1: включены ли центры (centers_v1). Нет или false — таблицы центров не читаются, книга центра ничем не отличается от остальных. */
  centers?(): boolean;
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
  constructor(readonly code: "target_planned" | "target_unavailable" | "no_sql" | "target_unknown" | "no_media_secret") {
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
  // А6-2 (#1114 п. 6): не удался откат — книга остаётся и работает в новом регионе; причина rollback:<код> = ручной разбор
  const reason = (m.rollback && !code.startsWith("rollback:") ? `rollback:${code}` : code).slice(0, 80);
  d.log?.(`[move] ${short(m.id)}: ${m.state}/${m.step} → failed (${reason})`);
  const row = await save(d, m, { state: "failed", step: nothingWritten ? "done" : "abort", reason, ...(nothingWritten ? { finishedAt: new Date(d.now()) } : {}) }, reason);
  if (row && m.rollback) {
    await d
      .alert?.(`🚚🔴 Откат переезда ${short(m.id)} (${m.from} → ${m.to}) не удался: ${reason}. Книга работает в ${m.to}, нужен ручной разбор — карточка семьи в суперадминке.`)
      .catch(() => undefined);
  }
  return row;
}

/** Аккаунты приёмника переезда, существовавшие до него (объединение по почте): уборка в регионе to их не удаляет. */
const keepIn = (m: MoveRow, region: string): string[] => (region === m.to ? Object.values(m.merged ?? {}) : []);

function sides(d: MoveDeps, m: MoveRow): { src: RegionSide; dst: RegionSide; srcId: string; dstId: string } {
  const l = leg(m);
  return { src: d.region(l.src), dst: d.region(l.dst), srcId: l.src, dstId: l.dst };
}

// ---------------------------------------------------------------- шаги

type StepResult = { row: MoveRow | null; next?: Next };

/** #1715: книги, которым в регион to нельзя: там зарубежный ИИ только со второго согласия, а его нет или его отозвали. */
export async function withoutConsent(d: Pick<MoveDeps, "crossBorder">, db: DbOrTx, to: string, familyIds: readonly string[]): Promise<string[]> {
  if (!needsCrossBorder(to) || familyIds.length === 0) return [];
  const state = await d.crossBorder(db, familyIds);
  return familyIds.filter((id) => state.get(id) !== "given");
}

async function preflight(d: MoveDeps, m: MoveRow): Promise<StepResult> {
  let s: ReturnType<typeof sides>;
  try {
    s = sides(d, m);
  } catch (e) {
    throw new MoveFail(`preflight:${e instanceof RegionUnavailable ? e.code : "target_unavailable"}`);
  }
  const F = m.familyId;
  if (!(await familyExists(s.src.db, F))) throw new MoveFail("preflight:no_family");
  // К1 (#1819): пока переезд ждал очереди, владелец мог исчезнуть — книга снова у центра
  if (await centerKeeps(d, s.src.db, F)) throw new MoveFail("preflight:center");
  // #1819: центр переезжает целиком — его книга едет только туда, где его уже ждут
  if (!m.rollback && !(await centerLeaves(d, s.src.db, s.dst.db, F))) throw new MoveFail("preflight:center");
  // #1715: пока переезд ждал очереди, согласие могли отозвать. Откат согласия не ждёт: книга возвращается туда, где была
  if (!m.rollback && (await withoutConsent(d, s.src.db, m.to, [F])).length) throw new MoveFail("preflight:consent");
  // А6-2 (#1114 п. 4): связанные книги в другом регионе не блокируют переезд — связь уйдёт в глобальный индекс плательщиков
  const linked = await linkedFamilies(s.src.db, F);
  if ((await presentIds(s.dst.db, "families", linked)).length < linked.length && !d.payers?.hmac(F)) throw new MoveFail("preflight:payer_index");
  if (s.src.keys && (await s.src.keys.store.current(F)) && !s.dst.keys) throw new MoveFail("preflight:target_keys");
  // #1105: почта перешифровывается ключом приёмника — без ключей обоих регионов переезд не начинается
  if ((!s.src.accountKey || !s.dst.accountKey) && (await hasEmails(s.src.db, F))) throw new MoveFail("preflight:account_key");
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

/**
 * Убрать в приёмнике всё семьи (остатки прошлой попытки): файлы, строки, ключ. Повтор безопасен. К1: remove — чем убрать строки: перед
 * копией обратно строки центра должны запомнить книгу (clearForCopy), насовсем — deleteFamilyRows.
 */
async function cleanSide(side: RegionSide, familyId: string, keep: readonly string[], remove: typeof deleteFamilyRows): Promise<{ rows: number; files: number; accounts: number; keys: number }> {
  const files = await removeFiles(side.store, await familyManifest(side.store, side.db, familyId));
  const r = await remove(side.db, familyId, keep);
  const keys = await destroyKey(side.keys, familyId);
  return { rows: r.rows, files, accounts: r.accounts, keys };
}

/**
 * #1748: в приёмнике плеча лежит старая копия книги (откат или переезд обратно) — может быть, единственная читаемая. Убирать её
 * можно, только если ключ там, где книга живёт, открывается. null — можно; иначе — что не так с ключом.
 */
async function oldCopyNeeded(src: RegionSide, dst: RegionSide, familyId: string): Promise<string | null> {
  if ((await movedTo(dst.db, familyId)) === null) return null;
  return liveKeyProblem(dst.keys, src.keys, familyId);
}

async function cleanTarget(d: MoveDeps, m: MoveRow): Promise<StepResult> {
  const { src, dst, dstId } = sides(d, m);
  if (await oldCopyNeeded(src, dst, m.familyId)) throw new MoveFail("key");
  await cleanSide(dst, m.familyId, keepIn(m, dstId), clearForCopy);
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
  // #1114 п. 2: аккаунты, чья почта уже есть в приёмнике, — объединение; в переезде запомнить, кого из приёмника не убирать
  const remap = await accountMerges(src.db, dst.db, F);
  if (!m.rollback && JSON.stringify(remap) !== JSON.stringify(m.merged ?? {})) {
    row = await save(d, row, { merged: { ...(m.merged ?? {}), ...remap } });
    if (!row) return { row };
  }
  const ctx = { remap, srcKey: src.accountKey ?? null, dstKey: dst.accountKey ?? null, forward: !m.rollback, now: new Date(d.now()) };
  while ((c.table ?? 0) < MOVE_TABLES.length) {
    if (d.now() > deadline) return { row, next: { kind: "now" } };
    const t = MOVE_TABLES[c.table ?? 0]!;
    const offset = c.offset ?? 0;
    let done: boolean;
    const prep = async (list: Record<string, unknown>[]) => {
      let out = touchesAccounts(t) ? prepareRows(t, list, ctx) : list;
      if (t.onlyIfPresent && out.length) {
        // #1114 п. 4: связь с книгой, которой нет в приёмнике, не копируется — она в глобальном индексе плательщиков
        const ref = t.onlyIfPresent;
        const ok = new Set(await presentIds(dst.db, ref.table, out.map((r) => r[ref.column]).filter((v): v is string => typeof v === "string")));
        out = out.filter((r) => ok.has(r[ref.column] as string));
      }
      return out;
    };
    try {
      if (t.single || t.dropId) {
        if (t.dropId) await deleteRows(dst.db, t, F); // новые id в приёмнике: повтор = заменить целиком
        await insertRows(dst.db, t, await prep(await readRows(src.db, t, F, 0, SINGLE_MAX_ROWS)));
        done = true;
      } else {
        if (t.replace && offset === 0) await deleteRows(dst.db, t, F); // строки, созданные триггерами копии
        const batch = await readRows(src.db, t, F, offset, ROW_BATCH);
        if (t.name === "families") await insertFamilyRow(dst.db, F, await prep(batch));
        else await insertRows(dst.db, t, await prep(batch));
        done = batch.length < ROW_BATCH;
      }
    } catch (e) {
      if (e instanceof AccountMoveError) throw new MoveFail(e.code);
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
  const F = m.familyId;
  const remap = await accountMerges(src.db, dst.db, F);
  const counts: Record<string, number> = {};
  for (const t of MOVE_TABLES) {
    const o = digestOpts(t, remap);
    if (t.onlyIfPresent) {
      // сверяются строки, чья ссылка есть в приёмнике (остальные — в индексе плательщиков)
      const refs = (await readRows(src.db, t, F, 0, SINGLE_MAX_ROWS)).map((r) => r[t.onlyIfPresent!.column]).filter((v): v is string => typeof v === "string");
      o.src = { ...o.src, onlyRefs: await presentIds(dst.db, t.onlyIfPresent.table, refs) };
    }
    const [a, b] = await Promise.all([tableDigest(src.db, t, F, o.src), tableDigest(dst.db, t, F, o.dst)]);
    if (a.n !== b.n || a.h !== b.h) return mismatch(d, m, t.name);
    counts[t.name] = a.n;
  }
  const emails = await verifyEmails(src.db, dst.db, F, { remap, srcKey: src.accountKey ?? null, dstKey: dst.accountKey ?? null });
  if (emails) return mismatch(d, m, `email_${emails}`);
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
  // Х3 (#1532): и ссылки родных — иначе после переезда индекс ведёт их в старый регион, где строк уже нет
  const tokenHmacs = [...(await tokenHashes(src.db, F)), ...(await relativeLinkHmacs(src.db, F, tokenConfig().pepper))];
  await linkPayers(d, m, src, dst, srcId, dstId);
  await rodPark(src.db, F); // Р5е: Род ждёт книгу здесь; не вышло — переезд не переключается, abort вернёт всё как было
  if (d.centers?.() && !m.rollback) {
    await keepCenterRow(src.db, F); // #1879
    // #1819: переезд центра отменили, пока книга ехала, — она остаётся с центром; не отменили — встаёт в приёмнике сразу книгой центра
    if ((await d.index.family(F))?.region !== dstId && (await centerKeeps(d, src.db, F))) throw new MoveFail("preflight:center");
    if (!(await bringCenterBook(d, src.db, dst.db, F))) throw new MoveFail("preflight:center");
  }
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
  if (d.centers?.()) await settleCenterMark(dst.db, F); // #1879
  const at = new Date(d.now());
  await markMoved(src.db, F, dstId, at);
  d.log?.(`[move] ${short(m.id)}: указатель ${srcId} → ${dstId}`);
  await rodLeft({ src: src.db, dst: dst.db, srcId, family: F, merged: m.rollback ? {} : (m.merged ?? {}) });
  await rodHere(dst.db, dstId, F, m.merged ?? {});
  await rodBack(d, F, dstId);
  if (m.rollback) return { row: await save(d, m, { state: "rolled_back", step: "purge_key", cursor: {} }, "switched_back") };
  return { row: await save(d, m, { state: "switched", step: "mark_old", switchedAt: at, cursor: {} }, "switched") };
}

/** Р5е: открыть показ Роду. Сбой переезду не помеха: книга остаётся на паузе, доделает задача rod.notify. */
async function rodBack(d: MoveDeps, familyId: string, region: string): Promise<void> {
  await d.rodBack?.(familyId, region).catch((e: unknown) => d.log?.(`[move] семья ${short(familyId)}: Род пока на паузе (${e instanceof Error ? e.name : "ошибка"})`));
}

/**
 * Указатель уже переключён, а шаг switch не дошёл до конца (упал после него). Точка фиксации пройдена: уборка приёмника (abort) стёрла бы
 * живую книгу, поэтому такой переезд только повторяем.
 */
export async function pointerMoved(d: MoveDeps, m: MoveRow): Promise<boolean> {
  return m.step === "switch" && (await d.index.family(m.familyId))?.region === leg(m).dst;
}

/**
 * #1114 п. 4: связь «плательщик → книги» с книгой, которая остаётся в другом регионе, — в глобальный индекс до указателя:
 * в старой копии строки family_payers уйдут с уничтожением, в приёмник строка не скопирована (там нет второй семьи).
 * Группа — плательщик и все его книги в источнике; регион каждой: эта семья — приёмник, остальные — источник (их строки там).
 */
async function linkPayers(d: MoveDeps, m: MoveRow, src: RegionSide, dst: RegionSide, srcId: string, dstId: string): Promise<void> {
  const F = m.familyId;
  const linked = await linkedFamilies(src.db, F);
  if (!linked.length) return;
  const inDst = new Set(await presentIds(dst.db, "families", linked));
  if (linked.every((id) => inDst.has(id))) return;
  const payer = (await payerOf(src.db, F)) ?? F;
  const hmac = d.payers?.hmac(payer);
  if (!d.payers || !hmac) throw new MoveFail("preflight:payer_index");
  const members = new Set([payer, ...(await payeesOf(src.db, payer))]);
  members.add(F);
  const rows = [...members].map((id) => ({ familyId: id, payerHmac: hmac, region: id === F ? dstId : inDst.has(id) ? dstId : srcId }));
  await d.payers.put(rows);
  d.log?.(`[move] ${short(m.id)}: связь плательщика — в глобальный индекс (${rows.length} книг)`);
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

/** #1879: положить ключ книги в регион, где она живёт, ещё раз. Удалось — та же проверка, что и перед уничтожением, проходит. */
async function handOverAgain(old: RegionSide, live: RegionSide, familyId: string): Promise<boolean> {
  try {
    await transferFamilyKey(old.keys, live.keys, familyId);
  } catch {
    // регион, где книга уже открыта, ключ наружу не отдаёт — сверка переноса там отвечает отказом; решает проверка ниже
  }
  return (await liveKeyProblem(old.keys, live.keys, familyId)) === null;
}

/** Старая копия (источник плеча): сначала ключ (crypto-shredding), затем файлы и строки. */
async function purgeKey(d: MoveDeps, m: MoveRow): Promise<StepResult> {
  const { src, dst, srcId, dstId } = sides(d, m);
  // #1748: последняя копия старого ключа уходит, только когда ключ книги в её регионе открылся и он тот же. Книгу удалила семья —
  // проверять нечего, старая копия уничтожается в срок.
  const bad = (await familyExists(dst.db, m.familyId)) ? await liveKeyProblem(src.keys, dst.keys, m.familyId) : null;
  if (bad) {
    // #1879: ключа в новом регионе нет вовсе — передаём его заново из старой копии: место пустое, затереть нечего. Старую копию держим
    // ещё сутки: следующая проверка подтвердит. Не открывается или другой — сами не трогаем (docs/KZ1_MOVE.md §6)
    const again = bad === "none" && (await handOverAgain(src, dst, m.familyId));
    const purgeAfter = new Date(d.now() + KEY_RECHECK_MS);
    const row = await save(d, m, { step: "wait_purge", purgeAfter }, again ? "key_restored" : `key_check:${bad}`);
    d.log?.(`[move] ${short(m.id)}: ключ в ${dstId} не прошёл проверку (${bad})${again ? ", передан заново" : ""} — старая копия остаётся`);
    if (row) {
      await d
        .alert?.(
          again
            ? `🚚🟠 Переезд ${short(m.id)}: ключа книги в ${dstId} не было, передали его заново из прежней копии. Она в ${srcId} цела, проверим снова через сутки.`
            : `🚚🔴 Переезд ${short(m.id)}: ключ книги в ${dstId} не открывается (${bad}). Прежняя копия в ${srcId} не уничтожена, проверим снова через сутки. Что делать — docs/KZ1_MOVE.md §6.`,
        )
        .catch(() => undefined);
    }
    return { row, next: { kind: "at", at: purgeAfter.getTime() } };
  }
  const n = await destroyKey(src.keys, m.familyId);
  return { row: await save(d, m, { step: "purge_files", report: { ...reportOf(m), keysDestroyed: n } }, "key_destroyed") };
}

async function purgeFiles(d: MoveDeps, m: MoveRow): Promise<StepResult> {
  const { src } = sides(d, m);
  const n = await removeFiles(src.store, await familyManifest(src.store, src.db, m.familyId));
  return { row: await save(d, m, { step: "purge_rows", report: { ...reportOf(m), purgedFiles: n } }) };
}

async function purgeRows(d: MoveDeps, m: MoveRow): Promise<StepResult> {
  const { src, dst, srcId, dstId } = sides(d, m);
  // #1879: семья удалила книгу в новом регионе (а не увезла её дальше) — у центра это то же удаление
  if (d.centers?.() && !m.rollback && !(await familyExists(dst.db, m.familyId)) && ((await d.index.family(m.familyId))?.region ?? dstId) === dstId) await returnAway(src.db, m.familyId);
  const r = await deleteFamilyRows(src.db, m.familyId, keepIn(m, srcId));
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
  await rodHere(src.db, l.src, m.familyId);
  await rodBack(d, m.familyId, l.src);
  const dst = d.region(l.dst);
  // #1748: там может лежать единственная читаемая копия — книга уже открыта, а уборка ждёт, пока ключ починят (повтор через 6 ч)
  const bad = await oldCopyNeeded(src, dst, m.familyId);
  if (bad) throw new Error(`move: ключ в ${l.src} не прошёл проверку (${bad}) — старая копия в ${l.dst} остаётся`);
  await cleanSide(dst, m.familyId, keepIn(m, l.dst), deleteFamilyRows);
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
    if (beforeSwitch(m) && m.lockedAt && d.now() - Date.parse(m.lockedAt) > MOVE_MAX_MS && !(await pointerMoved(d, m))) {
      if (!(await failMove(d, m, "timeout"))) return { kind: "stop" };
      continue;
    }
    if (d.now() > deadline) return { kind: "now" };
    let r: StepResult;
    try {
      await d.beforeStep?.(step, m);
      r = await fn(d, m, deadline);
    } catch (e) {
      if (e instanceof MoveFail && beforeSwitch(m) && !(await pointerMoved(d, m))) {
        if (!(await failMove(d, m, e.code))) return { kind: "stop" };
        continue;
      }
      throw e;
    }
    if (!r.row) return { kind: "stop" };
    if (r.next) return r.next;
  }
}
