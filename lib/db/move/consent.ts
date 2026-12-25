// Ф5 (#1715): что решили семьи о передаче данных за рубеж — одним запросом на пачку книг. Без server-only: переезд гоняют тесты на PGlite.
import { crossBorderState, type CrossBorderState } from "@/lib/consent/cross-border";
import type { FamilyConsent } from "@/lib/consent/rules";
import type { DbOrTx } from "../sql/core";

export type { CrossBorderState };

/** Состояние второго согласия каждой книги; строк нет — none. prod — настоящий сайт: черновик текста там не считается. */
export async function crossBorderStates(db: DbOrTx, ids: readonly string[], prod: boolean): Promise<Map<string, CrossBorderState>> {
  const rows = ids.length
    ? await db.selectFrom("family_consents").select(["family_id", "kind", "action", "consent_version", "created_at"]).where("kind", "=", "cross_border").where("family_id", "in", [...ids]).execute()
    : [];
  const of = (id: string) =>
    rows.filter((r) => r.family_id === id).map((r) => ({ kind: "cross_border" as const, action: r.action as FamilyConsent["action"], consent_version: r.consent_version, created_at: new Date(r.created_at).toISOString() }));
  return new Map(ids.map((id) => [id, crossBorderState(of(id), prod)]));
}
