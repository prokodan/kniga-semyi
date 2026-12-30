import "server-only";
// А2г-2 (#981, ADR 0001 §3.1–§3.2): глобальные индексы — где семья, где ссылка, где аккаунт. Флаг regions_v1 (global,
// в Production выключен): выключен — ни записи, ни поиска, всё eu, как раньше. Строки нет — eu: семьи и аккаунты до
// индекса созданы без маршрутизации и физически лежат в eu, дозаливка не нужна.
//
// Где живёт индекс: глобальная часть = стек eu (область regionIndex, prod: true: Kysely на DATABASE_URL, иначе supabase-js).
// С2 (#1093): выкладка другого региона (DATA_REGION ≠ eu) читает КОПИЮ индекса в своей базе (copy.ts); глобальную базу
// (`GLOBAL_INDEX_DATABASE_URL`, роль region_index_reader только на select) читает лишь задание region_index.copy раз в
// минуту. Адреса глобальной базы нет — индекса нет (всё eu, предупреждение в /api/health). У региона нет прямого Postgres
// (DATABASE_URL) — как до С2 (решение по #1068): глобальная база напрямую, кэш 60 с.
//
// Ключи — те же HMAC, что в регионе (без новых секретов): ссылка — hashToken(TOKEN_PEPPER) = family_tokens.token_hash;
// аккаунт — emailHmac(AUTH_PEPPER) = accounts.email_hmac. Поэтому перцы должны совпадать во всех регионах (иначе
// переехавшая ссылка не проверится и в самом регионе) — docs/REGIONS.md §5.
//
// Сбой индекса не роняет вход и создание: поиск → null (eu; семья не своего региона тогда «ссылка не подходит» — без
// утечки, eu её не знает), запись → строка в лог без значений.
import { authEnv } from "@/lib/auth/config";
import { emailHmac } from "@/lib/auth/core";
import { flag } from "@/lib/flags";
import { DEFAULT_DATA_REGION, isRegionId } from "@/lib/regions";
import * as hosting from "@/lib/hosting";
import { getDbOrNull, routedRegion } from "../index";
import { sqlAt, sqlFor } from "../sql";
import { hashToken } from "../token-core";
import { tokenConfig } from "../token-service";
import { parseRegionsSecret, SignedIndexWriter, type IndexWriteOp } from "./signing";
import { MemoryRegionIndex, ReadOnlyRegionIndex, SqlRegionIndex, SupabaseRegionIndex, type IndexMove, type RegionIndexStore } from "./store";

import { CopiedRegionIndex, copyHealth, refreshIndexCopy, type CopyHealth, type CopyResult } from "./copy";
import { SqlPayerIndex } from "./payers";
import type { Db } from "../sql";

export * from "./copy";
export * from "./payers";
export * from "./signing";
export * from "./store";

/** Индексы пишутся и читаются (флаг regions_v1). */
export const regionIndexOn = (): boolean => flag("regions_v1");

const g = globalThis as {
  __regionIndexMemory?: MemoryRegionIndex;
  __regionIndexForTests?: RegionIndexStore | null;
  __regionIndexFetchForTests?: ConstructorParameters<typeof SignedIndexWriter>[2] | null;
  __payerIndexForTests?: SqlPayerIndex | null;
  __globalIndexDbForTests?: Db | null;
};

/** Только тесты: подменить fetch подписанной записи индекса из региона (null — обычный fetch). */
export function setRegionIndexFetchForTests(f: ConstructorParameters<typeof SignedIndexWriter>[2] | null): void {
  g.__regionIndexFetchForTests = f;
}

/** Только тесты: подменить хранилище индекса (null — вернуть выбор по окружению). */
export function setRegionIndexForTests(store: RegionIndexStore | null): void {
  g.__regionIndexForTests = store;
  regionCache.clear();
}

const env = (name: string): string | undefined => process.env[name]?.trim() || undefined;

/**
 * #1068: выкладка другого региона — глобальный индекс по `GLOBAL_INDEX_DATABASE_URL` только на чтение (пул на 2 соединения;
 * `GLOBAL_INDEX_DATABASE_CA_CERT` — PEM, необязательно). Адреса нет — чтение пустое (всё eu). Адрес никуда не пишется.
 */
function globalIndexForRegion(): RegionIndexStore {
  const copy = copyDb();
  if (copy) return new CopiedRegionIndex(new SqlRegionIndex(copy), signedWriter());
  const global = globalDb();
  return new ReadOnlyRegionIndex(global ? new SqlRegionIndex(global) : null, signedWriter());
}

/** Глобальная база под ролью только на чтение; адреса нет — null. */
function globalDb(): Db | null {
  if (g.__globalIndexDbForTests) return g.__globalIndexDbForTests;
  const url = env("GLOBAL_INDEX_DATABASE_URL");
  return url ? sqlAt(url, { poolMax: "2", caCert: env("GLOBAL_INDEX_DATABASE_CA_CERT") }) : null;
}

