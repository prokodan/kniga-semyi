// А6-2 (решения Данила 11.12 по #1114 п. 1–2 и #1105): аккаунты при переезде семьи. Чистая часть машины переезда
// (порты — параметром, без server-only): тесты гоняют её на двух PGlite.
//
//  · Перешифровка почты (#1105): ACCOUNT_KEY — свой у региона, перец HMAC — общий. Почта (accounts.email_enc,
//    family_invites.email_enc) расшифровывается ключом источника и шифруется ключом приёмника, AAD — тот же emailAad(HMAC).
//    Открытая почта — только в памяти воркера на время одной пачки: не в задании, не в курсоре, не в логе.
//  · Объединение (#1114 п. 2): почта уже есть в приёмнике (тот же email_hmac, другой id) — это тот же человек. Аккаунт не
//    копируется, ссылки строк книги на него (участник, личная ссылка, приглашения, заказы) переписываются на аккаунт
//    приёмника; участник получает merge_pending_at — роль в книге действует после подтверждения кодом в регионе-приёмнике.
//  · Домашний регион (#1114 п. 1): аккаунт, у которого в источнике остались другие книги, в приёмнике — только копия;
//    индекс входа (account_index) не меняется (машина переносит в индексе только аккаунты без других книг).
import { decryptField, emailAad, encryptField } from "@/lib/auth/crypto";
import { accountIdsByHmac, accountRefColumns, emailCells, familyAccounts, type DigestOpts } from "@/lib/db/move/rows";
import { EMAIL_FIELDS, MOVE_TABLES, type MoveTable } from "@/lib/db/move/tables";
import type { DbOrTx } from "@/lib/db/sql/core";

/** Отказ переезда с кодом (ловит машина: до точки фиксации → failed). */
export class AccountMoveError extends Error {
  constructor(readonly code: "account_key") {
    super(`move: ${code}`);
    this.name = "AccountMoveError";
  }
}

/**
 * Аккаунты семьи в источнике, чья почта уже есть в приёмнике под другим id: id источника → id приёмника. Детерминировано
 * данными (копии без объединения в приёмнике лежат с тем же id и сюда не попадают) — шаги считают заново, повтор безопасен.
 */
export async function accountMerges(src: DbOrTx, dst: DbOrTx, familyId: string): Promise<Record<string, string>> {
  const mine = await familyAccounts(src, familyId);
  const there = await accountIdsByHmac(
    dst,
    mine.map((a) => a.hmac),
  );
  const out: Record<string, string> = {};
  for (const a of mine) {
    const id = there.get(a.hmac);
    if (id && id !== a.id) out[a.id] = id;
  }
  return out;
}

export interface RowsCtx {
  /** id аккаунта источника → id аккаунта приёмника (объединение по почте). */
  remap: Readonly<Record<string, string>>;
  /** ACCOUNT_KEY источника и приёмника (null — не задан). */
  srcKey: Buffer | null;
  dstKey: Buffer | null;
  /** Плечо переезда (true) или отката (false): участник с переписанной ссылкой ждёт кода только в переезде. */
  forward: boolean;
  now: Date;
}

/** Есть ли в таблице что переписывать или перешифровывать (иначе строки идут как есть). */
export function touchesAccounts(t: MoveTable): boolean {
  return t.name === "accounts" || accountRefColumns(t.name).length > 0 || Boolean(EMAIL_FIELDS[t.name]);
}

/**
 * Подготовить пачку строк источника к вставке в приёмник: убрать объединённые аккаунты, переписать ссылки на аккаунт,
 * отметить участника «ждёт кода», перешифровать почту ключом приёмника. Мутирует копии строк, не источник.
 */
export function prepareRows(t: MoveTable, rows: Record<string, unknown>[], c: RowsCtx): Record<string, unknown>[] {
  let out = rows;
  if (t.name === "accounts") out = out.filter((r) => !(typeof r.id === "string" && c.remap[r.id]));
  const refs = accountRefColumns(t.name);
  if (refs.length && Object.keys(c.remap).length) {
    out = out.map((r) => {
      const n = { ...r };
      let moved = false;
      for (const col of refs) {
        const v = n[col];
        if (typeof v === "string" && c.remap[v]) {
          n[col] = c.remap[v];
          if (col === "account_id") moved = true;
        }
      }
      if (t.name === "family_members" && moved) n.merge_pending_at = c.forward ? c.now.toISOString() : null;
      return n;
    });
  }
  const f = EMAIL_FIELDS[t.name];
  if (f && out.length) {
    if (!c.srcKey || !c.dstKey) throw new AccountMoveError("account_key");
    out = out.map((r) => {
      const h = r[f.hmac];
      const enc = r[f.enc];
      if (typeof h !== "string" || typeof enc !== "string") return r;
      const plain = decryptField(c.srcKey!, enc, emailAad(h));
      if (plain === null) throw new AccountMoveError("account_key");
      return { ...r, [f.enc]: encryptField(c.dstKey!, plain, emailAad(h)) };
    });
  }
  return out;
}

/** Как считать хэш таблицы в источнике и в приёмнике при объединении аккаунтов. */
export function digestOpts(t: MoveTable, remap: Readonly<Record<string, string>>): { src: DigestOpts; dst: DigestOpts } {
  if (!Object.keys(remap).length) return { src: {}, dst: {} };
  if (t.name === "accounts") return { src: { skipIds: Object.keys(remap) }, dst: { skipIds: Object.values(remap) } };
  return { src: { remap }, dst: {} };
}

/** Строки с почтой у семьи есть (нужны ключи обоих регионов). */
export async function hasEmails(db: DbOrTx, familyId: string): Promise<boolean> {
  for (const [name, f] of Object.entries(EMAIL_FIELDS)) {
    const t = MOVE_TABLES.find((x) => x.name === name);
    if (t && (await emailCells(db, t, familyId, f)).length) return true;
  }
  return false;
}

/**
 * Сверка почты (#1105): шифртексты в источнике и приёмнике разные (ключи разные), поэтому хэш строк их не видит — здесь
 * открытый текст источника (его ключом) равен открытому тексту приёмника (ключом приёмника) по каждой строке. Объединённые
 * аккаунты не сравниваются (в приёмнике — свой). Расхождение — имя таблицы, всё сошлось — null. Почта наружу не уходит.
 */
export async function verifyEmails(src: DbOrTx, dst: DbOrTx, familyId: string, c: Pick<RowsCtx, "remap" | "srcKey" | "dstKey">): Promise<string | null> {
  for (const [name, f] of Object.entries(EMAIL_FIELDS)) {
    const t = MOVE_TABLES.find((x) => x.name === name);
    if (!t) continue;
    const skipSrc = name === "accounts" ? new Set(Object.keys(c.remap)) : new Set<string>();
    const skipDst = name === "accounts" ? new Set(Object.values(c.remap)) : new Set<string>();
    const a = (await emailCells(src, t, familyId, f)).filter((x) => !skipSrc.has(x.id));
    const b = new Map((await emailCells(dst, t, familyId, f)).filter((x) => !skipDst.has(x.id)).map((x) => [x.id, x]));
    if (a.length !== b.size) return name;
    if (!a.length) continue;
    if (!c.srcKey || !c.dstKey) return name;
    for (const x of a) {
      const y = b.get(x.id);
      if (!y || y.hmac !== x.hmac) return name;
      const p = decryptField(c.srcKey, x.enc, emailAad(x.hmac));
      const q = decryptField(c.dstKey, y.enc, emailAad(y.hmac));
      if (p === null || p !== q) return name;
    }
  }
  return null;
}
