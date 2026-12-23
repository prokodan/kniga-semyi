// Ц1 (docs/v3/CENTERS.md §4.4): показ сотрудникам и показ на общем экране — два отдельных ответа рассказчика или владельца.
// Чистые правила: кто может ответить и что получится. Запись — lib/db/centers (setShow), одной транзакцией с журналом
// org_show_consents.
//
// РД-02: «Да» ставит только рассказчик на планшете или владелец; сотрудник центра может только выключить.
import type { Custody, ShowConsentBy } from "@/lib/types";

export interface Show {
  staff: boolean;
  screen: boolean;
}

type Change = { staff: boolean | null; screen: boolean | null; by: ShowConsentBy };

/** Кто отвечает при каком состоянии книги. Закрытую и отвязанную книгу не показывает никто. */
const MAY: Record<ShowConsentBy, readonly Custody[]> = {
  narrator: ["center"],
  owner: ["family"],
  center_off: ["center", "family"],
  handover: ["center"],
  closing: ["center", "family"],
};

/** Только гасят показ, что бы ни прислали. */
const ONLY_OFF: readonly ShowConsentBy[] = ["center_off", "handover", "closing"];

/** Новые ответы или null — так ответить нельзя. */
export function nextShow(row: { custody: Custody; show_staff: boolean; show_screen: boolean }, change: Change): Show | null {
  if (!MAY[change.by].includes(row.custody)) return null;
  const next = { staff: change.staff ?? row.show_staff, screen: change.screen ?? row.show_screen };
  if (ONLY_OFF.includes(change.by) && ((next.staff && !row.show_staff) || (next.screen && !row.show_screen))) return null;
  return next;
}

/** Галочка старого экрана (families.archive_consent) у книги киоска: «да» только при обоих «да» (§3.3). */
export const archiveOf = (s: Show): boolean => s.staff && s.screen;
