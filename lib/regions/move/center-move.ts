// #1819 (docs/v3/CENTERS.md §3.9): центр переезжает в другой регион целиком. Запускает команда (workflow family-move, действия center-*), экрана нет.
//
//   план ─ начать: центр закрыт на время переезда ─▶ шаги: книги центра едут обычным переездом семьи (./engine.ts) ─▶ последней — копия строк
//      центра одной транзакцией: люди, планшеты, баланс с журналом, счета, ссылки ─▶ центр открыт в новом регионе, здесь — «уехал»
//   отменить — пока строки центра не скопированы: центр снова работает здесь, уехавшие книги возвращаются откатом
//
// Состояние — в самих строках orgs двух регионов (lib/db/sql/move-center.ts), поэтому каждый шаг можно прервать и повторить. Прежние строки центра
// остаются в старом регионе. Порты — параметром, без server-only: машину гоняют тесты на двух PGlite. В ответах — коды и числа.
import type { Actor } from "@/lib/authz";
import { decryptField, encryptField } from "@/lib/auth/crypto";
import { AKNC, isOrgId } from "@/lib/centers/ids";
import { SqlCenterStore, writeEvent } from "@/lib/db/centers/sql";
import {
  accountRows,
  accountsById,
  advanceNumber,
  balanceGaps,
  booksAway,
  booksHere,
  booksWithoutRow,
  centerCounts,
  centerPlace,
  centerPrices,
  centerRows,
  clearShell,
  frozenFor,
  insertCenterRows,
  MOVE_DONE,
  MOVE_STARTED,
  MOVE_UNDONE,
  nextNumberOf,
  onlyThisCenter,
  openDays,
  restoreVolunteers,
  sessionVolunteers,
  setCenterPlace,
  shellFamilies,
  takenNumbers,
  type CenterPlace,
} from "@/lib/db/move/center-rows";
import { CENTER_TABLES, type CenterTable, type Row } from "@/lib/db/move/center-tables";
import { accountIdsByHmac, presentIds } from "@/lib/db/move/rows";
import { moveTable } from "@/lib/db/move/tables";
import { withTx, type DbOrTx } from "@/lib/db/sql/core";
import { AccountMoveError, prepareRows } from "./accounts";
import { MoveFail, RegionUnavailable, withoutConsent, type RegionSide } from "./engine";
import { copyFile, MissingFileError } from "./files";
import { requestFamilyMove, requestRollback, toStatus, type StartDeps } from "./index";
import { reasonText } from "./types";

const MOVER: Actor = { kind: "system", job: "center.move" };
const JOB = { kind: "job" } as const;
/** Сколько книг ставим в очередь за один шаг. */
export const BOOKS_PER_STEP = 20;
/** Строки центра копируем не раньше, чем через столько после закрытия: начатые запросы успели закончиться. */
export const SETTLE_MS = 2 * 60_000;

export interface CenterMoveDeps extends StartDeps {
  /** Вход этих людей (HMAC почты) теперь в регионе центра. */
  moveLogins(loginHmacs: readonly string[], region: string): Promise<void>;
  /** Центр ещё на прежнем кабинете и киоске: те не смотрят на строку центра и работали бы во время переезда. */
  oldCabinet?(orgId: string): Promise<boolean>;
  settleMs?: number;
}

export type CenterState = "here" | "moving" | "copied" | "moved";

export interface CenterAnswer {
  ok: boolean;
  org: string;
  from: string;
  to: string;
  state?: CenterState | "undoing" | "undone";
  /** Код отказа и он же словами. */
  reason?: string;
  message?: string;
  books?: { left: number; moving: number; moved: number; refused: Record<string, number> };
  rows?: Record<string, number>;
  /** Счета и обращения, чей номер в новом регионе был занят. */
  renumbered?: number;
  /** Шаг ещё не последний: повторить через несколько минут. */
  again?: boolean;
}

interface Route {
  org: string;
  from: string;
  to: string;
}
interface Ground extends Route {
  src: RegionSide;
  dst: RegionSide;
  here: CenterPlace;
  there: CenterPlace | null;
}

const answer = (r: Route, a: Omit<CenterAnswer, keyof Route>): CenterAnswer => ({ org: r.org, from: r.from, to: r.to, ...a });
const words = (reason: string) =>
  reason.startsWith("verify:") ? "Копия строк центра не сошлась с оригиналом — в новый регион ничего не записано. Повторите шаг или отмените переезд." : reasonText(reason);
const refuse = (r: Route, reason: string): CenterAnswer => answer(r, { ok: false, reason, message: words(reason) });