/** Только тесты: глобальная база индекса (PGlite) вместо GLOBAL_INDEX_DATABASE_URL. null — из окружения. */
export function setGlobalIndexDbForTests(db: Db | null): void {
  g.__globalIndexDbForTests = db;
}

/** С2 (#1093): база региона, где лежит копия индекса. null — выкладка eu, адреса глобальной базы нет или нет своего Postgres. */
function copyDb(): Db | null {
  if (hosting.dataRegion() === DEFAULT_DATA_REGION) return null;
  if (!g.__globalIndexDbForTests && !env("GLOBAL_INDEX_DATABASE_URL")) return null;
  return sqlFor("regionIndex"); // без региона — своя база выкладки
}

/** Эта выкладка ведёт копию индекса (задание region_index.copy). */
export const indexCopyOn = (): boolean => regionIndexOn() && copyDb() !== null;

/** Проход копии (задание region_index.copy). Копии здесь нет — null. */
export async function runIndexCopy(now?: number): Promise<CopyResult | null> {
  const [global, local] = [globalDb(), copyDb()];
  if (!global || !local) return null;
  const r = await refreshIndexCopy(global, local, { own: hosting.dataRegion(), now });
  if (r.rows || r.removed) regionCache.clear();
  return r;
}

/** Возраст копии для /api/health; выкладка читает не копию — null. */
export async function indexCopyHealth(now?: number): Promise<CopyHealth | null> {
  const local = copyDb();
  return local ? copyHealth(local, now) : null;
}

/**
 * А2з (#1095 п. 1): запись индекса из региона — подписанный POST на глобальный хост (`GLOBAL_ORIGIN`, https-origin) с HMAC
 * общего секрета регионов (`REGIONS_SECRET`, ≥ 32 знаков). Чего-то нет — писателя нет (запись → строка в лог, как раньше).
 */
function signedWriter(): SignedIndexWriter | null {
  const origin = globalOrigin();
  const secret = parseRegionsSecret(env("REGIONS_SECRET"));
  if (!origin || !secret) return null;
  const f = g.__regionIndexFetchForTests ?? ((url, init) => fetch(url, init));
  return new SignedIndexWriter(origin, secret, f);
}

/** `GLOBAL_ORIGIN` — origin глобального хоста (https; http — только localhost). Мусор — null. */
export function globalOrigin(raw: string | undefined = env("GLOBAL_ORIGIN")): string | null {
  if (!raw) return null;
  try {
    const u = new URL(raw);
    const local = u.hostname === "localhost" || u.hostname === "127.0.0.1";
    if (u.protocol !== "https:" && !(u.protocol === "http:" && local)) return null;
    if (u.username || u.password) return null;
    return u.origin;
  } catch {
    return null;
  }
}

/**
 * Хранилище глобального индекса: Kysely (DATABASE_URL), supabase-js или память процесса (локально без базы). Выкладка
 * другого региона (DATA_REGION ≠ eu) — глобальная база напрямую, только чтение (#1068).
 */
export function regionIndexStore(): RegionIndexStore {
  if (g.__regionIndexForTests) return g.__regionIndexForTests;
  if (hosting.dataRegion() !== DEFAULT_DATA_REGION) return globalIndexForRegion();
  const sql = sqlFor("regionIndex"); // без региона — глобальная часть (стек eu)
  if (sql) return new SqlRegionIndex(sql);
  const db = getDbOrNull();
  if (db) return new SupabaseRegionIndex(db);
  return (g.__regionIndexMemory ??= new MemoryRegionIndex());
}

/**
 * А6-2 (#1114 п. 4): глобальный индекс плательщиков. Глобальная часть (eu) — Kysely на DATABASE_URL (запись — переезд);
 * выкладка региона — только чтение: копия (#1093) или GLOBAL_INDEX_DATABASE_URL (роль region_index_reader). Нет базы — null.
 */
export function payerIndex(): SqlPayerIndex | null {
  if (g.__payerIndexForTests !== undefined && g.__payerIndexForTests !== null) return g.__payerIndexForTests;
  if (hosting.dataRegion() !== DEFAULT_DATA_REGION) {
    const db = copyDb() ?? globalDb(); // С2: у региона — из копии
    return db ? new SqlPayerIndex(db) : null;
  }
  const sql = sqlFor("regionIndex");
  return sql ? new SqlPayerIndex(sql) : null;
}

/** Только тесты: подменить индекс плательщиков (null — из окружения). */
export function setPayerIndexForTests(p: SqlPayerIndex | null): void {
  g.__payerIndexForTests = p;
}

// ---------------------------------------------------------------- кэш поиска (60 с, как копия индекса в ADR §3.1)

