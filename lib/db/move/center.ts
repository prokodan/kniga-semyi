// К1 (docs/v3/CENTERS.md §3.9): чья книга — для правила «книгу у центра по одной не возят» (lib/authz/can.ts → move). Читает переезд, у него
// своя база региона и нет запроса пользователя. Без server-only — машину переезда гоняют тесты.
import { centerOf, type CenterRow } from "@/lib/centers/books";
import type { CenterRef } from "@/lib/types";
import type { DbOrTx } from "../sql/core";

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
