import "server-only";
// А4-1: ключи семей из окружения. KEK — FAMILY_KEK (32 байта: 64 hex или base64), его id — FAMILY_KEK_ID (по умолчанию
// env-1; при смене KEK прежний — FAMILY_KEK_PREV + FAMILY_KEK_PREV_ID, чтобы старые обёртки открывались до rewrap).
// Keystore — keystore.family_keys через DATABASE_URL (область keys, prod: true). Чего-то нет — null: шифрование «не настроено».
//
// А4-2 (#1020, решения Данила 10.12):
//  · регион: keystore живёт в базе РЕГИОНА семьи, KEK у региона свой — `<ПРЕФИКС>FAMILY_KEK` (KZ1_FAMILY_KEK …) и
//    `<ПРЕФИКС>DATABASE_URL`. Нет их — ключей региона нет (null), к keystore eu регион не ходит никогда (keysFor);
//  · отдельная роль: операции идут под keystore_app (lib/db/keys/sql.ts). KEYSTORE_DATABASE_URL (роль со входом, шаг
//    Данила из ADR 0002 §2.1) — если задан, keystore eu ходит по нему, а не по DATABASE_URL;
//  · ключ — при создании семьи (ensureFamilyKeyOnCreate), старым семьям — лениво при первой записи (FamilyKeys.forWrite).
import { createHash } from "node:crypto";
import { parseAccountKey } from "@/lib/auth/crypto";
import { dataRegion } from "@/lib/hosting";
import { DEFAULT_DATA_REGION, regionEnv, regionEnvName, regionInfo } from "@/lib/regions/registry";
import { sqlAt, sqlFor, type Db } from "../sql";
import { EnvKms, FamilyKeys, type Kms } from "./index";
import { EnvUnsealer, parseSealKeys, parseSealPrivateKey, RemoteUnsealer, sealId, SealingKms, UnsealingKms, type AskRegionKey, type Unsealer } from "./sealed";
import { SqlKeyStore } from "./sql";
import { LeavingKms, metadataToken, parseKmsKeyId, YandexCrypto, YandexKms, type KmsFetch } from "./yandex";

export { FamilyKeyError, FamilyKeys } from "./index";

type Env = Record<string, string | undefined>;
type Built = { keys: FamilyKeys; store: SqlKeyStore; kms: Kms; sig: string };

const g = globalThis as { __familyKeys?: Map<string, Built> };

/** Имена переменных ключей региона: eu — без префикса, kz1 — KZ1_… (как у прочих переменных региона, lib/regions). */
export function keyEnvNames(region: string | null | undefined): { kek: string; kekId: string; prev: string; prevId: string; db: string } {
  const info = regionInfo(region || DEFAULT_DATA_REGION) ?? regionInfo(DEFAULT_DATA_REGION)!;
  return {
    kek: regionEnvName(info, "FAMILY_KEK"),
    kekId: regionEnvName(info, "FAMILY_KEK_ID"),
    prev: regionEnvName(info, "FAMILY_KEK_PREV"),
    prevId: regionEnvName(info, "FAMILY_KEK_PREV_ID"),
    db: regionEnvName(info, "DATABASE_URL"),
  };
}

/** Регион ключей: неизвестный id — ошибка (не молча eu: ключи семьи не должны оказаться в чужом регионе). */
function keyRegion(region: string | null | undefined): string {
  const id = (region || DEFAULT_DATA_REGION).trim();
  if (!regionInfo(id)) throw new Error(`ключи: неизвестный регион данных «${id}»`);
  return id;
}

/** База keystore региона: eu — KEYSTORE_DATABASE_URL или область keys (DATABASE_URL); прочие — `<ПРЕФИКС>DATABASE_URL`. */
function keystoreDb(region: string, e: Env): Db | null {
  if (region === DEFAULT_DATA_REGION) {
    const own = e.KEYSTORE_DATABASE_URL?.trim();
    if (own) return sqlAt(own);
    return e === process.env ? sqlFor("keys") : e.DATABASE_URL?.trim() ? sqlAt(e.DATABASE_URL.trim()) : null;
  }
  const url = regionEnv(regionInfo(region)!, "DATABASE_URL", e);
  return url ? sqlAt(url) : null;
}