/** Оба региона на месте, центр есть. Иначе — код отказа. */
async function ground(d: CenterMoveDeps, r: Route): Promise<Ground | string> {
  if (!d.routing()) return "preflight:flag";
  if (!d.centers?.()) return "center:off";
  if (!isOrgId(r.org)) return "center:not_found";
  if (r.from === r.to) return "preflight:same_region";
  for (const id of [r.from, r.to]) {
    const st = d.regionStatus(id);
    if (!st) return "preflight:target_unknown";
    if (st !== "active") return "preflight:target_planned";
  }
  let src: RegionSide, dst: RegionSide;
  try {
    [src, dst] = [d.region(r.from), d.region(r.to)];
  } catch (e) {
    return `preflight:${e instanceof RegionUnavailable ? e.code : "target_unavailable"}`;
  }
  if (!src.accountKey || !dst.accountKey) return "preflight:account_key";
  const [here, there] = await Promise.all([centerPlace(src.db, r.org), centerPlace(dst.db, r.org)]);
  return here ? { ...r, src, dst, here, there } : "center:not_found";
}

/** Где переезд сейчас — по строкам orgs двух регионов. */
function stateOf(g: Ground): CenterState {
  if (!g.here.away) return "here";
  if (g.here.region !== g.from) return "moved";
  return g.there && !g.there.away && g.there.region === g.to ? "copied" : "moving";
}

/** Все книги центра, которые ещё здесь; у АКНЦ — и старые, без строки центра. */
const allBooks = async (db: DbOrTx, org: string): Promise<string[]> => [...new Set([...(await booksHere(db, org)), ...(org === AKNC ? await booksWithoutRow(db) : [])])];

/** Можно ли начинать. null — можно. */
async function startProblem(d: CenterMoveDeps, g: Ground, src: DbOrTx = g.src.db): Promise<string | null> {
  if (g.here.status !== "active") return "center:not_active";
  if (await d.oldCabinet?.(g.org)) return "center:old_cabinet";
  if (await openDays(src, g.org)) return "center:open_day";
  if (await balanceGaps(src, g.org)) return "center:balance";
  // #1715: одна книга без согласия держала бы центр закрытым, пока её не отпустят, — поэтому проверяем до начала
  if ((await withoutConsent(d, src, g.to, await allBooks(src, g.org))).length) return "center:consent";
  if (g.there) {
    // АКНЦ заведён миграцией в каждом регионе: пустой он не мешает. Любой другой центр в приёмнике — не наш случай (или прежняя копия)
    const n = await centerCounts(g.dst.db, g.org);
    if (g.org !== AKNC || CENTER_TABLES.some((t) => t.name !== "orgs" && t.name !== "org_brand" && n[t.name])) return "center:target_has_rows";
  }
  return null;
}

/** План (dry run): можно ли, сколько строк и книг. Ничего не меняет. */
export async function planCenterMove(d: CenterMoveDeps, r: Route): Promise<CenterAnswer> {
  const g = await ground(d, r);
  if (typeof g === "string") return refuse(r, g);
  const state = stateOf(g);
  const problem = state === "here" ? await startProblem(d, g) : null;
  // #1715: сколько книг ждут второго согласия — число нужно и центру, и команде
  const noConsent = state === "here" ? (await withoutConsent(d, g.src.db, g.to, await allBooks(g.src.db, r.org))).length : 0;
  const [here, away, old, rows] = await Promise.all([
    booksHere(g.src.db, r.org),
    booksAway(g.src.db, r.org),
    r.org === AKNC ? booksWithoutRow(g.src.db) : [],
    centerCounts(g.src.db, r.org),
  ]);
  return answer(r, { ok: !problem, state, ...(problem ? { reason: problem, message: reasonText(problem) } : {}), books: { left: here.length + old.length, moving: 0, moved: away.length, refused: noConsent ? { "preflight:consent": noConsent } : {} }, rows });
}

/** Начать: центр закрывается здесь на время переезда, в новом регионе появляется его закрытая заготовка. */
export async function startCenterMove(d: CenterMoveDeps, r: Route): Promise<CenterAnswer> {
  const g = await ground(d, r);
  if (typeof g === "string") return refuse(r, g);
  if (stateOf(g) !== "here") return runCenterMove(d, r); // повтор запроса — просто следующий шаг
  const early = await startProblem(d, g);
  if (early) return refuse(r, early);
  // §3.5: у старых книг АКНЦ строки центра ещё нет — без неё книга не узнает своего центра в новом регионе
  if (r.org === AKNC) for (const id of await booksWithoutRow(g.src.db)) await new SqlCenterStore(g.src.db).ensureRow(id);
  const problem = await withTx(g.src.db, async (tx) => {
    const here = await centerPlace(tx, r.org, true);
    const p = here ? await startProblem(d, { ...g, here }, tx) : "center:not_found";
    if (p) return p;
    await setCenterPlace(tx, r.org, "closed", r.from);
    await writeEvent(tx, r.org, JOB, MOVE_STARTED, `region:${r.to}`);
    return null;
  });
  if (problem) return refuse(r, problem);
  d.log?.(`[move] центр ${r.org}: ${r.from} → ${r.to} начат, центр закрыт на время переезда`);
  return runCenterMove(d, r);
}

