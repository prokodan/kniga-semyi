import type { BookView } from "@/lib/book/view/types";
import type { T } from "@/lib/i18n/translate";

export type KinHubRow = { title: string; note: string; href: string } | null;

/**
 * П1 (#2064, флаг kin_one_screen): «Голоса семьи» и «Внуки спрашивают» — одной строкой оглавления, на одном экране.
 * Открыто только одно из двух или флаг выключен (`together: false`) — обе строки как были.
 */
export function hubKinRows(view: BookView, kin: KinHubRow, together: boolean, t: T): { view: BookView; kin: KinHubRow } {
  if (!together || !kin || !view.familyVoices) return { view, kin };
  return { view: { ...view, familyVoices: { ...view.familyVoices, title: t("fv.fam.both"), note: t("fv.fam.bothSub") } }, kin: null };
}
