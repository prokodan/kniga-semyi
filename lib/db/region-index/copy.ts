// С2 (#1093, ADR 0001 §3.1, §3.3): копия глобальных индексов в базе региона. Регион обслуживает свои семьи и при
// недоступной глобальной базе, а на пути запроса её не читает: копию раз в минуту заполняет задание region_index.copy.
// Таблицы те же, что в глобальной части (миграции одинаковы во всех регионах); отметка о проходе — app_settings.
// Чистый модуль без server-only.
import type { DbOrTx, Db } from "../sql/core";
import { json } from "../sql/core";
import { COPY_TABLES, copyIndexTable } from "../sql/index-copy";
import type { FamilyIndexRow, RegionIndexStore, RegionIndexWriter, SqlRegionIndex } from "./store";

export const INDEX_COPY_JOB = "region_index.copy";
const STAMP_KEY = "region_index.copy";
/** Раз в столько — полный проход (убрать исчезнувшее); между ними — только изменённое. */
export const FULL_COPY_EVERY_MS = 60 * 60_000;
/** Нахлёст частичного прохода: транзакция глобальной базы могла закрыться позже своего updated_at. */
const OVERLAP_MS = 5 * 60_000;
/** Копия старше — предупреждение в /api/health (обычный возраст — до минуты). */
export const COPY_STALE_MS = 10 * 60_000;
const PAGE = 2_000;

export interface CopyStamp {
  /** Когда закончился последний удачный проход (ISO). */
  at: string;
  full_at: string;
  /** updated_at самой новой прочитанной строки глобальной базы. */
  newest: string | null;
}

export async function readCopyStamp(local: DbOrTx): Promise<CopyStamp | null> {
  const r = await local.selectFrom("app_settings").select("value").where("key", "=", STAMP_KEY).executeTakeFirst();
  const v = r?.value as Partial<CopyStamp> | null | undefined;
  return v && typeof v === "object" && typeof v.at === "string" && typeof v.full_at === "string" ? { at: v.at, full_at: v.full_at, newest: typeof v.newest === "string" ? v.newest : null } : null;
}

export interface CopyResult {
  full: boolean;
  rows: number;
  removed: number;
}

/** Один проход: глобальная база → копия. Сбой — исключение (отметка не двигается, старая копия остаётся в работе). */
export async function refreshIndexCopy(global: Db, local: Db, o: { own: string; now?: number; page?: number }): Promise<CopyResult> {
  const now = o.now ?? Date.now();
  const stamp = await readCopyStamp(local);
  const full = !stamp || now - Date.parse(stamp.full_at) >= FULL_COPY_EVERY_MS;
  // пустая глобальная часть: newest нет — частичный проход читает всё, это дёшево
  const since = full || !stamp.newest ? null : new Date(Date.parse(stamp.newest) - OVERLAP_MS).toISOString();
  const out: CopyResult = { full: since === null, rows: 0, removed: 0 };
  let newest = stamp?.newest ?? null;
  for (const t of COPY_TABLES) {
    const r = await copyIndexTable(global, local, t, { own: o.own, since, page: o.page ?? PAGE });
    out.rows += r.rows;
    out.removed += r.removed;
    if (r.newest && (!newest || Date.parse(r.newest) > Date.parse(newest))) newest = r.newest;
  }
  const at = new Date(now).toISOString();
  const value = json({ at, full_at: out.full ? at : stamp!.full_at, newest });
  await local
    .insertInto("app_settings")
    .values({ key: STAMP_KEY, value, updated_at: at })
    .onConflict((oc) => oc.column("key").doUpdateSet({ value, updated_at: at }))
    .execute();
  return out;
}

export interface CopyHealth {
  /** Возраст копии, с; null — ещё не заполнялась (или база не ответила). */
  age_s: number | null;
  stale: boolean;
}

export async function copyHealth(local: DbOrTx, now: number = Date.now()): Promise<CopyHealth> {
  const stamp = await readCopyStamp(local).catch(() => null);
  if (!stamp) return { age_s: null, stale: true };
  const age = Math.max(0, now - Date.parse(stamp.at));
  return { age_s: Math.round(age / 1000), stale: age > COPY_STALE_MS };
}

/**
 * Индекс выкладки региона поверх копии. Чтение — только копия. Запись — сначала копия (новая ссылка региона открывается
 * сразу, не через минуту), затем глобальный хост подписанной ручкой; он не ответил — исключение, дошлёт region_index.write.
 */
export class CopiedRegionIndex implements RegionIndexStore {
  constructor(
    private copy: SqlRegionIndex,
    private write: RegionIndexWriter | null,
  ) {}

  get writable(): boolean {
    return this.write !== null;
  }
  private global(): RegionIndexWriter {
    if (!this.write) throw new Error("region_index: запись из региона не настроена (нет подписанной ручки глобального хоста)");
    return this.write;
  }
  family(familyId: string): Promise<FamilyIndexRow | null> {
    return this.copy.family(familyId);
  }
  token(h: string): Promise<string | null> {
    return this.copy.token(h);
  }
  account(h: string): Promise<string | null> {
    return this.copy.account(h);
  }
  async putFamily(familyId: string, region: string): Promise<void> {
    await this.copy.putFamily(familyId, region);
    await this.global().putFamily(familyId, region);
  }
  async putTokens(tokenHmacs: readonly string[], region: string): Promise<void> {
    await this.copy.putTokens(tokenHmacs, region);
    await this.global().putTokens(tokenHmacs, region);
  }
  async putAccount(loginHmac: string, region: string): Promise<void> {
    await this.copy.putAccount(loginHmac, region);
    await this.global().putAccount(loginHmac, region);
  }
  async move(): Promise<boolean> {
    throw new Error("region_index: переезд — только глобальная часть (А6), не выкладка региона");
  }
  async moveAccounts(): Promise<void> {
    throw new Error("region_index: переезд — только глобальная часть (А6), не выкладка региона");
  }
}