/** Заготовка центра в приёмнике: закрытая строка центра и его волонтёры (сеансы книги помнят, кто записывал). */
async function ensureShell(g: Ground): Promise<void> {
  if (g.there?.away) return;
  await withTx(g.dst.db, async (tx) => {
    if (await centerPlace(tx, g.org, true)) await setCenterPlace(tx, g.org, "closed", g.from);
    else {
      const [orgs] = await centerRows(g.src.db, table("orgs"), g.org);
      await insertCenterRows(tx, table("orgs"), [{ ...orgs, contact_enc: null }]);
    }
    await insertCenterRows(tx, table("kiosk_volunteers"), await centerRows(g.src.db, table("kiosk_volunteers"), g.org));
  });
}

const table = (name: string): CenterTable => CENTER_TABLES.find((t) => t.name === name)!;

/** Один шаг. Звать, пока в ответе again. */
export async function runCenterMove(d: CenterMoveDeps, r: Route): Promise<CenterAnswer> {
  const g = await ground(d, r);
  if (typeof g === "string") return refuse(r, g);
  const state = stateOf(g);
  if (state === "here") return refuse(r, "center:not_started");
  if (state === "moving") {
    await ensureShell(g);
    const books = await sendBooks(d, g);
    const left = books.left + books.moving;
    if (left || !(await frozenFor(g.src.db, r.org, d.settleMs ?? SETTLE_MS))) return answer(r, { ok: true, state, books, again: true });
    const copied = await copyLogo(g).then(() => copyCenter(d, g));
    if ("reason" in copied) return refuse(r, copied.reason);
    d.log?.(`[move] центр ${r.org}: строки в ${r.to}, сверены`);
    await finish(d, g);
    return answer(r, { ok: true, state: "moved", books, ...copied });
  }
  await finish(d, g);
  return answer(r, { ok: true, state: "moved" });
}

/** Книги, которые ещё здесь, — в обычный переезд. Кому отказали — код и сколько таких: решает команда (починить или отменить). */
async function sendBooks(d: CenterMoveDeps, g: Ground): Promise<NonNullable<CenterAnswer["books"]>> {
  const out = { left: 0, moving: 0, moved: (await booksAway(g.src.db, g.org)).length, refused: {} as Record<string, number> };
  let sent = 0;
  for (const id of await booksHere(g.src.db, g.org)) {
    if (await d.moves.active(id)) {
      out.moving++;
      continue;
    }
    if (sent >= BOOKS_PER_STEP) {
      out.left++;
      continue;
    }
    const last = await d.moves.latest(id);
    const a = await requestFamilyMove(d, id, g.to, MOVER, "center_move", { center: true });
    if (a.ok) {
      out.moving++;
      sent++;
    } else out.left++;
    // прошлая попытка этой книги сорвалась — причина нужна, даже если встала в очередь снова
    const why = a.ok ? (last?.state === "failed" ? last.reason : null) : a.reason;
    if (why) out.refused[why] = (out.refused[why] ?? 0) + 1;
  }
  return out;
}

async function copyLogo(g: Ground): Promise<void> {
  const [brand] = await withTx(g.src.db, (tx) => centerRows(tx, table("org_brand"), g.org));
  if (typeof brand?.logo_path !== "string") return;
  try {
    await copyFile(g.src.store, g.dst.store, { bucket: "photos", path: brand.logo_path });
  } catch (e) {
    if (!(e instanceof MissingFileError)) throw e; // файла и здесь нет — центр и так без логотипа
  }
}

const canon = (v: unknown): string =>
  JSON.stringify(v, (_k, x: unknown) => (x && typeof x === "object" && !Array.isArray(x) ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => (a < b ? -1 : 1))) : x));

/**
 * Строки центра — в приёмник одной транзакцией, пока строка центра здесь под замком: либо в новом регионе весь центр и он открыт, либо ничего.
 * Внутри — сверка: каждая прочитанная обратно строка равна отправленной, журнал баланса сходится с остатком.
 */