const CACHE_MS = 60_000;
const CACHE_MAX = 5_000;
/** Ключ — «вид:HMAC» или «family:id»; значение — регион или null («строки нет» тоже кэшируется). */
const regionCache = new Map<string, { region: string | null; at: number }>();

async function cached(key: string, load: () => Promise<string | null>): Promise<string | null> {
  const now = Date.now();
  const hit = regionCache.get(key);
  if (hit && now - hit.at < CACHE_MS) return hit.region;
  let region: string | null = null;
  try {
    const r = await load();
    region = isRegionId(r) ? r : null;
  } catch (e) {
    console.warn("[regions] индекс:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
    return null; // сбой не кэшируем
  }
  if (regionCache.size >= CACHE_MAX) regionCache.clear();
  regionCache.set(key, { region, at: now });
  return region;
}

function forget(keys: string[]): void {
  for (const k of keys) regionCache.delete(k);
}

// ---------------------------------------------------------------- ключи

/** HMAC токена ссылки = family_tokens.token_hash (TOKEN_PEPPER). Перца нет (старый режим ссылок) — null: индекса нет. */
export function tokenHmac(token: string): string | null {
  const pepper = tokenConfig().pepper;
  return pepper ? hashToken(token, pepper) : null;
}

/** HMAC почты = accounts.email_hmac (AUTH_PEPPER). Вход не настроен — null. */
export function loginHmac(email: string): string | null {
  const e = authEnv();
  return e.ok ? emailHmac(e.keys.pepper, email) : null;
}

// ---------------------------------------------------------------- поиск

/** Регион данных семьи по ссылке. null — флаг выключен, перца нет, строки нет или сбой (тогда — eu). */
export async function regionForToken(token: string | null | undefined): Promise<string | null> {
  if (!token || !regionIndexOn()) return null;
  const h = tokenHmac(token);
  return h ? cached(`token:${h}`, () => regionIndexStore().token(h)) : null;
}

/** Регион данных семьи по id (служебные вызовы, kick, фон). null — флаг выключен, строки нет или сбой. */
export async function regionForFamily(familyId: string | null | undefined): Promise<string | null> {
  if (!familyId || !regionIndexOn()) return null;
  const id = familyId.toLowerCase();
  return cached(`family:${id}`, async () => (await regionIndexStore().family(id))?.region ?? null);
}

/** Регион аккаунта по почте (вход на глобальном хосте). null — флаг выключен, вход не настроен, строки нет или сбой. */
export async function regionForLogin(email: string | null | undefined): Promise<string | null> {
  if (!email || !regionIndexOn()) return null;
  const h = loginHmac(email);
  return h ? cached(`login:${h}`, () => regionIndexStore().account(h)) : null;
}

// ---------------------------------------------------------------- запись (best effort: сбой — строка в лог и досылка)

/** А6-2 (#1106): задание очереди jobs этой выкладки — дослать строку индекса, если запись не прошла (глобальный хост недоступен). */
export const INDEX_RETRY_JOB = "region_index.write";
export const INDEX_RETRY_ATTEMPTS = 8;

/**
 * #1106: досылка — задание INDEX_RETRY_JOB в очередь этой выкладки (payload — только op, id семьи / HMAC, регион; без токенов
 * и почт; ключ — op и id / первый HMAC, повтор той же записи не плодит заданий). Ручка и запись идемпотентны — повтор безопасен.
 * Очереди нет или не встало — строка в лог (как до #1106).
 */
async function retryLater(ops: readonly IndexWriteOp[]): Promise<void> {
  try {
    const [{ jobStore }, { toRow }] = await Promise.all([import("@/lib/jobs/client"), import("@/lib/jobs/queue")]);
    const now = Date.now();
    for (const op of ops) {
      const id = op.op === "family" ? op.familyId : op.op === "tokens" ? op.hmacs[0] : op.hmac;
      const spec = { kind: INDEX_RETRY_JOB, key: `${INDEX_RETRY_JOB}:${op.op}:${id}`, payload: { ...op }, runAt: now + 60_000, maxAttempts: INDEX_RETRY_ATTEMPTS };
      await jobStore().enqueue(toRow(spec, now), now);
    }
  } catch (e) {
    console.warn("[regions] досылка индекса не встала в очередь:", e instanceof Error ? e.message.slice(0, 80) : "ошибка");
  }
}

/** Т12 (#1128): сколько записей индекса так и не дослано — только числа (без семей, HMAC и регионов). */
export interface IndexRetryStats {
  /** Задания досылки в очереди или в работе */
  pending: number;
  /** Самому старому из них столько минут (с момента, когда запись не прошла); null — очередь пуста */
  oldest_min: number | null;
  /** Досылка сдалась (dead) за сутки: запись так и не дошла — ссылка или вход этой семьи на глобальном хосте не работают */
  dead_day: number;
}

/** Числа досылки по очереди этой выкладки. Очереди нет или она не ответила — null (здоровье не падает из-за счётчика). */
export async function indexRetryStats(now: number = Date.now()): Promise<IndexRetryStats | null> {
  try {
    const { jobStore } = await import("@/lib/jobs/client");
    const k = await jobStore().kindStats(INDEX_RETRY_JOB, now);
    return { pending: k.pending, oldest_min: k.oldestPendingMin, dead_day: k.deadDay };
  } catch {
    return null;
  }
}

async function quietly(what: string, run: () => Promise<void>, retry: readonly IndexWriteOp[] = []): Promise<boolean> {
  try {
    await run();
    return true;
  } catch (e) {
    console.warn(`[regions] ${what}:`, e instanceof Error ? e.message.slice(0, 120) : "ошибка");
    if (retry.length) await retryLater(retry);
    return false;
  }
}

/** Новая семья: family_index (регион, куда физически легли данные: routedRegion — флаг выключен → не пишем вовсе). */
export async function indexFamily(familyId: string, dataRegion: string | null | undefined): Promise<boolean> {
  if (!regionIndexOn()) return false;
  const region = routedRegion(dataRegion);
  const id = familyId.toLowerCase();
  const ok = await quietly("family_index", () => regionIndexStore().putFamily(id, region), [{ op: "family", familyId: id, region }]);
  forget([`family:${id}`]);
  return ok;
}

/** Новая ссылка семьи (создание, перевыпуск, ссылка киоска): token_index по её хэшу. Семья — тоже (если строки ещё нет). */
export async function indexTokenHash(tokenHash: string, familyId: string, dataRegion: string | null | undefined): Promise<boolean> {
  if (!regionIndexOn()) return false;
  const region = routedRegion(dataRegion);
  const id = familyId.toLowerCase();
  const ok = await quietly(
    "token_index",
    async () => {
      const s = regionIndexStore();
      await s.putFamily(id, region);
      await s.putTokens([tokenHash], region);
    },
    [
      { op: "family", familyId: id, region },
      { op: "tokens", hmacs: [tokenHash], region },
    ],
  );
  forget([`token:${tokenHash}`, `family:${id}`]);
  return ok;
}

/** Новый аккаунт (#982): account_index HMAC(почта) → регион, где создан аккаунт (регион этой выкладки). */
export async function indexAccount(email: string, region: string = DEFAULT_DATA_REGION): Promise<boolean> {
  if (!regionIndexOn()) return false;
  const h = loginHmac(email);
  if (!h || !isRegionId(region)) return false;
  const ok = await quietly("account_index", () => regionIndexStore().putAccount(h, region), [{ op: "account", hmac: h, region }]);
  forget([`login:${h}`]);
  return ok;
}

/**
 * Переезд семьи (А6, состояние «switching»): одна операция сравнения-и-замены family_index + ссылки и аккаунты семьи.
 * Ошибка — исключение (переезд решает сам, повторять или откатывать). Кэш поиска этого процесса сбрасывается; в других
 * процессах — до 60 с старый регион, там семья помечена «переехала» и отдаёт 308 (А6).
 */
export async function moveFamilyIndex(m: IndexMove): Promise<boolean> {
  const moved = await regionIndexStore().move(m);
  forget([`family:${m.familyId.toLowerCase()}`, ...m.tokenHmacs.map((h) => `token:${h}`), ...(m.loginHmacs ?? []).map((h) => `login:${h}`)]);
  return moved;
}

/** #1819: вход людей переехавшего центра — в его новом регионе. Ошибка — исключение, как у переезда семьи. */
export async function moveLoginIndex(loginHmacs: readonly string[], region: string): Promise<void> {
  await regionIndexStore().moveAccounts(loginHmacs, region);
  forget(loginHmacs.map((h) => `login:${h}`));
}

// ---------------------------------------------------------------- глобальная часть принимает запись из региона (#1095)

/**
 * А2з (#1095 п. 1): ручка `POST /api/regions/index` глобального хоста — подпись уже проверена. Пишет строку индекса, если её
 * ещё нет (повтор и гонка — не ошибка; существующий регион не перезаписывается: его меняет только переезд А6). Только
 * выкладка eu (глобальная часть) — вызывающий проверяет.
 */
export async function applyIndexWrite(op: IndexWriteOp): Promise<void> {
  const s = regionIndexStore();
  if (op.op === "family") {
    await s.putFamily(op.familyId, op.region);
    forget([`family:${op.familyId}`]);
  } else if (op.op === "tokens") {
    await s.putTokens(op.hmacs, op.region);
    forget(op.hmacs.map((h) => `token:${h}`));
  } else {
    await s.putAccount(op.hmac, op.region);
    forget([`login:${op.hmac}`]);
  }
}