// ── #1127: пара ключей региона и KMS облака ──
//   REGION_SEAL_KEYS         — открытые ключи регионов «eu=<base64 DER>;kz1=<base64 DER>», одинаково на всех выкладках (не секрет);
//   FAMILY_SEAL_PRIVATE_KEY  — закрытый ключ пары ЭТОЙ выкладки (PEM / base64 PKCS#8) — где нет KMS;
//   FAMILY_SEAL_KMS_KEY_ID   — или id асимметричного ключа в KMS Yandex Cloud (закрытая часть из KMS не выходит);
//   FAMILY_KEK_KMS_KEY_ID    — KEK этой выкладки — симметричный ключ KMS. Задан и FAMILY_KEK — им открываются прежние
//                              обёртки (перевыпуск — обычная ротация KEK), новые — ключом KMS.
//   FAMILY_KEK_KMS_PREV_KEY_ID — обратный ход (#1749): ключ KMS только открывает свои обёртки, новые — FAMILY_KEK.

let yc: YandexCrypto | null = null;
const yandex = () => {
  const f: KmsFetch = (url, init) => fetch(url, init);
  return (yc ??= new YandexCrypto(f, metadataToken(f)));
};

/** Закрытая часть пары этой выкладки или null (не настроена / не подходит к открытому ключу из REGION_SEAL_KEYS). */
export function ownUnsealer(e: Env = process.env): Unsealer | null {
  const pub = parseSealKeys(e.REGION_SEAL_KEYS).keys.get(dataRegion(e));
  const priv = parseSealPrivateKey(e.FAMILY_SEAL_PRIVATE_KEY);
  const kmsKey = parseKmsKeyId(e.FAMILY_SEAL_KMS_KEY_ID);
  const u = priv ? new EnvUnsealer(priv) : kmsKey && pub ? new RemoteUnsealer(pub, (c) => yandex().decryptAsymmetric(kmsKey, c)) : null;
  // открытый ключ у соседей другой — ключи семей, запечатанные для нас, не откроются: считать пару не настроенной
  return u && pub && sealId(pub) === u.id ? u : null;
}

/** Открытый ключ региона из REGION_SEAL_KEYS. */
export const sealPublicKey = (region: string, e: Env = process.env) => parseSealKeys(e.REGION_SEAL_KEYS).keys.get(region) ?? null;

/**
 * #1127: ключи ЧУЖОГО региона для воркера переезда, когда KEK того региона здесь нет: обёртки — открытым ключом региона,
 * открыть может только он сам (ask — подписанный запрос к нему, ответ запечатан для этой выкладки). null — чего-то нет:
 * открытого ключа региона, своей закрытой части или базы региона. Кэша на процесс нет: на каждый шаг переезда — свой сервис.
 */
export function sealedKeystoreFor(region: string, ask: AskRegionKey, e: Env = process.env): { store: SqlKeyStore; kms: Kms; keys: FamilyKeys } | null {
  const id = keyRegion(region);
  const pub = sealPublicKey(id, e);
  const mine = ownUnsealer(e);
  const db = id === dataRegion(e) ? null : keystoreDb(id, e);
  if (!pub || !mine || !db) return null;
  const kms = new SealingKms(pub, mine, ask);
  const store = new SqlKeyStore(db);
  return { store, kms, keys: new FamilyKeys(store, kms) };
}

