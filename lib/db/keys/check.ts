// #1748: открывается ли ключ семьи в другом регионе и тот ли он — до того, как уничтожить последнюю копию старого ключа. Сам
// ключ между регионами при этом не ходит: регион, где ещё лежит старый ключ, отдаёт его отпечаток (HMAC от AAD ключом = DEK), а
// регион, где книга живёт сейчас, открывает свой ключ и сравнивает. Отпечаток ключа не раскрывает. Чистый модуль: без окружения.
import { createHmac, timingSafeEqual } from "node:crypto";
import { dekAad, type KeyStore, type Kms } from "./index";

/**
 *  · same — ключ открылся и он тот же;
 *  · rotated — этой версии уже нет, но более новая открывается (плановая смена ключа: файлы перешифрованы ею);
 *  · differs — открылся, но ключ другой; none — ключа семьи нет; broken — ключ не открывается.
 */
export const KEY_STATES = ["same", "rotated", "differs", "none", "broken"] as const;
export type KeyState = (typeof KEY_STATES)[number];

/** Со старым ключом можно расстаться. */
export const keyAlive = (s: KeyState): boolean => s === "same" || s === "rotated";

/** Отпечаток ключа семьи этой версии (hex). */
export function keyProof(dek: Uint8Array, familyId: string, version: number): string {
  return createHmac("sha256", dek).update(`check:${dekAad(familyId, version)}`, "utf8").digest("hex");
}

/** Открыть ключ семьи в этом keystore и сравнить с отпечатком. Развёрнутый ключ сразу обнуляется. */
export async function checkFamilyKey(k: { store: Pick<KeyStore, "current" | "version">; kms: Kms }, familyId: string, version: number, proof: string): Promise<KeyState> {
  const exact = await k.store.version(familyId, version);
  const row = exact ?? (await k.store.current(familyId));
  if (!row || row.keyVersion < version) return "none";
  let dek: Uint8Array;
  try {
    dek = await k.kms.unwrap(row.wrappedDek, row.kekId, dekAad(familyId, row.keyVersion));
  } catch {
    return "broken";
  }
  try {
    if (!exact) return "rotated";
    const a = Buffer.from(keyProof(dek, familyId, version), "hex");
    const b = Buffer.from(proof, "hex");
    return a.length === b.length && timingSafeEqual(a, b) ? "same" : "differs";
  } finally {
    dek.fill(0);
  }
}