async function copyCenter(d: CenterMoveDeps, g: Ground): Promise<{ rows: Record<string, number>; renumbered: number } | { reason: string }> {
  const stop = (reason: string) => new MoveFail(reason);
  try {
    return await withTx(g.src.db, async (src) => {
      const here = await centerPlace(src, g.org, true);
      if (!here?.away || here.region !== g.from) throw stop("center:not_started"); // переезд отменили
      if (await openDays(src, g.org)) throw stop("center:open_day");
      if (await balanceGaps(src, g.org)) throw stop("center:balance");
      return withTx(g.dst.db, async (dst) => {
        const there = await centerPlace(dst, g.org, true);
        const before = await centerCounts(dst, g.org);
        if (!there?.away || CENTER_TABLES.some((t) => !t.replace && before[t.name])) throw stop("center:target_has_rows");
        const [families, sessions] = [await shellFamilies(dst, g.org), await sessionVolunteers(dst, g.org)];
        const remap = await copyPeople(d, g, src, dst);
        await clearShell(dst, g.org, false);
        const rows: Record<string, number> = {};
        let renumbered = 0;
        for (const t of CENTER_TABLES) {
          const list = await prepare(g, dst, t, await centerRows(src, t, g.org), { remap, families });
          if (t.number) renumbered += await freeNumbers(dst, t, list);
          await insertCenterRows(dst, t, list);
          if (t.number && list.length) await advanceNumber(dst, t.name, t.number);
          rows[t.name] = list.length;
          const back = await centerRows(dst, t, g.org);
          // журналы — в прежнем порядке; у остальных порядок ключа мог смениться: сотрудник с аккаунтом в новом регионе приехал под тем id
          const bare = (rs: readonly Row[]) => (t.dropId ? rs.map((r) => canon({ ...r, id: null })) : rs.map((r) => canon(r)).sort());
          const want = bare(list);
          if (back.length !== want.length || bare(back).some((r, i) => r !== want[i])) throw stop(`verify:${t.name}`);
        }
        if (await balanceGaps(dst, g.org)) throw stop("center:balance");
        await restoreVolunteers(dst, sessions);
        if (!(await centerPrices(dst, g.org)).length) await insertCenterRows(dst, { name: "org_prices" }, await centerPrices(src, g.org));
        await writeEvent(dst, g.org, JOB, MOVE_DONE, `region:${g.from}`);
        return { rows, renumbered };
      });
    });
  } catch (e) {
    if (e instanceof MoveFail || e instanceof AccountMoveError) return { reason: e.code };
    throw e;
  }
}

/** Люди центра: у кого в приёмнике уже есть аккаунт с этой почтой — он и будет (старый id → новый), остальные копируются. */
async function copyPeople(d: CenterMoveDeps, g: Ground, src: DbOrTx, dst: DbOrTx): Promise<Record<string, string>> {
  const members = (await centerRows(src, table("org_members"), g.org)).map((r) => String(r.account_id));
  const waiting = (await centerRows(src, table("org_handovers"), g.org)).flatMap((r) => (r.status === "waiting" && typeof r.claimed_account === "string" ? [r.claimed_account] : []));
  const mine = await accountsById(src, [...new Set([...members, ...waiting])]);
  const there = await accountIdsByHmac(dst, [...mine.values()]);
  const remap: Record<string, string> = {};
  const fresh: string[] = [];
  for (const [id, hmac] of mine) {
    const have = there.get(hmac);
    if (!have) fresh.push(id);
    else if (have !== id) remap[id] = have;
  }
  const ctx = { remap, srcKey: g.src.accountKey ?? null, dstKey: g.dst.accountKey ?? null, forward: true, now: new Date(d.now()) };
  await insertCenterRows(dst, { name: "accounts" }, prepareRows(moveTable("accounts"), await accountRows(src, fresh), ctx));
  return remap;
}

/** Строки к вставке: ссылки на аккаунты и семьи приёмника, шифртексты его ключом, центр — открыт и уже там. */
async function prepare(g: Ground, dst: DbOrTx, t: CenterTable, rows: Row[], c: { remap: Record<string, string>; families: Map<string, string> }): Promise<Row[]> {
  // книга связана с семьёй, только если переехала вместе с центром. Чужих здесь семей нет, а семья, уехавшая сама, у центра — «Книга № N» (К1)
  const known = new Set(
    t.families?.length ? await presentIds(dst, "families", [...new Set(rows.flatMap((r) => t.families!.map((f) => r[f]).filter((v): v is string => typeof v === "string")))]) : [],
  );
  return rows.map((row) => {
    const n: Row = { ...row };
    for (const f of t.accounts ?? []) if (typeof n[f] === "string") n[f] = c.remap[n[f]] ?? n[f];
    for (const f of t.families ?? []) if (typeof n[f] === "string" && !known.has(n[f])) n[f] = null;
    if (t.name === "org_books") n.family_id = c.families.get(String(n.id)) ?? null;
    if (t.name === "orgs") Object.assign(n, { status: "active", closed_at: null, data_region: g.to });
    for (const [f, aad] of Object.entries(t.enc ?? {})) {
      if (typeof n[f] !== "string") continue;
      const plain = decryptField(g.src.accountKey!, n[f], aad(row));
      if (plain === null) throw new MoveFail("center:key");
      n[f] = encryptField(g.dst.accountKey!, plain, aad(row));
    }
    return n;
  });
}