function build(region: string, e: Env): Built | null {
  const n = keyEnvNames(region);
  const own = region === dataRegion(e);
  const kek = parseAccountKey(e[n.kek]);
  const kmsKey = own ? parseKmsKeyId(e.FAMILY_KEK_KMS_KEY_ID) : null;
  if (!kek && !kmsKey) return null;
  const db = keystoreDb(region, e);
  if (!db) return null;
  const kekId = e[n.kekId]?.trim() || "env-1";
  const prev = parseAccountKey(e[n.prev]);
  const prevId = e[n.prevId]?.trim();
  // отпечаток настройки (только в памяти процесса): сменился KEK, его id или база — новый сервис (тесты, горячая перезагрузка)
  const sig = createHash("sha256")
    .update(`${region}|${kekId}|${prevId ?? ""}|${e.KEYSTORE_DATABASE_URL ?? ""}|${e[n.db] ?? ""}|`)
    .update(kek ?? new Uint8Array(0))
    .update(prev ?? new Uint8Array(0))
    .update(own ? `|${kmsKey ?? ""}|${e.FAMILY_KEK_KMS_PREV_KEY_ID ?? ""}|${e.REGION_SEAL_KEYS ?? ""}|${e.FAMILY_SEAL_PRIVATE_KEY ?? ""}|${e.FAMILY_SEAL_KMS_KEY_ID ?? ""}` : "")
    .digest("hex");
  const cache = (g.__familyKeys ??= new Map());
  const hit = cache.get(region);
  if (hit?.sig === sig) return hit;
  const env = kek ? new EnvKms(kek, kekId, prev && prevId ? { [prevId]: prev } : {}) : null;
  const leaving = own && env && !kmsKey ? parseKmsKeyId(e.FAMILY_KEK_KMS_PREV_KEY_ID) : null;
  const base: Kms = kmsKey ? new YandexKms(yandex(), kmsKey, env ?? undefined) : leaving ? new LeavingKms(env!, new YandexKms(yandex(), leaving)) : env!;
  const unsealer = own ? ownUnsealer(e) : null;
  const kms: Kms = unsealer ? new UnsealingKms(base, unsealer) : base;
  const store = new SqlKeyStore(db);
  const built = { keys: new FamilyKeys(store, kms), store, kms, sig };
  cache.set(region, built);
  return built;
}

/**
 * Ключи семей региона данных (`families.data_region`) или null — ключи региона не настроены. Регион не eu берёт ТОЛЬКО
 * свои переменные (KZ1_FAMILY_KEK, KZ1_DATABASE_URL): ключи семьи kz1 не ищутся и не создаются в keystore eu.
 */
export function familyKeysFor(region: string | null | undefined, e: Env = process.env): FamilyKeys | null {
  return build(keyRegion(region), e)?.keys ?? null;
}

/** Ключи семей eu или null (нет FAMILY_KEK или DATABASE_URL). Один сервис на регион и процесс — общий кэш ключей. */
export function familyKeysOrNull(e: Env = process.env): FamilyKeys | null {
  return familyKeysFor(DEFAULT_DATA_REGION, e);
}

/** Keystore и KEK региона — для ротации (kek-rotate) и проверок. null — не настроены. */
export function keystoreFor(region: string | null | undefined, e: Env = process.env): { store: SqlKeyStore; kms: Kms; keys: FamilyKeys } | null {
  const b = build(keyRegion(region), e);
  return b ? { store: b.store, kms: b.kms, keys: b.keys } : null;
}

/**
 * Уничтожить ключ семьи (ADR 0002 §5 шаг 2): после этого её зашифрованные файлы не читаются ни приложением, ни из копии
 * хранилища. Ключей нет / шифрование не настроено — 0.
 */
export async function destroyFamilyKey(familyId: string, region?: string | null): Promise<number> {
  return (await familyKeysFor(region)?.destroy(familyId)) ?? 0;
}

const short = (id: string) => id.slice(0, 8);

/**
 * А4-2: ключ новой семье — сразу при создании (решение Данила по #1020), если шифрование файлов включено (флаг files_enc,
 * ключи региона настроены). Не вышло — не беда: ключ создастся лениво при первой записи; семья создаётся в любом случае.
 */
export async function ensureFamilyKeyOnCreate(familyId: string, dataRegion?: string | null): Promise<"created" | "off" | "error"> {
  try {
    // ключ — там, где физически живут данные семьи (как objectStoreFor): регион, если включена маршрутизация regions_v1
    const { routedRegion } = await import("../index");
    const region = routedRegion(dataRegion);
    const { filesEncState } = await import("../storage/files-enc");
    if (!filesEncState(process.env, region).active) return "off";
    const keys = familyKeysFor(region);
    if (!keys) return "off";
    await keys.ensure(familyId);
    return "created";
  } catch (e) {
    console.warn(`[keys] ключ семьи ${short(familyId)} при создании: ${e instanceof Error ? e.name : "ошибка"} — создастся при первой записи`);
    return "error";
  }
}
