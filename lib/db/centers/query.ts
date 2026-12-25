import "server-only";
// Ц1 (docs/v3/CENTERS.md §3.4): условие «книга этого центра» для запросов по families — единственное место, где оно написано на SQL.
// Чистый двойник — lib/centers/books.ts (centerOf + inCenter), совпадение проверяет lib/db/centers/isolation.db.test.ts.
//
// on = false — флаг centers_v1 выключен: таблицы org_* не упоминаются вовсе, книги киоска видит только АКНЦ, остальные центры — ничего.
// on = "old" (Ф3, lib/centers/old-cabinet.ts) — флаг включён, но АКНЦ не переведён: то же, но книга со строкой другого центра — не его.
import type { Expression, ExpressionBuilder, SqlBool } from "kysely";
import { AKNC } from "@/lib/centers/ids";
import type { CenterRules } from "@/lib/centers/old-cabinet";
import type { CenterRow } from "@/lib/centers/books";
import type { DB } from "../sql/schema";
import type { DbOrTx } from "../sql/core";

type Eb = ExpressionBuilder<DB, "families">;

const never = (eb: Eb): Expression<SqlBool> => eb.lit(false);
/**
 * Книга, которая живёт в этом регионе. Уехавшая (переезд, docs/v3/REGIONS.md) ещё 14 дней лежит здесь отметкой, но читать её или
 * записывать в неё нельзя: живая копия в другом регионе, где центра нет. Поэтому центр перестаёт её видеть сразу, а не с чисткой.
 */
const here = (eb: Eb) => eb("families.moved_to", "is", null);
const kiosk = (eb: Eb) => eb("families.source", "=", "kiosk");
const rowOf = (eb: Eb) => eb.selectFrom("org_books").select("org_books.id").whereRef("org_books.family_id", "=", "families.id");
/** Прежний отбор АКНЦ: книга киоска; on = "old" — и не чужая */
const oldAknc = (eb: Eb, on: CenterRules) => eb.and([kiosk(eb), here(eb), ...(on === "old" ? [eb.not(eb.exists(rowOf(eb).where("org_books.org_id", "<>", AKNC)))] : [])]);
const mine = (eb: Eb, orgId: string) => rowOf(eb).where("org_books.org_id", "=", orgId).where("org_books.custody", "in", ["center", "family"]);

/** То же для запросов по самим строкам центра: книга строки открывается здесь — она не отвязана, не удалена и не уехала. */
export const livesHere = (eb: ExpressionBuilder<DB, "org_books">) =>
  eb.exists(eb.selectFrom("families").select("families.id").whereRef("families.id", "=", "org_books.family_id").where("families.moved_to", "is", null));

/** Книги центра: строка org_books этого центра или, для АКНЦ, старая книга киоска без строки. */
export function ofCenter(eb: Eb, orgId: string | null | undefined, on: CenterRules): Expression<SqlBool> {
  if (!orgId) return never(eb);
  if (on !== true) return orgId === AKNC ? oldAknc(eb, on) : never(eb);
  const own = eb.exists(mine(eb, orgId));
  return eb.and([here(eb), orgId === AKNC ? eb.or([own, eb.and([kiosk(eb), eb.not(eb.exists(rowOf(eb)))])]) : own]);
}

/**
 * Книги, которые центр записывает на планшете: его и ещё не у семьи (РД-07). Двойник — recordedIn в lib/centers/books.ts.
 * Владелец главнее строки: старую книгу АКНЦ без строки семья могла забрать по своей ссылке. on = false — как ofCenter.
 */
export function recordedIn(eb: Eb, orgId: string | null | undefined, on: CenterRules): Expression<SqlBool> {
  const own = ofCenter(eb, orgId, on);
  if (on !== true || !orgId) return own;
  const owner = eb.selectFrom("family_members").select("family_members.account_id").whereRef("family_members.family_id", "=", "families.id").where("family_members.role", "=", "owner");
  return eb.and([own, eb.not(eb.exists(rowOf(eb).where("org_books.custody", "<>", "center"))), eb.not(eb.exists(owner))]);
}

/** То же, что ofCenter, но только книги, которые рассказчик или владелец разрешил показать: screen — на общем экране, staff — сотрудникам. */
export function shownIn(eb: Eb, orgId: string | null | undefined, to: "screen" | "staff", on: CenterRules): Expression<SqlBool> {
  if (!orgId) return never(eb);
  const legacy = eb.and([kiosk(eb), here(eb), eb("families.archive_consent", "=", true)]);
  if (on !== true) return orgId === AKNC ? eb.and([oldAknc(eb, on), eb("families.archive_consent", "=", true)]) : never(eb);
  const own = eb.exists(mine(eb, orgId).where(to === "screen" ? "org_books.show_screen" : "org_books.show_staff", "=", true));
  return eb.and([here(eb), orgId === AKNC ? eb.or([own, eb.and([legacy, eb.not(eb.exists(rowOf(eb)))])]) : own]);
}

/** Волонтёры центра: у старых волонтёров киоска org_id пуст — это АКНЦ. Колонка есть и с выключенным флагом. */
export function volunteersOf(eb: ExpressionBuilder<DB, "kiosk_volunteers">, orgId: string | null | undefined): Expression<SqlBool> {
  if (!orgId) return eb.lit(false);
  const own = eb("kiosk_volunteers.org_id", "=", orgId);
  return orgId === AKNC ? eb.or([own, eb("kiosk_volunteers.org_id", "is", null)]) : own;
}

const ROW_COLS = ["org_id", "family_id", "custody", "link_open", "show_staff", "show_screen", "paid", "origin"] as const;

/** Строки книг для второй проверки (centerOf) рядом с выборкой семей. on = false и "old" — пусто, запроса нет. */
export async function centerRows(db: DbOrTx, familyIds: readonly string[], on: CenterRules): Promise<Map<string, CenterRow>> {
  if (on !== true || familyIds.length === 0) return new Map();
  const rows = (await db.selectFrom("org_books").select(ROW_COLS).where("family_id", "in", [...familyIds]).execute()) as CenterRow[];
  return new Map(rows.map((r) => [r.family_id!, r]));
}
