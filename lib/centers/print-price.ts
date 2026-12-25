import "server-only";
// А2 (флаг centers_v1, docs/v3/CENTERS.md §8.5, решение Данила 24.12): печать семьям всех центров −15 %, без кода и без ссылки со скидкой.
// Семья центра — книга центра (у него, передана, подарена), старая книга АКНЦ или книга по ссылке-приглашению. Отвязали книгу центра —
// она больше не его, скидки нет; скидка по ссылке-приглашению остаётся: её пообещали семье, а не центру. Расчёт — lib/payments/pricing.ts (centerPrint); сумму всегда считает сервер.
import { centerStore } from "@/lib/db/centers";
import { COMMUNITY_PCT } from "@/lib/payments/catalog";
import type { CenterPrintOffer } from "@/lib/payments/pricing";
import { centersOn } from "./on";
import { centerOpen } from "./shown";

/** null — не семья центра, флаг выключен или центр ещё не показан (Ф3: АКНЦ не переведён — цена, как с выключенным флагом). Не прочиталось — исключение: решает вызывающий. */
export async function centerPrintOf(familyId: string): Promise<CenterPrintOffer | null> {
  const store = centersOn() ? centerStore() : null;
  const ref = store ? await store.cameFrom(familyId) : null;
  return ref && (await centerOpen(ref)) ? { ref, pct: COMMUNITY_PCT } : null;
}

/** Для экрана: сбой — цена без скидки, страница открывается. */
export async function centerPrintScreen(familyId: string): Promise<CenterPrintOffer | null> {
  return centerPrintOf(familyId).catch((e: unknown) => {
    console.warn("[centers] скидка на печать:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
    return null;
  });
}
