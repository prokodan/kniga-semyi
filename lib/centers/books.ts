// Ц1 (docs/v3/CENTERS.md §3.4): чья это книга — единственное место, где это решается. Чистый модуль (без базы и окружения):
// то же условие в SQL — lib/db/centers/sql.ts → inCenter, больше «книги центра» не выбирает никто (сторож — ./isolation.test.ts).
//
// Строка org_books главнее. Нет строки и families.source = 'kiosk' — старая книга АКНЦ (до Ц1 центр был один и зашит в код): базу
// ради неё не правим, она такой только читается. Строка есть, но family_id пуст — книга отвязана или удалена, центра у неё нет.
import type { BookOrigin, CenterRef, OrgBookRow } from "@/lib/types";
import { AKNC } from "./ids";

/** Что нужно знать о книге, кроме строки центра. */
export interface CenterFamily {
  source?: string | null;
  archive_consent?: boolean | null;
}

export type CenterRow = Pick<OrgBookRow, "org_id" | "family_id" | "custody" | "link_open" | "show_staff" | "show_screen" | "paid"> & { origin?: BookOrigin };

/** Книга из киоска АКНЦ — так помечены все книги, записанные на планшете до Ц1, и новые книги АКНЦ. */
export const isKioskSource = (source: string | null | undefined): boolean => source === "kiosk";

/** Книгу записали в самом центре (планшет, вторая книга из древа), а не семья сама по подарку или ссылке. */
export const recordedAtCenter = (f: CenterFamily, row?: Pick<CenterRow, "origin"> | null): boolean =>
  row?.origin ? row.origin !== "gift" && row.origin !== "community" : isKioskSource(f.source);

/** Старая книга АКНЦ без строки: у центра, ссылка семьи открыта как раньше, оба показа — прежняя галочка «в архив». */
function legacyAknc(f: CenterFamily): CenterRef {
  const shown = f.archive_consent === true;
  return { orgId: AKNC, custody: "center", linkOpen: true, showStaff: shown, showScreen: shown, paid: "legacy" };
}

/** Центр книги или null. Чужой центр получает из этого «нет», а не «чужое»: спрашивающий сравнивает orgId. */
export function centerOf(f: CenterFamily, row: CenterRow | null | undefined): CenterRef | null {
  if (row) {
    if (!row.family_id) return null;
    return { orgId: row.org_id, custody: row.custody, linkOpen: row.link_open, showStaff: row.show_staff, showScreen: row.show_screen, paid: row.paid };
  }
  return isKioskSource(f.source) ? legacyAknc(f) : null;
}

/** Книга сейчас в списках этого центра: у него самого или у семьи, которая от центра не отвязалась. */
export function inCenter(orgId: string | null | undefined, ref: CenterRef | null): ref is CenterRef {
  return Boolean(orgId && ref && ref.orgId === orgId && (ref.custody === "center" || ref.custody === "family"));
}

/** Книгу сейчас записывают на планшете этого центра: она у него, а не у семьи (РД-07: после передачи правит только владелец). */
export const recordedIn = (orgId: string | null | undefined, ref: CenterRef | null): ref is CenterRef => inCenter(orgId, ref) && ref.custody === "center";