/** Номер счёта или обращения в приёмнике занят другим центром — следующий свободный. Сколько таких. */
async function freeNumbers(dst: DbOrTx, t: CenterTable, rows: Row[]): Promise<number> {
  const col = t.number!;
  const own = new Set(rows.map((r) => Number(r[col])));
  const taken = await takenNumbers(dst, t.name, col, [...own]);
  let changed = 0;
  for (const r of rows) {
    if (!taken.has(Number(r[col]))) continue;
    let n = await nextNumberOf(dst, t.name, col);
    while (own.has(n) || (await takenNumbers(dst, t.name, col, [n])).size) n = await nextNumberOf(dst, t.name, col);
    own.add(n);
    r[col] = n;
    changed++;
  }
  return changed;
}

/** Центр открыт в новом регионе: здесь — «уехал», вход его людей — туда же. Повтор безопасен. */
async function finish(d: CenterMoveDeps, g: Ground): Promise<void> {
  await setCenterPlace(g.src.db, g.org, "closed", g.to);
  const people = (await withTx(g.src.db, (tx) => centerRows(tx, table("org_members"), g.org))).filter((r) => !r.removed_at).map((r) => String(r.account_id));
  const hmacs = await accountsById(g.src.db, await onlyThisCenter(g.src.db, g.org, people));
  if (hmacs.size) await d.moveLogins([...hmacs.values()], g.to);
}

/** Отменить, пока строки центра не скопированы: центр сразу снова работает здесь, уехавшие книги возвращаются. Звать, пока в ответе again. */
export async function undoCenterMove(d: CenterMoveDeps, r: Route): Promise<CenterAnswer> {
  const g = await ground(d, r);
  if (typeof g === "string") return refuse(r, g);
  const state = stateOf(g);
  if (state === "copied" || state === "moved") return refuse(r, "center:done");
  if (state === "here" && !(g.there?.away && g.there.region === g.from)) return refuse(r, "center:not_started");
  if (state === "moving") {
    const back = await withTx(g.src.db, async (tx) => {
      const here = await centerPlace(tx, r.org, true);
      if (!here?.away || here.region !== r.from) return false;
      const there = await centerPlace(g.dst.db, r.org);
      if (there && !there.away && there.region === r.to) return false; // строки успели скопироваться
      await setCenterPlace(tx, r.org, "active", r.from);
      await writeEvent(tx, r.org, JOB, MOVE_UNDONE, `region:${r.to}`);
      return true;
    });
    if (!back) return refuse(r, "center:done");
  }
  const books = { left: 0, moving: 0, moved: 0, refused: {} as Record<string, number> };
  for (const id of await booksAway(g.src.db, r.org)) {
    const m = await d.moves.active(id);
    if (m && !toStatus(m, d.now()).canRollback) {
      books.moving++;
      continue;
    }
    const a = await requestRollback(d, id, MOVER, "center_move", { center: true });
    if (a.ok) books.moving++;
    else {
      books.left++;
      books.refused[a.reason] = (books.refused[a.reason] ?? 0) + 1;
    }
  }
  // книга могла ещё ехать туда, когда центр открыли снова: машина остановит её сама, заготовка ждёт
  for (const id of await booksHere(g.src.db, r.org)) if (await d.moves.active(id)) books.moving++;
  if (books.left + books.moving) return answer(r, { ok: true, state: "undoing", books, again: true });
  await withTx(g.dst.db, async (tx) => {
    const there = await centerPlace(tx, r.org, true);
    if (!there?.away) return;
    await clearShell(tx, r.org, r.org === AKNC);
    if (r.org === AKNC) await setCenterPlace(tx, r.org, "active", "eu"); // как заводит миграция
  });
  d.log?.(`[move] центр ${r.org}: переезд отменён, центр работает в ${r.from}`);
  return answer(r, { ok: true, state: "undone", books });
}
