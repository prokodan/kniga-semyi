// К1 (docs/v3/CENTERS.md §3.9): чья книга — для правила «книгу у центра по одной не возят» (lib/authz/can.ts → move). Читает переезд, у него
// своя база региона и нет запроса пользователя. Без server-only — машину переезда гоняют тесты.
import { centerOf, type CenterRow } from "@/lib/centers/books";
import { archiveOf } from "@/lib/centers/consent";
import { AKNC } from "@/lib/centers/ids";
import type { CenterRef } from "@/lib/types";
import { bookOfDeleted, SqlCenterStore } from "../centers/sql";
import { withTx, type DbOrTx } from "../sql/core";

/** Книга глазами прав: владелец и строка центра (или старая книга киоска без строки). Книги нет — null. */
export async function movedBook(db: DbOrTx, familyId: string): Promise<{ id: string; ownerId: string | null; center: CenterRef | null } | null> {
  const f = await db.selectFrom("families").select(["id", "source", "archive_consent"]).where("id", "=", familyId).executeTakeFirst();
  if (!f) return null;
  const [owner, row] = await Promise.all([
    db.selectFrom("family_members").select("account_id").where("family_id", "=", familyId).where("role", "=", "owner").executeTakeFirst(),
    db.selectFrom("org_books").select(["org_id", "family_id", "custody", "link_open", "show_staff", "show_screen", "paid", "origin"]).where("family_id", "=", familyId).executeTakeFirst(),
  ]);
  return { id: f.id, ownerId: owner?.account_id ?? null, center: centerOf(f, row as CenterRow | undefined) };
}

/**
 * #1879: старая книга АКНЦ читается как книга центра по пометке families.source = 'kiosk' без строки org_books. Перед отъездом заводим
 * строку (как при отвязке): у центра остаётся «Книга № N», а откат найдёт книгу по строке. Книга у центра по одной не едет — здесь её владелец уже есть.
 */
export async function keepCenterRow(src: DbOrTx, familyId: string): Promise<void> {
  await new SqlCenterStore(src).ensureRow(familyId);
}

/**
 * #1879: пометка киоска живёт только рядом со строкой центра. В регионе без неё книга — обычная книга семьи: «Показ в центре» спрятан,
 * лишняя строка не заводится, а семья, вернувшаяся после 14 дней, не попадает в список центра снова (как после отвязки). Откат — пометка на месте.
 */
export async function settleCenterMark(db: DbOrTx, familyId: string): Promise<void> {
  const row = await db.selectFrom("org_books").select(["org_id", "origin", "show_staff", "show_screen"]).where("family_id", "=", familyId).executeTakeFirst();
  if (!row) {
    await db.updateTable("families").set({ source: "family", archive_consent: false }).where("id", "=", familyId).where("source", "=", "kiosk").execute();
  } else if (row.org_id === AKNC && row.origin !== "gift" && row.origin !== "community") {
    const archive_consent = archiveOf({ staff: row.show_staff, screen: row.show_screen });
    await db.updateTable("families").set({ source: "kiosk", archive_consent }).where("id", "=", familyId).execute();
  }
}

/** #1879: книгу удалили в новом регионе, пока старая копия ждала срока, — здесь это то же удаление: до первой главы отложенная книга вернётся на баланс. */
export async function returnAway(src: DbOrTx, familyId: string): Promise<void> {
  await withTx(src, async (tx) => (await bookOfDeleted(tx, familyId))());
}
