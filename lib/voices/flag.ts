// В2b (#1485): включены ли «Голоса семьи» семье и сколько голосов на книгу. Отдельно от server.ts — лёгкий импорт для
// оглавления книги и страниц (без конвейера ИИ).
//
// #1488 (В3a): голоса — преимущество версии «Полная», а не всех семей под флагом: флаг book_editions И версия книги из права
// на заказ, у которой профиль даёт голоса (content/editions.ts voices — лимит на книгу). Короткая, Стандарт и семья без версии —
// ссылки для родных нет, главы нет. Сбой чтения прав — выключено (как «Внуки спрашивают», lib/db/kin kinOn).
import { profileOf, type Edition } from "@/content/editions";
import { flagFor } from "@/lib/source-flag";
import type { FamilyView } from "@/lib/db/access";

export type FamilyCtx = Pick<FamilyView["family"], "id" | "labs" | "source">;

/** Сколько голосов даёт версия книги (профиль); без версии — 0. Чистая функция — для тестов и eval. */
export const voicesForEdition = (edition: Edition | null | undefined): number => profileOf(edition)?.voices ?? 0;

/** Флаг book_editions у семьи (без версии): только он — не повод показывать голоса. */
export function voicesFlag(f: FamilyCtx): boolean {
  return flagFor("book_editions", { familyId: f.id, labs: f.labs ?? null, source: f.source });
}

/** П1 (#2064, флаг kin_one_screen): «Голоса семьи» и «Внуки спрашивают» — один экран и одна строка в оглавлении книги. */
export function kinWithVoices(f: FamilyCtx): boolean {
  return flagFor("kin_one_screen", { familyId: f.id, labs: f.labs ?? null, source: f.source });
}

/** Сколько голосов можно на книгу: 0 — голоса семье не положены (флаг выключен, версия не «Полная», сбой чтения прав). */
export async function voiceLimit(f: FamilyCtx): Promise<number> {
  if (!voicesFlag(f)) return 0;
  try {
    const [{ editionOf }, { serverPayments }] = await Promise.all([import("@/content/editions"), import("@/lib/payments/server")]);
    return voicesForEdition(editionOf({ entitlements: await serverPayments().store.entitlementsOf(f.id) }));
  } catch {
    return 0;
  }
}

/** Голоса включены семье: флаг book_editions и версия с голосами (Полная). */
export async function voicesOn(f: FamilyCtx): Promise<boolean> {
  return (await voiceLimit(f)) > 0;
}
