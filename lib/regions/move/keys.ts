// А6-1 (ADR 0002 §7, решение 3A): ключ семьи при переезде. DEK семьи (все версии) открывается KEK региона-источника и
// оборачивается KEK региона-приёмника — в keystore приёмника ложится та же версия с обёрткой приёмника. Развёрнутый DEK живёт
// только в памяти этой функции и сразу обнуляется. #1127: KEK чужого региона воркеру не нужен — его Kms тогда SealingKms:
// wrap запечатывает открытым ключом региона (RSA-OAEP), unwrap просит сам регион открыть ключ у себя и отдать его
// запечатанным для нас. Поэтому и сверка ниже, и обратное плечо (откат) — те же строки кода.
// Без server-only (тесты). В ошибки — только короткий id семьи.
import { dekAad, type KeyStore, type Kms } from "@/lib/db/keys";
import { checkFamilyKey, keyAlive, keyProof, type KeyState } from "@/lib/db/keys/check";
import { short } from "./types";

export interface RegionKeys {
  store: KeyStore;
  kms: Kms;
  /** Сервис ключей процесса (его кэш чистится при уничтожении). */
  keys?: { destroy(familyId: string): Promise<number> };
  /** #1748: KEK региона здесь нет — открыть ключ и сравнить отпечаток просим сам регион. Нет — проверяем здесь (store и kms). */
  check?(familyId: string, version: number, proof: string): Promise<KeyState>;
}

export class KeyConflictError extends Error {
  constructor(familyId: string) {
    super(`move: в приёмнике другой ключ семьи ${short(familyId)}`);
    this.name = "KeyConflictError";
  }
}

const same = (a: Uint8Array, b: Uint8Array) => a.length === b.length && a.every((x, i) => x === b[i]);

/** Версии ключа семьи в keystore (по возрастанию). */
async function versions(store: KeyStore, familyId: string): Promise<number[]> {
  const cur = await store.current(familyId);
  if (!cur) return [];
  const out: number[] = [];
  for (let v = 1; v <= cur.keyVersion; v++) if (await store.version(familyId, v)) out.push(v);
  return out;
}

/** Перенести ключ семьи. Сколько версий легло в приёмник. У источника ключа нет — 0 (файлы открытые). */
export async function transferFamilyKey(src: RegionKeys | null, dst: RegionKeys | null, familyId: string): Promise<number> {
  if (!src) return 0;
  const vs = await versions(src.store, familyId);
  if (!vs.length) return 0;
  if (!dst) throw new Error("move: у приёмника не настроены ключи");
  let n = 0;
  for (const v of vs) {
    const row = (await src.store.version(familyId, v))!;
    const aad = dekAad(familyId, v);
    const dek = await src.kms.unwrap(row.wrappedDek, row.kekId, aad);
    let theirs: Uint8Array | null = null;
    try {
      const wrapped = await dst.kms.wrap(dek, aad);
      const won = await dst.store.insert({ familyId: familyId.toLowerCase(), keyVersion: v, wrappedDek: wrapped, kekId: dst.kms.kekId });
      // версия уже была (повтор шага) — должна открываться в тот же DEK, иначе это чужой ключ
      theirs = await dst.kms.unwrap(won.wrappedDek, won.kekId, aad);
      if (!same(theirs, dek)) throw new KeyConflictError(familyId);
      n++;
    } finally {
      dek.fill(0);
      theirs?.fill(0);
    }
  }
  return n;
}

/**
 * #1748: можно ли расстаться с ключом старой копии: каждая его версия должна открываться там, где книга живёт (live), в тот же
 * ключ — или быть там сменённой на более новую. null — можно (или в старой копии ключа нет), иначе — что не так. Старый ключ не
 * открылся или регион не ответил — исключение: решать рано, шаг повторится.
 */
export async function liveKeyProblem(old: RegionKeys | null, live: RegionKeys | null, familyId: string): Promise<KeyState | null> {
  if (!old) return null;
  for (const v of await versions(old.store, familyId)) {
    if (!live) return "none";
    const row = (await old.store.version(familyId, v))!;
    const dek = await old.kms.unwrap(row.wrappedDek, row.kekId, dekAad(familyId, v));
    let proof: string;
    try {
      proof = keyProof(dek, familyId, v);
    } finally {
      dek.fill(0);
    }
    const state = await (live.check ? live.check(familyId, v, proof) : checkFamilyKey(live, familyId, v, proof));
    if (!keyAlive(state)) return state;
  }
  return null;
}

/** Уничтожить ключ семьи в регионе (crypto-shredding): через сервис процесса (чистит кэш) или сам keystore. */
export async function destroyKey(k: RegionKeys | null, familyId: string): Promise<number> {
  if (!k) return 0;
  return k.keys ? k.keys.destroy(familyId) : k.store.destroy(familyId);
}
