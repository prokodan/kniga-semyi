// П1 (#2064, флаг steps_forward): «Выбрать книгу» внизу главы и рассказа — тому, кто вправе платить, пока книга не куплена.
// Адрес — экран версий (payments_v2); без payments_v2, рассказчику, читателю и после покупки — null, кнопки нет.
import "server-only";
import { payGate } from "@/lib/authz/server";
import { ownedBooks, paymentsV2 } from "@/lib/payments/server";
import { flagFor } from "@/lib/source-flag";
import type { Family } from "@/lib/types";

export async function chooseBookHref(token: string, family: Pick<Family, "id" | "labs" | "source">, canWrite: boolean): Promise<string | null> {
  const ctx = { familyId: family.id, labs: family.labs ?? null, source: family.source };
  if (!canWrite || !paymentsV2() || !flagFor("steps_forward", ctx)) return null;
  try {
    const [owned, gate] = await Promise.all([ownedBooks(family.id), payGate(token, family.id)]);
    // флаг pay_one_screen: версия выбирается один раз, прямо на экране оплаты
    return !owned.length && gate.ok ? `/checkout/${encodeURIComponent(token)}${flagFor("pay_one_screen", ctx) ? "" : "/plan"}` : null;
  } catch {
    return null; // чтение главы из-за кассы не ломаем
  }
}
